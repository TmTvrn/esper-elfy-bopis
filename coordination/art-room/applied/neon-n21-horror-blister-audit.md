# Neon Wave 3 — N21: 3D Horror Blister Card, Cavity & Sculpt Clearance Audit

- **Seat:** W3 Seat 4 (Neon Wave 3)
- **Branch:** `neon/art-blockout-w3`
- **Scope:** Read-only geometric & packaging clearance audit of the six **Split Grins** horror characters across their 3D blister cards, thermoformed PET cavities, window cartons, Cabinet 13 shelf hardware, and Grin Theatre plinth display.
- **Audited Code & Spec Sources:**
  - `art-source/shelf-atlas/display-lab/tools/grins-fit-print.mjs` (die proof & `floor/grins-dies.js` generator)
  - `art-source/shelf-atlas/display-lab/floor/{grins-dies.js,grins-fit.js,grins-pet.js,grins-press.js,grins-fitted.js,grins-carton.js,grins-feature.js,cabinet-wall.js,cabinet-casts.js}`
  - `art-source/shelf-atlas/display-lab/floor/vendor-sculpt-{5,8,9,10}-finish.js` & `cast-pose.js` (runtime vertex pose/scale transforms applied before `packGrins()`)
  - `art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/pack-fit/{placements.json,README.md}`
  - `art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits/split-grins/v4/{fit.md,fit.json,*/blister-dieline.json,*/carton-dieline.json}` & `derivatives/flats/split-grins/{clearance-summary.json,split-grins-measure.json}`
  - `art-source/shelf-atlas/pack-study/{README.md,study-02.md}` (confirmed 50 non-horror 2D shelf-front studies; zero Split Grins horror blister cards live in `pack-study/`)
  - `docs/plans/park/spring-arcade/{art-cast.mjs,park-cast.mjs}` (Grin Theatre plinth placement)
- **Audited Binary GLBs (all hydrated, measured directly via glTF 2.0 binary vertex buffers):**
  - Baseline pack: `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`KHR_mesh_quantization` `int16` normalized)
  - Approved Neon sculpts:
    - `studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb` (`mab_milktooth`)
    - `studies/neon/round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb` (`seam_stalker`)
    - `studies/neon/vendor-art/sculpts/apron_ghoul/apron_ghoul.glb` (`apron_ghoul`)
    - `studies/neon/vendor-art/sculpts/frill_gulper/frill_gulper.glb` (`frill_gulper`)
    - `studies/neon/vendor-art/sculpts/maw_maiden/maw_maiden.glb` (`maw_maiden`)
    - `studies/neon/vendor-art/sculpts/ribcage_brute/ribcage_brute.glb` (`ribcage_brute`)

---

## Executive Summary & Root Cause

**Root Cause Finding:** All six published `v4` blister dielines (`v4/*/blister-dieline.json`, baked into `floor/grins-dies.js` by `tools/grins-fit-print.mjs`) were drafted **exclusively against the legacy `scenery/loop.glb` meshes** (`split-grins-measure.json` L31 explicitly records: *"originals only: the Neon edition files are absent from this checkout, so measure.mjs skipped them"*).

When the **approved Neon GLBs** (with their runtime `finishCast()` transforms from `vendor-sculpt-{5,8,9,10}-finish.js`) are evaluated against the published `v4` thermoformed blister cavities (including `grins-pet.js`'s 4 mm inward front roll bevel over `z ∈ [-6, 0] mm`), **5 of 6 horror sculpts directly clip (`< 0 mm`) the `v4` blister cavity walls**, and **1 of 6 (Hushlurk) also clips both the front PET dome and the backing card (`-0.28 mm` each)**:

| Character (`model`) | Shelf Role | Published `v4` Blister Cavity (`W × H × D` mm) | Neon Finished Bounds (`X × Y × Z` mm) | Min XY Wall Clear vs `v4` | Min Z Dome / Card Clear vs `v4` | Violations (`< 0 mm` / `< 3 mm`) | Runtime `grins-fit.js` Behavior |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- | :--- |
| **Mab Milktooth** (`mab_milktooth`) | Upper Blister | `442.95 × 540.00 × 176.34` | `416.26 × 510.00 × 153.87` | **`+9.06 mm`** | **`+11.24 mm`** | **0 PASS** | Keeps `v4` die (`matched = false`) |
| **Hushlurk** (`seam_stalker`) | Upper Blister | `459.62 × 505.00 × 297.68` | `422.59 × 475.00 × 298.23` | **`-14.52 mm` CLIP** | **`-0.28 mm` CLIP** | **3 CLIPS** (hood crown, cheek rim, mantle tatter) | Auto-refits (`matched = true`, `D → 318.23 mm`) |
| **Tallowgob** (`apron_ghoul`) | Upper Blister | `401.35 × 505.00 × 279.65` | `355.50 × 475.00 × 270.86` | **`-32.08 mm` CLIP** | **`+4.39 mm`** *(in 6 mm bevel zone)* | **10 CLIPS** (skull, 4 waving fingers, 4 upper teeth, kicked foot) + Z-bevel proximity | Auto-refits (`matched = true`, `D → 290.86 mm`); raw GLB clips Z by `-37.36 mm` |
| **Mirebelly** (`frill_gulper`) | Lower Carton *(+ `v4` blister die)* | `377.21 × 407.55 × 440.16` | `395.23 × 431.79 × 396.19` | **`-45.12 mm` CLIP** | **`+21.99 mm`** | **11 CLIPS + 1 `< 3 mm`** vs `v4` blister (dorsal frill, flank, 5 feet/legs, 2 toes + `toe_0_0` at `+1.16 mm`) | Live shelf uses `grins-carton.js` (`+14.51 mm` Z); **Loop fallback sits `+2.45 mm < 3 mm` from carton front!** |
| **Madame Devoura** (`maw_maiden`) | Lower Carton *(+ `v4` blister die)* | `413.50 × 437.00 × 410.47` | `352.26 × 407.00 × 326.14` | **`-9.04 mm` CLIP** | **`+42.16 mm`** | **1 CLIP + 1 `< 3 mm`** vs `v4` blister (`comb_r` `-9.04 mm`, `hair_bun_top` `+2.15 mm`); **0 vs `v4` carton** | Live shelf uses `v4` carton (`425 mm` deep, `430 × 470` window — all clear) |
| **Gorehusk** (`ribcage_brute`) | Lower Carton *(+ `v4` blister die)* | `481.10 × 289.55 × 471.21` | `436.25 × 274.20 × 337.20` | **`-33.49 mm` CLIP** | **`+67.00 mm`** | **4 CLIPS + 1 `< 3 mm`** vs `v4` blister (both pauldrons, left arm, neck stump + `fist_l` at `+1.04 mm`) | Live shelf uses `grins-carton.js` (`+37.95 mm` Z); **Loop fallback CLIPS carton front by `-20.87 mm` & surround by `-6.87 mm`!** |

> **Key Distinction (Runtime vs. Static Print/Mold Dies):** In live WebGL (`floor/grins-fit.js` L69–72), `matched = (front - back > D - 12) || (gap(supplied, silhouette) < 6)` detects the `v4` mismatch for **Hushlurk** and **Tallowgob** and dynamically synthesizes a custom procedural PET cavity (`cavity(silhouette, base)` with `+10 mm` XY / `+10 mm` Z clearances). However, the checked-in vendor SVGs (`v4/*/blister-dieline.svg`), JSON specs (`v4/*/blister-dieline.json`), `placements.json`, and `floor/grins-dies.js` remain frozen to the legacy `loop.glb` silhouettes. Any physical thermoform tooling, offline print proof, or static viewer reading `v4` dies will hit every clip catalogued below.

---

## 1. Exact 3D Blister Card, PET Cavity & Carton Geometry Specification

All coordinates follow the Cabinet 13 game-millimetre package frame (`floor/grins-fit.js`, `grins-pet.js`, `grins-press.js`): origin at **bottom-center of the front bubble/carton datum**, `+X` right, `+Y` up, `+Z` forward toward the shopper (backing card sits at `z = -D`).

### 1.1 Card Footprint, Hang Slot, Logo & Hardware (`grins-dies.js`, `grins-press.js`, `placements.json`)
- **Upper Blister Backing Card (Mab, Hushlurk, Tallowgob):**
  - Outer footprint: **`658.67 × 735.00 mm`**, corner radius `19.56 mm`, board thickness `1.5 mm` (`z = -D` to `-D - 1.5`), outer border foil trim `5.0 mm` wide.
  - Euro hang slot: **`40.00 × 14.30 mm`** centered at top (`x_tl = 309.33 mm`, `y_tl = 15.20 mm` → package `X ∈ [-20.00, +20.00]`, `Y ∈ [705.50, 719.80]`).
  - Split Grins enamel mark (`v4`):
    - **Mab & Hushlurk:** `165.33 × 46.50 mm` horizontal at top-left `(11, 11)` (`X ∈ [-318.34, -153.01]`, `Y ∈ [677.50, 724.00]`).
    - **Tallowgob:** `46.50 × 165.33 mm` vertical (`-90°`, reading bottom-to-top) at top-right `(601.17, 11)` (`X ∈ [+271.84, +318.34]`, `Y ∈ [558.67, 724.00]`).
  - Front nameplate (`front-plate.png`): **`515.00 × 105.00 mm`** centered at `(0, 57, +59)` (Mab) or `(0, 57, +63)` (Hushlurk/Tallowgob), mounted on a `655 × 110 mm` fascia apron (`grins-press.js` L126).
  - Backing-card decorative zipper tapes (`grins-press.js` L67–76): left & right vertical strips at **`X = ±299 mm`** (extent `X ∈ [±286, ±312]`, `Y ∈ [150, 554]`).
- **Lower Pack Footprint (Mirebelly, Madame Devoura, Gorehusk):**
  - Card / carton front footprint: **`658.67 × 667.00 mm`**.
  - Madame Devoura `v4` window carton: `658.67 × 667.00 × 425.00 mm` (`base = 158 mm`), rounded window aperture **`430.00 × 470.00 mm`** (`r = 12 mm`, top cut `74 mm` down → `Y ∈ [123.00, 593.00]`), centered mark `192.00 × 54.00 mm` at `y_tl = 10 mm`.
  - Mirebelly & Gorehusk live cabinet cartons (`grins-carton.js` `dress()`): `658.00 mm` surround, opening width **`446 mm`** (Mirebelly) / **`514 mm`** (Gorehusk), `Y ∈ [95, 573]`, front surround face at `z = +14 mm`, inner side liner walls at `X = ±299 mm`, back liner wall at `z = -470 mm` (`-472 mm` slab), fixed figure Z origin at **`z = -193.0 mm`** (not recentered by `packGrins()`).

### 1.2 Thermoformed Clear PET Cavity Wall Profile (`grins-pet.js` L16–40)
The blister shell is **not** a straight-walled box — its front face rolls inward by **4.0 mm** over the frontmost **6.0 mm** of cavity depth:

| Axial Station `z` (mm from front face) | Inner Cavity Cross-Section | Radial Inset / Outset vs `plan` | Functional Feature |
| ---: | :--- | ---: | :--- |
| `z = 0.00` | `cap = inset(plan, 4)` | **`-4.00 mm` inward** | Flat optically clear front dome face |
| `z = -2.00` | `inset(plan, 1)` | **`-1.00 mm` inward** | Upper roll highlight tangent |
| `z = -6.00` | `plan` | `0.00 mm` | Full inner cavity sidewall starts |
| `z = -D + 2.00` | `plan` | `0.00 mm` | Rear cavity sidewall ends |
| `z = -D + 0.65` | `inset(plan, -2)` → `inset(plan, -9)` | `+2.00 → +9.00 mm` outward | Thermoformed flange seal step |
| `z = -D + 0.55` | `inset(plan, -10)` | `+10.00 mm` outward | Outer PET flange lip (`foil` rim at `+13 mm`, `accent` rim at `+18 mm`) |
| `z = -D` | Backing card (`plan` punched hole) | `0.00 mm` | Backing card front face (`1.5 mm` thick) |

> **Implication for `< 3 mm` Audit:** Any extremity sitting inside `z ∈ (-6.0, 0.0]` loses up to **`4.0 mm`** of lateral XY clearance due to the rolled front lip. `grins-fit.js` guards against this with `front - back > D - 12` (guaranteeing at least `6.0 mm` front Z clearance so the sculpt stays strictly behind `z = -6.0 mm`).

---

## 2. Character-by-Character Bounding Box & Extremity Clearance Audit

### 2.1 Loop Original vs. Neon Raw vs. Neon Runtime-Finished Dimensions (Shelf mm)

| Character | Scale / Base / Yaw | Edition | Package `X` Span (mm) | Package `Y` Span (mm) | Package `Z` Span (mm) | `v4` Bubble `D` (mm) | `v4` Carton `D` (mm) |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **Mab Milktooth** | `510` / `123` / `+0.083 rad` (`+4.76°`) | `loop.glb` orig | `[-207.52, +211.43]` (`418.94`) | `[123.00, 633.00]` (`510.00`) | `156.34` | `176.34` | `190.0` |
| | | **Neon `r3_zerocross`** | `[-207.08, +209.19]` (`416.26`) | `[123.00, 633.00]` (`510.00`) | **`153.87`** | `176.34` | `190.0` |
| **Hushlurk** | `475` / `158` / `-0.792 rad` (`-45.38°`) | `loop.glb` orig | `[-198.66, +236.96]` (`435.62`) | `[158.00, 633.00]` (`475.00`) | `277.68` | `297.68` | `335.0` |
| | | **Neon `r3_zerocross`** | `[-180.13, +242.47]` (`422.59`) | `[158.00, 633.00]` (`475.00`) | **`298.23`** | `297.68` | `335.0` |
| **Tallowgob** | `475` / `158` / `-0.873 rad` (`-50.02°`) | `loop.glb` orig | `[-204.38, +172.97]` (`377.35`) | `[158.00, 633.00]` (`475.00`) | `259.65` | `279.65` | `290.0` |
| | | Neon raw (`apron_ghoul.glb`) | `[-157.76, +84.90]` (`242.67`) | `[158.00, 633.00]` (`475.00`) | **`354.38`** | `279.65` | `290.0` |
| | | **Neon finished (`tallowgob()`)** | `[-164.02, +191.47]` (`355.50`) | `[158.00, 633.00]` (`475.00`) | **`270.86`** | `279.65` | `290.0` |
| **Mirebelly** | `442` / `123` / `-0.756 rad` (`-43.32°`) | `loop.glb` orig | `[-144.85, +208.36]` (`353.21`) | `[123.00, 500.55]` (`377.55`) | `420.16` | `440.16` | `455.0` |
| | | Neon raw (`frill_gulper.glb`) | `[-164.81, +191.64]` (`356.45`) | `[123.00, 512.42]` (`389.42`) | **`461.04`** | `440.16` | `455.0` |
| | | **Neon finished (`mirebelly()`)** | `[-183.31, +211.92]` (`395.23`) | `[123.00, 554.79]` (`431.79`) | **`396.19`** | `440.16` | `455.0` |
| **Madame Devoura** | `407` / `158` / `0.000 rad` (`0.00°`) | `loop.glb` orig | `[-194.75, +194.75]` (`389.50`) | `[158.00, 565.00]` (`407.00`) | `390.47` | `410.47` | `425.0` |
| | | **Neon finished (`devoura()`)** | `[-176.13, +176.13]` (`352.26`) | `[158.00, 565.00]` (`407.00`) | **`326.14`** | `410.47` | `425.0` |
| **Gorehusk** | `442` / `123` / `-0.649 rad` (`-37.18°`) | `loop.glb` orig | `[-216.07, +241.03]` (`457.10`) | `[123.00, 382.55]` (`259.55`) | `451.21` | `471.21` | `485.0` |
| | | Neon raw (`ribcage_brute.glb`) | `[-241.40, +209.49]` (`450.89`) | `[123.00, 398.51]` (`275.51`) | **`433.34`** | `471.21` | `485.0` |
| | | **Neon finished (`gorehusk()`)** | `[-225.80, +210.46]` (`436.25`) | `[123.00, 397.20]` (`274.20`) | **`337.20`** | `471.21` | `485.0` |

---

### 2.2 Complete Flagged Extremity Table (Every Clip `< 0 mm` & Tight Clearance `< 3 mm`)

All distances are signed inner clearances (negative = protrudes **through** plastic wall / dome / backing card).

#### A. Hushlurk (`seam_stalker` — `hushlurk_r3_zerocross.glb`) vs. `v4` Upper Blister (`D = 297.68 mm`)
- **Status:** **FAIL against `v4` die** (auto-refit rescues live WebGL; `study`, `r2`, `r2_normals_fixed`, and `r3_zerocross` all fail `v4` XY by `-10.07 mm` to `-14.53 mm`).

| Severity | Extremity / Welded Shell | Package Coords `(X, Y, Z)` mm | Surface Violated | Measured Clearance | Cause |
| :--- | :--- | :--- | :--- | ---: | :--- |
| **CLIP** | **Tilted octagonal head crown apex** (`shell#0`, `v#266`) | `(+77.8, 633.0, -16.9)` | Upper-right PET cavity sidewall `(+0.58, +0.82)` | **`-14.52 mm`** | Neon `r3` tilted head sits wider/higher right than `loop.glb` silhouette |
| **CLIP** | **Right octagonal cheek/hood outer corner** (`shell#0`, `v#214`) | `(+107.3, 586.2, +0.28)` | **Front PET dome (`z = 0`)** | **`-0.28 mm`** | Total Z depth `298.23 mm > D = 297.68 mm` (`+0.55 mm` overshoot) |
| **CLIP** | **Rear ragged mantle/cloak tatter point** (`shell#34`, `v#2573`) | `(-91.6, 241.5, -297.96)` | **Backing card (`z = -297.68`)** | **`-0.28 mm`** | Rearmost cloak lobe pierces backing board when Z-centered |
| *(Watch)* | Front-right 4-clawed forefoot tip (`shell#27`) | `(+242.5, 160.3, -97.8)` | Lower-right PET sidewall `(+0.95, +0.32)` | `+4.03 mm` | Clears 3 mm threshold, below 10 mm nominal target |

#### B. Tallowgob (`apron_ghoul` — `apron_ghoul.glb` + `vendor-sculpt-5-finish.js` `tallowgob()`) vs. `v4` Upper Blister (`D = 279.65 mm`)
- **Status:** **FAIL against `v4` die** (both raw GLB and runtime-finished mesh clip severely; `tallowgob()` mirrors X and lifts the trailing boot into a half-step, cutting Z span from `354.38 mm` down to `270.86 mm` but swinging the head, waving gloved hand, and kicked foot outside the `v4` XY outline).

| Severity | Extremity / Named Shell (`metrics.json`) | Package Coords `(X, Y, Z)` mm | Surface Violated | Measured Clearance | Cause |
| :--- | :--- | :--- | :--- | ---: | :--- |
| **CLIP** | **Head skull crown/brow** (`head_skull`, `v#0`) | `(-95.2, 630.4, -180.3)` | Upper-left PET cavity roof `(-0.24, +0.97)` | **`-32.08 mm`** | X-mirror flips head tilt left against the narrower `v4` left slope |
| **CLIP** | **Waving gloved middle finger** (`finger_r_2`, mirrored left) | `(-147.6, 598.4, -246.0)` | Upper-left PET sidewall `(-0.43, +0.90)` | **`-22.55 mm`** | Raised waving gauntlet sits on `-X` after `tallowgob()` X-mirror |
| **CLIP** | **Waving gloved ring finger** (`finger_r_3`, mirrored left) | `(-157.5, 588.6, -261.1)` | Upper-left PET sidewall `(-0.43, +0.90)` | **`-18.01 mm`** | Same raised waving gauntlet fan |
| **CLIP** | **Upper vertical-maw teeth** (`tooth_l7`, `tooth_r7`, `tooth_r6`, `tooth_l6`) | `(-90.7..-123.6, 591.0..612.5, -135..-168)` | Upper-left PET slope `(-0.24..-0.43, +0.90..+0.97)` | **`-13.66 / -12.62 / -5.48 / -0.11 mm`** | Top four vertical-canyon teeth follow the mirrored head crown |
| **CLIP** | **Waving gloved index & pinky fingers** (`finger_r_1`, `finger_r_4`) | `(-132.6..-164.0, 569.8..591.8, -231..-275)` | Upper-left PET sidewall `(-0.43, +0.90)` | **`-10.14 / -3.86 mm`** | Outer fan of raised waving hand (`finger_r_4` also only `+4.64 mm` from backing card) |
| **CLIP** | **Kicked trailing ghoul boot** (`foot_l`, lifted by `tallowgob()`) | `(+191.5, 241.9, -97.1)` | Right PET sidewall `(+1.00, 0.00)` | **`-7.00 mm`** | `rotate(geometry, 3792..)` half-step kicks foot past `X = +184.5 mm` wall |
| *(Watch / Bevel)* | Lower reaching glove pinky (`finger_l_4`) | `(+56.0, 328.1, -4.39)` | **Front PET dome (`z = 0`) & 6 mm bevel zone** | **`+4.39 mm` Z** | Sits inside `z ∈ [-6, 0]` roll-bevel zone (`< 6 mm` `grins-fit.js` threshold) |
| **CLIP *(Raw GLB only)*** | Un-mirrored `apron_ghoul.glb` (e.g. if packed without `finishCast()`) | `Z_span = 354.38 mm` vs `D = 279.65 mm` | Front dome & backing card (`±37.36 mm`), plus XY wall (`-15.17 mm`) | **`-37.36 mm` Z / `-15.17 mm` XY** | Raw GLB even clips the `290 mm` `v4` carton by `-32.19 mm` |

#### C. Mirebelly (`frill_gulper` — `frill_gulper.glb` + `vendor-sculpt-9-finish.js` `mirebelly()`)
- **Status:** **FAIL against `v4` blister die** (`-45.12 mm`); **PASS in live `grins-carton.js` (Neon finished)** (`+14.51 mm` Z, `+11.08 mm` right window); **TIGHT `< 3 mm` in live `grins-carton.js` under `loop.glb` fallback (`+2.45 mm`)**.

| Severity | Extremity / Named Shell (`metrics.json`) | Package Coords `(X, Y, Z)` mm | Surface Violated | Measured Clearance | Cause |
| :--- | :--- | :--- | :--- | ---: | :--- |
| **CLIP** | **Tall pink dorsal frill crest** (`dorsal_frill`, `v#497`) | `(-26.0, 549.4, -254.0)` | `v4` blister roof `(-0.30, +0.96)` | **`-45.12 mm`** | `mirebelly()` Z-compression (`0.775`) + `point(0.756)` re-normalizes figure `+54.24 mm` taller (`Y_max = 554.79` vs Loop `500.55`) |
| **CLIP** | **Upper-right bog-body flank** (`body`) | `(+165.0, 399.1, -165.7)` | `v4` blister upper-right wall `(+0.85, +0.52)` | **`-35.46 mm`** | Re-normalized body expands radially after Z-squash |
| **CLIP** | **Left-side feet, legs & toes** (`foot_1`, `leg_1`, `foot_2`, `leg_2`, `toe_1_0`, `toe_2_0`, `foot_0`, `leg_0`) | `(-160.4..-183.3, 139.3..202.9, -82.8..-314.4)` | `v4` blister left sidewall `(-1.00, +0.01)` | **`-26.88` to `-4.63 mm`** (`foot_1 -26.88`, `leg_1 -23.81`, `foot_2 -22.83`, `leg_2 -18.47`, `toe_1_0 -17.77`, `toe_2_0 -15.32`, `foot_0 -9.39`, `leg_0 -4.63`) | Six wide-stance feet protrude `-38.46 mm` further left (`X_min = -183.31`) than `loop.glb` (`-144.85`) |
| **CLIP** | **Right-mid leg** (`leg_3`) | `(+187.5, 274.7, -147.5)` | `v4` blister right sidewall `(+0.94, +0.35)` | **`-5.72 mm`** | Re-normalized stance width |
| **`< 3 mm`** | **Front-left outer toe** (`toe_0_0`) | `(-155.3, 139.3, -64.7)` | `v4` blister left sidewall `(-1.00, +0.01)` | **`+1.16 mm`** | Inside `< 3 mm` plastic clearance margin |
| **`< 3 mm` *(Loop fallback)*** | **Mirebelly `loop.glb` snout/maw rim** (live `grins-carton.js` fixed `z = -193 mm`) | `Z_max = -2.45 mm` | Carton front datum plane (`z = 0`) | **`+2.45 mm`** | Un-recentered shelf placement (`-193 mm`) leaves `< 3 mm` to carton front film if Neon GLB falls back to `loop.glb` |
| **CLIP *(Raw GLB only)*** | Un-finished `frill_gulper.glb` vs `v4` blister / carton | `Z_span = 461.04 mm` | `v4` blister Z (`440.16`) & `v4` carton Z (`455.0`) | **`-10.44 mm` (blister Z) / `-3.02 mm` (carton Z)** | Raw GLB requires `mirebelly()`'s `0.775` Z-compression to clear front/back |

#### D. Madame Devoura (`maw_maiden` — `maw_maiden.glb` + `vendor-sculpt-8-finish.js` `devoura()`)
- **Status:** **PASS in live `v4` window carton** (`658.67 × 667 × 425 mm`, `430 × 470` window, `yaw = 0`, `z_center = -212.5 mm`: `+38.87 mm` L/R window, `+28.00 mm` top window, `+49.43 mm` front/back Z — even after `devoura()` projects the 18 skirt fangs `+14.92 mm` forward to `Z_local = +141.95 mm` and 6 skirt eyelids `+3.26 mm` forward to `+111.64 mm`, all remain inside `±163.07 mm` skirt dome Z!). **FAIL against `v4` blister die** (`v4/madame-devoura/blister-dieline.json`).

| Severity | Extremity / Named Shell (`metrics.json`) | Package Coords `(X, Y, Z)` mm | Surface Violated | Measured Clearance | Cause |
| :--- | :--- | :--- | :--- | ---: | :--- |
| **CLIP** | **Right carved ivory hair comb** (`comb_r`, `v#3150`) | `(+51.8, 545.8, -189.5)` | `v4` blister upper-right slope `(+0.78, +0.62)` | **`-9.04 mm`** | Neon `maw_maiden` features wider twin carved hair combs (`X = ±56.5`) than `loop.glb`'s tapered head |
| **`< 3 mm`** | **Top raven hair bun crown** (`hair_bun_top`) | `(-27.0, 559.1, -204.0)` | `v4` blister upper-left slope `(-0.56, +0.83)` | **`+2.15 mm`** | Stacked updo sits within `< 3 mm` of the contoured blister roof |
| *(Watch)* | Left hair comb (`comb_l`) & right hair bun (`hair_bun_r`) | `(-56.5, 537.7)` / `(+43.7, 535.7)` | `v4` blister upper slopes | `+3.38 / +3.53 mm` | Marginally above 3 mm, below 10 mm target |
| *(Sightline Note)* | Neon decoy face eye band (`y_loc ≈ 0.875`) in `v4` carton | `y = 514.1 mm`, `z = -177.9 mm` | `v4` carton window top cut (`y = 593 mm`) at `1620 mm` standing eye | **`-25.63 mm` (occluded from 1620 mm standing eye; `+49.91 mm` visible from 950 mm cart eye)** | Neon `maw_maiden` places the decoy face higher on the crown than `loop.glb`'s lower head-band amber vertices (`+6.23 mm` in `fit.md`); the 6 emissive amber dress eyes (`y = 184..329 mm`) remain 100% clear from both eyes |

#### E. Gorehusk (`ribcage_brute` — `ribcage_brute.glb` + `vendor-sculpt-10-finish.js` `gorehusk()`)
- **Status:** **FAIL against `v4` blister die** (`-33.49 mm`); **PASS in live `grins-carton.js` (Neon finished)** (`+37.95 mm` Z, `+31.20 mm` L / `+46.54 mm` R window); **SEVERE CLIP in live `grins-carton.js` under `loop.glb` fallback (`-20.87 mm` through carton front datum, `-6.87 mm` through front window surround!)**.

| Severity | Extremity / Named Shell (`metrics.json`) | Package Coords `(X, Y, Z)` mm | Surface Violated | Measured Clearance | Cause |
| :--- | :--- | :--- | :--- | ---: | :--- |
| **CLIP** | **Left spiked shoulder pauldron** (`pauldron_l`, `v#1465`) | `(-208.1, 372.4, -258.2)` | `v4` blister upper-left slope `(-0.59, +0.80)` | **`-33.49 mm`** | Neon `ribcage_brute` is `+14.65 mm` taller (`Y_max = 397.20` vs Loop `382.55`) with broader squared shoulder pauldrons |
| **CLIP** | **Right spiked shoulder pauldron** (`pauldron_r`) | `(+184.4, 374.3, -189.7)` | `v4` blister upper-right slope `(+0.59, +0.80)` | **`-26.50 mm`** | Same broader raised shoulder profile |
| **CLIP** | **Left forearm outer bicep** (`arm_l`) | `(-224.5, 253.2, -219.3)` | `v4` blister left sidewall `(-0.99, +0.15)` | **`-7.09 mm`** | `gorehusk()` `point(0.468)` shifts left arm outward to `X = -225.80` (vs Loop `-216.07`) |
| **CLIP** | **Upper dorsal neck stump** (`neck_stump`) | `(-33.2, 396.1, -207.1)` | `v4` blister top roof `(-0.06, +1.00)` | **`-7.06 mm`** | Exceeds `v4` blister roof (`Y_max = 389.0`) |
| **`< 3 mm`** | **Left riveted knuckle fist** (`fist_l`) | `(-225.8, 160.5, -139.8)` | `v4` blister left sidewall `(-1.00, +0.02)` | **`+1.04 mm`** | Inside `< 3 mm` clearance threshold |
| **CLIP *(Loop fallback)*** | **Gorehusk `loop.glb` front fist/knuckles** (live `grins-carton.js` fixed `z = -193 mm`) | `Z_max = +20.87 mm` | **Carton front datum (`z = 0`) AND front window surround (`z = +14 mm`)** | **`-20.87 mm` (datum) / `-6.87 mm` (surround)** | `grins-fitted.js` skips Gorehusk (not in `grins-dies.js`), leaving `loop.glb` un-recentered at `z = -193 mm` where front fists pierce the front frame! |

#### F. Mab Milktooth (`mab_milktooth` — `mab_milktooth_r3_zerocross.glb`) vs. `v4` Upper Blister (`D = 176.34 mm`)
- **Status:** **PASS — ZERO clips and ZERO `< 3 mm` clearances** across all 103 welded shells (and across `study`, `r2`, `r2_normals_fixed`, `r3_zerocross`; earliest `study` had `+3.90 mm` XY / `+9.91 mm` Z, improved in `r2`/`r3_zerocross` to **`+9.06 mm` XY / `+11.24 mm` Z**).
- Closest extremities (all safely clear of the 3 mm threshold and the 6 mm front roll bevel):
  1. Right porcelain top bun & mustard-yellow ribbon bow (`shell#40`, `#37`): **`+9.06 mm` / `+9.27 mm`** XY to upper-right slope (`Z = -83.0 mm`).
  2. Left top bun & ribbon bow (`shell#31`, `#33`): **`+9.96 mm` / `+10.19 mm`** XY to top roof (`Y = 633.0 mm`).
  3. Floating 6-molar tooth spinner & motion streak (`shell#90`, `#93`, `#91`): **`+10.50 mm`** XY to left sidewall (`X = -207.1 mm`).
  4. Bulging sage-mint eyes & pink eyelid rims (`shell#26`, `#29`): **`+11.24 mm` / `+11.59 mm`** Z to front PET dome (`z = 0`).
  5. Back of enamel head (`shell#0`): **`+11.24 mm`** Z to backing card (`z = -176.34 mm`).
  6. Outstretched left hand fingertips (`shell#81`): **`+12.31 mm`** XY to right sidewall (`X = +209.2 mm`).

---

## 3. Runtime Auto-Refit Hardware & Graphic Clash Audit + Plinth Check

### 3.1 `grins-fit.js` Auto-Refit Collision Check (Upper 3 Blisters on Cabinet 13)
When `grins-fit.js` triggers `matched = true` at runtime for **Hushlurk** and **Tallowgob**, it regenerates `plan = cavity(silhouette, base)` (`+10 mm` XY around silhouette, bottom line at `base - 20`) and `depth = Z_span + 20 mm` (`+10 mm` front dome, `+10 mm` back card, cleanly behind the `z = -6 mm` rolled bevel). Verified against ALL backing-card graphics, zipper hardware, and eye sightlines:

| Upper Blister | Auto-Refit `depth` (Δ vs `v4`) | Inner Cavity `W × H` (mm) | Flange (`+10 mm`) to Card Edge `L / R / T` | Flange / Accent Rim (`+18 mm`) to Logo | Flange / Accent Rim to Euro Slot | Flange / Accent Rim to Zipper Tapes (`X = ±299`) | Projected PET Env to Logo (`950 mm` front / card) | Cabinet 13 Rear Wall Gap (`z = 205 mm`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Mab** (`v4` kept) | `176.34` (`0.00`) | `442.95 × 540.00` | `99.8 / 95.8 / 82.0` | `+76.06 / +68.06` | `+52.50 / +44.50` | `L +56.71, R +53.05` (`+48.7 / +45.1`) | **`+15.98 / +5.88 mm`** | `+934.6 mm` |
| **Hushlurk** (refit) | **`318.23`** (`+20.55`) | `446.59 × 504.99` | `127.2 / 64.8 / 82.0` | `+154.03 / +146.03` | `+58.00 / +50.00` | `L +84.01, R +22.44` (`+76.0 / +14.4`) | **`+87.51 / +65.00 mm`** | `+766.0 mm` |
| **Tallowgob** (refit) | **`290.86`** (`+11.21`) | `379.49 × 505.00` | `143.3 / 115.9 / 82.0` | `+163.73 / +155.73` | `+66.88 / +58.88` | `L +100.03, R +72.74` (`+92.0 / +64.7`) | **`+111.60 / +95.93 mm`** | `+893.3 mm` |

- **Result:** Zero hardware, logo, Euro-slot, zipper-tape, or shelf-backboard collisions under auto-refit. Hushlurk's closest graphic proximity is its right `18 mm` accent rim clearing the right zipper tape (`X = +286..+312`) by **`+14.44 mm`**.

### 3.2 `art-cast.mjs` Grin Theatre Plinth Clearance Audit
In `docs/plans/park/spring-arcade/art-cast.mjs` (L248–261), all 6 raw Neon GLBs are placed via `park-cast.mjs` `placeCast()` inside `[0.69, 1.04, 0.84] m` bounding boxes at `0.75 m` X pitch on the `4.55 × 1.25 m` south-west plinth (`z = 60.4..61.65`, backdrop at `z = 60.405`):
- **All 6 sculpts PASS with zero clipping:** every adjacent pair maintains exactly **`+60.0 mm`** lateral air gap (`0.75 m - 0.69 m`), back wall clearance ranges from **`+330 mm`** (Mirebelly) to **`+616 mm`** (Mab), and front plinth edge clearance ranges from **`+85 mm`** (Mirebelly) to **`+371 mm`** (Mab).
- **Note:** `park-cast.mjs` loads raw Neon GLBs without `finishCast()`, which is benign on the open plinth (no blister wall), though Tallowgob appears un-mirrored relative to Cabinet 13 (`art-cast.mjs` uses `turn = 0`).

---

## 4. Concrete Remediation Options & Exact Parameter Matrix

Quantitative sweeps over yaw (`±30°`), horizontal tray offset (`ΔX ±50 mm`), cavity depth bump (`ΔD`), and regenerated `v5` blister dies show **which fixes actually resolve each clip** vs. where yaw/offset alone is geometrically insufficient:

| Character | Can Yaw / Tray Offset Alone Fix `v4` Blister? | Option 1 (Recommended): Regenerate `v5` Blister Die / Depth Bump | Option 2: Pose / Tray-Offset Adjustment (Keep Existing Shell) | Option 3: Carton / Shelf Placement Fix |
| :--- | :--- | :--- | :--- | :--- |
| **Hushlurk** (`seam_stalker`) | **Partially (needs `ΔD` too):** `ΔX = -28 mm` alone lifts XY from `-14.52` → `+0.94 mm` (still `< 3 mm`!), and Z still clips `-0.28 mm`. Rotating yaw `+26°` shrinks `Z_span` to `199.19 mm` (`+49.25 mm` Z) but drives XY to `-57.54 mm`. | **Adopt `grins-fit.js` refit as `v5` die:** bump `D` from `297.68 → 318.23 mm` (**`+20.55 mm`**; minimum bevel-safe `310.23 mm`, `+12.55 mm`) and update `blister-dieline.json` / `grins-dies.js` outline to `446.59 × 504.99 mm` (`X ∈ [-192.12, +254.47]`). Restores **`+10.00 mm` XY & Z**, zero logo/zipper clash (`+14.44 mm` min). | If locked to `v4` XY tool: shift figure **`ΔX = -28 mm`** + scale `475 → 465 mm` (`-2.1%`) + bump `D` by **`+12 mm`** (`310 mm`). Gives `> +4.5 mm` XY & `> +9 mm` Z. | Already clears `335 mm` `v4` carton (`+18.38 mm` Z, `+15.03 mm` R window). |
| **Tallowgob** (`apron_ghoul`) | **NO:** Even joint `Δyaw = -16°, ΔX = +40 mm` leaves XY at `-20.70 mm` and worsens Z to `-20.56 mm` because `tallowgob()` mirrors the waving arm & skull across the asymmetric `v4` outline. | **Adopt `grins-fit.js` refit as `v5` die (for finished mesh):** bump `D` from `279.65 → 290.86 mm` (**`+11.21 mm`**; bevel-safe min `282.86 mm`, `+3.21 mm`) and update outline to `379.49 × 505.00 mm` (`X ∈ [-176.02, +203.47]`). Restores **`+10.00 mm` XY & Z**, keeps vertical logo at `(601.17, 11)` with `+95.93 mm` cart-eye clearance. | Bake `tallowgob()` X-mirror & foot tuck directly into `apron_ghoul.glb` (or never pack raw GLB without `finishCast()`, which otherwise blows Z by `-37.36 mm`). | Already clears `290 mm` `v4` carton once finished (`+9.57 mm` Z). |
| **Mirebelly** (`frill_gulper`) | **NO:** `dorsal_frill` (`Y = 549.4 mm`) is `+45.12 mm` taller than the `v4` blister roof; no yaw/X-shift can clear a roof clip (`best joint = -44.31 mm`). | **If blister-packaged (`v5` die):** regenerate outline to `419.22 × 461.79 mm` (`X ∈ [-195.31, +223.92]`, `Y ∈ [103.00, 564.79]`) and trim `D` from `440.16 → 416.19 mm` (**`-23.97 mm`**). Leaves `92.2 mm` top flange margin and `+10.00 mm` everywhere. | If keeping `v4` blister height: reduce `size` from `442 → 396 mm` (`-10.4%`) to match Loop's `Y_max = 500.55 mm` (still requires widening left wall `-25 mm` for 6-foot stance). | **Live carton (`grins-carton.js`):** Neon finished is clean (`+14.51 mm` Z). For **`loop.glb` fallback** (`+2.45 mm` front gap), shift shelf tray **`ΔZ = -12 mm`** (from `-193 → -205 mm`, still `+35.4 mm` off back liner) to yield `+14.45 mm` front clearance. |
| **Madame Devoura** (`maw_maiden`) | **Marginal:** `Δyaw = -30°` (`-0.524 rad`) clears `comb_r` (`XY → +2.08 mm`, still `< 3 mm`!) but turns her face/gown away from the front window (undoing the `v4` `yaw = 0` sightline fix). | **Primary shelf pack is the `v4` window carton — NO blister fix needed unless blister SKU ships.** If blister SKU ships (`v5` die): widen upper crown contour to `376.26 × 437.00 mm` (`X ∈ [-188.13, +188.13]`, `Y ∈ [138.00, 575.00]`) and trim `D` from `410.47 → 346.14 mm` (**`-64.33 mm`**). | Tuck `comb_r` / `comb_l` tips inward `-10 mm` (`-0.025` local units) only if forced into the legacy `v4` blister shell (still leaves `hair_bun_top` at `+2.15 mm`). | **Carton sightline optional polish:** Neon's decoy face eyes sit higher than `loop.glb`'s; lowering the carton window top cut by `12 mm` (or reducing `size` `407 → 385 mm`) exposes the decoy eyes at `1620 mm` standing height. |
| **Gorehusk** (`ribcage_brute`) | **NO:** Both spiked pauldrons (`-33.49 / -26.50 mm`) and `neck_stump` (`-7.06 mm`) exceed the `v4` blister roof/shoulders (`best joint = -16.94 mm`). | **If blister-packaged (`v5` die):** regenerate outline to `460.25 × 304.20 mm` (`X ∈ [-237.79, +222.45]`, `Y ∈ [103.00, 407.20]`) and trim `D` from `471.21 → 357.20 mm` (**`-114.01 mm`**). Leaves `81.5 / 96.9 / 249.8 mm` flange margins and `+10.00 mm` everywhere. | Not salvageable via yaw/X-offset inside `v4` blister without `-12%` uniform downscale. | **URGENT for `loop.glb` fallback in `grins-carton.js`:** register `ribcage_brute` (and `frill_gulper`) in `grins-fitted.js` Z-centering or offset shelf `z` from **`-193 → -225 mm`** (`ΔZ = -32 mm`), eliminating the **`-20.87 mm` front datum clip** & **`-6.87 mm` surround clip** (`→ +11.13 mm` front, `+7.66 mm` back). |

---

## 5. Priority Action Checklist for Next Implementation Wave

1. **Sync `v5` Blister Dielines with Approved Neon GLBs (`grins-fit-print.mjs` / `v4 → v5`):** Re-run `measure.mjs` + dieline generation against the **runtime-finished** Neon GLBs for **Hushlurk** (`D = 318.23 mm`, `446.59 × 504.99 mm`) and **Tallowgob** (`D = 290.86 mm`, `379.49 × 505.00 mm`) so `grins-dies.js`, `placements.json`, and the vendor SVGs match live WebGL `grins-fit.js` output (and regenerate Mirebelly, Devoura, Gorehusk blister dies if blister SKUs are retained alongside cartons).
2. **Fix Legacy `loop.glb` Carton Z-Overflow for Gorehusk & Mirebelly (`cabinet-wall.js` / `grins-fitted.js`):** Recenter `ribcage_brute` (`ΔZ = -32 mm`, to `-225 mm`) and `frill_gulper` (`ΔZ = -12 mm`, to `-205 mm`) so fallback mode (`?cast=original` or unhydrated Neon LFS) no longer punches Gorehusk's fists `-20.87 mm` through the front carton plane or puts Mirebelly's snout within `+2.45 mm` of the window film.
3. **Bake `vendor-sculpt-5-finish.js` Mirroring into `apron_ghoul.glb` (Optional Hygiene):** Prevents any downstream tool or offline packager loading raw `apron_ghoul.glb` (such as `park-cast.mjs`) from inheriting the un-mirrored `354.38 mm` Z-span (`-37.36 mm` blister clip / `-32.19 mm` carton clip).
