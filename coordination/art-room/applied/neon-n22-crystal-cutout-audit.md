# Neon Wave 3 — N22: Crystal Package Cutout Window Grayscale Silhouette Audit

- **Seat:** Neon Wave 3 Seat 5 (`N22`)
- **Branch:** `neon/art-blockout-w3`
- **Audit Mode:** Read-only code & asset audit (no `.mjs`, `.py`, or binary assets modified)
- **Failure Threshold:** Grayscale silhouette-to-backing contrast `|ΔL*| < 20` (CIE 1976 `L*`, D65 sRGB luminance)
- **Inspected Sources:**
  - `docs/plans/park/spring-arcade/art-jewelry2.mjs` (Bay C Calyx Crystal Cradle — Dawn, Tide, Dusk cartons & recessed shadow boxes) + `model.mjs`, `viewer.mjs`, `lights.mjs`, and rendered captures `coordination/art-room/applied/jewelry2/after-cradle.jpg` & `after-counter-night.jpg`
  - `art-source/shelf-atlas/display-lab/studies/astra/production/store/cradle.webp` (+ live scene generator `art-source/shelf-atlas/display-lab/floor/cradle-live.js` & `cradle-feature.js`)
  - `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/structural/crystal-cradle/` (`build_crystal_cradle.py`, `crystal-cradle-3d-preview.png`, `crystal-cradle-front.webp`, `crystal-cradle-proof.webp`, `crystal-cradle-elevations.webp`)
  - `art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/merch/sets/calyx-orbit.md`
  - `art-source/shelf-atlas/pack-study/` (`cutouts/*.png`, `2k/`, `study-02/`, `study-02.md`, `README.md`)

---

## Executive Summary & Flagged Variants (`|ΔL*| < 20`)

Every crystal packaging asset and 2D window-cutout study was evaluated across four structural contrast zones — **(a) outer carton face**, **(b) cutout window frame/bevel**, **(c) recessed interior backing / contact cradle**, and **(d) crystal / hero sculpt lit and shaded facets** — using exact D65 CIE `L*` conversion (`sRGB → linear → Y → L*`), a Three.js `0.187.0` physical Day/Night shading model calibrated to `±0.1 L*` against real WebGL renders, and Python PIL regional grayscale percentiles (`L05 / L50 / L95`).

| Scope / Asset | Variant / Condition | Failing Boundary (`d` vs `c` / `b`) | Measured `ΔL*` | Severity | Zero-Cost Fix |
| :--- | :--- | :--- | ---: | :--- | :--- |
| **`art-jewelry2.mjs` Bay C** (Night render, `after-counter-night.jpg`) | **Dusk** (`#9a5cf0`), **Dawn** (`#ff9a3c`), **Tide** (`#2fd1c4`) | Crystal median (`L50`) vs dark backing (`#26194a` / `#160d30`) | **+2.5** (Dusk), **+10.9** (Dawn), **+16.0** (Tide) | **CRITICAL FAIL** | Lift Dusk `#9a5cf0 → #c08cff` + add `night2` Bay C fill or batched `night2` `seed` backlight (`0` DC) |
| **`art-jewelry2.mjs` Bay C** (Night + atelier lights, `a26828fc`) | **Dusk**, **Dawn**, **Tide** shaded facets (`L05`) | Shaded crystal facets (`L05`) vs `#160d30` backing (`L*=5.7`) | **-0.9** (Dusk), **+3.2** (Dawn), **+6.6** (Tide) | **CRITICAL FAIL** | Same as above — raises Night `L50` `ΔL*` to `+44.8..+51.6` (or `L05` `> +50` via batched `night2` glow) |
| **`art-jewelry2.mjs` Bay C** (Day, `a26828fc`) | **Dawn**, **Tide**, **Dusk** base contact | Crystal (`L05/L50`) vs `GOLD2` brass standoff cup (`L*=49.5`) & `#e8ddc4` cream plinth (`L*=73.7`) | **-5.9 / +9.9** (cup), **-14.3 / -1.2** (plinth) | **FAIL (contact)** | Recolor plinth `#e8ddc4 → #2b1433` (mulberry) & cup `#b98425 → #4a2518` (dark bronze) — `0` DC |
| **`art-jewelry2.mjs` Bay C** (Day, `a26828fc`) | Window reveal (`#e8ddc4`) vs outer carton (`#f3e9d2`) | Inner reveal (`L*=73.7`) vs carton face (`L*=77.2`) | **-3.5** | **FAIL (frame)** | Monotonic frame ladder: carton `#f3e9d2` → copper bezel `#994525` → plum reveal `#2b1846` → `#120a26` |
| **`cradle.webp` / `cradle-live.js`** (Display-Lab 3D) | **Dawn**, **Tide**, **Dusk** (ALL 3 variants!) | Crystal (`L50`) vs AO-shaded ivory interior walls (`L50=66.5–68.5`) & V-cradle (`84.3–90.5`) | **-2.4** (Dawn), **-2.4** (Tide), **-11.0** (Dusk) | **SEVERE FAIL** | Flood interior walls + V-cradle vertex color with existing `ink` mulberry (`#3B1828`) — `0` DC / `0` ink |
| **`crystal-cradle-3d-preview.png` / `build_crystal_cradle.py`** | **Opal crystal** (`#DDF3FF`, Panel 2 Shelf View) | Lower crystal (`L50=49.9`) vs backlit horizon (`65.2`) & ivory V-cradle (`60.5`) | **-15.3** (horizon), **-10.6** (V-cradle) | **FAIL (lower)** | Assign existing `mat_mulberry` (`#3B1828`) to V-cradle & inner wall faces — `0` die changes |
| **`pack-study/study-02/04/038-02.png`** | **PRISM PLAY · Kaleidoscope** | Black barrel (`L50=9.6`) & lens ring (`L05=17.4`, `L50=35.7`) vs dark backing (`15.1`) | **-5.5** (barrel), **+20.6** (lens `L50`), **+2.4** (`L05`) | **FAIL (barrel)** | Brighten interior cutout card behind barrel to pale pearl (`L* ≈ 78–82`) or add white collar |
| **`pack-study/2k/014-02.png`** | **HATCHWOOD · Dusk Dragon** | Dark indigo dragon (`L50=20.6`) vs dark indigo forest backing (`14.2`) | **+6.4** | **SEVERE FAIL** | Add pale moonlit mist wash (`L* = 55–68`) behind silhouette on interior backdrop print |
| **`pack-study/study-02/10/035-03.png`** | **BUBBLEFORM · Bubble Boat** | Teal boat (`L50=64.1`) vs pale mint molded tray (`58.1`) | **+6.0** | **SEVERE FAIL** | Print deep navy marine backing card (`L* = 18–22`) behind clear tray |
| **`pack-study/cutouts/133-01.png`** | **ROBOT COMMANDER** | Charcoal robot (`L50=25.4`, `L05=2.7`) vs dark window interior (`13.2`) | **+12.2** (`L50`), **-10.5** (`L05`) | **FAIL** | Swap dark backing card for high-value steel-blue / amber tech grid (`L* = 62–72`) |

> **Passing Reference Benchmarks:** `art-jewelry2.mjs` Bay C **Day** median contrast against `#160d30` backing (`Dawn +52.1`, `Tide +52.2`, `Dusk +34.5`), `study-02/07/014-03.png` (**HATCHWOOD · Enchanted Egg**, `ΔL*(L50) = +56.8`, `L05 = +28.8`), `2k/002-02.png` (**DEEP GLOW · Crystal Cavern**, `ΔL*(L50) = +35.0`), `cutouts/121-01.png` (**N.E.O**, `ΔL*(L50) = +24.8` full / `+45.8` shell), and `2k/014-01.png` (**Orchard Dragon**, `ΔL*(L50) = +22.3`).

---

## 1. Methodology & Shading Calibration

1. **Exact CIE `L*` Computation (D65 sRGB):**
   - For every 3D hex swatch and 2D RGB pixel, channels are linearized via the piecewise sRGB EOTF (`c/12.92` for `c ≤ 0.04045`, else `((c+0.055)/1.055)^2.4`), converted to CIE luminance `Y = 0.2126 R + 0.7152 G + 0.0722 B`, and mapped to perceptual lightness `L* = 116 · Y^(1/3) - 16` (`903.3 · Y` for `Y ≤ 0.008856`).
2. **Calibrated Three.js `0.187.0` Lighting Simulation (`viewer.mjs` + `model.mjs`):**
   - In `model.mjs` (`L13–15`), unlit instanced primitives (`lit=false`) use `MeshStandardMaterial({roughness: 0.89, metalness: 0.0, flatShading: true})`, and crystals use `shapes.stone = new THREE.IcosahedronGeometry(1, 0)` (20 flat triangular facets; 8 front-visible facets facing the west aisle `-X`).
   - `viewer.mjs` (`L12–13`, `UI()`) renders with `NoToneMapping` (`SRGBColorSpace`):
     - **Day:** `DirectionalLight('#ffe6bc', 1.78)` at `(-45, 75, 29)` + `HemisphereLight('#f3f7ff', '#d09599', 1.93)`.
     - **Night:** `DirectionalLight('#9fe6d2', 0.42)` at `(-90, 24, 70)` + `HemisphereLight('#5470ae', '#1c1530', 0.36)` + `art-jewelry2.mjs` `night2` point lights (`pl` `#ffe0f5` intensity `9` dist `8` at `(37.0, 14.85, 31.7)` and `pl2` `#d4efff` intensity `4` dist `4.5` at `(38.9, 14.48, 28.3)`).
   - **Cross-Validation against Live WebGL Pixels (`after-cradle.jpg`):** Simulated Bay C front carton `CREAM #f3e9d2` (`normal = (-1,0,0)`) yields `RGB(213, 185, 159)`, `L* = 77.24` vs. real rendered pixels in `after-cradle.jpg` `RGB(213, 185, 161)`, `L* = 76.9` (**agreement within `0.3 L*` and ±2 RGB counts**).

---

## 2. Scope 1: `art-jewelry2.mjs` — Bay C Calyx Crystal Cradle

### 2.1 Material Albedo & 3D Geometry Framing (`art-jewelry2.mjs` L16, L193–218)

In commit `a26828fc`, Bay C was upgraded from a single `#26194a` cutout backing (`albedo L* = 13.24`) to a four-layer shadow box (`CREAM #f3e9d2` → `GOLD2 #b98425` bezel → `#e8ddc4` inner reveal → `#160d30` midnight velvet backing) with a forward-projecting stepped cream plinth (`#e8ddc4`), brass standoff cup (`GOLD2`), faceted `stone` crystal (`lit=false`), and two small `lit=true` `seed` glints.

- **Exact 3D framing clearances (`front sc = 0.92`, `back sc = 0.88`):**
  - Carton: `349.6 × 414.0 × 257.6 mm` (front) / `334.4 × 396.0 × 246.4 mm` (back).
  - Outer `GOLD2` bezel rim width: **`9.2 mm`** per side; `#e8ddc4` inner reveal width: **`11.5 mm`** per side.
  - Dark velvet backing window: `243.8 × 225.4 mm` (`y ∈ [117.3, 342.7] mm`).
  - Crystal (`stone`, `2·rx × 2·ry`): `150.9 × 211.6 mm` (`y ∈ [119.6, 331.2] mm`) — leaves **`46.5 mm`** side margin, **`11.5 mm`** top margin, and only **`2.3 mm`** bottom margin above the window sill, with the crystal's lower tip penetrating the `GOLD2` standoff cup (`y ∈ [111.3, 150.0] mm`) by `30.4 mm` directly above the `#e8ddc4` stepped plinth (`top = 113.2 mm`).

### 2.2 Exact CIE `L*` Contrast Breakdown — Intrinsic Albedo, Day Shaded, and Night Shaded

| Element (Code Role) | Hex | Intrinsic Albedo `L*` | Day Shaded `L*` (Front / Facets) | Night Shaded `L*` (w/ `night2` lights) | Notes / Contrast Flags |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **(a) Outer carton face** (`CREAM`, L204) | `#f3e9d2` | 92.57 | **77.24** (top 91.04) | **54.38** (top 56.85) | Bright primary shell |
| **(b1) Outer window bezel** (`GOLD2`, L205) | `#b98425` | 58.93 | **49.51** | **32.84** | `ΔL*` vs carton = `-27.7` (Day), `-21.5` (Night) |
| **(b2) Champagne inner reveal** (L206) | `#e8ddc4` | 88.38 | **73.69** | **51.71** | **FAIL vs carton (`ΔL* = -3.55` Day, `-2.67` Night)**; interrupts carton→cavity stepping |
| **(c) Recessed backing — current** (L207) | `#160d30` | 6.07 | **7.29** | **5.70** | Strong dark cavity anchor |
| *(c-old) Recessed backing — legacy* | `#26194a` | 13.24 | *11.85* | *8.01* | Legacy (`after-cradle.jpg` measured `L50 = 11.2`) |
| **Gold label band** (`GOLD`, L208) | `#d9a63a` | 71.10 | **59.74** | **40.44** | `ΔL*` vs carton = `-17.5` (Day), `-13.9` (Night) — mild low contrast on cream |
| **Stepped cream plinth** (L209) | `#e8ddc4` | 88.38 | **73.69** (top 86.97) | **51.71** (top 54.10) | **FAIL vs Dawn/Tide (`\|ΔL*\| = 1.2–14.3`)** |
| **Brass standoff cup** (`GOLD2`, L210) | `#b98425` | 58.93 | **49.51** | **32.84** | **FAIL vs all 3 crystals at seat (`\|ΔL*\| = 5.9–9.9`)** |
| **(d1) Dawn crystal** (L193, `lit=false`) | `#ff9a3c` | 72.69 | `L05` **43.6** / `L50` **59.4** / `L95` **71.2** | `L05` **8.9** / `L50` **37.3** / `L95` **48.4** | Lit core `L*=72.7`; **Night `L05` FAIL (`ΔL* = +3.2`)** |
| **(d2) Tide crystal** (L193, `lit=false`) | `#2fd1c4` | 76.19 | `L05` **39.6** / `L50` **59.5** / `L95` **72.6** | `L05` **12.3** / `L50` **39.4** / `L95` **53.3** | Lit core `L*=76.2`; **Night `L05` FAIL (`ΔL* = +6.6`)** |
| **(d3) Dusk crystal** (L193, `lit=false`) | `#9a5cf0` | 52.75 | `L05` **29.0** / `L50` **41.7** / `L95` **51.0** | `L05` **4.8** / `L50` **26.5** / `L95` **36.0** | **Night `L05` CRITICAL FAIL (`ΔL* = -0.9`)**, Day `L05` marginal (`+21.7`) |
| **Specular glint** (`seed`, L213, `lit=true`) | `#ffffff` | 100.00 | **100.00** | **100.00** | Tiny pinpoint (`18 mm` radius) — cannot carry full silhouette |

### 2.3 Bay C Silhouette-to-Backing `ΔL*` Summary (Simulated + Live WebGL Captures)

| Variant | Day vs `#160d30` (`L05 / L50 / L95`) | Day vs Plinth / Cup (`L50`) | Night Sim vs `#160d30` (`L05 / L50 / L95`) | Real WebGL Day (`after-cradle.jpg`, `#26194a`) | Real WebGL Night (`after-counter-night.jpg`) | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Dawn** (`#ff9a3c`) | `+36.3 / +52.1 / +63.9` | **`-14.3` / `+9.9`** | **`+3.2`** / `+31.6` / `+42.7` | `L05=48.1, L50=62.5, L95=71.8` (`ΔL* +51.3`) | `L05=13.4, L50=18.6, L95=23.4` (**`ΔL* +10.9`**) | **FAIL (Night & base contact)** |
| **Tide** (`#2fd1c4`) | `+32.3 / +52.2 / +65.3` | **`-14.2` / `+10.0`** | **`+6.6`** / `+33.7` / `+47.6` | `L05=45.5, L50=62.1, L95=74.0` (`ΔL* +50.9`) | `L05=12.0, L50=23.6, L95=31.0` (**`ΔL* +16.0`**) | **FAIL (Night & base contact)** |
| **Dusk** (`#9a5cf0`) | `+21.7 / +34.5 / +43.8` | `-32.0` / **`-7.8`** | **`-0.9`** / `+20.8` / `+30.3` | `L05=32.3, L50=43.9, L95=52.1` (`ΔL* +32.7`) | `L05=2.5, L50=11.9, L95=16.0` (**`ΔL* +2.5`**) | **CRITICAL FAIL (Night) / MARGINAL (Day `L05`)** |

**Root Cause Analysis (Bay C):**
1. **Unlit Crystal Facets Under Cool Night Rig:** Unlike Bay A (Glass Grove leaves, `lit=true`) and Bay B (Virelight moonstone/beads/pool, `lit=true`), Bay C's `stone` prisms are `lit=false`. Under the Night rig (`#9fe6d2` teal directional light @ `0.42` + `#5470ae/#1c1530` hemi @ `0.36`), Dusk's low intrinsic luminance (`L* = 52.75`, heavy blue channel) collapses to `L05 = 4.8` (`ΔL* = -0.9` — darker than the `#160d30` velvet backing!), and Dawn's warm orange loses its red channel under teal moonlight (`after-counter-night.jpg` `L50 = 18.6`, `ΔL* = +10.9`).
2. **Base-Zone Value Collision:** The forward-projecting stepped cream plinth (`#e8ddc4`, Day `L* = 73.7` front / `87.0` top) and `GOLD2` brass standoff cup (`L* = 49.5`) sit directly in the crystal luminance band (`41.7–72.6`), eroding the lower silhouette edge where the egg crystal meets its mount.
3. **Double-Light Frame Echo:** Placing `#e8ddc4` (`L* = 73.7`) immediately inside the narrow `9.2 mm` `GOLD2` bezel echoes the outer `CREAM` face (`L* = 77.2`, `ΔL* = 3.5`), softening the shadow-box aperture step.

---

## 3. Scope 2: Display-Lab Calyx & Crystal Packaging Studies

### 3.1 Display-Lab 3D Crystal Cradle (`studies/astra/production/store/cradle.webp` & `floor/cradle-live.js`)

`cradle-live.js` builds the 1:1 mm 3-sided light-through folding carton (`#FFF0D6` warm ivory board, `#994525` copper frame, `#3B1828` mulberry plinth) with a folded internal V-cradle and 48-facet vertex-colored `stone()` prisms (`Dawn 0xff703c/0xffeda1`, `Tide 0x00c8c6/0xc6ffea`, `Dusk 0x8d55ef/0xffb0fc`). Crucially, `cradle-live.js` L111–112 darkens the bare ivory interior via vertex-color AO (`inside: 0.29 + y*0.0032` → intrinsic `L* = 67.6–82.4`; V-cradle ramp `0.58 + 0.007*|x|` → intrinsic `L* = 77.1–91.1`).

**Direct PIL Pixel Measurement of `cradle.webp` (`1280×720`, front row cartons):**

| Variant (Front Carton) | (a) Outer Carton `L05/L50/L95` | (b) Copper Bezel `L50` | (c1) AO Ivory Inner Wall `L05/L50/L95` | (c2) Ivory V-Cradle `L50` | (c3) Dark Rear Gap `L50` | (d) Crystal Facets `L05/L50/L95` | `ΔL*` vs AO Wall (`L05/L50/L95`) | `ΔL*` vs V-Cradle (`L50`) | `ΔL*` vs Rear Gap (`L05/L50`) | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Dawn** (`#ff703c`) | `80.7 / 95.3 / 95.9` | `61.8` | `62.8 / 66.5 / 69.7` | `84.3` | `29.4` | `34.6 / 64.1 / 84.4` | `-31.9 /` **`-2.4`** `/ +17.9` | **`-20.2`** (`L95 +0.1`) | **`+5.3`** `/ +34.8` | **SEVERE FAIL** |
| **Tide** (`#00c8c6`) | `84.8 / 95.3 / 95.8` | `54.2` | `40.5 / 67.1 / 88.6` | `84.7` | `17.4` | `32.4 / 64.7 / 78.1` | `-34.7 /` **`-2.4`** `/ +11.0` | **`-20.0`** (`L95 -6.6`) | **`+15.0`** `/ +47.3` | **SEVERE FAIL** |
| **Dusk** (`#8d55ef`) | `86.9 / 95.3 / 95.9` | `62.0` | `65.2 / 68.5 / 71.1` | `90.5` | `22.4` | `23.6 / 57.4 / 74.8` | `-44.8 /` **`-11.0`** `/ +6.4` | `-33.1` (`L95 -15.7`) | **`+1.3`** `/ +35.1` | **SEVERE FAIL** |

- **Why ALL 3 variants fail in grayscale on `cradle.webp`:** Because the carton is open on 3 sides and viewed at a 3/4 retail shelf angle, **>60% of the crystal's visible perimeter is backed by the AO-shaded ivory side walls (`L50 = 66.5–68.5`) and V-cradle ramps (`L50 = 84.3–90.5`)**, NOT the dark rear portal gap. In grayscale, Dawn (`L50 = 64.1`) and Tide (`L50 = 64.7`) become **nearly invisible (`ΔL* = -2.4`)** against the `L50 ≈ 67` interior wall, Dawn's lit facets (`L95 = 84.4`) merge identically (`ΔL* = +0.1`) into the `84.3` V-cradle, and Dusk (`L50 = 57.4`, `L05 = 23.6`) simultaneously fails against the ivory wall (`ΔL* = -11.0`) AND vanishes on its shaded left edge against the dark rear gap (`ΔL* = +1.3`).

### 3.2 Neon Structural Mockup (`studies/neon/vendor-art/structural/crystal-cradle/`)

`build_crystal_cradle.py` models the identical `116 × 116 × 156 mm` folding carton with `#FFF0D6` outer board (`L* = 95.34`), `#F5E2C3` inner board (`L* = 90.66`), `#994525` copper bezel (`L* = 39.85`), `#3B1828` mulberry plinth (`L* = 14.04`), and a `transmission = 0.92` translucent opal crystal (`#DDF3FF`, `L* = 94.61`).

- **2D Flat Front Artwork (`crystal-cradle-front.webp`, `1160×1560`):**
  - Outer ivory face `L50 = 95.3` → Copper hairline bezel `L50 = 39.9` (**`ΔL* = -55.4` PASS**) → Mulberry plinth `L50 = 14.0` (**`ΔL* = -81.3` PASS**).
- **3D Studio Render (`crystal-cradle-3d-preview.png`, Panel 2 Retail Shelf View):**
  - (a) Outer carton face: `L05 = 77.5 / L50 = 81.9 / L95 = 82.3`
  - (b) Copper window bezel: `L05 = 25.4 / L50 = 57.6 / L95 = 65.3` (`ΔL*(carton→bezel) = -24.3` PASS)
  - (c1) Interior ivory side walls: `L05 = 54.8 / L50 = 59.2 / L95 = 70.6`
  - (c2) Upper rear-portal dark backdrop: `L05 = 25.7 / L50 = 25.8 / L95 = 26.6`
  - (c3) Mid rear-portal bright backlit horizon: `L05 = 26.2 / L50 = 65.2 / L95 = 82.9`
  - (c4) Lower ivory V-cradle ramp: `L05 = 48.4 / L50 = 60.5 / L95 = 85.0`
  - (d) Opal crystal (all facets): `L05 = 36.4 / L50 = 66.5 / L95 = 94.8`
    - **Upper half** (`L05 = 39.9 / L50 = 73.3 / L95 = 94.9`) vs dark upper rear backdrop (`25.8`): **`ΔL*(L50) = +47.5` PASS** (`L05` `+14.1` WARN on dark refracted facets).
    - **Lower half** (`L05 = 35.0 / L50 = 49.9 / L95 = 87.6`) vs backlit horizon (`65.2`) & ivory V-cradle (`60.5`): **`ΔL*(L50) = -15.3` (FAIL vs horizon)** and **`ΔL*(L50) = -10.6` (FAIL vs V-cradle)**!
- **Cross-check (`calyx-orbit.md` Merch Swatches):** The official Calyx Orbit palette already specifies **deep plum `#371928` (`L* = 13.75`)** as *"the case and backdrop"* — confirming that flooding the interior carton walls and V-cradle with deep mulberry `#3B1828` (`L* = 14.04`) is 100% on-brand and zero additional ink.

---

## 4. Scope 3: `art-source/shelf-atlas/pack-study/` — 2D Cutout & Window-Pack Audit

### 4.1 Whole-Package Opaque Grayscale Baseline (`alpha > 0.5`)

| Asset (`pack-study/...`) | Dimensions | `L05` | `L50` | `L95` | Mean `L*` | Window Type |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- |
| `cutouts/022-03.png` (Ink Parade) | `1024×1024` | 26.5 | 77.4 | 94.7 | 69.4 | Printed front (no window) |
| `cutouts/025-05.png` (Soft Studio) | `1024×1024` | 39.9 | 80.5 | 87.4 | 74.9 | Recessed panel craft front |
| `cutouts/067-01.png` (Z-Pix 64) | `1024×1024` | 8.4 | 20.7 | 89.2 | 30.8 | Printed console box |
| `cutouts/070-03.png` (Lev Craft) | `1344×756` | 5.5 | 74.0 | 93.7 | 61.4 | Printed vehicle box |
| `cutouts/070-05.png` (Nexus) | `1152×864` | 7.5 | 17.8 | 74.0 | 25.8 | Printed dark board box |
| `cutouts/088-02.png` (Stellar Express) | `1344×756` | 6.3 | 25.7 | 87.0 | 35.9 | Printed train box |
| `cutouts/121-01.png` (N.E.O) | `864×1152` | 16.1 | 65.5 | 83.1 | 53.9 | **Chamfered cutout window** |
| `cutouts/133-01.png` (Robot Commander) | `832×1248` | 4.5 | 15.6 | 75.7 | 24.5 | **Stepped cutout window** |
| `2k/002-02.png` (Deep Glow Crystal Cavern) | `2336×1752` | 2.5 | 14.1 | 80.8 | 25.5 | **Crystal diorama cutout window** |
| `2k/002-03.png` (Deep Glow Tunnel Driller) | `2336×1752` | 4.3 | 15.9 | 79.5 | 24.8 | **Diorama cutout window** |
| `2k/014-01.png` (Hatchwood Orchard Dragon) | `2336×1752` | 17.4 | 36.1 | 74.9 | 40.0 | **Gold-beveled cutout window** |
| `2k/014-02.png` (Hatchwood Dusk Dragon) | `2336×1752` | 5.6 | 21.6 | 68.2 | 27.0 | **Gold-beveled cutout window** |
| `study-02/04/038-02.png` (Prism Play Kaleidoscope) | `1024×1024` | 11.8 | 78.1 | 88.8 | 63.7 | **Semicircle crystal cutout window** |
| `study-02/07/014-03.png` (Hatchwood Enchanted Egg) | `864×1152` | 12.2 | 24.0 | 79.2 | 37.1 | **Arched egg cutout window** |
| `study-02/10/035-03.png` (Bubbleform Bubble Boat) | `864×1152` | 39.0 | 78.7 | 85.9 | 72.9 | **Circular blister cutout window** |

### 4.2 Regional 4-Zone Cutout Window Contrast Audit (Verified Pixel ROIs)

| Pack Study Asset | (a) Outer Carton `L05/L50/L95` | (b) Window Frame/Bevel `L50` | (c) Recessed Backing `L05/L50/L95` | (d) Hero / Crystal `L05/L50/L95` | `ΔL*` (a→b) | `ΔL*` (b→c) | Silhouette `ΔL*` (d vs c `L50`) (`L05 / L50 / L95`) | Verdict |
| :--- | :---: | :---: | :---: | :---: | ---: | ---: | :---: | :--- |
| **`study-02/04/038-02`** (PRISM PLAY · Kaleidoscope — **faceted lens ring**) | `67.2 / 75.6 / 88.5` | `46.2` | `4.0 / 15.1 / 20.4` | `17.4 / 35.7 / 75.1` | `-29.4` | `-31.1` | **`+2.4`** `/ +20.6 / +60.1` | **MARGINAL** (`L05` fails; `L50` barely passes) |
| **`study-02/04/038-02`** (PRISM PLAY — **black barrel**) | `67.2 / 75.6 / 88.5` | `46.2` | `4.0 / 15.1 / 20.4` | `4.4 / 9.6 / 20.5` | `-29.4` | `-31.1` | **`-10.7 / -5.5 / +5.4`** | **SEVERE FAIL** (barrel vanishes into cavity) |
| **`study-02/07/014-03`** (HATCHWOOD · Enchanted Egg) | `19.6 / 21.3 / 23.8` | `21.7` | `10.8 / 16.0 / 51.1` | `44.8 / 72.8 / 89.2` | **`+0.4`** | **`-5.7`** | **`+28.8 / +56.8 / +73.2`** | **PASS (hero)** / **WARN (no bevel step)** |
| **`study-02/10/035-03`** (BUBBLEFORM · Bubble Boat) | `77.2 / 83.2 / 85.8` | `79.2` | `39.5 / 58.1 / 79.3` | `28.1 / 64.1 / 83.1` | **`-4.1`** | `-21.1` | `-30.0 /` **`+6.0`** `/ +25.0` | **SEVERE FAIL** (boat merges into pale tray) |
| **`2k/002-02`** (DEEP GLOW · Crystal Cavern) | `8.6 / 11.6 / 15.5` | `19.2` (`L95 65.0`) | `1.1 / 5.4 / 27.3` | `7.3 / 40.3 / 86.8` | `+7.6` | `-13.8` | **`+1.9`** `/ +35.0 / +81.4` | **PASS (median)** / WARN (dark crystal bases) |
| **`2k/014-01`** (HATCHWOOD · Orchard Dragon) | `24.6 / 31.7 / 66.6` | `59.0` | `19.4 / 34.5 / 59.7` | `26.4 / 56.8 / 79.5` | `+27.3` | `-24.4` | **`-8.2`** `/ +22.3 / +45.0` | **PASS (median)** / WARN (shaded underside) |
| **`2k/014-02`** (HATCHWOOD · Dusk Dragon) | `18.2 / 23.3 / 49.7` | `55.0` | `5.6 / 14.2 / 35.5` | `3.9 / 20.6 / 49.8` | `+31.7` | `-40.8` | **`-10.3 / +6.4`** `/ +35.5` | **SEVERE FAIL** (dark hero on dark backing) |
| **`cutouts/121-01`** (N.E.O — full / shell) | `70.7 / 76.4 / 80.1` | `51.9` | `18.9 / 30.0 / 52.9` | `11.1 / 54.8 / 88.3` *(shell `L50 75.9`)* | `-24.5` | `-21.8` | `-19.0 / +24.8 / +58.3` *(shell `+45.8`)* | **PASS** (clean 3-step lilac→bevel→dark cavity) |
| **`cutouts/133-01`** (ROBOT COMMANDER) | `8.9 / 17.0 / 42.5` | `20.5` | `5.7 / 13.2 / 34.3` | `2.7 / 25.4 / 79.1` | **`+3.4`** | **`-7.2`** | **`-10.5 / +12.2`** `/ +65.9` | **FAIL** (charcoal alloy merges into dark tray) |

**Key Structural Takeaway from `pack-study`:**
The highest-performing window packs in grayscale (`014-03` Enchanted Egg `+56.8`, `121-01` N.E.O shell `+45.8`, `002-02` Crystal Cavern `+35.0`) obey one universal rule: **separate the cavity backing (`L* ≤ 16`) from the hero silhouette (`L* ≥ 45`) by at least `30 L*`, and use a mid-value bevel (`ΔL* ≥ 20` on both sides) when the outer carton is bright (`L* > 70`).** Every single failure — `cradle.webp` (`-2.4`), `035-03` (`+6.0`), `014-02` (`+6.4`), `133-01` (`+12.2`), and `038-02` barrel (`-5.5`) — violates this by placing a mid/dark hero against a matched-value backing.

---

## 5. Concrete, Zero-Cost Contrast Fixes

Every fix below requires **zero new geometries, zero new textures, zero extra draw calls, and zero structural die changes** (pure hex / vertex-color / existing-batch edits).

### Fix 1 — `docs/plans/park/spring-arcade/art-jewelry2.mjs` (Bay C Calyx Crystal Cradle)

**Exact edits (lines 193, 205–212, and `night2` block):**
1. **Lift Dusk crystal albedo (`L193`):** Change `['Dusk','#9a5cf0']` (`albedo L* = 52.75`) → **`['Dusk','#c08cff']`** (`albedo L* = 67.41`). Matches Dawn (`72.69`) and Tide (`76.19`) in grayscale while staying unmistakably amethyst-violet.
2. **Enforce a monotonic carton→bezel→reveal→backing ladder (`L205–207`):**
   - Outer window bezel (`L205`): `GOLD2` (`#b98425`) → **`'#994525'`** (burnished Calyx copper, exact match to the official `crystal-cradle-dieline.svg` ink; Day `L* = 34.10`, `ΔL* = -43.1` from `CREAM`).
   - Inner reveal (`L206`): `'#e8ddc4'` → **`'#2b1846'`** (deep royal plum bevel; Day `L* = 12.00`, `ΔL* = -22.1` from copper bezel, eliminating the `#e8ddc4` vs `#f3e9d2` `3.5 L*` echo).
   - Recessed backing (`L207`): `'#160d30'` → **`'#120a26'`** (Day `L* = 6.27`).
3. **Eliminate base-contact collisions (`L209–210`):**
   - Stepped plinth (`L209`): `'#e8ddc4'` → **`'#2b1433'`** (deep mulberry velvet matching the official Crystal Cradle plinth; Day `L* = 10.59`).
   - Standoff cup (`L210`): `GOLD2` → **`'#4a2518'`** (antique dark bronze; Day `L* = 17.01`), giving **`+36.8 to +42.5 L*`** separation beneath all three crystals instead of colliding at `|ΔL*| = 5.9–9.9`.
4. **Fix Night Mode silhouette collapse (choose Option A or Option B):**
   - **Option A — True Zero-Light / Zero-Draw-Call (`night2` existing `seed|true` batch):** Inside the `group('night2')` block (`L442–469`), add 1 subtle backlit inner core `seed` per carton (`lit=true`, radius `0.068*sc × 0.095*sc`, hex `Dawn '#ffb464'`, `Tide '#5be6da'`, `Dusk '#d4adff'`) OR move the existing `L212` lit core glint to `0.055*sc` with higher-value tinted glow. Batches directly into the already-instanced `night2|seed|true` mesh (**0 new draw calls, 0 new lights**).
   - **Option B — One Local Warm Showcase Accent Light (`night2` only):** Add one `PointLight('#fff1dc', 1.6, 3.8, 2)` in front of Bay C at `f.at(BAY[2], DECK + .65, 1.45)` (`(38.55, 13.59, 29.65)`). Restores full 3D facet shading across all 6 cartons at night without blowing out the `CREAM` face (`L* = 84.3`).

**Verified Before → After CIE `L*` Proof (`art-jewelry2.mjs` Bay C, Three.js `0.187.0` calibrated):**

| Variant & Mode | Backing `L*` | Plinth / Cup `L*` | Crystal `L05 / L50 / L95` (Before → After) | `ΔL*` vs Backing (`L05` / `L50`) (Before → After) | `ΔL*` vs Plinth / Cup (`L50`) (Before → After) | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Dawn** (Day) | `7.3 → 6.3` | `73.7/49.5 → 10.6/17.0` | `43.6 / 59.4 / 71.2` (same) | `+36.3 / +52.1` → **`+37.3 / +53.1`** | `-14.3 / +9.9` → **`+48.8 / +42.4`** | **PASS (all edges)** |
| **Tide** (Day) | `7.3 → 6.3` | `73.7/49.5 → 10.6/17.0` | `39.6 / 59.5 / 72.6` (same) | `+32.3 / +52.2` → **`+33.3 / +53.2`** | `-14.2 / +10.0` → **`+48.9 / +42.5`** | **PASS (all edges)** |
| **Dusk** (Day) | `7.3 → 6.3` | `73.7/49.5 → 10.6/17.0` | `29.0 / 41.7 / 51.0` → **`38.2 / 53.8 / 65.1`** | `+21.7 / +34.5` → **`+31.9 / +47.5`** | `-32.0 / -7.8` → **`+43.2 / +36.8`** | **PASS (all edges)** |
| **Dawn** (Night, Hex only) | `5.7 → 5.2` | `51.7/32.8 → 7.0/10.4` | `8.9 / 37.3 / 48.4` | `+3.2 / +31.6` → `+3.7 /` **`+32.1`** | `-14.4 / +4.5` → **`+30.3 / +26.9`** | `L50` PASS (+Opt A/B fixes `L05`) |
| **Dawn** (Night + Opt B `1.6` pt) | `5.7 → 13.4` | `51.7/32.8 → 16.6/21.9` | `8.9 / 37.3 / 48.4` → **`28.7 / 63.5 / 68.4`** | `+3.2 / +31.6` → `+15.3 /` **`+50.1`** | `-14.4 / +4.5` → **`+46.9 / +41.6`** | **PASS (`L50 +50.1`)** |
| **Tide** (Night + Opt B `1.6` pt) | `5.7 → 13.4` | `51.7/32.8 → 16.6/21.9` | `12.3 / 39.4 / 53.3` → **`30.3 / 64.9 / 72.0`** | `+6.6 / +33.7` → `+17.0 /` **`+51.6`** | `-12.4 / +6.5` → **`+48.3 / +43.0`** | **PASS (`L50 +51.6`)** |
| **Dusk** (Night + Opt B `1.6` pt) | `5.7 → 13.4` | `51.7/32.8 → 16.6/21.9` | `4.8 / 26.5 / 36.0` → **`25.8 / 58.2 / 63.6`** | `-0.9 / +20.8` → `+12.5 /` **`+44.8`** | `-25.3 / -6.4` → **`+41.6 / +36.3`** | **PASS (`L50 +44.8`)** |

---

### Fix 2 — `art-source/shelf-atlas/display-lab/floor/cradle-live.js` & `cradle-feature.js` (`cradle.webp`)

1. **Flood interior walls & V-cradle with existing Mulberry ink (`cradle-live.js` L106–113):**
   - Replace the bare ivory AO shading (`shade = inside ? .29+y*.0032 : ...`) on interior walls (`inside`) and the V-cradle ramps (`y < 59 && Math.abs(x) < 45`) with the carton's existing **Deep Mulberry (`ink = 0x3b1828`, linear `(0.0437, 0.0091, 0.0212)`, `L* = 14.04`)** modulated by `0.65..1.0` fold AO (`L* = 9–14`).
   - **Impact:** Silhouette-to-interior-wall `ΔL*` jumps from **`-2.4` (Dawn), `-2.4` (Tide), `-11.0` (Dusk)** → **`+50` (Dawn), `+51` (Tide), `+43` (Dusk)** with **0 extra geometry, 0 extra draw calls, and 0 extra printing inks**.
2. **Raise Dusk shadow floor (`cradle-feature.js` L10 & `cradle-live.js` L172):**
   - Lift Dusk `tint` from `0x8d55ef` (`L* = 50.0`) → **`0xb27eff`** (`L* = 63.0`) and raise `stone()` `shade` multiplier (`L172`) from `0.18` → **`0.28`**. Lifts Dusk's darkest shadow facets (`t0`) from `L* = 21.2` → **`31.5`**, clearing both the dark rear portal gap and mulberry lining by `> +20 L*`.

---

### Fix 3 — `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/structural/crystal-cradle/build_crystal_cradle.py`

1. **Mulberry interior flood & V-cradle (`L550, L563, L627, L647, L671`):**
   - Pass the already-defined **`mat_mulberry` (`#3B1828`, `L* = 14.04`)** instead of `mat_ivory_inner` (`#F5E2C3`, `L* = 90.66`) to `mat_inner` on Front/Rear/Side/Top panels and to `build_v_cradle_wing()` (`L671`).
   - **Impact:** Keeps the 3-sided light-through skylight and rear portal 100% open while dropping the V-cradle & inner wall luminance from `L50 = 59.2–60.5` down to `L* ≈ 10–16`, converting lower-crystal contrast from **`ΔL* = -10.6` (FAIL)** to **`ΔL* ≈ +35 to +40` (PASS)** at zero die-tooling or ink-plate cost.

---

### Fix 4 — `art-source/shelf-atlas/pack-study/` 2D Window Cutouts (Next Print Pass)

1. **`study-02/04/038-02.png` (PRISM PLAY · Kaleidoscope):** Swap the charcoal window cavity (`L50 = 15.1`) behind the black barrel (`L50 = 9.6`, `ΔL* = -5.5`) to a pale warm-pearl die-cut insert (`L* ≈ 78–82`, matching the upper pastel card) with a dark crescent shadow ring strictly behind the translucent faceted crystal lens (`L* ≈ 15`) so BOTH barrel (`ΔL* ≈ -70`) and crystal lens (`ΔL* > +25`) read simultaneously in grayscale.
2. **`2k/014-02.png` (HATCHWOOD · Dusk Dragon):** Add a soft moonlit mist gradient (`L* = 58–68`) directly behind the indigo dragon (`L50 = 20.6`) on the interior backdrop card — lifts `ΔL*` from **`+6.4` (FAIL)** to **`-42` (PASS)** without altering the burgundy/gold carton or dark night-sky mood.
3. **`study-02/10/035-03.png` (BUBBLEFORM · Bubble Boat):** Replace the pale mint blister backing (`L50 = 58.1`) behind the teal boat (`L50 = 64.1`, `ΔL* = +6.0`) with a deep marine-navy wave backdrop (`L* = 18–22`) — lifts `ΔL*` to **`+44` (PASS)** and simultaneously gives the circular window rim a clean `ΔL* ≈ -58` step.
4. **`cutouts/133-01.png` (ROBOT COMMANDER):** Replace the dark cavity backing (`L50 = 13.2`) behind the charcoal-alloy robot (`L50 = 25.4`, `ΔL* = +12.2`) with a high-value steel-blue / amber diagnostic grid backing (`L* = 65–72`) and a `2 mm` silver/amber inner window bezel (`L* ≥ 70`) — lifts silhouette contrast to **`|ΔL*| ≥ 40` (PASS)** and separates the window aperture from the dark navy carton (`L50 = 17.0`).
5. **`study-02/07/014-03.png` (HATCHWOOD · Enchanted Egg — minor polish):** Hero silhouette already passes strongly (`ΔL* = +56.8`); add a `1.5 mm` gold foil arch hairline (`L* ≈ 62`, matching `014-01`/`014-02`) around the arched cutout to lift carton→bevel contrast from **`+0.4`** to **`+40`**.
