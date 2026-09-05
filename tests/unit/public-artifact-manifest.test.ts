import * as childProcess from "node:child_process";
import {
  existsSync,
  linkSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { canonicalJson, sha256Hex } from "../../src/lib/contracts/canonical";
import { PUBLIC_SECURITY_HEADERS } from "../../src/lib/security/public-header-contract";
import {
  createPublicArtifactManifest,
  parsePublicArtifactManifestBytes,
  publicArtifactManifestBytes,
  publicArtifactManifestDigest,
  PUBLIC_ARTIFACT_MAX_FILE_BYTES,
  PUBLIC_ARTIFACT_MANIFEST_PATH,
} from "../../src/lib/governance/public-artifact-manifest";
import {
  collectPublicArtifactFiles,
  readPublicRegularFile,
  verifyPublicArtifactManifest,
  writeNewPublicReleaseFile,
} from "../../scripts/generate-public-artifact-manifest";
import * as artifactAudit from "../../scripts/verify-public-artifact";
import * as releaseCheck from "../../scripts/release-check";
import * as releaseGate from "../../src/lib/governance/release-gate";
import * as contentLoader from "../../scripts/check-content";
import * as publicRoutes from "../../src/lib/routes/public-routes";

vi.mock("node:child_process", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:child_process")>();
  return { ...actual, execFileSync: vi.fn(actual.execFileSync) };
});

const cleanupRoots: string[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  for (const root of cleanupRoots.splice(0))
    rmSync(root, { recursive: true, force: true });
});
function temporaryRoot(): string {
  const root = mkdtempSync(
    join(realpathSync(tmpdir()), "atlas-fictional-public-manifest-"),
  );
  cleanupRoots.push(root);
  return root;
}
function writeFixtureFiles(
  root: string,
  files: ReturnType<typeof fictionalManifestInput>["files"],
): void {
  for (const file of files) {
    const path = join(root, "dist", file.artifactPath);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.bytes);
  }
}

// Fictional bytes only: this fixture grants no publication authority.
export function fictionalManifestInput() {
  const bytes = (text: string) => new TextEncoder().encode(text);
  return {
    buildCommit: "a".repeat(40),
    launchPolicyDigest: "b".repeat(64),
    siteDigest: "c".repeat(64),
    publicSiteUrl: "https://fictional.example",
    routes: [
      {
        path: "/",
        artifactPath: "index.html",
        contentType: "text/html" as const,
        status: 200 as const,
        indexable: true,
      },
      {
        path: "/404.html",
        artifactPath: "404.html",
        contentType: "text/html" as const,
        status: 404 as const,
        indexable: false,
      },
    ],
    files: [
      { artifactPath: "index.html", bytes: bytes("<html>fictional</html>") },
      {
        artifactPath: "404.html",
        bytes: bytes("<html>fictional missing</html>"),
      },
      { artifactPath: "_astro/test.Ab12.js", bytes: bytes("void 0;") },
      {
        artifactPath: "_headers",
        bytes: bytes(
          `/*\n${Object.entries(PUBLIC_SECURITY_HEADERS)
            .map(([name, value]) => `  ${name}: ${value}`)
            .join(
              "\n",
            )}\n/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
        ),
      },
    ],
  };
}

describe("public artifact manifest", () => {
  it("uses Pages' 25 MiB per-file limit and rejects oversized bytes before hashing", () => {
    expect(PUBLIC_ARTIFACT_MAX_FILE_BYTES).toBe(25 * 1024 * 1024);
    const input = fictionalManifestInput();
    expect(() =>
      createPublicArtifactManifest({
        ...input,
        files: [
          ...input.files,
          {
            artifactPath: "oversized.png",
            bytes: new Uint8Array(PUBLIC_ARTIFACT_MAX_FILE_BYTES + 1),
          },
        ],
      }),
    ).toThrow("Oversized");
  });
  it("is deterministic and binds every route and asset, excluding deployment config from requests", () => {
    const input = fictionalManifestInput();
    const manifest = createPublicArtifactManifest(input);
    expect(
      publicArtifactManifestBytes(
        createPublicArtifactManifest({
          ...input,
          files: [...input.files].reverse(),
          routes: [...input.routes].reverse(),
        }),
      ),
    ).toEqual(publicArtifactManifestBytes(manifest));
    expect(
      parsePublicArtifactManifestBytes(publicArtifactManifestBytes(manifest)),
    ).toEqual(manifest);
    expect(
      manifest.entries.find((e) => e.artifactPath === "_headers"),
    ).toMatchObject({
      kind: "deployment-config",
      routePath: null,
      expectedStatus: null,
      requiredHeaders: {},
    });
    expect(
      manifest.entries.find((e) => e.artifactPath.startsWith("_astro/"))
        ?.requiredHeaders["cache-control"],
    ).toBe("public, max-age=31536000, immutable");
    expect(publicArtifactManifestDigest(manifest)).toMatch(/^[a-f0-9]{64}$/);
  });
  it.each([
    "../escape.js",
    "/absolute.js",
    "a/../escape.js",
    "a//x.js",
    "a\\x.js",
    "%2e%2e/x.js",
    ".env",
    "review/index.html",
    "_redirects",
    "public-artifact-manifest.v1.json",
    "release/receipt.json",
  ])("rejects unsafe or private file %s", (artifactPath) => {
    const input = fictionalManifestInput();
    input.files.push({ artifactPath, bytes: new Uint8Array() });
    expect(() => createPublicArtifactManifest(input)).toThrow();
  });
  it("rejects duplicate paths, missing routes, and unregistered HTML", () => {
    const input = fictionalManifestInput();
    expect(() =>
      createPublicArtifactManifest({
        ...input,
        files: [...input.files, input.files[0]!],
      }),
    ).toThrow();
    expect(() =>
      createPublicArtifactManifest({ ...input, files: input.files.slice(1) }),
    ).toThrow();
    expect(() =>
      createPublicArtifactManifest({
        ...input,
        files: [
          ...input.files,
          { artifactPath: "extra/index.html", bytes: new Uint8Array() },
        ],
      }),
    ).toThrow();
  });
  it("cannot relabel private JSON configuration as a served route", () => {
    const input = fictionalManifestInput();
    expect(() =>
      createPublicArtifactManifest({
        ...input,
        routes: [
          ...input.routes,
          {
            path: "/package.json",
            artifactPath: "package.json",
            contentType: "application/json",
            status: 200,
            indexable: false,
          },
        ],
        files: [
          ...input.files,
          {
            artifactPath: "package.json",
            bytes: new TextEncoder().encode("{}"),
          },
        ],
      }),
    ).toThrow("Route identity mismatch");
  });
  it("rejects HTTP, noncanonical origins, weakened headers, totals and route substitutions", () => {
    const input = fictionalManifestInput();
    for (const publicSiteUrl of [
      "http://fictional.example",
      "https://fictional.example/path",
      "https://user@fictional.example",
      "https://fictional.example/",
    ]) {
      expect(() =>
        createPublicArtifactManifest({ ...input, publicSiteUrl }),
      ).toThrow();
    }
    const manifest = createPublicArtifactManifest(input);
    for (const change of [
      { ...manifest, totalByteLength: manifest.totalByteLength + 1 },
      { ...manifest, entries: manifest.entries.slice(1) },
      { ...manifest, unexpected: true },
      {
        ...manifest,
        entries: manifest.entries.map((e) =>
          e.routePath === "/" ? { ...e, routePath: "/elsewhere/" } : e,
        ),
      },
      {
        ...manifest,
        entries: manifest.entries.map((e) =>
          e.routePath === "/" ? { ...e, requiredHeaders: {} } : e,
        ),
      },
    ])
      expect(() =>
        parsePublicArtifactManifestBytes(
          new TextEncoder().encode(canonicalJson(change)),
        ),
      ).toThrow();
    expect(() =>
      parsePublicArtifactManifestBytes(
        new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
      ),
    ).toThrow();
  });
});

describe("public artifact filesystem boundaries", () => {
  it("collects exact regular bytes and refuses symlink files, directories, and dist roots", () => {
    const root = temporaryRoot();
    const input = fictionalManifestInput();
    writeFixtureFiles(root, input.files);
    expect(
      collectPublicArtifactFiles(join(root, "dist"))
        .map((file) => file.artifactPath)
        .sort(),
    ).toEqual(input.files.map((file) => file.artifactPath).sort());
    symlinkSync(
      join(root, "dist", "index.html"),
      join(root, "dist", "alias.html"),
    );
    expect(() => collectPublicArtifactFiles(join(root, "dist"))).toThrow(
      "Symlink",
    );
    expect(() =>
      readPublicRegularFile(join(root, "dist", "alias.html"), 1024),
    ).toThrow("regular file");
    rmSync(join(root, "dist", "alias.html"));
    mkdirSync(join(root, "outside"));
    symlinkSync(join(root, "outside"), join(root, "dist", "alias-dir"));
    expect(() => collectPublicArtifactFiles(join(root, "dist"))).toThrow(
      "Symlink",
    );
    symlinkSync(join(root, "dist"), join(root, "dist-alias"));
    expect(() => collectPublicArtifactFiles(join(root, "dist-alias"))).toThrow(
      "real directory",
    );
  });
  it("rejects hardlinks, oversized sparse files, and special FIFO files without opening them", () => {
    const root = temporaryRoot();
    mkdirSync(join(root, "dist"));
    writeFileSync(join(root, "source.png"), "fictional");
    linkSync(join(root, "source.png"), join(root, "dist", "linked.png"));
    expect(() => collectPublicArtifactFiles(join(root, "dist"))).toThrow(
      "one hard link",
    );
    rmSync(join(root, "dist", "linked.png"));
    const oversized = join(root, "dist", "oversized.png");
    writeFileSync(oversized, "");
    truncateSync(oversized, PUBLIC_ARTIFACT_MAX_FILE_BYTES + 1);
    expect(() => collectPublicArtifactFiles(join(root, "dist"))).toThrow(
      "bounded regular file",
    );
    rmSync(oversized);
    const fifo = join(root, "dist", "pipe.png");
    childProcess.execFileSync("mkfifo", [fifo], { timeout: 5_000 });
    expect(() => collectPublicArtifactFiles(join(root, "dist"))).toThrow(
      "Special artifact files",
    );
    expect(() => readPublicRegularFile(fifo, 1024)).toThrow("regular file");
  });
  it("preserves existing output and rejects symlink-directed writes before creating directories", () => {
    const root = temporaryRoot();
    const output = join(root, "release", "receipt.json");
    writeNewPublicReleaseFile(
      output,
      new TextEncoder().encode("fictional first result"),
    );
    expect(() => writeNewPublicReleaseFile(output, new Uint8Array())).toThrow();
    expect(readFileSync(output, "utf8")).toBe("fictional first result");
    const outside = join(root, "outside");
    mkdirSync(outside);
    symlinkSync(outside, join(root, "alias"));
    expect(() =>
      writeNewPublicReleaseFile(
        join(root, "alias", "nested", "receipt.json"),
        new Uint8Array(),
      ),
    ).toThrow("real directory");
    expect(existsSync(join(outside, "nested"))).toBe(false);
    symlinkSync(output, join(root, "receipt-link.json"));
    expect(() =>
      writeNewPublicReleaseFile(
        join(root, "receipt-link.json"),
        new Uint8Array(),
      ),
    ).toThrow();
    expect(readFileSync(output, "utf8")).toBe("fictional first result");
  });
});

function fictionalCheckerFixture() {
  const root = temporaryRoot();
  const input = fictionalManifestInput();
  const policyBytes = new TextEncoder().encode(
    "fictional policy, no authority",
  );
  input.launchPolicyDigest = sha256Hex(policyBytes);
  writeFixtureFiles(root, input.files);
  const manifest = createPublicArtifactManifest(input);
  const manifestPath = join(root, PUBLIC_ARTIFACT_MANIFEST_PATH);
  writeNewPublicReleaseFile(
    manifestPath,
    publicArtifactManifestBytes(manifest),
  );
  const governance = {
    schemaVersion: 1,
    siteStatus: "public-approved",
    allowIndexing: true,
    currentUpdateId: null,
    currentReviewSetDigest: null,
    medicalReviewDecisionDigest: null,
    reviewedContentCommit: input.buildCommit,
    publicRendererTreeDigest: "d".repeat(64),
    baseReleaseDigest: null,
    baseHistoryBytesDigest: null,
    publicSiteUrl: input.publicSiteUrl,
    privacyPolicyUrl: null,
    rightsPolicyUrl: null,
    publicRightsPolicyVersion: null,
    courseLinkPolicyVersion: null,
    publicLaunchPolicyPath: "src/data/governance/atlas-public-launch-v1.json",
    publicLaunchPolicyDigest: input.launchPolicyDigest,
    indexingAuthorization: {
      status: "not-requested",
      authorizedBy: null,
      authorizedAt: null,
      authorizedSiteDigest: null,
      decisionPath: null,
      decisionDigest: null,
    },
  };
  // Only the binding layer is under test. No fictional approval is passed through the real gate.
  const gateInput = {
    governance,
    launchPolicy: {
      path: governance.publicLaunchPolicyPath,
      bytes: policyBytes,
    },
    build: {
      commit: "e".repeat(40),
      dirty: true,
      rendererTreeDigest: governance.publicRendererTreeDigest,
    },
  } as unknown as releaseGate.PublicReleaseGateInput;
  vi.stubEnv("ATLAS_BUILD_MODE", "public");
  const audit = vi
    .spyOn(artifactAudit, "verifyPublicArtifact")
    .mockReturnValue([]);
  vi.spyOn(releaseCheck, "buildGateInput").mockReturnValue(gateInput);
  const candidate = vi
    .spyOn(releaseGate, "computeCandidateSiteDigest")
    .mockReturnValue(input.siteDigest);
  const gate = vi.spyOn(releaseGate, "evaluatePublicReleaseGate");
  vi.spyOn(contentLoader, "loadContentCollections").mockReturnValue({
    cases: [],
    overviews: [],
    updates: [],
    issues: [],
  });
  vi.spyOn(publicRoutes, "buildPublicRouteInventory").mockReturnValue(
    input.routes,
  );
  const command = vi
    .spyOn(childProcess, "execFileSync")
    .mockImplementation((file, args) => {
      expect(file).toBe("git");
      expect(args).toEqual([
        "merge-base",
        "--is-ancestor",
        input.buildCommit,
        "HEAD",
      ]);
      return Buffer.alloc(0);
    });
  return {
    root,
    input,
    manifestPath,
    gateInput,
    candidate,
    gate,
    audit,
    command,
  };
}

describe("read-only public manifest check", () => {
  it("matches all bytes after later evidence commits, without building, overwriting, or granting gate authority", () => {
    const f = fictionalCheckerFixture();
    const before = readFileSync(f.manifestPath);
    expect(verifyPublicArtifactManifest(f.root)).toEqual([]);
    expect(readFileSync(f.manifestPath)).toEqual(before);
    expect(f.command).toHaveBeenCalledTimes(1);
    expect(f.gate).not.toHaveBeenCalled();
    expect(f.gateInput.build.dirty).toBe(true);
  });
  it.each(["replace", "remove", "extra"])(
    "rejects %s artifact mutations without changing manifest",
    (mutation) => {
      const f = fictionalCheckerFixture();
      const before = readFileSync(f.manifestPath);
      if (mutation === "replace")
        writeFileSync(
          join(f.root, "dist", "index.html"),
          "<html>substitute</html>",
        );
      if (mutation === "remove")
        rmSync(join(f.root, "dist", "_astro", "test.Ab12.js"));
      if (mutation === "extra")
        writeFileSync(join(f.root, "dist", "extra.png"), "fictional-extra");
      expect(verifyPublicArtifactManifest(f.root)).not.toEqual([]);
      expect(readFileSync(f.manifestPath)).toEqual(before);
    },
  );
  it.each(["origin", "policy", "site", "renderer"])(
    "rejects current %s binding drift",
    (mutation) => {
      const f = fictionalCheckerFixture();
      if (mutation === "origin")
        (f.gateInput.governance as { publicSiteUrl: string }).publicSiteUrl =
          "https://changed.example";
      if (mutation === "policy")
        f.gateInput.launchPolicy!.bytes = new TextEncoder().encode(
          "changed fictional policy",
        );
      if (mutation === "site") f.candidate.mockReturnValue("f".repeat(64));
      if (mutation === "renderer")
        f.gateInput.build.rendererTreeDigest = "f".repeat(64);
      expect(verifyPublicArtifactManifest(f.root)).not.toEqual([]);
    },
  );
  it("returns static audit failures before loading manifest or invoking commands", () => {
    const f = fictionalCheckerFixture();
    const issue = {
      code: "fictional-static-failure",
      path: "index.html",
      message: "fictional mismatch",
    };
    f.audit.mockReturnValue([issue]);
    expect(verifyPublicArtifactManifest(f.root)).toEqual([issue]);
    expect(f.command).not.toHaveBeenCalled();
  });
});
