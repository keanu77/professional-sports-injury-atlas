import { videosByBodyPart } from "../../src/lib/videos/body-parts";
import { videosBySport } from "../../src/lib/videos/sports";
import { videosBySituation } from "../../src/lib/videos/discovery";
import { contentTypeGroups } from "../../src/lib/videos/content-types";
import { publicVideoIds } from "../../src/lib/videos/public-video-ids";
import {
  allObservationClips,
  curation,
  expansion,
} from "../../src/lib/videos/expansion";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { parse } from "parse5";
import { publicDomain } from "../../src/lib/patient/public-domain";
import { launchApprovalSchema } from "../../src/lib/patient/public-launch";
import { canonicalJson, sha256Hex } from "../../src/lib/contracts/canonical";
import { loadContentCollections } from "../check-content";
import { inputTreeDigest } from "./input-tree";
import { loadReleaseAuthorization } from "./release-authorization";
import {
  isExecutableScript,
  PUBLIC_HEADERS,
} from "../../src/lib/ui/public-security-policy";

assert.notEqual(
  process.env.ATLAS_PUBLIC_PREVIEW,
  "1",
  "Preview artifacts cannot be released",
);
assert.ok(
  !existsSync("dist/PREVIEW_ONLY.json"),
  "Cannot deploy a copied preview artifact",
);
const approval = launchApprovalSchema.parse(
  JSON.parse(readFileSync("src/data/public-launch.v1.json", "utf8")),
);
const authorization = loadReleaseAuthorization();
assert.equal(
  authorization?.inputTreeDigest ?? approval.inputTreeDigest,
  inputTreeDigest(),
  "Inputs changed during build",
);
const selected = loadContentCollections()
  .cases.map((entry) => entry.record)
  .filter((record) =>
    [...approval.cases, ...expansion.cases].some(
      (item) => item.id === record.id,
    ),
  );
assert.equal(selected.length, approval.cases.length + expansion.cases.length);
assert.deepEqual(
  [...publicVideoIds].sort(),
  [
    ...selected.map((record) =>
      new URL(record.video.canonicalUrl).searchParams.get("v"),
    ),
    ...allObservationClips
      .filter((clip) => clip.provider !== "mlb")
      .map((clip) => clip.videoId),
  ].sort(),
  "Statistics allowlist must match the actual public video collection",
);
const situations = videosBySituation(selected, allObservationClips).map(
  (item) => ({
    code: item.code,
    label: item.label,
    count: item.count,
    paths: [
      ...item.cases.map((c) => `/cases/${c.slug}/`),
      ...item.clips.map((c) => `/videos/${c.slug}/`),
    ],
  }),
);
assert.deepEqual(
  readdirSync("dist/situations").sort(),
  situations.map((s) => s.code).sort(),
);
assert.equal(
  situations.reduce((sum, item) => sum + item.count, 0),
  selected.length + allObservationClips.length,
);
assert.deepEqual(
  readdirSync("dist/videos").sort(),
  allObservationClips.map((c) => c.slug).sort(),
  "Observation route set mismatch",
);
const bodyParts = videosByBodyPart(selected, allObservationClips).map(
  (part) => ({
    code: part.code,
    label: part.label,
    count: part.count,
    paths: [
      ...part.cases.map((c) => `/cases/${c.slug}/`),
      ...part.clips.map((c) => `/videos/${c.slug}/`),
    ],
  }),
);
assert.deepEqual(
  readdirSync("dist/body-parts").sort(),
  bodyParts.map((p) => p.code).sort(),
);
assert.deepEqual(
  bodyParts.flatMap((p) => p.paths).sort(),
  [
    ...selected.map((c) => `/cases/${c.slug}/`),
    ...allObservationClips.map((c) => `/videos/${c.slug}/`),
  ].sort(),
  "Each video must appear in exactly one body part",
);
const sports = videosBySport(selected, allObservationClips).map((sport) => ({
  code: sport.code,
  label: sport.label,
  count: sport.count,
  paths: [
    ...sport.cases.map((c) => `/cases/${c.slug}/`),
    ...sport.clips.map((c) => `/videos/${c.slug}/`),
  ],
}));
const contentTypes = contentTypeGroups(selected, allObservationClips).map(
  (type) => ({
    code: type.id,
    label: type.label,
    count: type.count,
    paths: [
      ...type.cases.map((record) => `/cases/${record.slug}/`),
      ...type.clips.map((clip) => `/videos/${clip.slug}/`),
    ],
  }),
);
assert.deepEqual(
  readdirSync("dist/video-types").sort(),
  contentTypes.map((type) => type.code).sort(),
  "Video content-type route set mismatch",
);
for (const type of contentTypes) {
  const html = readFileSync(`dist/video-types/${type.code}/index.html`, "utf8");
  const nodes: any[] = [parse(html)];
  let grid: any;
  while (nodes.length) {
    const node = nodes.pop();
    if (
      node.attrs?.some(
        (attr: { name: string; value: string }) =>
          attr.name === "data-video-type-videos" && attr.value === type.code,
      )
    )
      grid = node;
    nodes.push(...(node.childNodes ?? []));
  }
  assert.ok(grid, `Missing content-type grid: ${type.code}`);
  const cards = grid.childNodes.filter((node: any) => node.tagName === "li");
  assert.equal(
    cards.length,
    type.count,
    `Content-type count mismatch: ${type.code}`,
  );
  const paths = cards.map((card: any) => {
    const descendants = [card];
    const targets = new Set<string>();
    while (descendants.length) {
      const node = descendants.pop();
      const href = node.attrs?.find(
        (attr: { name: string }) => attr.name === "href",
      )?.value;
      if (
        node.tagName === "a" &&
        /^\/(cases|videos)\/[^/]+\/$/.test(href ?? "")
      )
        targets.add(href);
      descendants.push(...(node.childNodes ?? []));
    }
    assert.equal(targets.size, 1, `Ambiguous video card: ${type.code}`);
    return [...targets][0];
  });
  assert.equal(
    new Set(paths).size,
    paths.length,
    `Duplicate content-type cards: ${type.code}`,
  );
  assert.deepEqual(
    paths.sort(),
    [...type.paths].sort(),
    `Wrong content-type membership: ${type.code}`,
  );
}
assert.deepEqual(
  readdirSync("dist/sports").sort(),
  sports.map((sport) => sport.code).sort(),
  "Sport route set mismatch",
);
assert.deepEqual(
  sports.flatMap((sport) => sport.paths).sort(),
  [
    ...selected.map((c) => `/cases/${c.slug}/`),
    ...allObservationClips.map((c) => `/videos/${c.slug}/`),
  ].sort(),
  "Each video must appear in exactly one sport",
);
for (const slug of curation.removedSlugs)
  assert.ok(
    !existsSync(`dist/videos/${slug}`),
    `Removed video route exists: ${slug}`,
  );
assert.ok(!existsSync("dist/review"), "Private review routes leaked");
assert.ok(!existsSync("dist/updates"), "Unapproved historical update leaked");
const list = (path: string): string[] =>
  readdirSync(path).flatMap((name) => {
    const full = join(path, name);
    return statSync(full).isDirectory() ? list(full) : [full];
  });
const removedVideoIds = expansion.clips
  .filter((clip) => curation.removedSlugs.some((slug) => slug === clip.slug))
  .map((clip) => clip.videoId);
for (const path of list("dist"))
  assert.ok(
    !removedVideoIds.some((id) => path.includes(id)),
    `Removed video asset exists: ${path}`,
  );
const htmlFiles = list("dist").filter((path) => path.endsWith(".html"));
const cases = htmlFiles.filter((path) => path.startsWith("dist/cases/"));
assert.deepEqual(
  cases.sort(),
  selected.map((record) => `dist/cases/${record.slug}/index.html`).sort(),
  "Public case route set mismatch",
);
let links = 0;
for (const path of htmlFiles) {
  const html = readFileSync(path, "utf8");
  assert.ok(
    !/atlas-artifact-identity-v1|data-review-digest|data-workflow-status|data-review-banner|127\.0\.0\.1|localhost/.test(
      html,
    ),
    `Private metadata in ${path}`,
  );
  assert.ok(
    !/<iframe\b/i.test(html),
    `Third-party content loaded before consent: ${path}`,
  );
  assert.ok(
    !/name="robots"[^>]+noindex/.test(html),
    `Review robots in ${path}`,
  );
  const nodes: any[] = [parse(html)];
  while (nodes.length) {
    const node = nodes.pop();
    nodes.push(...(node.childNodes ?? []));
    const attrs = Object.fromEntries(
      (node.attrs ?? []).map((a: { name: string; value: string }) => [
        a.name,
        a.value,
      ]),
    );
    if (node.tagName === "link" && attrs.rel === "canonical")
      assert.ok(attrs.href.startsWith(publicDomain.origin + "/"));
    if (["img", "script", "source"].includes(node.tagName))
      assert.ok(
        !/^https?:/.test(attrs.src ?? ""),
        `External preactivation asset: ${path}`,
      );
    if (node.tagName === "script" && isExecutableScript(attrs))
      assert.ok(
        typeof attrs.src === "string" && attrs.src.startsWith("/"),
        `Executable inline script in ${path}`,
      );
    if (attrs.href?.startsWith("/")) {
      assert.ok(!attrs.href.startsWith("//"));
      const local = decodeURIComponent(attrs.href.split(/[?#]/)[0]);
      const target = join("dist", local);
      assert.ok(
        existsSync(target) &&
          (!statSync(target).isDirectory() ||
            existsSync(join(target, "index.html"))),
        `Broken internal link ${attrs.href} in ${path}`,
      );
      links++;
    }
  }
}
for (const record of selected) {
  const html = readFileSync(`dist/cases/${record.slug}/index.html`, "utf8");
  assert.ok(
    html.includes("data-video-load") &&
      html.includes("受傷當下") &&
      html.includes("回場"),
    `Missing patient experience: ${record.id}`,
  );
}
for (const item of [
  ...selected.map((r) => ({ ...r, prefix: "cases" })),
  ...allObservationClips.map((c) => ({ ...c, prefix: "videos" })),
]) {
  const html = readFileSync(
    `dist/${item.prefix}/${item.slug}/index.html`,
    "utf8",
  );
  assert.ok(
    html.includes(`data-event-follow-up="${item.slug}"`) &&
      html.includes(`data-event-mechanism="${item.slug}"`) &&
      html.includes("data-recovery-timeline") &&
      html.includes("查看機轉、傷勢與回場來源"),
    `Missing sourced event report: ${item.slug}`,
  );
  if ("provider" in item && item.provider === "mlb") {
    const normalizedHtml = html.replace(/\s+/g, " ");
    assert.ok(
      html.includes('data-video-external=""') &&
        html.includes('data-video-provider="mlb"') &&
        html.includes(`href="${item.videoUrl}"`) &&
        normalizedHtml.includes("前往 MLB 官網觀看") &&
        !html.includes("data-video-embed") &&
        !html.includes("data-video-load") &&
        !html.includes("streamable.com"),
      `MLB page must link directly to MLB.com without an in-site embed: ${item.slug}`,
    );
  }
}
assert.equal(
  readFileSync("dist/robots.txt", "utf8"),
  `User-agent: *\nAllow: /\nSitemap: ${publicDomain.origin}/sitemap.xml\n`,
);
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const sitemapLocations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => match[1],
);
const expectedSitemapLocations = htmlFiles
  .filter((path) => !path.endsWith("/404.html"))
  .map(
    (path) =>
      new URL(
        path.slice("dist".length).replace(/index\.html$/, ""),
        publicDomain.origin,
      ).href,
  )
  .sort();
assert.deepEqual(
  [...sitemapLocations].sort(),
  expectedSitemapLocations,
  "Sitemap must include every indexable page in both languages",
);
const sourcePages = htmlFiles.filter((path) => !path.startsWith("dist/en/"));
assert.deepEqual(
  htmlFiles.filter((path) => path.startsWith("dist/en/")).sort(),
  sourcePages.map((path) => path.replace("dist/", "dist/en/")).sort(),
  "Every public page must have exactly one English counterpart",
);
assert.ok(
  sitemapLocations.every(
    (url) =>
      url?.startsWith(`${publicDomain.origin}/`) &&
      !url.includes("/404/") &&
      !url.includes("/review/") &&
      !url.endsWith(".json"),
  ),
  "Sitemap contains a non-indexable URL",
);
// Native YouTube API loads only after the visitor activates the local facade.
writeFileSync("dist/_headers", PUBLIC_HEADERS);
// Removed Pages assets can remain in CDN cache. Redirect before asset lookup.
writeFileSync(
  "dist/_redirects",
  [
    ...curation.removedSlugs.flatMap((slug) =>
      ["", "/", "/index.html"].map(
        (suffix) => `/videos/${slug}${suffix} /removed-video/ 302`,
      ),
    ),
    // Retire the exact cover URLs found in the preceding public artifact.
    "/_astro/qwuEydc9qXQ.3iGMs2YR.jpg /removed-video/ 302",
    "/_astro/tEHP_6GA6ZA.CTFwOaes.jpg /removed-video/ 302",
  ].join("\n") + "\n",
);
const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.deepEqual(
  JSON.parse(readFileSync("dist/version.json", "utf8")),
  { schemaVersion: 1, commit },
  "Public version marker must identify the exact build commit",
);
const partialPlayback = process.env.ATLAS_PLAYBACK_EXCEPTION
  ? (await import("./current-playback")).loadCurrentPlaybackRegistry(
      process.cwd(),
      {
        inventory: (
          await import("../lib/public-video-inventory")
        ).loadPublicVideoInventory(),
        now: new Date(),
      },
    )
  : null;
const receipt = {
  ...(partialPlayback
    ? {
        playback: {
          verified: partialPlayback.proofsByPath.size,
          deferred: partialPlayback.deferredPaths,
        },
      }
    : {}),
  schemaVersion: 1,
  decision: "decision-21",
  mode: "public",
  origin: publicDomain.origin,
  commit,
  approvalDigest: sha256Hex(canonicalJson(approval)),
  releaseAuthorization: authorization
    ? {
        id: authorization.id,
        digest: sha256Hex(canonicalJson(authorization)),
        dependencyAuditPassed: false,
        currentPlaybackAccepted: false,
        clinicalApprovalChanges: false,
      }
    : null,
  generatedAt: new Date().toISOString(),
  cases: selected.map(({ id, slug }) => ({ id, slug })),
  clips: allObservationClips.map(({ slug, videoUrl, startSeconds }) => ({
    slug,
    videoUrl,
    startSeconds,
  })),
  bodyParts,
  sports,
  situations,
  contentTypes,
  htmlPages: htmlFiles.length,
  internalLinks: links,
  files: list("dist")
    .sort()
    .map((path) => ({
      path: path.slice(5),
      digest: sha256Hex(readFileSync(path)),
    })),
};
mkdirSync("artifacts", { recursive: true });
writeFileSync(
  "artifacts/public-launch-receipt.v1.json",
  JSON.stringify(receipt, null, 2) + "\n",
);
console.log(
  `Public artifact verified: ${receipt.htmlPages} pages, ${selected.length} cases, ${links} local links; no review routes or preactivation embeds.`,
);
