import { defineConfig, devices } from "@playwright/test";

const publicPreview = process.env.ATLAS_E2E_MODE === "public-preview";
if (publicPreview) process.env.ATLAS_PUBLIC_LAUNCH = "decision-21";
const port = Number(process.env.ATLAS_E2E_PORT ?? "4321");
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("ATLAS_E2E_PORT must be an integer between 1024 and 65535");
}
const origin = `http://127.0.0.1:${port}`;
// Temporary diagnostic: Playwright drops the last lines a failing server prints.
// When a log path is given, keep the build output in that file and replay it before exiting.
const serverLog = process.env.ATLAS_E2E_SERVER_LOG;
const logged = (build: string): string =>
  serverLog
    ? `{ { nproc; free -m; ulimit -a; } > "${serverLog}" 2>&1; ${build} >> "${serverLog}" 2>&1 || { code=$?; echo "build exit status $code" >> "${serverLog}"; tail -n 60 "${serverLog}"; sleep 5; exit 1; }; }`
    : build;

// The review artifact is built before preview so browser tests always run
// against the exact static output, never a dev server.
export default defineConfig({
  testDir: "e2e",
  reporter: process.env.CI
    ? [["list"], ["json", { outputFile: "test-results/e2e-results.json" }]]
    : "list",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  webServer: {
    command: publicPreview
      ? `${logged("npm run build:public-preview")} && ATLAS_PUBLIC_PREVIEW=1 npm run preview -- --ignore-lock --host 127.0.0.1 --port ${port}`
      : `${logged("npm run build:review")} && npm run preview -- --ignore-lock --host 127.0.0.1 --port ${port}`,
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
