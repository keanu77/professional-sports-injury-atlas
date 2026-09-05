import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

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
import { buildGateInput } from "../../scripts/release-check";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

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
  const bytes = generatePublicLaunchReviewSetBytes(source);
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
    const first = generatePublicLaunchReviewSetBytes(
      repositoryPublicLaunchReviewSetInputs(ROOT),
    );
    const second = generatePublicLaunchReviewSetBytes(
      repositoryPublicLaunchReviewSetInputs(ROOT),
    );
    expect(second).toBe(first);
    expect(first).toBe(committedBytes());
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
    const missing = publicLaunchGateInput();
    missing.publicLaunchReviewSet = null;
    expect(gateCodes(missing)).toContain(
      "gate-public-launch-review-set-missing",
    );

    const wrongPath = publicLaunchGateInput();
    wrongPath.publicLaunchReviewSet.path = "review/copied-public-set.json";
    expect(gateCodes(wrongPath)).toContain(
      "gate-public-launch-review-set-path",
    );

    const stale = publicLaunchGateInput();
    const manifest = parseStrictJson(stale.publicLaunchReviewSet.bytes) as any;
    manifest.cases[0].clinicalDigest = "0".repeat(64);
    const staleBytes = canonicalJson(manifest);
    stale.publicLaunchReviewSet.bytes = staleBytes;
    stale.governance.currentReviewSetDigest = sha256Hex(staleBytes);
    expect(gateCodes(stale)).toContain("gate-public-launch-review-set-stale");
  });
});
