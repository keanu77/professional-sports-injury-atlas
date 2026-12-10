import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import translations from "../../../data/i18n/en.json";
import overrides from "../../../data/i18n/en-overrides.json";
import { resolveBuildMode } from "../../../lib/governance/build-mode";
import {
  detailShareCatalog,
  HOME_SHARE_IMAGE,
} from "../../../lib/social/catalog";
import { renderDetailShareImage } from "../../../lib/social/render";

const dictionary: Record<string, string> = {
  ...translations,
  ...overrides,
  教學案例: "Teaching case",
};
function english(text: string): string {
  if (!/\p{Script=Han}/u.test(text)) return text;
  const value = dictionary[text];
  if (value) return value;
  if (text.includes(" · ")) return text.split(" · ").map(english).join(" · ");
  throw new Error("Missing English share image text: " + text);
}

export const prerender = true;
export async function getStaticPaths() {
  const mode = resolveBuildMode(process.env.ATLAS_BUILD_MODE);
  const cards = detailShareCatalog(
    mode,
    (await getCollection("cases")).map((entry) => entry.data),
  );
  if (!cards.length) return [];
  const details = cards.map((card) => ({
    params: { image: card.kind + "/" + card.slug },
    props: {
      title: english(card.title),
      subtitle: english(card.subtitle),
      category: english(card.category),
      label: english(card.label),
    },
  }));
  details.push({
    params: {
      image: HOME_SHARE_IMAGE.path
        .split("/")
        .at(-1)!
        .replace(/\.png$/, ""),
    },
    props: {
      title: "Sports Injury Video Atlas",
      subtitle:
        "Injury footage, immediate care and athletes’ return to competition",
      category: "Sports medicine",
      label: "Video collection",
    },
  });
  return details;
}

export const GET: APIRoute = async ({ props }) => {
  const bytes = await renderDetailShareImage(
    props as Parameters<typeof renderDetailShareImage>[0],
    process.cwd(),
    "en",
  );
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
};
