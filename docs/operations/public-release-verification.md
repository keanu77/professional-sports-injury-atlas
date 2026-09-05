# Public release verification

These commands prepare and verify a release; they do not grant medical, video,
publication, or indexing approval. Do not upload the current review-mode `dist/`.

## Build and bind the approved candidate

From a clean, authorized source commit with the real public origin recorded:

```sh
mise exec node@24.14.0 -- npm run release:public
```

The generator runs the existing release gate, builds a **fresh** public artifact,
checks the source commit did not change, audits the pages, and compares complete
file snapshots around that audit. It writes a canonical manifest at
`release/public-artifact-manifest.v1.json`, outside `dist/`. Existing evidence is
not overwritten. Preserve prior release evidence through the release workflow;
do not delete an earlier manifest merely to make a rerun succeed.

The manifest binds the source commit, launch-policy digest, candidate site digest,
production origin, every route and asset, expected response status/content type,
required headers, decoded byte length, and SHA-256. `_headers` is included as
deployment configuration but is not requested as a public URL.

The static audit requires the exact public route/sitemap/canonical/indexing
projection, public-only case-index JSON, local images and initial scripts,
click-to-load video surfaces, and the five/three/eighteen presentation counts.
It rejects private routes, unsupported files, uninspected textual assets, known
review/credential material, and external connection hints. Pattern checks are
not a universal secret detector; source review and the closed upload boundary
remain necessary.

## Recheck immediately before upload

```sh
mise exec node@24.14.0 -- npm run public:manifest:check
```

This is read-only: no rebuild, new manifest, rewritten evidence, or deployment.
It compares current `dist/` with the existing manifest and checks current candidate
bindings. It is not a substitute for the release gate or owner authorization.

## Verify the actual production response

After an authorized Direct Upload, use the production origin and deployment ID
returned by Cloudflare. Do not substitute an immutable preview URL: preview
responses may carry `X-Robots-Tag: noindex`.

```sh
mise exec node@24.14.0 -- npm run verify:served-public-release -- \
  --production-url https://AUTHORIZED-PROJECT.pages.dev \
  --deployment-id CAPTURED-DEPLOYMENT-ID \
  --output release/served-public-release-receipt.v1.json
```

The supplied deployment ID must come from the actual deployment operation; the
HTTP verifier records that identity but does not query Cloudflare's account API
to authenticate the supplied ID. Add `--rollback-deployment-id` only when an
actual prior deployment exists.

Every served artifact receives a bounded GET without redirect following. The
verifier compares decoded bytes even if transport compression is used. Body,
status, content-type, header, and indexing mismatches remain failures; the local
receipt records them before the command exits nonzero. No failure response or
receipt is uploaded, and existing receipt files are preserved.

The 404 artifact keeps `/404.html` as its identity, but its actual request uses
the reserved missing-route probe `/__atlas_public_missing_route__/` and requires
HTTP 404 with the exact custom-page bytes. This accounts for Pages' automatic
HTML-extension redirects and tests real not-found behavior. The file bound is
25 MiB, matching the Pages asset limit. See the official
[serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
and [platform limits](https://developers.cloudflare.com/pages/platform/limits/).

Unit fixtures and the local HTTP fixture server use fictional data only. Their
success does not prove actual public delivery, Taiwan-region YouTube playback,
rights clearance, or publication approval. Those remain explicit live-release
checks in the approved launch plan.
