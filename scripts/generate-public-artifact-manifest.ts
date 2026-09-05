/** Release gate -> fresh public build -> static audit -> canonical byte manifest. */
import { execFileSync } from "node:child_process";
import {
  closeSync,
  constants,
  existsSync,
  fstatSync,
  lstatSync,
  mkdirSync,
  openSync,
  readSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { selectPublicCases } from "../src/lib/cases/selectors";
import {
  compareCodePoints,
  issue,
  sha256Hex,
  type ValidationIssue,
} from "../src/lib/contracts/canonical";
import {
  requirePublicSiteUrl,
  resolveBuildMode,
} from "../src/lib/governance/build-mode";
import {
  assertPublicArtifactPath,
  createPublicArtifactManifest,
  PUBLIC_ARTIFACT_MANIFEST_PATH,
  PUBLIC_ARTIFACT_MAX_FILES,
  PUBLIC_ARTIFACT_MAX_FILE_BYTES,
  PUBLIC_ARTIFACT_MAX_TOTAL_BYTES,
  publicArtifactManifestBytes,
  parsePublicArtifactManifestBytes,
  PUBLIC_RELEASE_MAX_JSON_BYTES,
  type PublicArtifactFile,
} from "../src/lib/governance/public-artifact-manifest";
import {
  computeCandidateSiteDigest,
  evaluatePublicReleaseGate,
} from "../src/lib/governance/release-gate";
import { siteGovernanceRecordSchema } from "../src/lib/governance/site-digest";
import { buildPublicRouteInventory } from "../src/lib/routes/public-routes";
import { loadContentCollections, REPO_ROOT } from "./check-content";
import { currentBuildCommit } from "./generate-review-set";
import { buildGateInput } from "./release-check";
import { verifyPublicArtifact } from "./verify-public-artifact";

/** O_NOFOLLOW prevents final-component swaps; identities/sizes are checked on the open descriptor. */
export function readPublicRegularFile(
  path: string,
  maxBytes: number,
): Uint8Array {
  if (
    !Number.isSafeInteger(maxBytes) ||
    maxBytes < 0 ||
    realpathSync(dirname(path)) !== resolve(dirname(path))
  )
    throw new Error("Invalid file bound or symlink parent");
  const before = lstatSync(path, { bigint: true });
  if (
    !before.isFile() ||
    before.isSymbolicLink() ||
    before.nlink !== 1n ||
    before.size > BigInt(maxBytes)
  )
    throw new Error("Expected a bounded regular file with one hard link");
  const fd = openSync(
    path,
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  );
  try {
    const opened = fstatSync(fd, { bigint: true });
    if (
      !opened.isFile() ||
      opened.dev !== before.dev ||
      opened.ino !== before.ino ||
      opened.size !== before.size ||
      opened.nlink !== 1n
    )
      throw new Error("Artifact changed while opening");
    // Read exactly the bounded size; a concurrent growth cannot allocate an unbounded buffer.
    const bytes = Buffer.alloc(Number(opened.size));
    // readFileSync(fd) would permit growth beyond the preflight size.
    let offset = 0;
    while (offset < bytes.byteLength) {
      const count = readSync(
        fd,
        bytes,
        offset,
        bytes.byteLength - offset,
        offset,
      );
      if (count === 0) throw new Error("Artifact shortened while reading");
      offset += count;
    }
    const after = fstatSync(fd, { bigint: true });
    const named = lstatSync(path, { bigint: true });
    if (
      after.size !== opened.size ||
      after.mtimeNs !== opened.mtimeNs ||
      after.ctimeNs !== opened.ctimeNs ||
      after.nlink !== 1n ||
      named.ino !== opened.ino ||
      named.dev !== opened.dev ||
      named.isSymbolicLink() ||
      realpathSync(dirname(path)) !== resolve(dirname(path))
    )
      throw new Error("Artifact changed while reading");
    return bytes;
  } finally {
    closeSync(fd);
  }
}

export function collectPublicArtifactFiles(
  distDir: string,
): PublicArtifactFile[] {
  const root = resolve(distDir);
  const rootStat = lstatSync(root);
  if (
    !rootStat.isDirectory() ||
    rootStat.isSymbolicLink() ||
    realpathSync(root) !== root
  )
    throw new Error("dist must be a real directory without symlinks");
  const files: PublicArtifactFile[] = [];
  let total = 0;
  let visited = 0;
  function walk(directory: string, prefix: string): void {
    for (const name of readdirSync(directory).sort(compareCodePoints)) {
      if (++visited > PUBLIC_ARTIFACT_MAX_FILES * 2)
        throw new Error("Too many artifact filesystem entries");
      const artifactPath = `${prefix}${name}`;
      assertPublicArtifactPath(artifactPath);
      const path = join(directory, name);
      const stat = lstatSync(path);
      if (stat.isSymbolicLink()) throw new Error("Symlink artifacts forbidden");
      if (stat.isDirectory()) {
        walk(path, `${artifactPath}/`);
        continue;
      }
      if (!stat.isFile()) throw new Error("Special artifact files forbidden");
      if (
        files.length >= PUBLIC_ARTIFACT_MAX_FILES ||
        total + stat.size > PUBLIC_ARTIFACT_MAX_TOTAL_BYTES
      )
        throw new Error("Artifact total limit exceeded");
      const bytes = readPublicRegularFile(path, PUBLIC_ARTIFACT_MAX_FILE_BYTES);
      total += bytes.byteLength;
      if (total > PUBLIC_ARTIFACT_MAX_TOTAL_BYTES)
        throw new Error("Artifact total limit exceeded");
      files.push({ artifactPath, bytes });
    }
  }
  walk(root, "");
  return files;
}

/** Exclusive creation preserves prior receipts/manifests. Parent directory cannot be a symlink. */
export function writeNewPublicReleaseFile(
  path: string,
  bytes: Uint8Array,
): void {
  const output = resolve(path);
  const parent = dirname(output);
  // Check the existing ancestor before mkdir, so a symlink cannot redirect creation.
  let ancestor = parent;
  while (!existsSync(ancestor)) ancestor = dirname(ancestor);
  if (realpathSync(ancestor) !== ancestor || !lstatSync(ancestor).isDirectory())
    throw new Error("Release output ancestor must be a real directory");
  mkdirSync(parent, { recursive: true });
  if (realpathSync(parent) !== parent || !lstatSync(parent).isDirectory())
    throw new Error("Release output parent must be a real directory");
  writeFileSync(output, bytes, { flag: "wx", mode: 0o600 });
}

/** Read-only artifact/current candidate binding check, not a new publication authorization.
 * The separate release gate remains required. Later evidence/document commits are permitted.
 */
export function verifyPublicArtifactManifest(
  root: string = REPO_ROOT,
): ValidationIssue[] {
  try {
    if (resolveBuildMode() !== "public")
      throw new Error("Manifest verification requires ATLAS_BUILD_MODE=public");
    const audit = verifyPublicArtifact(root);
    if (audit.length) return audit;
    const manifest = parsePublicArtifactManifestBytes(
      readPublicRegularFile(
        join(root, PUBLIC_ARTIFACT_MANIFEST_PATH),
        PUBLIC_RELEASE_MAX_JSON_BYTES,
      ),
    );
    execFileSync(
      "git",
      ["merge-base", "--is-ancestor", manifest.buildCommit, "HEAD"],
      { cwd: root, stdio: "pipe", timeout: 10_000 },
    );
    const input = buildGateInput(root);
    const governance = siteGovernanceRecordSchema.parse(input.governance);
    if (input.build.rendererTreeDigest !== governance.publicRendererTreeDigest)
      throw new Error("Current renderer differs from its authorized digest");
    if (
      !input.launchPolicy ||
      sha256Hex(input.launchPolicy.bytes) !== manifest.launchPolicyDigest ||
      governance.publicLaunchPolicyDigest !== manifest.launchPolicyDigest ||
      requirePublicSiteUrl(governance.publicSiteUrl).origin !==
        manifest.publicSiteUrl ||
      computeCandidateSiteDigest(input) !== manifest.siteDigest
    )
      throw new Error(
        "Manifest policy, origin, or site digest differs from current authorization",
      );
    const loaded = loadContentCollections(root);
    if (loaded.issues.length) return loaded.issues;
    const fresh = createPublicArtifactManifest({
      buildCommit: manifest.buildCommit,
      launchPolicyDigest: manifest.launchPolicyDigest,
      siteDigest: manifest.siteDigest,
      publicSiteUrl: manifest.publicSiteUrl,
      routes: buildPublicRouteInventory(
        selectPublicCases(loaded.cases.map((entry) => entry.record)),
        loaded.updates.map((entry) => entry.record),
      ),
      files: collectPublicArtifactFiles(join(root, "dist")),
    });
    if (
      sha256Hex(publicArtifactManifestBytes(fresh)) !==
      sha256Hex(publicArtifactManifestBytes(manifest))
    )
      throw new Error(
        "Current artifact paths, routes, lengths, headers, or hashes differ from manifest",
      );
    return [];
  } catch (error) {
    return [
      issue(
        "public-artifact-manifest-check",
        PUBLIC_ARTIFACT_MANIFEST_PATH,
        error instanceof Error
          ? error.message
          : "Public manifest verification failed",
      ),
    ];
  }
}

export function generatePublicArtifactManifest(
  root: string = REPO_ROOT,
): string {
  if (resolveBuildMode() !== "public")
    throw new Error("Manifest generation requires ATLAS_BUILD_MODE=public");
  const input = buildGateInput(root);
  const issues = evaluatePublicReleaseGate(input);
  if (issues.length)
    throw new Error(
      `Public release gate failed: ${issues.map((issue) => issue.code).join(", ")}`,
    );
  const identity = currentBuildCommit(root);
  if (
    identity.dirty ||
    identity.commit === null ||
    identity.commit !== input.build.commit
  )
    throw new Error("Public build requires the clean release-gate commit");
  const governance = siteGovernanceRecordSchema.parse(input.governance);
  if (!governance.publicSiteUrl || !governance.publicLaunchPolicyDigest)
    throw new Error("Public origin and launch policy binding are required");
  const siteDigest = computeCandidateSiteDigest(input);
  // A previous dist is never accepted as proof of this clean commit. Astro clears its outDir.
  const astroCli = join(
    dirname(fileURLToPath(import.meta.resolve("astro/package.json"))),
    "bin/astro.mjs",
  );
  execFileSync(process.execPath, [astroCli, "build"], {
    cwd: root,
    env: { ...process.env, ATLAS_BUILD_MODE: "public" },
    stdio: "inherit",
    timeout: 10 * 60_000,
  });
  const after = currentBuildCommit(root);
  if (after.dirty || after.commit !== identity.commit)
    throw new Error("Source identity changed during public build");
  const files = collectPublicArtifactFiles(join(root, "dist"));
  const audit = verifyPublicArtifact(root);
  if (audit.length)
    throw new Error(
      `Public artifact audit failed: ${audit.map((issue) => issue.code).join(", ")}`,
    );
  const loaded = loadContentCollections(root);
  if (loaded.issues.length) throw new Error("Public content failed to load");
  const afterAuditFiles = collectPublicArtifactFiles(join(root, "dist"));
  if (
    files.length !== afterAuditFiles.length ||
    files.some(
      (file, index) =>
        file.artifactPath !== afterAuditFiles[index]!.artifactPath ||
        sha256Hex(file.bytes) !== sha256Hex(afterAuditFiles[index]!.bytes),
    )
  )
    throw new Error("Artifact bytes changed during static audit");
  const manifest = createPublicArtifactManifest({
    buildCommit: identity.commit,
    launchPolicyDigest: governance.publicLaunchPolicyDigest,
    siteDigest,
    publicSiteUrl: requirePublicSiteUrl(governance.publicSiteUrl).origin,
    routes: buildPublicRouteInventory(
      selectPublicCases(loaded.cases.map((entry) => entry.record)),
      loaded.updates.map((entry) => entry.record),
    ),
    files,
  });
  const final = currentBuildCommit(root);
  if (final.dirty || final.commit !== identity.commit)
    throw new Error("Source identity changed during artifact audit");
  const output = join(root, PUBLIC_ARTIFACT_MANIFEST_PATH);
  writeNewPublicReleaseFile(output, publicArtifactManifestBytes(manifest));
  return output;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const args = process.argv.slice(2);
    if (args.length === 1 && args[0] === "--check") {
      const issues = verifyPublicArtifactManifest();
      if (issues.length)
        throw new Error(
          issues
            .map((entry) => `[${entry.code}] ${entry.path}: ${entry.message}`)
            .join("\n"),
        );
      console.log(
        "Public artifact manifest matches current candidate binding and all dist bytes (read-only check; publication authorization still requires the release gate).",
      );
    } else if (args.length === 0) {
      console.log(
        `Public artifact manifest created: ${generatePublicArtifactManifest()}`,
      );
    } else {
      throw new Error(
        "Only --check is accepted; default generation always performs a fresh gated public build",
      );
    }
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "Public manifest generation failed",
    );
    process.exitCode = 1;
  }
}
