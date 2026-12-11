import { defineConfig, devices } from "@playwright/test";

const publicPreview = process.env.ATLAS_E2E_MODE === "public-preview";
if (publicPreview) process.env.ATLAS_PUBLIC_LAUNCH = "decision-21";
const port = Number(process.env.ATLAS_E2E_PORT ?? "4321");
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("ATLAS_E2E_PORT must be an integer between 1024 and 65535");
}
const origin = `http://127.0.0.1:${port}`;

// The review artifact is built before preview so browser tests always run
// against the exact static output, never a dev server.
export default defineConfig({
  testDir: "e2e",
  // On pull requests Playwright would run `git fetch --depth=1` for the base
  // commit to describe the change. That turns the checkout shallow, and the
  // build's provenance checks then read the base commit as the one that
  // introduced every file. Nothing here uses that report metadata.
  captureGitInfo: { commit: false, diff: false },
  reporter: process.env.CI
    ? [["list"], ["json", { outputFile: "test-results/e2e-results.json" }]]
    : "list",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  webServer: {
    command: publicPreview
      ? `npm run build:public-preview && ATLAS_PUBLIC_PREVIEW=1 npm run preview -- --ignore-lock --host 127.0.0.1 --port ${port}`
      : `npm run build:review && npm run preview -- --ignore-lock --host 127.0.0.1 --port ${port}`,
    url: `${origin}/`,
    reuseExistingServer: false,
    timeout: 300000,
  },
  use: {
    baseURL: origin,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
});
