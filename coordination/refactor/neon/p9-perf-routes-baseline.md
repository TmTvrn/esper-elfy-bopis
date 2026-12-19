# Pair 9 · Neon Seat · Repeatable Performance Routes & Regression Baseline

- **Baseline SHA:** `21cf5f31` (read-only audit; Linux VM, Node `v22.23.5`, npm `12.2.2`, `/usr/bin/google-chrome` present, `magick` absent, `game/node_modules` present)
- *(Note: After this audit ran on `21cf5f31`, High merged PR `#37` at `main @ 91bad73c` repairing the 6 `gallery-glass.test.mjs` JPEGmini metadata files noted below, with zero runtime JS/layout changes.)*

---

## 1. Exact Baseline Test & Verification Output (`21cf5f31`)

| Command / Suite | Files | Result | Exact Counts | Duration | Baseline Notes |
|---|---:|:---:|---|---:|---|
| `npm --prefix game run check:repo` | 7 checks | **PASS** | `7/7` (`851` refs / `14` docs, `372` terms, `81` JS, `15` JSON, `14` EOL, `0/16,798` junk, `0/128` paths) | ~5.0 s | Skips `display-lab/floor/*.js` syntax & tests. |
| `npm --prefix game run verify` (`test` + `check` + `build`) | 10 tests + layout + Vite | **PASS** | `65/65` tests · `27` depts / `285` solids / `0` overlaps · `96` Vite modules (`dist/` 1.0 MB) | ~5.5 s | Clean public build baseline. |
| `node --test tools/*.test.mjs` | 1 | **PASS** | `6/6` | 1.72 s | `check-sculpt.test.mjs` green. |
| `node --test art-source/shelf-atlas/display-lab/tools/*.test.mjs` | **267** | **6 KNOWN FAILS** | `2,270` pass · `6` fail · `1` skip (`originals.test.mjs` local photos absent) | 167.67 s | All 6 fails in `gallery-glass.test.mjs:46-49` (JPEGmini SHA-256 drift from `ad22f8ab` — repaired by High in `#37` @ `91bad73c`!). |
| `node art-source/shelf-atlas/display-lab/tools/smoke.mjs` | 20 displays | **PASS** | `20` modules, `0` failing, `320` unique images | ~1.0 s | Clean headless bay check. |
| `node --test docs/terms.test.mjs coordination/check-in.test.mjs` | 2 | **PASS** | `7/7` + `5/5` | 0.96 s | Green. |
| `node --test coordination/vendor/*/*.test.mjs` | 16 | **8 KNOWN FAILS** | `38/46` pass (`4` LFS pointers in `boatyard`/`showroom`, `3` JPEGmini SHA-256 in `postcards`, `1` missing `magick` in `stream.test.mjs`) | 38.87 s | Known baseline/VM environment issues (not refactor regressions). |
| `.github/workflows/` | 0 | **GAP** | No CI workflows present | — | Zero automated PR gating on GitHub. |

---

## 2. Structured Findings (`N9-01` – `N9-10`)

| ID | Decision | Priority | Paths & Symbols | Evidence & Proposed Change |
|---|---|---|---|---|
| **N9-01** | **fix now** | `P0` | `floor/qa.js:5-61`, `display-lab/tools/gauntlet.mjs:31-65`, new `tools/perf-route.mjs` | No repeatable cold/warm Explore walk telemetry exists (`qa.js:pacing()` only samples 45 frames; `gauntlet.mjs` uses `dt = 0` shots at DPR 1 without `p95`/stalls/bytes/VRAM). **Fix:** add `?qa=1`-gated `qa.telemetry()`, `qa.recordPacing()`, `qa.walkRoute()` + Playwright/CDP `tools/perf-route.mjs` driving `EX-LOOP-01` & `GM-LOOP-01`. |
| **N9-02** | **fix now** | `P0` | `game/src/ui/viewport.js:3,10`, new `game/test/viewport.test.js` | No characterization test guards DPR cap ownership (missing the `DPR 2×` Retina clobber bug). **Land first:** `game/test/viewport.test.js` before editing `viewport.js`. |
| **N9-03** | **fix now** | `P0` | `display-lab/tools/post-shop.test.mjs:16-35`, `docs/plans/starpost-27-fix-blueprint.md` | Current `post-shop.test.mjs` only aims at `v = 0.250`, missing all 18 wrong purchases & 9 seam buys on the printed ticket plane (`v = 0.289`). **Land first:** `R1–R12` regression suite (`92`-pose TSV + `R10` mirror + close-range rail seams + `R9` sold-out + `R11` pouch `maxZ` + `R12` `#study.hidden` cleanup). |
| **N9-04** | **fix now** *(done in `91bad73c` for `gallery-glass`!)* | `P1` | `gallery-glass.test.mjs:46-49`, `coordination/vendor/postcards/build.mjs:26` | Rebase Phase 1 implementation onto `91bad73c` (where High fixed the 6 `gallery-glass` hashes) and document/quarantine the 3 `postcards` & 4 LFS `vendor/` baseline failures. |
| **N9-05** | **fix now** | `P1` | `floor/renderer.js:93-112`, `game/src/game/systems/hud-system.js:13-28` | `?perf` HUD shows only `batches/calls/triangles` (no `p95`, stalls, `programs`, `info.memory`); `HudSystem` EMA hides hitches and mutates hidden `#hud`. **Fix:** add `p95`/stall/`programs`/`memory` to `?perf` and guard hidden `#hud`. |
| **N9-06** | **fix now** | `P1` | `floor/visibility.js`, `kiosk-visibility.test.mjs`, new `visibility-occluders.test.mjs` & `lifecycle-and-assets.test.mjs` | Zero characterization tests for constant-`x` `opaqueBacks`, `watchStore` hall-chunk equivalence, `LabScene` eviction return, or `runGame().dispose()` listener cleanup. **Land first** before refactor edits. |
| **N9-07** | **fix now** | `P1` | `tools/check-repo.mjs:165-198` | Add fast LFS-pointer check over `serve.mjs` runtime assets and include `display-lab` entry JS in `checkSyntax` (aligned with Seat 1 & Seat 8). |
| **N9-08** | **fix now** | `P2` | `game/package.json:9-17`, `.github/workflows/` | Full `display-lab/tools/*.test.mjs` takes `167.7 s`; define a `< 10 s` fast Phase-1 gate (`game` verify + `check:repo` + core `display-lab` route/visibility/shop/stream/lifecycle tests) + CI workflow (coordinate with Claude Seat 9). |
| **N9-09** | **defer with reason** | `P2` | `coordination/vendor/stream/stream.test.mjs:39`, MBA 60 FPS gate | Linux VMs run SwiftShader DPR 1 and lack `magick`; gate CI on deterministic counters (`calls`, `triangles`, `textures`, `programs`, bytes, `0` errors/LFS pointers) and reserve FPS/GPU-memory sign-off for Steven's MacBook Air. |
| **N9-10** | **keep** | `P3` | `game/test/*.test.js`, `display-lab/tools/{route,pickup-route,visibility,texture-stream,study-queue,shopper-route}.test.mjs`, `smoke.mjs` | Zero-dependency `node:test` suites with strong geometric/behavioral coverage — keep intact. |

---

## 3. Collision-Verified Repeatable Performance Routes (`21cf5f31`)

### Explore Store — `EX-LOOP-01` (`44.7 m` walked, `~25 s` at `3.25 m/s`, `floor/?qa=1&perf&shoppers=1`)
1. **L0 Station Entry & Atrium Sweep:** `(0.00, 0, 1.60) → (0.00, 0, 8.00)`, `yaw = π, pitch = +0.116`, `eye = 1.65 m` (`3.0 s` dwell + `360°` turn).
2. **L1 Dense Shelf (Bay 17 · Try Me):** `(-15.46, 0, 14.55)`, `yaw = +π/2, pitch = 0.025` (`21.4 m`, `5` wp; `37` accents `< 8 m`, `301` prims; `±0.6 rad` sweep over `3.0 s`; optional Bay 13 Model Kits `(23.15, 0, 11.00)` billboard stress leg).
3. **L2a Star Post (`chill.stop`):** `(-9.19, 0, 13.322)`, `yaw = +π/2, pitch = -0.445` → `R1` probe (`yaw 1.5191, pitch -0.5582`) + `KeyE` take & `Backspace` undo at `1.65 m` & `KeyC` `0.95 m`.
4. **L2b Register 02 (`cashier`):** `(-8.75, 0, 10.42)`, `yaw = 0, pitch = -0.354`.
5. **L3 Return → The Station:** `(0.00, 0, 1.60)`, `yaw = π, pitch = +0.116` (`2.0 s` + `360°` turn; compare `textures`, `geometries`, `jsHeapUsedMB`, `p95` vs. L0). *(Optional L4 3-floor Lantern Lift `1→2→3→1` eviction loop.)*

### Public Game — `GM-LOOP-01` (`100.6 m` core / `149.1 m` with Bay 03, `game/index.html` via `vite preview`)
1. **G0 Spawn → Entrance:** `(15.0, 0, -8.0) → (15.0, 0, 1.5)`, `yaw = π, pitch = 0`.
2. **G1 Dense Shelving Aisle (West Blocks):** `(22.45, 0, 22.0)`, `yaw = π, pitch = -0.02`, `±0.6 rad` sweep.
3. **G2 Checkout Row → Stage 03:** `(45.5, 0, 10.5) → (63.15, 0, 5.3)`.
4. **G3 Bay 03 Curbside → Return Entrance:** `(63.5, 0, -0.76) → (15.0, 0, 1.5)`.

### Mandatory Telemetry Schema (Cold, Warm-Reload, Warm-Lap)
Record `sha`, `surface`, `mode`, `device`, `browser`, `backend` (`unmaskedRenderer`, `isSoftwareRenderer`), `resolution`, `dpr` (`devicePixelRatio` & `rendererPixelRatio`), `routeId`, `sampleDurationMs`, `medianFps`, `frameMs { p50, p95, p99, max }`, `stalls { gt33ms, gt50ms, gt100ms, longTasks }`, `drawCalls`, `visibleTriangles`, `programs`, `textures`, `geometries`, `network { requests, transferredBytes, statusErrors, lfsPointerResponses }`, and `memory { jsHeapUsedMB, estimatedTextureVramMB, gpuProcessMB }` — emitting explicit `null` + `"unmeasured: <reason>"` for any value unavailable on the test machine.
