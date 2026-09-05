import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sha256Hex } from "../../src/lib/contracts/canonical";
import {
  ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  resolveActivePublicLaunchPolicy,
} from "../../src/lib/contracts/public-launch-policy";

const policyBytes = readFileSync(
  new URL(`../../${ATLAS_PUBLIC_LAUNCH_POLICY_PATH}`, import.meta.url),
);
const exactGovernance = {
  publicLaunchPolicyPath: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  publicLaunchPolicyDigest: sha256Hex(policyBytes),
};
const loaded = {
  path: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  bytes: policyBytes,
};

describe("active public-launch policy resolution", () => {
  it("returns null when site governance has no active policy", () => {
    expect(
      resolveActivePublicLaunchPolicy(
        {
          publicLaunchPolicyPath: null,
          publicLaunchPolicyDigest: null,
        },
        loaded,
      ),
    ).toBeNull();
  });

  it("resolves only an exact path-and-digest-bound canonical v1 policy", () => {
    expect(
      resolveActivePublicLaunchPolicy(exactGovernance, loaded),
    ).toMatchObject({
      policy: { policyId: "atlas-public-launch-v1" },
      policyDigest: exactGovernance.publicLaunchPolicyDigest,
    });

    expect(
      resolveActivePublicLaunchPolicy(
        { ...exactGovernance, publicLaunchPolicyDigest: "0".repeat(64) },
        loaded,
      ),
    ).toBeNull();
    expect(
      resolveActivePublicLaunchPolicy(exactGovernance, {
        ...loaded,
        path: "src/data/governance/copied-launch-policy.json",
      }),
    ).toBeNull();
  });

  it("is the shared activation path used by both course-link pages", () => {
    for (const page of [
      "src/pages/index.astro",
      "src/pages/injuries/[injury].astro",
    ]) {
      const source = readFileSync(
        new URL(`../../${page}`, import.meta.url),
        "utf8",
      );
      expect(source).toContain("resolveActivePublicLaunchPolicy");
      expect(source).not.toContain("publicLaunchPolicySchema.parse");
    }
  });
});
