// Pages remain static; the two same-origin playback statistics endpoints
// are handled separately by Cloudflare Pages Functions after public launch.
import { defineConfig } from "astro/config";
import { buildEnglishAtlas } from "./scripts/i18n/build.mjs";
import publicDomain from "./src/data/public-domain.v1.json" with { type: "json" };
import { writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { containPicomatch } from "./scripts/security/picomatch-containment.mjs";
import { renderPublicSitemap } from "./src/lib/governance/sitemap.ts";
containPicomatch(fileURLToPath(new URL(".", import.meta.url)));

const publicSitemap = {
  name: "atlas-public-sitemap",
  hooks: {
    "astro:config:setup": ({ injectRoute }) => {
      if (
        process.env.ATLAS_BUILD_MODE === "public" &&
        process.env.ATLAS_PUBLIC_LAUNCH === "decision-21"
      ) {
        injectRoute({
          pattern: "/sitemap.xml",
          entrypoint: new URL(
            "./src/routes/public-sitemap.ts",
            import.meta.url,
          ),
          prerender: true,
        });
      }
    },
    "astro:build:done": async ({ dir }) => {
      if (
        process.env.ATLAS_BUILD_MODE !== "public" ||
        process.env.ATLAS_PUBLIC_LAUNCH !== "decision-21"
      )
        return;
      const paths = buildEnglishAtlas(fileURLToPath(dir), publicDomain.origin);
      const sitemap = renderPublicSitemap(paths, publicDomain.origin);
      await writeFile(new URL("sitemap.xml", dir), sitemap, "utf8");
      const commit = execFileSync("git", ["rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim();
      await writeFile(
        new URL("version.json", dir),
        `${JSON.stringify({ schemaVersion: 1, commit })}\n`,
        "utf8",
      );
    },
  },
};

export default defineConfig({
  integrations: [publicSitemap],
  output: "static",
  outDir:
    process.env.ATLAS_PUBLIC_PREVIEW === "1"
      ? "./artifacts/public-preview/"
      : "./dist/",
  trailingSlash: "always",
  build: {
    // The complete editorial stylesheet is small; inlining it removes the
    // render-blocking round trip while local fonts continue to use swap.
    inlineStylesheets: "always",
  },
  vite: {
    build: {
      // Keep executable JavaScript as same-origin assets so the public CSP does
      // not need script-src 'unsafe-inline'. Other small assets retain Vite's
      // normal inlining decision.
      assetsInlineLimit: (filePath) =>
        /\.(?:[cm]?js|tsx?)$/i.test(filePath) ? false : undefined,
    },
  },
});
