# Video-first public launch status

User objective: a launchable, video-first website with concise injury explanations and subsequent reporting. The full goal remains active; the website has not been deployed publicly.

## Current implementation

### 2026-09-06 display-removal update (supersedes the counts and preview below)

The user explicitly requested auditing existing 26 cases, removing confirmed
nonembeddable cases from website display, and backing up originals. `67cb21a`
removes only Anthony Edwards 2023 from visitor routes, listings, related cases,
quarterly update entries and search; 25 cases remain visible. Seven existing
YouTube sources passed a separate real iframe playback audit. Eighteen NBA
sources returned inconclusive access-denied responses and remain pending, not
certified playable or automatically removed. All 26 original JSON files remain
unchanged and have a hash-verified private tar backup.

See `docs/reviews/2026-09-06-existing-case-embed-audit.md` for the complete matrix
and restoration details. Focused units: 30 passed; desktop/mobile browser checks:
46 passed. Full suite at `b3eaffe`: 1498 passed, 6 existing failures (missing
historical evidence and stale pending review-set binding). Local preview now
serves the `67cb21a` review build at `http://127.0.0.1:4321/`, session `35151`:
homepage 200, removed route 404, search count 25. Subsequent source change is a
test-only alignment in `b3eaffe`.

This display removal is not a public deployment or medical/rights approval.
The older exact-26 release contract and pending review snapshots below are
historical and must be deliberately revised/rebound for the new candidate;
they have not been silently rewritten. The 12 newly investigated videos are
not added by this removal change.

### Earlier launch preparation

Latest continuation: 2026-09-06, source through `6e1c777`. No public deployment.

- Task 10 implementation is complete in `8c0ad93`: strict public artifact manifest, bounded static audit, exclusive evidence writes, read-only manifest recheck, and HTTPS served-release receipt verification. Filesystem and real localhost HTTP fixtures cover unsafe files, decoded gzip, custom 404 versus SPA fallback, redirect rejection, and oversized-header rejection. Independent specification and quality reviews completed; no actual release manifest, live receipt, or authorization was generated. See `docs/operations/public-release-verification.md`.
- Task 8 public-only E2E preparation is in `6e1c777`: 5 data-driven tests cover exact 26 identities and 5/3/18 presentation modes, initial provider silence, all five stubbed activations, external fallbacks, and NBA citations. Typecheck and desktop/mobile test collection passed (10 collected). Actual public-mode execution is still pending approval gates; these tests are not counted as passed public browser verification.
- Anthony Edwards' region-blocked video now has its governed local photo cover and external link, without enabling a player. `991d8d0` aligns the older review E2E with the intended single-cover video-first layout. The gate mutation test now reads one repository snapshot and isolates three mutations, removing redundant expensive reads without relaxing assertions.

- Task 7 is implemented: concise About/privacy/rights pages, useful 404, navigation, public-only canonical/sitemap/route inventory, and complete indexing-evidence requirements. Public builds reject a missing real HTTPS origin.
- Task 9 is implemented: exact Pages `_headers`, strict CSP/header parser and optional explicit live-URL verifier, external preference initializer, and disabled automatic Astro script inlining. Browser enforcement was exercised with the exact headers injected into local preview responses; actual CDN delivery and real YouTube playback remain unverified.
- `7ad1833` contains security work and the 404 artifact identity fix. `22ffbff` repairs a URL-encoded workspace-path test bug, aligns the About/current-authority tests with the approved launch changes, and recognizes the pure public review-set photo metadata binder while retaining image-composition rejection.

### Latest verification and remaining failures

- Latest browser verification: **32 desktop/mobile Chromium tests passed** across `e2e/video-player.spec.ts`, `e2e/public-security.spec.ts`, and `e2e/video-first.spec.ts`, with four workers. This includes the region-blocked local cover, all seven review-mode embeds, initial provider silence, player recovery, video-first content, and strict CSP. Provider responses were deterministic local stubs; review's seven embeds do not establish public's five approved presentations.
- **88 focused artifact/manifest/receipt/video-facade tests passed**. The previous 38 navigation/policy/accessibility/preferences browser checks and 110 + 57 focused unit checks remain prior-run evidence, not this continuation's rerun.
- Full unit suite from clean `6e1c777`, with local-socket permission and four workers: **1489 passed, 6 failed, 1495 total**. This is not a passing public preflight. An earlier concurrent run hit a 5-second gate-test timeout; reading its fixture once resolved it, and the final full run retains only the six failures below.
- Four failures require the missing historical `embed-hunt-round2.json`, formerly at `/Users/ethanai/co-work/online_sportsinjury/.claude/external-leads/embed-hunt-round2.json`. Expected SHA-256: `9f743a5eeb7e669a3038287ee55608136f11fb2d3d44b608daf53442a2db8dd5`. No authoritative local copy was found; no replacement evidence or frozen-record edit was made.
- Two failures correctly detect that the public launch review-set snapshot predates the final renderer changes. Both pending medical/video review packages below remain byte-identical. Preserve them as the submitted snapshot; bind the final candidate and its review decision deliberately, not by silently rewriting pending material.
- Astro: 0 errors, 0 warnings, 16 existing hints. Content: 26 cases, 3 overviews, 1 update. All 39 plan bindings and the explicit launch-plan authorization verified.
- Built `dist/_headers` passes its contract; no live URL was supplied. The successful browser build is **review output**, never upload it as public output.

### Remaining launch work

Restore the exact historical evidence; resolve the pending medical/video owner decisions; execute the prepared Task 8 public-mode exact-count E2E; then execute Tasks 11–15 using a real assigned origin, candidate-bound publication/indexing authorization, clean public release gate, actual Task 10 artifact/receipt generation, exact artifact upload, and real Taiwan playback checks. The 148 follow-up research items remain outside this launch's public content.

- Working branch: `feat/atlas-26-case-public-launch` in the isolated launch worktree.
- Task 4 fixes are complete through `fb8f904`; prior important reviewer findings are resolved.
- `ed50a70` introduces a video-first homepage/case view, expandable complete clinical notes, and the existing medically reviewed `general.confirmedUpdate` with its supporting reports.
- `1f724aa` reduces spacing above the player. Review-specific banners and the 148 pending research items remain review-only.
- Task 5 preapproval code is implemented: strict v2 decision parser, exact applied-state validation, deterministic complete review material, and release-gate integration. No real medical decision has been created.
- Task 6 review material is generated with exactly 5 embeds, 3 external YouTube presentations and 18 NBA plain citations. No rights decisions have been created.
- Existing case, overview, update, governance, and research records are unchanged by this turn. The new displayed update is a projection of existing approved case content, not a newly approved rehabilitation or return-to-play timeline.

## Exact pending review material

- Medical material: `review/public-medical-review-bundle.v1.json`
- Human-readable medical material: `review/public-medical-review-bundle.v1.md`
- Medical material SHA-256: `cfa9b4d8e09f79854d798ba217abbdedc36e5b548ec471443e4817cb2ff4287f`
- Video presentation material: `review/public-video-rights-review.v1.json`
- Human-readable video presentation material: `review/public-video-rights-review.v1.md`
- Video material SHA-256: `e46f0fd39e617d2d48dbb69fcf0cbe34f711c6b40ae515fc0830e7e363e03159`
- Public review-set SHA-256: `a09cfa523e9d4c93c23dcd3e139f61aef9ebb62db9f759b4773279954c559470`

The already-approved implementation plan explicitly requires owner decisions on these concrete medical and video materials before recording approvals. Implementation approval alone is not recorded as a physician or video-rights decision.

## Verification

- 61 focused medical/parser/release-gate tests passed; 2 exact rights-bundle tests passed.
- 7 medical-notice placement tests passed after preserving the notice before the compact case header.
- Astro check: 0 errors, 0 warnings, 16 existing hints.
- Desktop/mobile Chromium: 6 focused tests passed for first-screen player, expandable complete notes, source-matched reported update, and click-to-load iframe behavior. Player behavior is tested with a deterministic provider stub, not proof of live YouTube playback.
- All 8 existing YouTube oEmbed endpoints returned HTTP 200 during this turn. This establishes metadata availability only, not rights clearance or playback in every region.
- Medical and video review-material regeneration checks passed; content validation confirms 26 cases, 3 overviews and 1 update.
- Spec/code review found no important remaining defect in Task 5 preapproval or Task 6 preparation.

## Next work

1. Record owner medical and video decisions only after an explicit response to these exact packages; apply only the authorized review/rights fields.
2. Run the prepared public E2E and release tooling only after the remaining owner decisions and candidate bindings are valid. Public pages, navigation/metadata, CSP, and Task 10 tooling are implemented. The current public selector still has zero cases because rights decisions remain unrequested.
3. Address the user's richer follow-up reporting requirement explicitly: the 148 researched items remain pending and excluded from public output. The current public-safe summary contains the already-reviewed diagnostic update only; do not claim that full postoperative/rehabilitation/return reporting is published.
4. Rebuild/reverify public output with real decision records, then deploy and verify actual routes/player behavior. Do not count a review preview, an iframe unit test or HTTP 200 alone as a completed public launch.

## Local execution notes

Use Node 24.14.0 through `mise`. For TypeScript scripts use `mise exec node@24.14.0 -- node --import tsx scripts/<name>.ts`; direct tsx CLI can encounter sandbox IPC failures.

The Decision 18 review loader enforces a clean worktree. Commit scoped source changes before a review build, without modifying frozen D18 receipts or sidecars. Stage newly added renderer files before regenerating the public review set because renderer identity includes tracked paths. Regenerate medical material after any renderer/review-set change.

Playwright builds the selected mode and refuses to reuse an existing server on 4321. Run browser suites serially and stop the known preview process before testing. The current public suite title is `public follow-up isolation and generic course gating`, not its previous name.

Local review preview was restarted at `http://127.0.0.1:4321/` (session `76144`), and its homepage returned HTTP 200. It serves the reviewed `991d8d0` browser build; subsequent changes are tests only. This localhost preview is not a public hosting URL and its output must not be uploaded.
