import { expect, test } from "@playwright/test";
import shoulder from "../src/data/videos/shoulder-fifteen.v1.json" with { type: "json" };
import { expectNoAxeViolations } from "./helpers/a11y";

test.beforeEach(() =>
  test.skip(
    process.env.ATLAS_E2E_MODE !== "public-preview",
    "Public catalog preview",
  ),
);

const visible = "[data-discovery-slug]:visible";
const slugsOf = (nodes: Element[]) =>
  nodes.map((node) => node.getAttribute("data-discovery-slug"));

test("labrum and rotator cuff searches reach the new shoulder events", async ({
  page,
}) => {
  await page.goto("/?q=關節唇");
  await expect(page.locator("[data-discovery-slug]")).toHaveCount(218);
  const labrum = await page.locator(visible).evaluateAll(slugsOf);
  expect(labrum).toEqual(
    expect.arrayContaining([
      "fernando-tatis-jr-2021-left-shoulder",
      "jung-hoo-lee-2024-left-shoulder",
      "shohei-ohtani-world-series-2024",
      "chloe-kim-2026-shoulder",
    ]),
  );
  await page.getByRole("searchbox").fill("旋轉肌");
  await expect(page.locator(visible).first()).toBeVisible();
  const cuff = await page.locator(visible).evaluateAll(slugsOf);
  expect(cuff).toEqual(
    expect.arrayContaining([
      "kobe-bryant-2015-rotator-cuff",
      "felix-bautista-2025-right-shoulder",
      "manny-pacquiao-2015-shoulder",
    ]),
  );
  expect(cuff).not.toContain("jude-bellingham-2025-left-shoulder");
  await page.getByRole("searchbox").fill("李政厚");
  await expect(page.locator(visible)).toHaveCount(1);
});

test("the shoulder category lists all fifteen added events", async ({
  page,
}) => {
  await page.goto("/body-parts/shoulder/");
  const listed = await page
    .locator("[data-discovery-slug]")
    .evaluateAll(slugsOf);
  expect(listed).toEqual(
    expect.arrayContaining(shoulder.clips.map((clip) => clip.slug)),
  );
});

for (const clip of shoulder.clips) {
  test(`${clip.slug} binds the player, cover and cited sources without autoplay`, async ({
    page,
  }) => {
    const response = await page.goto(`/videos/${clip.slug}/`);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: clip.name, exact: true }),
    ).toBeVisible();
    await expect(page.locator("[data-video-embed]")).toHaveAttribute(
      "data-video-id",
      clip.videoId,
    );
    await expect(
      page.locator(`[data-video-thumbnail="${clip.videoId}"]`).first(),
    ).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator(".return-days")).toHaveCount(0);
    await expect(page.locator("[data-recovery-timeline]")).toBeVisible();
    for (const reference of await page
      .locator('a[href^="#event-source-"]')
      .all()) {
      await expect(
        page.locator((await reference.getAttribute("href"))!),
      ).toHaveCount(1);
    }
    await expectNoAxeViolations(page);
  });
}
