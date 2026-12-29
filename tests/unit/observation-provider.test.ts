import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  observationCanonicalUrlFor,
  observationEmbedFor,
  observationProviderFor,
  requiresObservationInSitePlayback,
} from "../../src/lib/videos/observation-provider";

describe("observation video providers", () => {
  it("discloses external MLB linking without Streamable embedding and keeps MLB out of playback statistics", () => {
    const privacy = readFileSync("src/pages/privacy.astro", "utf8").replace(
      /\s+/g,
      " ",
    );
    expect(privacy).not.toContain("Streamable");
    expect(privacy).not.toContain("streamable.com");
    expect(privacy).toContain("前往 MLB 官網觀看");
    expect(privacy).toContain("MLB 影片不計入本站播放統計");
  });
  it("keeps missing providers on the existing YouTube path and requires in-site playback", () => {
    expect(observationProviderFor(undefined)).toBe("youtube");
    expect(observationProviderFor("youtube")).toBe("youtube");
    expect(requiresObservationInSitePlayback(undefined)).toBe(true);
    expect(requiresObservationInSitePlayback("youtube", "O5keKcfVyZM")).toBe(
      true,
    );
  });

  it("treats the approved MLB clip as external-link-only with no in-site embed", () => {
    expect(
      observationEmbedFor("mlb", "zack-kelly-leaves-with-injury"),
    ).toBeNull();
    expect(
      requiresObservationInSitePlayback("mlb", "zack-kelly-leaves-with-injury"),
    ).toBe(false);
    expect(observationEmbedFor("mlb", "another-clip")).toBeNull();
    expect(observationEmbedFor("youtube", "O5keKcfVyZM")).toBeNull();
    expect(
      observationCanonicalUrlFor("mlb", "zack-kelly-leaves-with-injury"),
    ).toBe("https://www.mlb.com/redsox/video/zack-kelly-leaves-with-injury");
    expect(observationCanonicalUrlFor("mlb", "another-clip")).toBeNull();
    for (const inheritedKey of ["__proto__", "constructor", "toString"]) {
      expect(observationEmbedFor("mlb", inheritedKey)).toBeNull();
      expect(observationCanonicalUrlFor("mlb", inheritedKey)).toBeNull();
    }
  });
});
