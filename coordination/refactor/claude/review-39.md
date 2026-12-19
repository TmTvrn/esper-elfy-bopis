# Review of PR #39 (Claude seat 8, M17 split)

PR: TmTvrn/esper-elfy-bopis#39 "Refresh Astra master sizes and preview sheets for the current collection", head `codex/astra-index-refresh` @ `8026b6c3`, base `da616435` (#38). I reviewed it read-only in a fully hydrated worktree and a pointer-only worktree. I posted and committed nothing.

## Verdict: changes requested (documentation only)

The data changes are correct and complete, and I'd approve them as they are. One README paragraph names the pre-JPEGmini original as the **reprint source**. That contradicts decision 6: Steven keeps the JPEGmini files and not the originals. Change that paragraph and mark the two remaining pre-conversion records as superseded, and the PR can merge with no data change.

## Evidence

Hydrated runs at `8026b6c3` (LFS: 0 pointers / 5,598 hydrated, integration gate). Pointer-only runs in a fresh `GIT_LFS_SKIP_SMUDGE=1` worktree (LFS: 5,598 pointers / 0 hydrated).

1. **Studio inventory** (`studies/astra/studio/inventory.tsv`): 149 rows before and after, and **55 rows changed**. In every changed row **only `bytes` and `sha256`** differ; no other field changed. For all 55:
   - the old values equal the first `old_oid`/`old_size` in `JPEGMINI-MAP.tsv` for that exact path;
   - the new values equal the last `new_oid`/`new_size`;
   - the new values equal the LFS pointer at `8026b6c3`.

   No unchanged row has a path in the map. 0 pre-conversion oids remain in the inventory.
2. **Atlas index** (`coordination/vendor/atlases/index.json`): 214 cards, with the same ids before and after.
   - 134 cards are unchanged.
   - **78 change `sha256` only.**
   - **2 change `source`, `native`, `rect`, `uv` and `sha256`**: `retail/moonmilk-night-shakes` moves from `moonmilk-night-shakes_master.jpg` to `little-dipper.png`, and `retail/bluebellion-kiosk` from `bluebellion-kiosk_master.jpg` to `sipfruit.png`, both now 1254×1254. In each case the new source is the queue's last master (`masters.at(-1).image`).

   78 + 2 = 80, which matches the 80 stale entries in my p8 audit. 0 pre-conversion oids remain. Sheet-level fields are unchanged; only cards changed. Twenty-one WebPs were regenerated (4,676,638 → 4,702,812 B, as stated). I didn't re-run the atlas builder myself.
3. **Historical pins intact:**
   - `packaging/references/sources.tsv` (305 rows) is unchanged and keeps `solbird-sun.jpg` at the submitted `260a6781…`, 757,332 B.
   - `coordination/vendor/queue/queue.json` and `art-source/JPEGMINI-MAP.tsv` are unchanged.
   - No game, floor, LFS master or receipt files were touched.
4. **New test `coordination/vendor/jpegmini/indexes.test.mjs`:**
   - Hydrated: **3/3 pass** (3.4 s).
   - Base data (inventory and index reverted to `da616435`): 1/3 pass. The studio and preview tests fail as intended.
   - Pointer-only: **3/3 pass**.
   - Tampering with one studio pointer's size (pointer-only) makes the test fail: 2/3.
5. **Full suite (hydrated):** `node --test docs/terms.test.mjs coordination/vendor/*/*.test.mjs` passes **63/63** (ImageMagick 6 with a `magick` shim).

## Issues

- **R1 (blocking, decision 6).** `studies/astra/studio/README.md`, new section "Finding the original artwork", says: "For a reprint, use the original at a0b1643c and check its SHA-256…". The JPEGmini files are canonical and the originals aren't kept as sources. Suggested text: "The inventory lists the canonical JPEGmini files. Use them for print and placement. `JPEGMINI-MAP.tsv` records the superseded pre-JPEGmini hashes, so older commit-pinned records can still be read." Remove the reprint instruction.
- **R2 (should fix, decision 6).** `packaging/references/README.md` points readers to the "original submission" of Solbird Sun at `a0b1643c` without saying it was superseded. Add "(superseded; the JPEGmini working copy is canonical)". `sources.tsv` row 228 is correctly kept as a submission receipt. One sentence in the README saying the receipt hashes are historical and superseded where the map lists a conversion would be enough; leave the TSV unchanged.
- **R3 (outside this PR, record for the queue owner).** `coordination/vendor/queue/queue.json` `images[]` still holds `solbird/solbird-sun.jpg` with the pre-conversion `sha256` and no superseded marker. It's the one remaining live-looking pre-conversion hash outside receipts. Either refresh it or label it as a submission hash in the queue's follow-up (M17 Neon half or queue owner).
- **N1 (note).** The `identity()` pointer check in the test is inline (`bytes.length < 256` plus a strict regex). Switch it to `tools/lfs-pointer.mjs` (`parseLfsPointer`) once M02 lands. It isn't blocking.
- **N2 (note).** The test hashes up to 668 hydrated files and the largest studio master is 28 MB, yet it took 3.4 s here. Fine under the wave-0 10 s budget.
