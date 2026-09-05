// Static-only output. No SSR adapter, sitemap integration, analytics,
// or remote image domain may be added while public release is closed.
import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";
import {
  requirePublicSiteUrl,
  resolveBuildMode,
} from "./src/lib/governance/build-mode.ts";

const governance = JSON.parse(
  readFileSync(
    new URL("./src/data/site-governance.v1.json", import.meta.url),
    "utf8",
  ),
);
const site =
  resolveBuildMode(process.env.ATLAS_BUILD_MODE) === "public"
    ? requirePublicSiteUrl(governance.publicSiteUrl).href
    : undefined;

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  // Astro also uses this limit for processed module scripts. Keep them local
  // external assets so the strict script-src needs neither inline nor eval.
  vite: { build: { assetsInlineLimit: 0 } },
  build: {
    // The complete editorial stylesheet is small; inlining it removes the
    // render-blocking round trip while local fonts continue to use swap.
    inlineStylesheets: "always",
  },
});
