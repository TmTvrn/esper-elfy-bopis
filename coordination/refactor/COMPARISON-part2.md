# Phase 1 director comparison, part 2 (pairs 4, 5, 7, 9)

Comparison writer: Claude director seat. Read-only. This part uses the same method as part 1.

**Sources**
- Neon findings: `origin/neon/refactor-audit:coordination/refactor/neon/{SUMMARY,p4-state-lifecycle-cleanup,p5-rendering-visibility-loops,p7-input-camera-picking,p9-perf-routes-baseline}.md`
- Claude findings: `origin/claude/refactor-audit:coordination/refactor/claude/{p4-lifecycle-repro,p5-load-memory,p7-starpost-input,p9-baseline-ci}.md`

**Spot checks** were run read-only at `origin/main` **`da616435`**, using `git show da616435:<path>`. `git diff 91bad73c da616435 -- game/src display-lab/{floor,lab,tools/serve.mjs}` is empty, so every line number from both teams still holds.

**Scope rules applied** (`coordination/refactor/README.md`):
- **Decision 5:** the project is CC0 and public. There are no privacy gates; third-party material only produces warnings.
- **Decision 6:** the JPEGmini bytes are canonical. Pins move to the compressed hashes, and originals are never restored.
- **Decision 8:** Explore only. Rows that affect only the public game, FLASHFOLD orders, pickup or staging become **defer (decision 8)**. Shared `game/src` code is in scope where Explore runs it.
- Part 1 §5 and §6 also apply.

**ID scheme**
- Neon findings are `N<pair>-<nn>`.
- Claude findings are `C4-L<n>`, `C4-D1`, `C5-P5-<n>`, `C7-F<n>`, `C9-F<n>`.
- Merged rows continue from part 1 at **M55**.
- `L` = `art-source/shelf-atlas/display-lab`.

---

## 1. Per-pair comparison

### Pair 4: state, lifecycle and interrupted loads

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| `LabScene.load` locks a transient failure into `'failed'` and never retries it. Confirmed: `L/lab/render.js:306` sets `r.state='failed'`, and `update()` re-queues only `'none'`. | N4-05 | C4-L1 (repro: 3 atlases stay failed across 3 round trips) |
| One rejected asset aborts the whole `Promise.all`. Confirmed: `collectibles.js:147` (`packs.map(figures)`), `:183`, `signs.js:68`, `play.js:758`. | N4-06 | C4-L2 (repro: one failed `station.glb` hides 21 heroes from other packs) |
| `runGame().dispose()` doesn't remove the `Keyboard`/`PointerLook` listeners | N4-01 | C4-D1 |
| Keep the existing patterns: `FixedLoop`, `fitToWindow` cleanup, lazy mini-games, `rainfilm` sequence guard, `OrderHud` dirty checks | N4-14..20 | C4 §3 |

**Neon-only findings**
- **N4-02.** Explore's renderer has no context-loss handling. Confirmed: `play.js:176-180` `createRenderer` returns only `{renderer, backendName}`, with no `webglcontextlost` listener and no `dispose`. The public `backend.js:8-23` has both.
- **N4-03.** Hidden `#hud` writes and per-frame prompt writes.
- **N4-04.** Two parts:
  - `figure-preview` render target and the `details.delete` ordering.
  - Eager `ShiftView`. Confirmed: `run.js:114` builds it whenever a `job` is present, and Explore always passes one.
- **N4-07.** `setup()` cleanup signal.
- **N4-08.** Mode-switch bugs.
- **N4-09.** Mini-game dispose guards.
- **N4-10..13.** Deferred items.

**Claude-only findings**
- **C4-L3.** A stalled study GLB leaves the deep-link **Explore store** button disabled for more than 90 s. `play.js:279-283` waits on `figures`, and `loadAsync` has no timeout.
- **C4-L4.** No loader retries anywhere.
- **C4-L5.** Audio keeps running while paused.
- **Clean repro set.** Measured over 10 restarts, 30 pause cycles, 5 travel cycles, re-entry and mid-load reloads: listeners, RAF, timers, bus handlers and meshes all held flat.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 4a | N4-01 and N4-07: fix now (P1), with 14 leaked listeners and duplicate input on remount | C4-D1: defer, because there is no live repro | `play.js:759` runs `await runGame({...})` and **discards the returned `dispose`**. `run.js:151` defines it, but nothing in Explore calls it. C4's restart loops held listeners at 56. | **Claude is right: defer.** The leak only exists if `runGame` is mounted twice in one page, which Explore never does. Revisit if HMR or an embedded remount appears. Decision 8 covers the public side. |
| 4b | N4-05: abort on release, `retries < 2` | C4-L1: `retries < 3`, a 5 s cooldown, and 4xx stays permanent | Both target the same function, `render.js:286-306`. | **Merge both.** Abort with an `AbortController` when the image passes `releaseRange` (Neon). Retry with a cap and cooldown, and treat 4xx as permanent (Claude), which prevents 404 loops. Merged as M62. |
| 4c | N4-08: treat all the mode bugs as one fix | — | Stopwatch reset, `End run` leaving `shift.active`, and the pickup pose belong to the order and pickup flows. Only "`#browse` re-enabled after `startError`" (`play.js:279-283`) affects Explore. | **Split.** The Explore part is M68. The rest is deferred under decision 8. |

### Pair 5: rendering, loading and GPU memory

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| **The DPR cap is overridden.** Confirmed: `game/src/ui/viewport.js:3` `MAX_PIXEL_RATIO=2`, `:10` `setPixelRatio(min(dpr,2))` on startup and every resize. This overrides `play.js:178` (`1` or `1.5`). | N5-01 | C5-P5-1 (measured: canvas 2560×1600 at DPR 2; `&detail` never reaches 1.5) |
| 198/205 study GLBs are `doubleSided` | N5-03 | C5-P5-6 |
| `figure-preview.js:67` creates a 4×MSAA render target and never disposes it | N4-04, N5-09 | C5-P5-12 |
| Eager `ShiftView` costs 9.28 MiB of canvases plus 71 meshes in Explore | N4-04, N5-07 | — (not contradicted) |
| The full VRAM and streaming overhaul is Phase 2 | N5-10 | C5-P5-2, P5-3 |
| Keep the clean `game/` renderer and `shopper-route` | N5-11 | C5 §3 |

**Correction to carry forward (C5-P5-2).** "5.85 GB" or "5.66 GiB resident VRAM" is a **ceiling**: the total if all 1,050 sources were uploaded with mips. Measured on SwiftShader at 1280×800, DPR 1, it is **0.74 GiB at the cover** and **2.35 GiB after a 21-view tour**, flat over 3 laps. It grows only as a high-water mark, because nothing is disposed. N5-10's "5.66 GiB → ≤ 450 MiB" must be restated as "ceiling 5.66 GiB; measured 0.74–2.35 GiB; target ≤ 450 MiB per zone".

**Neon-only findings**
- **N5-02.** 49 untracked scene roots and 11 per-frame GPU uploads while standing still, including 72.4 KB/frame of `twill.js` skinning on another floor.
- **N5-04.** `visibility.js` hard-codes `across:false`. Confirmed at `visibility.js:69-71` (`across:false` inside `opaqueBacks.map`).
- **N5-05.** `LabScene` uses about 9 triangles per draw.
- **N5-06.** `drawHall` repacks 72 of 72 frames during a turn, and `watchStore` costs 3.16 ms per frame.
- **N5-08.** `alphaToCoverage`, the `addVendors` 32 m cap, and `maxDistance=Infinity` on sculpts.
- **N5-09.** `glReadPixels` stalls of 30–120 ms, and film `needsUpdate` recompiles.

**Claude-only findings**
- **Cold and warm load table.**
  - Cold: 564.8 MiB, settled at 31.7 s.
  - Warm: 7.7 MiB, but settling still takes 27–32 s, so the time goes to parsing, decoding and finishing.
  - With `&cast=original`: 121 MiB and 18.5 s.
- **C5-P5-3.** All 205 studies load at the cover, wherever the player is.
- **C5-P5-4.** The JS responses have no ETag. Confirmed at `serve.mjs:320` (`no-cache`, no etag; the `.glb` branch at `:308-309` has one). 897 modules are re-downloaded on every warm load.
- **C5-P5-10.** A partially hydrated checkout under-reports load by about 3.5×.
- **C5-P5-11.** Memory headroom: a reload overlaps two documents and gets OOM-killed.
- **C5-P5-5, P5-9.** Deferred items.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 5a | N5-05: widen the `LabScene` hysteresis "1.5 → 4.5 m" | C5-P5-8: keep the eviction, it plateaus correctly at "+1.5 m / +6 m" | `render.js:256`: `releaseRange = range + (maxTex <= 512 ? 1.5 : 6)`. The 1.5 m only applies to the 512 tier, and Claude's tour measured a flat plateau. | **Claude's description is the accurate one.** Wider hysteresis raises resident memory, so **defer** it until the tour script shows thrash at the edges. The draw merging in N5-05 stays in scope (M75). |
| 5b | N5-03: `FrontSide` on 213 closed meshes, plus consolidation to ≤ 2 shaders | C5-P5-6: defer to Neon 5's A/B. C3-P3-01 (part 1 M27, Claude writer): a parity-first finish kit for batches 14–21 | `cast-finish.js` is Claude's file under M27. Open hems such as `hush_behind_b2_hemfix` need both sides. | **Keep M27 first.** The `FrontSide` override goes into `finishCast` with an allowlist (Claude writes, Neon reviews), gated on grayscale back-view screenshots at fixed shots. Further shader consolidation waits for the program count from M83. Merged as M77 and M78. |
| 5c | N5-09: dispose the preview render target | C5-P5-12: keep, it's about 9 MiB one-time | — | **Neon is right for the stall:** a synchronous `glReadPixels` (`figure-preview.js:80`) takes 30–120 ms on `E`. Fix the stall, and dispose the render target in the same change. Merged as M71. |

### Pair 7: input, camera, picking and Star Post

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| Star Post #27: tickets print at `v = .289` but are hit-tested at `front = .25`. R1–R10 confirmed live. | N7-01 | C7-F1 (112 live probes, pure replay 112/112 and 92/92; R10 is worse than Neon reported) |
| The reticle disappears when there's no target | N7-07 | C7-F5 |
| Stale `.prompt span` text after a miss | N7-01 (blueprint §2.5) | C7-F4 |
| Keep the core input: no stuck keys, forward-ray parity | N7-10, N7-11 | C7 §3 |
| Defer touch hybrid detection and `atRegister` | N7-08, N7-09 | C7-F9 |

**Neon-only findings**
- **N7-02.** Figure and billboard picking goes through walls: 204 hits, 30 through named walls or columns. Confirmed: `figure-aim.js:27` calls `shelfScreens(extras)` without `opaqueBacks`. Only `renderer.js:75` passes `scene.userData.opaqueBacks`.
- **N7-03.** `#visitor-help` leaks keys. Confirmed at `visitor-help.js:78-81`: `PageUp`/`PageDown` call `preventDefault` but not `stopPropagation`, and `else show(false)` lets `E`, `Q`, `Backspace` and `Escape` through to the floor handlers.
- **N7-04.** A click in free mode both relocks and scans. Confirmed at `pointer-look.js:48-50`: `mousedown` always runs `retryLock()` **and** `bus.emit('action','scan')`.
- **N7-05.** `shelfPitch` exceeds `maxPitch`, and `KeyC` works while the map is open.
- **N7-06.** A dialog close flashes "Paused".

**Claude-only findings**
- **C7-F2, F3.** The blueprint's `strict`, stock tightening and spring-feed don't change any #27 outcome.
- **C7-F6.** The prompt sits 240–400 px below the reticle.
- **C7-F7.** Tickets are about 10 px tall at 720p.
- **C7-F8.** Keyboard aim steps (keep, and document Z).
- **C7-F9.** Touch drag gain.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 7a | N7-01: land the full blueprint §2.1–§2.5. That includes `strict:true` stock and tightened stock boxes, the `post-packs.js:125` spring-feed, and `slot.front ?? bank.front` in `product-guide.js:46-47` | C7-F1 to F3: the minimal fix (per-slot ticket rect, strict, plus a rail occluder; about 25 lines in `shop.js`, `post-stock.js` and `chill-live.js`). Defer `strict`, tightening and spring-feed to #15 | C7's `sweep.mjs` gives identical counts for the blueprint and the minimal variant across 16,320 ticket rays: 0 wrong, 144/144 seams rejected. Slots stay unchanged, so `product-guide` is unaffected. Spring-feed changes which pouch depletes first, which is a visual stock change. | **Claude's minimal fix wins** (smallest safe change, same outcome). `strict`, tightening and spring-feed move to a #15 PR. Clearing the prompt (§2.5) is a one-liner that comes along with `inspect.js` in M70. M56. |
| 7b | N7-07: fix now (6 px idle dot) | C7-F5: defer, ask design | — | **This is a design call:** question 2 for Steven. It is cheap either way. |
| 7c | R10 stop at (-9.19, 12.666) | R10 stop at (-8.961, 12.536) | Both reproduce the mirror spillover. | **Use one canonical R10 pose in the test.** Claude's live pose is stronger (8/8 wrong). The test writer pins both, as `R10a` and `R10b`. |

### Pair 9: baselines, CI, routes and rollback

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| Baselines at `21cf5f31`: `check:repo` 7/7, `verify` 65/65, lab 2,270 pass / 6 fail / 1 skip (hydrated) | N9 §1 | C9 §1.1 |
| The 6 `gallery-glass` failures come from the JPEGmini pins; #37 fixed them at `91bad73c` | N9-04 | C9-F1 |
| No CI exists | N9-08 | C9-F3 |
| Some test files are run by no script | N9 §1 (vendor suites) | C9-F4 |
| `check:repo` misses LFS and lab syntax. **Done in M02** (`claude/w0-m02@32db25cb`). | N9-07 | C9-F5 |
| DPR and Star Post characterization tests go first | N9-02, N9-03 | C5-P5-1 test, C7 §2b |
| Repeatable Explore route with telemetry | N9-01 (`EX-LOOP-01`) | C9 §3 `perf-route.mjs`, C9-F9 `explore-smoke.mjs` |
| FPS sign-off happens on the Mac only; CI uses device-independent counters | N9-09 | C9 §3, Q2 |
| Keep the `node:test` suites and `smoke.mjs` | N9-10 | C9 §4 |

**Neon-only findings**
- **N9-05.** The `?perf` HUD lacks p95, stall counts, program counts and memory.
- **N9-06.** No occluder or `watchStore`-equivalence characterization tests.
- **The full telemetry schema** (N9 §3).

**Claude-only findings**
- **C9-F2.** The lab test count depends on hydration: 2,147 tests vs 2,277, so 130 tests vanish silently.
- **C9-F6.** `check_provenance.py` writes a tracked file by default.
- **C9-F7.** Explore OOMs on the shared VM.
- **C9-F8.** `gauntlet.mjs` hard-codes `channel:'chrome'`.
- **C9-F10.** No machine-readable baseline.
- **The rollback procedure** (C9 §2.3).
- **Postcards pins.** 3 more JPEGmini pin failures remain in `postcards`.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 9a | N9-01: `EX-LOOP-01` as a continuous 44.7 m walk, **plus** `GM-LOOP-01` | C9 §3: route by teleports (`X`, `Q`, `1`); asks whether it should be continuous | — | **Use Neon's continuous `EX-LOOP-01`**, driven by `stepSim` so it is deterministic. Keep Claude's teleport route as a fast smoke. **`GM-LOOP-01` is deferred under decision 8.** M82. |
| 9b | N9-04: quarantine the 3 `postcards` failures | C9-F1: fix through the map, or through Steven's choice of lossy vs original | Decision 6: the compressed bytes are canonical. | **Neither original proposal stands. Update the `postcards` `plate.json` `master.sha256` pins to the JPEGmini hashes**, as #37 did for `gallery-glass`. M86. |
| 9c | N9-08: CI workflow; C9-F3: CI with an optional LFS job, deferred for the private repo's quota | — | Decision 5: the repo is public CC0, so Actions minutes are free. LFS bandwidth is still metered. | **Add the no-LFS workflow now.** The LFS job stays opt-in (question 3). M84. |

---

## 2. Merged ranked rows (continuing from part 1)

Waves:
- **0:** tests and gates.
- **1:** blockers, bugs and measured hot spots.
- **2:** structure and secondary optimisations.

**File ownership follows part 1.**
- **Neon:** `serve.mjs`, `run.js`, `play.js`.
- **Claude:** `check-repo.mjs`, `stations.js`, the stock ledger.

**New single writers in this part.**
- **Neon:** `game/src/ui/viewport.js`, `L/lab/render.js`, `floor/{visibility,figure-aim,inspect,renderer,hall,qa,vendor-live,shop,post-stock,chill-live}.js`.
- **Claude:** `game/src/input/pointer-look.js`, `floor/{collectibles,signs,visitor-help,figure-preview,cast-finish}.js`, `L/tools/gauntlet.mjs`, `.github/workflows/`, the baseline JSON and gate scripts.

| id | finding | evidence | verdict | wave | writer | reviewer | touched paths | depends on |
|---|---|---|---|---|---|---|---|---|
| M55 | Explore keeps its own DPR cap: `createRenderer` returns `maxPixelRatio` and `fitToWindow(renderer, cameras, max)` uses it. The public default stays 2. | N5-01, C5-P5-1 | fix now (behaviour, own commit) | 1 | Neon | Claude | `game/src/ui/viewport.js`, `run.js:71`, `play.js:176-180` | W0-1; Q1 |
| M56 | Star Post #27 minimal fix: per-slot strict ticket rect and a rail occluder (data-gated). `strict`, tightening and spring-feed are left out. | N7-01, C7-F1..F3 (7a) | fix now | 1 | Neon | Claude (re-runs `sweep.mjs`) | `floor/shop.js:81-94`, `post-stock.js`, `chill-live.js:9,72` | W0-2; Claude runs `stock/build.mjs --check` |
| M57 | Figure and billboard picking respects `opaqueBacks`, `hiddenByBuilding()`, walls and columns | N7-02 (verified `figure-aim.js:27`) | fix now | 1 | Neon | Claude | `floor/figure-aim.js`, `inspect.js:50`, `figure-study.js` | W0-3 |
| M58 | `visibility.js` derives `across` from the box (`d > w`) instead of hard-coding `false` | N5-04 (verified `:69-71`) | fix now (measured: +142–245 culled cells, 0 false culls in 7,146 boxes) | 1 | Neon | Claude | `floor/visibility.js` | W0-3 |
| M59 | Explore handles `webglcontextlost`: stop the loop, release the pointer, show the start error | N4-02 (verified `play.js:176-180` vs `backend.js:8-23`) | fix now | 1 | Neon | Claude | `play.js` | — |
| M60 | `Promise.allSettled` for packs, the gallery and sheets, and mascots; log each failure; `floorQA` still rejects under `?qa=1` | N4-06, C4-L2 | fix now | 1 | Claude | Neon | `floor/collectibles.js:147,183`, `floor/signs.js:68` (`play.js:758` stays in part 1's M06) | W0-4 |
| M61 | The deep-link **Explore store** button no longer waits on every study: wait for the requested toy's group, or time out at about 20 s | C4-L3 | fix now | 1 | Neon | Claude | `play.js:279-283` (+ a per-group promise from `collectibles.js`, written by Claude) | M60 |
| M62 | `LabScene`: abort the fetch when an image passes `releaseRange`; retry up to 3 times with a 5 s cooldown; 4xx stays failed | N4-05, C4-L1 (4b) | fix now | 1 | Neon | Claude | `L/lab/render.js:256-317` | W0-4 |
| M63 | `#visitor-help` stops propagation for `PageUp`/`PageDown` and dismissal keys; `Escape` closes help only | N7-03 (verified `:78-81`) | fix now | 1 | Claude | Neon | `floor/visitor-help.js` | — |
| M64 | A click that relocks the pointer in free mode doesn't also scan | N7-04 (verified `pointer-look.js:48-50`) | fix now (shared code Explore uses; public `input.test.js` must still pass) | 1 | Claude | Neon | `game/src/input/pointer-look.js` | — |
| M65 | `shelfPitch()` clamped to `maxPitch`; `KeyC` ignored outside the eye camera | N7-05 | fix now | 1 | Neon | Claude | `floor/shop.js:101-105`, `play.js:629-633` | M56 (same file) |
| M66 | Closing a dialog doesn't flash "Paused"; Resume cancels a stale `pending` lock | N7-06 | fix now | 2 | Claude | Neon | `pointer-look.js:127-138`, `floor/product-guide.js:150-154`, `floor/shelf-trial.js:29-44` | M64 |
| M67 | Mini-game and print disposal guards: `zoomkin` disposed guard, `personal-gifts` clears its rejected cache, `onerror` handlers, pre-sized canvases | N4-09 | fix now | 1 | Claude | Neon | `floor/{zoomkin-course,personal-gifts-print,pickup-props,pickup-view,finders-press}.js` | — |
| M68 | `#browse` is not re-enabled after `startError` | N4-08 (Explore part; 4c) | fix now | 1 | Neon | Claude | `play.js:279-283` | M61 (same lines) |
| M69 | Create `ShiftView` lazily, on the first order start | N4-04, N5-07 (verified `run.js:114`) | fix now (measured: 9.28 MiB, 71 meshes; public behaviour unchanged) | 1 | Neon | Claude | `game/src/run.js` | W0-5 |
| M70 | Skip `#hud` writes while hidden (and the null guard at `run.js:139`); diff `inspect.js` prompt writes; clear the prompt on a miss | N4-03, N5-07, C7-F4 | fix now | 2 | Neon | Claude | `game/src/game/systems/hud-system.js`, `ui/hud.js`, `floor/inspect.js:254-278` | M57 |
| M71 | `figure-preview` renders without a synchronous `glReadPixels`, disposes its render target, and deletes `details` only after a successful load | N5-09, N4-04, C5-P5-12 (5c) | fix now (30–120 ms stall on `E`) | 1 | Claude | Neon | `floor/figure-preview.js` | — |
| M72 | Precompiled still and video materials for the films; skip `figure-aim` edge assist while turning quickly | N5-09 (rest) | fix now | 2 | Neon | Claude | `floor/{rainfilm-live,moonfilm-live,figure-aim}.js` | M57 |
| M73 | Register the 49 untracked roots with `track()`; gate the 11 per-frame uploads on `visible` | N5-02 | fix now (measured: 72.4 KB/frame `twill`) | 1 | Neon | Claude | `play.js`, `floor/{sky-ray,twill,luna-line,wonder,train,hall,marble-run,cart-shadows}.js` | M82 counters |
| M74 | `drawHall` uses about 18–24 static sector instanced meshes; drop the 2,257 source cells from the scene; skip `watchStore` when the camera hasn't moved | N5-06 | fix now (measured: 72/72 repacks; 3.16 ms/frame) | 1 | Neon | Claude | `floor/renderer.js`, `floor/hall.js:51-76` | W0-3 (chunk equivalence); part 1 M44 rename waits for this |
| M75 | Merge `LabScene` `solidMat` and `LabelAtlas` draws per zone and floor; remove the per-frame loading poll | N5-05 | fix now (about 200–240 fewer atrium draws) | 2 | Neon | Claude | `L/lab/render.js`, `lab/labels.js`, `play.js:362-365` | M62; hysteresis change deferred (5a) |
| M76 | Drop `alphaToCoverage` on brand sheets; batch logos by sheet and floor; cap `addVendors` at 18 m; cap large-sculpt `maxDistance` | N5-08 | fix now, with visual parity at fixed shots | 2 | Neon (`vendor-live.js`, brand sheets); Claude (`collectibles.js` lines) | the other team | `floor/vendor-live.js`, `brand-sheets.js`, `collectibles.js:109,139-142,168-183` | budgets §4 |
| M77 | `FrontSide` override in `finishCast` for verified closed sculpts and mascots; allowlist for open shells | N5-03, C5-P5-6 (5b) | fix now, after grayscale back-view screenshots | 2 | Claude | Neon | `floor/cast-finish.js`, `collectibles.js:46`, `signs.js` | part 1 M27 |
| M78 | Further consolidation of the `onBeforeCompile` sculpt shaders (beyond M27), with stable `customProgramCacheKey` | N5-03 | defer: measure the program count first | 2 | Claude | Neon | finish modules | M27, M83 |
| M79 | Correct the performance plan's VRAM wording: ceiling 5.66 GiB; measured 0.74 GiB at the cover and 2.35 GiB after the tour | C5-P5-2 | fix now (docs) | 1 | Neon (plan owner) | Claude | `docs/plans/explore-performance-overhaul.md` | — |
| M80 | ETag and 304 for `.js/.css/.json` in `serve.mjs` (as the `.glb` branch does) | C5-P5-4 (verified `:320`) | fix now (warm JS 7.5 MiB → about 0) | 1 | Neon | Claude | `serve.mjs` | part 1 M01 |
| M81 | `serve.mjs` prints `lab-toys N/205` and a pointer count at startup | C5-P5-10 | fix now (diagnostic) | 1 | Neon | Claude | `serve.mjs` (uses `tools/lfs-pointer.mjs`) | M06 |
| M82 | `?qa=1` telemetry (`qa.telemetry`, `recordPacing`, `walkRoute`) plus the opt-in `tools/perf-route.mjs` running a continuous `EX-LOOP-01` cold and warm; Claude adds an opt-in `explore-smoke.mjs` (Star Post neighbours, lift, re-entry) | N9-01, C9 §3, C9-F9 (9a) | fix now (tooling; opt-in because of memory) | 0–1 | Neon (`qa.js`, `perf-route.mjs`); Claude (`explore-smoke.mjs`) | the other team | `floor/qa.js`, `L/tools/perf-route.mjs`, `L/tools/explore-smoke.mjs` | — |
| M83 | `?perf` HUD adds p95, stall counts, `programs` and `info.memory` | N9-05 | fix now | 1 | Neon | Claude | `floor/renderer.js:93-112` | — |
| M84 | `.github/workflows/check.yml` (Node 22, no LFS): `check:repo`, `verify`, `smoke.mjs`, the root tool tests and a fast lab subset under 10 s. The LFS job stays opt-in. | N9-08, C9-F3, F4 (9c) | fix now | 0 | Claude | Neon | `.github/workflows/check.yml`, `game/package.json` (one script) | M02 |
| M85 | Committed baseline `coordination/refactor/baseline-91bad73c.json` plus `gate-compare.mjs`: compares `tests` **and** `pass`, and fails if any LFS pointers remain | C9-F2, F10 | fix now | 0 | Claude | Neon | new files | — |
| M86 | Decision 6: re-pin the `postcards` `plate.json` `master.sha256` to the JPEGmini bytes | C9-F1, N9-04 (9b) | fix now (data) | 1 | Claude | Neon | `…/surfaces/*/plate.json` (the aftertone master) | — |
| M87 | `magick` tests skip with a warning when ImageMagick 7 is absent | C9-F4 | fix now | 0 | Claude | Neon | `coordination/vendor/{boatyard,showroom,stream}/*.test.mjs` | — |
| M88 | Gate scripts always pass `check_provenance.py --out $TMP/…` | C9-F6 | fix now (the default stays) | 0 | Claude | Neon | gate script only | M85 |
| M89 | `gauntlet.mjs`: `GAUNTLET_CHANNEL` env and a configurable port | C9-F8 | fix now | 0 | Claude | Neon | `L/tools/gauntlet.mjs:27,34,185-186` | — |
| M90 | Runbook: one browser at a time on the VM; a fresh tab instead of `reload()`; record "unverified" on OOM | C5-P5-11, C9-F7, C4 caveat | keep (process) | — | Claude | Neon | checkpoint doc | — |
| M91 | `runGame().dispose()` listener and `setup()` cleanup | N4-01, N4-07, C4-D1 (4a) | defer: Explore never calls dispose (`play.js:759`); decision 8 | — | — | — | — | — |
| M92 | Shared `loadWithRetry` and `decodeOptionalImage` helpers | C4-L4, N4-10 | defer: after M60 and M62, with the streaming work | — | — | — | — | — |
| M93 | Suspend audio on pause, live `matchMedia`, fullscreen timer, static mesh disposal | C4-L5, N4-11..13 | defer (low value) | — | — | — | — | — |
| M94 | Persistent reticle dot, prompt near the reticle, taller tickets | N7-07, C7-F5..F7 (7b) | dot and prompt: Steven Q2; tickets: Phase 2 | — | — | — | — | — |
| M95 | Hybrid touch detection, `atRegister` line check | N7-08, N7-09, C7-F9 | defer | — | — | — | — | — |
| M96 | Order and pickup mode bugs (stopwatch, `End run`, pickup pose), `GM-LOOP-01`, public-game perf items | N4-08 (rest), N9-01 (GM), N5 game parts | **defer (decision 8)** | — | — | — | — | — |
| M97 | Pre-warm programs with `compileAsync` on the cover | C5-P5-8 | defer: after M78 | — | — | — | — | — |
| M98 | Browser-process RSS grows across laps | C5-P5-9 | defer: investigate with a persistent profile | — | — | — | — | — |
| M99 | Byte-identical emissive maps; zone streaming and eviction of studies; KTX2 and 512² tiers | C5-P5-5, P5-2, P5-3, N5-10 | defer to Phase 2 (needs zones) | — | — | — | — | — |
| M100 | **Keep:** clean `game/` renderer (N5-11), core input (N7-10, N7-11), `node:test` suites (N9-10), lifecycle patterns (N4-14..20), `LabScene` eviction, `studyPrints`, GLB ETag, `shopTarget` purity (C7 §3), meshes (C5-P5-7) | both | keep | — | — | — | — | — |

---

## 3. Wave-0 additions (characterization only; must pass on the base, with known bugs as `test.todo` keyed by row)

| id | test | encodes | writer | reviewer | wired into |
|---|---|---|---|---|---|
| W0-1 | `game/test/viewport.test.js` with a fake renderer and window. It asserts the public cap: DPR 3 → 2. It also asserts that `fitToWindow` overrides a pre-set ratio of 1 on startup and on resize. `test.todo('M55: honours a caller maxPixelRatio')`. | N9-02, C5-P5-1 | Neon | Claude | `npm --prefix game test` |
| W0-2 | `L/tools/post-shop.test.mjs` extension: (a) a frozen `legacy` `shopTarget` copy, with equivalence over 10k seeded poses on non-Star Post banks and a synthetic bank (**the other-displays-unchanged guard**); (b) pinned pack-face grid; (c) R1–R8, R10a and R10b at the live poses as `todo:'M56'`; (d) R9 sold-out. R11 and R12 are `todo` under #15 and M70. | N9-03, C7 §2b, 7c | Claude | Neon | lab `node --test` glob |
| W0-3 | `L/tools/visibility-occluders.test.mjs`: (a) `shelfScreens` boards are currently all `across:false`, with `todo:'M58'`; (b) hall-chunk equivalence (same visible cell set before and after) for M74; (c) a pick-through sample of 10 named figures from N7-02 with `todo:'M57'` | N9-06, N5-04, N7-02 | Neon | Claude | lab glob |
| W0-4 | `L/tools/lifecycle-loads.test.mjs`, with a stubbed `fetch` and loader: (L1) `LabScene` failed images stay `'failed'` after revisits, `todo:'M62'`; (L2) one rejected pack, where today `Promise.all` rejects and the cross-pack mounts are lost, `todo:'M60'`; (L3) the deep link waits on all of `figures`, `todo:'M61'`. Where `collectibles.js` can't be loaded headless, use a pure-function extraction, or record a Playwright script under `L/tools/` (opt-in, not the default glob) and keep only the `LabScene` unit test in the glob. | C4-L1..L3, N4-05, N4-06 | Claude | Neon | lab glob (+ opt-in script) |
| W0-5 | `game/test/run-explore.test.js` (or a lab test): constructing `runGame` with a `job` creates a `ShiftView` today, `todo:'M69'` | N4-04 | Neon | Claude | `npm --prefix game test` |
| W0-6 | `L/tools/visitor-help.test.mjs` with a minimal DOM stub: `PageDown` and `E` reach window listeners while help is open, `todo:'M63'` | N7-03 | Claude | Neon | lab glob |
| W0-7 | M84, M85, M87, M88, M89 (gates and harness, listed above) | C9 | Claude | Neon | CI / gate |

Every W0 test stays under 10 s and needs no browser, except the opt-in scripts.

---

## 4. Performance budgets proposal

**Measurable here** (Linux VM, SwiftShader, 1280×800, DPR 1, `?qa=1`, one browser at a time). Each figure is device-independent at a fixed pose, or depends only on bytes. These are regression budgets, so a change may not exceed baseline + tolerance without a decision-log entry.

| Metric | Where | Baseline (source) | Proposed budget |
|---|---|---|---|
| Draw calls at named poses | `settle()` at `gate`, `loop`, `attic`, Star Post, Bay 17 | gate 483, loop 627, attic 610 (C5 tour); Station 554 (C9) | ≤ baseline +10% now; Phase 1 target ≤ 350 in the atrium after M58, M74 and M75 |
| Visible triangles at the same poses | same | gate 1.07 M, loop 1.28 M (C5); Station 1.27 M (C9) | ≤ baseline +10% |
| Programs after the 21-view tour | `renderer.info.programs` | 84 (C5) | ≤ 84; target ≤ 60 after M27 and M78 |
| GL texture MiB | `p5/glhook` tally | 741 at the cover, 2,352 after the tour (C5) | cover ≤ 741; tour plateau ≤ 2,352 (no lap-over-lap growth); Phase 2 target ≤ 450 per zone |
| Transferred bytes | CDP | cold 564.8 MiB, warm 7.7 MiB (C5) | cold ≤ +5%; warm ≤ 1 MiB after M80 |
| Settle time (`floorQA.settle`) | cold and warm | 31.7 s cold, 27–32 s warm (C5); 18.5 s with `cast=original` | report only on the VM (CPU contention), with no budget gate; target cold ≤ 20 s once studies are zone-loaded (Phase 2) |
| Per-frame buffer uploads standing still | M82 counters | 11 sites (N5-02) | 0 after M73 |
| `drawHall` repacks during a 360° turn | M82 counters | 72/72 (N5-06) | 0 after M74 |
| LFS pointers served, 4xx, console errors | smokes | 0 / 0 / 0 hydrated (C9) | 0 |
| Lab tests | gate | 2,276 pass after #37 | `tests` and `pass` don't drop (M85) |

**Needs Steven's Mac** (MacBook Air, Safari and Chrome, Retina DPR 2, Metal):
- median FPS and p95/p99 frame time on `EX-LOOP-01`;
- stall counts;
- the CPU/GPU split;
- real fill-rate cost before and after M55;
- resident GPU memory and macOS memory pressure on 8 GB;
- `FrontSide` (M77) and `alphaToCoverage` (M76) visual sign-off on real GPU MSAA;
- thermal throttling over a 60 s sample.

Proposed Mac targets to confirm: 60 FPS median, p95 ≤ 20 ms on the route at the M55 default DPR, no stall above 100 ms after settle, and no memory-pressure warning after 3 laps.

---

## 5. Questions for Steven

1. **Explore render resolution on Retina.** After M55, Explore draws at its intended cap. Should the default be **1.0** (today's code intent, softer) or **1.25** (sharper; more fill), with `?detail` giving 1.5?
2. **Aiming HUD.** Keep a dim centre dot when nothing is targeted, and move the "Take X · $N" prompt up near the reticle? Both are cheap Explore polish (M94).
3. **CI.** OK to add a GitHub Actions check (no LFS, about 1 minute) on PRs to `main`? Should a full-art LFS job (about 5.7 GB per run) run only on demand?
4. **Mac measurement session.** Can you run `EX-LOOP-01` once before and once after wave 1 on the MacBook Air? We would send one command and a results template. The cloud VM can't measure FPS or GPU memory.

---

## 6. Neon pair review folded in (`neon/refactor-audit @ 6ffe19c5`, `neon/pair-review-5-7-9.md`)

The Neon director reviewed pairs 5, 7 and 9 against this file, with decisions 5–9 applied. Pair 4 is still pending. Both directors agree on the amendments below, and they override the rows above where they differ.

**Pair 5**
- **M55 (DPR)** lands first and alone in wave 1a, after W0-1. Explore defaults to 1.0, `?detail` gives 1.5, the public game stays at 2, and `?power=high|low` is added (default `low-power`). This settles question 1 below unless Steven prefers 1.25.
- **P5-4 (ETag/304 on JS, JSON and CSS):** fix now in wave 1b; Neon owns `serve.mjs`. ETag and 304 apply only to static `!floor && !archive` responses, so `floorPage()` never serves stale `lab-*` meta after LFS hydration.
- **DoubleSide (N5-03 / P5-6):** a runtime `FrontSide` override in `finishCast()` and `signs.js`, with a thin-shell allowlist and a grayscale back-view diff. No GLB rebake in Phase 1; KTX2 and 512² come in Phase 2. Pair it with the sculpt shader consolidation (32 → ≤ 2) and `customProgramCacheKey`.
- **LabScene (P5-8 / N5-05):** keep the eviction design. Widen the `!detail` hysteresis from 1.5 m to 4.5 m, drop the `play.js:362` per-frame `lab.loading` poll, and zone-merge `solidMat` and `LabelAtlas`. `compileAsync` waits until after N5-03.
- **N5-09 (`figure-preview.js` sync readback and the 9.4 MiB RT never freed):** fix now, wave 1d.
- **N5-06 (static `drawHall`)** must land before wave-2 M44 moves `renderer.js` to `culling.js`.
- **`qa.js` telemetry:** `programs` and a passive GL tally, strictly behind `?qa=1`.
- **P5-9 (RSS climb):** deferred as a likely CDP harness artifact. It needs one no-CDP check.

**Pair 7: #27 scope**
These go into #27:
- the shared `ticket` export;
- a single-span `w: 1.38` rail occluder (0/324 punch-through, against 70 with split segments);
- the tightened stock boxes (`[base, base+.206]` dry, `[base, base+.204]` cold);
- `strict: true` on Star Post only;
- the 3-line `inspect.js` stale-prompt fix (R12).

R11, the `post-packs.js:125` spring-feed, follows right after as its own #15 PR, with before and after depletion renders.

- **R10 canonical stop:** `(-9.190, 0, 12.6662)`, with the 8 poses from `starpost-price-selection-diagnosis.md §5.2`. W0-2 (`claude/w0-w02`) adds these and keeps its own live probes at (-8.961, 12.536) as extra cases.
- **F5 (6 px idle reticle dot)** goes into wave-1 Explore polish. F6 (prompt by the reticle) and F7 (taller tickets) are deferred to the Phase 2 design review. That answers question 2 below, subject to Steven.
- **`jarbar` (+40 mm) and `moonmilk` (+21 mm) overhangs:** #27 stays data-gated to Star Post. Targeted `sweep.mjs` checks of jarbar, moonmilk and grins come later.
- **N7-02 to N7-07** stay in wave 1.

**Pair 9**
- **Baselines:** refresh to `baseline-c192e476.json`, where F1 is closed (`2,276/0/1`).
- **Routes:** `GM-LOOP-01` is dropped under decision 8. The public game keeps `verify` and `public-smoke.mjs` only.
- **EX-LOOP-01** is a continuous walk: Station → Bay 17 Try Me `(-15.46, 0, 14.55)` → Star Post → Register 02 → Station, with an optional lift. It takes fixed-pose counter snapshots at each stop. `explore-smoke.mjs` keeps Snack Express. No `floorQA.shop()` is needed.
- **Budgets (amends §4):**

  | Change type | Draws and triangles | Cold transfer bytes |
  |---|---|---|
  | Zero-behaviour waves | **≤ +2%** | ≤ +5% |
  | Intentional streaming or visual changes | ≤ +10% | ≤ +5% |

  Return textures may vary ±15%. `programs` must not grow. Console errors, 4xx responses and LFS pointers stay at 0. VM-unmeasurable metrics (FPS, p95, stalls, VRAM, DPR 2) are reported as `null` with `"unmeasured: swiftshader/no-gpu"`.
- **Tools:** `gauntlet-p9.mjs` folds into `L/tools/gauntlet.mjs` (no fork). Claude F5 and Neon N9-07 fold into M02. `refactor-gate.sh`, `gate-compare.mjs`, `explore-smoke.mjs` and `public-smoke.mjs` together implement M39.
- **CI:** a no-LFS `.github/workflows/check.yml` under 10 s, with full-LFS runs manual only. Both directors recommend it; Steven can still decline (question 3).

**Writer split (reconciles Neon's P9-W0-1…8 with §3)**
- W0-2 is already written by Claude (`claude/w0-w02 @ 90be8fc6`), so Neon reviews it rather than writing it.
- W0-1, W0-3 and W0-5 stay with Neon as in §3.
- **New W0-8 (Neon):** the `?qa=1` read-only `telemetry()`, `recordPacing()` and `walkRoute()` in `floor/qa.js`.
- **W0-7 (Claude) expands** to cover:
  - `perf-route.mjs` (WebGL2 hook, EX-LOOP-01, fresh-tab warm run, null/unmeasured schema);
  - the portable `gauntlet.mjs`, `check-side.mjs` and IM7-absent skips;
  - `baseline-c192e476.json`, `gate-compare.mjs`, `refactor-gate.sh`, `public-smoke.mjs`, `explore-smoke.mjs` and the rollback checklist;
  - `check.yml`.
