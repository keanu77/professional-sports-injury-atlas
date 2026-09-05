import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ATLAS_PUBLIC_LAUNCH_BASELINE_COMMIT,
  ATLAS_PUBLIC_LAUNCH_CASE_IDS,
  ATLAS_PUBLIC_LAUNCH_CASE_TUPLES,
  ATLAS_PUBLIC_LAUNCH_DISTRIBUTION,
  ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS,
  ATLAS_PUBLIC_LAUNCH_POLICY_ID,
  ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  parsePublicLaunchPolicyBytes,
} from "../../src/lib/contracts/public-launch-policy";
import { canonicalJson } from "../../src/lib/contracts/canonical";

const policyBytes = readFileSync(
  new URL(`../../${ATLAS_PUBLIC_LAUNCH_POLICY_PATH}`, import.meta.url),
);
const reviewSet = JSON.parse(
  readFileSync(
    new URL("../../review/review-set.v2.json", import.meta.url),
    "utf8",
  ),
) as { cases: Array<{ caseId: string }> };

function parsedPolicy(): NonNullable<
  ReturnType<typeof parsePublicLaunchPolicyBytes>["policy"]
> {
  const result = parsePublicLaunchPolicyBytes(policyBytes);
  expect(result.issues).toEqual([]);
  expect(result.policy).not.toBeNull();
  return result.policy!;
}

describe("atlas-public-launch-v1 policy", () => {
  it("is canonical JSON bound to the exact policy identity and baseline", () => {
    const result = parsePublicLaunchPolicyBytes(policyBytes);
    expect(result.issues).toEqual([]);
    expect(result.policy).toMatchObject({
      schemaVersion: 1,
      policyId: ATLAS_PUBLIC_LAUNCH_POLICY_ID,
      policyVersion: 1,
      baselineCommit: ATLAS_PUBLIC_LAUNCH_BASELINE_COMMIT,
    });
    expect(Buffer.from(policyBytes).toString("utf8")).toBe(
      canonicalJson(result.policy),
    );
  });

  it("binds exactly the 26 reviewed case IDs as unique sorted tuples", () => {
    const policy = parsedPolicy();
    const caseIds = policy.cases.map((entry) => entry.caseId);
    expect(caseIds).toHaveLength(26);
    expect(new Set(caseIds).size).toBe(26);
    expect(caseIds).toEqual([...caseIds].sort());
    expect(caseIds).toEqual(reviewSet.cases.map((entry) => entry.caseId));
    expect(policy.cases).toEqual(ATLAS_PUBLIC_LAUNCH_CASE_TUPLES);
    expect(caseIds).toEqual(ATLAS_PUBLIC_LAUNCH_CASE_IDS);
    expect(Object.isFrozen(ATLAS_PUBLIC_LAUNCH_CASE_TUPLES)).toBe(true);
    expect(ATLAS_PUBLIC_LAUNCH_CASE_TUPLES.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(ATLAS_PUBLIC_LAUNCH_CASE_IDS)).toBe(true);
  });

  it("binds NBA-only cases and the exact 12/7/7 injury distribution", () => {
    const policy = parsedPolicy();
    expect(new Set(policy.cases.map((entry) => entry.leagueCode))).toEqual(
      new Set(["nba"]),
    );
    expect(policy.distribution).toEqual({
      "achilles-rupture": 7,
      acl: 7,
      "ankle-sprain": 12,
    });
    expect(
      Object.fromEntries(
        ["achilles-rupture", "acl", "ankle-sprain"].map((injuryCode) => [
          injuryCode,
          policy.cases.filter((entry) => entry.injuryCode === injuryCode)
            .length,
        ]),
      ),
    ).toEqual(policy.distribution);
  });

  it("binds the three overviews, current update, and explicit empty course-link set", () => {
    const policy = parsedPolicy();
    expect(policy.overviewIds).toEqual([
      "achilles-rupture",
      "acl",
      "ankle-sprain",
    ]);
    expect(policy.currentUpdateId).toBe("2026-q3");
    expect(policy.publicCourseLinkKeys).toEqual([]);
    expect(Object.isFrozen(ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS)).toBe(true);
    expect(Object.isFrozen(ATLAS_PUBLIC_LAUNCH_DISTRIBUTION)).toBe(true);
  });

  it.each([
    [
      "one missing case",
      (value: any) => {
        value.cases.pop();
      },
    ],
    [
      "one extra case",
      (value: any) => {
        value.cases.push({
          caseId: "CASE-NBAANKLE-2099-999",
          injuryCode: "ankle-sprain",
          leagueCode: "nba",
        });
      },
    ],
    [
      "a duplicate case ID",
      (value: any) => {
        value.cases[1].caseId = value.cases[0].caseId;
      },
    ],
    [
      "a wrong injury bucket",
      (value: any) => {
        value.cases[0].injuryCode = "acl";
      },
    ],
    [
      "a wrong baseline",
      (value: any) => {
        value.baselineCommit = "a".repeat(40);
      },
    ],
  ])("rejects %s", (_label, mutate) => {
    const value = structuredClone(parsedPolicy());
    mutate(value);
    expect(
      parsePublicLaunchPolicyBytes(canonicalJson(value)).policy,
    ).toBeNull();
  });

  it("rejects altered non-canonical policy bytes", () => {
    const altered = `${Buffer.from(policyBytes).toString("utf8")}\n`;
    const result = parsePublicLaunchPolicyBytes(altered);
    expect(result.policy).toBeNull();
    expect(result.issues.map((entry) => entry.code)).toContain(
      "public-launch-policy-not-canonical",
    );
  });

  it("rejects replacing one exact v1 case ID even when bytes stay canonical and sorted", () => {
    const altered = structuredClone(parsedPolicy()) as any;
    altered.cases[0].caseId = "CASE-NBAACHILLES-2018-001";
    const result = parsePublicLaunchPolicyBytes(canonicalJson(altered));
    expect(result.policy).toBeNull();
    expect(result.issues.map((entry) => entry.code)).toContain(
      "public-launch-policy-case-identity",
    );
  });

  it("rejects swapped injury buckets even when exact IDs and 12/7/7 counts remain", () => {
    const altered = structuredClone(parsedPolicy()) as any;
    altered.cases[0].injuryCode = "acl";
    altered.cases[7].injuryCode = "achilles-rupture";
    const result = parsePublicLaunchPolicyBytes(canonicalJson(altered));
    expect(result.policy).toBeNull();
    expect(result.issues.map((entry) => entry.code)).toContain(
      "public-launch-policy-case-identity",
    );
  });

  it("rejects any non-NBA league tuple", () => {
    const altered = structuredClone(parsedPolicy()) as any;
    altered.cases[0].leagueCode = "wnba";
    const result = parsePublicLaunchPolicyBytes(canonicalJson(altered));
    expect(result.policy).toBeNull();
    expect(result.issues.map((entry) => entry.code)).toContain(
      "public-launch-policy-schema",
    );
  });
});
