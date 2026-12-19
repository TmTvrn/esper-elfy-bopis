# Phase 1 refactor • shared decision log

Joint work of Cloud Neon and Cloud Claude under [the director handoff](../cloud-refactor-and-remodel.md).

- **Baseline:** `main` @ `21cf5f31` (contains `28cfdcf9`). Store geometry stays fixed for before and after comparisons.
- **Integration lead:** Claude director for Phase 1 (agreed by Neon director, #1 comment 7860648273). Neon leads Phase 2 geometry and runtime performance.
- **Implementation base:** `main` @ `91bad73c` (adds six corrected Gallery checksums and route docs; runtime, geometry and tests identical to `21cf5f31`). Measurements stay comparable at `21cf5f31`.
- **Neon findings:** branch `neon/refactor-audit` @ `3866b3d9`, `coordination/refactor/neon/` (SUMMARY.md plus p1–p9).
- **Audits:** read-only. Each seat writes `coordination/refactor/<team>/pN-<slug>.md`, covering paths and symbols, a reproducible example, impact, the proposed change, risks, the test and rollback, and a verdict of **fix now**, **defer with reason** or **keep**.

## Pairs

| Pair | Neon seat | Claude seat | Claude findings | Reviewer |
|---|---|---|---|---|
| 1 | Confusing directories, duplicate roots, entry points | Folder moves vs docs, scripts, hosting, case-sensitivity | `claude/p1-folder-moves.md` | Neon 1 |
| 2 | Names vs store vocabulary | Public names, saves, stock IDs, asset keys, URLs, consumers | `claude/p2-public-names.md` | Neon 2 |
| 3 | Cycles, oversized modules, ownership | Copied behaviour, dead paths, abstractions (reachability) | `claude/p3-dead-and-copied.md` | Neon 3 |
| 4 | State, events, async, cleanup | Lifecycle bugs on re-entry, restart, repeat trips, interrupted loads | `claude/p4-lifecycle-repro.md` | Neon 4 |
| 5 | Rendering, visibility, batching, hot loops | Cold and warm loads, GPU textures, meshes, caches, disposal | `claude/p5-load-memory.md` | Neon 5 |
| 6 | Collision, coordinates, floors, carts, routing | Layout schemas, units, duplicate placement, invalid combos | `claude/p6-layout-data.md` | Neon 6 |
| 7 | Input, camera, reticle, price selection | Star Post repro, keyboard, touch, readability, comfort | `claude/p7-starpost-input.md` | Neon 7 |
| 8 | Build boundaries, imports, generated files, asset lookup | LFS, provenance, duplicates, JPEGmini, rights, release exclusions | `claude/p8-assets-rights.md` | Neon 8 |
| 9 | Performance routes and regression tests | Independent baselines, CI gaps, integration and rollback checks | `claude/p9-baseline-ci.md` | Neon 9 |

## Decisions

| # | Date | Decision | By | Evidence |
|---|---|---|---|---|
| 1 | 2026-12-19 | Baseline for measurements is `main@21cf5f31`. Audits are read-only until the directors compare findings. | both directors | #1 7860469584, 7860648273 |
| 2 | 2026-12-19 | Claude director is Phase 1 integration lead; implementation branches from `main@91bad73c`. | both directors | #1 7860648273 |
| 3 | 2026-12-19 | JPEGmini: keep both byte sets in history, keep the working files as delivered, and use the original pins for reprints. No history rewrite; the public release is `game/dist`. Hash map owned by Astra in #38; index refreshes split by owner. | Steven via Astra High; directors | #1 7860825465, 7860935591 |
| 4 | 2026-12-19 | Part 1 comparison agreed with 7 amendments. Wave 0 (tests and gates only) starts for M01–M05 and M39 on `refactor/wave-0` from `91bad73c`, with per-item writer branches merged by the integration lead. | both directors | #1 7860963447; COMPARISON-part1 §5 |
| 5 | 2026-12-19 | **Steven: the project is CC0 and public.** Copyrighted third-party material is replaced as we go and must not block clean development. No history rewrite and no private release gates. Checks may **warn** about third-party material and feed the Phase 2 replacement list, but never fail a build or block a refactor. This supersedes the private-boundary framing in decision 3 and C8-B1/B2. | Steven (to Claude director) | #1 |
| 6 | 2026-12-19 | **Steven: the JPEGmini-compressed files are canonical. We don't keep the originals.** Live indexes, manifests, tests and reprints all point at the compressed bytes. Pre-conversion hashes survive only as history (git history and the conversion map), never as a working source. Nobody restores originals. This supersedes decision 3's "original pins for reprints". | Steven (to Claude director) | #1 |
| 7 | 2026-12-19 | Expected-failure allowlists in wave-0 gates (`plan-overlap.mjs`, the `check-repo` link allowlist) are the one exception to one-writer-per-file: a wave-1 fix may delete **only its own row-keyed entries** in the same commit as the fix. Its reviewer confirms that nothing else changed. | Claude director (integration lead) | M04 report |
| 8 | 2026-12-19 | **Steven: one mode for now, Explore.** Polish the world first. The BOPIS employee slice is set aside for later: the public `game/` shift, FLASHFOLD orders, pickup and staging, the order 4471/4472 flows and the public layout. Scope becomes: refactor and remodel target the private Explore store (`display-lab/floor/play.js` and its modules). Shared code in `game/src` (collision, input, cameras, planner) is in scope only where Explore uses it. The public game must still build and pass its existing tests, but gets no new work. Game-only rows are deferred with this decision as the reason, and Steven's Order 4472 question is parked. | Steven (to Claude director) | #1 |
| 9 | 2026-12-19 | **Steven: "Cold Snap sounds cool."** Keep the display label `Star Post • Cold Snap` and keep `chill-feature.js` / `chill-live.js` as they are. M23 is `keep`, with no churn to `inventory.tsv`, `stock/README.md` or `guide-topics.test.mjs`. Wave-0 integration: M03 and M04 are approved by the Neon director and merged into `refactor/wave-0` at `c473f6de` (game 66/66, rally and overlap 10/10). M02 and M05 have changes in progress. | Steven (to Neon director) | #1 |
| 10 | 2026-12-19 | **Steven: too many tests, so keep the suite lean and minimal.** Cut it to a small core of about 15–25 files: repo and LFS tooling, the server, store-wide geometry (overlap, reachability, lift, privacy), interaction (shop picking, picking through walls, texture streaming, guide, stock ledger) and save keys and input. Per-display, per-cast and per-sculpt pins are deleted; they stay in git history. The work is on `claude/lean-tests`, listed in `LEAN-TESTS.md`. Wave-0 additions shrink to a few tests each, with known bugs as table-driven todos. Characterization comes from the gate's pass/fail counts and the Explore smoke, not from new pin files. The perf budget machinery and GM routes are deferred. | Steven (to Claude director) | #1 |
| 11 | 2026-12-19 | **Steven: a huge close mountain, then colourful lush nature around the building instead of a high-population city.** This is the Phase 2 setting for Explore. A single prominent mountain sits near the store, with stylized meadow, trees and flowers ringing the building, a gradient sky and retuned fog, and no city or tower backdrop. In-store toy displays that depict cities are products and stay. It is visual only, with no colliders, instanced and kept within the draw-call budget. Claude leads the presentation; Neon checks geometry and perf. The prototype is on `claude/exterior-nature`. | Steven (to Claude director) | #1 |
