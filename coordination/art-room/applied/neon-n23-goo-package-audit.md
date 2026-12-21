# Neon Wave 3 — N23 Goo Package Insert, Clear Lid & Clasp Shelf-Edge Audit

- **Seat:** Wave 3 Seat 6 (`N23`)
- **Branch:** `neon/art-blockout-w3` (read-only code/asset audit; zero `.mjs` or binary edits)
- **Code Audited:**
  - `docs/plans/park/spring-arcade/art-goo.mjs` (Asphalt Jelly `#155`, Nightsilk/Black Lagoon `#158–159`, Blue Basin `#160`, Gunkworks `#171`)
  - `docs/plans/park/spring-arcade/art-curio.mjs` (Mondomold `#62`, `L754–791`)
  - `docs/plans/park/spring-arcade/art-logos.mjs` (`#156` Asphalt Jelly east-wall logo overlay, `L73`)
  - `docs/plans/park/spring-arcade/layout.json` (`S3` Goo Sluice & `S7` Agate Lagoon runs/walls)
- **Assets Audited:**
  - `docs/plans/park/spring-arcade/logos/asphalt-jelly-insert.png` (`256×170`, 8-bit PNG — `N54`)
  - `docs/plans/park/spring-arcade/logos/blue-basin-backplate.png` (`256×256`, 8-bit PNG — `N55`)
  - `docs/plans/park/spring-arcade/logos/gunkworks-porthole.png` (`256×256`, 8-bit PNG — `N56`)
  - `docs/plans/park/spring-arcade/logos/black-lagoon-goo.png` (`256×170`, 8-bit PNG — `N21`)
  - `art-source/shelf-atlas/display-lab/studies/art-room-45/neon/n21-products-158-159-black-lagoon-case-r1.jpg` (`1248×832`, 300 DPI JPEG — `N21` master proof)
  - *Asset parity note:* Full-res source JPEGs `n54-products-155-asphalt-jelly-insert-r1.jpg`, `n55-products-160-blue-basin-backplate-r1.jpg` (commit `718ead37`) and `n56-products-171-gunkworks-porthole-r1.jpg` (commit `08ca78b5`) exist on the proof branch (`art-source/.../neon/`) but are not checked out in `neon/art-blockout-w3`; the wired inlined PNGs in `docs/plans/park/spring-arcade/logos/` were inspected directly.
- **Audit Envelope:** Standing eye `1.65 m` & Cart eye `1.03 m`, viewing distance `0.8–2.5 m` across shelf-edge approach lines (`S3/W`, `S3/I`, `S3/E`, `S7/I`, outfall aisle).

---

## Executive Verdict Matrix

| SKU | Module & Lines | Insert / Proof | Clear Lid / Glazing | Clasp / Latch Alignment | Insert / Framing | Overall Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Asphalt Jelly `#155`** | `art-goo.mjs` `L410–468` | `N54` (`asphalt-jelly-insert.png`, `256×170`) | **FLAG** — `DoubleSide` `BoxGeometry` doubles `opacity 0.26 → 45.2%` haze + specular glare; top rim detached `+31.9 mm` | **FLAG** — front clasp clipped `11 mm` by overhanging well; lid catch `-29.4 mm` behind top rim & facing rear | **FLAG** — covers only `58%` (`520/900 mm`) of lid; wells overhang base `+60 mm` all sides; plinth cap clips `S3/I` & `S3/E` by `20 mm` | **FLAG (Critical)** |
| **Blue Basin `#160`** | `art-goo.mjs` `L617–662` | `N55` (`blue-basin-backplate.png`, `256×256`) | **FLAG** — `coverM` optics clean (`10%` `FrontSide`), **but** stepped walls penetrate `3 mm` into glass & token pokes `4 mm` *through* glass; `10 mm` side gaps | N/A (windowed display box) | **FLAG** — `N55` `0.0 mm` coplanar Z-fighting with ramp/goal bases; `2.57×` horizontal stretch; ramp corners poke `64 mm` outside stadium; easel feet `80 mm` detached | **FLAG (Critical)** |
| **Gunkworks `#171`** | `art-goo.mjs` `L705–757` | `N56` (`gunkworks-porthole.png`, `256×256`) | **FLAG** — `dome` scale `(0.208,0.208,0.14)` before `qx(PI/2)` squashes height to `r=140 mm`, leaving **`62 mm` uncovered top/bottom gaps** & `208 mm` bulge | N/A (porthole bezel + 8 bolts; carry handle `200 mm` off-center south) | **FLAG** — `N56` art itself is crisp `1:1`, **but** porthole covers `99/100 mm` of `EXPERIMENTAL KIT 01` strip; `gunkword` clips `5 mm` behind studs | **FLAG (Critical)** |
| **Nightsilk / Black Lagoon `#158–159`** | `art-goo.mjs` `L542–610`, `L479–483` | `N21` (`black-lagoon-goo.png`, `256×170` + `r1.jpg`) | **FLAG** — `domeM` (`opacity 0.16`, `DoubleSide`) on `cube` walls yields `29.4%` single-wall / `50.2%` through-case haze; tendril pokes `13.8 mm` through front glass | **PASS** — dual front clasps (`4.6 mm` proud of glass, `12.1 mm` collar overlap, top `14%` of glass) & rear hinges aligned cleanly | **FLAG** — cart eye (`1.03 m`) occludes **`53.1%–96.6%`** of `N21` wall plaque behind case; night uplights rotated `90°`; 3-way name clash (`BLACK LAGOON` / `NIGHTSILK TIN` / `NIGHT SILK`) | **FLAG (Moderate)** |
| **Mondomold `#62`** | `art-curio.mjs` `L754–791` | Procedural `mondoWord` (no N-insert) | N/A (open plinth display) | N/A (open tub + island) | **FLAG** — flat `mondoband` floats **`219 mm`** off curved tub edges; dome floats `16 mm` above rim; header overhangs backdrop `72 mm`; tub/brick ring clip `52 mm` | **FLAG (Moderate)** |

---

## Cross-Cutting Glazing Finding (Affects Asphalt Jelly & Nightsilk)

In `art-goo.mjs`, closed `BoxGeometry` (`cube`) glass panes use `side: T.DoubleSide` with `depthWrite: false`:
- **`lid` (`L447`):** `opacity: 0.26` × 2 rendered faces (front + back) = **`45.2%` effective milky cyan wash** (`1 - 0.74²`) plus `envMapIntensity: 1.2` specular reflection on both faces.
- **`domeM` (`L531`):** `opacity: 0.16` × 2 faces/wall = **`29.4%` single-wall haze**, and **`50.2%` through-case haze** (`1 - 0.84⁴`) when viewing through Nightsilk's front + rear glass walls, plus `envMapIntensity: 1.3`.
- **`coverM` (`L532`, Blue Basin):** default `FrontSide`, `opacity: 0.10`, `envMapIntensity: 0.25` — true **`10.0%`** subtle glass sheen and the cleanest glazing benchmark in the module.

---

## SKU-by-SKU Millimeter Audit & Polish Recommendations

### 1. Asphalt Jelly `#155` + `N54` (`art-goo.mjs` `L410–468`) — **FLAG (Critical)**

**Placement & Envelope:** Pocket between `S3/I` (`z 26.50–29.50`, front `x = -29.15`, `h = 1.60`) and `S3/E` (`z 30.50–32.50`, front `x = -29.00`, `h = 1.80`). Case centered at `(-28.70, 0.615, 30.00)`, facing West (`-x`); 5 floor gel pads in aisle (`x = -29.55..-29.85, y = 0.028`).

**Exact Measured Defects:**
1. **Detached lid top rim (`+31.9 mm`) & misaligned lid clasp catch (`-29.4 mm`):**
   - `lid_pane` (`L448`) is centered at `(cx + 0.196, 0.800)` tilted `rz = -0.2 rad` (`-11.46°` back toward East), so its physical top edge lies at `(cx + 0.2318, 0.9764)`.
   - `lid_top_rim` (`L449`) is placed at `(cx + 0.202, 0.990)` — in lid-normal coordinates (`n = (-0.980, +0.199, 0)`), the rim sits at `n = [+11.9 .. +51.9] mm` while `lid_pane` sits at `n = [-9.0 .. +9.0] mm`: **a `2.9 mm` air gap / `+31.9 mm` center offset forward of the pane**.
   - `lid_clasp_catch` (`L451`, `cx + 0.232, y = 0.990`) sits at `n = [-12.5 .. +17.5] mm` (`+2.5 mm` center) — **`29.4 mm` behind the top rim center** and protruding `12.5 mm` out the *rear* of the lid instead of latching forward (`+n`) to meet the front clasp when closed.
   - **Missing vertical side rims** (`z = cz ± 0.46`); `lid_hinge_rim` (`L450`, `cx + 0.17, y = 0.62, rz = 0`) is unrotated and sits **`40–70 mm` below the case top rim (`y = 0.675`)**, while `lid_pane` bottom (`y = 0.622`) plunges **`53.2 mm` into the solid case base**.
2. **Five splat wells overhang the case by `+60 mm` on all 4 sides & clip the yellow front clasp:**
   - `shapes.stone` (`model.mjs:15`) is `IcosahedronGeometry(1, 0)` (**radius `1`**, not diameter `1`). Scaling `(.24, .022, .15)` (`L435`) produces **`480 × 300 mm` blobs** on a `360 × 900 mm` case (`x = cx ± 180 mm, z = cz ± 450 mm`), overhanging **`+60 mm` West, East, North, and South** and overlapping adjacent wells (`180 mm` pitch) by `120 mm`.
   - The center well (`z = 30.0`, `x = -28.940..-28.460`, `y = 0.654..0.698`) **clips the top `11 mm` of the yellow front clasp** (`y = 0.575..0.665`, `x = -28.9025..-28.8575`) and overhangs `37.5 mm` in front of the clasp face.
3. **Clear lid washout & specular glare at shelf-edge eye angles:**
   - `lid` (`L447`) uses `opacity: 0.26, DoubleSide` on `cube` → **`45.2%` effective milky cyan opacity** `16.6 mm` in front of `N54`.
   - From standing eye (`1.65 m`, `d = 0.8–2.5 m`, pitch `-40.5°` to `-17.5°`) and cart eye (`1.03 m`, pitch `-13.0°` to `-4.9°`), the reflection vector off `n_lid = (-0.980, +0.199, 0)` points at `el = -17.6°` to `+18.0°` directly into the bright `#e9dcc0` horizon band and `#ffffff` vertical softbox strip of `sky()`.
4. **`N54` insert framing & pocket clipping:**
   - `N54` (`PlaneGeometry(0.52, 0.34)`, aspect `1.53:1` vs PNG `256×170 = 1.51:1`) covers only **`58%` of the `900 mm` backer width**, leaving `190 mm` bare charcoal strips on both sides.
   - `plinth_cap` (`z = 29.48..30.52`, `1040 mm`) **clips `20 mm` into `S3/I` (`z ≤ 29.50`) and `20 mm` into `S3/E` (`z ≥ 30.50`)**.
   - Recessed `180 mm` behind `S3/I` front (`x = -29.15`), oblique south sightlines lose the south edge of `N54` past **`19.9°`** (`25.0°` from north past `S3/E`).
   - `#156` east-wall logo overlay (`art-logos.mjs:73`, `+12 mm` proud at `(-28.17, 2.70, 30.0)`) is clean with zero Z-fighting.

**Concrete Shelf-Edge Polish Recommendations:**
- **Lid & rims (`L447–451`):** Switch `lid` to `FrontSide`, `opacity: 0.11`, `envMapIntensity: 0.45`, `roughness: 0.08`. Hinge lid cleanly at case rear-top `(cx + 0.175, 0.675, cz)`: center pane at `(cx + 0.175 + 0.18*sin(0.2), 0.675 + 0.18*cos(0.2), cz) = (cx + 0.211, 0.851, cz)`. Place `lid_top_rim` along the tilted top edge at `(cx + 0.247, 1.028, cz)` (`0.032 × 0.026 × 0.94`), add two matching vertical side rims (`z = cz ± 0.46`, `0.024 × 0.36 × 0.024`), place `lid_hinge_rim` flush at `(cx + 0.175, 0.675, cz)`, and mount `lid_clasp_catch` **on the front (`+n` / West) face of `lid_top_rim`** at `(cx + 0.233, 1.031, cz)` so it aligns with the front yellow clasp when shut.
- **Splat wells (`L435`):** Halve `stone` radii to `(.115, .014, .062)` main lobe and `(.07, .014, .042)` side lobes at `y = 0.678` (keeping `x` inside `cx ± 140 mm` = `40 mm` inset from front/rear case walls, `0 mm` overlap with yellow clasp, and clean `36 mm` dividers between the 5 wells).
- **`N54` insert (`L442–444`):** Place `backer` `14 mm` behind the realigned pane (`cx + 0.225, 0.851, cz`), `N54` `6 mm` behind pane (`cx + 0.218, 0.851, cz`), and either widen the insert framing with a crisp printed asphalt-and-lane mat or rescale `N54` to `0.82 × 0.34 m` (regenerating `N54` at `2.4:1` wide aspect so the 5 splat-course lanes span the full `900 mm` lid width cleanly).
- **Plinth clearance (`L429–430`):** Trim `plinth` length to `0.94 m` and `plinth_cap` to `0.98 m` (`z = 29.51..30.49`) for `10 mm` clearance from `S3/I` and `S3/E`, and shift `cx` west `80 mm` to `-28.78` (`plinth_cap` front `-29.05`, still `100 mm` inside `S3/I` front line) to widen oblique sightlines to `28°`+.

---

### 2. Blue Basin `#160` + `N55` (`art-goo.mjs` `L617–662`) — **FLAG (Critical)**

**Placement & Envelope:** Agate Lagoon (`S7`) east side, `frame(-27.05, 0, 48.8, PI)`, facing West toward `S7/I` (`1.20 m` aisle from plinth front `-27.55` to `S7/I` `-28.75`; `1.98 m` from box front `-26.77`). Window center `h = 1.26 m` → standing eye pitch `-26.0°` to `-8.9°`, cart eye pitch `+16.0°` to `+5.3°` (`0.8–2.5 m`) — ideal ergonomic height for both eyes.

**Exact Measured Defects (all depths `dv` relative to `FV = BV + 0.012 = -0.318`):**
1. **3D maze walls & orange token penetrate *through* the clear cover:**
   - `clear_cover` (`L660`, `1.20 × 0.58 × 0.006 m`) occupies `dv = [+67.0 .. +73.0] mm`.
   - All 5 `stepped_walls` (`L646–650`, `d = 60 mm`) occupy `dv = [+10.0 .. +70.0] mm` → **penetrate `3.0 mm` into `clear_cover`**.
   - `token_orange_core` (`L657`, `d = 30 mm` at `FV + 0.062`) occupies `dv = [+47.0 .. +77.0] mm` → **protrudes `4.0 mm` OUT IN FRONT OF the clear cover**!
   - Meanwhile, the navy box surround (`L626–628`, `d = 100 mm` at `BV`) ends at `dv = +38.0 mm`, leaving the stepped walls, token, and `clear_cover` floating **`29–39 mm` proud of the box front face** with zero bezel return, and `clear_cover` (`1.20 m`) leaves `10 mm` left/right gaps inside the `1.22 m` window opening.
2. **Exact `0.0 mm` coplanar Z-fighting between `N55` backplate and ramp/goal bases:**
   - `N55_backplate` (`L643`) sits at `dv = +26.0 mm` spanning `u = [-508 .. +508] mm`.
   - `left_ramp_base` (`L653`, `u = [-560 .. -360] mm`) and `right_goal_base` (`L654`, `u = [+360 .. +560] mm`) occupy `dv = [+6.0 .. +26.0] mm` → **exact `0.0 mm` coplanar overlap** across both stadium end caps (`148 mm` wide on each side).
3. **Stadium geometry & framing clips:**
   - Rectangular `left_ramp_base` & `right_goal_base` corners at `(u = ±560, dh = ±190 mm)` sit at `r = 314.0 mm` from the stadium cap centers (`u = ±310 mm`), poking **`64.0 mm` outside the `r = 250 mm` cream stadium frame** (visible in `goo2/after-basin-close.jpg`).
   - Orange corner tiles (`L656`, `u = -570 mm`, `70 mm` square rotated `45°` → `u = [-619.5 .. -520.5] mm`) **clip `9.5 mm` into the navy left frame** (`u ≤ -610 mm`).
   - Leftmost stepped wall (`L646`, `u = -400 mm`, width `34 mm` → `u = [-417 .. -383] mm`) overlaps `left_ramp_base` (`u ≤ -360 mm`) and clips ramp ridge `k = 3` (`u = -390 mm`).
   - **Easel feet (`L661`) are completely detached:** `f.box(s*.7, .62, .05, .06, .1, .5)` spans `v = [-0.20 .. +0.30]`, whereas the box front is at `v = -0.28` — an **`80 mm` air gap** separating feet from box!
4. **`N55` aspect stretch & figure–ground contrast:**
   - `blue-basin-backplate.png` is `256×256` (`1:1`), stretched **`2.57×` horizontally** onto `1.016 × 0.396 m`. Its prominent cream-beige topographic sandbars at top/bottom/sides sit directly behind the 3D cream stepped walls, reducing maze silhouette contrast compared to the deep uniform turquoise caustic water floor in `#160`.

**Concrete Shelf-Edge Polish Recommendations:**
- **Re-stack depth cleanly inside the navy box cavity** (thicken box surround `d = 0.13 m` so front face sits at `BV + 0.065 = FV + 0.053`, or push `FV` back to `BV - 0.018` so every 3D puzzle part stays *behind* `clear_cover`):
  - `cream_stadium`: `dv = 0..+18 mm`
  - `water_floor`: `dv = +10..+20 mm`
  - `N55_backplate`: `dv = +22 mm` (cropped/re-authored to `2.56:1` pure turquoise caustic water without cream perimeter blobs, or UV-cropped to the central caustic band `v ∈ [0.22, 0.78]` with `u` tiled/clamped)
  - `left_ramp_base` & `right_goal_base`: replace boxes with semicircular `ShapeGeometry`/half-discs (`r = 196 mm`, `u ≤ -310` / `u ≥ +310`) seated at `dv = +24..+32 mm` (`+2 mm` proud of `N55`, **zero Z-fighting, zero stadium overhang**); shift leftmost stepped wall from `u = -0.40` to `u = -0.34` (`26 mm` clear of ramp).
  - `stepped_walls`: `d = 28 mm` at `dv = +22..+50 mm` (clean `10 mm` clearance behind glass).
  - `token_white_rim` (`d = 12 mm`, `dv = +36..+48 mm`) & `token_orange_core` (`d = 14 mm`, `dv = +40..+54 mm`, `6 mm` clear behind glass).
  - `clear_cover`: size `1.224 × 0.584 × 0.006 m` recessed flush into the navy surround front at `dv = +60..+66 mm` (`coverM` kept as `FrontSide, opacity: 0.10, envMapIntensity: 0.25`).
- **Fix orange tiles & easel feet:** Move orange tiles inward to `u = -0.54` (`50 mm` square rotated `45°` → `u = [-575..-505 mm]`, `35 mm` clear of navy frame); shift easel feet back to `v = -0.25` (`v = [-0.50..0.00]`) so they cradle the box (`v = [-0.38..-0.28]`).

---

### 3. Gunkworks `#171` + `N56` (`art-goo.mjs` `L705–757`) — **FLAG (Critical)**

**Placement & Envelope:** Goo Sluice west outfall room, `frame(-35.75, 0, 38.1, PI)`, facing West toward Mondomold across a clean `1.254 m` aisle (`x = -37.724` to `-36.470`). Crate front at `v = +0.300 m` (`x = -36.05`), porthole center `h = 1.14 m` → standing eye pitch `-32.5°` to `-17.2°`, cart eye pitch `+7.8°` to `+3.8°` (`d = 0.8–1.65 m` from crate front).

**Exact Measured Defects:**
1. **Bubble glass dome scale-axis bug leaves `62 mm` uncovered gaps top & bottom:**
   - `dome` (`L215`) is `SphereGeometry(1, 16, 8, 0, 2π, 0, π/2)` whose apex is **local `+Y`** and base circle is **local `XZ`**.
   - `L725` calls `f.mesh(dome, domeM, CU, 1.14, CV + .316, .208, .208, .14, qx(PI/2))`. Because Three.js applies `scale` *before* `qx(+π/2)` (`(x, y, z) → (x, -z, +y)`):
     - Horizontal `u`-radius = `208 mm` (correct)
     - **Vertical `h`-radius = `140 mm`** (`h = 1.000..1.280 m`) vs `N56` circular portrait `r = 202 mm` (`h = 0.938..1.342 m`) & bezel inner opening `r = 203 mm` → **`62 mm` uncovered gaps at BOTH top and bottom**, slicing visually across the creature's cyan crown and chin!
     - **Outward `v`-bulge = `208 mm`** (`v = +316..+524 mm`) instead of the intended `140 mm`!
2. **Porthole completely obscures the `EXPERIMENTAL KIT 01` strip:**
   - `gunkstrip` (`L721`) sits at `h = 0.910..1.010 m` (`v = +304 mm`).
   - Porthole backing disc (`r = 225 mm`, `h = 0.915..1.365 m`, front `v = +310 mm`), `N56` (`h = 0.938..1.342 m`, `v = +315 mm`), and metallic bezel torus (`R = 216 mm, tube = 13 mm`, outer `h = 0.911..1.369 m`, `v = +304..+330 mm`) **overlap `99 mm` of the `100 mm`-tall strip across its middle `458 mm`** — burying the `EXPERIMENTAL KIT` lettering!
3. **Wordmark stud clip & off-center carry handle:**
   - `gunkword` (`L720`, `w = 940 mm`, `u = CU ± 470 mm`) clips `5 mm` behind both top corner studs (`L718`, inner edges `u = CU ± 465 mm`), and the two lime slime drips (`L732`, `u = CU - 470 / CU + 460 mm`) overlap the outer `G` and `S` strokes.
   - Carry handle (`L731`) runs `u = [CU - 0.45 .. CU + 0.05]` — centered at `CU - 0.20`, **`200 mm` off-center south** of crate center `CU = -0.45`.
4. **Positive check (`N56` art & benchtop 3D creature):**
   - `gunkworks-porthole.png` (`256×256`, `1:1`) maps onto `CircleGeometry(0.202, 48)` with zero distortion, clean dark vignette ring that blends into the `#150a22` backing disc, and high-contrast olive/pink/teal palette matching the benchtop `1.3×` 3D creature (`u = +0.50, h = 0.80..1.42 m`).

**Concrete Shelf-Edge Polish Recommendations:**
- **Fix dome scale axis (`L725`):** Swap `sy` and `sz` → `f.mesh(dome, domeM, CU, 1.14, CV + .316, .208, .12, .208, qx(PI/2))` (full `208 mm` circular seating inside the `r = 216 mm` bezel, controlled `120 mm` bubble depth; also tone `domeM` `envMapIntensity` from `1.3` to `0.55` and `opacity` to `0.12` to keep the `N56` portrait glare-free under overhead lights).
- **Eliminate `gunkstrip` occlusion:** Raise porthole center from `h = 1.14` to `h = 1.19` and shrink porthole radius slightly (`N56 r = 0.172`, `dome r = 0.178`, `bezel R = 0.184`, `backing r = 0.192` → bottom `h = 0.996 m`, top `h = 1.384 m`); lower `gunkstrip` center from `h = 0.96` to `h = 0.945` (`hh = 0.085` → `h = 0.902..0.988 m`, **`8 mm` clean gap below bezel**); raise `gunkword` to `h = 1.525, w = 0.86, hh = 0.23` (`h = 1.410..1.640 m`, **`26 mm` clear of bezel top** and **`35 mm` clear of both top corner studs**).
- **Center carry handle (`L731`):** Change `u` knots to `[CU - .25, CU - .18, CU, CU + .18, CU + .25]` (`0 mm` offset from crate center `CU`).

---

### 4. Nightsilk / Black Lagoon `#158–159` + `N21` (`art-goo.mjs` `L542–610`, `L479–483`) — **FLAG (Moderate)**

**Placement & Envelope:** Goo Sluice entrance pocket, `frame(-28.7, 0, 19.78, PI, 1.15)`, facing West. Clearances pass cleanly (`1.24 m` to Nightsilk trough curb at `x = -30.40`, `225.5 mm` south of `S3/W` at `z = 20.50`, `246 mm` north of entrance screen at `z = 19.04`).

**Exact Measured Findings:**
1. **Clasp & hinge alignment — PASS:**
   - Dual front metallic clasps (`L563–564`, `u = ±0.17, v = 0.286`, `y = 1.225..1.351 m`) sit `4.6 mm` proud of the front glass outer face (`v = 0.268`), overlap the top gunmetal collar by `12.1 mm`, and extend only `60.4 mm` (`14%`) down from the top collar — leaving `86%` of the glass height, the aware eye swirl (`y = 1.118 m`), and constellation filaments completely unobstructed! Rear hinges (`L565`, `v = -0.282`) seat flush on the rear collar.
2. **Glass walls `DoubleSide` haze (`29.4%`–`50.2%`) + reaching tendril clips `13.8 mm` through front glass:**
   - Four walls + top lid (`L595–597`) apply `domeM` (`opacity: 0.16, DoubleSide, envMapIntensity: 1.3`) to `cube` (`BoxGeometry`), rendering 2 faces/wall (`29.4%` opacity) and 4 faces through front+back (`50.2%` haze) — muting the glossy black goo contrast and cyan constellation filaments (`v = 0.235..0.238`, `8 mm` inside glass).
   - Reaching tendril tip sphere (`L584`, `f.at(.19, 1.055, .252)`, `r = 0.028 * 1.15`) reaches `v = 0.280` (`322.0 mm`) vs front glass outer face `v = 0.268` (`308.2 mm`) → **protrudes `13.8 mm` outside the sealed glass case**!
3. **Severe cart-eye (`1.03 m`) occlusion of the framed `N21` wall plaque:**
   - `N21` plaque (`L601–603`, `0.72 × 0.48 m`, aspect `1.50:1` matching `256×170 = 1.51:1`) hangs on the east wall (`x = -28.225`) at `y = 1.180..1.660 m`, `800 mm` directly behind the `1.337 m`-tall specimen case front collar (`x = -29.025`).
   - Sightline occlusion by the 3D case top collar:
     - **Standing eye (`1.65 m`):** `0%` at `0.8 m` (`y_hit = 1.024`), `0%` at `1.5 m` (`y_hit = 1.170`), **`11.8%` (`56.7 mm`)** at `2.5 m` (`y_hit = 1.237`).
     - **Cart eye (`1.03 m`):** **`96.6%` (`463.7 mm`)** at `0.8 m`, **`66.8%` (`320.5 mm`)** at `1.5 m`, **`53.1%` (`255.1 mm`)** at `2.5 m`!
   - The `#158` circular slip-cover disc above it (`y = 1.720..2.840 m`, `60 mm` gap above `N21`, `160 mm` clear of `S3/W`) stays unobstructed from both eye heights.
4. **Night uplights rotated `90°` + 3-way branding mismatch:**
   - Day uplights (`L592`) sit at `dx = ±172.5 mm, dz = ±230.0 mm` (`y = 0.906 m`); `night0` uplights (`L482`) sit at `dx = ±220.0 mm, dz = ±180.0 mm` (`y = 0.905 m`) — X/Z axes swapped (`47.5 / 50.0 mm` off-register).
   - Naming conflict visible in one glance: `N21` plaque shows **`BLACK LAGOON`**, plinth nameplate (`L548`) reads **`NIGHTSILK TIN`** (stale "TIN" copy for a square glass specimen case), and wall slip-cover (`L77`) reads **`NIGHT / SILK`**.

**Concrete Shelf-Edge Polish Recommendations:**
- **Glass optics (`L531, L595–597`):** Add a dedicated `caseGlassM` (`FrontSide`, `opacity: 0.10`, `roughness: 0.05`, `envMapIntensity: 0.55`, `depthWrite: false`) for the 5 `cube` panes (cuts single-wall haze `29.4% → 10.0%` and through-case haze `50.2% → 19.0%`).
- **Pull tendril inside glass (`L583–584`):** Retract tendril endpoint from `v = 0.252` to `v = 0.224` (`v_front = 0.252 < 0.256` inner glass face → `4.6 mm` clean interior clearance, pressed right up to the inner pane).
- **Eliminate cart-eye `N21` occlusion (`L600–608`):** Raise `N21` plaque center from `y = 1.42` to `y = 1.72` (`y = 1.48..1.96 m` → `0%` occlusion at standing `0.8–2.5 m` and `0%` at cart `1.5–2.5 m`, `<34%` even at extreme `0.8 m` cart closeup), and raise `#158` slip-cover disc center from `y = 2.28` to `y = 2.58` (`r = 0.54`, `80 mm` gap above `N21`).
- **Fix night uplights (`L482`) & naming (`L548`):** Change `[-.22, -.18]` offsets to `[-.1725, -.23]` to match day uplights exactly; update `L548` plinth sign from `'NIGHTSILK TIN'` to `'NIGHTSILK CASE'` (and align `N21` plaque/slip-cover branding to Steven's final name decision: `NIGHTSILK` vs `BLACK LAGOON`).

---

### 5. Mondomold `#62` (`art-curio.mjs` `L754–791`) — **FLAG (Moderate)**

**Placement & Envelope:** Goo Sluice west outfall room, `frame(-38.78, 0.02, 38.1, 0)` at `K = 0.8`, facing East across the `1.254 m` aisle from Gunkworks. Plinth cap clears west screen (`x = -39.85`) by `14 mm`. No clear lid, clasp, or N-insert (open compound display).

**Exact Measured Defects:**
1. **Flat `mondoband` wordmark floats `219 mm` in mid-air off the curved tub (`L775`):**
   - `f.plate('mondoband', ..., -0.95, 0.91, 0.78, 0.95, 0.26)` places a `760 mm`-wide flat `PlaneGeometry` at `v = +0.624 m` (`+12 mm` proud of the `r = 452 mm` cream band center at `v = +0.160`). At its left/right edges (`du = ±380 mm`), the cylinder curves back to `v = +0.405 m`, leaving both ends of the wordmark **floating `219 mm` in mid-air** (blatantly detached in `goo2/after-mondo.jpg` and at oblique shelf-edge angles).
2. **Compound dome floats `16 mm` above tub rim (`L773`):** Tub top sits at `h = 1.28` (`y = 1.044 m`), while `f.ball(-.95, 1.3, .2, ...)` sits at `y = 1.060 m` (`+16 mm` visible gap).
3. **Backdrop header overhangs by `72 mm` + rear wall `2 mm` clip (`L769–770`):** `mondoword` spans `y = 1.708..2.172 m` vs backdrop top `y = 2.100 m` (**`72 mm` unsupported overhang**); backdrop rear face (`x = -39.852`) clips `2 mm` into the west screen (`x = -39.850`).
4. **Tub collides `52 mm` into the tentacle island brick ring (`L774, L779`):** Tub cream band north edge reaches `u = (-0.95 + 0.565)*0.8 = -0.308 m`, while the island brick ring south edge reaches `u = (0.50 - 0.95)*0.8 = -0.360 m` (**`52 mm` interpenetration**).

**Concrete Shelf-Edge Polish Recommendations:**
- **Wrap `mondoband` on a curved open cylinder (`L775`):** Replace the flat `PlaneGeometry` with `new T.CylinderGeometry(0.458, 0.458, 0.21, 28, 1, true, Math.PI/2 - 0.82, 1.64)` centered on the tub axis `(-0.95*0.8, 0.91*0.8 + 0.02, 0.2*0.8)` (`+6 mm` uniform standoff all around the `r = 452 mm` cream band, `0 mm` edge float).
- **Seat dome, header, backdrop & island clearance:** Drop compound dome `h` from `1.30` to `1.275` (`4 mm` recessed inside tub rim); lower `mondoword` `h` from `2.40` to `2.22` (`top y = 2.028 m`, `72 mm` inside backdrop); shift backdrop `v` from `-1.30` to `-1.26` (`30 mm` clear of west screen); shift island `u` from `0.50` to `0.62` (or tub `u` from `-0.95` to `-1.02` + island `u = 0.58`) for **`44–80 mm` clean gap** between tub and brick ring.

---

## Priority Fix Order (Suggested Next Pass)

1. **P0 — Geometry/Clipping Fixes (high visual impact from both standing & cart eye):**
   - Gunkworks `L725` dome axis swap + `gunkstrip` vertical separation (`62 mm` glass gap + `99%` label occlusion).
   - Asphalt Jelly `L435` splat-well radii (`+60 mm` overhang / clasp clip) + `L448–451` lid rim & clasp catch realignment + `L429–430` plinth trim (`20 mm` shelf clip).
   - Blue Basin `L643–661` cavity re-stack (walls/token penetrating glass, `N55` ramp Z-fighting, `64 mm` ramp overhang, `80 mm` detached easel feet).
2. **P1 — Glazing & Cart-Eye Visibility:**
   - Replace `DoubleSide` `BoxGeometry` glass on Asphalt Jelly (`lid`) and Nightsilk (`caseGlassM`) with `FrontSide` (`opacity: 0.10–0.11`, `envMapIntensity: 0.45–0.55`).
   - Retract Nightsilk tendril (`13.8 mm` glass clip), raise `N21` wall plaque to `y = 1.72` (eliminates `53–97%` cart-eye occlusion), and fix `night0` uplight X/Z swap.
   - Mondomold curved `mondoband` cylinder wrap (`219 mm` edge float) + `52 mm` tub/island separation.
3. **P2 — Artwork Aspect & Copy Parity:**
   - Re-crop/re-author `N54` (`2.4:1` wide) & `N55` (`2.56:1` pure turquoise caustic without cream border blobs); reconcile Nightsilk vs Black Lagoon signage (`NIGHTSILK CASE`).
