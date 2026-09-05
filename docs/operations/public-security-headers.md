# Public security headers

`public/_headers` is copied into the static build. Its global rule permits only
same-origin content by default. The parent page may load the official YouTube
IFrame API from `https://www.youtube.com` and its player implementation from
`https://s.ytimg.com`; frames may load only `https://www.youtube-nocookie.com`.
Scripts have no inline or eval allowance. The synchronous preference initializer
must be an external same-origin script.

Astro also inlines small processed module scripts by default. The launch config
sets `vite.build.assetsInlineLimit: 0`, keeping video and navigation modules in
local external files while `build.inlineStylesheets: "always"` remains explicit.
The browser regression test requires zero inline scripts on the case page.

The `style-src 'self' 'unsafe-inline'` allowance supports Astro's inlined
stylesheets and existing display-preference style updates. It does not grant
permission to execute inline scripts. Fonts and images remain local.

`strict-origin-when-cross-origin` supplies the origin Referer required by YouTube
without sending the page path. Camera, microphone, geolocation, and payment are
disabled; fullscreen remains governed by the frame's own permissions. This site
itself cannot be framed (`frame-ancestors 'none'` and `X-Frame-Options: DENY`).

Only hashed `/_astro/*` assets receive immutable caching. HTML and the unversioned
preference initializer retain Pages' normal revalidation behavior. The verifier
rejects any extra rule, repeated security header, duplicate CSP directive, or
contradictory cache directive. This strict subset is intentional: Cloudflare
combines values from overlapping rules with commas instead of replacing them.

Verify the copied build rules:

```sh
mise exec node@24.14.0 -- npx tsx scripts/verify-public-headers.ts
```

For a source-only check add `--headers-file public/_headers`. To verify actual
delivery, add one or more `--url https://<authorized-origin>/<exact-path>` arguments,
including one concrete built `/_astro/` asset. Each explicit URL receives one GET,
with a ten-second timeout, no redirect following, and no retries. At most 16 URLs
are accepted. A local file pass does not claim successful deployment or delivery.
Browser checks must separately prove allowed activation and CSP enforcement.

Sources: [Cloudflare Pages header rules](https://developers.cloudflare.com/pages/configuration/headers/)
and [YouTube embed requirements](https://support.google.com/youtube/answer/171780).
