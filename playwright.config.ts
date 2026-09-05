import { defineConfig, devices } from "@playwright/test";

export function playwrightWebServerCommand(
  buildMode: string | undefined,
): string {
  const buildCommand =
    buildMode === "public"
      ? "ATLAS_BUILD_MODE=public astro build"
      : "npm run build:review";
  return `${buildCommand} && npm run preview -- --host 127.0.0.1 --port 4321`;
}

// The selected artifact is built before preview so browser tests always run
// against the exact static output, never a dev server or another mode's build.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  webServer: {
    command: playwrightWebServerCommand(process.env.ATLAS_BUILD_MODE),
    url: "http://127.0.0.1:4321/",
    reuseExistingServer: false,
    timeout: 300000,
  },
  use: {
    baseURL: "http://127.0.0.1:4321",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
});
