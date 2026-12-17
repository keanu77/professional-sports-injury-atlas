import { expect, test } from "@playwright/test";
import elbow from "../src/data/videos/elbow-twenty.v1.json" with { type: "json" };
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

test("ligament and Tommy John searches reach the new elbow events", async ({
  page,
}) => {
  await page.goto("/?q=尺側副韌帶");
  await expect(page.locator("[data-discovery-slug]")).toHaveCount(238);
  const ligament = await page.locator(visible).evaluateAll(slugsOf);
  expect(ligament).toEqual(
    expect.arrayContaining([
      "shohei-ohtani-2023-right-elbow",
      "masahiro-tanaka-2014-right-elbow",
      "brock-purdy-2023-right-elbow",
      "paul-george-2021-right-elbow",
    ]),
  );
  expect(ligament).not.toContain("zack-kelly-2023-ulnar-nerve");
  await page.getByRole("searchbox").fill("Tommy John");
  await expect(page.locator(visible).first()).toBeVisible();
  const reconstruction = await page.locator(visible).evaluateAll(slugsOf);
  expect(reconstruction).toEqual(
    expect.arrayContaining([
      "stephen-strasburg-2010-right-elbow",
      "bryce-harper-2022-right-elbow",
      "hyun-jin-ryu-2022-left-elbow",
    ]),
  );
  await page.getByRole("searchbox").fill("柳賢振");
  await expect(page.locator(visible)).toHaveCount(1);
});

test("the elbow and arm categories list all twenty added events", async ({
  page,
}) => {
  await page.goto("/body-parts/elbow/");
  const elbowListed = await page
    .locator("[data-discovery-slug]")
    .evaluateAll(slugsOf);
  expect(elbowListed).toEqual(
    expect.arrayContaining(
      elbow.clips
        .filter((clip) => clip.bodyPart === "肘部")
        .map((clip) => clip.slug),
    ),
  );
  await page.goto("/body-parts/arm/");
  await expect(
    page.locator('[data-discovery-slug="ray-lewis-2012-right-triceps"]'),
  ).toHaveCount(1);
});

test("the earlier cricket elbow event uses the bone stress injury term", async ({
  page,
}) => {
  await page.goto("/videos/jofra-archer-2020-elbow-stress-fracture/");
  await expect(page.locator("main")).toContainText("骨壓力性損傷（BSI）");
  await expect(page.locator("main")).not.toContainText("疲勞性骨折");
});

for (const clip of elbow.clips) {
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
