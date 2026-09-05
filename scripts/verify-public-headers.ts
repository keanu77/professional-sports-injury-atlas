import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  assertPublicHeaderValues,
  assertPublicHeadersFile,
} from "../src/lib/security/public-header-contract";

export interface PublicHeadersVerificationOptions {
  headersFile: string;
  urls: string[];
}

export function parsePublicHeadersArguments(
  args: string[],
): PublicHeadersVerificationOptions {
  let headersFile = resolve(import.meta.dirname, "../dist/_headers");
  let specifiedFile = false;
  const urls: string[] = [];
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (!value || value.startsWith("--"))
      throw new Error(`Missing value for ${flag}`);
    if (flag === "--headers-file" && !specifiedFile) {
      specifiedFile = true;
      headersFile = resolve(value);
    } else if (flag === "--url") {
      const url = new URL(value);
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.hash
      ) {
        throw new Error(
          "Live verification requires explicit HTTPS URLs without credentials or fragments",
        );
      }
      if (urls.includes(url.href))
        throw new Error("Duplicate verification URL");
      urls.push(url.href);
      if (urls.length > 16)
        throw new Error("At most 16 explicit verification URLs allowed");
    } else {
      throw new Error(`Unknown or repeated argument: ${flag}`);
    }
  }
  return { headersFile, urls };
}

/** One bounded GET per explicit URL. Redirects never count as successful verification. */
export async function verifyDeployedPublicHeaders(
  url: string,
  request: typeof fetch = fetch,
): Promise<void> {
  const parsed = new URL(url);
  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    parsed.hash
  ) {
    throw new Error(
      "Live verification requires HTTPS without credentials or fragments",
    );
  }
  const response = await request(parsed.href, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  try {
    if (response.status !== 200)
      throw new Error(`Expected HTTP 200, received ${response.status}`);
    assertPublicHeaderValues(response.headers, {
      immutableAsset: parsed.pathname.startsWith("/_astro/"),
    });
  } finally {
    await response.body?.cancel();
  }
}

export async function verifyPublicHeadersMain(args: string[]): Promise<void> {
  const options = parsePublicHeadersArguments(args);
  const stat = statSync(options.headersFile);
  if (!stat.isFile() || stat.size > 32_000)
    throw new Error("Expected a bounded regular _headers file");
  assertPublicHeadersFile(readFileSync(options.headersFile, "utf8"));
  console.log(`Public header rules OK: ${options.headersFile}`);
  for (const url of options.urls) {
    await verifyDeployedPublicHeaders(url);
    console.log(
      `Served public headers OK: ${new URL(url).origin}${new URL(url).pathname}`,
    );
  }
  if (options.urls.length === 0) {
    console.log(
      "HTTP header delivery: not verified; no live URL was supplied.",
    );
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  verifyPublicHeadersMain(process.argv.slice(2)).catch((error: unknown) => {
    console.error(
      `verify:public-headers FAILED: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  });
}
