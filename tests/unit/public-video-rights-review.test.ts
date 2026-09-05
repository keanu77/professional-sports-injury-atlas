import { describe, expect, it } from "vitest";
import { buildPublicVideoRightsReview } from "../../scripts/generate-public-video-rights-review";
import { repositoryPublicLaunchReviewSetInputs } from "../../scripts/generate-public-launch-review-set";

describe("public video rights review material", () => {
  it("binds the exact 26 sources without treating technical checks as approval", () => {
    const bundle = buildPublicVideoRightsReview(
      repositoryPublicLaunchReviewSetInputs(),
    );
    expect(bundle.status).toBe("awaiting-owner-decision");
    expect(bundle.rows).toHaveLength(26);
    expect(bundle.presentationCounts).toEqual({
      "youtube-embed": 5,
      "youtube-external": 3,
      "nba-citation": 18,
    });
    expect(new Set(bundle.rows.map((row) => row.caseId)).size).toBe(26);
    for (const row of bundle.rows) {
      expect(row.videoSourceDigest).toMatch(/^[a-f0-9]{64}$/);
      expect(row.evidenceLimitations[0]).toContain(
        "do not establish public-use rights",
      );
    }
  });

  it("rejects swapping an external-only case into the five embedded cases", () => {
    const input = repositoryPublicLaunchReviewSetInputs();
    const external = input.cases.find(
      (record) => record.slug === "jayson-tatum-achilles-rupture-2025",
    )!;
    const embedded = input.cases.find(
      (record) => record.slug === "kevin-durant-achilles-rupture-2019",
    )!;
    external.video.captionStatus = "available";
    embedded.video.captionStatus = "unavailable";
    expect(() => buildPublicVideoRightsReview(input)).toThrow();
  });
});
