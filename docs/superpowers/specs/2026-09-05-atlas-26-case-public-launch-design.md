# Atlas 26-case public launch design

**Date:** 2026-09-05  
**Status:** owner-selected design; implementation plan and execution authorization still required  
**Goal:** publish the existing physician-reviewed 26-case NBA injury atlas quickly without inventing new cases, weakening source labels, or embedding video that the current rights and accessibility controls reject.

The immutable design baseline is commit `79134285b57271e42d04dc972d0577b2cb4d4ade`. References to the “current” corpus in this document mean the case, overview, update, and governance bytes at that commit, not whatever happens to be at HEAD during later execution.

## 1. Launch baseline

The launch corpus is the exact current set of 26 approved NBA cases:

- ankle sprain: 12
- ACL injury: 7
- Achilles tendon rupture: 7
- league: NBA only
- case review state: 26 approved
- follow-up sidecars: 26 files, 148 items, still review-only
- video providers: 8 YouTube and 18 NBA.com

The existing generic public gate expects at least 10 cases per injury and 30 cases total. Meeting that gate without changing policy would require six new medically authored cases. This launch instead binds an exact, already-reviewed 26-case corpus. It does not lower the gate to accept any arbitrary collection of 26 cases.

## 2. Public scope

The first public release includes:

- the homepage and NBA league listing;
- all 26 existing case pages;
- the ankle sprain, ACL, and Achilles rupture overview pages;
- About, source policy, privacy, rights and credits pages;
- one approved current-update page describing the launch corpus;
- canonical URLs, sitemap, robots policy, security headers, and a not-found page;
- the existing local player-photo assets and attribution records;
- only the video presentations allowed by section 4.

The first public release excludes:

- new cases, new diagnoses, or edits to existing clinical statements;
- non-NBA leagues and new injury categories;
- the 148 follow-up items and all pending-signoff presentation;
- RTP course links whose upstream course and URL decisions remain pending;
- analytics, advertising, accounts, comments, search backends, or server-side storage;
- custom-domain work; the first verified `pages.dev` URL is sufficient for launch.

Excluding follow-ups does not remove data. The sidecars remain available in review mode and retain their Decision 18 receipts. Decision 20 can resume as a separate post-launch workstream.

## 3. Versioned launch policy

Add a versioned `atlas-public-launch-v1` policy that contains the exact 26 case IDs, their expected injury distribution, the three required overview IDs, and the required current-update ID. The public release gate must require all of the following:

1. every bound case is present, approved, digest-matched, and public-rights cleared;
2. no unbound case is silently included;
3. the distribution is exactly 12 ankle, 7 ACL, and 7 Achilles cases for the initial release;
4. all three bound overviews and the current update are approved and digest-matched;
5. later releases may add cases only through a successor policy and decision, never by weakening the initial binding.

The existing 30/10 constants remain the default for any launch without this exact authorized policy. This prevents the fast-launch exception from becoming a general bypass.

For `atlas-public-launch-v1`, pending RTP course integrations are optional and are omitted from the public UI, sitemap, and release decision. The gate must accept an exact empty public course-link set only when the launch policy explicitly binds that empty set; it must not invent URLs or treat pending upstream courses as approved.

## 4. Video presentation and rights

Keep the existing privacy-preserving click-to-load player. No third-party iframe, thumbnail, script, or request is made until the reader activates a permitted player.

### 4.1 Embedded in the public site

Five YouTube cases meet the current technical, caption, and Taiwan availability rules and may use the `youtube-nocookie.com` click-to-load iframe after current public-rights clearance:

- Anfernee Simons, ankle sprain, 2023
- Kevin Durant, Achilles rupture, 2019
- Kyrie Irving, ankle sprain, 2021
- LaMelo Ball, ankle sprain, 2023
- LaMelo Ball, ankle sprain, 2025

Activation must preserve the current safeguards: no autoplay, strict canonical video ID parsing, lazy loading, a single official YouTube IFrame API player, and restoration of the local facade if loading fails.

### 4.2 Not embedded

- Anthony Edwards 2023 remains a YouTube external link because the existing Taiwan-region decision marks it unavailable.
- Jayson Tatum 2025 and Tyrese Haliburton 2025 remain YouTube external links because captions are unavailable under the current public accessibility rule.
- The 18 NBA.com sources remain non-clickable full citations. The site must not manufacture an unsupported NBA iframe or loosen the governed NBA link policy.

Current YouTube oEmbed recognition is supporting availability evidence, not a rights decision and not proof of playback, captions, or regional access. Each of the 26 cases still needs a digest-bound durable public-rights decision. Rights clearance authorizes the precise public presentation mode only; it does not transfer ownership of the video or make an unverified medical claim authoritative.

## 5. Medical and editorial review

No case-level medical prose is changed. Before public build:

- the owner reviews and approves the three existing injury overviews against their exact digests;
- the owner reviews and approves the current update against its exact digest;
- a durable medical-review decision binds the exact 26 cases, three overviews, current update, renderer digest, and review-set digest;
- the four `unverified-report` follow-up items remain private and retain their source tier;
- no agent may populate a named physician approval merely from the public-launch request.

The review bundle must show the exact text and source set being approved. Any content edit after approval invalidates the matching digest and returns the affected object to review.

## 6. Public pages and user experience

The public site keeps the current injury-first information architecture. The homepage presents the 26-case count, the three injury categories, and the NBA scope plainly. Each case page keeps the sequence:

1. case identity and event context;
2. governed video or source facade;
3. professional notes and visible evidence boundaries;
4. source list and medical notice;
5. related cases.

Review-only banners, digests, fixtures, internal artifact routes, and pending-signoff copy must not appear in public output. Empty optional sections are omitted rather than filled with speculative text. Video failure always falls back to the governed source presentation.

The privacy page states that the static site has no account system, form submission, first-party analytics, or application database. It also explains that activating a YouTube player creates a connection to YouTube. The rights page distinguishes local licensed photos, third-party video embeds, external citations, and clinical/editorial sources.

## 7. Build and security

The site remains a static Astro build. Add public-host response headers with a restrictive baseline:

- `default-src 'self'`;
- `object-src 'none'`;
- `base-uri 'none'`;
- `frame-ancestors 'none'`;
- `frame-src https://www.youtube-nocookie.com`;
- script allowances limited to the built site, the official YouTube IFrame API, and the exact YouTube static origin required by the player;
- image and font sources limited to local assets plus data URLs required by the build;
- a reviewed style policy compatible with Astro's intentionally inlined stylesheet;
- strict referrer policy, MIME sniffing protection, and a minimal Permissions Policy.

The implementation must test the deployed Content Security Policy in a browser. It must not use wildcard YouTube origins or `frame-src *`.

Public build output must contain:

- indexable HTML and canonical tags for every public route;
- a sitemap containing only public routes;
- `robots.txt` that permits crawling and points to the sitemap;
- no review fixtures, review JSON, credentials, private receipts, or private-host configuration;
- no remote image dependency for case covers.

## 8. Governance and authorization sequence

The public launch requires a new plan and a digest-bound execution authorization. The plan may open only the scopes needed for:

- launch-policy and release-gate changes;
- public-rights review artifacts;
- medical-review recording;
- public pages, metadata, sitemap, and headers;
- Cloudflare Pages project creation and deployment;
- publication and indexing decisions.

Medical content authoring remains closed because this launch adds no cases or clinical claims. Remote repository mutation is not required for the first Direct Upload and remains a separate decision.

The sequence is:

1. implement and test the versioned launch policy and public artifact contract;
2. prepare the exact medical and rights review bundles;
3. receive owner decisions bound to the bundle digests;
4. refresh the clean review set and review artifact;
5. create the Cloudflare Pages project without uploading review output;
6. bind its HTTPS URL in site governance and public policies;
7. create the final publication/indexing decision against the candidate site digest;
8. run the public release gate and build from a clean recorded commit;
9. deploy only the verified public artifact;
10. perform live verification and append the initial release-history record.

The project name is attempted in this order: `professional-sports-injury-atlas`, then `sports-injury-atlas-tw` if the first Pages name is unavailable. The selected `pages.dev` origin becomes the initial canonical origin. A custom domain is explicitly post-launch.

## 9. Verification

Local verification must include:

- plan binding and execution authorization checks;
- formatting, Astro type checks, content checks, and the full unit suite;
- clinical freeze and proof that case prose/source bytes did not change;
- public selector count: 26 total, distributed 12/7/7;
- public route inventory and sitemap equality;
- five click-to-load embedded-video cases;
- three YouTube external-link cases;
- eighteen NBA full-citation cases with no iframe or navigable NBA link;
- zero public pending-signoff markers, review banners, fixtures, or review JSON routes;
- accessibility checks for keyboard activation, focus, captions messaging, and fallback states;
- CSP tests covering both successful player activation and blocked unexpected origins;
- build artifact manifest and digest verification.

Live verification must include:

- HTTPS 200 and expected content type for every manifest route;
- matching byte length and SHA-256 for deployed static files;
- canonical origin, sitemap, robots, and security headers;
- browser activation of the five permitted embeds from Taiwan;
- fallback behavior for a denied or failed player request;
- noindex/review artifacts absent from the public site;
- an explicit release receipt and rollback target.

HTTP 200 alone is not release proof.

## 10. Deployment and rollback

Use Cloudflare Pages Direct Upload for the first release because the output is static and no repository integration is required. Upload only the verified public artifact. Do not upload the existing review `dist`.

If any terminal live check fails, keep indexing disabled or roll back to the previous Pages deployment. Because this is the first public release, the fallback state is an unpublished Pages project with no production alias. Record the failed check and artifact digest before retrying; do not patch production files in place.

## 11. Definition of done

The 26-case public launch is complete only when:

- all required owner decisions are present and digest-valid;
- the public release gate reports zero issues;
- the full local verification suite passes on the recorded build commit;
- Cloudflare serves the exact verified artifact;
- all public routes, headers, canonical metadata, robots, sitemap, and five embeds pass live checks;
- the release-history record and served receipt identify the deployed artifact;
- the project README and handoff describe the real public state without claiming pending work is complete.
