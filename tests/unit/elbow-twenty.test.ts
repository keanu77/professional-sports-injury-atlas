import { describe, expect, it } from "vitest";
import check from "../../docs/reviews/2026-11-29-elbow-integration/event-content-check.json";
import media from "../../docs/reviews/2026-11-29-elbow-integration/media.json";
import metadata from "../../docs/reviews/2026-11-29-elbow-integration/metadata.json";
import terminology from "../../docs/reviews/2026-11-29-elbow-integration/terminology-corrections.json";
import { loadPublicVideoInventory } from "../../scripts/lib/public-video-inventory";
import {
  allObservationClips,
  catalog200,
  catalog200ObservationClips,
  curryThree,
  elbowTwenty,
  elbowTwentySchema,
  shoulderFifteen,
} from "../../src/lib/videos/expansion";
import {
  eventUpdateFor,
  eventUpdates,
  returnDays,
} from "../../src/lib/videos/event-updates";
import { videosByBodyPart } from "../../src/lib/videos/body-parts";
import { contentTypeEntryFor } from "../../src/lib/videos/content-types";
import { observationResourcesFor } from "../../src/lib/videos/observation-guidance";
import { observationVideoSearchText } from "../../src/lib/videos/search-index";
import {
  matchesVideoSearch,
  videoSearchTerms,
} from "../../src/lib/videos/search";
import { injurySearchAliases } from "../../src/lib/videos/search-aliases";
import { publicVideoIds } from "../../src/lib/videos/public-video-ids";

const AUTHORIZATION = "都收，除了徐若熙，改成「骨壓力性損傷（BSI）」";
const PRIOR_OBSERVATIONS = 211;
const ADDED = 20;
const ARCHER = "jofra-archer-2020-elbow-stress-fracture";
const articles = "https://sportsmedicine.tw/content/articles/";
const ucl = `${articles}2024-06-25-運醫-棒球選手的惡夢-手肘尺側副韌帶-ucl-損傷/`;
const dislocation = `${articles}2026-08-15-運醫-肘關節脫臼的急性處理與早期活動/`;
const prp = `${articles}2026-07-10-復健-prp注射後復健計畫/`;
const tennisElbow = `${articles}2026-11-26-運醫-網球肘治療選擇/`;
const golfersElbow = `${articles}2026-07-19-復健-高爾夫球肘/`;
const bsi = `${articles}2023-04-01-運醫-運動愛好者必知-骨壓力性損傷bsi的了解和預防/`;
const find = (query: string) =>
  allObservationClips
    .filter((clip) =>
      matchesVideoSearch(
        observationVideoSearchText(clip),
        videoSearchTerms(query),
      ),
    )
    .map((clip) => clip.slug);
const eventFor = (clip: (typeof elbowTwenty.clips)[number]) =>
  eventUpdateFor(clip.slug, clip.videoUrl, clip.eventDate)!;
const urlsFor = (slug: string) =>
  observationResourcesFor(slug).map((resource) => resource.url);

describe("twenty owner-authorized elbow events", () => {
  it("appends twenty different videos to the preserved 218-video inventory", () => {
    expect(check.authorizationQuote).toBe(AUTHORIZATION);
    expect(check.status).toBe("owner-authorized-source-checked");
    expect(check.checkerIsPhysician).toBe(false);
    expect(check.doesNotAttest).toEqual(
      expect.arrayContaining([
        "physician-medical-review",
        "video-full-content-review",
      ]),
    );
    expect(check.checkedEvents.map((event) => event.id)).toEqual(
      elbowTwenty.clips.map((clip) => clip.slug),
    );
    expect(elbowTwenty.clips).toHaveLength(ADDED);
    expect(allObservationClips.slice(0, PRIOR_OBSERVATIONS)).toEqual([
      ...catalog200ObservationClips,
      ...curryThree.clips,
      ...shoulderFifteen.clips,
    ]);
    expect(allObservationClips).toHaveLength(PRIOR_OBSERVATIONS + ADDED);
    const inventory = loadPublicVideoInventory();
    expect(inventory).toHaveLength(238);
    expect(new Set(inventory.map((entry) => entry.slug)).size).toBe(238);
    expect(new Set(inventory.map((entry) => entry.videoUrl)).size).toBe(238);
    expect(publicVideoIds.size).toBe(237); // one existing MLB source
    expect(eventUpdates.entries).toHaveLength(238);
    for (const [index, clip] of elbowTwenty.clips.entries()) {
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
        `docs/reviews/2026-11-29-elbow-integration/media.json#/entries/${index}`,
      ]);
      expect(evidence).toMatchObject({
        slug: clip.slug,
        videoUrl: clip.videoUrl,
        tags: classified.tags,
        durationSeconds: clip.durationSeconds,
        playableInEmbed: true,
        fullContentReviewed: false,
      });
      // A footage label is only claimed where thumbnails were looked at.
      expect(classified.tags.includes("injury-moment"), clip.slug).toBe(
        evidence.storyboardThumbnailsViewed,
      );
    }
  });

  it("leaves out the event the owner declined", () => {
    const catalogText = JSON.stringify([
      elbowTwenty.clips,
      elbowTwenty.clips.map(eventFor),
    ]);
    expect(catalogText).not.toContain("徐若熙");
    expect(catalogText).not.toContain("cna.com.tw");
    expect(check.excludedByOwner.map((entry) => entry.name)).toEqual([
      "徐若熙",
    ]);
  });

  it("keeps checked dates, elbow grouping and unknown returns", () => {
    expect(videosByBodyPart([], elbowTwenty.clips)).toEqual([
      expect.objectContaining({ code: "elbow", count: ADDED - 1 }),
      expect.objectContaining({ code: "arm", count: 1 }),
    ]);
    expect(
      elbowTwenty.clips.find((clip) => clip.bodyPart === "上臂與前臂")!.slug,
    ).toBe("ray-lewis-2012-right-triceps");
    for (const clip of elbowTwenty.clips) {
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
    for (const clip of elbowTwenty.clips) {
      const text = `${clip.event} ${eventFor(clip).injury}`;
      const side = /-(left|right)-(?:elbow|triceps)$/.exec(clip.slug)?.[1];
      if (side === "left") {
        expect(text, clip.slug).toContain("左肘");
        expect(text, clip.slug).not.toContain("右肘");
      }
      if (side === "right") {
        expect(text, clip.slug).toMatch(/右肘|右肱三頭肌/u);
        expect(text, clip.slug).not.toContain("左肘");
      }
    }
    const unsided = elbowTwenty.clips.find(
      (clip) => clip.slug === "hugo-lloris-2019-elbow",
    )!;
    // The club statements name no side, so the page names none.
    expect(`${unsided.event} ${eventFor(unsided).injury}`).not.toMatch(
      /左肘|右肘/u,
    );
    const bothSides = elbowTwenty.clips.find(
      (clip) => clip.slug === "giancarlo-stanton-2025-elbows",
    )!;
    expect(eventFor(bothSides).injury).toContain("雙側手肘");
  });

  it("finds ulnar collateral ligament and Tommy John events through either term", () => {
    const ligament = elbowTwenty.clips
      .filter((clip) => eventFor(clip).injury.includes("尺側副韌帶"))
      .map((clip) => clip.slug);
    const reconstruction = elbowTwenty.clips
      .filter((clip) => /Tommy John/u.test(eventFor(clip).injury))
      .map((clip) => clip.slug);
    expect(ligament).toHaveLength(10);
    expect(reconstruction).toEqual(
      expect.arrayContaining([
        "bryce-harper-2022-right-elbow",
        "gerrit-cole-2025-right-elbow",
        "stephen-strasburg-2010-right-elbow",
        "hyun-jin-ryu-2022-left-elbow",
        "kenta-maeda-2021-right-elbow",
      ]),
    );
    for (const query of ["尺側副韌帶", "UCL", "ulnar collateral ligament"])
      expect(find(query), query).toEqual(expect.arrayContaining(ligament));
    for (const query of ["Tommy John", "尺側副韌帶重建"])
      expect(find(query), query).toEqual(
        expect.arrayContaining(reconstruction),
      );
    // The ulnar nerve and other elbow injuries are different structures.
    expect(find("尺側副韌帶")).not.toContain("zack-kelly-2023-ulnar-nerve");
    expect(find("UCL")).not.toContain("rajon-rondo-2011-left-elbow");
    expect(injurySearchAliases("右肘尺神經問題")).toBe("");
    expect(injurySearchAliases("左肘關節脫臼")).toBe("");
    expect(injurySearchAliases("前十字韌帶重建")).not.toContain("tommy john");
  });

  it("links the site's own elbow articles only where the reported injury fits", () => {
    expect(urlsFor("masahiro-tanaka-2014-right-elbow")).toEqual([ucl, prp]);
    expect(urlsFor("bryce-harper-2022-right-elbow")).toEqual([ucl, prp]);
    expect(urlsFor("giancarlo-stanton-2025-elbows")).toEqual([
      tennisElbow,
      prp,
    ]);
    expect(urlsFor("ben-roethlisberger-2019-right-elbow")).toEqual([
      golfersElbow,
    ]);
    for (const clip of elbowTwenty.clips) {
      const urls = urlsFor(clip.slug);
      const injury = eventFor(clip).injury;
      expect(urls.length, clip.slug).toBeGreaterThanOrEqual(1);
      expect(urls.includes(ucl), clip.slug).toBe(
        /尺側副韌帶|Tommy John/u.test(injury),
      );
      expect(urls.includes(dislocation), clip.slug).toBe(
        injury.includes("脫臼"),
      );
      expect(urls.includes(prp), clip.slug).toBe(injury.includes("PRP"));
    }
  });

  it.each([
    ["柳賢振", "hyun-jin-ryu-2022-left-elbow"],
    ["류현진", "hyun-jin-ryu-2022-left-elbow"],
    ["前田健太", "kenta-maeda-2021-right-elbow"],
    ["田中將大", "masahiro-tanaka-2014-right-elbow"],
    ["達比修有", "yu-darvish-2025-right-elbow"],
    ["柯爾", "gerrit-cole-2025-right-elbow"],
    ["史特拉斯堡", "stephen-strasburg-2010-right-elbow"],
    ["朗多", "rajon-rondo-2011-left-elbow"],
    ["洛里斯", "hugo-lloris-2019-elbow"],
  ])("finds exactly one event for %s", (query, slug) => {
    expect(find(query)).toEqual([slug]);
  });

  it("keeps earlier events of the same athletes separate", () => {
    expect(find("大谷")).toEqual([
      "shohei-ohtani-world-series-2024",
      "shohei-ohtani-2023-right-elbow",
    ]);
    expect(find("史坦頓")).toEqual([
      "giancarlo-stanton-2014-face",
      "giancarlo-stanton-2025-elbows",
    ]);
    expect(find("保羅喬治")).toEqual([
      "paul-george-leg-fracture-2014",
      "paul-george-2019-shoulders",
      "paul-george-2021-right-elbow",
    ]);
    expect(find("哈波")).toEqual([
      "bryce-harper-2017-knee",
      "bryce-harper-2022-thumb",
      "bryce-harper-2022-right-elbow",
    ]);
  });

  it("writes the earlier cricket elbow event with the owner's bone stress injury term", () => {
    expect(terminology.authorizationQuote).toBe(AUTHORIZATION);
    expect(terminology.changes.map((change) => change.slug)).toEqual([
      ARCHER,
      ARCHER,
    ]);
    const clip = catalog200.clips.find((item) => item.slug === ARCHER)!;
    const event = eventUpdateFor(clip.slug, clip.videoUrl, clip.eventDate)!;
    const text = JSON.stringify([
      clip,
      event,
      contentTypeEntryFor(clip.slug, clip.videoUrl),
    ]);
    expect(clip.event).toBe("2020 板球投球肘｜右肘骨壓力性損傷（BSI）");
    expect(event.injury).toContain("骨壓力性損傷（BSI）");
    // The federation's own wording stays visible next to the house term.
    expect(event.injury).toContain("stress fracture");
    expect(text).not.toMatch(/疲勞性骨折|壓力性骨折/u);
    expect(event.checkedAt).toBe("2026-09-21");
    expect(urlsFor(ARCHER)).toEqual([bsi]);
    expect(JSON.stringify(elbowTwenty.clips)).not.toMatch(
      /疲勞性骨折|壓力性骨折/u,
    );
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
    const changed = structuredClone(elbowTwenty) as {
      authorizationQuote: string;
      clips: (typeof elbowTwenty.clips)[number][];
    };
    if (kind === "duplicate")
      changed.clips[1] = structuredClone(changed.clips[0]!);
    if (kind === "wrong-video")
      changed.clips[1]!.videoUrl = changed.clips[0]!.videoUrl;
    if (kind === "wrong-date") changed.clips[0]!.eventDate = "2023-08-24";
    if (kind === "invented-return") changed.clips[1]!.returnDate = "2023-05-02";
    if (kind === "wrong-duration") changed.clips[0]!.durationSeconds = 999;
    if (kind === "missing-source") changed.clips[0]!.sources = [];
    if (kind === "wrong-body-part") changed.clips[0]!.bodyPart = "肩部";
    if (kind === "changed-authorization") changed.authorizationQuote = "可以";
    expect(elbowTwentySchema.safeParse(changed).success).toBe(false);
  });
});
