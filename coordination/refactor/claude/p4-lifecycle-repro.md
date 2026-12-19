# P4 · Lifecycle repro (Claude seat 4)

## 1. Scope and method

- **Commit:** `main@21cf5f31`, in my own worktree `/tmp/claude-0/s/188646723268/scratchpad/wt-p4`. I ran `git lfs checkout` from local objects only and `npm ci` in `game/`. Nothing in the repo was modified.
- **Scope:** decision 8 narrows this to Explore, the private display-lab floor. I tested the public game briefly and list it under *deferred*.
- **Servers:** `node art-source/shelf-atlas/display-lab/tools/serve.mjs 5294` serves the floor. It rewrites `game/index.html` to load `floor/play.js` at `/art-source/shelf-atlas/display-lab/floor/` (see `serve.mjs:225`). The public game ran under `vite preview --port 5295` after `npm run build`.
- **Driver:** Playwright headless Chromium 1243 with ANGLE/SwiftShader WebGL2, 1024×640 at DPR 1, on a Linux VM. These numbers say nothing about performance on a Mac.
- **Instrumentation:** an `addInitScript` (`p4/lib.cjs`) tracks the following:
  - net live `addEventListener` registrations per target and type
  - pending RAF callbacks, and RAF callbacks per displayed frame
  - live `setTimeout` and `setInterval` timers
  - Mutation and Resize observers
  - WebGL contexts, AudioContexts and their states
  - `HTMLMediaElement.play` targets
  - `error` and `unhandledrejection` events
- **Other readings:**
  - JS heap and `JSEventListeners` from CDP, taken after a forced GC.
  - `renderer.info.memory` and a scene traversal through `window.bopis`.
  - `EventBus` handler count and `loop.systems.length`.
  - Process RSS through `p4/rss.cjs`.
  - Stock state through `?qa=1` and `floorQA.settle()`.
- **Scripts and output:** scripts live in `/tmp/claude-0/s/188646723268/scratchpad/p4/` and write JSON to `p4/out/`.
- **Caveat:** the session shares a 14.3 GB memory cgroup across all seats. The OOM killer ended several of my runs, shown as `Target crashed` with `dmesg` "Memory cgroup out of memory". One Explore renderer takes about 1.8–3.3 GB RSS under SwiftShader while its JS heap is only about 80 MB. Runs were cut short where noted, and a cut-short run is not a leak.

## 2. Findings

| id | paths:lines and symbols | reproducible example | impact | proposed change | risks | test | rollback | verdict |
|---|---|---|---|---|---|---|---|---|
| L1 | `display-lab/lab/render.js:286-306` `LabScene.load`, catch sets `r.state='failed'`. `update()` (`:258-280`) only re-queues `'none'` | `MODE=tex node p4/d-lab-abort.cjs` aborts the first fetch of 3 shelf atlases (`prints/38.webp`, `25.webp`, `28.webp`, ERR_CONNECTION_RESET). Over 3 round trips (Digit2, Digit3, Digit1, then settle), `stock.failed` stays at those 3 every time and each URL is requested exactly once (`retried:[1,1,1]`). Output: `out/d-tex.json` | A single dropped request, such as Wi-Fi blinking or the dev server restarting, leaves those shelf faces untextured until reload. `floorQA` stock also reports them as failed. | In the catch, record `r.failedAt=performance.now()` and `r.retries=(r.retries\|0)+1`. In `update()`, treat `'failed'` as `'none'` once `retries<3` and 5 s have passed. Leave HTTP 404 permanent: check `response.status` and keep `'failed'` when it is 4xx. | Without the 4xx exclusion, a missing file would loop requests. The retry cap bounds that. | Repeat `d-lab-abort` with MODE=tex: after 1–2 settles, `failed` should be `[]` and each aborted URL should show 2 requests. | Revert the one-function change. | **fix now** |
| L2 | `display-lab/floor/collectibles.js:146-147` `gallery()` runs `await Promise.all(packs.map(figures))` before `studyQueue`. `figures()` (`:104-128`) defers pair models into `mounts` and places them only in the queue. Packs come from `cast-packs.js:1` | `MODE=base` then `MODE=pack node p4/d-lab-abort.cjs`, which aborts `scenery/station.glb`. 143 named meshes go missing, and **21 of them belong to the other packs**: moon_harlequin, tundra_belle, thornwail, ranger_gecko and hush_behind (attic); scoreblaze, crinkleton, orbit_raver and sporelight_drifter (collectibles); stripe_grinner, mab_milktooth and seam_stalker (loop); plus 8 Cabinet 13 carton parts. Meshes drop from 6782 to 6604 and `floorQA.settle()` rejects "Failed to fetch". Output: `out/d-base.json`, `out/d-pack.json`, `out/packs.json` | One failed pack hides every study-replaced hero in the store, including the Cabinet 13 pair and its cartons. They never fall back to the packed figure. | Replace that line with `Promise.allSettled(packs.map(figures))`, log each rejected pack, and keep running `studyQueue` for the `mounts` that did register. Optionally retry a failed pack once. | Low risk: `studyQueue` already copes with a partial set of mounts. The `figures` promise still rejects if a pack failed, because the QA settle check depends on that. | Repeat the `pack` run: the 21 cross-pack names should be present and only station.glb's own models missing. | Revert the line. | **fix now** |
| L3 | `display-lab/floor/play.js:279-283` disables `#browse` until `figures` settles. Inside it, `collectibles.js:41-43` `loadStudy` and `:106` use `loadAsync` with no timeout | `MODE=hang node p4/d-lab-abort.cjs` opens `?visit=cabinet&toy=mab_milktooth` and never answers `studies/**/*.glb`. **Explore store** stays disabled at 10, 30, 60 and 90 s (`out/d-hang.json`). With a normal network it enables after 17.1 s and 39 GLB requests (`p4/e0-toy-wait.cjs`) | One stalled study keeps the deep link's start button disabled until reload. | Wait only for the requested toy's own group, or race `figures` against a timeout of about 20 s and then enable. `study.focus` can aim at the packed copy. | The focus could land on the packed figure before the study swaps in. That is acceptable. | Repeat the hang run: button enabled by 25 s. | Revert. | **fix now** (small) |
| L4 | `collectibles.js:41-43`, 106 and 169; `signs.js:44`; `operations.js:9`; `jawbox.js:59`: every GLB and sheet load is one-shot with no retry | Covered by L2 and L3 | Interrupted loads only recover through a reload. | Add a shared `loadWithRetry(loader,url,{tries:2,timeout})` helper in `floor/` and use it at these 6 call sites. | Duplicated in-flight requests. Key them by URL. | Abort each pack once: the store should be complete after the retry. | Revert the helper. | defer: do after L1 and L2, together with pair 5's cache work |
| L5 | Explore AudioContext and pause: `bus.on('control:active')` in `play.js:705-708` hides the UI but no handler suspends audio | `ab-lab-restart.cjs`: while paused, `ctx 1/1` stays `running`. No `<video>` or media element was playing at any point (`media 0/0`) | Small idle cost: the audio graph runs while paused. No audible problem was observed. | Optionally `ctx.suspend()` on pause and `resume()` on resume in `scan-audio.js`. | Music timing on resume. | Check `ctx.state` is `'suspended'` while paused. | Revert. | defer (cosmetic or battery) |
| D1 | Public game only: `game/src/run.js:73-75` `Keyboard` and `PointerLook` register about 12 anonymous window, document and canvas listeners (`pointer-look.js:37-64`, `keyboard.js:18-29`) that `dispose()` (`run.js:160-165`) never removes | Static reading. No production path calls `dispose`, and `a-public-restart.cjs` showed 0 listener growth | Only matters if `runGame` is ever re-run in the same page (HMR or embedding). | Give both classes a `dispose()` and push them onto `cleanups`. | none | — | — | **defer** (decision 8; no live repro) |

### Reproduced as clean (no lifecycle bug)

**Explore floor, `?qa=1`**

- **Order, pickup and Explore restarts** (`ab-lab-restart.cjs`, `out/ab-lab-restart.json`): after a warm-up of each mode, I ran 10 restarts per mode, each going Start → W → (Explore: O, Q) → Escape → End run.
  - Unchanged: listeners 56, CDP listeners 94, RAF pending 1 at 1.00 per frame, timeouts 0, intervals 0, bus handlers 73, loop systems 12, DOM nodes 340, scene objects 7724, meshes 6797, errors 0, rejections 0.
  - Heap 82.4 → 78.8 MB.
  - Geometries 759 → 927 and textures 112 → 132 grew only on the first visits to new areas (lazy, not repeated).
- **Escape pause and resume** (same script): 30 cycles in Explore and 30 inside an order. Every counter above held identical, and the listener diff is `{}`.
- **Floors, lifts and freight** (`c-lab-travel.cjs`, `out/c-lab-travel-partial.json`): each cycle visits landings 1→2→3, O, Q, U, X, 4–7, N, then the Lantern Lift 1→2→3→1 and the freight lift 3→2→1, using `stepSim`.
  - Over 5 cycles, then an external OOM: heap 83.4 → 78.6 MB, listeners 56, RAF 1, timeouts and intervals 0.
  - Geometries 1257 → 1258 and textures 167 → 167. Renderer RSS 1841 → 1508 MB.
  - Texture streaming re-fetches about 35 atlases per cycle; these are served from the HTTP cache (max-age 300). Expected.
- **Re-entering with `?visit=checkout`** (`e-visit.cjs` part 1, `out-e-part1.log`): 6 cycles of Explore → Q, E → U, O → End run. The spawn was identical every time (`-9.6,0,13.68`), heap 80.0 → 80.6 MB, listeners 56, geometries 343 → 344.
- **Navigating ?visit= links** (part 2): stopped by a shared OOM after 2 navigations (holding, then snacks). Not conclusive.
- **Reloading mid-load** (`MODE=reload d-lab-abort.cjs`): 10 reloads at 0.3–9 s during load, then a full load. The final state matches a clean load: textures 71, geometries 469, stock 0/286, failed 0, errors and rejections 0. The server kept running.

**Public game, deferred**: 10 restarts, 30 pause/resume cycles and 10 swaps between order and Explore (`a-public-restart.cjs`). Listeners 33, RAF 1, timeouts 0 and bus handlers 22 held flat. Geometries 19 → 21 once (color look), heap 6.8 → 8.0 MB.

**Not bugs:** the "Missing shelf preview `casting/refs/thumbsquish.jpg` / `vitreel.jpg`" warnings come from LFS objects that weren't fetched locally ("content not local"), so they are environment-specific.

## 3. Good, leave alone

- Every floor subscription is registered once in `setup()`, and the `bus.on('start')` handlers reset state rather than re-subscribing. This covers `play.js:431`, `pickup.js:30`, `shop-view.js:135`, `inspect.js:240`, `music.js:32` and `directory.js:58`.
- Pausing is pure: `renderer.setAnimationLoop` keeps running and `loop.reset()` stops fixed steps (`run.js:145-148`). There is no RAF churn.
- On re-entry, `lanternRide.cancel()`, `cargoRide.cancel()`, `leaveTrain()`, `beforeGuide=null` and the eye-height reset are all handled (`play.js:431-459`).
- `menuView` coalesces paints with a `pending` flag (`play.js:192-212`).
- `LabScene.load` already closes the bitmap when a load becomes stale (`render.js:300-301`).
- `loadStudy` falls back to the packed figure when a single study fails. Only a failed *pack* cascades, which is L2.
- `run.js` has a cleanups array, and `ShiftView`, `OrderHud` and `StartScreen` all dispose.

## 4. Questions for Neon 4

1. Do you agree that L1's retry should exclude 4xx and stop after 3 tries? Would you rather retry on revisit, meaning a `'failed'` image becomes `'none'` when it leaves the release range?
2. For L2, should a failed pack retry once automatically, or should we just show the cross-pack heroes and log the failure?
3. For L3, should the deep link wait only for the requested toy's group? That needs `studyQueue` to expose a promise per group.
4. Pair 5: an Explore renderer reaches about 2–3 GB RSS with an 80 MB JS heap under SwiftShader. Can you attribute the off-heap memory (decoded images, GLB buffers)? That ceiling is what ended our runs.
