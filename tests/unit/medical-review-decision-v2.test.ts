import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { canonicalJson, sha256Hex } from "../../src/lib/contracts/canonical";
import { parseMedicalReviewDecisionBytes } from "../../src/lib/governance/medical-review-decision";
import { parsePublicLaunchReviewSetBytes } from "../../src/lib/governance/public-launch-review-set";
import {
  parseMedicalReviewDecisionV2Bytes,
  validateAppliedMedicalReviewDecisionV2,
  type MedicalReviewDecisionV2,
} from "../../src/lib/governance/medical-review-decision-v2";
import {
  buildPublicMedicalReviewBundle,
  renderPublicMedicalReviewBundle,
} from "../../scripts/generate-public-medical-review-bundle";
import {
  generatePublicLaunchReviewSetBytes,
  repositoryPublicLaunchReviewSetInputs,
} from "../../scripts/generate-public-launch-review-set";
import { registryArtifactLoader } from "../../scripts/check-content";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const sourceInput = repositoryPublicLaunchReviewSetInputs(ROOT);
const sourceReviewSetBytes = generatePublicLaunchReviewSetBytes(
  sourceInput,
  registryArtifactLoader(ROOT),
);
function fixture() {
  const input = structuredClone(sourceInput);
  const reviewSetBytes = sourceReviewSetBytes;
  const reviewSet = parsePublicLaunchReviewSetBytes(reviewSetBytes).manifest!;
  const bundle = buildPublicMedicalReviewBundle(input, reviewSetBytes);
  const reviewer = {
    reviewerName: "Fixture physician",
    reviewerQualification: "Fixture specialist",
    reviewedAt: "2026-09-05T01:00:00Z",
  };
  const applied = (digest: string) => ({
    status: "approved" as const,
    ...reviewer,
    reviewedContentDigest: digest,
  });
  const decision: MedicalReviewDecisionV2 = {
    schemaVersion: 2,
    decisionType: "public-launch-medical-review",
    decisionStatus: "approved",
    ...reviewer,
    reviewSetDigest: sha256Hex(reviewSetBytes),
    launchPolicyDigest: input.policyDigest,
    reviewBundleDigest: sha256Hex(canonicalJson(bundle)),
    caseDecisions: reviewSet.cases.map((entry) => {
      const record = input.cases.find((c) => c.id === entry.caseId)!;
      return {
        ...entry,
        status: "approved",
        appliedReview: record.review as ReturnType<typeof applied>,
        classicExceptionApprovedBy: record.classicExceptionApprovedBy,
      };
    }),
    overviewDecisions: reviewSet.overviews.map((entry) => ({
      ...entry,
      status: "approved",
      appliedReview: applied(entry.overviewDigest),
    })),
    updateDecision: {
      ...reviewSet.currentUpdate,
      status: "approved",
      appliedReview: applied(reviewSet.currentUpdate.updateDigest),
    },
  };
  const context = {
    reviewSetBytes,
    launchPolicyDigest: input.policyDigest,
    reviewBundleDigest: decision.reviewBundleDigest,
    cases: structuredClone([...input.cases]),
    overviews: structuredClone([...input.overviews]),
    currentUpdate: structuredClone(input.currentUpdate),
  };
  for (const overview of context.overviews) {
    overview.status = "approved";
    overview.review = applied(
      reviewSet.overviews.find((e) => e.injuryCode === overview.injuryCode)!
        .overviewDigest,
    );
  }
  context.currentUpdate.status = "approved";
  context.currentUpdate.review = applied(reviewSet.currentUpdate.updateDigest);
  return { input, bundle, decision, context };
}

describe("public launch medical decision v2", () => {
  it("accepts exact canonical bindings and preserved historical case review states without weakening v1", () => {
    const { decision, context } = fixture();
    const bytes = canonicalJson(decision);
    expect(parseMedicalReviewDecisionV2Bytes(bytes).issues).toEqual([]);
    expect(validateAppliedMedicalReviewDecisionV2(decision, context)).toEqual(
      [],
    );
    expect(parseMedicalReviewDecisionBytes(bytes).decision).toBeNull();
  });
  it("rejects whitespace, duplicate keys, unexpected fields, false dates, and missing physician identity", () => {
    const { decision } = fixture();
    const bytes = canonicalJson(decision);
    for (const value of [
      bytes + "\n",
      bytes.replace("{", '{"schemaVersion":2,'),
      canonicalJson({ ...decision, extra: true }),
      canonicalJson({ ...decision, reviewerName: " " }),
      canonicalJson({ ...decision, reviewerQualification: "" }),
      canonicalJson({ ...decision, reviewedAt: "2026-02-30T01:00:00Z" }),
    ])
      expect(parseMedicalReviewDecisionV2Bytes(value).decision).toBeNull();
  });
  it("rejects missing, extra, duplicated and reordered case or overview identities", () => {
    const { decision } = fixture();
    for (const entries of [
      decision.caseDecisions.slice(1),
      [...decision.caseDecisions, decision.caseDecisions[0]!],
      decision.caseDecisions.map((e, i) =>
        i === 1 ? decision.caseDecisions[0]! : e,
      ),
      [...decision.caseDecisions].reverse(),
    ])
      expect(
        parseMedicalReviewDecisionV2Bytes(
          canonicalJson({ ...decision, caseDecisions: entries }),
        ).decision,
      ).toBeNull();
    expect(
      parseMedicalReviewDecisionV2Bytes(
        canonicalJson({
          ...decision,
          overviewDecisions: [...decision.overviewDecisions].reverse(),
        }),
      ).decision,
    ).toBeNull();
    expect(
      parseMedicalReviewDecisionV2Bytes(
        canonicalJson({ ...decision, updateDecision: null }),
      ).decision,
    ).toBeNull();
  });
  it("invalidates policy, review-set, bundle, case, overview, and update digest drift", () => {
    for (const field of [
      "launchPolicyDigest",
      "reviewSetDigest",
      "reviewBundleDigest",
    ] as const) {
      const { decision, context } = fixture();
      decision[field] = "0".repeat(64);
      expect(
        validateAppliedMedicalReviewDecisionV2(decision, context).length,
      ).toBeGreaterThan(0);
    }
    const { decision, context } = fixture();
    context.cases[0]!.general.whatHappened += " changed";
    context.overviews[0]!.scope += " changed";
    context.currentUpdate.summary += " changed";
    const codes = validateAppliedMedicalReviewDecisionV2(decision, context).map(
      (e) => e.code,
    );
    expect(codes).toContain("medical-decision-v2-case-digest");
    expect(codes).toContain("medical-decision-v2-overview-digest");
    expect(codes).toContain("medical-decision-v2-update-digest");
  });
  it("invalidates every applied workflow field and duplicate current records", () => {
    for (const field of [
      "reviewerName",
      "reviewerQualification",
      "reviewedAt",
      "reviewedContentDigest",
      "status",
    ] as const) {
      const { decision, context } = fixture();
      (context.cases[0]!.review as Record<string, unknown>)[field] = "tampered";
      expect(
        validateAppliedMedicalReviewDecisionV2(decision, context).length,
      ).toBeGreaterThan(0);
    }
    for (const mutate of [
      (c: ReturnType<typeof fixture>["context"]) => {
        c.cases[0]!.status = "medical-review";
      },
      (c: ReturnType<typeof fixture>["context"]) => {
        c.cases[0]!.classicExceptionApprovedBy = "someone";
      },
      (c: ReturnType<typeof fixture>["context"]) => {
        c.cases.push(c.cases[0]!);
      },
      (c: ReturnType<typeof fixture>["context"]) => {
        c.overviews[0]!.review.reviewerName = "someone";
      },
      (c: ReturnType<typeof fixture>["context"]) => {
        c.currentUpdate.review.reviewedAt = null;
      },
    ]) {
      const { decision, context } = fixture();
      mutate(context);
      expect(
        validateAppliedMedicalReviewDecisionV2(decision, context).length,
      ).toBeGreaterThan(0);
    }
  });
});

describe("medical review material", () => {
  it("contains all three overview text/claims/sources, full quarterly payload, and all 26 case summaries without follow-up material", () => {
    const { input, bundle } = fixture();
    const markdown = renderPublicMedicalReviewBundle(bundle);
    expect(bundle.caseSummaries).toHaveLength(26);
    expect(bundle.overviews).toHaveLength(3);
    expect(bundle.reviewStatus).toBe("awaiting-owner-review");
    for (const overview of input.overviews) {
      expect(markdown).toContain(overview.scope);
      expect(markdown).toContain(overview.rtpContext);
      for (const source of overview.sources)
        expect(markdown).toContain(source.url);
    }
    expect(markdown).toContain(input.currentUpdate.summary);
    expect(bundle.currentUpdate.content.addedCases).toEqual(
      input.currentUpdate.addedCases,
    );
    expect(canonicalJson(bundle)).not.toMatch(
      /follow-ups|pending-owner-signoff|privateUrl|deploymentId/,
    );
    expect(renderPublicMedicalReviewBundle(bundle)).toBe(markdown);
    expect(
      canonicalJson(
        buildPublicMedicalReviewBundle(
          input,
          generatePublicLaunchReviewSetBytes(
            input,
            registryArtifactLoader(ROOT),
          ),
        ),
      ),
    ).toBe(canonicalJson(bundle));
  });
  it("does not mutate approval fields and stays byte-identical when authorized overview/update approval is applied", () => {
    const { input, context, bundle } = fixture();
    const snapshot = structuredClone(input);
    buildPublicMedicalReviewBundle(input, sourceReviewSetBytes);
    expect(input).toEqual(snapshot);
    expect(
      canonicalJson(
        buildPublicMedicalReviewBundle(
          {
            ...input,
            overviews: context.overviews,
            currentUpdate: context.currentUpdate,
          },
          sourceReviewSetBytes,
        ),
      ),
    ).toBe(canonicalJson(bundle));
  });
});
