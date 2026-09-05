import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const BUILD_MODE = process.env.ATLAS_BUILD_MODE ?? "review";
const IFRAME_API_URL = "https://www.youtube.com/iframe_api";
const PROVIDER_FAMILY_RE =
  /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|ggpht\.com|googlevideo\.com|doubleclick\.net|google-analytics\.com|googletagmanager\.com|googlesyndication\.com|nba\.com)$/;

type PresentationMode = "youtube-embed" | "youtube-external" | "nba-citation";

interface Manifest {
  cases: Array<{ caseId: string }>;
  presentationCounts: Record<PresentationMode, number>;
  videoPresentations: Array<{ caseId: string; mode: PresentationMode }>;
}

interface CaseRecord {
  id: string;
  slug: string;
  video: { canonicalUrl: string; provider: string };
  sources: Array<{
    title: string;
    publisher: string;
    publishedAt: string;
    url: string;
  }>;
}

interface CasePresentation {
  mode: PresentationMode;
  record: CaseRecord;
  source: CaseRecord["sources"][number];
}

interface StubPlayer {
  tagName: string;
  src: string;
  optionKeys: string[];
  eventKeys: string[];
  sameElement: boolean;
}

interface ProviderLog {
  requests: string[];
  unmocked: string[];
}

const manifest = JSON.parse(
  readFileSync(
    new URL("../review/public-launch-review-set.v1.json", import.meta.url),
    "utf8",
  ),
) as Manifest;

const caseDirectory = new URL("../src/content/cases/", import.meta.url);
const caseRecords = readdirSync(caseDirectory)
  .filter((fileName) => fileName.endsWith(".json"))
  .map(
    (fileName) =>
      JSON.parse(
        readFileSync(new URL(fileName, caseDirectory), "utf8"),
      ) as CaseRecord,
  );
const caseById = new Map(caseRecords.map((record) => [record.id, record]));
const presentations = manifest.videoPresentations.map(({ caseId, mode }) => {
  const record = caseById.get(caseId);
  const source = record?.sources.find(
    (candidate) => candidate.url === record.video.canonicalUrl,
  );
  return { mode, record, source };
});

const STUB_API_JS = `(() => {
  window.__stubPlayers = [];
  window.YT = {
    Player: function (element, options) {
      const events = (options && options.events) || {};
      window.__stubPlayers.push({
        tagName: element && element.tagName,
        src: (element && element.src) || "",
        optionKeys: Object.keys(options || {}),
        eventKeys: Object.keys(events),
        sameElement: element === document.querySelector("iframe"),
      });
      if (typeof events.onReady === "function") {
        const self = this;
        setTimeout(() => events.onReady({ target: self }), 0);
      }
    },
  };
  if (typeof window.onYouTubeIframeAPIReady === "function") {
    window.onYouTubeIframeAPIReady();
  }
})();`;

async function installProviderStub(page: Page): Promise<ProviderLog> {
  const log: ProviderLog = { requests: [], unmocked: [] };
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (!PROVIDER_FAMILY_RE.test(url.hostname)) {
      await route.fallback();
      return;
    }

    log.requests.push(url.href);
    if (url.href === IFRAME_API_URL) {
      await route.fulfill({
        contentType: "application/javascript",
        body: STUB_API_JS,
      });
      return;
    }
    if (
      url.protocol === "https:" &&
      url.hostname === "www.youtube-nocookie.com" &&
      url.pathname.startsWith("/embed/")
    ) {
      await route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>deterministic local stub embed</title>",
      });
      return;
    }

    log.unmocked.push(url.href);
    await route.abort("failed");
  });
  return log;
}

function resolvedPresentations(): CasePresentation[] {
  return presentations.map(({ mode, record, source }) => {
    expect(record, `manifest case ${record?.id ?? "is missing"}`).toBeDefined();
    expect(
      source,
      `video source for ${record?.id ?? "missing case"} is missing`,
    ).toBeDefined();
    return {
      mode,
      record: record as CaseRecord,
      source: source as CaseRecord["sources"][number],
    };
  });
}

function forMode(
  rows: CasePresentation[],
  mode: PresentationMode,
): CasePresentation[] {
  return rows.filter((row) => row.mode === mode);
}

test.describe("public 26-case video presentation contract", () => {
  test.skip(
    BUILD_MODE !== "public",
    "requires a governed public artifact after approval gates complete",
  );

  test("binds the exact 26 manifest cases to the 5/3/18 presentation split", () => {
    const rows = resolvedPresentations();
    const manifestCaseIds = manifest.cases.map(({ caseId }) => caseId).sort();
    const presentationCaseIds = rows.map(({ record }) => record.id).sort();

    expect(rows).toHaveLength(26);
    expect(new Set(presentationCaseIds).size).toBe(26);
    expect(presentationCaseIds).toEqual(manifestCaseIds);
    expect(manifest.presentationCounts).toEqual({
      "nba-citation": 18,
      "youtube-embed": 5,
      "youtube-external": 3,
    });
    expect(forMode(rows, "youtube-embed")).toHaveLength(5);
    expect(forMode(rows, "youtube-external")).toHaveLength(3);
    expect(forMode(rows, "nba-citation")).toHaveLength(18);
  });

  test("makes zero provider requests before interaction across all 26 cases", async ({
    page,
  }) => {
    const rows = resolvedPresentations();
    const providerLog = await installProviderStub(page);

    for (const { record } of rows) {
      const requestCount = providerLog.requests.length;
      await page.goto(`/cases/${record.slug}/`);
      await page.waitForLoadState("networkidle");

      expect(
        providerLog.requests.slice(requestCount),
        `${record.id} made an initial provider request`,
      ).toEqual([]);
      await expect(page.locator("iframe")).toHaveCount(0);
      await expect(
        page.locator('link[rel~="preconnect"], link[rel~="dns-prefetch"]'),
      ).toHaveCount(0);
    }
  });

  test("activates only the five approved embeds through the local API stub", async ({
    page,
  }) => {
    const rows = forMode(resolvedPresentations(), "youtube-embed");
    const providerLog = await installProviderStub(page);

    for (const { record } of rows) {
      const videoId = new URL(record.video.canonicalUrl).searchParams.get("v");
      expect(
        videoId,
        `${record.id} has a canonical YouTube video ID`,
      ).not.toBeNull();

      const requestCount = providerLog.requests.length;
      await page.goto(`/cases/${record.slug}/`);
      const player = page.locator(
        `[data-video-embed][data-video-id="${videoId}"]`,
      );
      await expect(player).toHaveCount(1);
      await expect(player.locator("[data-video-load]")).toBeVisible();
      await player.locator("[data-video-load]").click();
      await expect(player).toHaveAttribute("data-video-state", "ready");

      const iframe = player.locator("iframe");
      await expect(iframe).toHaveCount(1);
      await expect(page.locator("iframe")).toHaveCount(1);
      await expect(iframe).toHaveAttribute("loading", "lazy");
      await expect(iframe).not.toHaveAttribute("allow", /autoplay/i);

      const iframeUrl = new URL((await iframe.getAttribute("src"))!);
      expect(iframeUrl.origin).toBe("https://www.youtube-nocookie.com");
      expect(iframeUrl.pathname).toBe(`/embed/${videoId}`);
      expect(iframeUrl.searchParams.get("enablejsapi")).toBe("1");
      expect(iframeUrl.searchParams.get("origin")).toBe(
        new URL(page.url()).origin,
      );
      expect(iframeUrl.searchParams.has("autoplay")).toBe(false);

      const requests = providerLog.requests.slice(requestCount).sort();
      expect(requests).toEqual([IFRAME_API_URL, iframeUrl.href].sort());
      expect(providerLog.unmocked).toEqual([]);

      const stubPlayers = await page.evaluate(
        () =>
          (window as typeof window & { __stubPlayers?: StubPlayer[] })
            .__stubPlayers ?? [],
      );
      expect(stubPlayers).toEqual([
        {
          tagName: "IFRAME",
          src: iframeUrl.href,
          optionKeys: ["events"],
          eventKeys: ["onReady", "onError"],
          sameElement: true,
        },
      ]);
    }
  });

  test("keeps three YouTube cases external with no player", async ({
    page,
  }) => {
    const rows = forMode(resolvedPresentations(), "youtube-external");
    const providerLog = await installProviderStub(page);

    for (const { record } of rows) {
      const requestCount = providerLog.requests.length;
      await page.goto(`/cases/${record.slug}/`);
      const video = page.locator("[data-video-external]");

      await expect(video).toHaveCount(1);
      await expect(video.locator("[data-video-source-link]")).toHaveAttribute(
        "href",
        record.video.canonicalUrl,
      );
      await expect(
        page.locator("[data-video-embed], [data-video-load], iframe"),
      ).toHaveCount(0);
      expect(providerLog.requests.slice(requestCount)).toEqual([]);
    }
  });

  test("renders 18 NBA sources as visible non-clickable citations", async ({
    page,
  }) => {
    const rows = forMode(resolvedPresentations(), "nba-citation");
    const providerLog = await installProviderStub(page);

    for (const { record, source } of rows) {
      const requestCount = providerLog.requests.length;
      await page.goto(`/cases/${record.slug}/`);
      const citation = page.locator(
        '[data-video-source-citation] [data-citation-context="video"]',
      );

      await expect(page.locator("[data-video-external]")).toHaveCount(1);
      await expect(citation).toBeVisible();
      await expect(citation.locator("[data-citation-title]")).toHaveText(
        source.title,
      );
      await expect(citation.locator("[data-citation-publisher]")).toHaveText(
        source.publisher,
      );
      await expect(citation.locator("[data-citation-date]")).toHaveText(
        source.publishedAt,
      );
      await expect(citation.locator("[data-citation-date]")).toHaveAttribute(
        "datetime",
        source.publishedAt,
      );
      await expect(citation.locator("[data-citation-url]")).toHaveText(
        source.url,
      );
      await expect(citation.locator("a")).toHaveCount(0);
      await expect(page.locator('a[href*="nba.com"]')).toHaveCount(0);
      await expect(
        page.locator("[data-video-embed], [data-video-load], iframe"),
      ).toHaveCount(0);
      expect(providerLog.requests.slice(requestCount)).toEqual([]);
    }
  });
});
