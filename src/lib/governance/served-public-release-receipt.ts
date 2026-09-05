/** Read-only, bounded GET verification. Failed observations remain in the receipt. */
import { z } from "astro/zod";
import {
  canonicalJson,
  isValidUtcTimestamp,
  parseStrictJson,
  sha256Hex,
} from "../contracts/canonical";
import { assertPublicHeaderValues } from "../security/public-header-contract";
import {
  assertExactPublicOrigin,
  PUBLIC_ARTIFACT_MAX_FILES,
  PUBLIC_ARTIFACT_MAX_FILE_BYTES,
  PUBLIC_RELEASE_MAX_JSON_BYTES,
  publicArtifactManifestDigest,
  publicArtifactManifestSchema,
  publicArtifactRequestPath,
  type PublicArtifactEntry,
  type PublicArtifactManifest,
} from "./public-artifact-manifest";

export const SERVED_PUBLIC_RELEASE_RECEIPT_PATH =
  "release/served-public-release-receipt.v1.json";
const mismatchSchema = z.enum([
  "transport",
  "body-limit",
  "status",
  "redirect",
  "byteLength",
  "sha256",
  "contentType",
  "headers",
  "robots",
]);
type Mismatch = z.infer<typeof mismatchSchema>;
const resultSchema = z.strictObject({
  artifactPath: z.string().min(1).max(512),
  routePath: z.string().min(1).max(514),
  requestPath: z.string().min(1).max(514),
  status: z.number().int().min(100).max(599).nullable(),
  responseUrl: z.string().max(4096).nullable(),
  redirected: z.boolean(),
  byteLength: z
    .number()
    .int()
    .min(0)
    .max(PUBLIC_ARTIFACT_MAX_FILE_BYTES)
    .nullable(),
  sha256: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .nullable(),
  contentType: z.string().max(512).nullable(),
  headers: z.record(z.string(), z.string().max(8192)),
  bodyError: z.enum(["transport", "body-limit"]).nullable(),
  mismatches: z.array(mismatchSchema).max(10),
  passed: z.boolean(),
});
export type ServedPublicRouteResult = z.infer<typeof resultSchema>;
const identifier = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/);
export const servedPublicReleaseReceiptSchema = z.strictObject({
  schemaVersion: z.literal(1),
  deploymentId: identifier,
  productionUrl: z.string().max(2048),
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  checkedAt: z.string().refine(isValidUtcTimestamp),
  rollbackDeploymentId: identifier.nullable(),
  checkedCount: z.number().int().min(1).max(PUBLIC_ARTIFACT_MAX_FILES),
  failedCount: z.number().int().min(0).max(PUBLIC_ARTIFACT_MAX_FILES),
  mismatchCount: z
    .number()
    .int()
    .min(0)
    .max(PUBLIC_ARTIFACT_MAX_FILES * 10),
  passed: z.boolean(),
  results: z.array(resultSchema).min(1).max(PUBLIC_ARTIFACT_MAX_FILES),
});
export type ServedPublicReleaseReceipt = z.infer<
  typeof servedPublicReleaseReceiptSchema
>;

function deriveMismatches(
  result: ServedPublicRouteResult,
  entry: PublicArtifactEntry,
  origin: string,
): Mismatch[] {
  const errors: Mismatch[] = [];
  if (result.bodyError) errors.push(result.bodyError);
  if (result.status !== entry.expectedStatus) errors.push("status");
  if (
    result.redirected ||
    (result.status !== null && result.status >= 300 && result.status < 400) ||
    (result.responseUrl !== null &&
      result.responseUrl !== `${origin}${publicArtifactRequestPath(entry)}`)
  )
    errors.push("redirect");
  if (result.byteLength !== entry.byteLength) errors.push("byteLength");
  if (result.sha256 !== entry.sha256) errors.push("sha256");
  if (
    result.contentType?.split(";", 1)[0]?.trim().toLowerCase() !==
    entry.contentType
  )
    errors.push("contentType");
  try {
    // A bounded placeholder is evidence of an unreadable value, never a valid policy.
    // In particular, it must not hide noindex or contradictory cache directives.
    if (Object.values(result.headers).includes("oversized-header"))
      throw new Error("Oversized response header");
    assertPublicHeaderValues(result.headers, {
      immutableAsset: entry.routePath!.startsWith("/_astro/"),
    });
    if (
      Object.entries(entry.requiredHeaders).some(
        ([name, value]) => result.headers[name] !== value,
      )
    )
      throw new Error("Header mismatch");
  } catch {
    errors.push("headers");
  }
  if (
    /\b(?:noindex|none|nofollow)\b/i.test(result.headers["x-robots-tag"] ?? "")
  )
    errors.push("robots");
  return errors;
}

export function validateServedPublicReleaseReceipt(
  value: unknown,
  manifest: PublicArtifactManifest,
): ServedPublicReleaseReceipt {
  publicArtifactManifestSchema.parse(manifest);
  const receipt = servedPublicReleaseReceiptSchema.parse(value);
  assertExactPublicOrigin(receipt.productionUrl);
  if (
    receipt.productionUrl !== manifest.publicSiteUrl ||
    receipt.manifestDigest !== publicArtifactManifestDigest(manifest)
  )
    throw new Error("Receipt manifest/origin binding mismatch");
  if (receipt.rollbackDeploymentId === receipt.deploymentId)
    throw new Error("Rollback must identify a different deployment");
  const entries = manifest.entries.filter(
    (entry) => entry.kind !== "deployment-config",
  );
  if (
    receipt.results.length !== entries.length ||
    receipt.checkedCount !== entries.length
  )
    throw new Error("Receipt route coverage mismatch");
  receipt.results.forEach((result, index) => {
    const entry = entries[index]!;
    if (
      result.artifactPath !== entry.artifactPath ||
      result.routePath !== entry.routePath ||
      result.requestPath !== publicArtifactRequestPath(entry)
    )
      throw new Error("Receipt route identity/order mismatch");
    if (
      (result.byteLength === null) !== (result.sha256 === null) ||
      (result.bodyError === null) !== (result.byteLength !== null) ||
      (result.status === null && result.bodyError !== "transport")
    )
      throw new Error("Inconsistent response observation");
    const allowedHeaders = new Set([
      ...Object.keys(entry.requiredHeaders),
      "cache-control",
      "x-robots-tag",
    ]);
    if (Object.keys(result.headers).some((name) => !allowedHeaders.has(name)))
      throw new Error("Receipt contains unexpected response headers");
    const mismatches = deriveMismatches(result, entry, manifest.publicSiteUrl);
    if (
      canonicalJson(result.mismatches) !== canonicalJson(mismatches) ||
      result.passed !== (mismatches.length === 0)
    )
      throw new Error("Receipt results do not match observations");
  });
  const failed = receipt.results.filter((result) => !result.passed).length;
  const mismatches = receipt.results.reduce(
    (sum, result) => sum + result.mismatches.length,
    0,
  );
  if (
    receipt.failedCount !== failed ||
    receipt.mismatchCount !== mismatches ||
    receipt.passed !== (failed === 0)
  )
    throw new Error("Receipt aggregate mismatch");
  return receipt;
}

export function servedPublicReleaseReceiptBytes(
  receipt: ServedPublicReleaseReceipt,
  manifest: PublicArtifactManifest,
): Uint8Array {
  return new TextEncoder().encode(
    canonicalJson(validateServedPublicReleaseReceipt(receipt, manifest)),
  );
}
export function parseServedPublicReleaseReceiptBytes(
  bytes: Uint8Array,
  manifest: PublicArtifactManifest,
): ServedPublicReleaseReceipt {
  if (bytes.byteLength > PUBLIC_RELEASE_MAX_JSON_BYTES)
    throw new Error("Oversized receipt JSON");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const receipt = validateServedPublicReleaseReceipt(
    parseStrictJson(text),
    manifest,
  );
  if (text !== canonicalJson(receipt))
    throw new Error("Receipt must use exact canonical JSON bytes");
  return receipt;
}

export interface VerifyServedPublicReleaseOptions {
  manifest: PublicArtifactManifest;
  deploymentId: string;
  productionUrl: string;
  checkedAt: string;
  rollbackDeploymentId?: string | null;
  /** Explicit test seam; the CLI never exposes transport/origin overrides. */
  fetchImpl?: typeof fetch;
}

export async function verifyServedPublicRelease(
  options: VerifyServedPublicReleaseOptions,
): Promise<ServedPublicReleaseReceipt> {
  const manifest = publicArtifactManifestSchema.parse(options.manifest);
  assertExactPublicOrigin(options.productionUrl);
  if (manifest.publicSiteUrl !== options.productionUrl)
    throw new Error("Production origin differs from manifest publicSiteUrl");
  identifier.parse(options.deploymentId);
  identifier.nullable().parse(options.rollbackDeploymentId ?? null);
  if (!isValidUtcTimestamp(options.checkedAt))
    throw new Error("Invalid checkedAt");
  if (options.rollbackDeploymentId === options.deploymentId)
    throw new Error("Rollback must identify a different deployment");
  const request = options.fetchImpl ?? fetch;
  const results: ServedPublicRouteResult[] = [];
  for (const entry of manifest.entries.filter(
    (item) => item.kind !== "deployment-config",
  )) {
    const result: ServedPublicRouteResult = {
      artifactPath: entry.artifactPath,
      routePath: entry.routePath!,
      requestPath: publicArtifactRequestPath(entry)!,
      status: null,
      responseUrl: null,
      redirected: false,
      byteLength: null,
      sha256: null,
      contentType: null,
      headers: {},
      bodyError: "transport",
      mismatches: [],
      passed: false,
    };
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await request(
        `${options.productionUrl}${result.requestPath}`,
        {
          method: "GET",
          redirect: "manual",
          signal: controller.signal,
          headers: { "accept-encoding": "identity" },
        },
      );
      result.status =
        response.status >= 100 && response.status <= 599
          ? response.status
          : null;
      result.responseUrl = response.url || null;
      result.redirected = response.redirected;
      const contentType = response.headers.get("content-type");
      result.contentType =
        contentType && contentType.length > 512
          ? "oversized-content-type"
          : contentType;
      for (const name of new Set([
        ...Object.keys(entry.requiredHeaders),
        "cache-control",
        "x-robots-tag",
      ])) {
        const value = response.headers.get(name);
        if (value !== null)
          result.headers[name] =
            value.length > 8192 ? "oversized-header" : value;
      }
      const chunks: Uint8Array[] = [];
      let length = 0;
      if (response.body) {
        reader = response.body.getReader();
        for (;;) {
          const next = await reader.read();
          if (next.done) break;
          length += next.value.byteLength;
          // fetch yields decoded bytes, regardless of Content-Length or compression.
          if (
            length > entry.byteLength ||
            length > PUBLIC_ARTIFACT_MAX_FILE_BYTES
          ) {
            result.bodyError = "body-limit";
            throw new Error(
              "Bounded response exceeded expected decoded length",
            );
          }
          chunks.push(next.value);
        }
      }
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
      }
      result.byteLength = length;
      result.sha256 = sha256Hex(bytes);
      result.bodyError = result.status === null ? "transport" : null;
      if (result.bodyError) {
        result.byteLength = null;
        result.sha256 = null;
      }
    } catch {
      // No response bodies, credentials, or arbitrary transport error text in receipts.
    } finally {
      controller.abort();
      clearTimeout(timer);
      if (reader) {
        void reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    }
    result.mismatches = deriveMismatches(result, entry, manifest.publicSiteUrl);
    result.passed = result.mismatches.length === 0;
    results.push(result);
  }
  const failedCount = results.filter((result) => !result.passed).length;
  return validateServedPublicReleaseReceipt(
    {
      schemaVersion: 1,
      deploymentId: options.deploymentId,
      productionUrl: options.productionUrl,
      manifestDigest: publicArtifactManifestDigest(manifest),
      checkedAt: options.checkedAt,
      rollbackDeploymentId: options.rollbackDeploymentId ?? null,
      checkedCount: results.length,
      failedCount,
      mismatchCount: results.reduce(
        (sum, result) => sum + result.mismatches.length,
        0,
      ),
      passed: failedCount === 0,
      results,
    },
    manifest,
  );
}
