import { expect, test } from "@playwright/test";

test.skip(
  process.env.ATLAS_PUBLIC_LAUNCH !== "decision-21",
  "The English mirror is part of the public launch artifact.",
);

test("English catalog searches, paginates and carries its filters across languages", async ({
  page,
}) => {
  await page.goto("/en/#videos-heading");
  const status = page.locator("[data-discovery-page-status]");
  await expect(status).toContainText("Showing 24 of ");
  await page.locator("[data-discovery-more]").click();
  await expect(status).toContainText("Showing 48 of ");
  await page.locator("[data-video-search-input]").fill("Curry");
  await expect(page.locator("[data-discovery-status]")).toContainText(
    "matching",
  );
  const switchLink = page.locator("a[data-language-switch]").last();
  await expect(switchLink).toHaveAttribute("href", "/?q=Curry#videos-heading");
  await switchLink.click();
  await expect(page.locator("html")).toHaveAttribute("lang", /^zh/);
  await expect(page.locator("[data-video-search-input]")).toHaveValue("Curry");
  await expect(page.locator("[data-discovery-status]")).toContainText("影片");
});

test("English catalog return restores the selected category and search", async ({
  page,
}) => {
  await page.goto("/en/sports/baseball/?q=Acuna");
  await page
    .locator(
      '[data-video-discovery] h3 a[href="/en/videos/ronald-acuna-miami-2021/"]',
    )
    .click();
  const back = page.locator("[data-catalog-return]");
  await expect(back).toHaveText("← Back to the previous video list");
  await expect(back).toHaveAttribute(
    "href",
    "/en/sports/baseball/?q=Acuna#videos-heading",
  );
  await back.click();
  await expect(page.locator("[data-video-search-input]")).toHaveValue("Acuna");
});

test("English reader preferences and player errors use the selected language", async ({
  page,
}) => {
  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.abort(),
  );
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.abort(),
  );
  await page.goto("/en/cases/kevin-durant-achilles-rupture-2019/");
  await page.locator("[data-font-step=up]").first().click();
  await expect(page.locator("[data-font-scale-status]")).toContainText(
    "Text size: 112.5%",
  );
  const button = page.locator("[data-video-load]").first();
  await button.click();
  await expect(button).toHaveAccessibleName("Reload the YouTube player", {
    timeout: 15000,
  });
  await expect(page.locator("[data-video-status]").first()).toContainText(
    "could not play",
  );
});

test("English contribution errors and drafts stay in English", async ({
  page,
}) => {
  await page.goto("/en/contribute/");
  await page.locator("input[name=type][value=correction]").check();
  await expect(page.locator("#contribution-url-error")).toHaveText(
    "Enter the URL of the page to correct.",
  );
  await page.locator("#contribution-note").fill("Test");
  await expect(page.locator("#contribution-note-error")).toContainText(
    "five characters",
  );
  await expect(page.locator("[data-contribution-draft-status]")).toContainText(
    "30 minutes",
  );
  await page.reload();
  await expect(page.locator("#contribution-note")).toHaveValue("Test");
  await expect(page.locator("[data-contribution-draft-status]")).toContainText(
    "restored",
  );
});
