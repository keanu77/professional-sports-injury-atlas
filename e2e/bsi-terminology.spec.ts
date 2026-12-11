import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./helpers/a11y";

test.beforeEach(() =>
  test.skip(
    process.env.ATLAS_E2E_MODE !== "public-preview",
    "Public catalog preview",
  ),
);

const TERM = "骨壓力性損傷（BSI）";
const OLDER_TERMS = /疲勞性骨折|壓力性骨折|疲勞性裂傷|疲勞性病變|骨疲勞/u;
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
const visible = "[data-discovery-slug]:visible";
const slugsOf = (nodes: Element[]) =>
  nodes.map((node) => node.getAttribute("data-discovery-slug"));

for (const [slug, sourceWording] of REPORTED) {
  test(`${slug} uses the bone stress injury term beside the source's wording`, async ({
    page,
  }) => {
    const response = await page.goto(`/videos/${slug}/`);
    expect(response?.status()).toBe(200);
    const main = page.locator("main");
    await expect(main).toContainText(TERM);
    await expect(main).toContainText(sourceWording);
    await expect(main).not.toContainText(OLDER_TERMS);
    const reading = page.locator("[data-main-site-resources]");
    await expect(reading.getByRole("link")).toHaveCount(1);
    await expect(reading.getByRole("link")).toHaveAttribute("href", bsiArticle);
    await expectNoAxeViolations(page);
  });
}

test("the first rib care note uses the same term", async ({ page }) => {
  await page.goto("/videos/aaron-judge-2026-rib/");
  await expect(page.locator("[data-rib-injury-care]")).toContainText(
    `第一肋骨${TERM}`,
  );
});

test("pages that only mention the term do not present it as the diagnosis", async ({
  page,
}) => {
  for (const slug of [
    "jake-wightman-2023-foot",
    "rafael-nadal-2022-abdominal",
  ]) {
    await page.goto(`/videos/${slug}/`);
    await expect(page.locator("main")).not.toContainText(OLDER_TERMS);
    await expect(
      page.locator(`[data-main-site-resources] a[href="${bsiArticle}"]`),
    ).toHaveCount(0);
  }
});

test("searching the older name still reaches the same events", async ({
  page,
}) => {
  const reported = REPORTED.map(([slug]) => slug).sort();
  await page.goto("/?q=疲勞性骨折");
  await expect(page.locator("[data-discovery-slug]")).toHaveCount(238);
  await expect(page.locator(visible)).toHaveCount(reported.length);
  expect((await page.locator(visible).evaluateAll(slugsOf)).sort()).toEqual(
    reported,
  );
  // The page echoes the typed query; the listed cards themselves use the house term.
  await expect(
    page.locator(visible).filter({ hasText: OLDER_TERMS }),
  ).toHaveCount(0);
  await expect(page.locator(visible).filter({ hasText: TERM })).toHaveCount(
    reported.length,
  );
  for (const query of ["BSI", "骨壓力性損傷", "stress fracture"]) {
    await page.getByRole("searchbox").fill(query);
    await expect(page.locator(visible)).toHaveCount(reported.length);
    expect(
      (await page.locator(visible).evaluateAll(slugsOf)).sort(),
      query,
    ).toEqual(reported);
  }
});
