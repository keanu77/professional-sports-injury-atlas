import { expect, test } from "@playwright/test";
import { PUBLIC_SECURITY_HEADERS } from "../src/lib/security/public-header-contract";

// Astro preview does not serve Pages _headers. Apply the exact deployment
// contract to local HTML responses to exercise browser enforcement, not a CDN.
test("strict CSP preserves click-to-load video and rejects other origins", async ({
  page,
}) => {
  const providerRequests: string[] = [];
  const unexpectedRequests: string[] = [];
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "unexpected.example") {
      unexpectedRequests.push(url.href);
      return route.abort();
    }
    if (url.hostname !== "127.0.0.1") {
      providerRequests.push(url.href);
      if (url.href === "https://www.youtube.com/iframe_api") {
        return route.fulfill({
          contentType: "application/javascript",
          body: `
          window.YT = { Player: function(element, options) {
            this.destroy = function() {};
            setTimeout(() => options.events.onReady({ target: this }), 0);
          }};
          window.onYouTubeIframeAPIReady();
        `,
        });
      }
      if (
        url.hostname === "www.youtube-nocookie.com" &&
        url.pathname.startsWith("/embed/")
      ) {
        return route.fulfill({
          contentType: "text/html",
          body: "<!doctype html><title>Local provider stub</title>",
        });
      }
      return route.abort();
    }
    if (request.resourceType() === "document") {
      const response = await route.fetch();
      return route.fulfill({
        response,
        headers: { ...response.headers(), ...PUBLIC_SECURITY_HEADERS },
      });
    }
    return route.continue();
  });

  await page.goto("/cases/kevin-durant-achilles-rupture-2019/");
  await expect(page.locator("script:not([src])")).toHaveCount(0);
  expect(providerRequests).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "深色模式" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(providerRequests).toEqual([]);

  const player = page.locator("[data-video-embed]").first();
  await player.locator("[data-video-load]").click();
  await expect(player).toHaveAttribute("data-video-state", "ready");
  const iframe = player.locator("iframe");
  await expect(iframe).toHaveCount(1);
  await expect(iframe).toHaveAttribute(
    "src",
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/YcSOLHMsJYw\?/,
  );
  await expect(iframe).toHaveAttribute(
    "referrerpolicy",
    "strict-origin-when-cross-origin",
  );
  expect(
    new URL((await iframe.getAttribute("src"))!).searchParams.get("autoplay"),
  ).not.toBe("1");
  expect(
    providerRequests.filter(
      (url) => url === "https://www.youtube.com/iframe_api",
    ),
  ).toHaveLength(1);
  expect(
    providerRequests.every(
      (url) =>
        url === "https://www.youtube.com/iframe_api" ||
        url.startsWith("https://www.youtube-nocookie.com/embed/"),
    ),
  ).toBe(true);

  // DevTools evaluation intentionally inserts hostile resources; their network
  // loads must be blocked by the document's real CSP, not our route interceptor.
  const violations = await page.evaluate(async () => {
    return new Promise<string[]>((resolve) => {
      const found: string[] = [];
      document.addEventListener("securitypolicyviolation", (event) => {
        if (event.blockedURI.startsWith("https://unexpected.example")) {
          found.push(event.effectiveDirective);
          if (found.length === 2) resolve(found);
        }
      });
      const script = document.createElement("script");
      script.src = "https://unexpected.example/test.js";
      const frame = document.createElement("iframe");
      frame.src = "https://unexpected.example/embed";
      document.body.append(script, frame);
      setTimeout(() => resolve(found), 3000);
    });
  });
  expect(violations.sort()).toEqual(["frame-src", "script-src-elem"]);
  expect(unexpectedRequests).toEqual([]);
});
