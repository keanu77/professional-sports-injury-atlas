/** Canonical public deployment bytes. Authority remains in the release gate. */
import { z } from "astro/zod";
import {
  canonicalJson,
  compareCodePoints,
  parseStrictJson,
  sha256Hex,
} from "../contracts/canonical";
import type { PublicRoute } from "../routes/public-routes";
import {
  PUBLIC_IMMUTABLE_CACHE,
  PUBLIC_SECURITY_HEADERS,
  parsePublicHeaderRules,
} from "../security/public-header-contract";
import { requirePublicSiteUrl } from "./build-mode";

export const PUBLIC_ARTIFACT_MANIFEST_PATH =
  "release/public-artifact-manifest.v1.json";
// Pages' deployment limit is stricter than the private review server's 32 MiB.
// https://developers.cloudflare.com/pages/platform/limits/
export const PUBLIC_ARTIFACT_MAX_FILE_BYTES = 25 * 1024 * 1024;
export const PUBLIC_ARTIFACT_MAX_TOTAL_BYTES = 512 * 1024 * 1024;
export const PUBLIC_ARTIFACT_MAX_FILES = 10_000;
export const PUBLIC_RELEASE_MAX_JSON_BYTES = 32 * 1024 * 1024;
const digest = z.string().regex(/^[a-f0-9]{64}$/);

export function assertPublicArtifactPath(path: string): void {
  if (
    path.length > 512 ||
    !/^[A-Za-z0-9_/-][A-Za-z0-9_./-]*$/.test(path) ||
    path.startsWith("/") ||
    path
      .split("/")
      .some(
        (part) =>
          !part ||
          part.startsWith(".") ||
          [
            "review",
            "release",
            "artifacts",
            "src",
            "node_modules",
            "public-release-history",
          ].includes(part),
      ) ||
    /(?:manifest\.v1\.json|receipt.*\.json|\.map)$/.test(path)
  ) {
    throw new Error(`Unsafe or private artifact path: ${path}`);
  }
  if (
    path.split("/").some((part) => part.startsWith("_") && part !== "_astro") &&
    path !== "_headers"
  ) {
    throw new Error(`Private deployment configuration: ${path}`);
  }
}

export function assertExactPublicOrigin(value: string): void {
  const url = requirePublicSiteUrl(value);
  if (value !== url.origin)
    throw new Error(
      "Public origin must use its exact canonical form without a trailing slash",
    );
}

const assetTypes: Record<string, string> = {
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  ico: "image/x-icon",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
};

export function publicAssetContentType(path: string): string {
  const extension = path.split(".").at(-1)!;
  const type = Object.hasOwn(assetTypes, extension)
    ? assetTypes[extension]
    : undefined;
  if (!type) throw new Error(`Unsupported public asset: ${path}`);
  return type;
}

export function requiredPublicHeaders(path: string): Record<string, string> {
  return {
    ...PUBLIC_SECURITY_HEADERS,
    ...(path.startsWith("/_astro/")
      ? { "cache-control": PUBLIC_IMMUTABLE_CACHE }
      : {}),
  };
}

const entrySchema = z.strictObject({
  kind: z.enum(["route", "asset", "deployment-config"]),
  artifactPath: z.string().min(1).max(512),
  routePath: z.string().min(1).max(514).nullable(),
  expectedStatus: z.union([z.literal(200), z.literal(404)]).nullable(),
  indexable: z.boolean(),
  contentType: z.string().min(1).max(100),
  byteLength: z.number().int().min(0).max(PUBLIC_ARTIFACT_MAX_FILE_BYTES),
  sha256: digest,
  requiredHeaders: z.record(z.string(), z.string().max(2000)),
});
export type PublicArtifactEntry = z.infer<typeof entrySchema>;

export const PUBLIC_NOT_FOUND_PROBE_PATH = "/__atlas_public_missing_route__/";
/** Pages redirects .html URLs; its custom 404 bytes are checked via a guaranteed missing route.
 * https://developers.cloudflare.com/pages/configuration/serving-pages/
 */
export function publicArtifactRequestPath(
  entry: PublicArtifactEntry,
): string | null {
  return entry.artifactPath === "404.html"
    ? PUBLIC_NOT_FOUND_PROBE_PATH
    : entry.routePath;
}

export const publicArtifactManifestSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    buildMode: z.literal("public"),
    buildCommit: z.string().regex(/^[a-f0-9]{40}$/),
    launchPolicyDigest: digest,
    siteDigest: digest,
    publicSiteUrl: z.string().max(2048),
    fileCount: z.number().int().min(1).max(PUBLIC_ARTIFACT_MAX_FILES),
    totalByteLength: z
      .number()
      .int()
      .min(0)
      .max(PUBLIC_ARTIFACT_MAX_TOTAL_BYTES),
    entries: z.array(entrySchema).min(1).max(PUBLIC_ARTIFACT_MAX_FILES),
  })
  .superRefine((manifest, context) => {
    try {
      assertExactPublicOrigin(manifest.publicSiteUrl);
      if (
        manifest.fileCount !== manifest.entries.length ||
        manifest.totalByteLength !==
          manifest.entries.reduce((sum, e) => sum + e.byteLength, 0)
      )
        throw new Error("Manifest totals mismatch");
      let prior = "";
      const routes = new Set<string>();
      for (const entry of manifest.entries) {
        assertPublicArtifactPath(entry.artifactPath);
        if (compareCodePoints(prior, entry.artifactPath) >= 0)
          throw new Error(
            "Artifact paths must be unique and canonically sorted",
          );
        prior = entry.artifactPath;
        if (entry.kind === "deployment-config") {
          if (
            entry.artifactPath !== "_headers" ||
            entry.routePath !== null ||
            entry.expectedStatus !== null ||
            entry.indexable ||
            entry.contentType !== "text/plain" ||
            Object.keys(entry.requiredHeaders).length
          )
            throw new Error(
              "Only _headers may be deployment-config; it is not served",
            );
          continue;
        }
        if (
          !entry.routePath ||
          entry.artifactPath === "_headers" ||
          routes.has(entry.routePath)
        )
          throw new Error("Missing, duplicate, or private route");
        if (entry.routePath === PUBLIC_NOT_FOUND_PROBE_PATH)
          throw new Error("The reserved 404 probe must remain unmapped");
        routes.add(entry.routePath);
        if (
          canonicalJson(entry.requiredHeaders) !==
          canonicalJson(requiredPublicHeaders(entry.routePath))
        )
          throw new Error("Required headers differ from the public contract");
        if (entry.kind === "asset") {
          if (
            entry.routePath !== `/${entry.artifactPath}` ||
            entry.expectedStatus !== 200 ||
            entry.indexable ||
            entry.contentType !== publicAssetContentType(entry.artifactPath)
          )
            throw new Error("Asset mapping mismatch");
        } else {
          const expectedPath =
            entry.artifactPath === "index.html"
              ? "/"
              : entry.artifactPath.endsWith("/index.html")
                ? `/${entry.artifactPath.slice(0, -10)}`
                : `/${entry.artifactPath}`;
          const expectedType = entry.artifactPath.endsWith(".html")
            ? "text/html"
            : /^case-index\/(?:manifest\.json|[a-z0-9-]+\/[1-9][0-9]*\.json)$/.test(
                  entry.artifactPath,
                )
              ? "application/json"
              : entry.artifactPath === "sitemap.xml"
                ? "application/xml"
                : entry.artifactPath === "robots.txt"
                  ? "text/plain"
                  : null;
          if (
            !expectedType ||
            entry.routePath !== expectedPath ||
            entry.contentType !== expectedType ||
            entry.expectedStatus !==
              (entry.artifactPath === "404.html" ? 404 : 200) ||
            entry.indexable !==
              (expectedType === "text/html" &&
                entry.artifactPath !== "404.html")
          )
            throw new Error("Route identity mismatch");
        }
      }
      if (!manifest.entries.some((e) => e.kind === "deployment-config"))
        throw new Error("Missing deployment _headers bytes");
      if (!routes.has("/") || !routes.has("/404.html"))
        throw new Error("Missing root or 404 route");
    } catch (error) {
      context.addIssue({
        code: "custom",
        message: error instanceof Error ? error.message : "Invalid manifest",
      });
    }
  });
export type PublicArtifactManifest = z.infer<
  typeof publicArtifactManifestSchema
>;
export interface PublicArtifactFile {
  artifactPath: string;
  bytes: Uint8Array;
}
export interface PublicArtifactManifestInput {
  buildCommit: string;
  launchPolicyDigest: string;
  siteDigest: string;
  publicSiteUrl: string;
  routes: readonly PublicRoute[];
  files: readonly PublicArtifactFile[];
}

export function createPublicArtifactManifest(
  input: PublicArtifactManifestInput,
): PublicArtifactManifest {
  if (
    input.files.length > PUBLIC_ARTIFACT_MAX_FILES ||
    input.routes.length > PUBLIC_ARTIFACT_MAX_FILES
  )
    throw new Error("Too many artifacts/routes");
  const routeMap = new Map(
    input.routes.map((route) => [route.artifactPath, route]),
  );
  if (routeMap.size !== input.routes.length)
    throw new Error("Duplicate artifact route mapping");
  const entries: PublicArtifactEntry[] = input.files
    .map((file): PublicArtifactEntry => {
      assertPublicArtifactPath(file.artifactPath);
      if (file.bytes.byteLength > PUBLIC_ARTIFACT_MAX_FILE_BYTES)
        throw new Error("Oversized artifact file");
      const base = {
        artifactPath: file.artifactPath,
        byteLength: file.bytes.byteLength,
        sha256: sha256Hex(file.bytes),
      };
      if (file.artifactPath === "_headers") {
        parsePublicHeaderRules(
          new TextDecoder("utf-8", { fatal: true }).decode(file.bytes),
        );
        return {
          ...base,
          kind: "deployment-config",
          routePath: null,
          expectedStatus: null,
          indexable: false,
          contentType: "text/plain",
          requiredHeaders: {},
        };
      }
      const route = routeMap.get(file.artifactPath);
      const routePath = route?.path ?? `/${file.artifactPath}`;
      return {
        ...base,
        kind: route ? "route" : "asset",
        routePath,
        expectedStatus: route?.status ?? 200,
        indexable: route?.indexable ?? false,
        contentType:
          route?.contentType ?? publicAssetContentType(file.artifactPath),
        requiredHeaders: requiredPublicHeaders(routePath),
      };
    })
    .sort((a, b) => compareCodePoints(a.artifactPath, b.artifactPath));
  if (
    input.routes.some(
      (route) =>
        !entries.some(
          (entry) =>
            entry.kind === "route" && entry.artifactPath === route.artifactPath,
        ),
    )
  )
    throw new Error("Missing required public route bytes");
  return publicArtifactManifestSchema.parse({
    schemaVersion: 1,
    buildMode: "public",
    buildCommit: input.buildCommit,
    launchPolicyDigest: input.launchPolicyDigest,
    siteDigest: input.siteDigest,
    publicSiteUrl: input.publicSiteUrl,
    fileCount: entries.length,
    totalByteLength: entries.reduce((sum, e) => sum + e.byteLength, 0),
    entries,
  });
}

export function publicArtifactManifestBytes(
  manifest: PublicArtifactManifest,
): Uint8Array {
  return new TextEncoder().encode(
    canonicalJson(publicArtifactManifestSchema.parse(manifest)),
  );
}
export function publicArtifactManifestDigest(
  manifest: PublicArtifactManifest,
): string {
  return sha256Hex(publicArtifactManifestBytes(manifest));
}
export function parsePublicArtifactManifestBytes(
  bytes: Uint8Array,
): PublicArtifactManifest {
  if (bytes.byteLength > PUBLIC_RELEASE_MAX_JSON_BYTES)
    throw new Error("Oversized manifest JSON");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const manifest = publicArtifactManifestSchema.parse(parseStrictJson(text));
  if (text !== canonicalJson(manifest))
    throw new Error("Manifest must use exact canonical JSON bytes");
  return manifest;
}
