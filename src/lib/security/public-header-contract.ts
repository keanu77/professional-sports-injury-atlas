/** Exact static Pages contract. No nonce/hash placeholders or broad remote origins. */
export const PUBLIC_SECURITY_HEADERS = {
  "content-security-policy":
    "default-src 'self'; script-src 'self' https://www.youtube.com https://s.ytimg.com; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
} as const;

export const PUBLIC_IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
export type PublicHeaderInput =
  | Headers
  | Readonly<Record<string, string>>
  | ReadonlyArray<readonly [string, string]>;
export interface PublicHeaderRule {
  path: "/*" | "/_astro/*";
  headers: Record<string, string>;
}

function headerMap(input: PublicHeaderInput): Map<string, string> {
  const entries =
    input instanceof Headers
      ? [...input.entries()]
      : Array.isArray(input)
        ? input
        : Object.entries(input);
  const headers = new Map<string, string>();
  for (const [rawName, rawValue] of entries) {
    const name = rawName.toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(name) || /[\r\n\x00]/.test(rawValue)) {
      throw new Error("Malformed header name or value");
    }
    if (headers.has(name)) throw new Error(`Duplicate header: ${name}`);
    headers.set(name, rawValue.trim());
  }
  return headers;
}

function cspDirectives(value: string): Map<string, string> {
  if (value.includes(","))
    throw new Error("Concatenated CSP policies forbidden");
  const directives = new Map<string, string>();
  for (const part of value.split(";")) {
    if (!part.trim()) continue;
    const [name, ...sources] = part.trim().split(/\s+/);
    if (!name || !/^[a-z][a-z-]*$/.test(name) || sources.length === 0) {
      throw new Error("Malformed CSP directive");
    }
    if (directives.has(name))
      throw new Error(`Duplicate CSP directive: ${name}`);
    if (new Set(sources).size !== sources.length) {
      throw new Error(`Duplicate CSP source: ${name}`);
    }
    directives.set(name, [...sources].sort().join(" "));
  }
  return directives;
}

function cacheDirectives(value: string): Map<string, string> {
  const directives = new Map<string, string>();
  for (const part of value.split(",")) {
    const match = /^([a-z][a-z-]*)(?:=([0-9]+))?$/.exec(part.trim());
    if (!match) throw new Error("Malformed Cache-Control directive");
    const name = match[1]!;
    if (directives.has(name))
      throw new Error(`Duplicate cache directive: ${name}`);
    directives.set(name, match[2] ?? "");
  }
  if (
    (directives.has("public") && directives.has("private")) ||
    (directives.has("immutable") &&
      (directives.has("no-store") ||
        directives.has("no-cache") ||
        directives.get("max-age") === "0")) ||
    (directives.has("no-store") &&
      (directives.has("max-age") || directives.has("s-maxage")))
  ) {
    throw new Error("Conflicting Cache-Control directives");
  }
  return directives;
}

function sameDirectives(
  actual: Map<string, string>,
  expected: Map<string, string>,
): boolean {
  return (
    actual.size === expected.size &&
    [...expected].every(([key, value]) => actual.get(key) === value)
  );
}

/** Validate real response values, including comma-joined duplicate CSP/cache values. */
export function assertPublicHeaderValues(
  input: PublicHeaderInput,
  { immutableAsset = false }: { immutableAsset?: boolean } = {},
): void {
  const headers = headerMap(input);
  for (const [name, expected] of Object.entries(PUBLIC_SECURITY_HEADERS)) {
    const actual = headers.get(name);
    if (actual === undefined)
      throw new Error(`Missing required header: ${name}`);
    if (name === "content-security-policy") {
      if (!sameDirectives(cspDirectives(actual), cspDirectives(expected))) {
        throw new Error("CSP does not match the public origin allowlist");
      }
    } else if (actual !== expected) {
      throw new Error(`Unexpected ${name} value`);
    }
  }
  const cache = headers.get("cache-control");
  if (cache !== undefined) cacheDirectives(cache);
  if (immutableAsset) {
    if (
      cache === undefined ||
      !sameDirectives(
        cacheDirectives(cache),
        cacheDirectives(PUBLIC_IMMUTABLE_CACHE),
      )
    ) {
      throw new Error(
        "Hashed Astro asset must have the exact immutable cache policy",
      );
    }
  } else if (cache !== undefined && cacheDirectives(cache).has("immutable")) {
    throw new Error("Immutable caching is reserved for hashed Astro assets");
  }
}

/** Deliberately supports only the two approved rules; unknown syntax fails closed. */
export function parsePublicHeaderRules(text: string): PublicHeaderRule[] {
  if (text.length > 32_000 || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) {
    throw new Error("Malformed or oversized headers file");
  }
  const rules: PublicHeaderRule[] = [];
  let current: PublicHeaderRule | undefined;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (line.length > 2_000) throw new Error("Header line exceeds Pages limit");
    if (!/^\s/.test(line)) {
      if (line !== "/*" && line !== "/_astro/*")
        throw new Error(`Unsupported header path: ${line}`);
      if (rules.some((rule) => rule.path === line))
        throw new Error(`Duplicate header rule: ${line}`);
      current = { path: line, headers: {} };
      rules.push(current);
    } else {
      const match = /^\s+([A-Za-z][A-Za-z0-9-]*):\s+(.+?)\s*$/.exec(line);
      if (!current || !match) throw new Error("Malformed header rule");
      const name = match[1]!.toLowerCase();
      if (Object.hasOwn(current.headers, name))
        throw new Error(`Duplicate header: ${name}`);
      current.headers[name] = match[2]!;
    }
  }
  if (rules.length !== 2)
    throw new Error("Expected global security and Astro cache rules");
  const global = rules.find((rule) => rule.path === "/*")!;
  const assets = rules.find((rule) => rule.path === "/_astro/*")!;
  if (
    Object.keys(global.headers).sort().join() !==
    Object.keys(PUBLIC_SECURITY_HEADERS).sort().join()
  ) {
    throw new Error("Global rule must contain only the five security headers");
  }
  if (Object.keys(assets.headers).join() !== "cache-control") {
    throw new Error(
      "Astro rule must contain only Cache-Control; overlapping headers forbidden",
    );
  }
  assertPublicHeaderValues(global.headers);
  assertPublicHeaderValues(
    { ...global.headers, ...assets.headers },
    { immutableAsset: true },
  );
  return rules;
}

export function publicHeadersForPath(
  rules: PublicHeaderRule[],
  path: string,
): Record<string, string> {
  const entries: [string, string][] = [];
  for (const rule of rules) {
    if (rule.path === "/*" || path.startsWith("/_astro/"))
      entries.push(...Object.entries(rule.headers));
  }
  return Object.fromEntries(headerMap(entries));
}

export function assertPublicHeadersFile(text: string): void {
  parsePublicHeaderRules(text);
}
