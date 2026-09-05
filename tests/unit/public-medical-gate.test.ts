import { describe, expect, it } from "vitest";
import { canonicalJson, sha256Hex } from "../../src/lib/contracts/canonical";
import { ATLAS_PUBLIC_LAUNCH_POLICY_PATH } from "../../src/lib/contracts/public-launch-policy";
import {
  buildPublicLaunchReviewSet,
  PUBLIC_LAUNCH_REVIEW_SET_PATH,
} from "../../src/lib/governance/public-launch-review-set";
import {
  buildPublicMedicalReviewBundle,
  PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH,
  PUBLIC_MEDICAL_REVIEW_DECISION_V2_PATH,
} from "../../src/lib/governance/medical-review-decision-v2";
import { evaluatePublicReleaseGate } from "../../src/lib/governance/release-gate";
import { repositoryPublicLaunchReviewSetInputs } from "../../scripts/generate-public-launch-review-set";
import { buildGateInput } from "../../scripts/release-check";

function fixture() {
  const source = repositoryPublicLaunchReviewSetInputs();
  const reviewSet = buildPublicLaunchReviewSet(source);
  const reviewSetBytes = canonicalJson(reviewSet);
  const reviewer = {
    reviewerName: "Fixture physician",
    reviewerQualification: "Fixture specialist",
    reviewedAt: "2026-09-05T01:00:00Z",
  };
  const review = (digest: string) => ({
    status: "approved" as const,
    ...reviewer,
    reviewedContentDigest: digest,
  });
  const overviews = structuredClone([...source.overviews]);
  for (const overview of overviews) {
    overview.status = "approved";
    overview.review = review(
      reviewSet.overviews.find(
        (entry) => entry.injuryCode === overview.injuryCode,
      )!.overviewDigest,
    );
  }
  const currentUpdate = structuredClone(source.currentUpdate);
  currentUpdate.status = "approved";
  currentUpdate.review = review(reviewSet.currentUpdate.updateDigest);
  const bundleBytes = canonicalJson(
    buildPublicMedicalReviewBundle(source, reviewSetBytes),
  );
  const decision = {
    schemaVersion: 2,
    decisionType: "public-launch-medical-review",
    decisionStatus: "approved",
    ...reviewer,
    reviewSetDigest: sha256Hex(reviewSetBytes),
    launchPolicyDigest: source.policyDigest,
    reviewBundleDigest: sha256Hex(bundleBytes),
    caseDecisions: reviewSet.cases.map((entry) => {
      const record = source.cases.find((record) => record.id === entry.caseId)!;
      return {
        ...entry,
        status: "approved",
        appliedReview: record.review,
        classicExceptionApprovedBy: record.classicExceptionApprovedBy,
      };
    }),
    overviewDecisions: reviewSet.overviews.map((entry) => ({
      ...entry,
      status: "approved",
      appliedReview: review(entry.overviewDigest),
    })),
    updateDecision: {
      ...reviewSet.currentUpdate,
      status: "approved",
      appliedReview: review(reviewSet.currentUpdate.updateDigest),
    },
  };
  const decisionBytes = canonicalJson(decision);
  const base = buildGateInput();
  return {
    ...base,
    now: "2026-09-05T10:00:00Z",
    cases: source.cases,
    overviews,
    updates: [currentUpdate],
    governance: {
      ...(base.governance as object),
      publicLaunchPolicyPath: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
      publicLaunchPolicyDigest: source.policyDigest,
      currentUpdateId: "2026-q3",
      currentReviewSetDigest: sha256Hex(reviewSetBytes),
      medicalReviewDecisionDigest: sha256Hex(decisionBytes),
    },
    launchPolicy: {
      path: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
      bytes: canonicalJson(source.policy),
    },
    publicLaunchReviewSet: {
      path: PUBLIC_LAUNCH_REVIEW_SET_PATH,
      bytes: reviewSetBytes,
    },
    publicLaunchReviewSetPhotoInputs: source,
    publicMedicalReviewBundle: {
      path: PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH as string,
      bytes: bundleBytes,
    },
    publicMedicalReviewDecision: {
      path: PUBLIC_MEDICAL_REVIEW_DECISION_V2_PATH as string,
      bytes: decisionBytes,
    },
    build: { ...base.build, rendererTreeDigest: source.rendererTreeDigest },
  };
}

describe("public medical release integration", () => {
  it("accepts an exact synthetic medical decision while other release gates remain active", () => {
    const issues = evaluatePublicReleaseGate(fixture());
    expect(issues.length).toBeGreaterThan(0);
    expect(
      issues.filter((entry) => /medical|applied-mismatch/.test(entry.code)),
    ).toEqual([]);
  });

  it("rejects missing, wrong-path and stale material instead of falling back to v1", () => {
    const base = fixture();
    expect(
      evaluatePublicReleaseGate({
        ...base,
        publicMedicalReviewDecision: null,
      }).map((entry) => entry.code),
    ).toContain("gate-public-medical-decision-v2-required");
    const wrongPath = structuredClone(base.publicMedicalReviewDecision);
    wrongPath.path = "review/medical-review-decision.v1.json";
    expect(
      evaluatePublicReleaseGate({
        ...base,
        publicMedicalReviewDecision: wrongPath,
      }).map((entry) => entry.code),
    ).toContain("gate-public-medical-path");
    const stale = {
      ...base.publicMedicalReviewBundle,
      bytes: base.publicMedicalReviewBundle.bytes + "\n",
    };
    expect(
      evaluatePublicReleaseGate({
        ...base,
        publicMedicalReviewBundle: stale,
      }).map((entry) => entry.code),
    ).toContain("gate-public-medical-bundle-stale");
  });
});
