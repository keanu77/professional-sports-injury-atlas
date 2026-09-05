/**
 * Atlas navigation spec against the 25 visitor-visible case review build. Covers
 * the exact 7/11/7 home counts after the source-bound removal, injury routes with reviewed overviews and
 * cases, the NBA route and absence of MLB/football routes, the
 * exact pending course-link label without a guessed URL, and the review-only
 * markers on lab/fixture routes.
 */

import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./helpers/a11y";

const INJURY_CODES = ["acl", "ankle-sprain", "achilles-rupture"];
const REVIEW_COUNTS: Record<string, number> = {
  acl: 7,
  "ankle-sprain": 11,
  "achilles-rupture": 7,
};

test.describe("atlas navigation", () => {
  test("policy pages are reachable and unknown URLs offer a useful 404", async ({
    page,
  }) => {
    for (const [path, heading] of [
      ["/privacy/", "隱私說明"],
      ["/rights/", "內容與素材使用說明"],
    ]) {
      await page.goto("/");
      await page.locator(`footer a[href="${path}"]`).click();
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeVisible();
      await expectNoAxeViolations(page);
    }
    const response = await page.goto("/this-case-does-not-exist/");
    expect(response?.status()).toBe(404);
    const identity = await page
      .locator('meta[name="atlas-artifact-identity-v1"]')
      .getAttribute("content");
    expect(
      JSON.parse(Buffer.from(identity!, "base64url").toString("utf8")).pageIds,
    ).toEqual(["/404.html"]);
    await expect(
      page.getByRole("heading", { name: "這個頁面不在場上" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "回首頁看影片" }).click();
    await expect(page).toHaveURL("/");
  });

  test("home shows the exact visitor-visible case distribution", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-injury-card]")).toHaveCount(3);
    for (const code of INJURY_CODES) {
      await expect(page.locator(`[data-injury-card="${code}"]`)).toBeVisible();
      await expect(
        page.locator(
          `[data-injury-card="${code}"] [data-reviewed-case-count="${REVIEW_COUNTS[code]}"]`,
        ),
      ).toContainText(`${REVIEW_COUNTS[code]} reviewed cases`);
    }
    await expect(page.locator("[data-total-reviewed-count]")).toContainText(
      "25",
    );
    await expect(page.locator("[data-total-reviewed-count]")).toContainText(
      "reviewed cases",
    );
    await expectNoAxeViolations(page);
  });

  test("the three injury routes expose their real overviews and exact cases", async ({
    page,
  }) => {
    for (const code of INJURY_CODES) {
      const response = await page.goto(`/injuries/${code}/`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("[data-injury-scope]")).toContainText(
        `${REVIEW_COUNTS[code]} reviewed cases`,
      );
      await expect(
        page.getByRole("heading", { level: 2, name: "傷種教學總覽" }),
      ).toBeVisible();
      await expect(
        page.locator("[data-static-listing] .case-list li"),
      ).toHaveCount(REVIEW_COUNTS[code]!);
    }
    await expectNoAxeViolations(page);
  });

  test("generates NBA but no MLB, football, or unknown injury route", async ({
    page,
  }) => {
    const nba = await page.goto("/leagues/nba/");
    expect(nba?.status()).toBe(200);
    for (const path of [
      "/leagues/mlb/",
      "/sports/football/",
      "/injuries/hamstring-strain/",
    ]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
    }
  });

  test("course cards show the exact pending label and never guess a URL", async ({
    page,
  }) => {
    await page.goto("/injuries/acl/");
    const courseCard = page.locator("[data-course-key]").first();
    await expect(courseCard).toBeVisible();
    await expect(courseCard.locator("[data-course-link-pending]")).toHaveText(
      "課程連結待核准",
    );
    // A pending card contains no outbound course anchor at all.
    await expect(courseCard.locator("a")).toHaveCount(0);
  });

  test("review lab and fixture routes are marked as review-only", async ({
    page,
  }) => {
    await page.goto("/review/component-lab/");
    await expect(
      page.getByRole("heading", { level: 1, name: /審查專用/ }),
    ).toBeVisible();

    await page.goto("/review/fixtures/case-detail/");
    await expect(page.locator("[data-review-only-marker]")).toBeVisible();
    await expect(page.locator("[data-review-only-marker]")).toContainText(
      "Review-only fixture",
    );
  });
});
