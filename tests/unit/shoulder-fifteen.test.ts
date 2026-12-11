import { describe, expect, it } from "vitest";
import check from "../../docs/reviews/2026-11-29-shoulder-integration/event-content-check.json";
import media from "../../docs/reviews/2026-11-29-shoulder-integration/media.json";
import metadata from "../../docs/reviews/2026-11-29-shoulder-integration/metadata.json";
import { loadPublicVideoInventory } from "../../scripts/lib/public-video-inventory";
import {
  allObservationClips,
  catalog200ObservationClips,
  curryThree,
  shoulderFifteen,
  shoulderFifteenSchema,
} from "../../src/lib/videos/expansion";
import {
  eventUpdateFor,
  eventUpdates,
  returnDays,
} from "../../src/lib/videos/event-updates";
import { videosByBodyPart } from "../../src/lib/videos/body-parts";
import { contentTypeEntryFor } from "../../src/lib/videos/content-types";
import {
  observationResourceNoteFor,
  observationResourcesFor,
} from "../../src/lib/videos/observation-guidance";
import { observationVideoSearchText } from "../../src/lib/videos/search-index";
import {
  matchesVideoSearch,
  videoSearchTerms,
} from "../../src/lib/videos/search";
import { injurySearchAliases } from "../../src/lib/videos/search-aliases";
import { publicVideoIds } from "../../src/lib/videos/public-video-ids";

const PRIOR_OBSERVATIONS = 196;
const ADDED = 15;
const find = (query: string) =>
  allObservationClips
    .filter((clip) =>
      matchesVideoSearch(
        observationVideoSearchText(clip),
        videoSearchTerms(query),
      ),
    )
    .map((clip) => clip.slug);
const eventFor = (clip: (typeof shoulderFifteen.clips)[number]) =>
  eventUpdateFor(clip.slug, clip.videoUrl, clip.eventDate)!;

describe("fifteen owner-authorized shoulder events", () => {
  it("appends fifteen different videos to the preserved 203-video inventory", () => {
    expect(check.authorizationQuote).toBe("都放，請你評估根檢查");
    expect(check.exclusionQuote).toBe("中央社：林哲瑄確定動刀不要放");
    expect(check.status).toBe("owner-authorized-source-checked");
    expect(check.checkerIsPhysician).toBe(false);
    expect(check.doesNotAttest).toEqual(
      expect.arrayContaining([
        "physician-medical-review",
        "video-full-content-review",
      ]),
    );
    expect(check.checkedEvents.map((event) => event.id)).toEqual(
      shoulderFifteen.clips.map((clip) => clip.slug),
    );
    expect(shoulderFifteen.clips).toHaveLength(ADDED);
    expect(allObservationClips.slice(0, PRIOR_OBSERVATIONS)).toEqual([
      ...catalog200ObservationClips,
      ...curryThree.clips,
    ]);
    expect(
      allObservationClips.slice(PRIOR_OBSERVATIONS, PRIOR_OBSERVATIONS + ADDED),
    ).toEqual(shoulderFifteen.clips);
    const inventory = loadPublicVideoInventory();
    expect(inventory).toHaveLength(238);
    expect(new Set(inventory.map((entry) => entry.slug)).size).toBe(238);
    expect(new Set(inventory.map((entry) => entry.videoUrl)).size).toBe(238);
    expect(publicVideoIds.size).toBe(237); // one existing MLB source
    expect(eventUpdates.entries).toHaveLength(238);
    for (const [index, clip] of shoulderFifteen.clips.entries()) {
      expect(inventory.find((entry) => entry.slug === clip.slug)).toMatchObject(
        { videoUrl: clip.videoUrl, path: `/videos/${clip.slug}/` },
      );
      const source = metadata.entries.find(
        (entry) => entry.videoId === clip.videoId,
      )!;
      expect(clip.sourceTitle).toBe(source.metadata.title);
      expect(clip.publisher).toBe(source.metadata.author_name);
      expect(publicVideoIds.has(clip.videoId)).toBe(true);
      const classified = contentTypeEntryFor(clip.slug, clip.videoUrl)!;
      const evidence = media.entries[index]!;
      expect(classified.evidenceRefs).toEqual([
        `docs/reviews/2026-11-29-shoulder-integration/media.json#/entries/${index}`,
      ]);
      expect(evidence).toMatchObject({
        slug: clip.slug,
        videoUrl: clip.videoUrl,
        tags: classified.tags,
        durationSeconds: clip.durationSeconds,
        playableInEmbed: true,
        fullContentReviewed: false,
      });
    }
  });

  it("leaves out the event the owner declined", () => {
    const catalogText = JSON.stringify([
      shoulderFifteen.clips,
      shoulderFifteen.clips.map(eventFor),
    ]);
    expect(catalogText).not.toContain("林哲瑄");
    expect(catalogText).not.toContain("cna.com.tw");
    expect(check.excludedByOwner.map((entry) => entry.name)).toEqual([
      "林哲瑄",
    ]);
  });

  it("keeps checked dates, shoulder grouping and unknown returns", () => {
    expect(videosByBodyPart([], shoulderFifteen.clips)).toEqual([
      expect.objectContaining({ code: "shoulder", count: ADDED }),
    ]);
    for (const clip of shoulderFifteen.clips) {
      const checked = check.checkedEvents.find(
        (event) => event.id === clip.slug,
      )!;
      expect(clip.eventDate).toBe(checked.eventDate);
      expect(clip.returnDate).toBeNull();
      expect(clip.startSeconds).toBe(0);
      const event = eventFor(clip);
      expect(event.returnDate).toBeNull();
      expect(returnDays(event)).toBeNull();
      expect(event.returnSummary).toBe(clip.returnText);
      expect(event.injury).toBe(
        `${checked.sourceAttribution}${checked.reportedInjury}。`,
      );
      expect(event.mechanism?.explanation.text).toBe(clip.observation);
      expect(event.sources.at(-1)!.url).toBe(clip.videoUrl);
      expect(event.sources.map((source) => source.url)).toEqual(
        clip.sources.map((source) => source.url),
      );
      for (const source of checked.sources) expect(source.pageRead).toBe(true);
      for (const row of event.timeline!)
        for (const index of row.sourceIndexes)
          expect(event.sources[index - 1], clip.slug).toBeDefined();
    }
  });

  it("states the same side in the slug, the title and the reported injury", () => {
    for (const clip of shoulderFifteen.clips) {
      const injury = eventFor(clip).injury;
      const side = /-(left|right)-shoulder$/.exec(clip.slug)?.[1];
      if (side === "left") {
        expect(`${clip.event} ${injury}`, clip.slug).toContain("左肩");
        expect(`${clip.event} ${injury}`, clip.slug).not.toContain("右肩");
      }
      if (side === "right") {
        expect(`${clip.event} ${injury}`, clip.slug).toContain("右肩");
        expect(`${clip.event} ${injury}`, clip.slug).not.toContain("左肩");
      }
    }
    const bothSides = eventFor(
      shoulderFifteen.clips.find(
        (clip) => clip.slug === "paul-george-2019-shoulders",
      )!,
    ).injury;
    expect(bothSides).toContain("右肩肌腱部分撕裂");
    expect(bothSides).toContain("左肩關節唇小撕裂");
  });

  it("finds labrum and rotator cuff events through either term", () => {
    const labrum = shoulderFifteen.clips
      .filter((clip) => eventFor(clip).injury.includes("關節唇"))
      .map((clip) => clip.slug);
    const cuff = shoulderFifteen.clips
      .filter((clip) => eventFor(clip).injury.includes("旋轉肌袖"))
      .map((clip) => clip.slug);
    expect(labrum).toHaveLength(10);
    expect(cuff).toHaveLength(6);
    for (const query of ["關節唇", "盂唇", "labrum", "labral"]) {
      expect(find(query), query).toEqual(expect.arrayContaining(labrum));
      expect(find(query), query).toEqual(
        expect.arrayContaining([
          "chloe-kim-2026-shoulder",
          "shohei-ohtani-world-series-2024",
        ]),
      );
    }
    for (const query of ["旋轉肌", "旋轉肌袖", "rotator cuff"]) {
      expect(find(query), query).toEqual(expect.arrayContaining(cuff));
      expect(find(query), query).toContain("manny-pacquiao-2015-shoulder");
    }
    expect(find("旋轉肌")).not.toContain("jude-bellingham-2025-left-shoulder");
    expect(injurySearchAliases("左肩復發性脫臼，已接受手術")).toBe("");
    expect(injurySearchAliases("右肩肌腱部分撕裂")).toBe("");
  });

  it("links confirmed cuff and labral diagnoses to the site's own articles with caveats", () => {
    const dislocation =
      "https://sportsmedicine.tw/content/articles/2024-12-28-運醫-肩膀脫位與腋神經損傷-的核心資訊/";
    const cuff =
      "https://sportsmedicine.tw/content/articles/2026-07-10-復健-退化性旋轉肌撕裂保守治療/";
    const slap =
      "https://sportsmedicine.tw/content/articles/2026-09-07-運醫-slap肩盂唇撕裂/";
    const urlsFor = (slug: string) =>
      observationResourcesFor(slug).map((resource) => resource.url);
    expect(urlsFor("kobe-bryant-2015-rotator-cuff")).toEqual([cuff]);
    expect(urlsFor("felix-bautista-2025-right-shoulder")).toEqual([cuff, slap]);
    expect(urlsFor("anthony-volpe-2025-left-shoulder")).toEqual([slap]);
    // Owner decision 2026-11-29 ("連專文"): labral tears reported with a
    // dislocation or subluxation also link the SLAP article.
    expect(urlsFor("jung-hoo-lee-2024-left-shoulder")).toEqual([
      dislocation,
      slap,
    ]);
    expect(urlsFor("trey-murphy-iii-2025-right-shoulder")).toEqual([
      dislocation,
      cuff,
      slap,
    ]);
    expect(urlsFor("jude-bellingham-2025-left-shoulder")).toEqual([
      dislocation,
    ]);
    for (const clip of shoulderFifteen.clips) {
      const resources = observationResourcesFor(clip.slug);
      const injury = eventFor(clip).injury;
      expect(resources.length, clip.slug).toBeGreaterThanOrEqual(1);
      expect(
        resources.every((resource) => resource.kind === "article"),
        clip.slug,
      ).toBe(true);
      if (resources.some((resource) => resource.url === cuff))
        expect(injury, clip.slug).toContain("旋轉肌袖");
      const linksSlap = resources.some((resource) => resource.url === slap);
      // Every reported labral tear links the article, and nothing else does.
      expect(linksSlap, clip.slug).toBe(injury.includes("關節唇"));
      if (linksSlap) {
        // No source states where the tear is, so none is presented as SLAP.
        const note = observationResourceNoteFor(clip.slug);
        expect(note, clip.slug).toContain("沒有說明");
        if (/脫臼|半脫位/u.test(`${clip.event} ${injury}`)) {
          expect(resources[0]!.url, clip.slug).toBe(dislocation);
          expect(note, clip.slug).toContain("不代表屬於 SLAP 型");
        }
      }
    }
  });

  it.each([
    ["塔提斯", "fernando-tatis-jr-2021-left-shoulder"],
    ["Tatis", "fernando-tatis-jr-2021-left-shoulder"],
    ["李政厚", "jung-hoo-lee-2024-left-shoulder"],
    ["이정후", "jung-hoo-lee-2024-left-shoulder"],
    ["貝林厄姆", "jude-bellingham-2025-left-shoulder"],
    ["莎拉波娃", "maria-sharapova-2008-right-shoulder"],
  ])("finds exactly one event for %s", (query, slug) => {
    expect(find(query)).toEqual([slug]);
  });

  it.each([
    "duplicate",
    "wrong-video",
    "wrong-date",
    "invented-return",
    "wrong-duration",
    "missing-source",
    "wrong-body-part",
    "changed-authorization",
  ])("rejects %s", (kind) => {
    const changed = structuredClone(shoulderFifteen) as {
      authorizationQuote: string;
      clips: (typeof shoulderFifteen.clips)[number][];
    };
    if (kind === "duplicate")
      changed.clips[1] = structuredClone(changed.clips[0]!);
    if (kind === "wrong-video")
      changed.clips[1]!.videoUrl = changed.clips[0]!.videoUrl;
    if (kind === "wrong-date") changed.clips[0]!.eventDate = "2021-04-06";
    if (kind === "invented-return") changed.clips[2]!.returnDate = "2024-10-23";
    if (kind === "wrong-duration") changed.clips[0]!.durationSeconds = 999;
    if (kind === "missing-source") changed.clips[0]!.sources = [];
    if (kind === "wrong-body-part") changed.clips[0]!.bodyPart = "肘部";
    if (kind === "changed-authorization") changed.authorizationQuote = "可以";
    expect(shoulderFifteenSchema.safeParse(changed).success).toBe(false);
  });
});
