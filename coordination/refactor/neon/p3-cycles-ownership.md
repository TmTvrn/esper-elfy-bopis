# Pair 3 · Neon Seat · Dependency Cycles, Oversized Modules & Ownership

- **Baseline SHA:** `21cf5f31` (read-only programmatic ES module graph audit across **965** `.js`/`.mjs` files, **124,482** LOC, **2,268** local `import`/`export ... from` statements; `strict=2268, loose=2268, diffs=0`).

---

## 1. Programmatic Graph Summary

| Area | Files | Total LOC | Median LOC | Max LOC | Static File Cycles | Static+Dynamic Cycles |
|---|---:|---:|---:|---:|---:|---:|
| `game/src/` | 74 | 3,505 | 29 | 208 | **0** | **0** |
| `game/data/layout/` | 1 (+13 JSON) | 29 (+488 JSON) | 29 | 29 | **0** | **0** |
| `display-lab/floor/` | 815 (0 subdirs) | 109,802 | 117 | 943 | **0** | **0** |
| `display-lab/lab/` | 8 | 1,186 | 80 | 462 (200 KB) | **0** | **0** |
| Other `display-lab/*` | 67 | 9,960 | — | — | **0** | **0** |
| **Total** | **965** | **124,482** | — | — | **0** | **0** |

- **File-level cycles:** `0` across all 965 files.
- **Directory-level cycles:** `2` (`display-lab/lab/` ↔ `display-lab/displays/` via `registry.js` / `items.js`; `game/src/world/` ↔ `game/src/world/fixtures/` via `build-world.js` / `frame.js` — both strict file DAGs).
- **Reachability in `floor/`:** `815/815` reachable from `floor/play.js` (`791` static + `24` dynamic via `qa.js` & 6 mini-games).
- **Cross-boundary imports:** `0` `game/ → display-lab/`; `17` `floor/ → game/` (`16` into `game/src/`, `1` into `game/data/layout/index.js` solely for `layout.environment`).
- **Top Fan-In:** `floor/wonder.js` (**182**), `floor/gearbench-parts.js` (**113**), `floor/cast-loft.js` (**100**), `floor/toy-workshop.js` (**74**), `floor/treats-parts.js` (**45**), `floor/curve.js` (**36**), `floor/levels.js` (**32**).
- **Top Fan-Out:** `floor/drippet.js` (**103**), `floor/play.js` (**73** +1 dyn), `floor/features.js` (**67**), `floor/features-live.js` (**65**), `floor/walls.js` (**33**), `game/src/run.js` (**30**).

---

## 2. Structured Findings (`N3-01` – `N3-16`)

| ID | Decision | Priority | Paths & Symbols | Evidence & Proposed Change |
|---|---|---|---|---|
| **N3-01** | **fix now** | `P0` | `floor/play.js` (762 LOC, 73 static + 1 dyn imports; `setup` 429 LOC, `navigate` 92 LOC, `views` 110 LOC) | God entrypoint mixing 8 responsibilities (query/DOM banner, renderer, scene assembly, 40+ animations, HUD string formatting, shortcuts, 60+ named shots). **Split into 5 modules:** `views.js`, `start-banner.js`, `explore-nav.js`, `browse-hud.js`, `scene-assembly.js`, leaving `play.js` ~60 LOC backed by an explicit `ExploreState` object. |
| **N3-02** | **fix now** | `P0` | `floor/wonder.js` (383 LOC, **fan-in 182**, `part`, `strut`, `bake`, `addWonder`) | **181 of 182** callers only import 68-LOC mesh-bake utils (`part:163, bake:87, strut:35`; `addWonder:1`), yet statically pull in Wonder Wheel + `thumb-cast.js`. **Extract** `floor/mesh-bake.js` (`part`, `strut`, `bake`), update 181 callers in one codemod commit; `wonder.js` keeps only `addWonder`. |
| **N3-03** | **fix now** | `P0` | `floor/drippet.js` (426 LOC, **fan-out 103**, `drippet`, `hasSculpt`, `castGeometry`) | Single wax-figure file doubles as 103-module global sculpt registry (**21,421 LOC / 1.00 MB** eagerly fetched & parsed before frame 1 even when GLBs replace them). **Split** into `drippet-cast.js` + `cast-registry.js` with lazy dynamic `import()` per cast (keep `hasSculpt` sync via key set). |
| **N3-04** | **fix now** | `P1` | `floor/features.js` (fan-out 67), `floor/features-live.js` (fan-out 65; **465 files / 1.85 MB = 57% of `floor/`**), `floor/site.js` (132 LOC), `floor/stock.js:1,172` | `buildSite()` executes all 83 site/feature builders **twice** (`plan.js:120` + `hall.js:216`); `features-live.js` eagerly boots all 65 performances; `stock.js:1` leaks `fashionEnd` from `atomizers-feature.js`. **Fix:** single-pass `SitePlan`, declarative manifest with lazy `loadLive`, move `fashionEnd` to `endcaps.js`. |
| **N3-05** | **fix now** | `P1` | `gearbench-parts.js` (**108 foreign callers**), `toy-workshop.js` (**74 foreign**), `treats-parts.js` (43), `sproutlab-parts.js` (25), `firstcrack-parts.js` (20), `gardenbench-parts.js` (7) | 6 feature-named files hijacked as global primitive libs allocating ~20 duplicate base Three.js geometries. **Consolidate** shared primitives into neutral `floor/primitives.js` backed by `mesh-bake.js`. |
| **N3-06** | **fix now** | `P1` | `floor/plan.js` (210 LOC), `floor/hall.js` (398 LOC), `floor/visibility.js` (116 LOC) | Store envelope (`[-30,30]×[0,46]`, atrium, columns, portals) hardcoded across 3+ files; `hall.js` mixes `kit()`, 2048² Canvas2D `floor()`, shell, and `movingMarbles()`. **Extract** `floor/envelope.js` as single source of truth; split `hall-kit.js`, `floor-texture.js`, `hall.js`, move `movingMarbles()`. |
| **N3-07** | **fix now** | `P1` | `floor/renderer.js` (154 LOC), `game/src/run.js` (fan-out 30), `game/src/ui/viewport.js`, `floor/plan.js:11` | `viewport.js` clobbers `play.js` DPR cap to `2×`; `floor/renderer.js` is a culler/batcher (rename `culling.js`); `run.js` & `plan.js:11` pull unused `game/data/layout/index.js` (13 JSONs) into Explore. **Fix:** pass `maxPixelRatio` through `runGame` → `fitToWindow`, inject defaults from `game/src/main.js`, read `settings.json` directly in `plan.js`. |
| **N3-08** | **defer with reason** *(coordinate w/ Pair 1)* | `P1` | `art-source/shelf-atlas/display-lab/floor/` (815 flat files) | Flat namespace mixes ~35 core runtime files with ~780 content/cast/feature files. **Defer** serialized `git mv` subdir grouping (`runtime/`, `architecture/`, `shared/`, `casts/`, `features/`, `vendors/`, `minigames/`) until after core splits & Pair 1/8 alignment (guard `new URL('../...', import.meta.url)` depths!). |
| **N3-09** | **fix now** | `P2` | `floor/directory.js` (533 LOC, fan-out 12) | Mixes 8-LOC pure `directoryAddress()` with 498-LOC Canvas2D map hard-importing 12 landmarks. **Fix:** move `directoryAddress` to `levels.js`/`address.js`, pass landmark stops in from `plan`/`site`. |
| **N3-10** | **fix now** | `P2` | `floor/inspect.js` (280 LOC), `floor/product-guide.js` (323 LOC) | Pure ray/search math fused with inline CSS/DOM modals (pulling 200 KB `lab/items.js` into picking unit tests). **Split** into `inspect-math.js` + `inspect-ui.js` and `product-guide-index.js` + `product-guide-ui.js`. |
| **N3-11** | **defer with reason** | `P2` | `islands.js` (943 LOC), `staff.js` (656), `attic-walls.js` (603), `arrival.js` (519), `cradle-live.js` (424), `lockworks-toys.js` (348) | Large content/feature builders with low fan-in (1–4). **Defer** until Phase 2 remodel repositions/replaces individual exhibits. |
| **N3-12** | **defer with reason** | `P2` | `lab/items.js` (200 KB inline JS, max line 11 KB) & `lab/` ↔ `displays/` folder cycle | Strict file DAG; **defer** moving `ITEMS` to JSON / `api.items` until post-Phase 1 asset-lookup cleanup. |
| **N3-13** | **defer with reason** | `P3` | `floor/cabinet-casts.js` (32 historical batch exports, fan-in 2) | **Defer** to Phase 2 Step 1 inventory reconciliation (preserves `?cast=` review URLs). |
| **N3-14** | **defer with reason** | `P3` | `game/src/render/shift-view.js` (208 LOC) & `world/` ↔ `world/fixtures/` folder cycle | Compact, cohesive, disposes GPU resources cleanly; `0` file cycles. |
| **N3-15** | **keep** | `P3` | `game/src/{core,world,game,input}/*` & `game/data/layout/` | Clean reference DAG (74 files, median 29 LOC, 0 cycles, 0 private leaks). |
| **N3-16** | **keep** | `P3` | `lab/{api,geometry,labels,shell,render,main}.js`, `floor/{cast-loft,curve,levels,pickup-walk,shop,keepsake-album}.js` | Cohesive, zero- or low-dependency utility/runtime modules. |

---

## 3. Recommended Phase 1 Order
1. `N3-02` (`mesh-bake.js`) → `N3-03` (`cast-registry.js` lazy casts) → `N3-07` (DPR ownership + narrow `floor/ → game/` imports) → `N3-01` (split `floor/play.js`).
2. `N3-05` (`primitives.js`) → `N3-06` (`envelope.js` + split `hall.js`) → `N3-04` (single-pass `buildSite()` + lazy feature manifest) → `N3-09`/`N3-10` (`directory`/`inspect`/`product-guide` splits).
3. Coordinate `N3-08` (`floor/` subdir `git mv`) with Pair 1 & Pair 8 only after characterization tests pass.
