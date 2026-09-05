import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  canonicalJson,
  parseStrictJson,
  sha256Hex,
} from "../../src/lib/contracts/canonical";
import {
  ATLAS_PUBLIC_LAUNCH_CASE_IDS,
  ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
} from "../../src/lib/contracts/public-launch-policy";
import {
  PUBLIC_LAUNCH_REVIEW_SET_PATH,
  parsePublicLaunchReviewSetBytes,
} from "../../src/lib/governance/public-launch-review-set";
import { evaluatePublicReleaseGate } from "../../src/lib/governance/release-gate";
import {
  generatePublicLaunchReviewSetBytes,
  repositoryPublicLaunchReviewSetInputs,
} from "../../scripts/generate-public-launch-review-set";
import { registryArtifactLoader } from "../../scripts/check-content";
import { buildGateInput } from "../../scripts/release-check";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const cleanupRoots: string[] = [];

afterEach(() => {
  for (const root of cleanupRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function isolatedRegistryLoader(
  input: ReturnType<typeof repositoryPublicLaunchReviewSetInputs>,
  omittedPath: string | null = null,
) {
  const root = mkdtempSync(join(tmpdir(), "atlas-public-launch-sources-"));
  cleanupRoots.push(root);
  for (const entry of input.registry.entries) {
    for (const path of [entry.manifestPath, entry.sourceReviewDecisionPath]) {
      if (path === omittedPath) continue;
      const target = join(root, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, readFileSync(join(ROOT, path)));
    }
  }
  return registryArtifactLoader(root);
}

function thrownMessage(action: () => unknown): string {
  try {
    action();
  } catch (error) {
    if (error instanceof Error) return error.message;
    return String(error);
  }
  throw new Error("expected action to throw");
}

function committedBytes(): string {
  return readFileSync(
    new URL(`../../${PUBLIC_LAUNCH_REVIEW_SET_PATH}`, import.meta.url),
    "utf8",
  );
}

function parsedManifest() {
  const result = parsePublicLaunchReviewSetBytes(committedBytes());
  expect(result.issues).toEqual([]);
  expect(result.manifest).not.toBeNull();
  return result.manifest!;
}

function publicLaunchGateInput() {
  const source = repositoryPublicLaunchReviewSetInputs(ROOT);
  const policyBytes = readFileSync(
    new URL(`../../${ATLAS_PUBLIC_LAUNCH_POLICY_PATH}`, import.meta.url),
  );
  const bytes = committedBytes();
  const input = buildGateInput(ROOT) as any;
  input.governance = structuredClone(input.governance);
  input.governance.publicLaunchPolicyPath = ATLAS_PUBLIC_LAUNCH_POLICY_PATH;
  input.governance.publicLaunchPolicyDigest = sha256Hex(policyBytes);
  input.governance.currentReviewSetDigest = sha256Hex(bytes);
  input.launchPolicy = {
    bytes: policyBytes,
    path: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  };
  input.publicLaunchReviewSet = {
    bytes,
    path: PUBLIC_LAUNCH_REVIEW_SET_PATH,
  };
  input.publicLaunchReviewSetPhotoInputs = {
    photoRegistryPath: source.photoRegistryPath,
    photoRegistryDigest: source.photoRegistryDigest,
    photoRegistry: source.photoRegistry,
    localPhotoDigests: source.localPhotoDigests,
  };
  return input;
}

function gateCodes(
  input: ReturnType<typeof publicLaunchGateInput>,
): Set<string> {
  return new Set(evaluatePublicReleaseGate(input).map((entry) => entry.code));
}

describe("public-launch review-set v1", () => {
  it("contains only the public launch policy, current public content, source, photo, renderer, and presentation bindings", () => {
    const manifest = parsedManifest();
    expect(Object.keys(manifest).sort()).toEqual(
      [
        "cases",
        "currentUpdate",
        "launchPolicy",
        "manifestType",
        "overviews",
        "photoCreditBindings",
        "presentationCounts",
        "rendererTreeDigest",
        "schemaVersion",
        "sourcePolicyBindings",
        "videoPresentations",
      ].sort(),
    );
    expect(manifest.launchPolicy.path).toBe(ATLAS_PUBLIC_LAUNCH_POLICY_PATH);
    expect(manifest.cases.map(({ caseId }) => caseId)).toEqual(
      ATLAS_PUBLIC_LAUNCH_CASE_IDS,
    );
    expect(manifest.cases).toHaveLength(26);
    expect(manifest.overviews.map(({ injuryCode }) => injuryCode)).toEqual([
      "achilles-rupture",
      "acl",
      "ankle-sprain",
    ]);
    expect(manifest.currentUpdate.updateId).toBe("2026-q3");
    expect(manifest.sourcePolicyBindings).toHaveLength(26);
    expect(manifest.photoCreditBindings).toHaveLength(26);
    expect(manifest.videoPresentations).toHaveLength(26);
  });

  it("requires exactly five embeds, three YouTube links, and eighteen NBA citations", () => {
    const manifest = parsedManifest();
    expect(manifest.presentationCounts).toEqual({
      "nba-citation": 18,
      "youtube-embed": 5,
      "youtube-external": 3,
    });
    expect(
      Object.fromEntries(
        ["nba-citation", "youtube-embed", "youtube-external"].map((mode) => [
          mode,
          manifest.videoPresentations.filter((entry) => entry.mode === mode)
            .length,
        ]),
      ),
    ).toEqual(manifest.presentationCounts);
  });

  it("regenerates byte-identically from current source bytes", () => {
    const firstInput = repositoryPublicLaunchReviewSetInputs(ROOT);
    const secondInput = repositoryPublicLaunchReviewSetInputs(ROOT);
    const first = generatePublicLaunchReviewSetBytes(
      firstInput,
      registryArtifactLoader(ROOT),
    );
    const second = generatePublicLaunchReviewSetBytes(
      secondInput,
      registryArtifactLoader(ROOT),
    );
    expect(second).toBe(first);
    expect(first).toBe(committedBytes());
  });

  it("aborts before emitting bytes when a launch case candidate ID is stale", () => {
    const input = structuredClone(repositoryPublicLaunchReviewSetInputs(ROOT));
    const target = input.cases[0]!;
    target.sourceManifestBinding.candidateId = "CAND-NOT-IN-MANIFEST";
    const loadArtifact = isolatedRegistryLoader(input);

    const first = thrownMessage(() =>
      generatePublicLaunchReviewSetBytes(input, loadArtifact),
    );
    const second = thrownMessage(() =>
      generatePublicLaunchReviewSetBytes(input, loadArtifact),
    );
    expect(second).toBe(first);
    expect(first).toContain(
      `[binding-entry-missing] ${target.id}.sourceManifestBinding.candidateId`,
    );
  });

  it("aborts before emitting bytes when a launch case entry digest is stale", () => {
    const input = structuredClone(repositoryPublicLaunchReviewSetInputs(ROOT));
    const target = input.cases[0]!;
    target.sourceManifestBinding.entryDigest = "0".repeat(64);
    const loadArtifact = isolatedRegistryLoader(input);

    const first = thrownMessage(() =>
      generatePublicLaunchReviewSetBytes(input, loadArtifact),
    );
    const second = thrownMessage(() =>
      generatePublicLaunchReviewSetBytes(input, loadArtifact),
    );
    expect(second).toBe(first);
    expect(first).toContain(
      `[binding-entry-digest] ${target.id}.sourceManifestBinding.entryDigest`,
    );
  });

  it("aborts before emitting bytes when a registered artifact is missing", () => {
    const input = repositoryPublicLaunchReviewSetInputs(ROOT);
    const missingPath = input.registry.entries[0]!.manifestPath;
    const loadArtifact = isolatedRegistryLoader(input, missingPath);

    expect(() =>
      generatePublicLaunchReviewSetBytes(input, loadArtifact),
    ).toThrow(`[artifact-missing] ${missingPath}`);
  });

  it("rejects follow-up digests, pending-signoff strings, and review-only routes", () => {
    const base = parseStrictJson(committedBytes()) as Record<string, unknown>;
    for (const mutate of [
      (value: Record<string, unknown>) => {
        value.followUpDigests = [];
      },
      (value: Record<string, unknown>) => {
        (value.cases as Array<Record<string, unknown>>)[0]!.caseId =
          "pending-owner-signoff";
      },
      (value: Record<string, unknown>) => {
        value.reviewRoutes = ["/review/review-set.json"];
      },
    ]) {
      const altered = structuredClone(base);
      mutate(altered);
      expect(
        parsePublicLaunchReviewSetBytes(canonicalJson(altered)).manifest,
      ).toBeNull();
    }
  });

  it("rejects duplicate keys and trailing newlines", () => {
    const bytes = committedBytes();
    expect(parsePublicLaunchReviewSetBytes(`${bytes}\n`).manifest).toBeNull();
    expect(
      parsePublicLaunchReviewSetBytes(
        bytes.replace(
          '"schemaVersion":1',
          '"schemaVersion":1,"schemaVersion":1',
        ),
      ).manifest,
    ).toBeNull();
  });

  it("fails closed when a tuple or fixed presentation count is stale", () => {
    const base = parseStrictJson(committedBytes()) as any;
    base.cases[0].clinicalDigest = "0".repeat(64);
    expect(
      parsePublicLaunchReviewSetBytes(canonicalJson(base)).manifest,
    ).not.toBeNull();
    const countDrift = parseStrictJson(committedBytes()) as any;
    countDrift.presentationCounts["youtube-embed"] = 4;
    expect(
      parsePublicLaunchReviewSetBytes(canonicalJson(countDrift)).manifest,
    ).toBeNull();
  });
});

describe("public release gate public-launch review-set binding", () => {
  it("uses the public-only bundle instead of Decision 18 review-set v2", () => {
    const codes = gateCodes(publicLaunchGateInput());
    expect(
      [...codes].filter((code) =>
        code.startsWith("gate-public-launch-review-set"),
      ),
    ).toEqual([]);
    expect(codes).not.toContain("gate-review-set-public-release-closed");
  });

  it("fails closed on missing bytes, a wrong path, and a rebound stale tuple", () => {
    // Read the same repository snapshot once; isolate each mutated binding.
    const base = publicLaunchGateInput();
    const missing = { ...base, publicLaunchReviewSet: null };
    expect(gateCodes(missing)).toContain(
      "gate-public-launch-review-set-missing",
    );

    const wrongPath = {
      ...base,
      publicLaunchReviewSet: {
        ...base.publicLaunchReviewSet,
        path: "review/copied-public-set.json",
      },
    };
    expect(gateCodes(wrongPath)).toContain(
      "gate-public-launch-review-set-path",
    );

    const stale = {
      ...base,
      governance: { ...base.governance },
      publicLaunchReviewSet: { ...base.publicLaunchReviewSet },
    };
    const manifest = parseStrictJson(stale.publicLaunchReviewSet.bytes) as any;
    manifest.cases[0].clinicalDigest = "0".repeat(64);
    const staleBytes = canonicalJson(manifest);
    stale.publicLaunchReviewSet.bytes = staleBytes;
    stale.governance.currentReviewSetDigest = sha256Hex(staleBytes);
    expect(gateCodes(stale)).toContain("gate-public-launch-review-set-stale");
  });
});
