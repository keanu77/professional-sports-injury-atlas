import { describe, expect, it } from "vitest";
import config, { playwrightWebServerCommand } from "../../playwright.config";

describe("Playwright build-mode server selection", () => {
  it("builds the review artifact by default", () => {
    expect(playwrightWebServerCommand(undefined)).toContain(
      "npm run build:review",
    );
  });

  it("builds a genuinely public artifact when ATLAS_BUILD_MODE is public", () => {
    const command = playwrightWebServerCommand("public");
    expect(command).toContain("ATLAS_BUILD_MODE=public astro build");
    expect(command).not.toContain("npm run build:review");
  });

  it("never reuses a server that may contain an artifact from another mode", () => {
    expect(config.webServer).toMatchObject({ reuseExistingServer: false });
  });
});
