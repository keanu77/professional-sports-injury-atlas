import { describe, expect, it, vi } from "vitest";
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { canonicalJson } from "../../src/lib/contracts/canonical";
import {
  createPublicArtifactManifest,
  publicArtifactRequestPath,
  PUBLIC_NOT_FOUND_PROBE_PATH,
} from "../../src/lib/governance/public-artifact-manifest";
import {
  verifyServedPublicRelease,
  parseServedPublicReleaseReceiptBytes,
  servedPublicReleaseReceiptBytes,
} from "../../src/lib/governance/served-public-release-receipt";
import { PUBLIC_SECURITY_HEADERS } from "../../src/lib/security/public-header-contract";
import { parseServedPublicReleaseArguments } from "../../scripts/verify-served-public-release";

// Fictional fixture, deliberately independent from all real review artifacts.
function fictionalManifestInput() {
  const bytes = (text: string) => new TextEncoder().encode(text);
  return {
    buildCommit: "a".repeat(40),
    launchPolicyDigest: "b".repeat(64),
    siteDigest: "c".repeat(64),
    publicSiteUrl: "https://fictional.example",
    routes: [
      {
        path: "/",
        artifactPath: "index.html",
        contentType: "text/html" as const,
        status: 200 as const,
        indexable: true,
      },
      {
        path: "/404.html",
        artifactPath: "404.html",
        contentType: "text/html" as const,
        status: 404 as const,
        indexable: false,
      },
    ],
    files: [
      { artifactPath: "index.html", bytes: bytes("<html>fictional</html>") },
      {
        artifactPath: "404.html",
        bytes: bytes("<html>fictional missing</html>"),
      },
      { artifactPath: "_astro/test.Ab12.js", bytes: bytes("void 0;") },
      {
        artifactPath: "_headers",
        bytes: bytes(
          `/*\n${Object.entries(PUBLIC_SECURITY_HEADERS)
            .map(([name, value]) => `  ${name}: ${value}`)
            .join(
              "\n",
            )}\n/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
        ),
      },
    ],
  };
}

function fixture() {
  const input = fictionalManifestInput();
  const manifest = createPublicArtifactManifest(input);
  const fetchImpl = vi.fn(
    async (url: string | URL | Request, init?: RequestInit) => {
      expect(init?.redirect).toBe("manual");
      expect(init?.method).toBe("GET");
      const entry = manifest.entries.find(
        (e) => publicArtifactRequestPath(e) === new URL(String(url)).pathname,
      )!;
      const file = input.files.find(
        (f) => f.artifactPath === entry.artifactPath,
      )!;
      return new Response(file.bytes, {
        status: entry.expectedStatus!,
        headers: {
          ...entry.requiredHeaders,
          "content-type": `${entry.contentType}; charset=utf-8`,
        },
      });
    },
  );
  return {
    manifest,
    fetchImpl,
    deploymentId: "fictional-deployment-001",
    productionUrl: input.publicSiteUrl,
    checkedAt: "2026-01-01T00:00:00Z",
    rollbackDeploymentId: null,
  };
}

describe("served public release receipt", () => {
  it("CLI requires explicit HTTPS origin, deployment identity and a local output, without transport overrides", () => {
    const args = [
      "--production-url",
      "https://fictional.example/",
      "--deployment-id",
      "fictional-id",
      "--output",
      "/tmp/fictional-receipt.json",
    ];
    expect(parseServedPublicReleaseArguments(args).productionUrl).toBe(
      "https://fictional.example",
    );
    for (const changed of [
      [],
      args.slice(0, 4),
      [...args, "--test-port", "1234"],
      [...args, "--production-url", "https://other.example"],
      [...args, "--manifest", "dist/manifest.json"],
      args.map((value) =>
        value === "/tmp/fictional-receipt.json" ? "dist/receipt.json" : value,
      ),
      args.map((value) =>
        value === "https://fictional.example/"
          ? "http://127.0.0.1:8080"
          : value,
      ),
    ])
      expect(() => parseServedPublicReleaseArguments(changed)).toThrow();
  });
  it("checks each served entry once, records 404 separately, and never fetches _headers", async () => {
    const options = fixture();
    const receipt = await verifyServedPublicRelease(options);
    expect(receipt.passed).toBe(true);
    expect(receipt.mismatchCount).toBe(0);
    expect(options.fetchImpl).toHaveBeenCalledTimes(3);
    expect(
      receipt.results.find((r) => r.routePath === "/404.html")?.status,
    ).toBe(404);
    expect(
      receipt.results.find((r) => r.routePath === "/404.html")?.requestPath,
    ).toBe(PUBLIC_NOT_FOUND_PROBE_PATH);
    expect(
      parseServedPublicReleaseReceiptBytes(
        servedPublicReleaseReceiptBytes(receipt, options.manifest),
        options.manifest,
      ),
    ).toEqual(receipt);
  });
  it("rejects a 200 SPA fallback at the missing-route probe even when bytes match the 404 artifact", async () => {
    const options = fixture();
    const original = options.fetchImpl.getMockImplementation()!;
    options.fetchImpl.mockImplementation(async (url, init) => {
      const response = await original(url, init);
      return response.status === 404
        ? new Response(await response.arrayBuffer(), {
            status: 200,
            headers: response.headers,
          })
        : response;
    });
    const receipt = await verifyServedPublicRelease(options);
    expect(receipt.failedCount).toBe(1);
    expect(
      receipt.results.find((r) => r.routePath === "/404.html")?.mismatches,
    ).toEqual(["status"]);
  });
  it("uses decoded body length instead of trusting Content-Length and retains oversized header failure", async () => {
    const options = fixture();
    const original = options.fetchImpl.getMockImplementation()!;
    options.fetchImpl.mockImplementation(async (url, init) => {
      const response = await original(url, init);
      response.headers.set("content-length", "1");
      return response;
    });
    expect((await verifyServedPublicRelease(options)).passed).toBe(true);
    options.fetchImpl.mockImplementation(async (url, init) => {
      const response = await original(url, init);
      response.headers.set("x-frame-options", "x".repeat(9000));
      return response;
    });
    const failed = await verifyServedPublicRelease(options);
    expect(failed.failedCount).toBe(3);
    expect(() =>
      servedPublicReleaseReceiptBytes(failed, options.manifest),
    ).not.toThrow();
  });
  it.each([301, 403, 500])(
    "retains HTTP %i failures and complete results",
    async (status) => {
      const options = fixture();
      options.fetchImpl.mockImplementation(
        async () => new Response("denied", { status }),
      );
      const receipt = await verifyServedPublicRelease(options);
      expect(receipt.passed).toBe(false);
      expect(receipt.failedCount).toBe(3);
      expect(receipt.results.every((r) => r.status === status)).toBe(true);
      expect(
        parseServedPublicReleaseReceiptBytes(
          servedPublicReleaseReceiptBytes(receipt, options.manifest),
          options.manifest,
        ),
      ).toEqual(receipt);
    },
  );
  it.each([
    [
      "x-robots-tag",
      `${"unavailable_after: 01 Jan 2026, ".repeat(400)}noindex`,
    ],
    [
      "cache-control",
      `public, private, ${"max-age=60, ".repeat(800)}max-age=0`,
    ],
  ])(
    "fails closed on oversized %s even when its sentinel hides a forbidden directive",
    async (name, value) => {
      expect(value.length).toBeGreaterThan(8192);
      const options = fixture();
      const original = options.fetchImpl.getMockImplementation()!;
      options.fetchImpl.mockImplementation(async (url, init) => {
        const response = await original(url, init);
        if (response.headers.get("content-type")?.startsWith("text/html"))
          response.headers.set(name, value);
        return response;
      });
      const receipt = await verifyServedPublicRelease(options);
      expect(receipt.passed).toBe(false);
      expect(receipt.failedCount).toBe(2);
      const html = receipt.results.filter((result) =>
        result.artifactPath.endsWith(".html"),
      );
      expect(
        html.every(
          (result) =>
            result.headers[name] === "oversized-header" &&
            result.mismatches.includes("headers"),
        ),
      ).toBe(true);
      expect(
        parseServedPublicReleaseReceiptBytes(
          servedPublicReleaseReceiptBytes(receipt, options.manifest),
          options.manifest,
        ).passed,
      ).toBe(false);
      const forged = {
        ...receipt,
        passed: true,
        failedCount: 0,
        mismatchCount: 0,
        results: receipt.results.map((result) => ({
          ...result,
          passed: true,
          mismatches: [],
        })),
      };
      expect(() =>
        parseServedPublicReleaseReceiptBytes(
          new TextEncoder().encode(canonicalJson(forged)),
          options.manifest,
        ),
      ).toThrow("observations");
    },
  );
  it("rejects same-length replaced bytes and incorrect content type/security/cache", async () => {
    const options = fixture();
    const original = options.fetchImpl.getMockImplementation()!;
    options.fetchImpl.mockImplementation(async (url, init) => {
      const response = await original(url, init);
      const bytes = new Uint8Array(await response.arrayBuffer());
      bytes[0] ^= 1;
      response.headers.set("content-type", "text/plain");
      response.headers.set("x-frame-options", "SAMEORIGIN");
      response.headers.set("cache-control", "public, max-age=0, immutable");
      return new Response(bytes, {
        status: response.status,
        headers: response.headers,
      });
    });
    const receipt = await verifyServedPublicRelease(options);
    expect(receipt.failedCount).toBe(3);
    expect(receipt.results[0]?.mismatches).toContain("sha256");
    expect(receipt.results[0]?.mismatches).toContain("headers");
  });
  it("records thrown transport errors, bounds decoded bytes, and continues", async () => {
    const options = fixture();
    options.fetchImpl.mockImplementationOnce(async () => {
      throw new Error("secret response detail");
    });
    options.fetchImpl.mockImplementationOnce(
      async () => new Response(new Uint8Array(1024), { status: 404 }),
    );
    const receipt = await verifyServedPublicRelease(options);
    expect(receipt.results).toHaveLength(3);
    expect(receipt.results[0]?.mismatches).toContain("transport");
    expect(receipt.results[1]?.mismatches).toContain("body-limit");
    expect(JSON.stringify(receipt)).not.toContain("secret response detail");
  });
  it("rejects different origins before transport", async () => {
    const options = fixture();
    await expect(
      verifyServedPublicRelease({
        ...options,
        productionUrl: "https://other.example",
      }),
    ).rejects.toThrow();
    await expect(
      verifyServedPublicRelease({
        ...options,
        productionUrl: "http://127.0.0.1:8765",
      }),
    ).rejects.toThrow();
    expect(options.fetchImpl).not.toHaveBeenCalled();
  });
  it("rejects forged pass flags, changed bindings, omitted/duplicated/reordered routes and totals", async () => {
    const options = fixture();
    const receipt = await verifyServedPublicRelease(options);
    const encoded = (value: unknown) =>
      new TextEncoder().encode(canonicalJson(value));
    for (const changed of [
      { ...receipt, passed: false },
      { ...receipt, mismatchCount: 1 },
      { ...receipt, checkedCount: 1 },
      { ...receipt, manifestDigest: "f".repeat(64) },
      { ...receipt, productionUrl: "https://other.example" },
      { ...receipt, results: receipt.results.slice(1) },
      { ...receipt, results: [...receipt.results].reverse() },
      {
        ...receipt,
        results: receipt.results.map((r, i) =>
          i === 0 ? { ...r, requestPath: "/404.html" } : r,
        ),
      },
      {
        ...receipt,
        results: receipt.results.map((r, i) =>
          i === 0 ? { ...r, status: 503 } : r,
        ),
      },
      {
        ...receipt,
        results: receipt.results.map((r, i) =>
          i === 0 ? { ...r, sha256: "f".repeat(64) } : r,
        ),
      },
    ])
      expect(() =>
        parseServedPublicReleaseReceiptBytes(
          encoded(changed),
          options.manifest,
        ),
      ).toThrow();
  });
});

describe("real local HTTP fixture transport (fictional manifest only)", () => {
  it("verifies decoded gzip, probes actual 404 status, and never follows redirects", async () => {
    const options = fixture();
    const files = fictionalManifestInput().files;
    const received: string[] = [];
    const requested: string[] = [];
    let behavior: "valid" | "spa" | "redirect" = "valid";
    const server = createServer((request, response) => {
      const path = request.url!;
      received.push(path);
      const entry = options.manifest.entries.find(
        (entry) => publicArtifactRequestPath(entry) === path,
      );
      if (!entry) {
        response.writeHead(500);
        response.end("unexpected request");
        return;
      }
      if (behavior === "redirect" && path.startsWith("/_astro/")) {
        response.writeHead(302, { location: "/must-not-be-requested" });
        response.end();
        return;
      }
      const bytes = files.find(
        (file) => file.artifactPath === entry.artifactPath,
      )!.bytes;
      const compressed = gzipSync(bytes);
      response.writeHead(
        behavior === "spa" && entry.expectedStatus === 404
          ? 200
          : entry.expectedStatus!,
        {
          ...entry.requiredHeaders,
          "content-type": `${entry.contentType}; charset=utf-8`,
          "content-encoding": "gzip",
          "content-length": String(compressed.byteLength),
        },
      );
      response.end(compressed);
    });
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        server.removeListener("error", reject);
        resolve();
      });
    });
    try {
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("Expected ephemeral fixture port");
      const fixtureOrigin = `http://127.0.0.1:${address.port}`;
      const fetchImpl: typeof fetch = async (url, init) => {
        const logical = new URL(String(url));
        requested.push(logical.href);
        expect(logical.origin).toBe(options.productionUrl);
        expect(init?.redirect).toBe("manual");
        const remote = await fetch(`${fixtureOrigin}${logical.pathname}`, init);
        // The explicitly injected transport preserves the intended HTTPS identity;
        // only this test maps it to its bounded ephemeral loopback server.
        const wrapped = new Response(remote.body, {
          status: remote.status,
          headers: remote.headers,
        });
        Object.defineProperty(wrapped, "url", { value: logical.href });
        Object.defineProperty(wrapped, "redirected", {
          value: remote.redirected,
        });
        return wrapped;
      };
      const good = await verifyServedPublicRelease({ ...options, fetchImpl });
      expect(good.passed).toBe(true);
      expect(
        good.results.find((result) => result.artifactPath === "404.html"),
      ).toMatchObject({
        status: 404,
        requestPath: PUBLIC_NOT_FOUND_PROBE_PATH,
      });
      expect(received).not.toContain("/404.html");
      expect(received).not.toContain("/_headers");
      expect(received).toHaveLength(3);
      behavior = "spa";
      const spa = await verifyServedPublicRelease({ ...options, fetchImpl });
      expect(
        spa.results.find((result) => result.artifactPath === "404.html")
          ?.mismatches,
      ).toEqual(["status"]);
      behavior = "redirect";
      const redirect = await verifyServedPublicRelease({
        ...options,
        fetchImpl,
      });
      const redirected = redirect.results.find((result) =>
        result.artifactPath.startsWith("_astro/"),
      )!;
      expect(redirected.status).toBe(302);
      expect(redirected.mismatches).toContain("redirect");
      expect(received).not.toContain("/must-not-be-requested");
      expect(received).toHaveLength(9);
      expect(
        requested.every((url) => url.startsWith(`${options.productionUrl}/`)),
      ).toBe(true);
      expect(
        parseServedPublicReleaseReceiptBytes(
          servedPublicReleaseReceiptBytes(redirect, options.manifest),
          options.manifest,
        ).passed,
      ).toBe(false);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    }
  }, 15_000);
});
