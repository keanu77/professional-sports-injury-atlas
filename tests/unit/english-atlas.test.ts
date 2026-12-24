import { describe, expect, it } from "vitest";
import { renderAtlasPage } from "../../scripts/i18n/render.mjs";

const origin = "https://atlas.example";
const page = "/cases/example/";
const source = `<!DOCTYPE html><html lang="zh-Hant"><head>
  <title>標題</title><meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex">
  <link rel="canonical" href="${origin}${page}">
  <meta property="og:locale" content="zh_TW"><meta property="og:url" content="${origin}${page}">
  <meta property="og:image" content="${origin}/social/home.png"><meta name="description" content="描述">
  <script type="application/ld+json">{"inLanguage":"zh-Hant","name":"標題","url":"${origin}${page}"}</script>
  <script src="/_astro/main.js"></script><style>.foo::before{content:"字"}</style>
  </head><body><ul class="site-nav-list"></ul>
  <main><p> 標題 </p><a href="/contribute/?page=%2Fcases%2Fexample%2F#form">提供</a>
  <a href="https://outside.example/來源/">來源</a><a href="#footage">影片</a>
  <img src="/img/test.jpg" alt="描述"><button data-video-title="標題" aria-label="描述">影片</button>
  <noscript><p>啟用指引 <a href="/">首頁</a></p></noscript>
  <form action="/api/example"></form><li data-search-text="受傷 José cubital tunnel" data-sport="baseball"><span>尺神經</span></li>
  </main><div class="footer-disclosure"></div></body></html>`;
const dictionary = {
  標題: "Title",
  來源: "Source",
  描述: "Description",
  提供: "Contribute",
  影片: "Footage",
  啟用指引: "Enable JavaScript",
  首頁: "Home",
  尺神經: "Ulnar nerve",
};
const options = () => ({
  page,
  origin,
  routes: new Set([page, "/", "/contribute/"]),
  dictionary,
  missing: new Set<string>(),
});

describe("English public atlas", () => {
  it("localizes content, search, metadata and internal navigation while preserving source and asset URLs", () => {
    const context = options();
    const rendered = renderAtlasPage(source, context)!;
    expect(context.missing.size).toBe(0);
    expect(rendered.zh).toContain("<p> 標題 </p>");
    expect(rendered.zh).toContain(
      'hreflang="en" href="/en/cases/example/" data-language-switch',
    );
    expect(rendered.en).toContain('lang="en"');
    expect(rendered.en).toContain(
      'rel="canonical" href="https://atlas.example/en/cases/example/"',
    );
    expect(rendered.en).toContain(
      'property="og:url" content="https://atlas.example/en/cases/example/"',
    );
    expect(rendered.en).toContain('property="og:locale" content="en_US"');
    expect(rendered.en).toContain(
      'property="og:image" content="https://atlas.example/en/social/home.png"',
    );
    expect(rendered.en).toContain(
      'content="noindex,nofollow,noarchive,nosnippet,noimageindex"',
    );
    expect(rendered.en).toContain(
      'hreflang="zh-Hant" href="https://atlas.example/cases/example/"',
    );
    expect(rendered.en).toContain(
      'hreflang="x-default" href="https://atlas.example/cases/example/"',
    );
    expect(rendered.en).toContain(
      'href="/en/contribute/?page=%2Fen%2Fcases%2Fexample%2F#form"',
    );
    expect(rendered.en).toContain('href="https://outside.example/來源/"');
    expect(rendered.en).toContain('href="#footage"');
    expect(rendered.en).toContain('action="/api/example"');
    expect(rendered.en).toContain('src="/img/test.jpg" alt="Description"');
    expect(rendered.en).toContain('src="/_astro/main.js"');
    expect(rendered.en).toContain(
      'data-video-title="Title" aria-label="Description"',
    );
    expect(rendered.en).toContain(
      'data-search-text="受傷 jose cubital tunnel baseball ulnar nerve"',
    );
    expect(rendered.en).toContain(
      '<noscript><p>Enable JavaScript <a href="/en/">Home</a>',
    );
    expect(rendered.en).toContain(
      '"inLanguage":"en","name":"Title","url":"https://atlas.example/en/cases/example/"',
    );
    expect(rendered.en).toContain(
      "AI-assisted English translation.",
    );
    expect(renderAtlasPage(rendered.zh, options())).toEqual(rendered);
  });

  it("renders the rolling two-year filter for future builds without a dated dictionary entry", () => {
    const context = options();
    const range =
      "近兩年：2024-12-11 至 2026-12-11（台灣日期）。確切日期不詳者不列入日期區間，依日期排序時放在最後。內容整理日期不是影片上架或每個來源重新查核的日期。";
    const rendered = renderAtlasPage(
      source.replace("<main>", "<main><p>內容整理：2026-12-11</p>" + range),
      context,
    )!;
    expect(rendered.en).toContain("<p>Content updated: 2026-12-11</p>");
    expect(rendered.en).toContain(
      "Past two years: 2024-12-11 to 2026-12-11 (Taiwan dates).",
    );
    expect(context.missing.size).toBe(0);
  });

  it("reports all missing, empty, and partially untranslated phrases", () => {
    const context = options();
    renderAtlasPage(source, {
      ...context,
      dictionary: {
        ...dictionary,
        標題: " ",
        描述: "Some 描述",
        來源: undefined,
      },
      output: false,
    });
    expect([...context.missing].sort()).toEqual(
      ["標題", "描述", "來源"].sort(),
    );
  });
});
