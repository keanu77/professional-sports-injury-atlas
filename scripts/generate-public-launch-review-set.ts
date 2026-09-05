/** Deterministic generator for the atlas-public-launch-v1 review bundle. */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import {
  issue,
  parseStrictJson,
  sha256Hex,
  type ValidationIssue,
} from "../src/lib/contracts/canonical";
import { validateCaseSourceBinding } from "../src/lib/contracts/cross-validation";
import {
  ATLAS_PUBLIC_LAUNCH_CASE_IDS,
  ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  parsePublicLaunchPolicyBytes,
} from "../src/lib/contracts/public-launch-policy";
import {
  PLAYER_PHOTO_REGISTRY_V8_PATH,
  PLAYER_PHOTO_REGISTRY_V8_SHA256,
  type PlayerPhotoRegistryV8,
} from "../src/lib/contracts/player-photo-registry-v8";
import {
  validateSourceManifestRegistryArtifacts,
  type RegistryArtifactLoader,
} from "../src/lib/contracts/source-manifest-registry";
import {
  buildPublicLaunchReviewSet,
  canonicalPublicLaunchReviewSetBytes,
  PUBLIC_LAUNCH_REVIEW_SET_PATH,
  type PublicLaunchReviewSetBuildInput,
  type PublicLaunchReviewSetPhotoInputs,
} from "../src/lib/governance/public-launch-review-set";
import {
  loadContentCollections,
  loadRealRegistry,
  registryArtifactLoader,
  REPO_ROOT,
} from "./check-content";
import { currentRendererTreeDigest } from "./generate-review-set";

const REQUIRED_NODE_VERSION = "v24.14.0";

function readRequiredFile(root: string, path: string): Buffer {
  const absolutePath = join(root, path);
  if (!existsSync(absolutePath))
    throw new Error(`missing required file ${path}`);
  return readFileSync(absolutePath);
}

function readAuthorizedPhotoFile(
  root: string,
  path: string,
  authorizedPaths: ReadonlySet<string>,
): Buffer {
  if (!authorizedPaths.has(path)) {
    throw new Error(`unauthorized public launch photo path ${path}`);
  }
  return readRequiredFile(root, path);
}

/**
 * Load photo inputs only after the registry's exact immutable digest is known.
 * The digest-bound registry is the allowlist: no registry-provided path is read
 * before that exact-byte check succeeds.
 */
export function repositoryPublicLaunchReviewSetPhotoInputs(
  root: string = REPO_ROOT,
): PublicLaunchReviewSetPhotoInputs {
  const photoRegistryBytes = readRequiredFile(
    root,
    PLAYER_PHOTO_REGISTRY_V8_PATH,
  );
  const photoRegistryDigest = sha256Hex(photoRegistryBytes);
  if (photoRegistryDigest !== PLAYER_PHOTO_REGISTRY_V8_SHA256) {
    throw new Error(
      `${PLAYER_PHOTO_REGISTRY_V8_PATH} differs from its immutable v8 digest`,
    );
  }
  const parsed = parseStrictJson(photoRegistryBytes.toString("utf8"));
  if (
    parsed === null ||
    typeof parsed !== "object" ||
    !Array.isArray((parsed as { selections?: unknown }).selections)
  ) {
    throw new Error(`${PLAYER_PHOTO_REGISTRY_V8_PATH} is malformed`);
  }
  const photoRegistry = parsed as PlayerPhotoRegistryV8;
  const authorizedPaths = new Set<string>();
  for (const selection of photoRegistry.selections) {
    const path = selection?.localFile?.path;
    if (typeof path !== "string" || path.length === 0) {
      throw new Error(
        `${PLAYER_PHOTO_REGISTRY_V8_PATH} has an invalid asset path`,
      );
    }
    authorizedPaths.add(path);
  }
  const localPhotoDigests = new Map<string, string>();
  for (const path of authorizedPaths) {
    localPhotoDigests.set(
      path,
      sha256Hex(readAuthorizedPhotoFile(root, path, authorizedPaths)),
    );
  }
  return {
    photoRegistryPath: PLAYER_PHOTO_REGISTRY_V8_PATH,
    photoRegistryDigest,
    photoRegistry,
    localPhotoDigests,
  };
}

export function repositoryPublicLaunchReviewSetInputs(
  root: string = REPO_ROOT,
): PublicLaunchReviewSetBuildInput {
  const policyBytes = readRequiredFile(root, ATLAS_PUBLIC_LAUNCH_POLICY_PATH);
  const parsedPolicy = parsePublicLaunchPolicyBytes(policyBytes);
  if (parsedPolicy.policy === null) {
    throw new Error(
      `invalid public launch policy: ${parsedPolicy.issues
        .map((entry) => entry.code)
        .join(", ")}`,
    );
  }
  const loaded = loadContentCollections(root);
  if (loaded.issues.length > 0) {
    throw new Error(
      `content collections are invalid: ${loaded.issues
        .map((entry) => `${entry.code}:${entry.path}`)
        .join(", ")}`,
    );
  }
  const registryResult = loadRealRegistry(root);
  if (registryResult.registry === null) {
    throw new Error(
      `source registry is invalid: ${registryResult.issues
        .map((entry) => entry.code)
        .join(", ")}`,
    );
  }
  const photoInputs = repositoryPublicLaunchReviewSetPhotoInputs(root);
  const update = loaded.updates.find(
    (entry) => entry.record.id === parsedPolicy.policy!.currentUpdateId,
  )?.record;
  if (update === undefined) {
    throw new Error(
      `missing current update ${parsedPolicy.policy.currentUpdateId}`,
    );
  }
  return {
    policy: parsedPolicy.policy,
    policyDigest: parsedPolicy.policyDigest,
    cases: loaded.cases.map((entry) => entry.record),
    overviews: loaded.overviews.map((entry) => entry.record),
    currentUpdate: update,
    rendererTreeDigest: currentRendererTreeDigest(root),
    registry: registryResult.registry,
    ...photoInputs,
  };
}

export function generatePublicLaunchReviewSetBytes(
  input: PublicLaunchReviewSetBuildInput,
  loadRegistryArtifact: RegistryArtifactLoader,
): string {
  assertPublicLaunchSourcePreflight(input, loadRegistryArtifact);
  return canonicalPublicLaunchReviewSetBytes(buildPublicLaunchReviewSet(input));
}

function sourcePreflightError(issues: readonly ValidationIssue[]): Error {
  return new Error(
    [
      "public launch source preflight failed",
      ...issues.map(
        (entry) => `[${entry.code}] ${entry.path}: ${entry.message}`,
      ),
    ].join("\n"),
  );
}

/** Validate the immutable registry artifacts and every exact launch binding. */
export function assertPublicLaunchSourcePreflight(
  input: PublicLaunchReviewSetBuildInput,
  loadRegistryArtifact: RegistryArtifactLoader,
): void {
  const artifactIssues = validateSourceManifestRegistryArtifacts(
    input.registry,
    loadRegistryArtifact,
  );
  if (artifactIssues.length > 0) throw sourcePreflightError(artifactIssues);

  const sourceBindingIssues: ValidationIssue[] = [];
  for (const caseId of ATLAS_PUBLIC_LAUNCH_CASE_IDS) {
    const matches = input.cases.filter((record) => record.id === caseId);
    if (matches.length !== 1) {
      sourceBindingIssues.push(
        issue(
          "public-launch-source-case-count",
          caseId,
          `expected exactly one launch case, found ${matches.length}`,
        ),
      );
      continue;
    }
    sourceBindingIssues.push(
      ...validateCaseSourceBinding(
        matches[0]!,
        input.registry,
        loadRegistryArtifact,
      ).map((entry) => ({
        ...entry,
        path: `${caseId}.${entry.path}`,
      })),
    );
  }
  if (sourceBindingIssues.length > 0) {
    throw sourcePreflightError(sourceBindingIssues);
  }
}

export function runPublicLaunchReviewSetGenerator(
  root: string = REPO_ROOT,
  check = false,
): { bytes: string; digest: string } {
  if (process.version !== REQUIRED_NODE_VERSION) {
    throw new Error(
      `public launch review-set generation requires Node ${REQUIRED_NODE_VERSION}; received ${process.version}`,
    );
  }
  const bytes = generatePublicLaunchReviewSetBytes(
    repositoryPublicLaunchReviewSetInputs(root),
    registryArtifactLoader(root),
  );
  const digest = sha256Hex(bytes);
  const target = join(root, PUBLIC_LAUNCH_REVIEW_SET_PATH);
  if (check) {
    if (!existsSync(target) || readFileSync(target, "utf8") !== bytes) {
      throw new Error(
        `${PUBLIC_LAUNCH_REVIEW_SET_PATH} is missing or stale; run npm run public-launch-review-set:generate`,
      );
    }
  } else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  return { bytes, digest };
}

function main(): void {
  const check = process.argv.includes("--check");
  const result = runPublicLaunchReviewSetGenerator(REPO_ROOT, check);
  console.log(
    `public launch review-set ${check ? "OK" : "generated"} — ${result.digest}`,
  );
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
