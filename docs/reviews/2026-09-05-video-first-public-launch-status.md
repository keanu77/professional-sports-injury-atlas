# Video-first public launch status

User objective: a launchable, video-first website with concise injury explanations and subsequent reporting. The full goal remains active; the website has not been deployed publicly.

## Current implementation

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
2. Finish remaining public pages, navigation/metadata, CSP, public artifact verification and deployment work from the approved 15-task plan. The current public selector still has zero cases because rights decisions remain unrequested.
3. Address the user's richer follow-up reporting requirement explicitly: the 148 researched items remain pending and excluded from public output. The current public-safe summary contains the already-reviewed diagnostic update only; do not claim that full postoperative/rehabilitation/return reporting is published.
4. Rebuild/reverify public output with real decision records, then deploy and verify actual routes/player behavior. Do not count a review preview, an iframe unit test or HTTP 200 alone as a completed public launch.

## Local execution notes

Use Node 24.14.0 through `mise`. For TypeScript scripts use `mise exec node@24.14.0 -- node --import tsx scripts/<name>.ts`; direct tsx CLI can encounter sandbox IPC failures.

The Decision 18 review loader enforces a clean worktree. Commit scoped source changes before a review build, without modifying frozen D18 receipts or sidecars. Stage newly added renderer files before regenerating the public review set because renderer identity includes tracked paths. Regenerate medical material after any renderer/review-set change.

Playwright builds the selected mode and refuses to reuse an existing server on 4321. Run browser suites serially and stop the known preview process before testing. The current public suite title is `public follow-up isolation and generic course gating`, not its previous name.
