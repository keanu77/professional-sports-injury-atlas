/** Public-launch approval only. Creating a decision requires an explicit owner
 * decision; this module only parses and verifies, and never applies approval. */
import { z } from "astro/zod";
import {
  canonicalJson,
  isValidUtcTimestamp,
  issue,
  parseStrictJson,
  SHA256_RE,
  sha256Hex,
  type ValidationIssue,
} from "../contracts/canonical";
import {
  ATLAS_PUBLIC_LAUNCH_CASE_IDS,
  ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS,
} from "../contracts/public-launch-policy";
import type { InjuryCase } from "../contracts/case";
import type { InjuryOverview } from "../contracts/injury-overview";
import type { QuarterlyUpdate } from "../contracts/update";
import {
  computeCaseContentDigest,
  computeVideoSourceDigest,
} from "../cases/digest";
import { computeInjuryOverviewDigest } from "../cases/injury-overview-digest";
import { computeQuarterlyUpdateDigest } from "../cases/update-digest";
import {
  parsePublicLaunchReviewSetBytes,
  PUBLIC_LAUNCH_REVIEW_SET_PATH,
  type PublicLaunchReviewSetBuildInput,
} from "./public-launch-review-set";

export const PUBLIC_MEDICAL_REVIEW_DECISION_V2_PATH =
  "review/public-medical-review-decision.v2.json" as const;
export const PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH =
  "review/public-medical-review-bundle.v1.json" as const;
/** Include complete source records (including access dates), not merely URLs.
 * Exclude future overview/update workflow fields so applying owner approval
 * does not mutate the content package that the owner actually reviewed. */
export function buildPublicMedicalReviewBundle(
  input: PublicLaunchReviewSetBuildInput,
  reviewSetBytes: string | Uint8Array,
) {
  const parsed = parsePublicLaunchReviewSetBytes(reviewSetBytes);
  if (parsed.manifest === null)
    throw new Error(
      `invalid public launch review set: ${parsed.issues.map((e) => e.code).join(", ")}`,
    );
  const set = parsed.manifest;
  if (set.launchPolicy.digest !== input.policyDigest)
    throw new Error("review set policy differs from current policy");
  const caseSummaries = set.cases.map((binding) => {
    const matches = input.cases.filter(
      (record) => record.id === binding.caseId,
    );
    if (matches.length !== 1)
      throw new Error(`expected one case ${binding.caseId}`);
    const record = matches[0]!;
    if (computeCaseContentDigest(record) !== binding.clinicalDigest)
      throw new Error(`stale case binding ${binding.caseId}`);
    return {
      ...binding,
      path: `src/content/cases/${record.slug}.json`,
      athleteName: record.athlete.name,
      eventDate: record.eventDate,
      injuryCode: record.injury.code,
      confirmedDiagnosis: record.injury.confirmedDiagnosis,
      videoSourceDigest: computeVideoSourceDigest(record),
      sourceManifestBinding: record.sourceManifestBinding,
      existingAppliedState: {
        status: record.status,
        review: record.review,
        classicExceptionApprovedBy: record.classicExceptionApprovedBy,
      },
      sources: record.sources,
    };
  });
  const overviews = set.overviews.map((binding) => {
    const matches = input.overviews.filter(
      (record) => record.injuryCode === binding.injuryCode,
    );
    if (matches.length !== 1)
      throw new Error(`expected one overview ${binding.injuryCode}`);
    const record = matches[0]!;
    if (computeInjuryOverviewDigest(record) !== binding.overviewDigest)
      throw new Error(`stale overview binding ${binding.injuryCode}`);
    const {
      status: _status,
      review: _review,
      audit: _audit,
      ...content
    } = record;
    return {
      ...binding,
      path: `src/content/injuries/${record.injuryCode}.json`,
      content,
    };
  });
  const update = input.currentUpdate;
  if (
    update.id !== set.currentUpdate.updateId ||
    computeQuarterlyUpdateDigest(update) !== set.currentUpdate.updateDigest
  )
    throw new Error("stale quarterly update binding");
  const {
    status: _status,
    review: _review,
    audit: _audit,
    publishedAt: _publishedAt,
    ...content
  } = update;
  return {
    schemaVersion: 1 as const,
    bundleType: "public-launch-medical-review-material" as const,
    reviewStatus: "awaiting-owner-review" as const,
    reviewSet: {
      path: PUBLIC_LAUNCH_REVIEW_SET_PATH,
      digest: parsed.reviewSetDigest,
    },
    launchPolicy: set.launchPolicy,
    caseSummaries,
    overviews,
    currentUpdate: {
      ...set.currentUpdate,
      path: `src/content/updates/${update.id}.json`,
      content,
      sources: caseSummaries.map((record) => ({
        caseId: record.caseId,
        sources: record.sources,
      })),
    },
  };
}
export type PublicMedicalReviewBundle = ReturnType<
  typeof buildPublicMedicalReviewBundle
>;
const digest = z.string().regex(SHA256_RE);
const identity = z
  .string()
  .min(1)
  .refine((value) => value === value.trim(), "must be trimmed and non-empty");
const timestamp = z
  .string()
  .refine(isValidUtcTimestamp, "must be a valid UTC timestamp");
const approvedReview = z.strictObject({
  status: z.literal("approved"),
  reviewerName: identity,
  reviewerQualification: identity,
  reviewedAt: timestamp,
  reviewedContentDigest: digest,
});
export const medicalReviewDecisionV2Schema = z
  .strictObject({
    schemaVersion: z.literal(2),
    decisionType: z.literal("public-launch-medical-review"),
    decisionStatus: z.literal("approved"),
    reviewerName: identity,
    reviewerQualification: identity,
    reviewedAt: timestamp,
    reviewSetDigest: digest,
    launchPolicyDigest: digest,
    reviewBundleDigest: digest,
    caseDecisions: z
      .array(
        z.strictObject({
          caseId: identity,
          clinicalDigest: digest,
          status: z.literal("approved"),
          appliedReview: approvedReview,
          classicExceptionApprovedBy: identity.nullable(),
        }),
      )
      .length(26),
    overviewDecisions: z
      .array(
        z.strictObject({
          injuryCode: identity,
          overviewDigest: digest,
          status: z.literal("approved"),
          appliedReview: approvedReview,
        }),
      )
      .length(3),
    updateDecision: z.strictObject({
      updateId: z.literal("2026-q3"),
      updateDigest: digest,
      status: z.literal("approved"),
      appliedReview: approvedReview,
    }),
  })
  .superRefine((value, context) => {
    const reject = (path: (string | number)[], message: string) =>
      context.addIssue({ code: "custom", path, message });
    if (
      value.caseDecisions.some(
        (entry, index) => entry.caseId !== ATLAS_PUBLIC_LAUNCH_CASE_IDS[index],
      )
    )
      reject(
        ["caseDecisions"],
        "must contain the exact sorted 26 launch case IDs",
      );
    if (
      value.overviewDecisions.some(
        (entry, index) =>
          entry.injuryCode !== ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS[index],
      )
    )
      reject(
        ["overviewDecisions"],
        "must contain the exact sorted three overview IDs",
      );
    value.caseDecisions.forEach((entry, index) => {
      if (entry.appliedReview.reviewedContentDigest !== entry.clinicalDigest)
        reject(
          ["caseDecisions", index, "appliedReview"],
          "case review must bind the case clinical digest",
        );
    });
    const newDecisions = [
      ...value.overviewDecisions.map((entry, index) => ({
        entry,
        digest: entry.overviewDigest,
        path: ["overviewDecisions", index],
      })),
      {
        entry: value.updateDecision,
        digest: value.updateDecision.updateDigest,
        path: ["updateDecision"],
      },
    ];
    for (const { entry, digest: clinicalDigest, path } of newDecisions) {
      const review = entry.appliedReview;
      if (
        review.reviewedContentDigest !== clinicalDigest ||
        review.reviewerName !== value.reviewerName ||
        review.reviewerQualification !== value.reviewerQualification ||
        review.reviewedAt !== value.reviewedAt
      )
        reject(
          [...path, "appliedReview"],
          "newly approved overview/update fields must exactly match the owner decision",
        );
    }
  });
export type MedicalReviewDecisionV2 = z.infer<
  typeof medicalReviewDecisionV2Schema
>;

/** Duplicate keys, extra fields, trailing whitespace and NFC drift fail closed. */
export function parseMedicalReviewDecisionV2Bytes(bytes: Uint8Array | string): {
  decision: MedicalReviewDecisionV2 | null;
  decisionDigest: string;
  issues: ValidationIssue[];
} {
  const decisionDigest = sha256Hex(bytes);
  const text =
    typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("utf8");
  const issues: ValidationIssue[] = [];
  let parsed: unknown;
  try {
    parsed = parseStrictJson(text);
    if (canonicalJson(parsed) !== text)
      issues.push(
        issue(
          "medical-decision-v2-not-canonical",
          "",
          "decision bytes must be exact canonical JSON",
        ),
      );
  } catch (error) {
    return {
      decision: null,
      decisionDigest,
      issues: [issue("medical-decision-v2-parse", "", String(error))],
    };
  }
  const result = medicalReviewDecisionV2Schema.safeParse(parsed);
  if (!result.success)
    issues.push(
      ...result.error.issues.map((entry) =>
        issue(
          "medical-decision-v2-schema",
          entry.path.join("."),
          entry.message,
        ),
      ),
    );
  return {
    decision: result.success && issues.length === 0 ? result.data : null,
    decisionDigest,
    issues,
  };
}

export interface MedicalReviewDecisionV2Context {
  /** Caller must verify this review set against all current source/renderer inputs. */
  reviewSetBytes: Uint8Array | string;
  /** Digests recomputed from validated current policy and regenerated bundle bytes. */
  launchPolicyDigest: string;
  reviewBundleDigest: string;
  cases: readonly InjuryCase[];
  overviews: readonly InjuryOverview[];
  currentUpdate: QuarterlyUpdate | null;
}

/** Validate every approved workflow field as well as current content bytes.
 * Historical case reviewer/time values are preserved, not silently re-signed. */
export function validateAppliedMedicalReviewDecisionV2(
  decision: MedicalReviewDecisionV2,
  context: MedicalReviewDecisionV2Context,
): ValidationIssue[] {
  const schema = medicalReviewDecisionV2Schema.safeParse(decision);
  if (!schema.success)
    return schema.error.issues.map((entry) =>
      issue("medical-decision-v2-schema", entry.path.join("."), entry.message),
    );
  const parsed = parsePublicLaunchReviewSetBytes(context.reviewSetBytes);
  if (parsed.manifest === null) return parsed.issues;
  const reviewSet = parsed.manifest;
  const issues: ValidationIssue[] = [];
  const mismatch = (code: string, path: string, message: string) =>
    issues.push(issue(`medical-decision-v2-${code}`, path, message));
  if (decision.reviewSetDigest !== parsed.reviewSetDigest)
    mismatch(
      "review-set",
      "reviewSetDigest",
      "decision must bind exact public launch review-set bytes",
    );
  if (
    decision.launchPolicyDigest !== context.launchPolicyDigest ||
    reviewSet.launchPolicy.digest !== context.launchPolicyDigest
  )
    mismatch(
      "policy",
      "launchPolicyDigest",
      "decision and review set must bind the current launch policy",
    );
  if (decision.reviewBundleDigest !== context.reviewBundleDigest)
    mismatch(
      "bundle",
      "reviewBundleDigest",
      "decision must bind the exact owner-reviewed bundle",
    );
  for (const entry of decision.caseDecisions) {
    const matches = context.cases.filter(
      (record) => record.id === entry.caseId,
    );
    if (matches.length !== 1) {
      mismatch(
        "case-coverage",
        entry.caseId,
        "expected exactly one current record",
      );
      continue;
    }
    const record = matches[0]!;
    if (
      entry.clinicalDigest !== computeCaseContentDigest(record) ||
      entry.clinicalDigest !==
        reviewSet.cases.find((binding) => binding.caseId === entry.caseId)
          ?.clinicalDigest
    )
      mismatch(
        "case-digest",
        entry.caseId,
        "decision, review set and current clinical digest differ",
      );
    if (
      record.status !== entry.status ||
      canonicalJson(record.review) !== canonicalJson(entry.appliedReview) ||
      record.classicExceptionApprovedBy !== entry.classicExceptionApprovedBy
    )
      mismatch(
        "applied-mismatch",
        entry.caseId,
        "case workflow fields differ from the exact durable decision",
      );
  }
  for (const entry of decision.overviewDecisions) {
    const matches = context.overviews.filter(
      (record) => record.injuryCode === entry.injuryCode,
    );
    if (matches.length !== 1) {
      mismatch(
        "overview-coverage",
        entry.injuryCode,
        "expected exactly one current overview",
      );
      continue;
    }
    const record = matches[0]!;
    if (
      entry.overviewDigest !== computeInjuryOverviewDigest(record) ||
      entry.overviewDigest !==
        reviewSet.overviews.find(
          (binding) => binding.injuryCode === entry.injuryCode,
        )?.overviewDigest
    )
      mismatch(
        "overview-digest",
        entry.injuryCode,
        "decision, review set and current overview digest differ",
      );
    if (
      record.status !== entry.status ||
      canonicalJson(record.review) !== canonicalJson(entry.appliedReview)
    )
      mismatch(
        "applied-mismatch",
        entry.injuryCode,
        "overview workflow fields differ from the exact durable decision",
      );
  }
  const update = context.currentUpdate;
  const entry = decision.updateDecision;
  if (update === null || update.id !== entry.updateId)
    mismatch(
      "update-coverage",
      "updateDecision",
      "expected the exact current quarterly update",
    );
  else {
    if (
      entry.updateDigest !== computeQuarterlyUpdateDigest(update) ||
      entry.updateDigest !== reviewSet.currentUpdate.updateDigest
    )
      mismatch(
        "update-digest",
        entry.updateId,
        "decision, review set and current update digest differ",
      );
    if (
      update.status !== entry.status ||
      canonicalJson(update.review) !== canonicalJson(entry.appliedReview)
    )
      mismatch(
        "applied-mismatch",
        entry.updateId,
        "update workflow fields differ from the exact durable decision",
      );
  }
  return issues;
}
