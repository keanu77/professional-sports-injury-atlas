import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildPublicRouteInventory,
  publicSitemapXml,
} from "../../src/lib/routes/public-routes";
import {
  computeCaseContentDigest,
  computeVideoIdentityDigest,
  computeVideoSourceDigest,
} from "../../src/lib/cases/digest";
import {
  CURRENT_PUBLIC_RIGHTS_POLICY_VERSION,
  CURRENT_SOURCE_POLICY_VERSION,
} from "../../src/lib/contracts/site-governance";
import type { InjuryCase } from "../../src/lib/contracts/case";
import { reviewFixtureUpdate } from "../../src/data/review-fixtures";

/** Hermetic fictional approvals live only in memory, never in launch content. */
function publicCase(index: number, injury = "acl"): InjuryCase {
  const record: InjuryCase = JSON.parse(
    readFileSync(
      new URL("../fixtures/cases/valid-approved-classic.json", import.meta.url),
      "utf8",
    ),
  );
  record.id = `CASE-FIC-2014-${String(index).padStart(3, "0")}`;
  record.slug = `fictional-public-case-${index}`;
  record.injury.code = injury;
  record.sourceManifestBinding!.sourcePolicyVersion =
    CURRENT_SOURCE_POLICY_VERSION;
  record.video.sourceProvenanceVerification.verifiedPolicyVersion =
    CURRENT_SOURCE_POLICY_VERSION;
  record.video.publicRightsReview = {
    status: "cleared",
    reviewedBy: "Fictional Reviewer",
    reviewedAt: "2026-08-05T12:00:00Z",
    reviewedVideoDigest: "0".repeat(64),
    policyVersion: CURRENT_PUBLIC_RIGHTS_POLICY_VERSION,
    termsCheckedAt: "2026-08-05T12:00:00Z",
    decisionBasis: "Fictional platform permission for synthetic route tests.",
    notes: null,
    decisionPath: `src/data/governance/video-rights-decisions/${record.id}.v1.json`,
    decisionDigest: "b".repeat(64),
  };
  record.video.sourceProvenanceVerification.reviewedVideoIdentityDigest =
    computeVideoIdentityDigest(record);
  record.review.reviewedContentDigest = computeCaseContentDigest(record);
  record.video.publicRightsReview.reviewedVideoDigest =
    computeVideoSourceDigest(record);
  return record;
}

describe("public route inventory", () => {
  it("includes static pages and transport routes without inventing empty NBA/case/update routes", () => {
    const routes = buildPublicRouteInventory([], []);
    expect(routes.map((route) => route.path)).toEqual([
      "/",
      "/404.html",
      "/about/",
      "/case-index/manifest.json",
      "/credits-notices/",
      "/injuries/achilles-rupture/",
      "/injuries/acl/",
      "/injuries/ankle-sprain/",
      "/privacy/",
      "/rights/",
      "/robots.txt",
      "/sitemap.xml",
      "/source-policy/",
    ]);
    expect(routes.find((route) => route.path === "/404.html")).toMatchObject({
      artifactPath: "404.html",
      status: 404,
      indexable: false,
    });
    expect(routes.find((route) => route.path === "/")).toMatchObject({
      artifactPath: "index.html",
      indexable: true,
    });
  });

  it("derives all 26 cases, NBA pagination and one approved published update deterministically", () => {
    const cases = Array.from({ length: 26 }, (_, i) =>
      publicCase(
        i + 1,
        i < 12 ? "ankle-sprain" : i < 19 ? "acl" : "achilles-rupture",
      ),
    );
    const update = {
      ...structuredClone(reviewFixtureUpdate),
      status: "approved" as const,
      publishedAt: "2026-09-05T00:00:00Z",
    };
    const inventory = buildPublicRouteInventory(cases, [update]);
    expect(inventory).toEqual(
      buildPublicRouteInventory([...cases].reverse(), [update]),
    );
    const paths = inventory.map((route) => route.path);
    expect(paths.filter((path) => path.startsWith("/cases/"))).toHaveLength(26);
    expect(paths.filter((path) => path.startsWith("/leagues/"))).toEqual([
      "/leagues/nba/",
      "/leagues/nba/page/2/",
      "/leagues/nba/page/3/",
    ]);
    expect(paths.filter((path) => path.startsWith("/injuries/"))).toHaveLength(
      3,
    );
    expect(paths.filter((path) => path.startsWith("/updates/"))).toEqual([
      "/updates/2026-q3/",
    ]);
    expect(
      paths.filter((path) => path.startsWith("/case-index/")),
    ).toHaveLength(4);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("adds injury pagination at 13 permitted cases and excludes pending or stale cases and unpublished updates", () => {
    const cases = Array.from({ length: 13 }, (_, i) => publicCase(i + 1));
    const pending = publicCase(99);
    pending.status = "medical-review";
    const stale = publicCase(100);
    stale.video.publicRightsReview.reviewedVideoDigest = "0".repeat(64);
    const paths = buildPublicRouteInventory(
      [...cases, pending, stale],
      [reviewFixtureUpdate],
    ).map((route) => route.path);
    expect(paths).toContain("/injuries/acl/page/2/");
    expect(paths).not.toContain(`/cases/${pending.slug}/`);
    expect(paths).not.toContain(`/cases/${stale.slug}/`);
    expect(
      paths.some(
        (path) =>
          path.startsWith("/updates/") ||
          path.startsWith("/review/") ||
          path.includes("/page/1/"),
      ),
    ).toBe(false);
  });

  it("rejects duplicate generated routes", () => {
    const record = publicCase(1);
    expect(() => buildPublicRouteInventory([record, record], [])).toThrow(
      /duplicate public route/,
    );
  });
});

describe("public sitemap", () => {
  it("contains exactly the indexable inventory and no JSON, errors, review data or endpoint self-reference", () => {
    const routes = buildPublicRouteInventory([publicCase(1)], []);
    const xml = publicSitemapXml(routes, "https://atlas.example.org/");
    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
      (match) => match[1],
    );
    expect(locations).toEqual(
      routes
        .filter((route) => route.indexable)
        .map((route) => `https://atlas.example.org${route.path}`),
    );
    expect(xml).not.toMatch(
      /review\/|workflowStatus|CASE-FIC|404\.html|case-index|robots\.txt|<loc>[^<]*sitemap\.xml/,
    );
    expect(() => publicSitemapXml(routes, null)).toThrow(/publicSiteUrl/);
  });
});
