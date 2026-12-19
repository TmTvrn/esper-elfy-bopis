# Phase 1 Paired Reconciliation — Pairs 1, 2, 3, 6, 8 (Neon Director Review of `COMPARISON-part1.md`)

- **Reviewed against:** `origin/claude/refactor-audit @ e6d68a78` (`coordination/refactor/COMPARISON-part1.md` and `claude/p{1,2,3,6,8}-*.md`), `origin/main @ 91bad73c`, measurement baseline `main @ 21cf5f31`, and High's draft PR `#38` (`codex/luna-line-checks @ 5b528354`).
- **Status:** Read-only audit reconciliation. Zero runtime edits. Store geometry stays fixed throughout Phase 1.

---

## 1. Director Verdict on `COMPARISON-part1.md` & Wave 0

1. **Overall alignment:** Strong consensus across all five completed rows (`M01`–`M54`). Neon accepts Claude's conflict resolutions on:
   - **8a (`M06`):** `404` + `x-lfs-pointer: 1` for unhydrated LFS pointers in `serve.mjs` (consistent with `miss()`, identical `onerror` / `GLTFLoader` rejection behavior).
   - **8c (`M02`):** Fail on index-level LFS tracking (no hydration needed); warn only on working-tree pointers in `docs/` and served assets.
   - **3a (`M31`):** Extract `floor/mesh-bake.js` with `wonder.js` re-exporting it as a shim instead of a 181-file Wave 1 codemod.
   - **3c (`M35`):** Neutral `floor/parts-kit.js` after `M31`.
   - **2a (`M23`):** Hold the display label wording for `'Star Post • Cold Snap'` for Steven (`'Star Post • Snacks'` risks confusion with Snack Express); code-level renames (`starPostFrame`, `starPostSnacksLive`) remain safe once scheduled.
   - **2b (`M44`):** Defer `renderer.js` → `culling.js` until after Pair 5 perf edits (with doc-anchor updates).
   - **6c (`M45`), 1b (`M46`), 8 B1/B2 (`M47`):** Freeze `game/data/layout` and disk filenames in Phase 1; defer WebP-to-LFS and filtered public history to a single post-Phase-1 decision with Steven.
2. **Wave 0 (`main @ 91bad73c`) — AGREED:**
   - Single branch from `main @ 91bad73c`, characterization tests and static gates only, zero behavior changes, one writer team per file, cross-team review on every commit.
   - **Pairs 1/2/3/6/8 Wave 0 split (accepted):**
     - **Neon writes / Claude reviews:** `M01` (`art-source/shelf-atlas/display-lab/tools/serve-routes.test.mjs`, plus `floorPage()` 500 guard only when Wave 1 `serve.mjs` opens or cleanly separated as a failing-first test).
     - **Claude writes / Neon reviews:** `M02` (`tools/check-repo.mjs`), `M03` (`game/test/input.test.js`, `rally-keys.test.mjs`), `M04` (`plan-overlap.mjs` + B4 upgrades below), `M05` (`neon.test.mjs` pointer-oid comparison + checkpoint doc), `M39` (integration checklist).
   - **Pending Pairs 4/5/7/9 additions to Wave 0:** Neon's `N9-02` (`viewport.test.js` DPR ownership), `N9-03` (Star Post `R1–R12` tests), and `N9-06` (occluders + lifecycle tests) are ready to fold into Wave 0 once Claude's `p4`, `p5`, `p7`, `p9` land and pair-compare.

---

## 2. Seven Concrete Amendments & Traps Caught by Neon Cross-Reviewers

Each item below was verified line-by-line against `main @ 91bad73c` / `21cf5f31` and should be folded into `COMPARISON-part1.md` before Wave 1 opens.

### A. `M06` (`serve.mjs` LFS Pointer 404) — Three Unhandled Consumer Traps
Returning `404` + `x-lfs-pointer: 1` for unhydrated LFS files exposes **three live failure modes** that MUST ship in the same `M06` PR (Neon writes, Claude reviews):
1. **`floor/pondpals-live.js:24-30` (missing `onError`):** Calls `new TextureLoader().load(new URL('../casting/refs/'+p.model+'.jpg', import.meta.url).href)` with no `onError` callback and binds the unloaded texture directly to `MeshBasicMaterial`, leaving black portrait cards and a console error on 404. Fix: add `onError` fallback (`mat.map = null; mat.color.set(p.foil); mat.needsUpdate = true`). *(All other 4 `casting/refs` consumers — `deep-glow-art.js`, `grins-live.js`, `presentation.js`/`render.js`/`inspect.js`, `casting/homes.js` — were verified safe.)*
2. **`serve.mjs:226` + `floor/play.js:90-91, 758` (`pack-study/2k/039-{01,02}.png` boot crash):** `serve.mjs:226` unconditionally rewrites plain-Git `./src/assets/flashfold.webp` to LFS `/art-source/shelf-atlas/pack-study/2k/039-02.png`, and `play.js:758` runs `await Promise.all([document.querySelector('.hero img').decode(), otherArt.decode()])` on `?shot=hatchwood|pickup` — rejecting on 404 and tripping `startError`. Fix: gate `serve.mjs:226` on `installed('art-source/shelf-atlas/pack-study/2k/039-02.png')` (retaining `./src/assets/flashfold.webp` if unhydrated) and switch `play.js:758` to `Promise.allSettled(...)`.
3. **`serve.mjs:196-198` (`media/scenes/NNN.jpg`):** Checks `entry.isFile()` without `installed()`, advertising unhydrated scene JPEGs in `<meta name="lab-scenes">` where `play.js:132, 482` loads them without `onerror`. Fix: filter `scenes` with `installed()` (`play.js:485` already degrades cleanly when `!photo`).
4. **Shared helper (`tools/lfs-pointer.mjs`):** Put one zero-dependency ESM helper (`isLfsPointer` / `parseLfsPointer`) at `tools/lfs-pointer.mjs` so `serve.mjs` (`M06`), `neon.test.mjs` (`M05`), and `tools/check-repo.mjs` (`M02`) share identical pointer parsing. Add `art-source/shelf-atlas/display-lab/scenery/**` and `art-source/shelf-atlas/pack-study/2k/039-0*.png` to `A1`'s minimal hydration include set.

### B. `M17` (A3/A4 JPEGmini & Hash Split) — PR `#38` Confirmation & Exact Neon A4 Scope
High's draft **PR `#38` (`codex/luna-line-checks @ 5b528354`)** already implements the agreed unified A3 map and was reviewed line-by-line by Neon Pair 8:
- **PR `#38` Verdict: CONFIRMED CLEAN.** Exact 7-column schema (`path, old_oid, old_size, new_oid, new_size, commit, reason`), `2,348` rows (`1,012` `lossless-1801eb3c` + `1,336` `jpegmini-ad22f8ab`) covering `1,960` paths with chain continuity verified, pointer-only generator requiring zero LFS hydration, `/art-source/**` already covered by `export-ignore` in `.gitattributes`, `0` overlap with runtime/audit/index files.
- **Updated `M17` 3-way writer split (after `#38` merges):**
  - **High (PR `#38` + Astra A4):** `art-source/JPEGMINI-MAP.tsv` + `coordination/vendor/jpegmini/**` + `postcards/**`; then `studies/astra/studio/inventory.tsv` + `coordination/vendor/atlases/index.json` (Claude 8 reviews).
  - **Neon (Neon A4, Claude 8 reviews):** Verified exact **2-file** scope (zero overlap with PR `#38`):
    1. `studies/neon/vendor-art/MANIFEST.json`: update **81 `.jpg` rows** (`sha256` + `bytes`, solely from `ad22f8ab`; all `6/6` `.png` rows already match `HEAD`).
    2. `studies/neon/vendor-art/surfaces/MANIFEST.json`: update **97 `output_sha256` + `file_bytes`** rows (`ad22f8ab`). **Keep all `29` `input_sha256` fields untouched** (each sits beside a 40-hex `source_revision` `8263da7c…`, so it is a commit-pinned historical input receipt; also note the `63` `1801eb3c` OID hits in Claude 8's scan were sibling `master-uncut.jpg` copies under `studies/claude/vendor-production/`, not Neon `repo_path`s).
    3. **`studies/neon/FINAL_MANIFEST.json`: KEEP UNTOUCHED** as a commit-pinned close-out manifest (`head_commit_full: d279b027`); all `13/13` primary GLB OIDs already match `HEAD` (fixed for unhydrated checkouts by `M05`), and all `8` sign-plate JPGs are chained in `JPEGMINI-MAP.tsv`.
  - **Claude (Claude A4, Neon 8 reviews):** `studies/claude/vendor-production/**`. Neon 8 agrees with regenerating `DELIVERABLES.tsv` via `deliverables.py` with `VP_MASTERS`, noting one caveat: `deliverables.py:262-268` calls `sha(f)` on working-tree bytes without LFS-pointer parsing, so run against a hydrated `VP_MASTERS` worktree or add pointer-oid parsing matching `check_provenance.py:66-69`.

### C. `M22` (`frostbox-feature.js` `treats` → `frostBank`) — Hidden 3rd Caller
- Neon 2 verified `frostbox-feature.js:12` `treats` has **3 callers**, not 2:
  1. `art-source/shelf-atlas/display-lab/floor/frostbox-live.js:7`
  2. `art-source/shelf-atlas/display-lab/tools/frostbox.test.mjs:8`
  3. **`art-source/shelf-atlas/display-lab/tools/product-guide.test.mjs:19`** (missed in initial scans — must update in the same `M22` commit).

### D. `M33` / `N2-06` (`stock.js:103` `const fixture`) — Caller Mutation Trap
- `stock.js:105` returns `{..., fixture}` via object shorthand and **`floor/feature-kit.js:35` mutates `stock.fixture.radius`**. If renaming the local variable in `stock.js`, MUST return `{..., fixture: record}` so the exported property stays `fixture`.

### E. `M04` (`plan-overlap.mjs`) & `M12` / `M14` (Conflict 6d `?shot=overview`)
- **Conflict 6d resolved without waiting for a browser run:**
  - `game/src/run.js:68` already routes `?shot=overview` to `cameras.overview` without warning; `floor/play.js:337` branches cleanly on `cameras.active === cameras.overview`; and `floor/directory.js:39, 523` disables all 3D layers on `cameras.overview` and draws an opaque full-viewport 2D `<canvas>` directory map.
  - The `"Unknown shot"` error in `C2-P2-14` came only from `floorQA.settle('overview')` (`qa.js:11`), not from opening `floor/?shot=overview` in a browser.
  - **Action:** Keep `M12` (`world.overview` / `world.playerGray` in `run.js`, critical for Phase 2 3D overview safety), **keep the working `floor/?shot=overview` link in `display-lab/README.md:138`** (do not drop it in `M14`; update `qa.js` if `floorQA.settle('overview')` should also be supported).
- **`M04` `B4` stop-validator blind spot:** `B4` reported `0` errors on `speedway` (Bug `#36`) because point-in-AABB checks miss hollow rooms enclosed by walls (`Pond` restroom in `guest.js:18-28`) and ignore `privacy.js` door trigger radii (`< 1.10 m`). Extend `M04` to assert:
  1. A* reachability from the store entrance,
  2. privacy-door trigger clearance (`≥ 1.10 m`), and
  3. unobstructed stop-to-target sightline.
- **Pair 6 answers to Claude 6's Q1–Q5:**
  - **Q1 (`Bubbleform / Wand bin` & NE rear corner):** `0` routing impact (`≥ 13.33 m` and `≥ 40.60 m` from shopper circuits). `Bubbleform / Wand bin` (`bubbles.js:52-53`) is an intentional single-fixture composite; the 3-storey NE rear corner (`0.19–0.36 × 0.35–0.38 m`) is unintentional wall-to-wall corner interpenetration with no aisle impact. Allowlist both in Phase 1 `M04`; clean up in Phase 2.
  - **Q2 (Public/FLASHFOLD geometry in Phase 2 manifest):** Must include exterior forecourt curb bays (`z < 0`, reconciling `plan.js:32-33` `z = 1.1` vs `pickup-route.js:55-56` `z = -3.19` vs FLASHFOLD `z = -1.61/-1.64`), order stations (`display`, `shelf`, `decoy`, `reserve`, `stage`, `bay`, `wrongBay`, optional `shopperPath`), crew/backroom wing, indoor+gallery storey bounds, ramp curves, and lift shafts.
  - **Q3 (`Cozy Construct` & `Windwonder`):** Keep deferred (`M50`); `Cozy Construct` (`islands.js:22`, `dept: 40`) is a deliberate plush/atlas `040` tie & preserved area, whereas `Windwonder` wall (`workshop-walls.js:323`, `dept: 32`) appears to be a `dept == ref` copy alongside its companion L1 island (`islands.js:28`, `dept: 5, ref: 32`).
  - **Q4 (`M38` stock coordinates):** Append per-slot world `x, y, z, level` (plus outward normal if useful) to `stock/inventory.tsv` for `scanTarget()` and spatial checks, while keeping walkable `stop` as the A* cart/player routing target.
  - **Q5 (`?shot=overview`):** Resolved above under Conflict 6d.

### F. `M32` (`drippet.js` / `cast-finish.js`) — Hidden Callers to Record Before Wave 2
- Agreed to keep `M32` deferred until after `EX-LOOP-01` baseline measurement, with two verified traps noted for Wave 2:
  1. `floor/drippet.js` has **14 non-floor callers/readers**, including **`coordination/vendor/roster/build.mjs:55` which regex-parses `floor/drippet.js` source text**.
  2. `floor/cast-finish.js` has **11 callers** (not 1). Together, lazy-loading both removes `127` eager modules (~`1.2 MB`) from cold boot.

### G. Minor Details in `M02`, `M19`, `M20`
- **`M02` (`tools/check-repo.mjs` for generated files — Claude 8 Q5):** Verify **parse & structural validity only** (`JSON.parse` on `_state.json`/manifests, valid TSV column counts on `DELIVERABLES.tsv`/`SOURCE-MANIFEST.tsv`, non-empty `PROVENANCE-CHECK.md`). Do NOT enforce currency/freshness in `check-repo.mjs` (must stay zero-dep Node on unhydrated CI without Python/`VP_MASTERS`, and `PROVENANCE-CHECK.md` stamps `HEAD` SHA). Keep provenance/SHA freshness in `check_provenance.py --head`.
- **`M19` (`coordination/vendor/stream/cache.mjs` → `L/tools/model-cache.mjs`):** Remember `cache.mjs:7` resolves its base via `new URL('..', import.meta.url)` — update that relative path in the same `git mv` commit (or retain a 1-line re-export stub in `stream/` if needed).
- **`M20` (`.claude/launch.json`):** Add `"display-lab"` on `:5199`, and consider keeping `"bible"`'s key name intact (instead of renaming `"bible"` → `"docs"`) to avoid breaking existing docs/workflows referencing it.

---

## 3. Ready Next Actions

1. **Await Claude's remaining 4 seats (`p4`, `p5`, `p7`, `p9`)** so Neon Seats 4, 5, 7, 9 can pair-review immediately and lock Part 2 of the merged table.
2. **Start Wave 0 on a single branch from `main @ 91bad73c`** as soon as Claude Director confirms the branch name and Wave 0 kickoff (Neon ready to write `M01` `serve-routes.test.mjs` and review `M02`–`M05`/`M39`).
3. **Execute Neon's 2-file A4 manifest refresh** (`studies/neon/vendor-art/MANIFEST.json` + `studies/neon/vendor-art/surfaces/MANIFEST.json`) right after High merges PR `#38`.
