import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  PUBLIC_IMMUTABLE_CACHE,
  PUBLIC_SECURITY_HEADERS,
  assertPublicHeaderValues,
  assertPublicHeadersFile,
  parsePublicHeaderRules,
  publicHeadersForPath,
} from "../../src/lib/security/public-header-contract";
import {
  parsePublicHeadersArguments,
  verifyDeployedPublicHeaders,
} from "../../scripts/verify-public-headers";

const source = readFileSync(
  resolve(import.meta.dirname, "../../public/_headers"),
  "utf8",
);

describe("public Pages security header contract", () => {
  it("applies security globally and immutable caching only to Astro assets", () => {
    const rules = parsePublicHeaderRules(source);
    expect(publicHeadersForPath(rules, "/cases/example/")).toEqual(
      PUBLIC_SECURITY_HEADERS,
    );
    expect(
      publicHeadersForPath(rules, "/theme-init.js")["cache-control"],
    ).toBeUndefined();
    const asset = publicHeadersForPath(rules, "/_astro/layout.C0ffee.js");
    expect(asset["cache-control"]).toBe(PUBLIC_IMMUTABLE_CACHE);
    expect(() =>
      assertPublicHeaderValues(asset, { immutableAsset: true }),
    ).not.toThrow();
    expect(PUBLIC_SECURITY_HEADERS["permissions-policy"]).not.toContain(
      "fullscreen",
    );
  });

  it.each([
    ["content-security-policy", "default-src 'self'"],
    ["referrer-policy", "no-referrer"],
    ["x-content-type-options", "nosniff, nosniff"],
    ["x-frame-options", "SAMEORIGIN"],
    [
      "permissions-policy",
      "camera=(), microphone=(), geolocation=(), payment=(), fullscreen=()",
    ],
  ])("rejects missing and incorrect %s", (name, value) => {
    const headers: Record<string, string> = { ...PUBLIC_SECURITY_HEADERS };
    delete headers[name];
    expect(() => assertPublicHeaderValues(headers)).toThrow(
      "Missing required header",
    );
    headers[name] = value;
    expect(() => assertPublicHeaderValues(headers)).toThrow();
  });

  it.each([
    "frame-src *",
    "frame-src https:",
    "frame-src https://www.youtube.com",
    "frame-src https://www.youtube-nocookie.com https://evil.example",
    "script-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-eval'",
    "script-src 'self' https:",
    "script-src 'self' https://*.youtube.com",
    "script-src 'self' https://www.youtube.com.evil.example",
    "object-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
  ])("rejects expanded or weakened allowlist: %s", (directive) => {
    const name = directive.split(" ")[0];
    const policy = PUBLIC_SECURITY_HEADERS["content-security-policy"].replace(
      new RegExp(`${name} [^;]+`),
      directive,
    );
    expect(() =>
      assertPublicHeaderValues({
        ...PUBLIC_SECURITY_HEADERS,
        "content-security-policy": policy,
      }),
    ).toThrow();
  });

  it("rejects repeated CSP headers, repeated directives and comma-concatenated policies", () => {
    const policy = PUBLIC_SECURITY_HEADERS["content-security-policy"];
    for (const value of [
      `${policy}; default-src 'self'`,
      `${policy}, ${policy}`,
    ]) {
      expect(() =>
        assertPublicHeaderValues({
          ...PUBLIC_SECURITY_HEADERS,
          "content-security-policy": value,
        }),
      ).toThrow(/Duplicate|Concatenated/);
    }
    expect(() =>
      assertPublicHeaderValues([
        ...Object.entries(PUBLIC_SECURITY_HEADERS),
        ["Content-Security-Policy", policy],
      ]),
    ).toThrow("Duplicate header");
  });

  it.each([
    "public, max-age=0, max-age=31536000",
    "public, private",
    "public, max-age=0, immutable",
    "no-store, max-age=3600",
    "no-cache, immutable",
    "max-age=nope",
    "public,, max-age=0",
  ])("rejects malformed or conflicting delivered cache policy: %s", (cache) => {
    expect(() =>
      assertPublicHeaderValues({
        ...PUBLIC_SECURITY_HEADERS,
        "cache-control": cache,
      }),
    ).toThrow();
  });

  it("accepts Pages revalidation but rejects immutable HTML and missing asset caching", () => {
    expect(() =>
      assertPublicHeaderValues({
        ...PUBLIC_SECURITY_HEADERS,
        "cache-control": "public, max-age=0, must-revalidate",
      }),
    ).not.toThrow();
    expect(() =>
      assertPublicHeaderValues({
        ...PUBLIC_SECURITY_HEADERS,
        "cache-control": PUBLIC_IMMUTABLE_CACHE,
      }),
    ).toThrow("reserved");
    expect(() =>
      assertPublicHeaderValues(PUBLIC_SECURITY_HEADERS, {
        immutableAsset: true,
      }),
    ).toThrow("exact immutable");
  });

  it.each([
    (value: string) =>
      value.replace("/*\n", "/*\n  Cache-Control: public, max-age=0\n"),
    (value: string) => `${value}\n/*\n  X-Frame-Options: DENY\n`,
    (value: string) => `${value}\n/more/*\n  Cache-Control: no-store\n`,
    (value: string) =>
      value.replace("/_astro/*", "https://example.com/_astro/*"),
    (value: string) => value.replace("  Referrer-Policy:", "Referrer-Policy:"),
    (value: string) =>
      value.replace("  X-Frame-Options: DENY", "  ! X-Frame-Options"),
    (value: string) =>
      value.replace(
        "  X-Frame-Options: DENY",
        "  X-Frame-Options: DENY\n  x-frame-options: DENY",
      ),
    (value: string) =>
      `${value}\n  Content-Security-Policy: default-src 'none'\n`,
  ])(
    "fails closed on unsupported, duplicate or overlapping file rules %#",
    (mutate) => {
      expect(() => assertPublicHeadersFile(mutate(source))).toThrow();
    },
  );
});

describe("bounded public header CLI and HTTP verification", () => {
  it("has no implicit network calls and rejects unknown/missing arguments and URL ambiguity", () => {
    expect(parsePublicHeadersArguments([]).urls).toEqual([]);
    for (const args of [
      ["--url"],
      ["--unknown", "x"],
      ["--url", "http://example.com"],
      ["--url", "https://user:pass@example.com"],
      ["--url", "https://example.com/#x"],
      ["--url", "https://example.com", "--url", "https://example.com/"],
    ]) {
      expect(() => parsePublicHeadersArguments(args)).toThrow();
    }
    expect(() =>
      parsePublicHeadersArguments(
        Array.from({ length: 17 }, (_, index) => [
          "--url",
          `https://example.com/${index}`,
        ]).flat(),
      ),
    ).toThrow("At most 16");
  });

  it("performs exactly one timed GET, checks served values, and cancels the unused body", async () => {
    const response = new Response("body", { headers: PUBLIC_SECURITY_HEADERS });
    const cancel = vi.spyOn(response.body!, "cancel");
    const request = vi.fn<typeof fetch>().mockResolvedValue(response);
    await verifyDeployedPublicHeaders(
      "https://atlas.example/cases/example/",
      request,
    );
    expect(request).toHaveBeenCalledExactlyOnceWith(
      "https://atlas.example/cases/example/",
      {
        method: "GET",
        redirect: "manual",
        signal: expect.any(AbortSignal),
      },
    );
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("rejects redirects, absent headers and served concatenated policy without retries", async () => {
    for (const response of [
      new Response(null, {
        status: 302,
        headers: { location: "https://other.example/" },
      }),
      new Response("missing"),
      new Response("bad", {
        headers: {
          ...PUBLIC_SECURITY_HEADERS,
          "content-security-policy": `${PUBLIC_SECURITY_HEADERS["content-security-policy"]}, default-src 'self'`,
        },
      }),
    ]) {
      const request = vi.fn<typeof fetch>().mockResolvedValue(response);
      await expect(
        verifyDeployedPublicHeaders("https://atlas.example/", request),
      ).rejects.toThrow();
      expect(request).toHaveBeenCalledOnce();
    }
  });
});
