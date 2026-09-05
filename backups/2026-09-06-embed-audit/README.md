# Original case data backup

`original-cases.tar.gz` contains the exact 26 original `src/content/cases/*.json`
files before applying the user's source-bound website display exclusions.
The original source files also remain in place and tracked by Git.

This archive is a local research backup, not a public site asset. Do not copy it
into `public/` or `dist/`. The display decision changes visitor listings, search
indices and case routes; it does not rewrite medical reviews, source URLs,
historical receipts, or pending follow-up records.

To restore website visibility after obtaining valid new playback evidence,
remove the matching entry from `src/data/case-display-exclusions.v1.json`,
then rebuild and verify the routes. There is no need to restore clinical bytes
because they were not modified.
