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

export const ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS = [
  "achilles-rupture",
  "acl",
  "ankle-sprain",
] as const;

export const ATLAS_PUBLIC_LAUNCH_DISTRIBUTION = {
  "achilles-rupture": 7,
  acl: 7,
  "ankle-sprain": 12,
} as const;

const policyCaseSchema = z.strictObject({
  caseId: z.string().regex(/^CASE-[A-Z0-9]+-[0-9]{4}-[0-9]{3}$/),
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
