/**
 * Fail-closed public release check. Runs before any public build: it loads
 * only real production data (governance record, content collections,
 * append-only registry, release history, durable decisions, external
 * verification) and evaluates every release condition. Any issue exits
 * non-zero with deterministic messages; with the current empty content this
 * gate must fail, naming missing counts, URLs, course links, external
 * verification, and authorization.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseStrictJson } from "../src/lib/contracts/canonical";
import { ATLAS_PUBLIC_LAUNCH_POLICY_PATH } from "../src/lib/contracts/public-launch-policy";
import type { ReleaseArtifactLoader } from "../src/lib/contracts/release-history";
import { resolveBuildMode } from "../src/lib/governance/build-mode";
import { PUBLIC_LAUNCH_REVIEW_SET_PATH } from "../src/lib/governance/public-launch-review-set";
import {
  PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH,
  PUBLIC_MEDICAL_REVIEW_DECISION_V2_PATH,
} from "../src/lib/governance/medical-review-decision-v2";
import {
  evaluatePublicReleaseGate,
  type LoadedDecisionBytes,
  type PublicReleaseGateInput,
} from "../src/lib/governance/release-gate";
import { SITE_GOVERNANCE_DATA_PATH } from "../src/lib/governance/site-digest";
import { videoRightsDecisionPathFor } from "../src/lib/governance/video-rights-decision";
import { REVIEW_SET_V2_MANIFEST_PATH } from "../src/lib/governance/review-set";
import { courseLinkDecisionPathFor } from "../src/lib/rtp/course-link-decision";
import {
  COURSE_LINKS_DATA_PATH,
  RTP_COURSE_SUMMARIES_DATA_PATH,
} from "../src/lib/rtp/course-links";
import {
  loadContentCollections,
  loadRealRegistry,
  registryArtifactLoader,
  REPO_ROOT,
} from "./check-content";
import {
  currentBuildCommit,
  currentRendererTreeDigest,
} from "./generate-review-set";
import { repositoryPublicLaunchReviewSetPhotoInputs } from "./generate-public-launch-review-set";
import {
  scanBrandAssets,
  validateBrandAssetPolicy,
} from "./verify-brand-assets";

export const MEDICAL_REVIEW_DECISION_PATH =
  "review/medical-review-decision.v1.json";
export const PRIVATE_DIST_MANIFEST_PATH =
  "review/private-dist-manifest.v1.json";
export const SERVED_REVIEW_RECEIPT_PATH =
  "review/served-review-receipt.v1.json";
export const EXTERNAL_VERIFICATION_PATH =
  "artifacts/external-verification.v1.json";
export const RELEASE_HISTORY_PATH =
  "public-release-history/public-release-history.v1.json";

function readOptional(root: string, path: string): Uint8Array | null {
  const fullPath = join(root, path);
  return existsSync(fullPath) ? readFileSync(fullPath) : null;
}

function loadDecision(root: string, path: string): LoadedDecisionBytes | null {
  const bytes = readOptional(root, path);
  return bytes === null ? null : { bytes, path };
}

/**
 * Loads launch-policy bytes only after exact path authorization. A wrong or
 * traversal declaration is represented by null and diagnosed by the gate
 * from the unchanged governance value; it is never joined to the repo root.
 */
export function loadPublicLaunchPolicyBinding(
  root: string,
  declaredPath: string | null,
): LoadedDecisionBytes | null {
  if (declaredPath !== ATLAS_PUBLIC_LAUNCH_POLICY_PATH) return null;
  return loadDecision(root, ATLAS_PUBLIC_LAUNCH_POLICY_PATH);
}

/**
 * The public bundle has one fixed repository identity. Governance can enable
 * this loader only through the exact v1 policy path, which is checked before
 * any path is joined or file bytes are read.
 */
export function loadPublicLaunchReviewSetBinding(
  root: string,
  declaredPolicyPath: string | null,
): LoadedDecisionBytes | null {
  if (declaredPolicyPath !== ATLAS_PUBLIC_LAUNCH_POLICY_PATH) return null;
  return loadDecision(root, PUBLIC_LAUNCH_REVIEW_SET_PATH);
}

/**
 * Load both fixed review candidates without deciding which contract applies.
 * The gate selects the public bundle only after the launch policy has fully
 * parsed and digest-bound; an unresolved policy therefore retains the legacy
 * review input. The declared path can authorize only the one fixed public
 * bundle path and is never joined to the repository root.
 */
export function loadReviewSetBindings(
  root: string,
  declaredPolicyPath: string | null,
): Pick<PublicReleaseGateInput, "reviewSetBytes" | "publicLaunchReviewSet"> {
  return {
    reviewSetBytes: readOptional(root, REVIEW_SET_V2_MANIFEST_PATH),
    publicLaunchReviewSet: loadPublicLaunchReviewSetBinding(
      root,
      declaredPolicyPath,
    ),
  };
}

/** Read-only immutable artifact loader from a finalized release commit. */
function releaseCommitLoader(root: string): ReleaseArtifactLoader {
  return (buildCommit: string, path: string): Uint8Array =>
    execFileSync("git", ["show", `${buildCommit}:${path}`], {
      cwd: root,
      maxBuffer: 64 * 1024 * 1024,
    });
}

export function buildGateInput(
  root: string = REPO_ROOT,
): PublicReleaseGateInput {
  const loaded = loadContentCollections(root);
  if (loaded.issues.length > 0) {
    for (const entry of loaded.issues) {
      console.error(`[${entry.code}] ${entry.path}: ${entry.message}`);
    }
    throw new Error("content collections failed to load");
  }
  const registryResult = loadRealRegistry(root);
  if (registryResult.registry === null) {
    for (const entry of registryResult.issues) {
      console.error(`[${entry.code}] ${entry.path}: ${entry.message}`);
    }
    throw new Error("the source-manifest registry failed to load");
  }
  const governance = parseStrictJson(
    readFileSync(join(root, SITE_GOVERNANCE_DATA_PATH), "utf8"),
  );
  const governanceRecord = governance as {
    indexingAuthorization?: { decisionPath?: string | null };
    publicLaunchPolicyPath?: string | null;
  };
  const decisionPath =
    governanceRecord.indexingAuthorization?.decisionPath ?? null;
  const launchPolicyPath = governanceRecord.publicLaunchPolicyPath ?? null;
  const usesPublicLaunchReviewSet =
    launchPolicyPath === ATLAS_PUBLIC_LAUNCH_POLICY_PATH;
  const reviewSetBindings = loadReviewSetBindings(root, launchPolicyPath);
  const externalVerificationBytes = readOptional(
    root,
    EXTERNAL_VERIFICATION_PATH,
  );
  const build = currentBuildCommit(root);
  return {
    now: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    governance,
    publicationDecision:
      decisionPath === null ? null : loadDecision(root, decisionPath),
    cases: loaded.cases.map((entry) => entry.record),
    overviews: loaded.overviews.map((entry) => entry.record),
    updates: loaded.updates.map((entry) => entry.record),
    registry: registryResult.registry,
    loadRegistryArtifact: registryArtifactLoader(root),
    releaseHistoryBytes: readFileSync(join(root, RELEASE_HISTORY_PATH)),
    loadReleaseArtifact: releaseCommitLoader(root),
    // Both candidates are fixed-path inputs. The gate consumes exactly one:
    // the public bundle only after the policy resolves, otherwise legacy v2.
    reviewSetBytes: reviewSetBindings.reviewSetBytes,
    medicalReviewDecisionBytes: readOptional(
      root,
      MEDICAL_REVIEW_DECISION_PATH,
    ),
    reviewArtifactManifestBytes: readOptional(root, PRIVATE_DIST_MANIFEST_PATH),
    servedReviewReceiptBytes: readOptional(root, SERVED_REVIEW_RECEIPT_PATH),
    launchPolicy: loadPublicLaunchPolicyBinding(root, launchPolicyPath),
    publicLaunchReviewSet: reviewSetBindings.publicLaunchReviewSet,
    publicMedicalReviewBundle: usesPublicLaunchReviewSet
      ? loadDecision(root, PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH)
      : null,
    publicMedicalReviewDecision: usesPublicLaunchReviewSet
      ? loadDecision(root, PUBLIC_MEDICAL_REVIEW_DECISION_V2_PATH)
      : null,
    publicLaunchReviewSetPhotoInputs: usesPublicLaunchReviewSet
      ? repositoryPublicLaunchReviewSetPhotoInputs(root)
      : null,
    loadVideoRightsDecision: (caseId: string) =>
      loadDecision(root, videoRightsDecisionPathFor(caseId)),
    externalVerification:
      externalVerificationBytes === null
        ? null
        : parseStrictJson(
            Buffer.from(externalVerificationBytes).toString("utf8"),
          ),
    courseLinks: parseStrictJson(
      readFileSync(join(root, COURSE_LINKS_DATA_PATH), "utf8"),
    ),
    courseSummaries: parseStrictJson(
      readFileSync(join(root, RTP_COURSE_SUMMARIES_DATA_PATH), "utf8"),
    ),
    loadCourseLinkDecision: (courseKey: string) =>
      loadDecision(root, courseLinkDecisionPathFor(courseKey)),
    build: {
      commit: build.commit,
      dirty: build.dirty,
      rendererTreeDigest: currentRendererTreeDigest(root),
    },
    brandFindings: [
      ...validateBrandAssetPolicy(root),
      ...scanBrandAssets(root),
    ].map((entry) => entry.path),
  };
}

function main(): void {
  const mode = resolveBuildMode();
  if (mode !== "public") {
    console.error(
      `release-check FAILED — ATLAS_BUILD_MODE must be public, got ${mode}`,
    );
    process.exit(1);
  }
  const input = buildGateInput(REPO_ROOT);
  const issues = evaluatePublicReleaseGate(input);
  if (issues.length === 0) {
    console.log("release-check OK — every public release condition holds");
    return;
  }
  for (const entry of issues) {
    console.error(`[${entry.code}] ${entry.path}: ${entry.message}`);
  }
  console.error(
    `release-check FAILED with ${issues.length} issue(s); the public release gate is closed`,
  );
  process.exit(1);
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
