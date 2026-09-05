import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const record = JSON.parse(
  readFileSync(
    new URL(
      "../src/content/cases/kevin-durant-achilles-rupture-2019.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

test.describe("video-first case reading", () => {
  test.skip(
    process.env.ATLAS_BUILD_MODE === "public",
    "Actual public case routes await recorded rights decisions",
  );

  test("shows the player in the first screen and expands the complete explanation", async ({
    page,
  }, testInfo) => {
    await page.goto(`/cases/${record.slug}/`);
    const player = page.locator("[data-video-stage]");
    await expect(player).toBeVisible();
    const bounds = await player.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.y).toBeLessThan(page.viewportSize()!.height * 0.75);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const notes = page.locator(".notes-disclosure");
    await expect(notes).not.toHaveAttribute("open");
    await notes.locator("summary").click();
    await expect(page.locator("[data-professional-notes]")).toBeVisible();
    for (const field of [
      "mechanismAnalysis",
      "clinicalLimitations",
      "differentialContext",
      "treatmentAndRtpMeaning",
    ]) {
      await expect(notes).toContainText(record.professional[field]);
    }
    await notes.locator("summary").click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath("video-first.png"),
      fullPage: false,
    });
  });

  test("shows the existing reported update with its matching sources", async ({
    page,
  }) => {
    await page.goto(`/cases/${record.slug}/`);
    const update = page.locator("[data-reported-update]");
    await expect(update).toContainText(record.general.confirmedUpdate);
    await update.locator("summary").click();
    const sources = record.sources.filter((source: { supports: string[] }) =>
      source.supports.includes("general.confirmedUpdate"),
    );
    await expect(update.locator("[data-source-citation]")).toHaveCount(
      sources.length,
    );
    for (const source of sources) {
      await expect(
        update.locator(`[data-citation-source-id="${source.id}"]`),
      ).toContainText(source.title);
    }
    await expect(update.locator("[data-follow-up-item]")).toHaveCount(0);
  });
});
