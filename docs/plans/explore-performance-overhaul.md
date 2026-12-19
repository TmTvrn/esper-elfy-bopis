# Explore Store Performance Diagnosis & Overhaul Plan (Issue #12)

> **Status:** Planning only — docs-only branch (`neon/perf-overhaul-plan` from `origin/main` @ `6026f1be`)  
> **Owner:** Cloud Neon Performance Lead & Read-Only Reviewers  
> **Scope:** Read-only code, asset, rendering, streaming, CPU, and layout-occlusion audit of `art-source/shelf-atlas/display-lab/floor/play.js` and its dependencies. Zero runtime, asset, layout, or settings changes in this pass.  
> **Related:** [Issue #12](https://github.com/TmTvrn/esper-elfy-bopis/issues/12) · [Team idea log](../bopis-idea-checklist.md#team-idea-log) · [Previous startup measurements](../../coordination/vendor/explore-loading.md) · [Floor plan revisions](../bopis-floor-plan-revisions.md) · Biomes (#13) · 50-Vendor Checkout (#14) · Independent Review (#15)

---

## Executive Summary

Steven reported sluggish movement in the private Wonder Wheel **Explore Store** on his MacBook Air. Read-only forensic inspection of `art-source/shelf-atlas/display-lab/floor/play.js`, all 815 modules under `floor/`, `game/src/`, `tools/serve.mjs`, and hydrated assets at `6026f1be` identified **seven major verified structural causes** — led by two MacBook-specific bottlenecks that are completely invisible on headless Linux VM runs:

1. **Observed Fact — Silent Retina DPR 2× Override Bug (4× Pixel Load on MacBook Air, Invisible on VM):** `art-source/shelf-atlas/display-lab/floor/play.js:178` sets `renderer.setPixelRatio(Math.min(devicePixelRatio, query.has('detail') ? 1.5 : 1))` intending DPR `1.0` by default, **but `game/src/run.js:71` immediately runs `fitToWindow()` (`game/src/ui/viewport.js:3,10`), which unconditionally overwrites `pixelRatio` to `Math.min(devicePixelRatio || 1, 2)` on startup and every resize.** Paired with `antialias: true` (4× MSAA) and `powerPreference: 'low-power'` (`play.js:177`), a Retina MacBook Air (`DPR = 2`) shades **4× pixels (~5.2M–5.6M × 4× MSAA)** while DPR-1 Linux VM tests (`1024×640`) never trigger this path.
2. **Observed Fact — ~5.85 GB Uncompressed Permanent GPU Texture VRAM (97% Never Evicted):** Approved studies (`cabinet-casts.js:223`) grew from 169 (in `explore-loading.md`) to **205 installed GLBs** (`443.36–464.89 MB` disk, **815 × `1024×1024` RGB PNG maps = `4,557.7 MB` / `4.56 GB` RGBA8 + mipmaps**). `study-queue.js:48-56` continuously drains all 205 GLBs on main-thread `GLTFLoader.parse()` + `finishCast()` even if the player never leaves The Station, and **`collectibles.js` never calls `.dispose()`**. Non-study permanent textures add another **~1.19 GB** (41 feature WebPs `363 MB`, 31 brand sheets `258.6 MB`, 8× 2048² `LabelAtlas` pages `179 MB`, ~26 procedural `CanvasTexture`s `~184 MB`, 48 vendor-live prints `75.7 MB`, 3× 2048² floors `67.1 MB`, etc.). Total resident VRAM approaches **~5.85 GB** — severe unified-memory pressure on an 8–16 GB MacBook Air.
3. **Observed Fact — Heavy Branched PBR Shaders + Disabled Backface Culling:** All 205 approved studies create full `MeshStandardMaterial`s (4–5 1024² maps each), **198 of 205 set `doubleSided: true`**, and 24 `floor/` files inject `onBeforeCompile` (**22 without `customProgramCacheKey`**), compiling **~34+ distinct PBR programs** with **10–30 `else if` fragment branches** (`vendor-sculpt-10..21-finish.js`, `local-sculpt-finish.js`) to fake reflections because `envMap = 0`.
4. **Observed Fact — ~6.0M+ Scene Triangles & Zero Figure LODs:** Collectibles total **3,171,747 instanced tris** across 440 models / 755 placements (single outliers up to `37,972` tris for `brood_heart_3d` and `32,894` for `wave_sprite`; **168 large placements `size >= 0.8` have `maxDistance = Infinity` = `832,798` tris never distance-culling**), plus `2,210,712` near / `1,145,776` far Hall Kit tris and `~295K` LabScene tris.
5. **Observed Fact — Per-Frame CPU & Off-Screen GPU Upload Overhead:**
   - **10–14+ unconditional off-screen GPU buffer uploads every frame** even standing still at The Station (`twill.js:220-254` Floor 02 CPU vertex skinning + position/color upload, `wonder.js:308-344` ×3, `train.js:163-185`, `luna-line.js:108-182` outdoor airship ×2 while indoors, `hall.js:386-394`, `marble-run.js:48-56` ×2, `cart-shadows.js:50-58`), plus 15–25 more visible across the open 3-floor atrium.
   - **`drawHall` full-pool repack (`renderer.js:44-69`):** Toggling even 1 of 1,921 6 m hall cells or crossing 10/12/20/30 m LODs during a turn copies and re-uploads up to **4.39 MB** (`instanceMatrix` + `instanceColor`) to the GPU, while all 1,921 hidden source `InstancedMesh`es remain in `scene.children`.
   - **`LabScene.update` per-frame thrashing (`play.js:362`)** while `lab.loading > 0`, with only a `1.5 m` release hysteresis (`14 m` load / `15.5 m` unload).
   - **Per-frame reticle raycast & DOM churn:** `figure-aim.js:106-173` duplicates `shelfScreens.prepare()` and runs **3-edge-per-triangle CPU `distanceSqToSegment`** whenever a sweep grazes any padded AABB (`+11.5 cm`); `inspect.js:275-276` and `hud-system.js:15-28` write DOM text unconditionally; `figure-preview.js:80` triggers a synchronous `glReadPixels` stall.
6. **Observed Fact — 904-File Uncached HTTP/1.1 ESM Waterfall & Eager Startup Work:** `play.js` statically imports **904 ES modules (5.10 MB)** over HTTP/1.1 (`tools/serve.mjs:320` sends `Cache-Control: no-cache` with **no ETag/304 on `.js`**), and startup synchronously builds **3 full-floor A* grids = 791,856 cells (9.82 MB)** in `ShiftSystem` (duplicated to **19.6 MB** in `pickup.js:35`).
7. **Observed Fact — Lighting & Shadows Are Ruled Out:** Main scene uses only **3 static lights** (`1 AmbientLight + 2 DirectionalLights`), **0 Point/Spot/Hemi/RectArea lights**, **0 shadow maps** (`shadowMap.enabled = false`), and **0 `envMap`/PMREM**.

> **Critical Epistemic Boundary:** **Zero sustained MacBook Air hardware FPS measurements exist yet.** Prior measurements in `coordination/vendor/explore-loading.md` ran on a Linux VM with **SwiftShader software WebGL**, `1024×640`, `DPR 1`, `prefers-reduced-motion: reduce`, and an older 169-study set. All MacBook Air millisecond impact rankings below are explicitly labeled **Hypotheses** paired with read-only **Falsification Tests** to run on Steven's MacBook Air before implementation.

---

## 1. Measurement, Diagnostics & Evidence Separation

### 1.1 Existing Diagnostics Inventory (Observed Facts)

| Surface | Trigger | Source | Readout / Behavior | Key Blind Spot |
| :--- | :--- | :--- | :--- | :--- |
| **`?perf` + `Y`** | URL `?perf`; `KeyY` toggles culling & `lab.mergeDistant` | `floor/renderer.js:93-112` | `submitted/batches · calls · triangles` (250 ms throttle) | No frame-time ms, p50/p95/p99, stall counts, CPU/GPU split, or memory/texture counters. |
| **`?debug` HUD** | URL `?debug` (`play.js:440`) | `game/src/game/systems/hud-system.js:3-29` | Area, rounded EMA FPS (`fps += (1/dt - fps)*0.1`), coords, yaw/pitch | `0.1` EMA + `dt <= 0.25` clamp (`loop.js:27`) completely hides 50–250 ms stalls; writes DOM every 250 ms even when `#hud.hidden === true`. |
| **`?qa=1` Bridge** | URL `?qa=1` (`tools/gauntlet.mjs`) | `floor/qa.js:5-61` | `settle(key)` stats + `pacing()` (45 `rAF` deltas) | Fixed shots freeze `dt = 0` (`play.js:338`, disabling animations/turns); `gauntlet.mjs:37` forces `1280×800`, `DPR 1`; only runs live pacing on pickup, never Explore turns or warm-vs-cold. |
| **`window.bopis`** | Always attached | `game/src/run.js:149` | `{ layout, world, scene, player, controls, cameras, renderer, bus, loop }` | Allows zero-edit read-only DevTools profiling on Steven's MacBook Air today. |

### 1.2 VM Evidence vs. Missing MacBook Air Evidence

| Category | Already Observed (Verified in Repo) | Missing (Required on Steven's MacBook Air) |
| :--- | :--- | :--- |
| **Cold Startup (`explore-loading.md`)** | Headless Linux Chromium `156.0.8078.79`, **SwiftShader CPU software WebGL**, `1024×640`, `DPR 1`, `prefers-reduced-motion: reduce`, old 169-study set (`258` GLBs / `369.7 MB` with optional WebP cache): cover `12.00 s`, cover+models `37.20 s`, first Explore draw `3.06 s`, Entrance settled `48.34 s`, Rooms on a Reel `58.23 s`, Finders & Keepers `64.67 s`, CPU RSS `~1.78 GiB` *(explicitly excluding GPU process)*. | Real Apple Silicon WebGL 2 (`ANGLE Metal`), current **205-study PNG GLB set (`443.36 MB`)**, **unreduced motion**, native Retina `DPR = 2` viewport, and macOS Activity Monitor **GPU Process Memory + Memory Pressure**. |
| **Sustained Frame Rate & Stalls** | **None.** Both `explore-loading.md:24-25` and `PICKUP.md:65` explicitly state existing timings do not establish steady GPU frame rate. | Median FPS, **p50 / p95 / p99 / max frame ms**, stall counts (`>33.3 ms`, `>50 ms`, `>100 ms`), CPU vs. `render()` vs. GPU-wait split across Chrome and Safari. |

### 1.3 Repeatable MacBook Air Capture Protocol (Zero-Edit Read-Only)

**Required Session Metadata:** MacBook Air model/chip (M1/M2/M3/M4, GPU cores), unified RAM (`8 / 16 / 24 GB`), power/battery/thermal state, macOS version, browser & version (primary **Chrome**, verify **Safari**), `UNMASKED_RENDERER_WEBGL`, CSS `innerWidth × innerHeight`, runtime `bopis.renderer.getPixelRatio()`, URL flags (`?perf&debug` baseline + A/B `&cast=original`, `&detail`, `prefers-reduced-motion: reduce`), and `BOPIS_MODEL_CACHE` state.

**Seven Standardized Scenarios (15–30 s each, using DevTools Performance + console `rAF` ring buffer on `window.bopis`):**

| ID | Scenario | Exact Route / Inputs | Isolates |
| :---: | :--- | :--- | :--- |
| **S1** | **Cold Start at The Station** | Hard reload (`Cmd+Shift+R`) → time to cover draw → click Explore immediately at `(0, 0, 1.6)` → hold 15 s, then walk 10 m toward Wonder Wheel while streaming. | Cold 904-ESM waterfall + sync `setup()` + `studyQueue` / `LabScene` streaming stalls. |
| **S2** | **Settled 360° Turns (Station Atrium)** | Wait until Network idle & `lab.loading === 0`. Stand at `(0, 0, 8)` facing Wheel. Hold `L` for two 360° turns (~10 s). Repeat at ¼ window size (`B1`), DPR 1 (`H1`), and with `Y` toggled (`B2`). | Fill-rate vs. draw calls vs. `drawHall` repack (`B3`) vs. `figure-aim` sweep (`B5`) with zero streaming noise. |
| **S3** | **Dense Aisles (Floor 01 & 02)** | Walk 25 s along West/East aisles (Split Grins, Splashworks, Discovery Lab, Cabinet 13, Rooms on a Reel) with gentle pans. | `LabScene` load/evict cadence, `setDetail` swaps, PBR study shading, reticle raycast CPU. |
| **S4** | **Department & Floor Transitions** | Climb Curved U-Promenade `01 → 02 → 03`, ride Lantern Lift (`O → 3 → 1`), press `Q` (Checkout) and `U` (Pickup Room). | 3-floor open atrium visibility explosion, sudden batch un-culling, `LabScene` mass re-queueing. |
| **S5** | **Timed Pickup Mode** | Run `Three-stop pickup` + `Tab` directory open/close + `Stage 03` + `Bay 03` curbside handoff. | `floorPlanner` A* replan (`0.13 s` cadence), `directory.js` 2D canvas redraws. |
| **S6** | **Dense Checkout Baseline** | Press `Q` (jumps to Star Post checkout), verify current shopper state (`Digit0` toggles shoppers ON/OFF — confirm shoppers are active) → pan 6-brand rack, pick 6 items (`E`), pay; record `renderer.info` facing atrium. | Baseline checkout draw/VRAM headroom before scaling to 50 vendors (#14). |
| **S7** | **Repeat Warm Visit + `Cmd+R`** | (a) After touring all 3 floors (uploading max sculpt textures), return to exact **S2** pose and repeat 360° turn + **S3** walk. (b) Warm reload (`Cmd+R`) and repeat **S1**. | (a) Exposes 5.85 GB unified-memory/VRAM leak (`A4`/`H2`); (b) Exposes uncached 904-file ESM & `304` GLB re-parse (`A2`). |

---

## 2. Rendering, Geometry, Materials & VRAM Audit

### 2.1 Renderer Configuration (`floor/play.js` vs. `game/src/`)

| Setting | Explore Store Actual Runtime | Citation | Impact |
| :--- | :--- | :--- | :--- |
| Renderer / AA | `WebGLRenderer`, `antialias: true` (4× MSAA) | `floor/play.js:55,177` | High bandwidth cost at 2× DPR on integrated Metal GPU. |
| `powerPreference` | `'low-power'` *(vs. `'high-performance'` in `game/src/render/backend.js:9`)* | `floor/play.js:177` | May throttle clocks or force integrated GPU on dual-GPU Macs. |
| **`pixelRatio`** | **`play.js:178` sets `1` (`1.5` `?detail`), IMMEDIATELY OVERWRITTEN to `Math.min(devicePixelRatio, 2)` on startup & resize!** | `game/src/run.js:71` → `game/src/ui/viewport.js:3,10` | **4× shaded pixels (~21M+ MSAA samples/frame)** on Retina MacBook Air; invisible on DPR-1 VMs. |
| Lighting / Shadows / Env | `1 AmbientLight` + `2 DirectionalLights`; `shadowMap.enabled = false`; `0 envMap`/PMREM | `lights.js:12-14`, `hall.js:240-242` | **Ruled out** as a bottleneck. |

### 2.2 Scene Geometry, Draw Calls & Shaders (Observed Facts)

- **Pre-cull draw calls:** **~2,250–2,550** across **~3,100+ `watchStore` batches** + **27 files** calling `scene.add()` without `track()` (`wonder.js`, `speedway.js`, `luna-line.js`, `sky-ray.js`, `lantern-car.js`, `freight-car.js`, `shopper-parade.js`, `hall.js` slabs/`movingMarbles`, `windows.js` sky dome, `ollo`, etc.). Open atrium overlooks expose **~600–1,100+ active draws**.
- **Scene geometry (~6.0M+ total triangles in memory, zero figure LODs):**
  - **Collectibles (`440` models, `755` placements):** **3,171,747 instanced tris** (`205` approved = `931,602`; `74` companions = `675,949`; `161` packed-only = `1,564,196`). Single outliers: `brood_heart_3d` (`37,972`), `wave_sprite` (`32,894`), `spume` (`2×28,252`), `verdigris` (`2×21,574`), `cerebrax_3d` (`4×14,917`), `matron_clutch` (`11,046`). **168 large placements (`size >= 0.8`)** have `maxDistance = Infinity` (**832,798 tris** never distance-cull).
  - **Startup parse waste:** `collectibles.js:147` eagerly downloads/parses all 4 scenery pack GLBs (**2,649,258 tris / 49.4–51.8 MB**) even though **279/440** models are immediately replaced.
  - **Hall Kit (`hall.js:18-78`):** `57,769` instances / `1,921` cells = **2,210,712 near / 1,145,776 far tris** (pooled to ≤11 draws, but all 1,921 disabled source `InstancedMesh`es remain in `scene.children`).
  - **LabScene (`254` displays + signs):** `~295K` tris; `1,113` near / `658` far draws.
  - **Mascots (`15` GLBs, `122,785` tris), Jawbox (`32,840` tris), Operations (`28,676` unique tris), Sky Dome (`9,024` tris), 65 Live Features (`~150K–350K` tris).**
- **Materials & Custom Shaders:**
  - `223+` `MeshStandardMaterial`s (**198/205 approved studies set `doubleSided: true`**, disabling backface culling on closed solid toys!).
  - `32` `onBeforeCompile` sites across `24` `floor/` files (**22 omit `customProgramCacheKey`**), compiling **~34+ distinct PBR programs** with **10–30 `else if` fragment branches** (`vendor-sculpt-10..21-finish.js`, `local-sculpt-finish.js`), causing both fragment ALU pressure and lazy first-sight `gl.linkProgram` hitches.
  - `264` `MeshPhongMaterial`, `296` `MeshBasicMaterial`, `21` `ShaderMaterial`, `53` `transparent: true` materials + `42` packed glass sub-meshes + `910` `LabScene` shadow quads, plus **`alphaToCoverage: true`** on all 31 brand sheets (`collectibles.js:172`, 430 instances).

### 2.3 Resident GPU Texture VRAM Breakdown (Observed Facts)

| Texture Pool | Count | Resolution | Est. GPU VRAM (RGBA8 + Mips) | Evicted? | Source |
| :--- | ---: | :--- | ---: | :---: | :--- |
| **Approved Study GLB Maps** (205 models) | **815** | `1024×1024` PNG | **4,557.7 MB (4.56 GB)** | **NO** | `cabinet-casts.js:223`, `study-queue.js:49` |
| **Feature Vendor Prints** (`prints/vendors/*.webp`) | 41 | Up to `2048²` | **363.0 MB** | **NO** | `features-live.js`, 34 `TextureLoader` files |
| **Brand Logo Sheets** (`brand-sheets.js`) | 31 | Mostly `1254²` WebP | **258.6 MB** | **NO** | `collectibles.js:168-183` |
| **Procedural Feature `CanvasTexture`s** | ~26 | Up to `2048×1536` | **~184.0 MB** | **NO** | 25 `floor/*-art.js`, `*-packs.js`, `*-live.js` |
| **`LabelAtlas` Pages** (`2,075` unique labels) | 8 | `2048×2048` Canvas | **179.0 MB** | **NO** | `lab/labels.js:3` |
| **Checkout/Counter Vendor Prints** | 48 | `480²–768²` WebP | **75.7 MB** | **NO** | `vendor-live.js:105-129` |
| **Hall Floors (3× `2048²`) + Distant `00.webp` + Jawbox + Mascots + Sky + Ops** | 41 | `128²–2048²` | **149.0 MB** | **NO** | `hall.js`, `windows.js`, `jawbox.js`, `signs.js`, `operations.js` |
| **`LabScene` Streamed Bay Prints** (286 keys) | ~15–40 | `512–1024` | **~60–150 MB** | **YES (`>15.5 m`)** | `lab/render.js:256-316` |
| **TOTAL RESIDENT TEXTURE VRAM** | **~1,040** | — | **~5,827–5,917 MB (~5.85 GB)** | **97% Permanent** | — |

---

## 3. Streaming, CPU Loop & Falsification Matrix

### 3.1 Class A — Cold Loading & Streaming Stalls (Hitches > 50 ms)

| ID | Suspected Cause & File Citation | Mechanism | Read-Only Disproof / Falsification Test |
| :---: | :--- | :--- | :--- |
| **A1** | **Unbounded 205-GLB `studyQueue` drain** (`study-queue.js:48-56`, `collectibles.js:156`, 443 MB / 815 PNGs) | Main-thread `GLTFLoader.parse`, PNG decode, `finishCast`, first-view `texImage2D` & PBR shader link spikes during first 30–60 s. | Compare `/floor/?cast=original&perf` (0 approved studies) vs. default `/floor/?perf` for 60 s after Explore click. **Falsified if** Long Tasks (>50 ms) & max spike drop <60%. |
| **A2** | **904-file HTTP/1.1 uncached ESM waterfall + sync startup** (`serve.mjs:320` no ETag on `.js`; `shift-system.js:14` + `pickup.js:35` = 19.6 MB A* grids; 3× 2048² floor canvases; 65 sync `features-live`) | Cold & warm `Cmd+R` startup delay (not steady FPS). | Record DevTools Network + Performance trace on cold load and `Cmd+R` warm reload. **Falsified if** ESM waterfall + sync `setup()` < 1.5 s. |
| **A3** | **`LabScene.update(p)` per-frame polling + `1.5 m` hysteresis thrash** (`play.js:362`, `lab/render.js:256-312`) | Polls 254 bays + filters/sorts `loadQueue` every frame while `loading > 0`; double `createImageBitmap` + `texImage2D` on 14–15.5 m crossings. | Compare walking pass (`lab.loading > 0`) vs. stationary 360° turn (`lab.loading === 0`). **Falsified if** spike rate is identical when `lab.loading === 0`. |
| **A4 / H2** | **~5.85 GB Unified-Memory / VRAM Exhaustion** (`collectibles.js` zero disposal; `cabinet-casts.js`) | Late-session / repeat-visit Metal texture paging & memory compression after touring all 3 floors. | Record Activity Monitor GPU Process memory + Memory Pressure + Station S2 p95 at t0 (arrival) vs. t3 (after visiting all 3 floors) AND vs. `?cast=original`. **Falsified if** t3 p95 equals t0 (±10%) and GPU memory stays flat. |
| **A5** | **Sync `glReadPixels` on figure inspect & video shader recompile** (`figure-preview.js:80`, `rainfilm-live.js:104`) | 30–120 ms single-frame stall pressing `E`/`,`/`.`, or crossing 17 m from cinema screens (`material.needsUpdate = true`). | Record DevTools Performance trace pressing `E`/`.` and crossing 17 m at Splashworks. **Falsified if** spike < 16.7 ms. |

### 3.2 Class B — Sustained Frame-Time Bottlenecks (Persistent Low FPS After Settling)

| ID | Suspected Cause & File Citation | Mechanism | Read-Only Disproof / Falsification Test |
| :---: | :--- | :--- | :--- |
| **B1 / H1** | **Retina DPR 2× Override (`viewport.js:10` clobbering `play.js:178`) + 4× MSAA + `low-power` GPU** | **GPU fragment/fill-rate saturation** (4× pixels + 4× MSAA resolve) on MacBook Air; invisible on DPR-1 VM. | Log `bopis.renderer.getPixelRatio()`; in DevTools force `setPixelRatio(1)` + test ¼ window area on S2. **Proven if** DPR is `2` and forcing DPR `1` cuts frame time ≥35% on MacBook Air. **Falsified if** <10% change. |
| **B2 / H3+H5** | **PBR `onBeforeCompile` 10–30 branch shaders + 198/205 `doubleSided` + ~600–1,100 draws + 3.17M un-LODed tris** | Fragment ALU, vertex quad-overdraw, and WebGL→Metal draw-call encoding overhead in open atrium & dense study views. | At ¼ viewport (eliminating fill-rate): toggle `Y` (`?perf`), compare `?cast=original` vs. default, and test swapping study materials to `MeshLambertMaterial(FrontSide)` in console. **Falsified if** `calls < 300` and material/figure toggles shift frame time <10%. |
| **B3 / H4** | **`drawHall` Full-Pool TypedArray Repack + `bufferSubData` on Turns** (`renderer.js:44-69`, up to `4.39 MB`) | CPU memory copy + WebGL buffer stall whenever any single 6 m hall cell changes visibility/LOD during turns. | Compare settled stationary frame time (`changed === false`) vs. constant 360° turn (`J`/`L`, `lab.loading === 0`) at ¼ viewport; check `drawHall` in JS flamegraph. **Falsified if** `onBeforeRender + drawHall` < 1.5 ms on turn frames. |
| **B4** | **10–14+ Unconditional Off-Screen GPU Uploads & 75+ `moving` Callbacks** (`twill.js:220-254`, `wonder.js:308-344`, `train.js`, `luna-line.js`, `hall.js:386`, `marble-run.js`, `cart-shadows.js`, etc.) | Per-frame JS CPU + WebGL `bufferSubData` floor even standing still in The Station. | Toggle DevTools `prefers-reduced-motion: reduce` (freezes `time` & omits `twill`/`luna-line`/etc. at `play.js:244,273,339`) at static Station pose. **Falsified if** delta < 1.0 ms. |
| **B5** | **Per-Frame Inspection Raycast & Unconditional DOM Churn** (`inspect.js:254-278`, `figure-aim.js:106-173`, `hud-system.js:15-28`) | Duplicate `shelfScreens.prepare()`, 3-edge-per-tri CPU `distanceSqToSegment` on AABB grazes, and per-frame Style/Layout recalcs during turns. | Capture JS flamegraph panning past `Cabinet 13` / `Prize Acts`; sum `inspectionTarget` + `study.hit` + Layout recalc. **Falsified if** < 1.0 ms at p95. |
| **B6** | **`watchStore` $O(\text{batches} \times \text{boards})$ Occlusion Loop** (`renderer.js:123-142`, `visibility.js:81-114`) | Linear scan of ~3,100 batches × 51 unsorted boards every frame even when camera is static. | Measure `racks.hides` + `watchStore` self-time in JS flamegraph. **Falsified if** < 1.0 ms/frame. |

---

## 4. Layout & Merchandising Evaluation (Advising #13, #14 & #15 Before Lock)

![Sightline, Occlusion & Streaming Zone Evaluation](perf-sightline-occlusion-map.svg)

### 4.1 Hard Spatial & Occlusion Constraints for Layout Lock

1. **Sightline Cap:** Cap general retail aisle sightlines at **≤ 18–22 m** (vs. today's `40–58 m` perimeter/rear runs). Permit at most **1–2 hero vistas** (`26–28 m` to Wonder Wheel, `19.5 m` Odd Orchid portrait runway) **only** when backed by a solid opaque architectural backdrop.
2. **Atrium Cross-Floor Isolation:** The `21.6 × 20.0 m` (`432 m²`) central void (`visibility.js:45`) currently exposes all 3 floors simultaneously. Both layouts MUST ring Loop & Attic balcony edges with **solid opaque parapets (`≥ 1.1 m` high)** and **dropped soffit fascias (`≥ 0.8 m` below slab)**, and NEVER place high-density small-SKU walls or animated displays facing directly across the open void.
3. **Mandatory `opaqueBacks` Occluder Cores:** Every sculpted biome bend, rock wall, greenhouse partition, and portal pier MUST embed a clean conservative solid plane **`w ≥ 6.4 m, h ≥ 2.6 m`** registered in `scene.userData.opaqueBacks` so `visibility.js:shelfScreens()` culls downstream 6 m hall cells and sculpts.
4. **Canopies, Ride Paths & Portal Prefetch:**
   - **Tall Canopies (Little Wild Living Roof, Goo Fold):** Author canopy foliage/ribs as **opaque or `alphaTest` cutout** (`≤ 1` instanced kit per biome) — **forbid** stacked `transparent: true` foliage layers (fill-rate killer on MacBook Air). Low-hanging opaque canopies (`2.6–3.9 m` clear) actively help performance by occluding upper vaults and distant signage!
   - **Ride Paths (Zoomkin / Glide Bay Oval):** Enclose behind a `0.90 m` safety curb and a rear/north occlusion hood (`w ≥ 7.5 m`, e.g., Veyr Dark Bay) so ride animations only tick when the shopper faces or enters the arena.
   - **Compressed Portals (Basalt Workshop Passage, Ice Portal, Zipper-Arch):** A `2.2–3.8 m` framed threshold with opaque flanking piers provides a **1.5–2.5 s streaming prefetch window** to warm the next biome's `≤ 25–35` active sculpts while hiding eviction of the previous zone.
5. **50-Vendor Shared Checkout Aisle (#14) — Hard Scaling Constraints:**
   - **CRITICAL TRAP AVOIDED:** `vendor-live.js:105-129` currently allocates **1 `Texture` + 1 `MeshBasicMaterial` + 1 `InstancedMesh` draw call per vendor**. Replicating that for 50 checkout vendors would inject **+50 draws and 130–270 MB VRAM** into the already heavy Station/Checkout view.
   - **Mandatory Budget (Memory Math Reconciled with #14):** One `2048×2048` RGBA8 texture with full mipmaps consumes **`22,369,620` bytes (`21.33 MiB`)** — two `2048²` sheets total **`42.67 MiB`** plus any extra `LabelAtlas` page. To hit a strict **`≤ 22 MB` (`≤ 21.33 MiB`)** checkout VRAM ceiling without KTX2, pack all 50 purchase IDs into **one combined `2048×1920` pack-and-ticket atlas (`20,971,484` bytes / `20.00 MiB`, `8×7` cells)** — or if pack + rail sheets stay separate, budget `≤ 32–43 MiB` (`1× 2048²` + `1× 2048×1024` = `32.00 MiB`) — keeping **`≤ 4` draw calls total**, **`1–2` merged `world.solids`** (never 50 per-vendor solids), **`50` purchase IDs**, `≥ 14–16 cm` minimum facing pitch (`≥ 22–28 cm` recommended with `≥ 52 mm` vertical hitbox dead-band), a solid checkout back-screen, and debounced/virtualized `product-guide.js` DOM rendering.

### 4.2 Side-by-Side Performance Evaluation of #13's Two Proposed Plans

| Criterion | Current Baseline (`6026f1be`) | **Plan A — "The Braided Ribbon"** | **Plan B — "The Star-Hub Constellation"** |
| :--- | :--- | :--- | :--- |
| **Max General Sightline** | `40–58 m` (exposes 8–12 depts) | `14–20 m` (with mandatory `≥ 6.4 m` serpentine baffles) | **`13.5–18 m`** (thick `6.5–12 m` radial portal piers) |
| **Simultaneous Biomes in Frustum** | `4–6+` across 3 floors | `≤ 2` (requires strict baffle discipline) | **`≤ 1.5`** (strongest native isolation) |
| **Est. Peak Culled Draws / Active Sculpts** | `600–1,100+` draws / `205` resident | `≤ 220–250` draws / `≤ 30–35` active sculpts | **`≤ 180–200` draws / `≤ 25–28` active sculpts** |
| **Timed Pickup Streaming Risk** | Crosses open center & whole floor | **Low** — straight `3.2 m` West Express Spine crosses `≤ 3` zones | **Lowest** — dedicated `2.8 m` SW BOPIS Express Ring bypasses all biome interiors |
| **Primary Performance Risk** | Unbounded VRAM + DPR 2× + open void | Designers poking sightline gaps through serpentine baffles re-opens `40 m` corridors | Portal vestibule overcrowding if players bounce rapidly between hub & 4 adjacent radial doors (mitigate with `≥ 4 m` hysteresis) |
| **Performance Lead Verdict** | Unacceptable | **Approved IF & ONLY IF** every `≥ 6.4 m` `opaqueBacks` baffle + atrium parapet/soffit is enforced by automated sightline checks | **Naturally safest for GPU/streaming**; approve either plan once #12 budgets & atrium baffles are locked |

---

## 5. Provisional 60 FPS Targets, Per-View Budgets, Quality Tiers & Acceptance Tests

> **Provisional Target:** **60 FPS (`16.7 ms/frame`)** on Steven's Apple Silicon MacBook Air (`Balanced` default tier, Chrome & Safari WebGL 2), pending baseline capture via §1.3.

### 5.1 Measurable Per-View Rendering & Memory Budgets

| Metric | Current (`6026f1be`) | **Balanced Target** (MacBook Air Default) | Hard Ceiling (Worst Atrium View) |
| :--- | :--- | :--- | :--- |
| **Effective DPR & AA** | **`2.0`** (bug) + 4× MSAA | **`1.0`** default (`1.25–1.5` `?detail`), FXAA or 2× MSAA | `≤ 1.25` (`≤ 2.0M` shaded pixels) |
| **Frame Pacing** | Unmeasured (sluggish reported) | **Median ≥ 58 FPS (`≤ 17.2 ms`), p95 ≤ 20 ms, p99 ≤ 25 ms, `0` stalls `> 50 ms`** | Fail if median `< 45 FPS`, p95 `> 33.3 ms`, or any stall `> 100 ms` |
| **CPU Main-Thread Budget** | Unbounded repacks + raycasts | **`≤ 8.0 ms`** (`≤ 2 ms` sim/anim, `≤ 1.5 ms` cull, `≤ 1 ms` raycast, `≤ 3.5 ms` submit) | `≤ 12.0 ms` |
| **Draw Calls (`info.render.calls`)** | `~600–1,100+` atrium | **`≤ 250`** (aisle / checkout / biome) | **`≤ 400`** (atrium overlook) |
| **Visible Triangles** | `~800K–1.8M+` atrium (`6.0M` total) | **`≤ 350,000`** | **`≤ 550,000`** |
| **Active Lights / Shadow Maps / Transparent Layers** | `3` / `0` / up to `6–10` | **`3` / `0` / `≤ 2`** | `3` / `0` / `≤ 3` |
| **Resident GPU Texture VRAM** | **`~5,850 MB` (`5.85 GB`)** | **`≤ 350–450 MB`** (8 GB MBA safe!) | `≤ 600 MB` (`?detail` / 16 GB+) |
| **Combined Renderer + GPU Process Memory** | `> 3–5 GB` after 3-floor tour | **`≤ 1.1 GB`** | `≤ 1.4 GB` |
| **Active Resident High-Poly Sculpts / Programs** | `205` sculpts / `~55–65` programs | **`≤ 30–35` sculpts / `≤ 15` shader programs** | `≤ 45` sculpts / `≤ 20` programs |

### 5.2 Practical Fallback Quality Tiers

| Parameter | **High** (M2/M3/M4 16+ GB, Plugged In) | **Balanced** (Default MacBook Air) | **Comfort-Safe** (8 GB Air / Battery / Thermal / Older Intel) |
| :--- | :--- | :--- | :--- |
| **Target / Floor FPS** | 60 FPS | 60 FPS | 60 FPS (30 FPS hard floor) |
| **Render DPR / AA** | `min(DPR, 1.5)` · MSAA | **`min(DPR, 1.0–1.25)`** · FXAA / 2× MSAA | `1.0` (dynamic floor `0.85` if p95 > 22 ms) · AA off / light FXAA |
| **Sculpt Shelf Tier** | `≤ 2.5K` hero / `1024²` KTX2 (`≤ 45` resident) | **`≤ 2.5K` hero / `512²` KTX2 (`≤ 30` resident)** | `256²` or vertex-color proxy `> 8 m` (`≤ 12` resident); full `1024²` only in `E` inspect modal (disposed on close) |
| **Shelf Photo `maxTex` / Range** | `1024` / `14 m` (release `22 m`) | `512` / `12 m` (release `18 m`) | `512` (`256` distant) / `10 m` (release `15 m`) |
| **Animations & Crowds** | Visible `< 20 m`, 60 Hz, shoppers + video | Visible `< 14 m`, secondary 30 Hz, simplified cart shadows | Visible `< 8 m` or interactive-only, shoppers optional, still cinema posters |

### 5.3 Pass / Fail Acceptance Tests (`AT-1` through `AT-6`)

1. **`AT-1` Cold Start & Streaming:** Cover interactive `≤ 4 s` local (`≤ 6 s` net); entering Explore produces `0` frames `> 100 ms`; walking `20 m` into first aisle records `≤ 2` frames `> 33.3 ms` and **zero** network fetches for off-floor sculpt GLBs while on Floor 01.
2. **`AT-2` Sustained 60 FPS Walk & Turns (S2–S4):** Median `≥ 58 FPS`, `p95 ≤ 20.0 ms`, `p99 ≤ 25.0 ms`, `0` frames `> 50 ms` across Station 360° turns, dense aisles, and biome/floor transitions.
3. **`AT-3` Repeat Warm Visit & Memory Stability (S7):** After touring all 3 floors and returning to Station, `renderer.info.memory.textures` returns within `±15%` of initial count (proving eviction/disposal!), combined Renderer + GPU memory stays `≤ 1.1 GB`, and repeat-visit p95 degrades `< 5%`.
4. **`AT-4` Timed Pickup Parity (S5):** `Order 4472` and `Three-stop pickup` hold `p95 ≤ 20 ms`, A* replans `< 2 ms`, zero blocked cart paths, and `100%` existing route/collision tests pass.
5. **`AT-5` 50-Vendor Checkout Performance, Legibility & Pickability (S6 / #14):**
   - *Performance:* Median `≥ 58 FPS`, `p95 ≤ 20 ms`, all 50 purchase IDs total `≤ 4` draw calls, `1–2` merged physical solids, and **one `2048×1920` combined pack-and-ticket atlas (`20,971,484` bytes / `20.00 MiB` RGBA8+mips, `≤ 22 MB` ceiling)** (or `≤ 32–43 MiB` if separate pack + rail sheets are approved).
   - *Legibility (Separated World vs. HUD Checks):* Using exact live standing eye **`1.65 m`** (`PLAYER.eyeHeight` / `player-view.js`) and cart eye **`0.95 m`** (noting that at `1280×800`, a face-on `36 mm` price at `2.0 m` is `9.38 px` before pitch!): (a) verify **world-space wrapper & category recognition** with `anisotropy: 4` preserved and clean in `&look=gray`, and (b) verify **persistent HUD name + price + stock readout** (`floor/shop-view.js`) at `1080p`, `720p`, and `568p` without obstructing bottom rows.
   - *Pickability:* Because a `2.60 m` bypass lane lies beyond the `2.12 m` `shop.js:74` take reach, run the automated & human **50/50** individual `E` selection sweep from the **`1.08 m` parked browsing stop** after sidestepping to each bay (`0` neighbor mis-picks across 50/50 targets, take prompt suppressed beyond `2.12 m` reach, unobstructed passing carts).
6. **`AT-6` Comfort-Safe Fallback:** `≥ 55 FPS` (`p95 ≤ 22 ms`) and `≤ 180 MB` GPU texture VRAM on 8 GB MBA / battery with zero broken labels or interactions.

---

## 6. Prioritized Team Roadmap & Role Checklists

### 6.1 Phase Gate: Decisions Needed BEFORE Layout Lock (#13 / #14 / #15)

| # | Decision / Gate | Owner | Why It Must Happen Before Layout Lock |
| :---: | :--- | :--- | :--- |
| **G1** | **Run S1–S7 MacBook Air Baseline Capture** (§1.3 + `H1`/`H2`/`B1`–`B4` disproof tests) | Steven + Local Astra | Confirms exact share of DPR 2× fill-rate vs. 5.85 GB VRAM paging vs. CPU `drawHall`/raycast before locking refactor order. |
| **G2** | **Lock Occlusion Rules on Chosen Floor Plan** (`≤ 18–22 m` sightlines, `≥ 6.4 m` `opaqueBacks` baffles, `≥ 1.1 m` solid atrium parapets + `0.8 m` dropped soffits, `6–10` streaming zones) | Cloud Neon (#13) + Cloud Astra (#15) | Prevents shipping a remodel that looks great in 2D but re-creates a 1,000-draw open-void FPS trap. |
| **G3** | **Lock 50-Vendor Checkout Atlas & Pitch Spec** (one `2048×1920` combined atlas `20.00 MiB` or `≤ 32 MiB` 2-sheet ceiling, `≤ 4` draws, `50` purchase IDs, `1–2` merged solids) | Cloud Astra (#14) + Cloud Neon (#13) | Guarantees 50-vendor variety fits inside Station's draw/VRAM/pickability budget from day one. |

### 6.2 Ranked Whole-Store Refactor Roadmap (Defer All Code/Asset Changes to Refactor)

| Rank | Phase | Workstream | Owner | Dependencies | Expected Benefit | Confidence | Tradeoffs | Pass / Fail Test |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **1** | **Refactor P0** | **Fix Retina DPR 2× Override (`viewport.js:10` vs. `play.js:178`) + Quality Tier Ladder + `powerPreference` A/B** | Engine | G1 baseline | **2.0–3.5× GPU fill-rate relief** on Retina MacBook Air (cuts 4× pixel load!) | **High** | Slightly softer edges at DPR `1.0` (mitigated by `1.25` Balanced / `1.5` `?detail` & `anisotropy: 4` on text) | `H1` + `AT-2` (`getPixelRatio()` matches tier; `≥ 35%` GPU frame-time drop on MBA) |
| **2** | **Refactor P0** | **Zone-Scoped Sculpt Streaming + Strict `.dispose()` Eviction + Two-Tier Shelf (`512²` KTX2 / `≤ 2.5K` tris) vs. Inspect (`1024²`) Pipeline** | Engine + Art | G2 biome zone map; KTX2/BasisU build | Cuts **4.56 GB → ≤ 120 MB** sculpt VRAM (**>35× reduction!**), eliminates cold/warm streaming stalls & 8 GB MBA paging | **High** | Adds 1-time build step (KTX2 + shelf LODs); requires portal prefetch so swaps stay invisible | `AT-1`, `AT-3` (`textures` returns ±15% on repeat visit; total VRAM `≤ 450 MB`) |
| **3** | **Refactor P0** | **Consolidate PBR `onBeforeCompile` Shaders (`34+` → `≤ 2` uber-shaders or baked `MeshLambertMaterial`) + Set `doubleSided: false` on 198 Closed Solid GLBs** | Engine + Art | None | Cuts fragment ALU & halves silhouette overdraw on 198 studies; eliminates 50–300 ms first-sight `gl.linkProgram` hitches | **High** | Requires verifying finish look on metallic/glossy studies (bake sheen or single parameterized shader) | `H3` + `AT-2` (`programs.length ≤ 15`; `0` shader-link stalls `> 16 ms`) |
| **4** | **Refactor P1** | **Visibility/Distance-Gated Animation Scheduler + Eliminate 10–25+ Off-Screen GPU Uploads + Fix `LabScene.update` Polling & Hysteresis (`≥ 4 m`)** | Engine | Register 27 untracked roots in `track()` | Drops per-frame idle CPU + `bufferSubData` floor to `0` for off-screen/off-floor systems (`twill`, `wonder`, `train`, `luna-line`, `marble-run`, `hall` marbles) | **High** | None (pure waste removal; verify `reduced-motion` stays intact) | `B4` + `AT-2` (`0` off-screen uploads; idle Station CPU `≤ 2 ms`) |
| **5** | **Refactor P1** | **Eliminate `drawHall` Full-Pool Repacks (`renderer.js:44-69`) + Per-Zone Static Merged Hall + Floor-Indexed `watchStore` Occlusion** | Engine | G2 biome zone boundaries | Eliminates up to `4.39 MB` per-turn `TypedArray.set` + `bufferSubData` spikes and removes 1,921 hidden `InstancedMesh`es from `scene.children` | **High** | Slightly coarser chunk granularity (`12–18` biome chunks vs. 1,921 cells) — offset by portal occlusion | `B3` + `B6` + `AT-2` (`onBeforeRender ≤ 1.5 ms` during 360° turns) |
| **6** | **Refactor P1** | **Atlas 50-Vendor Checkout (one `2048×1920` `20.00 MiB` pack-and-ticket atlas, `≤ 4` draws) + Atlas 31 Brand Sheets (`258 MB → ~25 MB`, drop `alphaToCoverage`) + Floor-Stream Feature WebPs/Canvases** | Art + Engine | G3 checkout spec (#14) | Saves **~600+ MB VRAM** and **~250 draw calls**; enables 50-vendor checkout at 60 FPS | **High** | Requires atlas-packing step in `display-lab/tools/` | `AT-5` (`≤ 4` checkout draws, 50/50 pick accuracy from `1.08 m`, world + HUD legibility at `0.95 m` & `1.65 m`) |
| **7** | **Refactor P1** | **Bundle 904 ESM Modules (Vite/esbuild) + `ETag`/Immutable Caching + Lazy/Shared `floorPlanner` A* Grid** | Engine | None | Eliminates 904 HTTP/1.1 startup requests & `19.6 MB` eager A* build during Explore | **High** | Dev server uses Vite HMR or lightweight bundle cache | `AT-1` (cover interactive `≤ 4 s`, warm reload `< 1.5 s`) |
| **8** | **Refactor P2** | **Interaction Raycast, HUD & Preview Hygiene** (unify duplicate `shelfScreens`, throttle `figure-aim` edge-assist during fast sweeps, guard `inspect.js:275` & hidden `#hud` DOM writes, replace `figure-preview.js:80` `glReadPixels`, debounce `product-guide.js`) | Engine | None | Eliminates turn CPU spikes, 4 Hz hidden DOM mutations, and 30–120 ms `E`-inspect stalls | **High** | Minor refactor of inspect thumbnail rendering | `B5`, `A5`, `AT-2`, `AT-5` (`addInspection ≤ 1.0 ms` p95; inspect modal `< 16 ms`) |
| **9** | **Later Refinement** | **Expand Built-In `?perf` HUD + Automated Explore Pacing CI (`qa.js` / `gauntlet.mjs`) + Optional WebGPU Backend Parity (`backend.js`)** | Engine + QA | Refactor P0–P1 | Continuous regression protection for p50/p95/p99, stalls, and VRAM; evaluates WebGPU draw-call wins on Safari/Chrome | **Medium** | WebGPU still needs WebGL 2 fallback parity | `AT-1`–`AT-6` automated green |

### 6.3 Open Questions (Flagged Explicitly)

1. **MacBook Air Specs & Memory Pressure:** Does Steven's MacBook Air have **8 GB** or **16 GB** unified memory, and which Apple Silicon generation / browser (Chrome vs. Safari) shows the worst sluggishness? *(Determines whether H2 VRAM paging is already causing OS swap during normal visits.)*
2. **Primary Bottleneck Share (H1 vs. H2 vs. B3):** On Steven's exact machine, how much of the sluggish feel disappears immediately from forcing DPR `1.0` (`H1`) vs. `?cast=original` (`H2`/`A1`) vs. `prefers-reduced-motion` (`B4`)?
3. **KTX2 / BasisU Transcoder Packaging:** Should the refactor ship the Three.js `KTX2Loader` WASM transcoder offline in `game/public/` (for 17× sculpt VRAM savings) or target `512²` WebP + strict zone eviction first?
4. **WebGPU Migration Timing:** Should Explore Store converge onto `game/src/render/backend.js` (`WebGPURenderer`) during the whole-store refactor or after WebGL 2 hits 60 FPS cleanly?

---

## 7. Contributor Checklists (Layout · Art · Engine · QA)

- **Layout Designers (#13 / #14 / #15):**
  - [ ] Keep general retail sightlines `≤ 18–22 m`; back hero vistas (`≤ 28 m`) with opaque walls.
  - [ ] Ring multi-floor atrium openings with `≥ 1.1 m` solid parapets + `≥ 0.8 m` dropped soffits; keep animated/dense walls off open void faces.
  - [ ] Embed `w ≥ 6.4 m, h ≥ 2.6 m` `opaqueBacks` cores at every biome bend/portal and snap modules to `6 m` hall cells.
  - [ ] Keep checkout aisle behind an opaque back-screen with `4.60 m` 3-lane depth (`1.08 / 2.60 / 4.15 m`), `≥ 14–16 cm` min pitch (`≥ 22–28 cm` target), and `1–2` merged collision solids.
- **Art & 3D Asset Contributors:**
  - [ ] Export closed solid sculpt GLBs with `doubleSided: false` (backface culling ON).
  - [ ] Meet Shelf Tier budgets (`≤ 2,500` hero / `≤ 1,000` medium / `≤ 400` small tris; `≤ 512²` packed ORM/albedo or KTX2); reserve `1024²` full sculpts for on-demand `E` inspection.
  - [ ] Use opaque or `alphaTest` foliage for overhead canopies (zero stacked `transparent: true` sheets); keep glass enclosures single-sided and culled `> 12 m`.
  - [ ] Pack all 50 checkout purchase IDs into one `2048×1920` combined pack-and-ticket atlas (`20.00 MiB` RGBA8+mips, `8×7` cells) and preserve `anisotropy: 4` on all readable text/labels.
- **Engine & Performance Engineers:**
  - [ ] Honor `play.js` DPR cap inside `viewport.js:fitToWindow()`; wire High / Balanced / Comfort-Safe tiers.
  - [ ] Enforce zone-scoped GLB/texture loading with verified `.dispose()` eviction and `≤ 1` upload/frame time-slicing.
  - [ ] Register every scene root in `track()`; gate every animation tick and GPU buffer upload on `visible && dist < cutoff`.
  - [ ] Replace `drawHall` full-pool repacks, unify `shelfScreens`, guard all per-frame DOM writes, and bundle the 904-module ESM graph.
- **QA & Reviewers:**
  - [ ] Capture S1–S7 metadata + p50/p95/p99 + stall counts + Activity Monitor GPU memory on Steven's MacBook Air (never treat DPR-1 Linux SwiftShader runs as Mac FPS proof).
  - [ ] Verify `AT-1`–`AT-6` including cold vs. repeat warm memory return (`±15%`), 50/50 individual checkout SKU picking from the `1.08 m` parked stop at `0.95 m` & `1.65 m` (`PLAYER.eyeHeight`), separated world-wrapper vs. HUD price checks, and `&look=gray` label contrast.

---

## 8. Live `main` (`6026f1be`) Verified VRAM, Draw-Call & `visibility.js` Constant-`x` Addendum

Direct read-only Node execution against live `main` (`6026f1be`: `buildFloor()`, `buildHall()`, `LabScene`, `watchStore()`, `65` live `performances`, `addVendors()`, `ShiftView`, and binary header parsing of every GLB/WebP/PNG/JPEG/WebM) reconciled exact pre-refactor baselines in standardized **binary MiB** (`w × h × 4 × 4/3 ÷ 1,048,576`):

### 8.1 Texture & VRAM Reconciliation (`5,661 MiB` Permanent / `~5,722 MiB` Resident)
- **Active Permanent Explore Textures (`1,038` textures = `5,661.14 MiB` / `5,936.14 MB`):**
  - Approved Study GLBs: `815` `1024²` PNGs = **`4,346.67 MiB`** (`4,557.81 MB`; exact match to §2.3).
  - Feature Vendor / Surface Prints: `45` textures = **`340.85 MiB`** (`357.41 MB`, reconciling `post-stock.webp` `5.00 MiB` & `rain-sign.webp` `2.93 MiB` from `vendor-live` into features so `addVendors` is `46` textures = `64.22 MiB`).
  - **Procedural Feature `CanvasTexture`s (undercounted by `+16` tex / `+115.9 MB` in §2.3):** **`42`** permanent canvases = **`286.00 MiB`** (`299.90 MB`, led by `5× 1536²` `pantry.js` = `60 MiB` + `2048×1056–1536` `*-art.js` canvases) — **larger than Brand Logo Sheets (`246.59 MiB`) and `LabelAtlas` (`234.67 MiB`)**; must be streamed/downsampled alongside Feature WebPs in Phase 1.
  - **`LabelAtlas` (undercounted by `+3` pages / `+64.00 MiB` in §2.3):** **`11` pages** (`2,477` unique labels = **`234.67 MiB`** / `246.07 MB`), not `8` pages (`2,075` labels), because `buildHall()` `491` `hallSigns` + `15` `routeSigns` (`signs.js:38`) also pack into `LabelAtlas`.
  - Brand Logo Sheets: `31` WebPs (`alphaToCoverage`) = **`246.59 MiB`**; Hall/Jawbox/Mascots/Sky/Ops/Shadow: `42` = **`142.02 MiB`**; `DataTexture`s (`6× 64²`): **`0.12 MiB`**.
- **Streamed & Previously Uncounted GPU Pools:**
  - `LabScene` streamed bay prints (`286` keys, `range = 14 m`): **`5.3–54.7 MiB`** at `maxTex = 512` (`299.6 MiB` total ceiling; `118–148 MiB` at `?detail` `1024`).
  - **`ShiftView` (`game/src/render/shift-view.js:30`):** Eagerly allocates **`13` `CanvasTexture`s (`9.28 MiB`) + `71` meshes** on Explore startup while `root.visible = false` — defer until Order mode.
  - **Cinema `VideoTexture`s (`rainfilm-live.js`, `moonfilm-live.js`):** `2× 960×600` WebM = **`5.86 MiB`** (`4.39 MiB` no-mip) bound `< 17 m` on top of permanent still WebPs.
  - **`figure-preview.js:67`:** `640²` 4×MSAA `WebGLRenderTarget` (**`~9.4 MiB`**) allocated on first `E` inspect and never disposed; `pickup-props.js` `4` lazy canvases (`0.75 MiB`).
- **Scene-Graph Totals (`main`):** `4,505` meshes excl. `2,257` disabled hall source cells (`3,830` visible pre-cull, `6.67M` tris + `2.32M` near hall = `~8.99M` tris; `65` live features = `1,873` prop meshes / `2.91M` tris); `watchStore` scans **`3,518` batches** (`2,257` hall cells + `255` bays + `1,006` `track()` calls), leaving `49` untracked roots across `27` `floor/*.js` files; `hallDraws` VBO cap = **`6.22 MiB`** (`4.34 MiB` max active repack).

### 8.2 Exact Atrium Draw-Call Sinks (Simulated `watchStore` + Frustum Cull, `1440×900`)
In Loop & Attic Atrium Overlooks (**`608–626` draws**, `1.18–1.29M` tris), draw calls are dominated by:
1. **`packs/prints` (`202–204` draws, `253–269K` tris)** — target of sculpt/print streaming & batching.
2. **`labels/signs` (`150–163` draws = 25–26% of atrium draws for only `~7.7K` tris / `~50` tris/draw!)** — merging per-bay `LabelAtlas` meshes per zone/floor + atlasing the `31` brand logo sheets (`145` instanced meshes) cuts **> 130 atrium draws** alone.
3. **`bays/shelves` (`114–116` draws = 18% of atrium draws, `112–115K` tris)** — `LabScene` emits one separate `solidMat` mesh per bay (`212` bays); zone-merging cuts **> 100 atrium draws**.
4. **`props` (`77–84` draws)** & **`Star Post` (`19–31` draws leaked across atrium views for `< 100` tris)** because `addVendors`'s `46` per-vendor `InstancedMesh`es use a `32 m` distance cap — tighten cutoff / combine into the checkout atlas.

### 8.3 `visibility.js` Constant-`x` Occluder Proof (4-Line Fix Unlocking Plan A N–S Baffles)
- **Code finding (`art-source/shelf-atlas/display-lab/floor/visibility.js:66–115`):** `prepare(eye)` (`L82–93`) and `hides(eye, box)` (`L94–113`) **already support `across: true` (constant-`x` / N–S screens) and non-zero `depth`!** Only `opaqueBacks.map(...)` at **`visibility.js:69–72`** hardcodes `across: false`.
- **Minimal refactor change (4 lines at `visibility.js:69–72`, 100% backward-compatible with all 4 existing `w > d` `opaqueBacks`):**
  ```js
  const boards=opaqueBacks.map(({x,y,z,w,h,d,across=d>w})=>({
    across,plane:across?x:z,center:across?z:x,
    half:(across?d:w)*.5-.04,bottom:y-h*.5+.04,
    top:y+h*.5-.04,depth:Math.max(0,(across?w:d)*.5-.04)
  }))
  ```
- **Verified culling yield (`h = 3.6 m`, incremental over `main` `51` boards, `B` core bays / `D` all displays / `C` hall cells):**
  - Native const-`z` Attic baffles (`L2-Trellis` + `L2-Rav-Baf`, works today): Attic East `z = 4` **`+2B / +7D / +25C`**; Attic Crown R1 `z = 31` **`+1B / +3D / +103C`**; Attic `z = 34` **`+2B / +9D / +562C`**.
  - Extended const-`x` Plan A screens (`MKT-wall`, `Ice-Baf`, `BOP-div`, `Quiet Room` west jambs): Star Post Plan A bypass **`+3B / +13D / +173C`** (`+196C` at `4.8 m`, vs. `0` unextended!); East Station `(15.5, 19)` **`+3B / +11D / +142C`**; Quiet Room interior **`+3B / +12D / +245C`** (split jambs around `(25.8, 14.25)` doorway).
- **Soundness & Refactor Caveats:** Brute-force 8-corner test across `7,146` culled boxes confirmed **`0` false culls**. Split Quiet Room's west `opaqueBack` into two jambs around the open doorway (`z ∈ [11.5, 13.45]` & `[15.05, 17.0]`), raise baffle `opaqueBacks` from `2.6 m` → `3.6 m` (`+20%` to `+92%` extra hall-cell culling since `37/47` core bays exceed `2.80 m`), and thread `scene.userData.opaqueBacks` into `floor/figure-aim.js:28` so `E`-inspect cannot pick through solid walls.
