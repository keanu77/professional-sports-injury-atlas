import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ALLOW_ALL_ROBOTS_TXT,
  BuildModeError,
  canonicalUrlForMode,
  DISALLOW_ALL_ROBOTS_TXT,
  NOINDEX_ROBOTS_META,
  resolveBuildMode,
  requirePublicSiteUrl,
  REVIEW_X_ROBOTS_TAG,
  robotsMetaContent,
  robotsTxtBody,
} from "../../src/lib/governance/build-mode";
import {
  validatePublicOutput,
  validateReviewOutput,
} from "../../src/lib/governance/release-gate";

const reviewPage = (extra = ""): { path: string; html: string } => ({
  path: "index.html",
  html: `<!doctype html><html><head><meta name="robots" content="${NOINDEX_ROBOTS_META}"/><title>t</title></head><body>${extra}</body></html>`,
});

const initialGovernance = JSON.parse(
  readFileSync(
    new URL("../../src/data/site-governance.v1.json", import.meta.url),
    "utf8",
  ),
);

describe("build mode", () => {
  it("defaults an absent ATLAS_BUILD_MODE to review", () => {
    expect(resolveBuildMode(undefined)).toBe("review");
  });

  it("accepts only review and public", () => {
    expect(resolveBuildMode("review")).toBe("review");
    expect(resolveBuildMode("public")).toBe("public");
  });

  it("throws on any other value", () => {
    for (const invalid of ["", "prod", "REVIEW", "Public", "staging"]) {
      expect(() => resolveBuildMode(invalid)).toThrow(BuildModeError);
    }
  });

  it("emits the exact noindex meta in review mode and none in public", () => {
    expect(robotsMetaContent("review")).toBe(
      "noindex,nofollow,noarchive,nosnippet,noimageindex",
    );
    expect(robotsMetaContent("public")).toBeNull();
  });
});

describe("robots.txt policy", () => {
  const completeAuthorization = {
    status: "authorized",
    authorizedBy: "Fictional Publication Owner",
    authorizedAt: "2026-09-05T12:00:00Z",
    authorizedSiteDigest: "a".repeat(64),
    decisionPath: "src/data/governance/publication-decisions/fictional.v1.json",
    decisionDigest: "b".repeat(64),
  };
  it("review mode always disallows everything", () => {
    expect(robotsTxtBody("review", initialGovernance)).toBe(
      DISALLOW_ALL_ROBOTS_TXT,
    );
    expect(robotsTxtBody("review", null)).toBe(DISALLOW_ALL_ROBOTS_TXT);
    expect(DISALLOW_ALL_ROBOTS_TXT).toBe("User-agent: *\nDisallow: /\n");
  });

  it("public mode fails closed without full authorization", () => {
    expect(robotsTxtBody("public", initialGovernance)).toBe(
      DISALLOW_ALL_ROBOTS_TXT,
    );
    expect(robotsTxtBody("public", null)).toBe(DISALLOW_ALL_ROBOTS_TXT);
    expect(
      robotsTxtBody("public", {
        siteStatus: "public-approved",
        allowIndexing: true,
        indexingAuthorization: { status: "not-requested" },
      }),
    ).toBe(DISALLOW_ALL_ROBOTS_TXT);
  });

  it("public mode allows crawling only when explicitly authorized", () => {
    expect(
      robotsTxtBody("public", {
        siteStatus: "public-approved",
        allowIndexing: true,
        publicSiteUrl: "https://atlas.example.org/",
        indexingAuthorization: completeAuthorization,
      }),
    ).toBe(
      `${ALLOW_ALL_ROBOTS_TXT}Sitemap: https://atlas.example.org/sitemap.xml\n`,
    );
  });

  it("fails closed for every incomplete gate or invalid public origin", () => {
    const authorized = {
      siteStatus: "public-approved",
      allowIndexing: true,
      publicSiteUrl: "https://atlas.example.org/",
      indexingAuthorization: completeAuthorization,
    };
    for (const incomplete of [
      { ...authorized, siteStatus: "private-approved" },
      { ...authorized, allowIndexing: false },
      { ...authorized, indexingAuthorization: { status: "revoked" } },
      { ...authorized, publicSiteUrl: null },
      { ...authorized, publicSiteUrl: "http://atlas.example.org/" },
    ]) {
      expect(robotsTxtBody("public", incomplete)).toBe(DISALLOW_ALL_ROBOTS_TXT);
    }
    expect(robotsTxtBody("review", authorized)).toBe(DISALLOW_ALL_ROBOTS_TXT);
  });

  it.each([
    [
      "authorizedBy",
      [undefined, null, "", " ", " Fictional Owner", "Fictional Owner "],
    ],
    [
      "authorizedAt",
      [
        undefined,
        null,
        "",
        "2026-02-30T12:00:00Z",
        "2026-09-05T12:00:00+00:00",
        "2026-09-05",
      ],
    ],
    [
      "authorizedSiteDigest",
      [undefined, null, "", "a".repeat(63), "A".repeat(64), "g".repeat(64)],
    ],
    [
      "decisionPath",
      [
        undefined,
        null,
        "",
        "/tmp/decision.json",
        "../decision.json",
        "src/../decision.json",
        "src/./decision.json",
        "src//decision.json",
        "src\\decision.json",
        "src/%2e%2e/decision.json",
        "src/decision.json?x=1",
        "src/decision.txt",
      ],
    ],
    [
      "decisionDigest",
      [undefined, null, "", "b".repeat(63), "B".repeat(64), "g".repeat(64)],
    ],
  ] as const)(
    "disallows crawling when authorization evidence %s is missing or malformed",
    (field, invalidValues) => {
      for (const value of invalidValues) {
        expect(
          robotsTxtBody("public", {
            siteStatus: "public-approved",
            allowIndexing: true,
            publicSiteUrl: "https://atlas.example.org/",
            indexingAuthorization: { ...completeAuthorization, [field]: value },
          }),
          `${field}=${String(value)}`,
        ).toBe(DISALLOW_ALL_ROBOTS_TXT);
      }
    },
  );

  it("does not accept an authorized status without evidence", () => {
    expect(
      robotsTxtBody("public", {
        siteStatus: "public-approved",
        allowIndexing: true,
        publicSiteUrl: "https://atlas.example.org/",
        indexingAuthorization: { status: "authorized" },
      }),
    ).toBe(DISALLOW_ALL_ROBOTS_TXT);
  });

  it("the ops header policy declares the exact review X-Robots-Tag", () => {
    const policy = JSON.parse(
      readFileSync(
        new URL("../../ops/http-header-policy.v1.json", import.meta.url),
        "utf8",
      ),
    );
    expect(policy).toEqual({
      schemaVersion: 1,
      contractId: "atlas-private-review-http-headers-v1",
      requiredHeaders: {
        "Cache-Control": "private, no-store, max-age=0",
        Pragma: "no-cache",
        Vary: "Authorization",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
      },
      unauthorizedHeaders: {
        "WWW-Authenticate": 'Basic realm="Private review", charset="UTF-8"',
      },
      forbiddenHeaders: [
        "Content-Encoding",
        "ETag",
        "Last-Modified",
        "Location",
        "Server",
        "Set-Cookie",
      ],
    });
    expect(policy.requiredHeaders["X-Robots-Tag"]).toBe(REVIEW_X_ROBOTS_TAG);
    expect(policy).not.toHaveProperty("verified");
  });
});

describe("canonical public origin", () => {
  it("keeps review local and without a canonical even with public governance", () => {
    expect(canonicalUrlForMode("review", null, undefined, "/")).toBeNull();
    expect(
      canonicalUrlForMode(
        "review",
        "https://atlas.example.org/",
        undefined,
        "/",
      ),
    ).toBeNull();
  });

  it.each([
    null,
    undefined,
    "",
    "http://atlas.example.org/",
    "https://atlas.example.org/path/",
    "https://atlas.example.org/?x=1",
    "https://atlas.example.org/#x",
    "https://user:pass@atlas.example.org/",
    "https://localhost/",
    "https://127.0.0.1/",
    " https://atlas.example.org/",
    "https://ATLAS.example.org/",
  ])("rejects a missing or inexact public origin: %s", (origin) => {
    expect(() => requirePublicSiteUrl(origin)).toThrow(BuildModeError);
  });

  it("requires configured site to match and keeps canonical pagination and error paths", () => {
    const origin = "https://atlas.example.org/";
    expect(() => canonicalUrlForMode("public", origin, undefined, "/")).toThrow(
      /does not match/,
    );
    expect(() =>
      canonicalUrlForMode(
        "public",
        origin,
        new URL("https://preview.example.org/"),
        "/",
      ),
    ).toThrow(/does not match/);
    for (const path of ["/", "/leagues/nba/page/2/", "/404.html"]) {
      expect(canonicalUrlForMode("public", origin, new URL(origin), path)).toBe(
        new URL(path, origin).href,
      );
    }
    for (const path of [
      "//elsewhere.example.org/",
      "/\\elsewhere.example.org/",
      "/?x=1",
      "/#x",
      "relative",
    ]) {
      expect(() =>
        canonicalUrlForMode("public", origin, new URL(origin), path),
      ).toThrow(BuildModeError);
    }
  });
});

describe("review output policy (condition 13)", () => {
  it("accepts a noindexed page without iframes/analytics/preconnect", () => {
    expect(validateReviewOutput([reviewPage()], ["index.html"])).toEqual([]);
  });

  it("rejects a page missing the exact noindex meta", () => {
    const page = {
      path: "index.html",
      html: "<!doctype html><html><head><title>t</title></head><body></body></html>",
    };
    expect(
      validateReviewOutput([page], ["index.html"]).map((entry) => entry.code),
    ).toContain("review-output-noindex");
  });

  it("rejects sitemap files in review output", () => {
    expect(
      validateReviewOutput(
        [reviewPage()],
        ["index.html", "sitemap-index.xml"],
      ).map((entry) => entry.code),
    ).toContain("review-output-sitemap");
  });

  it("rejects analytics in review output", () => {
    expect(
      validateReviewOutput(
        [
          reviewPage(
            '<script src="https://www.googletagmanager.com/gtag.js"></script>',
          ),
        ],
        ["index.html"],
      ).map((entry) => entry.code),
    ).toContain("review-output-analytics");
  });

  it("rejects third-party iframes in review output", () => {
    expect(
      validateReviewOutput(
        [reviewPage('<iframe src="https://www.youtube.com/embed/x"></iframe>')],
        ["index.html"],
      ).map((entry) => entry.code),
    ).toContain("review-output-iframe");
  });

  it("rejects external preconnects in review output", () => {
    const page = {
      path: "index.html",
      html: `<!doctype html><html><head><meta name="robots" content="${NOINDEX_ROBOTS_META}"/><link rel="preconnect" href="https://cdn.example.org"/></head><body></body></html>`,
    };
    expect(
      validateReviewOutput([page], ["index.html"]).map((entry) => entry.code),
    ).toContain("review-output-preconnect");
  });

  it.each([
    '<a href="https://www.nba.com/">NBA home</a>',
    '<a href="https://www.nba.com/watch/video/example">NBA</a>',
    '<iframe src="//www.nba.com/watch/video/example"></iframe>',
    '<meta http-equiv="refresh" content="0; url=https://www.nba.com/news/example" />',
    '<div data-redirect="https://official.nba.com/injury-report/"></div>',
  ])(
    "rejects any non-allowlisted NBA target in an HTML attribute: %s",
    (markup) => {
      expect(
        validateReviewOutput([reviewPage(markup)], ["index.html"]).map(
          (entry) => entry.code,
        ),
      ).toContain("output-nba-deep-link-attribute");
    },
  );

  it("rejects NBA deep targets in JSON-LD while allowing literal citation text", () => {
    const schema = reviewPage(
      '<script type="application/ld+json">{"url":"https:\\/\\/www.nba.com\\/watch\\/video\\/example"}</script>',
    );
    expect(
      validateReviewOutput([schema], ["index.html"]).map((entry) => entry.code),
    ).toContain("output-nba-deep-link-schema");

    const citation = reviewPage(
      '<p data-link-policy="nba-plain-text-citation">NBA.com｜Example｜2026-01-01｜URL：https://www.nba.com/watch/video/example</p>',
    );
    expect(validateReviewOutput([citation], ["index.html"])).toEqual([]);
  });

  it("rejects an NBA homepage in JSON-LD until an explicit allowlist exists", () => {
    const schema = reviewPage(
      '<script type="application/ld+json">{"url":"https://www.nba.com/"}</script>',
    );
    expect(
      validateReviewOutput([schema], ["index.html"]).map((entry) => entry.code),
    ).toContain("output-nba-deep-link-schema");
  });

  it("parses parameterized JSON-LD and rejects unicode-escaped NBA targets", () => {
    const schema = reviewPage(
      '<script type="application/ld+json; charset=utf-8">{"url":"https:\\u002F\\u002Fwww.nba.com\\u002Fnews\\u002Fexample"}</script>',
    );
    expect(
      validateReviewOutput([schema], ["index.html"]).map((entry) => entry.code),
    ).toContain("output-nba-deep-link-schema");
  });

  it("rejects an NBA deep redirect target in inline script", () => {
    const page = reviewPage(
      '<script>location.assign("https://www.nba.com/watch/video/example")</script>',
    );
    expect(
      validateReviewOutput([page], ["index.html"]).map((entry) => entry.code),
    ).toContain("output-nba-deep-link-script");
  });

  it("allows local responsive images alongside ordinary external attribution links", () => {
    const page = reviewPage(`
      <link rel="preload" as="image" href="/_astro/player.avif" imagesrcset="/_astro/player-480.avif 480w, /_astro/player-960.avif 960w" />
      <picture>
        <source srcset="/_astro/player-480.avif 480w, /_astro/player-960.avif 960w" type="image/avif" />
        <img src="/_astro/player.jpg" srcset="/_astro/player-480.jpg 480w, /_astro/player-960.jpg 960w" alt="球員資料照片" />
      </picture>
      <a href="https://commons.wikimedia.org/wiki/File:Player.jpg">Commons</a>
      <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
    `);
    expect(validateReviewOutput([page], ["index.html"])).toEqual([]);
  });

  it.each([
    '<img src="https://upload.wikimedia.org/player.jpg" alt="x" />',
    '<img srcset="/_astro/player.jpg 480w, https://cdn.example/player.jpg 960w" alt="x" />',
    '<picture><source srcset="//cdn.example/player.avif 480w" /><img src="/_astro/player.jpg" alt="x" /></picture>',
    '<link rel="preload" as="image" href="https://cdn.example/player.avif" />',
    '<link rel="preload" as="image" href="/_astro/player.avif" imagesrcset="data:image/avif;base64,abc 480w" />',
  ])("rejects nonlocal built image references: %s", (markup) => {
    expect(
      validateReviewOutput([reviewPage(markup)], ["index.html"]).map(
        (entry) => entry.code,
      ),
    ).toContain("review-output-nonlocal-image");
  });
});

describe("public output policy (condition 12)", () => {
  const publicPage = {
    path: "index.html",
    html: "<!doctype html><html><head><title>t</title></head><body></body></html>",
  };

  it("accepts a clean public page set", () => {
    expect(validatePublicOutput([publicPage], ["index.html"], [])).toEqual([]);
  });

  it("also rejects NBA deep attributes in public output", () => {
    const page = {
      path: "index.html",
      html: '<!doctype html><html><head><title>t</title></head><body><a href="https://www.nba.com/news/example">NBA</a></body></html>',
    };
    expect(
      validatePublicOutput([page], ["index.html"], []).map(
        (entry) => entry.code,
      ),
    ).toContain("output-nba-deep-link-attribute");
  });

  it("rejects a review-only route in public output", () => {
    expect(
      validatePublicOutput(
        [publicPage],
        ["index.html", "review/review-set.json"],
        [],
      ).map((entry) => entry.code),
    ).toContain("public-output-review-route");
  });

  it("rejects noindex inconsistency in public output", () => {
    expect(
      validatePublicOutput([reviewPage()], ["index.html"], []).map(
        (entry) => entry.code,
      ),
    ).toContain("public-output-noindex");
  });

  it("rejects unmarked iframes and unknown case embeds", () => {
    const page = {
      path: "cases/x/index.html",
      html: '<html><head></head><body><iframe src="https://example.org"></iframe><span data-case-embed="CASE-UNKNOWN"></span></body></html>',
    };
    const observed = validatePublicOutput(
      [page],
      ["cases/x/index.html"],
      [],
    ).map((entry) => entry.code);
    expect(observed).toContain("public-output-unmarked-iframe");
    expect(observed).toContain("public-output-embed-unknown-case");
  });
});
