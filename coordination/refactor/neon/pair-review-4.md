# Phase 1 Paired Reconciliation — Pair 4 (Lifecycle, Async Loading & Cleanup)

- **Reviewed against:** `origin/claude/refactor-audit @ 13b111f4` (`coordination/refactor/claude/p4-lifecycle-repro.md`), `coordination/refactor/neon/p4-state-lifecycle-cleanup.md`, and `main @ 21cf5f31` / `c192e476`.
- **Decisions applied:** Decision 5 (CC0 / public), **Decision 8 (Explore-first: `display-lab/floor/play.js` + shared `game/src` used by Explore; public `game/` shift stays at regression-pass only)**.
- **Milestone:** With Pair 4 reconciled, **all 9 of 9 audit pairs are now compared and reconciled**.

---

## 1. Agreements (`N4-*` vs Claude `L*` / `D*` / Clean)

- **`L1` + `N4-05` (`display-lab/lab/render.js:258-312`):** **Fix now (Wave 1, combined).** Combine Claude's transient retry fix (`4xx` permanently `'failed'`, `< 3` transient retries with `5 s` cooldown + revisit reset on `d >= release`) with Neon's `AbortController` on walkaway (`d >= release`, `AbortError` → `'none'`, keeping `this.loading--` strictly in `finally` to preserve `texture-stream.test.mjs:49,55-71`).
- **`L2` + `N4-06` (`floor/collectibles.js:146-147,183`, `floor/signs.js:68`, `floor/play.js:758`):** **Fix now (Wave 1).** Switch to `Promise.allSettled`, mount all healthy packs/studies/sheets/mascots, log each rejection, and **re-throw** at the end of `gallery()`/`addCollectibles()`/`mascots()` so `floorQA.settle()` still fails visibly (non-QA callers at `play.js:278,288` already attach `.catch(...)`). No automatic pack retry in Wave 1.
- **`L3` + `N4-08` (`floor/play.js:279-283`):** **Fix now (Wave 1, combined).** Eliminate the 17.1 s / infinite deep-link `#browse` hang AND guard `#browse.disabled = false` against clobbering `startError`.
- **`L4` / `L5` / `N4-10`–`N4-20`:** Defer shared `loadWithRetry` / `img.decode()` helpers (`L4`/`N4-10`) and `AudioContext.suspend()` (`L5`); keep one-time `setup()` subs, `bus.on('start')` resets, pure `FixedLoop` pause, `menuView` coalescing, `LabScene` stale-bitmap close, `loadStudy` fallback, and `StartScreen`/`OrderHud`/`ShiftView` `.dispose()` intact.

---

## 2. Key Code-Verified Resolutions & Direct Answers to Claude 4's Q1–Q4

1. **Critical catch in `L3` fallback (`play.js:279-283`, `collectibles.js:116-120`, `figure-aim.js:75-100`) — Answer to Q3:**
   - A bare 20 s race on `figures` is **insufficient** for any study-replaced toy (`mab_milktooth`, etc.): `figures()` defers all `pair` models into `mounts` and never calls `place()` or `inspection.register()` until `studyQueue` finishes that group, so `models.get(requestedToy)` would still be empty (`study.focus` returns `undefined`).
   - **Fix:** Prioritize `requestedToy` at the head of `studyQueue` + expose a **per-toy/group ready promise** (cutting normal deep-link `#browse` enable time from `17.1 s` to `~1–2 s`), **AND** add a `15–20 s` per-study timeout inside `loadStudy` (when `!cast`) so a hung GLB resolves `null` → `place(toy, null)` mounts and registers the packed copy before `#browse` enables (guarded against `startError`).
2. **`N4-01` vs `D1` (`Keyboard` + `PointerLook` 14 listeners):**
   - Ground truth: Explore calls `runGame()` (`play.js:759`), so `Keyboard` (3 listeners) + `PointerLook` (11 listeners + 2 bus subs + lock timeout) IS shared Explore code. Reclassify to **`P2 fix now` (Wave 1, ~15 lines via `AbortController`, bundled with `N4-02` in `run.js`)** so partial-init cleanup and Wave 0/1 unit tests leave zero leaked listeners.
3. **Unique Neon 4 Wave 1 Explore fixes (all verified on disk):**
   - **`N4-02` (P1):** Explore `play.js:176-180` missing `webglcontextlost` & `dispose()`, plus `run.js:55-58,141-156` partial-init `try/catch` cleanup and `onDeviceLost` stop/release.
   - **`N4-03` & `N4-04` (P1, aligned with `N5-07`/`N5-09`):** Lazy `ShiftView` on first Order, `#hud` null/hidden guard, `inspect.js` cached/diffed prompt, `pickup-view.js` epsilon transform cache, `figure-preview.js:102` `details.delete` only on `.then()` + RT `dispose()`.
   - **`N4-08` (P2):** `Stopwatch.reset()`, `StartScreen` `End run` emitting `run:end` (clearing `shift.active` so `ShiftView` doesn't stay on Explore's cover showcase), `play.js:456` `mode === 'order'` pitch guard, and closing open `<dialog>`s (`product-guide.js`/`shelf-trial.js`) on `start`.
   - **`N4-09` (P2):** `zoomkin-course.js:137` `disposed` guard, `personal-gifts-print.js:10` clear `loading = null` on catch, `pickup-props.js:137` pre-size `128×128` + `onerror` on `pickup-props`/`pickup-view`/`finders-press`. *(Precision note: `pickup-view.js:48` and `finders-press.js:39-40` already pre-size their canvases; only `pickup-props.js:137` starts at `300×150`.)*
   - **`N4-07` (Wave 2, during `play.js` split):** Session `AbortSignal` / teardown contract across `run.js` + split `play.js`, `LabScene.dispose()`, `pickupProps.dispose()`, `lockworks-toys.js:77` `childadded` teardown, `rainfilm-live`/`moonfilm-live` video cleanup.
4. **Answer to Q1 (`L1` 4xx / 3-try / revisit):** **Yes to all three** — permanent `'failed'` on `4xx` (`texture-stream.test.mjs:49`), `< 3` transient retries with `5 s` cooldown (`failedAt`) nearby, reset to `'none'` on `d >= release` for immediate revisit retry, plus `AbortController` on `d >= release`.
5. **Answer to Q2 (`L2` pack retry):** **No automatic pack retry in Wave 1** — `Promise.allSettled` + mount healthy + log + re-throw; defer shared retry (`L4`) to Phase 2.
6. **Answer to Q4 (Off-heap 2–3 GB RSS under SwiftShader):** Explained by Pair 5 (`p5-load-memory.md`): SwiftShader allocates GPU textures/buffers in off-heap process RSS (`2.40–2.67 GB` renderer + `0.95–2.71 GB` GPU-proc across 205 hydrated studies; `&cast=original` cuts GPU-proc by `1.48 GB`), and `page.reload()` overlaps old + new documents (`~3.1 GB` anon RSS → cgroup OOM). Serialize one Chromium at a time and use fresh tabs instead of `page.reload()`; real VRAM reduction lands in Phase 2 (`N5-10`).

---

## 3. Proposed Wave 0 / Wave 1 / Wave 2 Split (Disjoint File Ownership)

- **Wave 0 (`P9-W0-3`, Neon writes / Claude reviews):** `display-lab/tools/lifecycle-and-assets.test.mjs` covering `LabScene` `4xx`/transient retry/`AbortSignal`, `collectibles`/`studyQueue` `allSettled` + `requestedToy` priority + hung-study fallback, `Keyboard`/`PointerLook` `dispose()`, `Hud.show()` null/hidden guard, `Stopwatch.reset()`, `StartScreen` `run:end`, `#browse` `startError` guard, and `figure-preview` `details` retention. Claude adds mode-switch + `?visit=cabinet&toy=mab_milktooth` assertions to `tools/explore-smoke.mjs` (`P9-W0-7`).
- **Wave 1 (after Wave 0 & solo `P5-1` DPR commit):**
  1. **W1-P4c (Claude / Neon reviews):** `display-lab/lab/render.js` (`L1` + `N4-05`).
  2. **W1-P4d (Claude / Neon reviews):** `floor/collectibles.js`, `floor/study-queue.js`, `floor/signs.js` (`L2` + `L3` queue/timeout + `N4-06`).
  3. **W1-P4a (Neon / Claude reviews):** `game/src/run.js`, `floor/play.js`, `game/src/input/{keyboard,pointer-look}.js`, `game/src/game/stopwatch.js`, `game/src/ui/start-screen.js` (`N4-02`, `N4-01`/`D1`, `N4-08`, opportunistic `N4-12`).
  4. **W1-P4b (Neon / Claude reviews):** `game/src/run.js`, `game/src/ui/hud.js`, `game/src/game/systems/hud-system.js`, `floor/inspect.js`, `floor/pickup-view.js`, `floor/figure-preview.js` (`N4-03` + `N4-04` / `N5-07` + `N5-09`).
  5. **W1-P4e (Claude / Neon reviews):** `floor/zoomkin-course.js`, `floor/personal-gifts-print.js`, `floor/{pickup-props,pickup-view,finders-press,product-guide,shelf-trial}.js` (`N4-09` + dialog close on `start`).
- **Wave 2 (Neon / Claude reviews):** `N4-07` teardown contract during `play.js` split.
