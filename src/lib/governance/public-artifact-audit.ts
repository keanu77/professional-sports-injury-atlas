/** Static public-only delivery checks. No approvals are created by this audit. */
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { issue, type ValidationIssue } from "../contracts/canonical";
import { publicSitemapXml, type PublicRoute } from "../routes/public-routes";
import { parseYouTubeVideoId } from "../video/youtube";
import { requirePublicSiteUrl } from "./build-mode";
import type { BuiltPage } from "./release-gate";

type Element = DefaultTreeAdapterTypes.Element;
type Node = DefaultTreeAdapterTypes.Node;
function elements(node: Node): Element[] {
  if (!("childNodes" in node)) return [];
  return node.childNodes.flatMap((child) =>
    "tagName" in child ? [child, ...elements(child)] : [],
  );
}
const attr = (el: Element, name: string): string | undefined =>
  el.attrs.find((a) => a.name === name)?.value;
const has = (el: Element, name: string): boolean =>
  attr(el, name) !== undefined;
const text = (node: Node): string =>
  "value" in node
    ? node.value
    : "childNodes" in node
      ? node.childNodes.map(text).join("")
      : "";

export interface PublicCaseArtifactExpectation {
  id: string;
  slug: string;
  videoMode: "youtube-embed" | "youtube-external" | "nba-citation";
  videoUrl: string;
}
export interface PublicArtifactAuditInput {
  pages: readonly BuiltPage[];
  files: readonly string[];
  routes: readonly PublicRoute[];
  siteUrl: string;
  sitemap: string;
  robots: string;
  expectedRobots: string;
  cases: readonly PublicCaseArtifactExpectation[];
  textAssets: readonly { path: string; text: string }[];
}

const PRIVATE_TEXT =
  /pending-owner-signoff|新增後續消息：待醫師簽核|fictional-treatment-|atlas-reviewer|private-dist-manifest|served-review-receipt|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|["'](?:password|api[_-]?key|access[_-]?token|secret)["']\s*:\s*["'][^"']+/i;

export function auditPublicArtifact(
  input: PublicArtifactAuditInput,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const fail = (code: string, path: string, message: string) =>
    issues.push(issue(`public-artifact-${code}`, path, message));
  let site: URL;
  try {
    site = requirePublicSiteUrl(input.siteUrl);
  } catch {
    return [
      issue(
        "public-artifact-origin",
        "publicSiteUrl",
        "An explicit canonical public HTTPS origin is required",
      ),
    ];
  }
  const files = new Set(input.files);
  const routesByFile = new Map(
    input.routes.map((route) => [route.artifactPath, route]),
  );
  const routePaths = new Set(input.routes.map((route) => route.path));
  const textAssets = new Map(
    input.textAssets.map((asset) => [asset.path, asset.text]),
  );
  if (
    files.size !== input.files.length ||
    routesByFile.size !== input.routes.length ||
    routePaths.size !== input.routes.length
  ) {
    fail("duplicate", "dist", "File and route identities must be unique");
  }
  for (const file of input.files) {
    if (
      !routesByFile.has(file) &&
      file !== "_headers" &&
      !/\.(?:js|css|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf)$/.test(file)
    )
      fail(
        "extra-file",
        file,
        "Only inventoried documents and supported static assets may be uploaded",
      );
    if (/\.(?:js|css|svg)$/.test(file)) {
      const body = textAssets.get(file);
      if (body === undefined)
        fail(
          "unread-asset",
          file,
          "Every textual asset needs a bounded leak inspection",
        );
      else if (PRIVATE_TEXT.test(body))
        fail(
          "private-copy",
          file,
          "Review-only material or credential material leaked into a text asset",
        );
    }
    if (
      /(^|\/)(?:review|fixtures?|\.git|\.claude|\.codex|\.env[^/]*|credentials?|private[^/]*|served[^/]*receipt[^/]*)(\/|$)|(?:^|\/)(?:_worker\.js|_routes\.json|wrangler[^/]*|_redirects)$|\.(?:pem|key|map)$/i.test(
        file,
      )
    ) {
      fail(
        "private-file",
        file,
        "Private/configuration/debug artifacts cannot be delivered publicly",
      );
    }
    if (/\.(?:html|json|xml)$/.test(file) && !routesByFile.has(file))
      fail(
        "extra-route",
        file,
        "Generated document is absent from the public route inventory",
      );
  }
  for (const route of input.routes) {
    if (!files.has(route.artifactPath))
      fail("missing-route", route.path, "Expected route artifact is missing");
  }
  if (input.sitemap !== publicSitemapXml(input.routes, input.siteUrl))
    fail(
      "sitemap",
      "sitemap.xml",
      "Sitemap must exactly equal the indexable public route inventory",
    );
  if (input.robots !== input.expectedRobots)
    fail(
      "robots",
      "robots.txt",
      "Robots policy must exactly match current governance",
    );
  const pagesByPath = new Map(input.pages.map((page) => [page.path, page]));
  if (pagesByPath.size !== input.pages.length)
    fail("duplicate-html", "dist", "HTML pages must be unique");
  for (const route of input.routes.filter(
    (r) => r.contentType === "text/html",
  )) {
    if (!pagesByPath.has(route.artifactPath))
      fail(
        "missing-html",
        route.path,
        "HTML route must have inspected page bytes",
      );
  }
  const domByPath = new Map<string, Element[]>();
  for (const page of input.pages) {
    const nodes = elements(parse(page.html));
    domByPath.set(page.path, nodes);
    const route = routesByFile.get(page.path);
    if (!route) {
      fail("extra-html", page.path, "HTML is not an authorized public route");
      continue;
    }
    const canonical = nodes.filter(
      (n) =>
        n.tagName === "link" &&
        attr(n, "rel")?.split(/\s+/).includes("canonical"),
    );
    if (
      canonical.length !== 1 ||
      attr(canonical[0]!, "href") !== new URL(route.path, site).href
    )
      fail(
        "canonical",
        page.path,
        "Exactly one canonical URL must bind this public route and origin",
      );
    const titles = nodes.filter((n) => n.tagName === "title");
    const descriptions = nodes.filter(
      (n) =>
        n.tagName === "meta" &&
        attr(n, "name")?.toLowerCase() === "description",
    );
    if (
      titles.length !== 1 ||
      !text(titles[0]!).trim() ||
      descriptions.length !== 1 ||
      !attr(descriptions[0]!, "content")?.trim()
    )
      fail(
        "metadata",
        page.path,
        "Every page needs a nonempty title and description",
      );
    if (
      PRIVATE_TEXT.test(page.html) ||
      /data-(?:review-|follow-up-|course-link-pending)/i.test(page.html)
    )
      fail(
        "private-copy",
        page.path,
        "Review-only content or credentials leaked into public HTML",
      );
    for (const node of nodes) {
      if (
        node.tagName === "meta" &&
        attr(node, "http-equiv")?.trim().toLowerCase() === "refresh"
      )
        fail(
          "navigation",
          page.path,
          "Automatic HTML refresh navigation is forbidden",
        );
      if (
        node.attrs.some((a) =>
          /^(?:data-review-|data-follow-up-|data-course-link-pending)/.test(
            a.name,
          ),
        ) ||
        attr(node, "name") === "atlas-artifact-identity-v1"
      )
        fail(
          "review-marker",
          page.path,
          "Review/pending markers cannot be published",
        );
      if (
        node.tagName === "meta" &&
        /^(?:robots|googlebot)$/i.test(attr(node, "name") ?? "") &&
        /(?:noindex|none|nofollow)/i.test(attr(node, "content") ?? "")
      )
        fail(
          "indexing",
          page.path,
          "Public metadata contradicts the indexing contract",
        );
      if (
        node.tagName === "iframe" ||
        has(node, "autoplay") ||
        (node.tagName === "link" &&
          /(?:preconnect|dns-prefetch)/i.test(attr(node, "rel") ?? ""))
      )
        fail(
          "preload",
          page.path,
          "Video must not connect or autoplay before explicit activation",
        );
      if (node.tagName === "script" && !has(node, "src"))
        fail(
          "inline-script",
          page.path,
          "Strict CSP requires external scripts",
        );
      if (
        node.tagName === "link" &&
        /(?:^|\s)(?:preload|modulepreload|stylesheet|icon|manifest)(?:\s|$)/i.test(
          attr(node, "rel") ?? "",
        )
      ) {
        const href = attr(node, "href") ?? "";
        if (
          !href.startsWith("/") ||
          href.startsWith("//") ||
          !files.has(href.slice(1))
        )
          fail(
            "preload",
            page.path,
            "Resource hints and styles must reference existing same-origin assets",
          );
      }
      if (node.tagName === "script" && has(node, "src")) {
        const source = attr(node, "src")!;
        if (
          !source.startsWith("/") ||
          source.startsWith("//") ||
          !files.has(source.slice(1))
        )
          fail(
            "script",
            page.path,
            "Initial scripts must be existing local assets only",
          );
      }
      if (node.tagName === "img" || node.tagName === "source") {
        const sources = [
          attr(node, "src"),
          ...(attr(node, "srcset")
            ?.split(",")
            .map((value) => value.trim().split(/\s+/)[0]) ?? []),
        ].filter((value): value is string => !!value);
        for (const source of sources) {
          if (
            !source.startsWith("/") ||
            source.startsWith("//") ||
            !files.has(source.slice(1))
          )
            fail(
              "image",
              page.path,
              "All image candidates must be existing local assets",
            );
        }
      }
      if (node.tagName === "a") {
        const href = attr(node, "href") ?? "";
        try {
          const target = new URL(href, new URL(route.path, site));
          if (
            target.origin === site.origin &&
            !routePaths.has(target.pathname) &&
            !files.has(target.pathname.slice(1))
          )
            fail(
              "link",
              page.path,
              "Internal navigation must resolve to a public route or asset",
            );
          if (!["https:", "http:", "mailto:", "tel:"].includes(target.protocol))
            fail("link", page.path, "Executable link URLs are forbidden");
        } catch {
          fail("link", page.path, "Malformed navigation URL");
        }
      }
    }
  }
  const counts = {
    "youtube-embed": 0,
    "youtube-external": 0,
    "nba-citation": 0,
  };
  if (
    input.cases.length !== 26 ||
    new Set(input.cases.map((c) => c.id)).size !== 26 ||
    new Set(input.cases.map((c) => c.slug)).size !== 26
  )
    fail(
      "case-count",
      "cases",
      "The exact launch must contain 26 unique case identities",
    );
  for (const record of input.cases) {
    counts[record.videoMode]++;
    const path = `cases/${record.slug}/index.html`;
    const nodes = domByPath.get(path) ?? [];
    if (nodes.filter((n) => attr(n, "data-case-id") === record.id).length !== 1)
      fail(
        "case-identity",
        path,
        "Case route must identify the exact expected case",
      );
    const videos = nodes.filter((n) =>
      attr(n, "class")?.split(/\s+/).includes("case-video"),
    );
    if (videos.length !== 1) {
      fail(
        "video-count",
        path,
        "Each case needs exactly one governed video surface",
      );
      continue;
    }
    const video = videos[0]!;
    const children = elements(video);
    const covers = children.filter((n) => has(n, "data-case-cover"));
    if (
      covers.length !== 1 ||
      !elements(covers[0]!).some((n) => n.tagName === "img" && !!attr(n, "src"))
    )
      fail(
        "case-image",
        path,
        "Video surface requires one local case-cover image facade",
      );
    const sourceLinks = children.filter(
      (n) => n.tagName === "a" && has(n, "data-video-source-link"),
    );
    if (record.videoMode === "youtube-embed") {
      if (
        !has(video, "data-video-embed") ||
        attr(video, "data-video-id") !== parseYouTubeVideoId(record.videoUrl) ||
        children.filter((n) => has(n, "data-video-load")).length !== 1 ||
        !sourceLinks.some((n) => attr(n, "href") === record.videoUrl)
      )
        fail(
          "video-mode",
          path,
          "Expected exact case-bound click-to-load YouTube video and source fallback",
        );
    } else if (
      has(video, "data-video-embed") ||
      children.some((n) => has(n, "data-video-load"))
    )
      fail(
        "video-mode",
        path,
        "External/citation cases cannot expose an embed loader",
      );
    if (
      record.videoMode === "youtube-external" &&
      (!has(video, "data-video-external") ||
        !sourceLinks.some((n) => attr(n, "href") === record.videoUrl))
    )
      fail("video-mode", path, "Expected exact original YouTube external link");
    if (record.videoMode === "nba-citation") {
      const citation = children.find(
        (n) => attr(n, "data-citation-context") === "video",
      );
      const citationNodes = citation ? elements(citation) : [];
      if (
        !citation ||
        citationNodes.some((n) => n.tagName === "a") ||
        ![
          "data-citation-title",
          "data-citation-publisher",
          "data-citation-date",
          "data-citation-url",
        ].every((name) =>
          citationNodes.some((n) => has(n, name) && text(n).trim()),
        ) ||
        !text(citation).includes(record.videoUrl)
      )
        fail(
          "nba-citation",
          path,
          "NBA video must retain non-clickable title/provider/date/URL context",
        );
    }
  }
  if (
    counts["youtube-embed"] !== 5 ||
    counts["youtube-external"] !== 3 ||
    counts["nba-citation"] !== 18
  )
    fail(
      "video-counts",
      "cases",
      "Launch requires exactly five embeds, three YouTube links and eighteen NBA citations",
    );
  return issues;
}
