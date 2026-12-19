# Phase 1 Paired Reconciliation — Pairs 5, 7, 9 (Neon Director Review)

- **Reviewed against:** `origin/claude/refactor-audit @ 2f59a328` (`claude/p5-load-memory.md`, `claude/p7-starpost-input.md`, `claude/p9-baseline-ci.md`, `claude/p9-tools/*`), `origin/main @ c192e476` (incl. `#37`, `#38`, `#39`, `#41`), and measurement baseline `main @ 21cf5f31`.
- **Decisions applied:** Decision 5 (CC0 / public), Decision 6 (JPEGmini canonical), Decision 7 (allowlist deletion rule), **Decision 8 (Explore-only focus; `game/` at regression-pass only)**, **Decision 9 (keep `Star Post • Cold Snap`)**.
- **Pending:** Pair 4 (`claude/p4-lifecycle-repro.md` still wrapping up on Claude's side).

---

## 1. Pair 5 — Rendering, Load & Memory (`N5-*` vs `P5-*`)

### Agreements
- **`N5-01` / `P5-1` (DPR 2× clobber — P0, land FIRST and ALONE in Wave 1a):** `game/src/ui/viewport.js:10` overwrites Explore's `1.0` (`1.5` `?detail`) DPR cap with `Math.min(DPR, 2)`. Pass `maxPixelRatio` through `runGame` → `fitToWindow(..., max = MAX_PIXEL_RATIO)` so public `game/` retains default `2`, Explore keeps default `1.0` (`1.5` `?detail`), and add `?power=high|low` (default `low-power`) for MacBook Air S2 A/B.
- **`N5-03` / `P5-6` (`DoubleSide` meshes & shader explosion):** Exact match — `198/205` approved studies + `15/15` mascot GLBs (`0` double-sided on the 4 toy packs + `operations.glb`). Use **runtime `FrontSide` override** in `finishCast()` / `signs.js` + thin-shell allowlist + grayscale back-view diff in Phase 1 (do NOT churn 198 LFS GLBs / 443 MiB in Phase 1; bake in Phase 2 KTX2/512²). Combine with Neon's `32 → ≤ 2` sculpt shader consolidation + `customProgramCacheKey` to cure Claude 5's `43 → 84` shader program jump.
- **`N5-10` / `P5-2`, `P5-3`, `P5-5`, `P5-7`:** Defer zone-scoped sculpt streaming + `.dispose()`, `512²`/KTX2, duplicate emissives (`P5-5`), and stripping ~279 superseded pack models to **Phase 2** (keyed on locked Phase 2 biome/portal zones, with Claude's `±15%` 3-lap return texture gate). Update `docs/plans/explore-performance-overhaul.md` in Wave 0 so `5.67 GiB` is clearly labelled as the all-uploaded ceiling vs. measured `741 MiB` cover / `2,352 MiB` 21-view tour.
- **`N5-11` / `P5-13`:** Keep `game/src/render/*`, `studyPrints`, GLB ETag/304, shared `Source` objects, and `floorQA.settle()` untouched.

### Key Reconciliations & Answers to Claude 5's Q1–Q6
- **`P5-4` (`serve.mjs:320` missing `ETag`/`304` on `.js/.json/.css`, ~2 s loopback win across 897 modules):** **Accept (`fix now`, Wave 1b, Neon owns `serve.mjs`)**, with one critical trap caught: **restrict stat-based `ETag`/`304` to static `!floor && !archive` responses** so `floorPage()` output never serves stale `<meta name="lab-*">` headers when LFS files hydrate while `game/index.html` is unchanged!
- **`P5-7` / Q4 (`scenery/{loop,attic,station,collectibles}.glb`):** Verified on disk (`cast-packs.js:1`, `collectibles.js:104-143`) — these are **not** architectural floor shells; they are the **4 packed collectible toy packs** (`481` mesh nodes), already split per display and individually culled via `track()`. Real waste is eager startup download/parse of ~279 superseded models → Phase 2 (`N5-10`).
- **`P5-8` vs `N5-05` (`LabScene` hysteresis):** Keep `LabScene`'s core eviction architecture (`P5-8`), widen `!detail` (`maxTex <= 512`) hysteresis `1.5 m → 4.5 m` (verified zero break on `texture-stream.test.mjs`), remove the `play.js:362` `lab.loading` per-frame poll, and zone-merge `solidMat` + `LabelAtlas` (`~200–240` fewer atrium draws). Defer `compileAsync` until after `N5-03`.
- **`P5-12` vs `N5-09` (`figure-preview.js`):** Accept `N5-09` (**fix now**, Wave 1d P2) — removes both the live `30–120 ms` sync `readRenderTargetPixels` + 409K-pixel JS loop stall on `E`-inspect and disposes the `9.4 MiB` 4×MSAA RT on `dismiss()`.
- **Unique Neon Wave 1 perf wins (verified on disk):** `N5-04` (4-line `visibility.js:69-72` `across` fix + pick occlusion), `N5-02` (49 untracked roots + 11 off-screen GPU uploads incl. F2 `twill.js`), `N5-06` (static sector `drawHall` + remove 2,257 disabled cells — **must land before Wave 2 `M44` `renderer.js → culling.js`**), `N5-07` (lazy `ShiftView` `9.28 MiB`, hidden `#hud` guard, `inspect.js` DOM diff — in scope under Decision 8 because Explore calls `runGame()`), `N5-08` (`alphaToCoverage` off, `vendor-live.js` `18 m`, sculpt distance cap).
- **Q3 (`qa.js` telemetry):** Yes — add `programs` + passive GL tally gated strictly behind `?qa=1` (installing any GL wrapper before `runGame()` or reading `window.__glStats?.()` in `qa.js:settle()`).
- **Q5 (`P5-9` browser-process RSS climb):** Likely a CDP Network buffering / persistent-cache harness artifact; defer and verify with one no-CDP persistent-profile check.

---

## 2. Pair 7 — Star Post `#27`, Input, Camera & Picking (`N7-*` vs `P7-*`)

### Reconciling Star Post `#27` (Claude 7's 3-File Fix vs Neon's 5-File Blueprint)
Both seats independently verified `R1–R10` live in Chromium (`112/112` Claude, `92 + 8` Neon) with `100%` parity between live basket outcomes and pure `shopTarget()` math, and both converge on exporting shared `ticket = {front:.289, offset:-.016, w:.14, height:.024}` from `post-stock.js` into `chill-live.js` + `bank.rails` occlusion + strict `v = 0.289` ticket picking inside `shop.js` while leaving all other ~50 display banks untouched.

Code & Node replay verification resolved the 3 differences cleanly:
1. **Stock box tightening (`[base, base+.206]` dry, `[base, base+.204]` cold) & `strict: true` on `starPost` stock — KEEP IN `#27`:**
   - Without tightening, `h: base+.093, height: .225` extends top-row hitboxes `19.5 mm` *below* the top shelf board, causing cart-height aim (`0.95 m`) in empty air beneath the top rail (`h = 1.020 m @ v = 0.289`) to buy top-row `cookies`!
   - Star Post's checkout rack has `2 mm` inter-column gaps; keeping `strict: true` on `starPost` eliminates `12/12` inter-pack seam buys at `v = 0.250` while passing `216/216` `Mintkind` `n = 0` and `28/28` `guideAim` (and leaving all other ~50 banks forgiving).
2. **Single-span `w: 1.38` rail occluder (Q3) — USE SINGLE-SPAN `w: 1.38`:**
   - `chill-feature.js:34-36` puts a solid `50 mm` plum + `21 mm` gold center mullion at `u = 0`. Splitting into two `0.649` segments leaves a `35 mm` unoccluded slot leaking **`70` punch-through hits** under forgiving stock (`3` even under `strict: true`), whereas single-span `w: 1.38` gives **`0/324`** hits.
3. **`post-packs.js:125` spring-feed (`R11`) — SPLIT INTO IMMEDIATE WAVE 1 FOLLOW-UP PR (`#15`):**
   - Agree with Claude 7 to keep `#27` at **zero visual mesh changes** by landing the 1-line spring-feed (`depth = capacity - 1 - n`) in an immediate back-to-back `#15` PR with before/after depletion renders (confirming `Mintkind` vertical stack unchanged). Note `R11` fails `102/288` (or `61/288` with strict stock) without it, so it stays in Wave 1.
4. **`inspect.js` stale `.prompt span` / `.touch-scan` (`R12`) — INCLUDE IN `#27` (3 lines, zero visual risk):** lets `R12` pass cleanly in the `#27` gate.

### Direct Answers to Claude 7's Remaining Questions & Unique Neon 7 Wave 1 Items
- **Q2 (Canonical R10 stop `(-9.19, 0, 12.6662)`):** At `chill.stop`, `yaw = Math.PI / 2` (`cos = 0, -sin = -1`), so pressing `KeyD` immediately after `KeyQ` before turning holds `x = -9.190` constant (`dx = 0, dz = -sx`). Use `(-9.190, 0, 12.6662)` + the 8 exact poses from `starpost-price-selection-diagnosis.md §5.2` as the canonical Wave 0 R10 assertions.
- **Q4 (`F5` / `F6` / `F7`):** **Include `F5`/`N7-07`** (subtle `6 px` persistent idle center reticle dot in active desktop Explore) in Wave 1 Explore polish. **Defer `F6`** (moving `.prompt` near reticle) and **`F7`** (taller tickets) to Phase 2 design review.
- **Q5 (Other `$`-price banks):** Quick audit confirmed real `+21 mm` overhang on `moonmilk-feature.js:5,65` and `+40 mm` on `jarbar-feature.js:4,50` (single-row counters, lower severity than Star Post). Keep `#27` strictly data-gated to Star Post now; run targeted `sweep.mjs` checks on `jarbar`/`moonmilk`/`grins` in Phase 1/2.
- **Unique Neon 7 Explore bugs (all verified on disk, stay in Wave 1):** `N7-02` (pick-through-walls on `204` figures + `9` Bay 21/31 billboards), `N7-03` (`#visitor-help` `PageUp`/`PageDown`/`Escape`/`E`/`Q`/`Backspace` key leaks), `N7-04` (`pointer-look.js:45-51` lock-recapture accidental scan), `N7-05` (`shelfPitch()` exceeding `PLAYER.maxPitch = 1.35` + `KeyC` guard in 2D Directory), `N7-06` (`#product-guide`/`shelfTrial` modal close flashing `#start` + `1800 ms` lock window), `N7-07` (touch `Cart`/`Stand` `aria-pressed` label bug).
- **Wave 0 test (`N9-03` / `post-shop.test.mjs`):** Include Claude 7's 10k-pose frozen `legacyShopTarget` equivalence guard + `v = 0.250` pack-face pin + `R1–R12` matrix (`{ todo: '#27' }` / `{ todo: '#15' }`).

---

## 3. Pair 9 — Perf Routes, Baselines & CI (`N9-*` vs `P9-*`)

### Reconciled Baselines & Decisions Applied
- **Exact `21cf5f31` match** across `check:repo` (`7/7`), `game` `verify` (`65/65`), hydrated `display-lab` (`2,270` pass / `6` fail / `1` skip), and `smoke.mjs` (`20` modules / `0` fail).
- **F1 already closed on `main @ c192e476`:** `#37 @ 91bad73c` fixed all 6 `gallery-glass` pins (`2,276/0/1`) and `#38 @ da616435` fixed all 3 `postcards` checks (and `#39` updated Astra indexes). Refresh `baseline-21cf5f31.json` → `baseline-c192e476.json` (or post-A4 `main`).
- **Decision 8 (Explore-first):** **Drop `GM-LOOP-01`** perf route and **defer `game/src/game/systems/hud-system.js` (`N9-05` public half)**; keep `npm --prefix game run verify` + `tools/public-smoke.mjs` as the lightweight "public game still passes" check. Keep `N9-02` (`game/test/viewport.test.js`) in Wave 0 because Explore calls `viewport.js:10`.
- **Route & telemetry reconciliation (Q1–Q3):**
  - **Hybrid `EX-LOOP-01`:** Continuous walk (`floorQA.walkRoute()` / `stepSim`) through Station → **Bay 17 · Try Me** `(-15.46, 0, 14.55)` (`37` accents `< 8 m`, `301` prims — denser than Snack Express & Finders & Keepers) → Star Post → Register 02 → Station return (optional L4 Lift `1→2→3→1`), recording **fixed-pose counter snapshots** at each stop for deterministic cloud CI diffing. Keep **Snack Express (`KeyX`)** in `explore-smoke.mjs`.
  - **No `floorQA.shop()` needed:** `post-shop.test.mjs` covers full `R1–R12` pure-Node (`< 1 s`) and `explore-smoke.mjs` inspects `#study .prompt span` + `#post-basket` directly.
  - **Cloud vs Mac budgets:** Cloud VM (both teams on GPU-less Linux VMs; serialize one Chromium at a time; fresh tab instead of `page.reload()` to avoid `P5-11`'s 3.1 GB OOM) gates on deterministic counters: **`≤ +2%` draws/tris** during zero-behavior-change Wave 1 (`≤ +10%` on intentional streaming/visual changes), **`≤ +5%` cold transfer bytes**, **`±15%` return textures**, `programs`, `0` console/4xx errors, `0` LFS pointers. Emit explicit `null` + `"unmeasured: swiftshader/no-gpu"` for FPS/p95/stalls/Retina DPR-2/resident GPU VRAM (reserved for Steven's MacBook Air).
- **CI & Tooling hygiene (Q4–Q5):**
  - Fold `gauntlet-p9.mjs` directly into `display-lab/tools/gauntlet.mjs` (`F8`: `GAUNTLET_CHANNEL`, `GAUNTLET_PORT`, `GAUNTLET_EXTRA`, SwiftShader default) — do not commit a duplicate fork.
  - Fold Claude F5 + Neon `N9-07` into `M02` (`tools/check-repo.mjs`); make `tools/refactor-gate.sh` (`--fast` + full modes, `stock/build.mjs --check`, rally diff, `check_provenance.py --out $TMP`) + `tools/gate-compare.mjs` (distinguishing IM7 `magick`-absent skips from regression skips) + `explore-smoke.mjs` + `public-smoke.mjs` the executable implementation of `M39`.
  - Land the `< 10 s` no-LFS `.github/workflows/check.yml` (`F3` / `N9-08`, Decision 5 public visibility removes minute caps); keep full-LFS runs manual (`workflow_dispatch` / local `refactor-gate.sh`).

### Proposed Pair 9 Wave 0 Writer Split
- **Neon writes / Claude reviews:**
  - `P9-W0-1` (`N9-02`): `game/test/viewport.test.js` (DPR ownership; must land before `P5-1`).
  - `P9-W0-2` (`N9-03`): `display-lab/tools/post-shop.test.mjs` (10k-pose legacy guard + pack-face pin + `R1–R12` `{ todo }`).
  - `P9-W0-3` (`N9-06`): `display-lab/tools/visibility-occluders.test.mjs` & `lifecycle-and-assets.test.mjs`.
  - `P9-W0-4` (`N9-01` QA bridge): opt-in `?qa=1` read-only `telemetry()` / `recordPacing()` / `walkRoute()` in `floor/qa.js`.
- **Claude writes / Neon reviews:**
  - `P9-W0-5` (`N9-01` runner): `tools/perf-route.mjs` (WebGL2 hook w/ `deleteTexture` + `EX-LOOP-01` + fresh-tab warm run + `null`/`unmeasured` schema).
  - `P9-W0-6` (`F8` + `F4`): portable `display-lab/tools/gauntlet.mjs` + `tools/check-side.mjs` + graceful IM7 `magick`-absent skips.
  - `P9-W0-7` (`M39`): `baseline-c192e476.json`, `tools/gate-compare.mjs`, `tools/refactor-gate.sh`, `tools/public-smoke.mjs`, `tools/explore-smoke.mjs`, rollback checklist.
  - `P9-W0-8` (`F3`): `.github/workflows/check.yml` (`< 10 s` no-LFS PR gate).
