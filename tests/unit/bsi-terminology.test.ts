import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import curryBinding from "../../docs/reviews/2026-11-19-release/curry-classification-binding.json";
import originalTypeReview from "../../docs/reviews/2026-09-21-video-types/classification-review.json";
import typeBinding from "../../docs/reviews/2026-11-30-bsi-terminology/classification-binding.json";
import record from "../../docs/reviews/2026-11-30-bsi-terminology/terminology-corrections.json";
import contentTypes from "../../src/data/video-content-types.v1.json";
import resourceData from "../../src/data/videos/observation-resources.v1.json";
import { videoContentTypes } from "../../src/lib/videos/content-types";
import { allObservationClips } from "../../src/lib/videos/expansion";
import {
  eventUpdateFor,
  eventUpdates,
} from "../../src/lib/videos/event-updates";
import {
  validateLearningBindings,
  videoLearning,
} from "../../src/lib/videos/learning";
import { observationResourcesFor } from "../../src/lib/videos/observation-guidance";
import { observationVideoSearchText } from "../../src/lib/videos/search-index";
import {
  matchesVideoSearch,
  videoSearchTerms,
} from "../../src/lib/videos/search";
import { injurySearchAliases } from "../../src/lib/videos/search-aliases";

const TERM = "骨壓力性損傷（BSI）";
const OLDER_TERMS =
  /疲勞性骨折|壓力性骨折|疲勞性裂傷|疲勞性病變|疲勞性傷害|骨疲勞/u;
const bsiArticle =
  "https://sportsmedicine.tw/content/articles/2023-04-01-運醫-運動愛好者必知-骨壓力性損傷bsi的了解和預防/";
// Events whose cited source names this diagnosis, with the source's own words.
const REPORTED = [
  ["jofra-archer-2020-elbow-stress-fracture", "stress fracture"],
  ["paula-badosa-2023-spinal-stress-fracture", "stress fracture"],
  ["rafael-nadal-2022-rib-stress-fracture", "fisura de estrés"],
  ["tiger-woods-2008-tibial-stress-fractures", "double stress fracture"],
  ["aaron-judge-2026-rib", "stress fracture"],
] as const;
const find = (query: string) =>
  allObservationClips
    .filter((clip) =>
      matchesVideoSearch(
        observationVideoSearchText(clip),
        videoSearchTerms(query),
      ),
    )
    .map((clip) => clip.slug)
    .sort();
const clipFor = (slug: string) =>
  allObservationClips.find((clip) => clip.slug === slug)!;

describe("owner's bone stress injury term across the catalog", () => {
  it("leaves none of the older Chinese names in published or draft content", () => {
    for (const [name, value] of [
      ["clips", allObservationClips],
      ["events", eventUpdates.entries],
      ["content types", contentTypes],
      ["teaching drafts", videoLearning],
      ["further reading", resourceData],
    ] as const)
      expect(JSON.stringify(value), name).not.toMatch(OLDER_TERMS);
    expect(readFileSync("src/pages/videos/[slug].astro", "utf8")).not.toMatch(
      OLDER_TERMS,
    );
  });

  it("names the diagnosis with the house term and keeps each source's own wording", () => {
    for (const [slug, sourceWording] of REPORTED) {
      const clip = clipFor(slug);
      const event = eventUpdateFor(clip.slug, clip.videoUrl, clip.eventDate)!;
      expect(clip.event, slug).toContain(TERM);
      expect(event.injury, slug).toContain(TERM);
      expect(event.injury, slug).toContain(sourceWording);
      expect(
        observationResourcesFor(slug).map((resource) => resource.url),
        slug,
      ).toEqual([bsiArticle]);
    }
    // Every use is the full term, never a shortened form.
    const text = JSON.stringify([allObservationClips, eventUpdates.entries]);
    expect(text.match(/骨壓力性損傷(?!（BSI）)/gu)).toBeNull();
  });

  it("keeps unresolved and cross-referenced mentions out of the diagnosis", () => {
    for (const slug of [
      "jake-wightman-2023-foot",
      "rafael-nadal-2022-abdominal",
    ]) {
      const clip = clipFor(slug);
      const event = eventUpdateFor(clip.slug, clip.videoUrl, clip.eventDate)!;
      expect(event.context, slug).toContain(TERM);
      expect(event.injury, slug).not.toContain(TERM);
      expect(clip.event, slug).not.toContain(TERM);
      expect(
        observationResourcesFor(slug).map((resource) => resource.url),
        slug,
      ).not.toContain(bsiArticle);
    }
  });

  it("still answers searches that use the older names", () => {
    const reported = REPORTED.map(([slug]) => slug).sort();
    for (const query of [
      "疲勞性骨折",
      "壓力性骨折",
      "骨壓力性損傷",
      "BSI",
      "stress fracture",
      "bone stress injury",
    ])
      expect(find(query), query).toEqual(reported);
    expect(find("Nadal 疲勞性骨折")).toEqual([
      "rafael-nadal-2022-rib-stress-fracture",
    ]);
    // The vocabulary follows the attributed injury, not any fracture.
    expect(injurySearchAliases("右肘鷹嘴突無移位骨折")).toBe("");
    expect(injurySearchAliases("左脛骨骨折")).toBe("");
  });

  it("records every change with its before and after text", () => {
    expect(record.authorizationQuote).toBe("1.放上正式站  2.改 3.開");
    expect(
      record.changes.map((change) => `${change.kind}:${change.slug}`).sort(),
    ).toEqual(
      [
        "clip:aaron-judge-2026-rib",
        "clip:paula-badosa-2023-spinal-stress-fracture",
        "clip:rafael-nadal-2022-rib-stress-fracture",
        "clip:tiger-woods-2008-tibial-stress-fractures",
        "event:aaron-judge-2026-rib",
        "event:jake-wightman-2023-foot",
        "event:paula-badosa-2023-spinal-stress-fracture",
        "event:rafael-nadal-2022-abdominal",
        "event:rafael-nadal-2022-rib-stress-fracture",
        "event:tiger-woods-2008-tibial-stress-fractures",
      ].sort(),
    );
    for (const change of record.changes) {
      const label = `${change.kind}:${change.slug}`;
      expect(JSON.stringify(change.before), label).toMatch(OLDER_TERMS);
      expect(JSON.stringify(change.after), label).not.toMatch(OLDER_TERMS);
      expect(JSON.stringify(change.after), label).toContain(TERM);
      expect(Object.keys(change.after), label).toEqual(
        Object.keys(change.before),
      );
      // Wording only: identity, dates and the checked date stay as reviewed.
      for (const frozen of [
        "slug",
        "videoUrl",
        "eventDate",
        "returnDate",
        "checkedAt",
      ])
        expect(Object.keys(change.after), label).not.toContain(frozen);
      const current =
        change.kind === "clip"
          ? clipFor(change.slug)
          : eventUpdates.entries.find((entry) => entry.slug === change.slug)!;
      for (const [key, value] of Object.entries(change.after))
        expect(Reflect.get(current, key), `${label}.${key}`).toEqual(value);
    }
    expect(
      new Set(record.sourceWordingChecked.map((source) => source.slug)),
    ).toEqual(
      new Set([
        ...REPORTED.slice(1).map(([slug]) => slug),
        "jake-wightman-2023-foot",
      ]),
    );
    expect(record.resourceChanges.map((change) => change.slug).sort()).toEqual(
      REPORTED.slice(1)
        .map(([slug]) => slug)
        .sort(),
    );
  });

  it("keeps the teaching draft bound to the reworded event and still unapproved", () => {
    expect(() => validateLearningBindings(videoLearning)).not.toThrow();
    const draft = videoLearning.entries.find(
      (entry) => entry.slug === "tiger-woods-2008-tibial-stress-fractures",
    )!;
    expect(draft.status).toBe("editorial-draft");
    expect(draft.clinicalApproval).toBe("pending");
    expect(JSON.stringify(draft)).toContain(TERM);
  });
});

type ReviewRow = {
  slug: string;
  videoUrl: string;
  tags?: string[];
  segments?: unknown[];
};
function reviewRowFor(reference: string): ReviewRow {
  const [file, pointer] = reference.split("#");
  let value: unknown = JSON.parse(readFileSync(file!, "utf8"));
  for (const part of pointer!.slice(1).split("/"))
    value = (value as Record<string, unknown>)[part];
  return value as ReviewRow;
}

describe("video-type labels stay bound to their review rows", () => {
  // The release checker makes this comparison; failing here is much cheaper.
  it("matches every cited row for labels and segments", () => {
    for (const entry of videoContentTypes.entries)
      for (const reference of entry.evidenceRefs) {
        let row = reviewRowFor(reference);
        if (row.tags === undefined) {
          const extra = curryBinding.entries.find(
            (item) => item.slug === row.slug && item.videoUrl === row.videoUrl,
          )!;
          row = { ...row, tags: extra.tags, segments: extra.segments };
        }
        expect(row.slug, reference).toBe(entry.slug);
        expect(row.videoUrl, reference).toBe(entry.videoUrl);
        expect(row.tags, reference).toEqual(entry.tags);
        expect(row.segments ?? [], reference).toEqual(entry.segments ?? []);
      }
  });

  it("carries the Tiger Woods row forward with only the note reworded", () => {
    expect(typeBinding.sourceReviewSha256).toBe(
      createHash("sha256")
        .update(readFileSync(typeBinding.sourceReviewFile))
        .digest("hex"),
    );
    expect(typeBinding.entries).toHaveLength(1);
    const carried = typeBinding.entries[0]!;
    const original = originalTypeReview.entries[185]!;
    expect(carried.originalEvidenceRef).toBe(
      `${typeBinding.sourceReviewFile}#/entries/185`,
    );
    expect(original.slug).toBe(carried.slug);
    expect(original.videoUrl).toBe(carried.videoUrl);
    expect(carried.tags).toEqual(original.tags);
    expect(carried.segments).toEqual(
      original.segments!.map((segment) => ({
        ...segment,
        note: carried.wordingChange.after,
      })),
    );
    expect(original.segments![0]!.note).toBe(carried.wordingChange.before);
    expect(carried.wordingChange.before).toMatch(OLDER_TERMS);
    expect(carried.wordingChange.after).toContain(TERM);
    const entry = videoContentTypes.entries.find(
      (item) => item.slug === carried.slug,
    )!;
    expect(entry.evidenceRefs).toEqual([
      "docs/reviews/2026-11-30-bsi-terminology/classification-binding.json#/entries/0",
    ]);
    expect(entry.reviewedAt).toBe(original.editorialReviewedAt);
  });
});
