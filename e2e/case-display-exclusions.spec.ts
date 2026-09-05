import { expect, test } from "@playwright/test";

const removedSlug = "anthony-edwards-ankle-sprain-2023";
const removedId = "CASE-NBAANKLE-2023-001";

test.describe("confirmed nonembeddable case removal", () => {
  test.skip(
    process.env.ATLAS_BUILD_MODE === "public",
    "Public candidate authorization is a separate release gate",
  );

  test("removes the direct route and all visitor listing links", async ({
    page,
  }) => {
    expect((await page.goto(`/cases/${removedSlug}/`))?.status()).toBe(404);
    for (const path of [
      "/",
      "/injuries/ankle-sprain/",
      "/leagues/nba/",
      "/leagues/nba/page/2/",
      "/leagues/nba/page/3/",
      "/cases/lamelo-ball-ankle-sprain-2023/",
      "/updates/2026-q3/",
    ]) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(
        page.locator(`a[href="/cases/${removedSlug}/"]`),
      ).toHaveCount(0);
      await expect(page.locator(`[data-case-id="${removedId}"]`)).toHaveCount(
        0,
      );
      expect(await page.content()).not.toContain(removedId);
    }
  });

  test("removes search index entries without exposing the backup", async ({
    request,
  }) => {
    const manifestResponse = await request.get("/case-index/manifest.json");
    expect(manifestResponse.status()).toBe(200);
    const manifest = await manifestResponse.json();
    expect(manifest.totalEntries).toBe(25);
    for (const injury of manifest.injuries) {
      for (let index = 1; index <= injury.shardCount; index++) {
        const response = await request.get(
          `/case-index/${injury.injuryCode}/${index}.json`,
        );
        expect(response.status()).toBe(200);
        expect(await response.text()).not.toContain(removedId);
      }
    }
    for (const path of [
      "/backups/2026-09-06-embed-audit/original-cases.tar.gz",
      "/src/content/cases/anthony-edwards-ankle-sprain-2023.json",
    ]) {
      expect((await request.get(path)).status()).toBe(404);
    }
  });
});
