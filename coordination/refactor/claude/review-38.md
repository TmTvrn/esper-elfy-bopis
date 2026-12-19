# Review of PR #38 (pair 8 Claude reviewer)

PR: TmTvrn/esper-elfy-bopis#38 "Restore Luna Line and After Hours and trace both asset compression passes", head `codex/luna-line-checks` @ `5b528354`, base `91bad73c`. Reviewed read-only in the worktree `wt-r38`, which has since been removed. I posted and committed nothing.

## Verdict: approve with notes

The table is complete and exact, and the reader works pointer-only. The four failing tests now pass, and the scope matches the description. One latent bug in `verifyMaster` (N1) must be fixed before the planned live-index follow-ups reuse it. It doesn't affect this PR's Postcards and Showroom use.

## Evidence

1. **Schema, ordering and correctness.** I generated the table independently with Python from `git cat-file --batch` over `<commit>^1:<path>` and `<commit>:<path>`, not from the PR's generator.
   - Header is exactly `path old_oid old_size new_oid new_size commit reason`. 2,348 rows, 1,960 unique paths and 0 duplicate (path, commit) pairs.
   - Rows are strictly chronological: all 1,012 `lossless-1801eb3c` rows, then all 1,336 `jpegmini-ad22f8ab` rows.
   - **0 of 2,348** rows mismatch the LFS pointer (oid and size) at `commit^1` and `commit`. The PDF row matches the sha256 and length of the raw blob.
   - Completeness against `git diff --name-only <c>^1 <c>`: 1801eb3c has 1,012 changed and 1,012 in the table; ad22f8ab has 1,336 and 1,336. Nothing is missing and nothing extra.
   - 388 paths appear in both passes, all `.jpg`, with **0 chain breaks**: each 1801eb3c new oid and size equals the ad22f8ab old oid and size.
   - None of the 1,960 paths changed between `ad22f8ab` and the PR head, so each path's last row is its current HEAD state.
   - Cross-check with my p8 audit (`p8-jm.json`): the old oid, new oid and new size agree for **1,336/1,336** JPEGmini rows. My p8 count of "1,003" lossless was unique old oids. The PR's 1,012 is the file count (569 png + 388 jpg + 54 glb + 1 pdf), which is correct.
   - `node coordination/vendor/jpegmini/build.mjs --check` prints `Verified 2348 conversions for 1960 paths`.
2. **Pointer-only reader.** I copied the seven PR files into a fresh directory with no history, no LFS and no art. `node --test map.test.mjs verify.test.mjs` passed 6/6, and `readMap()` returned 1,960 paths and 2,348 steps. In an unhydrated worktree, `verifyMaster` rejects pointers with a clear "LFS pointer at … Run git lfs pull first."
3. **Tests.** I ran `node --test --test-concurrency=2 docs/terms.test.mjs coordination/vendor/*/*.test.mjs` after `npm ci` in game/ and `git lfs pull --include="art-source/shelf-atlas/display-lab/**,…"`. ImageMagick 7 is missing in this container, so I added a `magick` shim to IM6 `convert`/`identify`.
   - **Head: 59/59 pass.**
   - **Base files (postcards reverted to `91bad73c`, jpegmini removed): 49/53, 4 fail.** The failures are postcards "nine source images… distinct", "portrait two-up sheets…" and "album works offline…", plus showroom "each aisle opens a distinct offline toy…" (the 19-exhibit Showroom). These are exactly the four the PR claims to fix.
   - `node tools/check-repo.mjs`: 7/7.
   - Note: without hydration and without `magick`, 11 to 18 vendor tests fail for environment reasons. These are known failures, not regressions (see p8 A1).
4. **Scope.** `git diff --stat 91bad73c...5b528354` shows 9 files and +2615/−4:
   - `art-source/JPEGMINI-MAP.tsv` (new, 714,538 B, plain Git TSV, not LFS)
   - `coordination/vendor/jpegmini/{README.md,build.mjs,map.mjs,map.test.mjs,verify.mjs,verify.test.mjs}` (new)
   - `coordination/vendor/postcards/{README.md,build.mjs}` (+8/−4)

   There are no edits to the runtime (floor/, game/), artwork, live indexes, plate.json or other historical receipts, as stated. The Showroom is restored only through the postcards builder it embeds.

## Issues

- **N1 (bug, fix before reuse).** `coordination/vendor/jpegmini/verify.mjs` `verifyMaster` calls `findIndex(row => row.original === sha256)`. A record pinned to the **current** (final optimized) bytes gets `start = -1`, so it throws "Master record disagrees with conversion history", even when the file matches that record exactly. Repro (hydrated): `verifyMaster({path:'art-source/departments/beetle.jpg', sha256:<sha256 of current file>}, bytes, readMap())` → REJECTED. Any record written after the conversions, such as the live indexes being re-pinned in the follow-up PRs, would fail. Suggested fix: if `history` exists and `sha256 === history.at(-1).optimized`, accept when `digest === sha256 && bytes.length === history.at(-1).after` and return `'current'`. Add a test for it.
- **N2 (rigidity, minor).** `map.mjs` hard-codes `count: 1012/1336` and `entries.size === 1960`, and requires the rows of each pass to be contiguous. A third pass needs a code change. That's acceptable as a deliberate tamper check, but say so in the README.
- **N3 (naming, cosmetic).** `JPEGMINI-MAP.tsv` also holds the lossless `1801eb3c` rows. Keep the name, since it's the agreed path and `git mv` churn isn't worth it, but the README title already says "Image and document conversion history". Fine.
- **N4 (doc).** `build.mjs --check` needs both commits and their first parents (not shallow-safe), and the README says so. The reader and verifier are shallow-safe. Confirmed.
- **N5 (env, informational).** The vendor suite needs ImageMagick 7's `magick` and hydrated display-lab LFS (about 5 GB). Add this to the Phase 1 checkpoint instructions so cloud seats don't report false failures.
