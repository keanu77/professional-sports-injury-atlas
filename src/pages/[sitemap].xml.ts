/** Public-only dynamic endpoint: review builds emit no sitemap file at all. */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import governance from "../data/site-governance.v1.json";
import { resolveBuildMode } from "../lib/governance/build-mode";
import {
  buildPublicRouteInventory,
  publicSitemapXml,
} from "../lib/routes/public-routes";

export function getStaticPaths(): Array<{ params: { sitemap: string } }> {
  return resolveBuildMode(process.env.ATLAS_BUILD_MODE) === "public"
    ? [{ params: { sitemap: "sitemap" } }]
    : [];
}

export const GET: APIRoute = async () => {
  if (resolveBuildMode(process.env.ATLAS_BUILD_MODE) !== "public") {
    return new Response(null, { status: 404 });
  }
  const [cases, updates] = await Promise.all([
    getCollection("cases"),
    getCollection("updates"),
  ]);
  const routes = buildPublicRouteInventory(
    cases.map((entry) => entry.data),
    updates.map((entry) => entry.data),
  );
  return new Response(publicSitemapXml(routes, governance.publicSiteUrl), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
