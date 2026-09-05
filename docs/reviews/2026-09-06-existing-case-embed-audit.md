# Existing 26-case embed audit — 2026-09-06

## User request and scope

The user explicitly requested checking all existing 26 cases, removing cases whose
videos are confirmed unable to embed from the website, and retaining original data
as a backup. This changes the earlier exact-26 display scope; it is not a medical,
video-rights, publication, or indexing approval.

## Results

- Seven existing YouTube sources passed real, unmocked Chromium iframe playback
  from a temporary localhost page using the official IFrame API and
  `https://www.youtube-nocookie.com`. A click started playback, player state
  became 1, playback time advanced beyond 2 seconds, and no player error occurred.
  This proves playback initiation in the tested environment, not full-length
  playback or a future production deployment.
- Watch-page player metadata reported `OK`, `playableInEmbed: true` and Taiwan
  in `availableCountries` for those seven sources.
- Anthony Edwards 2023 (`V9mtX4mE8wQ`) returned iframe error 150, time 0, and
  watch-page `UNPLAYABLE`; Taiwan was absent from available countries.
  Only this exact case ID/provider/source URL is hidden.
- Jayson Tatum 2025 and Tyrese Haliburton 2025 have no caption tracks but both
  played successfully. Missing captions are not classified as an embed ban.
  Their separate existing public-caption policy remains unchanged.
- All 18 NBA original URLs returned HTTP 403 and `X-Frame-Options: sameorigin`,
  without a CSP header, during the parallel GET audit at approximately
  2026-09-06 01:24 Asia/Taipei. Those headers describe an access-denied response,
  not necessarily the video player. These cases remain **unknown**, not proven
  nonembeddable, and therefore are not removed under the user's criterion.
- The LeBron source article exposes a legacy official iframe:
  `https://watch.nba.com/embed?autostart=false&id=1310916&mute=true`.
  That published URL redirected to the NBA homepage, which returned 403.
  No guessed embed endpoints, login, or access-control bypass was attempted.

YouTube documents errors 101/150 as the embedded-playback prohibition class:
[official IFrame API reference](https://developers.google.com/youtube/iframe_api_reference#onError).
The concurrent region metadata is the evidence for this case's Taiwan restriction.

## Per-case result

Canonical source URLs and pre-change SHA-256 values for all 26 originals are in
`backups/2026-09-06-embed-audit/manifest.json`.

| Case slug                               | Observation                                               | Website action    |
| --------------------------------------- | --------------------------------------------------------- | ----------------- |
| anfernee-simons-ankle-sprain-2023       | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| anthony-edwards-ankle-sprain-2023       | Confirmed blocked — embed error 150; TW excluded          | Hide exact source |
| anthony-edwards-ankle-sprain-2025       | Unknown — original URL returned HTTP 403                  | Keep              |
| brandon-clarke-achilles-rupture-2023    | Unknown — original URL returned HTTP 403                  | Keep              |
| cj-mccollum-ankle-sprain-2020           | Unknown — original URL returned HTTP 403                  | Keep              |
| damian-lillard-achilles-rupture-2025    | Unknown — original URL returned HTTP 403                  | Keep              |
| danny-green-acl-2022                    | Unknown — original URL returned HTTP 403                  | Keep              |
| dejounte-murray-achilles-rupture-2025   | Unknown — original URL returned HTTP 403                  | Keep              |
| dwight-powell-achilles-rupture-2020     | Unknown — original URL returned HTTP 403                  | Keep              |
| ja-morant-ankle-sprain-2020             | Unknown — original URL returned HTTP 403                  | Keep              |
| jayson-tatum-achilles-rupture-2025      | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| joe-ingles-acl-2022                     | Unknown — original URL returned HTTP 403                  | Keep              |
| kevin-durant-achilles-rupture-2019      | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| kevin-durant-ankle-sprain-2024          | Unknown — original URL returned HTTP 403                  | Keep              |
| kyrie-irving-acl-2025                   | Unknown — original URL returned HTTP 403                  | Keep              |
| kyrie-irving-ankle-sprain-2021          | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| lamelo-ball-ankle-sprain-2022           | Unknown — original URL returned HTTP 403                  | Keep              |
| lamelo-ball-ankle-sprain-2023           | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| lamelo-ball-ankle-sprain-2025           | Playable — real iframe playback advanced beyond 2 seconds | Keep              |
| lebron-james-ankle-sprain-2021          | Unknown — original URL returned HTTP 403                  | Keep              |
| markelle-fultz-acl-2021                 | Unknown — original URL returned HTTP 403                  | Keep              |
| moritz-wagner-acl-2024                  | Unknown — original URL returned HTTP 403                  | Keep              |
| ricky-rubio-acl-2021                    | Unknown — original URL returned HTTP 403                  | Keep              |
| thomas-bryant-acl-2021                  | Unknown — original URL returned HTTP 403                  | Keep              |
| trae-young-ankle-sprain-2021            | Unknown — original URL returned HTTP 403                  | Keep              |
| tyrese-haliburton-achilles-rupture-2025 | Playable — real iframe playback advanced beyond 2 seconds | Keep              |

## Implementation and recovery

`src/data/case-display-exclusions.v1.json` is a source-bound display decision.
Visitor listing, detail-route, related-case, quarterly-update entries, search-index and public selector
projections respect it. `selectReviewCases` and the complete clinical/research
corpus remain unchanged, including the 148 pending follow-up items.

Quarterly update source bytes and original review digest remain intact. The page
labels its original summary as historical and filters displayed case entries and
artifact record IDs, so the historical 26-record count is not presented as the
current visitor-visible count.

Final verification:

- 30 focused unit tests passed across display exclusions, original authoring,
  case selectors and pagination. TypeScript `tsc --noEmit` passed.
- 46 desktop/mobile Chromium browser checks passed for navigation, removal,
  video-first reading and existing player behavior against a clean review build
  from `67cb21a`. Player regression tests use deterministic provider stubs; the
  independent live audit described above is the real playback evidence.
- Full unit suite from `b3eaffe`: 1498 passed, 6 failed, 1504 total. The six
  existing failures are four missing historical `embed-hunt-round2.json` checks
  and two stale pending public review-set binding checks. An earlier sandboxed
  run had local-socket failures; the final permitted run retains only those six
  known release blockers. This is not a passing public release gate.
- Local review preview at `http://127.0.0.1:4321/` (session `35151`) returned
  homepage 200, removed case 404, and search manifest `totalEntries: 25`
  (ACL 7, ankle 11, Achilles 7). Backup and raw source URLs returned 404 in E2E.
- No differences from pre-change `2f8d604` exist under `src/content`, `research`,
  `review`, or the site-governance source. The exact archive and all 26 source
  hashes are verified by the focused tests.

All 26 original JSON files remain in `src/content/cases/`. A separate archive
`backups/2026-09-06-embed-audit/original-cases.tar.gz` and SHA-256 manifest provide
a recoverable copy. Nothing was deleted. Neither archive nor manifest belongs in
`public/` or `dist/`. Restoring visibility is a reviewed change to the display
exclusion; a genuinely different source URL does not inherit this old exclusion.

The 12 newly proposed non-NBA videos were verified separately but are not added
by this existing-case removal change. The earlier frozen public launch policy,
submitted review packages and approvals have not been rewritten to conceal the
new count. Public launch still needs a deliberately revised candidate and its
existing authorization gates.
