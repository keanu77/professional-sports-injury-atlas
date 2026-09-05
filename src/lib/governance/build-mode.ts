/**
 * Build-mode resolution and indexing policy. `ATLAS_BUILD_MODE` accepts only
 * `review` or `public`; an absent value means `review`; any other value
 * throws. Review output is never described as access-controlled until hosting
 * verification exists.
 */

import { isValidUtcTimestamp, SHA256_RE } from "../contracts/canonical";

export type BuildMode = "review" | "public";

export class BuildModeError extends Error {}

/** Absent means review; only the two literal modes are accepted. */
export function resolveBuildMode(
  rawValue: string | undefined = process.env.ATLAS_BUILD_MODE,
): BuildMode {
  if (rawValue === undefined) return "review";
  if (rawValue === "review" || rawValue === "public") return rawValue;
  throw new BuildModeError(
    `ATLAS_BUILD_MODE must be "review" or "public"; got ${JSON.stringify(rawValue)}`,
  );
}

/** Exact robots meta content required on every review-mode HTML page. */
export const NOINDEX_ROBOTS_META =
  "noindex,nofollow,noarchive,nosnippet,noimageindex";

/** Exact review X-Robots-Tag header value declared by the ops header policy. */
export const REVIEW_X_ROBOTS_TAG =
  "noindex, nofollow, noarchive, nosnippet, noimageindex";

export const DISALLOW_ALL_ROBOTS_TXT = "User-agent: *\nDisallow: /\n";
export const ALLOW_ALL_ROBOTS_TXT = "User-agent: *\nAllow: /\n";

/** Review pages always carry the noindex meta; public pages carry none. */
export function robotsMetaContent(mode: BuildMode): string | null {
  return mode === "review" ? NOINDEX_ROBOTS_META : null;
}

interface IndexingGovernanceView {
  siteStatus: string;
  allowIndexing: boolean;
  publicSiteUrl?: string | null;
  indexingAuthorization: {
    status: string;
    authorizedBy?: string | null;
    authorizedAt?: string | null;
    authorizedSiteDigest?: string | null;
    decisionPath?: string | null;
    decisionDigest?: string | null;
  };
}

/** Completeness only; the release gate verifies durable bytes and current site binding. */
function hasCompleteIndexingAuthorization(
  authorization: IndexingGovernanceView["indexingAuthorization"],
): boolean {
  const {
    authorizedBy,
    authorizedAt,
    authorizedSiteDigest,
    decisionPath,
    decisionDigest,
  } = authorization;
  return (
    authorization.status === "authorized" &&
    typeof authorizedBy === "string" &&
    authorizedBy.length > 0 &&
    authorizedBy === authorizedBy.trim() &&
    typeof authorizedAt === "string" &&
    isValidUtcTimestamp(authorizedAt) &&
    typeof authorizedSiteDigest === "string" &&
    SHA256_RE.test(authorizedSiteDigest) &&
    typeof decisionDigest === "string" &&
    SHA256_RE.test(decisionDigest) &&
    typeof decisionPath === "string" &&
    /^[A-Za-z0-9._/-]+\.json$/.test(decisionPath) &&
    decisionPath
      .split("/")
      .every((segment) => segment !== "" && segment !== "." && segment !== "..")
  );
}

/** Public builds require an explicit, canonical HTTPS origin, never a preview host. */
export function requirePublicSiteUrl(value: string | null | undefined): URL {
  let url: URL;
  try {
    if (typeof value !== "string") throw new Error("missing URL");
    url = new URL(value);
  } catch {
    throw new BuildModeError(
      "public mode requires a valid HTTPS publicSiteUrl",
    );
  }
  if (
    url.protocol !== "https:" ||
    url.username !== "" ||
    url.password !== "" ||
    url.pathname !== "/" ||
    url.search !== "" ||
    url.hash !== "" ||
    (value !== url.origin && value !== `${url.origin}/`) ||
    url.hostname === "localhost" ||
    url.hostname.endsWith(".localhost") ||
    url.hostname.endsWith(".local") ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]"
  ) {
    throw new BuildModeError(
      "publicSiteUrl must be an exact HTTPS public origin",
    );
  }
  return url;
}

/** Review has no canonical; public output must match its configured site exactly. */
export function canonicalUrlForMode(
  mode: BuildMode,
  publicSiteUrl: string | null | undefined,
  configuredSite: URL | undefined,
  pathname: string,
): string | null {
  if (mode === "review") return null;
  const site = requirePublicSiteUrl(publicSiteUrl);
  if (configuredSite?.href !== site.href) {
    throw new BuildModeError("configured site does not match publicSiteUrl");
  }
  if (!pathname.startsWith("/") || pathname.startsWith("//")) {
    throw new BuildModeError("canonical route must be an absolute site path");
  }
  const canonical = new URL(pathname, site);
  if (canonical.origin !== site.origin || canonical.search || canonical.hash) {
    throw new BuildModeError("canonical route must stay on publicSiteUrl");
  }
  return canonical.href;
}

/**
 * robots.txt body. Review mode always disallows everything. Public mode
 * allows crawling only when the governance record is explicitly
 * public-approved with allowIndexing and complete indexing authorization
 * evidence; anything else fails closed to Disallow. Durable decision bytes
 * and the current site digest are verified by the public release gate.
 */
export function robotsTxtBody(
  mode: BuildMode,
  governance: IndexingGovernanceView | null,
): string {
  if (mode === "review") return DISALLOW_ALL_ROBOTS_TXT;
  if (
    governance !== null &&
    governance.siteStatus === "public-approved" &&
    governance.allowIndexing === true &&
    hasCompleteIndexingAuthorization(governance.indexingAuthorization)
  ) {
    try {
      const site = requirePublicSiteUrl(governance.publicSiteUrl);
      return `${ALLOW_ALL_ROBOTS_TXT}Sitemap: ${new URL("/sitemap.xml", site).href}\n`;
    } catch {
      return DISALLOW_ALL_ROBOTS_TXT;
    }
  }
  return DISALLOW_ALL_ROBOTS_TXT;
}
