# Cloud Neon Director — Phase 1 Consolidated Audit Summary (`main` @ `21cf5f31`)

All **9 Neon Cloud subagents (Seats 1–9)** completed independent, strictly read-only audits across both Private Explore Store (`art-source/shelf-atlas/display-lab/floor/play.js`) and Public Game (`game/src/` + `game/data/layout/`) on synchronized `main` @ `21cf5f31`. Zero runtime files were modified.

> **Baseline Update Note:** After our read-only audit started on `21cf5f31`, High merged PR `#37` onto `origin/main` at **`91bad73c`** fixing the 6 `gallery-glass.test.mjs` JPEGmini metadata hashes (zero JS/layout changes). Neon Director proposes rebasing the Phase 1 implementation branch onto `91bad73c` so `display-lab/tools/*.test.mjs` starts `0` failures (`2,276/2,277` pass, 1 expected local-photo skip).

---

## 1. Seat Reports Index

| Pair | Neon Audit File | `fix now` | `defer` | `keep` | Top Headline Finding |
| :-: | :--- | :-: | :-: | :-: | :--- |
| 1 | [`p1-directories-entries.md`](p1-directories-entries.md) | 7 | 7 | 4 | `serve.mjs` trailing-slash 404s & inverted `coordination/vendor/stream/cache.mjs` dep; orphan `data/`; single-file `game/src/app/loop.js`; `Honeycap.jpg` basename collision |
| 2 | [`p2-naming-vocabulary.md`](p2-naming-vocabulary.md) | 5 | 3 | 2 | `'Star Post • Cold Snap'` → `'Star Post • Snacks'`, `Chimepuff Cookies` & `frostBank`, `floor/renderer.js` → `floor/culling.js`, 7 colliding `*-live.js` fn names, `critter-160/180` vs `roster.tsv` |
| 3 | [`p3-cycles-ownership.md`](p3-cycles-ownership.md) | 9 | 5 | 2 | `0` file-level cycles across 965 files; P0 splits: `wonder.js` → `mesh-bake.js` (181 callers), `drippet.js` → lazy `cast-registry.js` (103 eager imports / 1 MB), 762-LOC `play.js` |
| 4 | [`p4-state-lifecycle-cleanup.md`](p4-state-lifecycle-cleanup.md) | 9 | 4 | 7 | 14 leaked `Keyboard`/`PointerLook` listeners, missing Explore `webglcontextlost`/`dispose()`, `LabScene` `AbortController`/retry, lazy `ShiftView`, `Promise.all` cascade aborts |
| 5 | [`p5-rendering-visibility-loops.md`](p5-rendering-visibility-loops.md) | 9 | 1 | 1 | `viewport.js` 2× DPR clobber (4× Retina pixels), 49 untracked roots + 11 off-screen GPU uploads, `213` `DoubleSide` solid GLBs + 32 `onBeforeCompile` shaders, `visibility.js:69-72` 4-line const-`x` fix, ~220–240 atrium draws in `LabScene`, `drawHall` 72/72 turn repacks |
| 6 | [`p6-collision-coords-routing.md`](p6-collision-coords-routing.md) | 6 | 4 | 1 | Unified Phase 2 Store Placement Manifest (no graybox translation); 3 geometry-safe P1 fixes: Bug `#36` Motor Pool + Ladder Track privacy leak, `Express 01` `-59.1 mm` clip, **Order 4472 racing shopper walking through `Starline` & `Rail`**; `~15 MB` `floorPlanner` bloat |
| 7 | [`p7-input-camera-picking.md`](p7-input-camera-picking.md) | 7 | 2 | 2 | `#27` blueprint verified (`0` drift; `Mintkind` bottom tin `216/216` PASS); **`204` pick-through-wall figure/billboard hits** in `figure-aim.js`/`inspect.js`; `#visitor-help` `Escape`/`PageDown` leaks; `free`-mode lock-click accidental `scan` |
| 8 | [`p8-build-imports-assets.md`](p8-build-imports-assets.md) | 6 | 1 | 1 | **`serve.mjs` serves raw Git LFS pointers as HTTP 200 images/GLBs** (`1,025` raw pointers in repo), symlinked-root 100% 404 bug, `check-repo.mjs` public-boundary/LFS blind spots, 130 duplicated `registerHooks` test shims |
| 9 | [`p9-perf-routes-baseline.md`](p9-perf-routes-baseline.md) | 8 | 1 | 1 | `21cf5f31` baselines (`game` 65/65, `check:repo` 7/7, `display-lab` 2,270/2,277); collision-verified cold/warm routes `EX-LOOP-01` & `GM-LOOP-01`; 5 `< 10 s` characterization tests to land FIRST |

---

## 2. Ranked Phase 1 Execution Priorities (Blockers & Measured Bottlenecks First)

### Wave 0 — Characterization Tests & Hygiene Gates First (Zero Behavior Change)
1. `N9-02` `game/test/viewport.test.js` (DPR ownership), `N9-03` Star Post `R1–R12` tests (`post-shop.test.mjs`), `N9-06` `visibility-occluders.test.mjs` & `lifecycle-and-assets.test.mjs`, `N1-01`/`N8-01` `serve-routes.test.mjs`, `N9-01` `tools/perf-route.mjs` + `?qa=1` `qa.js` telemetry (`EX-LOOP-01` / `GM-LOOP-01`).
2. `N8-04`/`N1-06` Extend `tools/check-repo.mjs` with `checkPublicBoundary()`, `checkDisplayLabSyntax()`, `checkLfsPointers()`, fix `fits/render.html:4`, add shared `display-lab/tools/three-loader.mjs` (`N8-06`).

### Wave 1 — P0 Blockers & High-Impact Runtime/Perf Fixes (Store Geometry Fixed)
1. **Issue `#27` Star Post Price Selection (`N7-01`):** 5-file / ~35-line fix (`post-stock.js:26-33`, `chill-live.js`, `shop.js`, `post-packs.js:125`, `inspect.js` + `product-guide.js:46-47`).
2. **Retina 2× DPR Clobber (`N5-01` / `N3-07`):** Pass `maxPixelRatio` through `runGame` → `fitToWindow()`.
3. **`serve.mjs` LFS Pointer `503` + Symlink `realpathSync` + Trailing-Slash Redirects + Regex Allowlist (`N8-01`, `N8-02`, `N8-05`, `N1-01`):** Stop serving raw LFS pointers as HTTP 200 images/GLBs; fix symlinked checkouts & directory 404s.
4. **4-Line `visibility.js:69-72` Constant-`x` `opaqueBacks` + Pick-Through-Wall Fix (`N5-04`, `N7-02`):** Unlock N–S occluders (`0` false culls) and stop `figure-aim.js`/`inspect.js` from picking `204` figures & Bay 21/31 through `Staff wall`, `Front` wall, and `Column`s.
5. **Off-Screen Hot-Loop & Render Bottlenecks (`N5-02`, `N5-03`, `N5-05`, `N5-06`, `N5-08`, `N5-09`):** Gate `49` untracked roots & `11` off-screen GPU buffer uploads (incl. F2 `twill.js` `72.4 KB/frame`); consolidate `32` `onBeforeCompile` sculpt shaders + `FrontSide` on verified closed GLBs; zone-merge `LabScene` `solidMat`/`LabelAtlas` (~220–240 fewer atrium draws); replace `drawHall` 72/72 turn repacks with static sector chunks; tighten `addVendors` `32 → 18 m` & drop `alphaToCoverage`; remove sync `glReadPixels` in `figure-preview.js:80` & cinema `needsUpdate` hitch.
6. **Geometry-Safe Gameplay & Lifecycle Bugs (`N6-02`, `N6-03`, `N6-04`, `N4-01`, `N4-02`, `N4-03`, `N4-04`, `N4-05`, `N4-06`, `N7-03`):** Fix Bug `#36` (`Motor Pool` + `Ladder Track` privacy door), `Express 01` `-59.1 mm` clip, Order 4472 racing shopper walking through `Starline`/`Rail`, `Keyboard`/`PointerLook` 14 leaked listeners, Explore `webglcontextlost`/`dispose()`, `LabScene` `AbortController`/retry, lazy `ShiftView`, hidden `#hud`/DOM churn, `Promise.allSettled`, `#visitor-help` key leaks.

### Wave 2 — Structural Decoupling, Serialized Moves & Vocabulary Cleanup (Store Geometry Fixed)
1. **High-Impact Module Splits (`N3-02`, `N3-03`, `N3-01`, `N3-05`, `N3-06`, `N3-04`):** `wonder.js` → `mesh-bake.js` (181 callers), `drippet.js` → `drippet-cast.js` + lazy `cast-registry.js` (103 eager imports), split `floor/play.js`, consolidate hijacked `*-parts.js` → `primitives.js`, extract `envelope.js` + `checkout-spec.js` + split `hall.js`, single-pass `buildSite()`.
2. **Serialized Moves & Small Cleanups (`N1-02`–`N1-05`, `N2-01`–`N2-06`, `N6-05`, `N6-06`, `N6-09`, `N4-07`–`N4-09`, `N7-04`–`N7-07`):** `git rm data/.gitkeep`, `.claude/launch.json`, `game/src/app/loop.js` → `game/src/core/loop.js`, `cache.mjs` → `display-lab/tools/model-cache.mjs`, `'Star Post • Snacks'`, `'Chimepuff Cookies'`, `frostBank`, `floor/renderer.js` → `floor/culling.js`, `floorPlanner` `~15 MB` clip/lazy build, `CollisionWorld` `STEP_HEIGHT` multi-floor parity, `shelfPitch()` clamp & `KeyC` camera guard, `free`-mode lock-click guard.

---

## 3. Proposed Consolidated `old -> new` Path & Symbol Table (Pending Claude Director Pairing)

| `old` | `new` | Reason | Callers | Owner (Proposed) |
|---|---|---|---|---|
| `data/.gitkeep` | *(remove via `git rm`)* | Orphan empty root shadowing `game/data/` | 0 | Claude (Pair 1) |
| `game/src/app/loop.js` | `game/src/core/loop.js` | Eliminates single-file `app/` dir split from `run.js` | 1 (`game/src/run.js:5`) | Claude (Pair 1) |
| `coordination/vendor/stream/cache.mjs` | `art-source/shelf-atlas/display-lab/tools/model-cache.mjs` *(+ re-export stub if needed)* | Removes runtime server dependency on `coordination/` | 3 (`serve.mjs:4`, `stream.test.mjs`, `build.mjs`) | Neon (Pair 1/8) |
| `floor/renderer.js` | `floor/culling.js` | Misnomer (performs culling/batching, not WebGLRenderer creation) | 3 (`play.js`, `hall.test.mjs`, `kiosk-visibility.test.mjs`) | Neon (Pair 2/5) |
| `floor/show.js`, `floor/wing.js`, `floor/signs.js` | `floor/wander-stage.js`, `floor/panel-frame.js`, `floor/wayfinding-signs.js` | Vague single-word files with tiny blast radius | 1, 6, 1 | Claude (Pair 2/3) |
| `floor/wonder.js` (`part`, `strut`, `bake`) | `floor/mesh-bake.js` (`wonder.js` keeps `addWonder`) | Decouples 181 sculpt/display callers from Wonder Wheel | 181 (codemod + transient re-export) | Neon (Pair 3) |
| `floor/drippet.js` (`hasSculpt`, `castGeometry`) | `floor/drippet-cast.js` + lazy `floor/cast-registry.js` | Eliminates 103 eager static imports (`1.00 MB` cold parse) | 1 (`collectibles.js:7`) + cast tests | Neon (Pair 3) |
| `floor/{gearbench,treats,sproutlab,firstcrack,gardenbench}-parts.js` + `toy-workshop.js` shared utils | `floor/primitives.js` | Eliminates 277 foreign imports into feature-named files | Codemod per module | Claude (Pair 3) |
| `chill-feature.js` `'Star Post • Cold Snap'` / `cooler` / `coldShelf` | `'Star Post • Snacks'` / `starPostFrame` / `starPostSnacksLive` *(keep `?visit=chill`, SKU IDs, `chill-*.js` filenames)* | Resolves collision with Phase 2 Cold Snap toy biome | 2–3 code + `guide-topics.test.mjs` + `inventory.tsv` | Neon (Pair 2/7) |
| `treats-feature.js:12` `'Chimepuff'` / `frostbox-feature.js:12` `treats` | `'Chimepuff Cookies'` *(keep `id: 'express-puff'`)* / `frostBank` | Resolves creature vs cookie & `frostbox` vs `treats` collision | 2 code + `frostbox.test.mjs` + `inventory.tsv` | Claude (Pair 2) |
| 7 generic `*-live.js` default fns (`rainCatcher`, `launch`, `motion` ×3, `service`, `windowCarton`) | `sipzipLive`, `boatyardLive`, `orbitloomLive`, `terrainLive`, `zipperLive`, `foodlineLive`, `milktoothLive` | Eliminates `rainCatcher` collision & improves profiles/diagnostics | 0 import-site changes (default exports) | Claude (Pair 2) |

---

## 4. Explicit Defer-to-Phase-2 & Keep Guardrails
- **Defer to Phase 2 (after verified refactor SHA merges):** Unified Store Placement Manifest (`N6-01`), `floor/` 825-file subdir split (`N1-08`/`N3-08`), `display-lab/tools/` vs `test/` split (`N1-09`), full `5.66 GiB → ≤ 450 MiB` sculpt/canvas streaming & 50-vendor/31-brand atlasing (`N5-10`), `game/data/layout/` area renames (`N2-07`), cart collision body mode & column plinth solids (`N6-07`/`N6-08`), `1,025` archival LFS study hydration/cleanup (`N8-07`, align with Claude Seat 8).
- **Explicit KEEP (`P0` Guardrails):** Public `game/` isolation boundary (`N1-15`, `N8-08`), `.gitattributes` `export-ignore` roots (`N1-16`), `bopis.lookPercent`, `window.bopis`, `window.floorQA`, all `?visit=`/`?shot=`/`?walk=`/`?qa=1` query params, all `204` `inventory.tsv` SKU IDs, `stacks.js` order, DOM IDs (`N2-09`), clean `game/src/` core/render/input primitives (`N3-15`, `N5-11`, `N6-11`, `N7-10`), and lazy mini-game / `rainfilm-live` lifecycles (`N4-14`–`N4-20`).
