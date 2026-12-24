import { compareCodePoints } from "../contracts/canonical";

function isIndexableHtmlPath(pathname: string): boolean {
  const sourcePath = pathname.replace(/^\/en(?=\/)/u, "");
  return (
    (pathname === "/" || pathname.endsWith("/")) &&
    sourcePath !== "/404/" &&
    !/^\/(?:review|review-candidates)\//u.test(sourcePath)
  );
}

function normalizeBuiltPathname(pathname: string): string {
  const trimmed = pathname.replace(/^\/+|\/+$/gu, "");
  if (trimmed === "") return "/";
  return /\.[a-z0-9]+$/iu.test(trimmed) ? `/${trimmed}` : `/${trimmed}/`;
}

export function publicSitemapPathnames(
  builtPathnames: readonly string[],
): string[] {
  return [...new Set(builtPathnames.map(normalizeBuiltPathname))]
    .filter(isIndexableHtmlPath)
    .sort(compareCodePoints);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function renderPublicSitemap(
  builtPathnames: readonly string[],
  origin: string,
): string {
  const paths = publicSitemapPathnames(builtPathnames);
  const emittedPaths = new Set(paths);
  const entries = paths.map((pathname) => {
    const source = pathname.replace(/^\/en(?=\/)/u, "");
    const english = "/en" + source;
    const location = `<loc>${escapeXml(new URL(pathname, origin).href)}</loc>`;
    if (!emittedPaths.has(source) || !emittedPaths.has(english))
      return `  <url>${location}</url>`;
    const alternates = [
      ["zh-Hant", source],
      ["en", english],
      ["x-default", source],
    ].map(
      ([lang, path]) =>
        `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(new URL(path!, origin).href)}"/>`,
    );
    return `  <url>${location}${alternates.join("")}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
}
