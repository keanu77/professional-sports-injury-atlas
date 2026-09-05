/** One deterministic inventory of generated public routes, without review data. */
import type { InjuryCase } from "../contracts/case";
import type { QuarterlyUpdate } from "../contracts/update";
import { compareCodePoints } from "../contracts/canonical";
import { buildCaseIndexShards } from "../cases/pagination";
import { requirePublicSiteUrl } from "../governance/build-mode";
import {
  caseRouteParams,
  injuryPageParams,
  injuryRouteParams,
  leaguePageParams,
  leagueRouteParams,
  updateRouteParams,
} from "./static-paths";

export interface PublicRoute {
  path: string;
  artifactPath: string;
  contentType:
    "text/html" | "application/json" | "application/xml" | "text/plain";
  status: 200 | 404;
  indexable: boolean;
}

export function buildPublicRouteInventory(
  cases: InjuryCase[],
  updates: QuarterlyUpdate[],
): PublicRoute[] {
  const htmlPaths = [
    "/",
    "/about/",
    "/source-policy/",
    "/privacy/",
    "/rights/",
    "/credits-notices/",
    ...injuryRouteParams().map(({ injury }) => `/injuries/${injury}/`),
    ...injuryPageParams("public", cases).map(
      ({ injury, page }) => `/injuries/${injury}/page/${page}/`,
    ),
    ...caseRouteParams("public", cases).map(({ slug }) => `/cases/${slug}/`),
    ...leagueRouteParams("public", cases).map(
      ({ league }) => `/leagues/${league}/`,
    ),
    ...leaguePageParams("public", cases).map(
      ({ league, page }) => `/leagues/${league}/page/${page}/`,
    ),
    ...updateRouteParams("public", updates).map(
      ({ quarter }) => `/updates/${quarter}/`,
    ),
  ];
  const routes: PublicRoute[] = htmlPaths.map((path) => ({
    path,
    artifactPath: `${path.slice(1)}index.html`,
    contentType: "text/html",
    status: 200,
    indexable: true,
  }));
  const endpoints: Array<[string, PublicRoute["contentType"]]> = [
    ["/case-index/manifest.json", "application/json"],
    ["/sitemap.xml", "application/xml"],
    ["/robots.txt", "text/plain"],
  ];
  for (const [injury, shards] of buildCaseIndexShards("public", cases)) {
    shards.forEach((_, index) =>
      endpoints.push([
        `/case-index/${injury}/${index + 1}.json`,
        "application/json",
      ]),
    );
  }
  for (const [path, contentType] of endpoints) {
    routes.push({
      path,
      artifactPath: path.slice(1),
      contentType,
      status: 200,
      indexable: false,
    });
  }
  routes.push({
    path: "/404.html",
    artifactPath: "404.html",
    contentType: "text/html",
    status: 404,
    indexable: false,
  });
  const paths = new Set<string>();
  for (const route of routes) {
    if (paths.has(route.path))
      throw new Error(`duplicate public route: ${route.path}`);
    paths.add(route.path);
  }
  return routes.sort((a, b) => compareCodePoints(a.path, b.path));
}

/** Sitemap lists only indexable HTML; transport and error endpoints stay in the inventory. */
export function publicSitemapXml(
  routes: readonly PublicRoute[],
  publicSiteUrl: string | null,
): string {
  const site = requirePublicSiteUrl(publicSiteUrl);
  const escapeXml = (value: string): string =>
    value.replace(
      /[<>&"']/g,
      (char) =>
        ({
          "<": "&lt;",
          ">": "&gt;",
          "&": "&amp;",
          '"': "&quot;",
          "'": "&apos;",
        })[char]!,
    );
  const locations = routes
    .filter(
      (route) =>
        route.indexable &&
        route.status === 200 &&
        route.contentType === "text/html",
    )
    .map((route) => {
      const url = new URL(route.path, site);
      if (
        !route.path.startsWith("/") ||
        url.origin !== site.origin ||
        url.search ||
        url.hash
      ) {
        throw new Error(`invalid public sitemap route: ${route.path}`);
      }
      return url.href;
    })
    .sort(compareCodePoints);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join("\n")}\n</urlset>\n`;
}
