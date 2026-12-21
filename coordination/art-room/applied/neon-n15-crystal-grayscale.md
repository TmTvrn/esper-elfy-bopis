# Neon Wave 3 (Seat 3) — N15: Crystal Choir vs. Cloud Room Grayscale Palette & Prism Rhythm Audit

- **Seat / Branch:** Wave 3 Seat 3 · `neon/art-blockout-w3`
- **Scope:** Grayscale perceptual luminance (`CIE L*`, D65) and dark–light–dark faceted prism rhythm audit of **A2 Crystal Choir** (`x -35.5..-26.0, z 36..52`, Attic Level 2) against adjoining **A3 Cloud Room** (`x -40..-26, z 17..36`, Attic Level 2) across `roomCrystal`, `artGyreway`, and the `z = 36` transition doorway.
- **Sources audited (read-only):** `docs/plans/park/spring-arcade/model.mjs`, `palette.tsv`, `fittings.mjs`, `art-toys4.mjs`, `art-art3.mjs`, `art-cloud.mjs`, `viewer.mjs`, `proof.mjs`, and existing WebGL renders (`tour2/roomCrystal.jpg`, `toys4/after-gate-fg.jpg`, `toys4/after-mote-g.jpg`, `cloud/door-gray.jpg`, `cloud/east-gray.jpg`).
- **Luminance formula:** Exact `proof.mjs` / `model.mjs` D65 CIE `L*` pipeline:
  `lin(j) = j < 11 ? j / 3294.6 : ((j / 255 + 0.055) / 1.055) ** 2.4`,
  `Y = 0.2126·R + 0.7152·G + 0.0722·B`,
  `L* = Y > 0.008856 ? 116·Y^(1/3) - 16 : 903.3·Y`.

> **File-Ownership Finding (`art-art3.mjs` intentionally left unmodified):**
> Inspection of `art-art3.mjs` and `art-toys4.mjs` confirmed that **all Crystal Choir (`A2`, Level 2) hero displays live in `docs/plans/park/spring-arcade/art-toys4.mjs`** (`#378 GYREWAY` / `artGyreway` at `L162–215` and `#379 MOTERAY` at `L223–278`, group `toys42`), while the overhead 40-chime ring lives in `fittings.mjs` (`choir()`, `L750–769`, group `details2`). `art-art3.mjs` exclusively authors Level-0 (`art30`: Print Shop `S2` Paintpuddle/Wavy Stars, Understone `S5` Amber Forge/Bench/Riftwick) and Level-G (`art3G`: Grin Theatre `L1` Rotten Glitch) with zero geometry in `A2` Crystal Choir. Per strict seat file-lock rules, `art-toys4.mjs`, `fittings.mjs`, `art-cloud.mjs`, and `viewer.mjs` were not touched, and `art-art3.mjs` was left clean rather than introducing duplicate `A2` meshes or off-zone `S5` edits. Complete verified `ΔL* >= 25` patch tables for `art-toys4.mjs` and `fittings.mjs` are provided in §4 for direct application.

---

## 1. Executive Summary & Empirical Render Percentiles

Empirical grayscale `L*` percentiles measured on the captured WebGL frames (excluding top 14% / bottom 20% HUD bars, using the exact `proof.mjs` formula):

| Captured Frame | Scene `L05` | Scene `L50` | Scene `L95` | Span (`L95−L05`) | Ceiling `L50` / `L95` | Lower `L50` | Key Grayscale Read |
|---|---:|---:|---:|---:|---:|---:|---|
| `tour2/roomCrystal.jpg` | 14.3 | 32.8 | 81.1 | 66.8 | 32.7 / 69.9 | 33.0 | Unlit `A2` lid shades dark (~33); overhead chime pipes collapse into a flat mid-bright band. |
| `toys4/after-gate-fg.jpg` (`artGyreway`) | 8.8 | 36.5 | 79.9 | 71.1 | 37.8 / 81.0 | 35.3 | Rusted steel bezel (`L* 42.8–55.1`) merges into one flat gray ring; bolts match raised lips (`ΔL* 1.5`). |
| `toys4/after-mote-g.jpg` (`MOTERAY`) | 6.8 | 33.6 | 81.0 | 74.2 | 33.6 / 81.0 | 34.0 | Strong header (`ΔL* 82.0`) & wave beam; mild cap/gun (`ΔL* 14.5`) and voxel (`ΔL* 15.9`) compression. |
| `cloud/door-gray.jpg` (`A3` Cloud Room) | 14.2 | 71.1 | 93.4 | 79.2 | **81.0 / 93.4** | 65.9 | Soft high-key pastel canopy stays luminous (`L* 81–93` rendered) via `lit=true` cloud underbellies. |
| `cloud/east-gray.jpg` (`A3` east view) | 21.7 | 44.8 | 88.8 | 67.1 | **76.2 / 90.2** | 34.0 | Canopy remains bright high-key sheet directly north toward the `z = 36` `A2` threshold. |

**Lighting asymmetry that amplifies doorway washout:** In `viewer.mjs`, `HemisphereLight('#f3f7ff', '#d09599', 1.93)` + `DirectionalLight('#ffe6bc', 1.78)` at `(-45, 75, 29)` shade `lit=false` ceiling undersides (`A2` lid `#4eb8c4`, albedo `L* 69.4`) down to `~L* 33`, whereas `art-cloud.mjs` intentionally authors every Cloud Room canopy underbelly with `lit=true` (`MeshBasicMaterial`, unshaded `L* 83.0–95.1`). Consequently, across the open `z = 36` transition doorway (`x -33.7..-27.0`, above the `2.1 m` `A3/W` wall run up to `y = 17.88 m`), any high-value Crystal Choir prism/tip/fascia surface (`L* 81–96`) silhouettes straight against Cloud Room's `L* 83–95` luminous clouds and washes out.

---

## 2. Complete CIE `L*` Surface Luminance Inventory

### 2A. A2 Crystal Choir — Room Shell, Paving & Shelving (`model.mjs`, `palette.tsv`, `fittings.mjs`)

| Surface | Source | Hex | Shading | `L*` | Role / Band |
|---|---|---|---:|---:|---|
| A2 floor field (60%) | `palette.tsv` / `model.mjs` | `#374979` | `lit=false` | **31.7** | Dark sapphire ground |
| A2 floor border / lid / fascia / return wall / `x=-27` screen (30%) | `palette.tsv` / `model.mjs` | `#4eb8c4` | `lit=false` | **69.4** | Mid-bright teal shell (shades ~33 on underside) |
| A2 fascia & screen accent strip (10%) | `palette.tsv` / `model.mjs` | `#fff4a1` | `lit=true` | **95.4** | High-key cream glow strip |
| A2 sign backing plate / text | `model.mjs` L288 | `#292242` / `#fff4a1` | `Basic` | **15.5 / 95.4** | Crisp `ΔL* = 79.9` sign contrast |
| Attic west street paving / grate lines | `model.mjs` L892–895 | `#8f8aa0` / `#6d6880` | `lit=false` | **58.6 / 45.2** | Neutral slate approach |
| ST-NW stair enclosure / lit bands (`CARE`) | `model.mjs` L375–376 | `#416d75` / `#ffab6b` | `false / true` | **43.3 / 76.9** | West arrival flank |
| A2 shelving wall back (`mix(field,ink,.55)`) | `fittings.mjs` L58 | `#2c315a` | `lit=false` | **21.8** | Dark backing behind stock |
| A2 shelving kick (`mix(edge,ink,.35)`) | `fittings.mjs` L102 | `#3f8296` | `lit=false` | **50.9** | Mid-tone toe kick |
| A2 shelving bay dividers (`mix(back,edge,.5)`) | `fittings.mjs` L111 | `#3d758f` | `lit=false` | **46.6** | Mid divider |
| A2 dept mark plate fill / keyline & upper tri / lower tri | `fittings.mjs` L73–91 | `#231d40` / `#fff4a1` / `#fff2cd` | `lit=false` | **13.3 / 95.4 / 95.7** | Strong dark-plate mark (`ΔL* 82.1`) |
| A2 growth bay panel / silhouette | `fittings.mjs` L257–258 | `#2f3863` / `#5a5c6a` | `lit=false` | **24.7 / 39.4** | Quiet reserved bay (`ΔL* 14.7`) |

### 2B. A2 Crystal Choir — Overhead Geode/Choir Ring (`fittings.mjs` `choir()`, `L750–769`)

| Surface | Hex | Shading | `L*` | Grayscale Note |
|---|---|---:|---:|---|
| Ring structural beam (40 segments) | `#563279` | `lit=false` | **28.5** | Only dark value in the overhead ring |
| Paired wave rails (inner/outer) | `#ffd281` | `lit=true` | **86.5** | Bright brass rib (`ΔL* 58.0` vs ring beam) |
| Ceiling suspension rods (8×) | `#deb474` | `lit=false` | **75.7** | Mid-light |
| Brass collar caps (40×) | `#f6af62` | `lit=false` | **76.8** | **Flat against pipes 1, 2, 5 (`ΔL* 3.0–4.3`)** |
| Pipe note 0 (violet) | `#937bea` | `lit=false` | **58.3** | Darkest pipe — still mid-gray! |
| Pipe note 1 (sky blue) | `#79baff` | `lit=false` | **73.8** | Mid-bright |
| Pipe note 2 (cyan) | `#35dded` | `lit=false` | **81.1** | **Washes out vs A3 L0 clouds (`ΔL* 1.9`)** |
| Pipe note 3 (mint) | `#8cf5dd` | `lit=false` | **89.9** | **Washes out vs A3 clouds (`ΔL* 4.6`) & Pipe 4 (`ΔL* 0.6`)** |
| Pipe note 4 (pale gold) | `#ffe289` | `lit=false` | **90.5** | **Washes out vs A3 L1 clouds (`ΔL* 4.1`) & Pipe 3 (`ΔL* 0.6`)** |
| Pipe note 5 (apricot) | `#ff9a4d` | `lit=false` | **72.8** | Flat against A2 lid (`ΔL* 3.4`) & collar (`ΔL* 3.9`) |
| Pipe note 6 (rose pink) | `#ff628c` | `lit=false` | **63.3** | Flat against Pipe 7 (`ΔL* 3.7`) & A2 lid (`ΔL* 6.1`) |
| Pipe note 7 (orchid) | `#e47edb` | `lit=false` | **66.9** | Flat against A2 lid (`ΔL* 2.5`) |
| Downward prism tip cones (40×) | `#ffe7ba` | `lit=false` | **92.6** | **Vanishes against A3 clouds (`ΔL* 0.8–1.9`)** |
| Lit vertical facet ribs (every 4th ivory) | `#fff2cd` | `lit=true` | **95.7** | **Zero separation on mint/gold pipes (`ΔL* 5.1–5.7`)** |

### 2C. A2 Crystal Choir — Hero Displays `#378 GYREWAY` & `#379 MOTERAY` (`art-toys4.mjs`, `toys42`)

| Display & Surface | Hex | Shading | `L*` | Grayscale Note |
|---|---|---:|---:|---|
| **GYREWAY** plinth body / top rim | `#33384a` / `#6b7390` | `lit=false` | **23.8 / 48.8** | Plinth vs A2 floor (`31.7`) only `ΔL* 8.0` |
| **GYREWAY** sled lower / upper lip | `#7a4a36` / `#a0623f` | `lit=false` | **36.6 / 47.7** | Low step (`ΔL* 11.2`) |
| **GYREWAY** plinth lit end bars | `#35d6ff` | `lit=true` | **79.7** | Strong vs plinth (`ΔL* 55.9`) |
| **GYREWAY** blank plaque border / field | `#8a93a6` / `#16224a` | `lit=false` | **60.8 / 14.5** | Good (`ΔL* 46.3`) |
| **GYREWAY** bezel rust (⅓) / steel dark / steel light | `#8a5a3c` / `#697186` / `#7c8498` | `lit=false` | **42.8 / 47.7 / 55.1** | **FAIL: all three compress into flat mid-gray (`ΔL* 4.8–7.5`)** |
| **GYREWAY** bezel raised lip / brass bolts / slots | `#9aa2b6` / `#c9a050` / `#2b2f3c` | `lit=false` | **66.6 / 68.1 / 19.5** | **FAIL: lip vs bolt `ΔL* 1.5`; lip vs A2 wall `ΔL* 2.8`** |
| **GYREWAY** inner cyan LED rim | `#35d6ff` | `lit=true` | **79.7** | Only `ΔL* 13.1` vs raised bezel lip (`66.6`) |
| **GYREWAY** aperture violet sleeve dark / light / clips | `#6a3fc0` / `#7d52d6` / `#9aa2b6` | `lit=false` | **38.6 / 46.0 / 66.6** | **FAIL: dark/light sleeve slabs `ΔL* 7.4`; clips vs light `ΔL* 20.6`** |
| **GYREWAY** spiral fins dark / light (opacity `0.5`) | `#7b3dff` / `#9a5cff` | `Basic (α=.5)` | **45.3 / 53.8** | **FAIL: fin alternation `ΔL* 8.4`** |
| **GYREWAY** spiral fin edge tubes (violet / cyan) | `#c7b3ff` / `#35d6ff` | `lit=true` | **77.0 / 79.7** | **FAIL: violet vs cyan edge `ΔL* 2.6`** |
| **GYREWAY** orbit rings (violet / cyan) | `#9a5cff` / `#35d6ff` | `lit=true` | **53.8 / 79.7** | Good (`ΔL* 25.9`), but cyan orbit vs gold token `ΔL* 6.2` |
| **GYREWAY** gold token outer / core | `#ffd23f` / `#fff4d0` | `lit=true` | **85.9 / 96.2** | Token blends slightly with `#35d6ff` (`79.7`) |
| **GYREWAY** brass wheel hub / knurl / dial face / needle | `#c9a050` / `#e3c070` / `#f6ecd2` / `#ff7a1a` | `lit=false` | **68.1 / 79.2 / 93.6 / 65.9** | Dial face vs needle `ΔL* 27.7` (PASS) |
| **MOTERAY** plinth body / cap / lit pink kick | `#4a3a6a` / `#c9b8ff` / `#ff5fa8` | `false/false/true` | **28.2 / 78.4 / 63.6** | Plinth vs A2 floor `ΔL* 3.5`; cap vs gun body `ΔL* 14.5` |
| **MOTERAY** header border / field | `#f4ead2` / `#1d1740` | `Basic` | **92.9 / 10.9** | Crisp (`ΔL* 82.0` PASS) |
| **MOTERAY** ray gun ivory / teal / mustard / ochre / coral | `#f4ead2` / `#1fb8c7` / `#f0b429` / `#7a5a14` / `#ff6a5c` | `lit=false` | **92.9 / 68.5 / 76.9 / 40.4 / 63.6** | Gun ivory vs emitter teal `ΔL* 24.4` |
| **MOTERAY** wave core / amber / pink | `#fff2d6` / `#ffb547` / `#ff4fa0` | `lit=true` | **95.8 / 78.9 / 61.1** | Clean radial glow against dark `moteArt` backdrop |
| **MOTERAY** voxel boulder pad / dark / light | `#6a5a8a` / `#7d6e9c` / `#a897c4` | `lit=false` | **41.6 / 49.4 / 65.3** | Dark vs light voxel checkerboard `ΔL* 15.9` (WARN) |

### 2D. A3 Cloud Room — Adjoining Ceiling Canopy & Doorway Surfaces (`model.mjs`, `art-cloud.mjs`)

| Surface | Source | Hex | Shading | `L*` | Role |
|---|---|---|---:|---:|---|
| A3 floor field (60%) / edge, lid, fascia, north return (30%) | `palette.tsv` / `model.mjs` | `#e3c4f8` / `#9f6dac` | `lit=false` | **83.2 / 53.3** | Soft lilac floor (`ΔL* 51.5` brighter than A2 floor `31.7`) |
| A3 fascia lit accent strip (10%) | `palette.tsv` / `model.mjs` | `#ffd878` | `lit=true` | **87.8** | Warm pastel trim |
| Canopy Layer 0 puffs A / B (`y0+5.05`, over whole room) | `art-cloud.mjs` L77 | `#f4ecff` / `#fbf3ff` | `lit=false` | **94.5 / 96.8** | Soft pale lavender cloud field |
| Canopy Layer 0 **lit underbellies A / B** | `art-cloud.mjs` L77 | `#d6c9ec` / `#dcd0f0` | `lit=true` | **83.0 / 85.3** | Directly visible from `A2` over `A3/W` (`z = 36`) |
| Canopy Layer 1 puffs / **lit underbelly** (`y0+4.85`) | `art-cloud.mjs` L80 | `#fff0f6` / `#efd0df` | `false / true` | **96.1 / 86.4** | Blush cloud ring |
| Canopy Layer 2 puffs / **lit underbelly** (`y0+4.0`) | `art-cloud.mjs` L80 | `#fff6ea` / `#f3dcc2` | `false / true` | **97.3 / 89.0** | Cream cloud ring |
| Canopy Layer 3 pit soffit / **lit underbelly** (`y0+3.1–3.25`) | `art-cloud.mjs` L80, 96 | `#ffffff` / `#faead0` | `false / true` | **100.0 / 93.3** | Brightest soft focal canopy |
| Canopy scallop wisps A / B (**lit underbellies**) | `art-cloud.mjs` L90, 94 | `#f3d9e6` / `#f7e5cc` / `#fbf0db` | `lit=true` | **89.1 / 91.8 / 95.1** | Soft scalloped edges (`y >= 2.96 m`) |
| Canopy hanging cords / moon lamps / moon star | `art-cloud.mjs` L100–112 | `#d8c9ee` / `#ffe08a` / `#fff4c2` | `false / true / true` | **83.2 / 90.0 / 95.9** | Softly integrated high-key accents |
| `A3/W` doorway nest rims (cream / blush, `z = 34.7`) | `art-cloud.mjs` L245 | `#fff0d6` / `#f4c7d8` | `lit=false` | **95.3 / 84.5** | Bright doorway crest immediately south of `A2` |
| `A3` floor dark anchors (Soft Apocalypse cubes / Pellune) | `art-cloud.mjs` L23, 467 | `#4d4d5a` / `#766ed2` | `lit=false` | **33.2 / 51.4** | Deliberate mid/dark focal figures only |

---

## 3. Washout & Dark–Light–Dark Prism Rhythm Audit (`roomCrystal` & `z = 36` Doorway)

| # | Failure / Risk Zone | Measured Pair (`L*`) | `ΔL*` | Status | Visual Impact in Grayscale |
|---|---|---|---:|---|---|
| **1** | **Overhead `choir()` pale pipes & tips vs. Cloud Room canopy** (`z = 36` doorway sightline) | Tips `#ffe7ba` (`92.6`), mint `#8cf5dd` (`89.9`), gold `#ffe289` (`90.5`), cyan `#35dded` (`81.1`) vs. A3 canopy underbellies (`83.0–95.1`) | **0.8 – 4.6** | **FAIL** | Crystal pipes and downward prism tips dissolve directly into the Cloud Room's self-lit cloud sheet. |
| **2** | **Overhead `choir()` internal rhythm** (`roomCrystal`) | All 8 note pipes sit in `L* 58.3–90.5` (zero dark pipes); mint→gold (`89.9` vs `90.5`), rose→orchid (`63.3` vs `66.9`), brass collars (`76.8`) vs sky/apricot (`73.8/72.8`), ivory ribs (`95.7`) vs mint/gold (`89.9/90.5`) | **0.6 – 7.3** | **FAIL** | Loses faceted dark–light–dark crystal cadence; reads as a pastel party garland rather than cut geode prisms. |
| **3** | **`A2` fascia lit strip vs. `A3` Layer-0 clouds** (`z = 36` doorway header) | `#fff4a1` (`95.4`) vs `#f4ecff` (`94.5`) / `#dcd0f0` (`85.3`) | **0.9 – 10.1** | **FAIL** | Crystal Choir's south threshold lintel strip bleeds into Cloud Room's Layer-0 clouds; only the dark `#292242` (`15.5`) sign plate separates them. |
| **4** | **`GYREWAY` (`artGyreway`) outer bezel ring** (`art-toys4.mjs`) | Rust `#8a5a3c` (`42.8`), steel dark `#697186` (`47.7`), steel light `#7c8498` (`55.1`); raised lip `#9aa2b6` (`66.6`) vs brass bolts `#c9a050` (`68.1`) & A2 wall `#4eb8c4` (`69.4`) | **1.5 – 7.5** | **FAIL** | Confirmed in `toys4/after-gate-fg.jpg`: the 28-segment bezel flattens into an almost uniform mid-gray ring; raised lips and bolts vanish into each other and against the teal screen. |
| **5** | **`GYREWAY` (`artGyreway`) aperture sleeve & spiral fins** (`art-toys4.mjs`) | Sleeve `#6a3fc0` (`38.6`) vs `#7d52d6` (`46.0`); fins `#7b3dff` (`45.3`) vs `#9a5cff` (`53.8`); fin edges `#c7b3ff` (`77.0`) vs `#35d6ff` (`79.7`); bezel lip (`66.6`) vs cyan LED (`79.7`) | **2.6 – 13.1** | **FAIL** | Faceted aperture ring lacks dark–light–dark prism stepping; violet and cyan spiral edge ribbons become indistinguishable in grayscale. |
| **6** | **`GYREWAY` & `MOTERAY` plinths vs. `A2` floor** (`art-toys4.mjs`) | GYREWAY plinth `#33384a` (`23.8`) & MOTERAY plinth `#4a3a6a` (`28.2`) vs `A2` floor `#374979` (`31.7`); MOTERAY cap `#c9b8ff` (`78.4`) vs gun `#f4ead2` (`92.9`); voxels `#7d6e9c` (`49.4`) vs `#a897c4` (`65.3`) | **3.5 – 15.9** | **FAIL/WARN** | Plinth bases sink into the dark blue floor in grayscale; MOTERAY voxel boulder facets need deeper dark-stone contrast. |
| **7** | **Room-to-room floor contrast (`A2` vs `A3`)** | `A2` floor `#374979` (`31.7`) vs `A3` floor `#e3c4f8` (`83.2`) | **51.5** | **PASS** | Ground-level spatial transition between Crystal Choir and Cloud Room is already crisp and unmistakable. |

---

## 4. Verified `ΔL* >= 25` Remediation Patch Specs (Cloud Room Untouched)

All proposed values below preserve Cloud Room (`art-cloud.mjs`) untouched at `L* 83–100`, preserve Crystal Choir's jewel/amethyst/cyan/brass/steel identity (no green on `GYREWAY` or `MOTERAY`), and are mathematically verified under the exact `proof.mjs` `L*` formula.

### 4A. `docs/plans/park/spring-arcade/art-toys4.mjs` — `#378 GYREWAY` (`L166–206`) & `#379 MOTERAY` (`L226, 270`)

| Element (`art-toys4.mjs`) | Current Hex (`L*`) | Proposed Hex (`L*`) | Key Pairwise Separation Achieved (`ΔL*`) |
|---|---:|---:|---|
| GYREWAY plinth body / top rim (`L166`) | `#33384a` (23.8) / `#6b7390` (48.8) | **`#1b1e2e` (11.7)** / **`#a8b4cc` (73.1)** | Body→rim **61.4**; rim→A2 floor **41.4**; body→cyan bars **73.3** |
| GYREWAY sled lower / upper (`L167`) | `#7a4a36` (36.6) / `#a0623f` (47.7) | **`#42241a` (17.9)** / **`#b86d42` (53.5)** | Sled dark→light **35.6** |
| GYREWAY bezel gunmetal dark / steel light / rust (`L174`) | `#697186` (47.7) / `#7c8498` (55.1) / `#8a5a3c` (42.8) | **`#2a3044` (20.1)** / **`#7e8aa6` (57.4)** / **`#6e361c` (29.5)** | Dark→light **37.3**; dark→A2 wall **49.3**; dark→A3 cloud **62.8** |
| GYREWAY bezel raised lip / brass bolts / slots (`L175–178`) | `#9aa2b6` (66.6) / `#c9a050` (68.1) / `#2b2f3c` (19.5) | **`#c4cee2` (82.6)** / **`#e6b952` (77.4)** / **`#141722` (7.9)** | Dark bezel→lip **62.4**; rust→lip **53.1**; rust→bolt **47.9**; dark→bolt **57.2** |
| GYREWAY inner cyan LED rim (`L168, 180`) | `#35d6ff` (79.7) | **`#5ae6ff` (85.0)** | Dark bezel→LED **64.9**; LED→dark sleeve **70.9**; LED→light sleeve **38.5** |
| GYREWAY violet aperture sleeve dark / light / clips (`L183–184`) | `#6a3fc0` (38.6) / `#7d52d6` (46.0) / `#9aa2b6` (66.6) | **`#29145c` (14.1)** / **`#7f50e0` (46.5)** / **`#cfd7ea` (85.9)** | Dark→light slab **32.4**; dark→clip **71.8**; light→clip **39.4** |
| GYREWAY spiral fins dark / light (`L194`) | `#7b3dff` (45.3) / `#9a5cff` (53.8) | **`#3c1899` (23.4)** / **`#9c68ff` (56.3)** | Dark→light fin **32.9** |
| GYREWAY spiral fin edges violet / cyan (`L197`) | `#c7b3ff` (77.0) / `#35d6ff` (79.7) | **`#e6dbff` (89.3)** / **`#4ce0ff` (82.9)** | Light fin→vio edge **33.0**; dark fin→cyan edge **59.6** |
| GYREWAY orbit rings violet / cyan (`L200`) | `#9a5cff` (53.8) / `#35d6ff` (79.7) | **`#5826c8` (33.2)** / **`#5ae6ff` (85.0)** | Vio→cyan orbit **51.8**; vio orbit→gold token (`89.5`) **56.3** |
| GYREWAY gold token outer / core (`L205–206`) | `#ffd23f` (85.9) / `#fff4d0` (96.2) | **`#ffe054` (89.5)** / **`#fff9e2` (97.8)** | Brightest focal point at aperture center |
| MOTERAY plinth body / cap (`L226`) | `#4a3a6a` (28.2) / `#c9b8ff` (78.4) | **`#23193b` (11.7)** / **`#9b86d4` (60.6)** | Body→cap **48.8**; cap→ivory gun (`92.9`) **32.3** |
| MOTERAY voxel boulder dark / light (`L270`) | `#7d6e9c` (49.4) / `#a897c4` (65.3) | **`#392f54` (22.1)** / `#a897c4` (65.3) | Dark→light voxel facet **43.2** |

### 4B. `docs/plans/park/spring-arcade/fittings.mjs` — `choir()` Overhead Geode Ring (`L750–768`)

Replace the uniform mid-high `notes` array (`L* 58.3–90.5`) and mid-bright brass collars (`#f6af62`, `L* 76.8`) with an explicit **alternating dark–light–dark crystal prism cadence** and deep geode bezel collars:

| Element (`fittings.mjs` `choir()`) | Current Hex (`L*`) | Proposed Hex (`L*`) | Key Pairwise Separation (`ΔL*`) |
|---|---:|---:|---|
| Ring structural beam (`L761`) | `#563279` (28.5) | **`#23163b` (10.9)** | vs lit wave rail `#ffe28a` (`90.5`): **79.6**; vs A3 clouds (`83.0`): **72.1** |
| Pipe bezel collar caps (`L764`) | `#f6af62` (76.8) | **`#24153d` (10.9)** | Anchors every bright pipe (`L* 75.7–92.7`) with **64.8–81.8** collar contrast |
| Even pipes `0, 2, 4, 6` (deep jewel facets) | `#937bea` / `#35dded` / `#ffe289` / `#ff628c` (58.3–90.5) | **`#3b2078` (21.3)**, **`#1c3c7a` (26.4)**, **`#521b5e` (21.5)**, **`#751b42` (26.6)** | vs A2 lid (`69.4`): **42.8–48.1**; vs A3 clouds (`83.0`): **56.4–61.7** |
| Odd pipes `1, 3, 5, 7` (bright prism facets) | `#79baff` / `#8cf5dd` / `#ff9a4d` / `#e47edb` (66.9–89.9) | **`#78e8f8` (86.2)**, **`#ffea94` (92.7)**, **`#7ef5dc` (89.3)**, **`#f09ef2` (75.7)** | Adjacent pipe-to-pipe cadence across all 40 chimes: **49.1 – 71.2** |
| Downward prism tip cones (`L766`) | `#ffe7ba` (92.6) on all 40 | Even pipes: **`#fff2cd` (95.7)** · Odd pipes: **`#24153d` (10.9)** | Every pipe-to-tip step **64.8–74.4**; odd tips punch **72.1–84.2** against A3 clouds |

### 4C. Optional Cross-Check Note on `art-art3.mjs` (Understone `S5`, Level 0 — Out of `A2` Scope)

For completeness, `art-art3.mjs`'s Level-0 Riftwick crystal plinth (`understone()`, `L315–544`) already holds strong plinth/edge (`#2b2540` `16.5` vs `#25d0c0` `75.6`, `ΔL* 59.1`) and gem core (`#ab40f4` `50.5` vs `#f6c2ff` `84.7`, `ΔL* 34.2`) separation; its only mild grayscale flatness is Riftwick's head crest outer vs inner layer (`#2f6378` `39.4` vs `#7f36d8` `41.4`, `ΔL* 2.0`), which sits in Understone `S5` rather than Crystal Choir `A2` and was therefore left untouched.
