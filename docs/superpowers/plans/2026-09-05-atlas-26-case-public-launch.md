# Atlas 26-Case Public Launch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the exact existing 26-case NBA injury atlas as a verified Cloudflare Pages site, with five privacy-preserving YouTube embeds and every other video rendered only in its governed fallback mode.

**Architecture:** Keep the Astro site static and retain every existing fail-closed governance control. Add an immutable `atlas-public-launch-v1` corpus policy and a separate public-launch review bundle so the first release can bind the approved 26 cases without modifying Decision 18 follow-up sidecars or weakening the generic 30/10 gate. Build one manifest-verified `dist/`, upload that exact directory with Cloudflare Pages Direct Upload, and prove the live deployment matches it before recording release history.

**Tech Stack:** Astro 7, TypeScript 5.9, Zod via `astro/zod`, Vitest 4, Playwright 1.62, Node 24.14.0 through mise, Cloudflare Pages/Wrangler.

---

## Scope and authority

- Execution role: `atlas-26-case-public-launch`; execution scope ID: `atlas-26-case-public-launch-v1`; required closed scope IDs: `medical-content-authoring`, `nba-source-discovery`, `private-hosting`, `remote-repository-mutation`.

This launch opens only the governance, public-rights recording, medical-review recording, static public-site, Cloudflare Pages deployment, publication, and indexing work named below. It does not authorize new or altered clinical content, new source discovery, private-host changes, or any remote repository mutation.

## Execution boundaries

- Work only in branch `feat/atlas-26-case-public-launch` and this worktree.
- Treat commit `79134285b57271e42d04dc972d0577b2cb4d4ade` as the immutable content baseline named by the approved design.
- Do not edit `src/content/follow-ups/*.json`, Decision 18 receipts, existing plan bytes, or historical decision bytes.
- Do not add or alter case diagnoses, clinical notes, treatment statements, sources, or follow-up claims.
- Do not invent medical, rights, publication, or indexing approval. Generate review bundles first, then stop at the named owner checkpoints.
- Do not push to a remote repository. The first release uses Cloudflare Pages Direct Upload only.
- Run every Node command as `mise exec node@24.14.0 -- <command>`.
- Commit after each task so digest- and clean-tree-sensitive scripts can run deterministically.

## Task 1: Bind and authorize this launch plan

**Files:**

- Create: `docs/decisions/2026-09-05-atlas-26-case-public-launch-authorization.v1.json`
- Modify: `docs/decisions/plan-binding.v1.json`
- Test: `tests/unit/plan-binding.test.ts`

- [ ] Compute this plan's SHA-256 and create a canonical plan-execution decision with `executionScopeId` `atlas-26-case-public-launch-v1`. Open only launch-policy/release-gate work, public-rights recording, medical-review recording, public static pages/metadata/headers, Cloudflare Pages project/deployment, publication, and indexing. Keep medical-content-authoring and remote-repository-mutation closed.
- [ ] Add a failing fixture assertion proving the decision points to this exact path and digest and that unrelated closed scopes remain closed.
- [ ] Run `mise exec node@24.14.0 -- npm run plan:bind -- docs/superpowers/plans/2026-09-05-atlas-26-case-public-launch.md docs/decisions/2026-09-05-atlas-26-case-public-launch-authorization.v1.json`.
- [ ] Run `mise exec node@24.14.0 -- npm run plan:assert-authorized -- --plan docs/superpowers/plans/2026-09-05-atlas-26-case-public-launch.md --scope atlas-26-case-public-launch-v1`; expect an authorized result for the exact bytes.
- [ ] Run `mise exec node@24.14.0 -- npm run plan:verify` and the focused plan-binding test.
- [ ] Commit: `docs: authorize 26-case public launch plan`.

## Task 2: Add the exact versioned 26-case launch policy

**Files:**

- Create: `src/lib/contracts/public-launch-policy.ts`
- Create: `src/data/governance/atlas-public-launch-v1.json`
- Create: `tests/unit/public-launch-policy.test.ts`
- Modify: `src/lib/governance/release-gate.ts`
- Modify: `scripts/release-check.ts`
- Modify: `tests/unit/release-gate.test.ts`

- [ ] Write failing tests for canonical JSON, unique case IDs, exact 26-item membership, exact injury counts `12/7/7`, NBA-only league, three exact overview IDs, update ID `2026-q3`, empty public course-link keys, and baseline commit `79134285b57271e42d04dc972d0577b2cb4d4ade`.
- [ ] Add a strict schema and parser for `atlas-public-launch-v1`; require policy ID/version, baseline commit, sorted case tuples, overview IDs, update ID, distribution, and explicit empty course-link set.
- [ ] Populate the policy from the 26 IDs in `review/review-set.v2.json`; never discover membership from whatever files happen to exist at runtime.
- [ ] Extend `PublicReleaseGateInput` with optional loaded launch-policy bytes/path. If absent, preserve the generic `MIN_PUBLIC_CASES_TOTAL = 30` and `MIN_PUBLIC_CASES_PER_INJURY = 10` behavior unchanged.
- [ ] When the exact authorized v1 policy is present, require set equality between selected public cases and policy IDs, exact per-injury counts, exact overview/update bindings, no silent extras, and a matching canonical policy digest recorded by site governance.
- [ ] Add negative tests for one missing case, one extra case, duplicated ID, wrong injury bucket, wrong baseline, altered policy bytes, wrong path, and a 26-case corpus without the v1 policy.
- [ ] Run `mise exec node@24.14.0 -- npx vitest run tests/unit/public-launch-policy.test.ts tests/unit/release-gate.test.ts`.
- [ ] Commit: `feat(governance): bind exact 26-case launch corpus`.

## Task 3: Create a public-only review bundle contract

**Files:**

- Create: `src/lib/governance/public-launch-review-set.ts`
- Create: `scripts/generate-public-launch-review-set.ts`
- Create: `review/public-launch-review-set.v1.json`
- Create: `tests/unit/public-launch-review-set.test.ts`
- Modify: `package.json`
- Modify: `scripts/release-check.ts`
- Modify: `src/lib/governance/release-gate.ts`

- [ ] Write failing tests that the bundle contains exactly the launch policy, 26 case content digests, three overview digests, the current-update digest, renderer-tree digest, source-policy bindings, photo-credit bindings, and video-presentation modes.
- [ ] Require presentation counts of five `youtube-embed`, three `youtube-external`, and eighteen `nba-citation`; reject follow-up digests, pending-signoff data, and review-only routes.
- [ ] Implement deterministic canonical generation as `npm run public-launch-review-set:generate`, with a `--check` mode that never writes.
- [ ] Keep `review/review-set.v2.json` and its Decision 18 follow-up bindings untouched. The new bundle is the only review input for this release.
- [ ] Extend the public release gate to parse and digest-bind the new bundle, fail closed on missing/stale bytes, and prove every bundle tuple matches current source bytes.
- [ ] Run the generator twice and verify byte identity, then run the focused test.
- [ ] Commit: `feat(governance): add public launch review bundle`.

## Task 4: Make public-mode selection exclude follow-ups and pending course links

**Files:**

- Modify: `src/lib/cases/selectors.ts`
- Modify: `src/lib/cases/follow-up-loader.ts`
- Modify: `src/pages/cases/[slug].astro`
- Modify: `src/components/cases/FollowUpReports.astro`
- Modify: `src/components/cases/ReviewDigestDisclosure.astro`
- Modify: `src/lib/governance/release-gate.ts`
- Test: `tests/unit/case-selectors.test.ts`
- Test: `tests/unit/follow-up-presentation.test.ts`
- Test: `tests/unit/course-links.test.ts`
- Test: `e2e/follow-ups.spec.ts`

- [ ] Add failing tests proving review mode still shows all current follow-ups and audit details while public mode loads none of them and renders no pending-signoff heading, badge, digest, or disclosure.
- [ ] Centralize build-mode-aware follow-up selection instead of scattering template conditionals.
- [ ] Make the v1 launch policy's exact empty course-link set valid only for this launch; preserve the existing fail-closed course decision rules for every other policy.
- [ ] Remove empty public sections rather than replacing them with invented copy.
- [ ] Run the focused unit and Playwright tests in both review and public modes.
- [ ] Commit: `feat(public): isolate follow-ups and pending course links`.

## Task 5: Prepare exact medical-review material

**Files:**

- Create: `src/lib/governance/medical-review-decision-v2.ts`
- Create: `scripts/generate-public-medical-review-bundle.ts`
- Create: `review/public-medical-review-bundle.v1.json`
- Create after owner decision: `review/public-medical-review-decision.v2.json`
- Modify: `src/lib/governance/release-gate.ts`
- Modify: `scripts/release-check.ts`
- Test: `tests/unit/medical-review-decision-v2.test.ts`

- [ ] Add failing tests for a v2 decision that binds the public-launch review-set digest, policy digest, all 26 case digests, three overview digests, update digest, reviewer identity/qualification/time, and the exact applied review states.
- [ ] Implement the strict canonical v2 schema without weakening the v1 parser used by older private-review flows.
- [ ] Generate a human-readable/canonical review bundle showing the complete overview and update text plus source lists, and case digest summaries. Do not include the 148 follow-up items.
- [ ] **Owner checkpoint:** stop and present the bundle digest and exact files. Obtain explicit approval, corrections, or rejection for the three overviews and the `2026-q3` update. Do not fill physician fields before approval.
- [ ] After approval, apply only the authorized overview/update review fields and timestamps, recompute their digests, and write the canonical decision whose bytes match the owner-approved bundle.
- [ ] Prove that all 26 case content/source bytes still match the baseline and that any post-decision change invalidates the decision.
- [ ] Commit the approved content states and decision: `chore(governance): record public medical review`.

## Task 6: Prepare and record video-rights decisions

**Files:**

- Create: `scripts/generate-public-video-rights-review.ts`
- Create: `review/public-video-rights-review.v1.json`
- Create after owner decision: `src/data/governance/video-rights-decisions/*.v1.json` (26 files)
- Modify after owner decision: `src/content/cases/*.json` (rights fields only)
- Modify: `src/lib/governance/video-rights-decision.ts`
- Modify: `scripts/release-check.ts`
- Test: `tests/unit/video-rights-decision.test.ts`
- Test: `tests/unit/video-source-filter.test.ts`
- Test: `tests/unit/video-state.test.ts`

- [ ] Generate a deterministic 26-row rights-review bundle with case ID, canonical video-source digest, provider, source label, requested public presentation, technical evidence time, policy version, and evidence limitations.
- [ ] Require exactly five requested embeds: Anfernee Simons 2023 ankle; Kevin Durant 2019 Achilles; Kyrie Irving 2021 ankle; LaMelo Ball 2023 ankle; LaMelo Ball 2025 ankle.
- [ ] Require three YouTube external-link presentations: Anthony Edwards 2023 ankle, Jayson Tatum 2025 Achilles, and Tyrese Haliburton 2025 Achilles.
- [ ] Require eighteen NBA.com entries to remain non-navigable full citations, with no iframe and no fabricated deep link.
- [ ] **Owner checkpoint:** stop and obtain an explicit rights decision for the exact bundle digest. Make clear that oEmbed/HTTP availability is not a rights decision.
- [ ] After approval, generate one canonical durable decision per case and update only matching rights-review fields/digests in case records. Reject any mismatch between the requested presentation and the decision.
- [ ] Run focused rights, source-filter, and state tests.
- [ ] Commit: `chore(governance): record public video rights decisions`.

## Task 7: Complete public pages, navigation, and metadata

**Files:**

- Create: `src/pages/privacy.astro`
- Create: `src/pages/rights.astro`
- Create: `src/pages/404.astro`
- Create: `src/pages/sitemap.xml.ts`
- Create: `src/lib/routes/public-routes.ts`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `src/components/layout/SiteHeader.astro`
- Modify: `src/components/layout/SiteFooter.astro`
- Modify: `src/pages/index.astro`
- Modify: `src/pages/about.astro`
- Modify: `src/pages/source-policy.astro`
- Modify: `src/pages/robots.txt.ts`
- Modify: `astro.config.mjs`
- Test: `tests/unit/routes.test.ts`
- Test: `tests/unit/indexing-policy.test.ts`
- Test: `e2e/atlas-navigation.spec.ts`
- Test: `e2e/layout-accessibility.spec.ts`

- [ ] Add failing route-inventory tests for homepage, NBA listing/pagination, all 26 cases, three injury overviews/pagination, one current update, About, source policy, privacy, rights, credits, sitemap, robots, and 404.
- [ ] Create one deterministic public-route inventory and use it for sitemap generation and public-artifact verification.
- [ ] Add canonical metadata driven by the exact HTTPS `publicSiteUrl`; reject a missing/mismatched URL in public mode while review mode remains local/noindex.
- [ ] Write privacy copy stating the static site has no accounts, submissions, first-party analytics, or application database, and that activating YouTube connects to YouTube.
- [ ] Write rights copy distinguishing local licensed photos, third-party embeds, NBA/source citations, and editorial/clinical sources without claiming ownership transfer.
- [ ] Update homepage copy to state 26 NBA cases and the exact 12/7/7 distribution. Remove stale empty-corpus claims.
- [ ] Make `robots.txt` allow crawling and point to the sitemap only when publication/indexing authorization passes; otherwise disallow all.
- [ ] Run focused route, indexing, navigation, and accessibility tests.
- [ ] Commit: `feat(public): complete launch pages and metadata`.

## Task 8: Enforce video presentation and click-to-load behavior

**Files:**

- Modify: `src/components/cases/CaseVideo.astro`
- Modify: `src/lib/cases/selectors.ts`
- Modify: `src/lib/video/youtube.ts`
- Modify: `e2e/video-player.spec.ts`
- Modify: `e2e/no-javascript.spec.ts`
- Test: `tests/unit/video-facade.test.ts`
- Test: `tests/unit/youtube-url.test.ts`
- Test: `tests/unit/nba-link-policy.test.ts`

- [ ] Add data-driven E2E assertions for exactly five embedded cases, three YouTube external cases, and eighteen non-clickable NBA citations.
- [ ] Prove initial page load makes no YouTube request; activation uses only `youtube-nocookie.com`, never autoplay, lazy-loads one official IFrame API player, and restores the local facade on error.
- [ ] Keep strict canonical video-ID parsing and reject alternate hosts, playlists, query injection, and malformed URLs.
- [ ] Prove the NBA citations contain visible provider/title/date context but no anchor and no iframe.
- [ ] Run focused unit/E2E tests in public mode.
- [ ] Commit: `test(public): lock governed video presentation`.

## Task 9: Add Cloudflare public headers and CSP verification

**Files:**

- Create: `public/_headers`
- Create: `src/lib/security/public-header-contract.ts`
- Create: `scripts/verify-public-headers.ts`
- Create: `tests/unit/public-headers.test.ts`
- Modify: `e2e/video-player.spec.ts`
- Modify: `package.json`

- [ ] Write a strict header contract test for CSP, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, and clickjacking protection.
- [ ] Permit frames only from `https://www.youtube-nocookie.com`; allow scripts only from the built origin and exact official YouTube API/static origins required by the player. Do not use `frame-src *`, `script-src *`, or generic `https:`.
- [ ] Keep `default-src 'self'`, `object-src 'none'`, `base-uri 'none'`, and `frame-ancestors 'none'`; document the minimum inline-style allowance required by Astro's inlined stylesheet.
- [ ] Add a verifier that parses the built/deployed header values and fails on duplicate or concatenated CSP/cache directives.
- [ ] Browser-test successful activation of an allowed embed and rejection of an unexpected frame/script origin.
- [ ] Run the focused unit/E2E/header checks.
- [ ] Commit: `feat(security): add public CSP and header contract`.

## Task 10: Add public artifact manifest and live receipt contracts

**Files:**

- Create: `src/lib/governance/public-artifact-manifest.ts`
- Create: `src/lib/governance/served-public-release-receipt.ts`
- Create: `scripts/generate-public-artifact-manifest.ts`
- Create: `scripts/verify-served-public-release.ts`
- Create generated at release: `release/public-artifact-manifest.v1.json`
- Create generated after deploy: `release/served-public-release-receipt.v1.json`
- Modify: `scripts/verify-public-artifact.ts`
- Modify: `package.json`
- Test: `tests/unit/public-artifact-manifest.test.ts`
- Test: `tests/unit/served-public-release-receipt.test.ts`

- [ ] Specify canonical schemas binding build commit, launch-policy digest, site digest, route identity, relative path, content type, byte length, SHA-256, and required header contract.
- [ ] Generate the manifest from `dist/` only after a successful public build; exclude the manifest itself to avoid a self-digest cycle.
- [ ] Extend public artifact verification to require route/sitemap equality, indexable metadata, correct canonical origin, local case images, five/three/eighteen video modes, and absence of `/review/`, fixtures, credentials, private receipts, pending-signoff copy, and private-host configuration.
- [ ] Implement live verification using HTTPS GET without following unexpected redirects. Compare decoded body length/digest, content type, canonical, robots, sitemap, and headers for every manifest route.
- [ ] Bind the receipt to Cloudflare deployment ID, production URL, manifest digest, checked-at time, mismatch counts, and rollback deployment if one exists.
- [ ] Run focused tests with a local fixture server before any deploy.
- [ ] Commit: `feat(governance): verify public artifact and served release`.

## Task 11: Refresh source availability and create the candidate governance state

**Files:**

- Regenerate: `artifacts/external-verification.v1.json`
- Modify: `src/data/site-governance.v1.json`
- Modify: `review/public-launch-review-set.v1.json`
- Modify: `review/public-medical-review-decision.v2.json`
- Test: `tests/unit/external-verification.test.ts`
- Test: `tests/unit/site-digest.test.ts`
- Test: `tests/unit/release-transition.test.ts`

- [ ] Run `mise exec node@24.14.0 -- npm run external:verify` with network access. Require all URL-set hashes to match current cases and `checkedAt` freshness within seven days of the final release attempt.
- [ ] Create the Cloudflare Pages project name in this order: `professional-sports-injury-atlas`, then `sports-injury-atlas-tw` only if unavailable. Do not deploy review output.
- [ ] Record the assigned HTTPS `pages.dev` origin as `publicSiteUrl`, `/privacy/` as `privacyPolicyUrl`, `/rights/` as `rightsPolicyUrl`, current rights policy, v1 launch-policy path/digest, public review-set digest, medical decision digest, reviewed commit, renderer digest, empty course-link policy binding, and current update.
- [ ] Keep `allowIndexing: false`, `siteStatus: medical-review`, and indexing authorization unrequested while generating the candidate site digest.
- [ ] Re-run all digest and release-transition tests from a clean commit.
- [ ] Commit: `chore(release): bind candidate public site state`.

## Task 12: Obtain publication and indexing authorization

**Files:**

- Create after owner decision: `docs/decisions/2026-09-05-atlas-site-publication.v1.json`
- Modify after owner decision: `src/data/site-governance.v1.json`
- Test: `tests/unit/release-gate.test.ts`
- Test: `tests/unit/indexing-policy.test.ts`

- [ ] Generate a concise candidate summary containing the exact site digest, policy/review/medical/rights digests, public origin, route count, artifact checks, unresolved warnings, and proposed indexing state.
- [ ] **Owner checkpoint:** obtain explicit publication and indexing authorization for that exact candidate site digest and URL. A general request to launch is not substituted for this digest-bound final decision.
- [ ] Write the canonical decision and bind its path/digest/identity/time into governance. Set `siteStatus: public-approved` and `allowIndexing: true` only if the owner explicitly authorizes indexing.
- [ ] Prove altered URL, site digest, decision bytes, reviewer identity, or timestamp fails closed.
- [ ] Commit: `chore(release): record publication authorization`.

## Task 13: Run the clean public release pipeline

**Files:**

- Modify: `package.json`
- Generated: `dist/**`
- Generated: `release/public-artifact-manifest.v1.json`
- Create: `docs/reviews/2026-09-05-atlas-26-case-public-launch-preflight.md`

- [ ] From a clean recorded commit, run `npm run plan:assert-authorized`, `format:check`, `check`, `content:check`, the full unit suite, case clinical-freeze verification, photo/brand verification, and the relevant full Playwright suite.
- [ ] Run `ATLAS_BUILD_MODE=public` release gate; require zero issues. Do not waive a count, digest, rights, medical, external-verification, history, course, URL, or indexing error.
- [ ] Build public `dist/`, run `verify-public-artifact`, generate the public manifest, and verify it again. Never reuse a review-mode `dist/`.
- [ ] Record exact commands, commit, Node version, test totals, artifact digest, route count, video presentation counts, and zero-leak checks in the preflight document.
- [ ] Commit: `docs(release): record 26-case public preflight`.

## Task 14: Deploy the exact verified artifact and prove it live

**Files:**

- Generated after deploy: `release/served-public-release-receipt.v1.json`
- Modify: `public-release-history/public-release-history.v1.json`
- Create: `docs/reviews/2026-09-05-atlas-26-case-public-launch-live-verification.md`

- [ ] Confirm `dist/` still matches `release/public-artifact-manifest.v1.json` immediately before upload.
- [ ] Deploy only `dist/` with Cloudflare Pages Direct Upload to the authorized project. Capture the immutable deployment ID and preview URL; do not push Git or configure a repository integration.
- [ ] Run the served-release verifier against the production `pages.dev` origin. Require every manifest route to match expected bytes/content type/headers and require canonical, sitemap, robots, and CSP checks to pass.
- [ ] In a Taiwan browser session, activate each of the five allowed embeds and verify the three YouTube fallbacks, eighteen NBA citations, keyboard/focus behavior, no autoplay, and recovery from a blocked player request.
- [ ] If any terminal check fails, disable the production alias or roll back to the prior deployment; preserve the failed receipt and do not patch production files.
- [ ] After all checks pass, append the first canonical release-history record and regenerate/revalidate the candidate base-history/site digest chain as required by the existing release-transition contract.
- [ ] Commit receipt, history, and live report: `docs(release): record verified public deployment`.

## Task 15: Update operational documentation and final verification

**Files:**

- Modify: `README.md`
- Modify: `.claude/HANDOFF.md`
- Create: `docs/operations/cloudflare-pages-direct-upload.md`

- [ ] Replace stale claims that the project has no real cases or no hosting. Document the actual 26-case scope, five embeds, governed fallbacks, public URL, Direct Upload command, verification command, and rollback procedure.
- [ ] State plainly that the 148 follow-up items remain private and Decision 20 remains a separate workstream.
- [ ] Run the complete repository verification command plus the public release gate and served-release verification one final time from the release commit.
- [ ] Review `git diff` and `git status`; require no secrets, credentials, generated review output in `dist/`, unexpected dirty files, or edits to Decision 18 frozen paths.
- [ ] Commit: `docs: hand off verified public atlas`.

## Definition of done

- [ ] The exact 26 policy-bound NBA cases are public: 12 ankle, 7 ACL, 7 Achilles.
- [ ] The five authorized YouTube cases embed only after activation; three YouTube cases are external fallbacks; eighteen NBA cases are non-clickable citations.
- [ ] Three overviews and one update have explicit digest-bound medical approval; all 26 videos have explicit digest-bound rights decisions.
- [ ] Follow-ups, review artifacts, pending markers, credentials, private receipts, and private-host files are absent from public output.
- [ ] Public gate, full local tests, artifact verification, security headers, accessibility, live byte checks, and Taiwan embed checks all pass without waiver.
- [ ] Cloudflare serves the exact manifest-bound artifact, and the served receipt plus append-only release history identify it.
- [ ] README and handoff describe the verified live state accurately.
