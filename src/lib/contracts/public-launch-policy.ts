/**
 * Strict immutable contract for the first public Atlas launch. The policy is
 * loaded from exact canonical bytes and binds a fixed corpus rather than
 * lowering the generic release thresholds for every future launch.
 */

import { z } from "astro/zod";
import {
  canonicalJson,
  CanonicalJsonError,
  compareCodePoints,
  issue,
  parseStrictJson,
  sha256Hex,
  type ValidationIssue,
} from "./canonical";

export const ATLAS_PUBLIC_LAUNCH_POLICY_ID = "atlas-public-launch-v1" as const;
export const ATLAS_PUBLIC_LAUNCH_POLICY_VERSION = 1 as const;
export const ATLAS_PUBLIC_LAUNCH_POLICY_PATH =
  "src/data/governance/atlas-public-launch-v1.json" as const;
export const ATLAS_PUBLIC_LAUNCH_BASELINE_COMMIT =
  "79134285b57271e42d04dc972d0577b2cb4d4ade" as const;

export const ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS = Object.freeze([
  "achilles-rupture",
  "acl",
  "ankle-sprain",
] as const);

export const ATLAS_PUBLIC_LAUNCH_DISTRIBUTION = Object.freeze({
  "achilles-rupture": 7,
  acl: 7,
  "ankle-sprain": 12,
} as const);

/** Exact immutable case tuples authorized for atlas-public-launch-v1. */
export const ATLAS_PUBLIC_LAUNCH_CASE_TUPLES = Object.freeze([
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2019-005",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2020-008",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2023-010",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2025-014",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2025-015",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2025-016",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACHILLES-2025-017",
    injuryCode: "achilles-rupture",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2021-009",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2021-010",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2021-015",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2022-016",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2022-017",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2024-023",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAACL-2025-021",
    injuryCode: "acl",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2020-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2020-002",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2021-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2021-002",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2021-003",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2022-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2023-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2023-004",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2023-008",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2024-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2025-001",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
  Object.freeze({
    caseId: "CASE-NBAANKLE-2025-002",
    injuryCode: "ankle-sprain",
    leagueCode: "nba",
  }),
] as const);

export const ATLAS_PUBLIC_LAUNCH_CASE_IDS = Object.freeze(
  ATLAS_PUBLIC_LAUNCH_CASE_TUPLES.map((entry) => entry.caseId),
);

const policyCaseSchema = z.strictObject({
  caseId: z.string().regex(/^CASE-NBA[A-Z]+-[0-9]{4}-[0-9]{3}$/),
  injuryCode: z.enum(["achilles-rupture", "acl", "ankle-sprain"]),
  leagueCode: z.literal("nba"),
});

export const publicLaunchPolicySchema = z.strictObject({
  schemaVersion: z.literal(1),
  policyId: z.literal(ATLAS_PUBLIC_LAUNCH_POLICY_ID),
  policyVersion: z.literal(ATLAS_PUBLIC_LAUNCH_POLICY_VERSION),
  baselineCommit: z.literal(ATLAS_PUBLIC_LAUNCH_BASELINE_COMMIT),
  cases: z.array(policyCaseSchema).length(26),
  distribution: z.strictObject({
    "achilles-rupture": z.literal(7),
    acl: z.literal(7),
    "ankle-sprain": z.literal(12),
  }),
  overviewIds: z.tuple([
    z.literal("achilles-rupture"),
    z.literal("acl"),
    z.literal("ankle-sprain"),
  ]),
  currentUpdateId: z.literal("2026-q3"),
  publicCourseLinkKeys: z.tuple([]),
});

export type PublicLaunchPolicy = z.infer<typeof publicLaunchPolicySchema>;

export interface ParsedPublicLaunchPolicy {
  policy: PublicLaunchPolicy | null;
  /** SHA-256 of the exact supplied bytes, valid even on parse failure. */
  policyDigest: string;
  issues: ValidationIssue[];
}

export interface PublicLaunchPolicyGovernanceBinding {
  publicLaunchPolicyPath: string | null;
  publicLaunchPolicyDigest: string | null;
}

export interface LoadedPublicLaunchPolicy {
  path: string;
  bytes: Uint8Array | string;
}

export interface ActivePublicLaunchPolicy {
  policy: PublicLaunchPolicy;
  policyDigest: string;
}

/** Strict duplicate-key-detected canonical parse of atlas-public-launch-v1. */
export function parsePublicLaunchPolicyBytes(
  bytes: Uint8Array | string,
): ParsedPublicLaunchPolicy {
  const policyDigest = sha256Hex(bytes);
  const text =
    typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("utf8");
  let parsed: unknown;
  try {
    parsed = parseStrictJson(text);
  } catch (error) {
    return {
      policy: null,
      policyDigest,
      issues: [
        issue(
          "public-launch-policy-parse",
          "",
          error instanceof CanonicalJsonError ? error.message : String(error),
        ),
      ],
    };
  }

  const issues: ValidationIssue[] = [];
  if (canonicalJson(parsed) !== text) {
    issues.push(
      issue(
        "public-launch-policy-not-canonical",
        "",
        "public launch policy bytes must be exact canonical JSON",
      ),
    );
  }
  const result = publicLaunchPolicySchema.safeParse(parsed);
  if (!result.success) {
    issues.push(
      ...result.error.issues.map((zodIssue) =>
        issue(
          "public-launch-policy-schema",
          zodIssue.path.join("."),
          zodIssue.message,
        ),
      ),
    );
  }
  if (issues.length > 0 || !result.success) {
    return { policy: null, policyDigest, issues };
  }

  const policy = result.data;
  const observedCounts: Record<keyof typeof policy.distribution, number> = {
    "achilles-rupture": 0,
    acl: 0,
    "ankle-sprain": 0,
  };
  for (const [index, entry] of policy.cases.entries()) {
    observedCounts[entry.injuryCode] += 1;
    const expected = ATLAS_PUBLIC_LAUNCH_CASE_TUPLES[index];
    if (
      expected === undefined ||
      entry.caseId !== expected.caseId ||
      entry.injuryCode !== expected.injuryCode ||
      entry.leagueCode !== expected.leagueCode
    ) {
      issues.push(
        issue(
          "public-launch-policy-case-identity",
          `cases[${index}]`,
          "case tuple must exactly match the immutable atlas-public-launch-v1 corpus",
        ),
      );
    }
    if (
      index > 0 &&
      compareCodePoints(policy.cases[index - 1]!.caseId, entry.caseId) >= 0
    ) {
      issues.push(
        issue(
          "public-launch-policy-case-order",
          `cases[${index}]`,
          "policy case tuples must have unique case IDs in strict code-point order",
        ),
      );
    }
  }
  for (const injuryCode of ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS) {
    if (observedCounts[injuryCode] !== policy.distribution[injuryCode]) {
      issues.push(
        issue(
          "public-launch-policy-distribution",
          `distribution.${injuryCode}`,
          `policy cases contain ${observedCounts[injuryCode]} ${injuryCode} entries; expected ${policy.distribution[injuryCode]}`,
        ),
      );
    }
  }

  if (issues.length > 0) return { policy: null, policyDigest, issues };
  return { policy, policyDigest, issues };
}

/**
 * Resolves v1 only when governance activates its canonical path and exact
 * byte digest. Consumers receive null for absent, stale, copied, or invalid
 * policy data and therefore retain their generic fail-closed behavior.
 */
export function resolveActivePublicLaunchPolicy(
  governance: PublicLaunchPolicyGovernanceBinding,
  loaded: LoadedPublicLaunchPolicy | null,
): ActivePublicLaunchPolicy | null {
  if (
    loaded === null ||
    loaded.path !== ATLAS_PUBLIC_LAUNCH_POLICY_PATH ||
    governance.publicLaunchPolicyPath !== ATLAS_PUBLIC_LAUNCH_POLICY_PATH
  ) {
    return null;
  }

  const parsed = parsePublicLaunchPolicyBytes(loaded.bytes);
  if (
    parsed.policy === null ||
    parsed.issues.length > 0 ||
    governance.publicLaunchPolicyDigest === null ||
    governance.publicLaunchPolicyDigest !== parsed.policyDigest
  ) {
    return null;
  }

  return { policy: parsed.policy, policyDigest: parsed.policyDigest };
}
