import { describe, expect, it } from "vitest";
import {
  auditPublicArtifact,
  type PublicArtifactAuditInput,
  type PublicCaseArtifactExpectation,
} from "../../src/lib/governance/public-artifact-audit";
import { publicSitemapXml } from "../../src/lib/routes/public-routes";

// Entirely fictional in-memory HTML: no real review or rights decisions.
function fixture(): PublicArtifactAuditInput {
  const siteUrl = "https://fictional-atlas.example";
  const cases: PublicCaseArtifactExpectation[] = Array.from(
    { length: 26 },
    (_, i) => ({
      id: `fictional-${i}`,
      slug: `fictional-${i}`,
      videoMode:
        i < 5 ? "youtube-embed" : i < 8 ? "youtube-external" : "nba-citation",
      videoUrl:
        i < 8
          ? "https://www.youtube.com/watch?v=fIcTiOnAl01"
          : `https://www.nba.com/news/fictional-${i}`,
    }),
  );
  const routes = cases.map((c) => ({
    path: `/cases/${c.slug}/`,
    artifactPath: `cases/${c.slug}/index.html`,
    contentType: "text/html" as const,
    status: 200 as const,
    indexable: true,
  }));
  const pages = cases.map((c, i) => ({
    path: routes[i]!.artifactPath,
    html: `<!doctype html><html><head><title>Fictional case</title><meta name="description" content="Fictional test only"><link rel="canonical" href="${siteUrl}${routes[i]!.path}"><script src="/theme-init.js"></script></head><body><article data-case-id="${c.id}"><section class="case-video" ${c.videoMode === "youtube-embed" ? 'data-video-embed data-video-id="fIcTiOnAl01"' : "data-video-external"}><figure data-case-cover><img src="/_astro/local.webp"></figure>${c.videoMode === "youtube-embed" ? "<button data-video-load>Load</button>" : ""}${c.videoMode === "nba-citation" ? `<span data-citation-context="video"><span data-citation-title>Fictional news</span><span data-citation-publisher>NBA</span><time data-citation-date>2026-01-01</time><span data-citation-url>${c.videoUrl}</span></span>` : `<a data-video-source-link href="${c.videoUrl}">Original</a>`}</section></article></body></html>`,
  }));
  const robots = `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;
  return {
    cases,
    routes,
    pages,
    files: [
      ...routes.map((r) => r.artifactPath),
      "_astro/local.webp",
      "theme-init.js",
    ],
    siteUrl,
    sitemap: publicSitemapXml(routes, siteUrl),
    robots,
    expectedRobots: robots,
    textAssets: [{ path: "theme-init.js", text: "void 0;" }],
  };
}
const codes = (input: PublicArtifactAuditInput) =>
  auditPublicArtifact(input).map((i) => i.code);
function editPage(
  input: PublicArtifactAuditInput,
  before: string,
  after: string,
): void {
  input.pages[0]!.html = input.pages[0]!.html.replace(before, after);
}
describe("public static artifact launch audit", () => {
  it("accepts exact public route, canonical, local image and five/three/eighteen presentation", () =>
    expect(auditPublicArtifact(fixture())).toEqual([]));
  it.each([
    ["review/index.html", "public-artifact-private-file"],
    [".env.local", "public-artifact-private-file"],
    ["_worker.js", "public-artifact-private-file"],
    ["served-review-receipt.json", "public-artifact-private-file"],
    ["extra/index.html", "public-artifact-extra-route"],
    ["backup.txt", "public-artifact-extra-file"],
    ["ops/config.yml", "public-artifact-extra-file"],
    ["source.ts", "public-artifact-extra-file"],
  ])("rejects unexpected file %s", (path, code) => {
    const input = fixture();
    input.files = [...input.files, path!];
    expect(codes(input)).toContain(code);
  });
  it.each([
    [
      'href="https://fictional-atlas.example/cases/fictional-0/"',
      'href="https://wrong.example/cases/fictional-0/"',
      "canonical",
    ],
    ["<title>Fictional case</title>", "<title></title>", "metadata"],
    ["<body>", '<body><meta name="robots" content="noindex">', "indexing"],
    [
      "<body>",
      '<body><iframe src="https://www.youtube-nocookie.com/embed/fIcTiOnAl01"></iframe>',
      "preload",
    ],
    ["<body>", "<body><script>window.bad=true</script>", "inline-script"],
    [
      "<body>",
      '<body><meta http-equiv="ReFrEsH" content="0;url=https://third.example">',
      "navigation",
    ],
    [
      "<body>",
      '<body><link rel="PRELOAD" as="script" href="https://www.youtube.com/iframe_api">',
      "preload",
    ],
    [
      "<body>",
      '<body><link rel="MODULEPRELOAD" href="https://www.youtube.com/iframe_api">',
      "preload",
    ],
    [
      "<body>",
      '<body><link rel="PRECONNECT" href="https://www.youtube.com">',
      "preload",
    ],
    [
      "<body>",
      '<body><link rel="preload" as="script" href="https://www.youtube.com/iframe_api">',
      "preload",
    ],
    [
      "<body>",
      '<body><link rel="modulepreload" href="https://www.youtube.com/iframe_api">',
      "preload",
    ],
    ["<body>", '<body><a href="../../review/">Relative review</a>', "link"],
    [
      "<body>",
      '<body><link rel="preconnect" href="https://www.youtube.com">',
      "preload",
    ],
    [
      "<body>",
      '<body><span data-follow-up-item="pending">hidden</span>',
      "review-marker",
    ],
    ["<body>", "<body>pending-owner-signoff", "private-copy"],
    [
      'src="/_astro/local.webp"',
      'src="https://remote.example/image.webp"',
      "image",
    ],
    [
      'src="/theme-init.js"',
      'src="https://www.youtube.com/iframe_api"',
      "script",
    ],
    ["<body>", '<body><a href="/review/component-lab/">Review</a>', "link"],
    [
      'data-video-id="fIcTiOnAl01"',
      'data-video-id="wrongVid001"',
      "video-mode",
    ],
    [
      'data-case-id="fictional-0"',
      'data-case-id="wrong-case"',
      "case-identity",
    ],
  ])("rejects altered HTML contract %s", (before, after, code) => {
    const input = fixture();
    editPage(input, before!, after!);
    expect(codes(input)).toContain(`public-artifact-${code}`);
  });
  it("rejects missing local srcset variants", () => {
    const input = fixture();
    editPage(
      input,
      '<img src="/_astro/local.webp">',
      '<img src="/_astro/local.webp" srcset="/_astro/local.webp 480w, /_astro/missing.webp 960w">',
    );
    expect(codes(input)).toContain("public-artifact-image");
  });
  it("requires an actual image in the video facade, not a logo elsewhere", () => {
    const input = fixture();
    editPage(input, "data-case-cover", "data-logo");
    expect(codes(input)).toContain("public-artifact-case-image");
  });
  it("does not count inert template metadata or video covers as live page content", () => {
    const input = fixture();
    editPage(
      input,
      '<link rel="canonical" href="https://fictional-atlas.example/cases/fictional-0/">',
      '<template><link rel="canonical" href="https://fictional-atlas.example/cases/fictional-0/"></template>',
    );
    editPage(
      input,
      '<figure data-case-cover><img src="/_astro/local.webp"></figure>',
      '<template><figure data-case-cover><img src="/_astro/local.webp"></figure></template>',
    );
    expect(codes(input)).toEqual(
      expect.arrayContaining([
        "public-artifact-canonical",
        "public-artifact-case-image",
      ]),
    );
  });
  it("inspects every textual asset and rejects review credentials in it", () => {
    const input = fixture();
    input.textAssets = [];
    expect(codes(input)).toContain("public-artifact-unread-asset");
    input.textAssets = [
      { path: "theme-init.js", text: 'const fixture = "atlas-reviewer";' },
    ];
    expect(codes(input)).toContain("public-artifact-private-copy");
  });
  it("rejects missing routes, stale sitemap and changed robots", () => {
    const input = fixture();
    input.files = input.files.slice(1);
    input.sitemap = "<urlset/>";
    input.robots = "User-agent: *\nDisallow: /\n";
    expect(codes(input)).toEqual(
      expect.arrayContaining([
        "public-artifact-missing-route",
        "public-artifact-sitemap",
        "public-artifact-robots",
      ]),
    );
  });
  it("requires actual inspected HTML bytes and exactly26 case identities", () => {
    const input = fixture();
    input.pages = input.pages.slice(1);
    input.cases = input.cases.slice(1);
    expect(codes(input)).toEqual(
      expect.arrayContaining([
        "public-artifact-missing-html",
        "public-artifact-case-count",
        "public-artifact-video-counts",
      ]),
    );
  });
  it("rejects hyperlink inside an NBA video citation", () => {
    const input = fixture();
    input.pages[8]!.html = input.pages[8]!.html.replace(
      "data-citation-title>Fictional news</span>",
      'data-citation-title><a href="https://www.nba.com">Fictional news</a></span>',
    );
    expect(codes(input)).toContain("public-artifact-nba-citation");
  });
  it("rejects an embed loader on a YouTube external case", () => {
    const input = fixture();
    input.pages[5]!.html = input.pages[5]!.html.replace(
      "data-video-external",
      "data-video-embed",
    );
    expect(codes(input)).toContain("public-artifact-video-mode");
  });
});
