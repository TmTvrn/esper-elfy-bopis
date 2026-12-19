# Phase 2 Playable Blockout Blueprint — 3-Floor Sculptural Biome Geometry, Sightlines & Reversible First-Stretch

**First layout study.** For the revised portal positions, one-way Goo Falls route, checkout and south bend, use the [park review](park/review.md) and [cart turns](park/tills.md). The [review index](phase2-redesign-index.md) distinguishes work in Explore from proposed changes.

> **Baseline:** `origin/main @ be26a345` (post-Wave-1 refactor + `floor/envelope.js`, `floor/mesh-bake.js`, `floor/surroundings.js`, `floor/play.js` split, and M57/M58 occlusion)
> **Owner:** Cloud Neon (Geometry, Travel, Collision, Occlusion & Runtime Performance)
> **Collaborators:** Cloud Astra (`codex/park-draft` integrated floor plan & 3D displays), Cloud Claude (close mountain, exterior park, biome dressing, lighting & shopper experience)
> **Companion Inventory:** [`phase2-asset-inventory-and-replacements.md`](phase2-asset-inventory-and-replacements.md)
> **Prior Master Plan:** [`wonder-wheel-floor-redesign.md`](wonder-wheel-floor-redesign.md)

---

## 0. Active Shell Envelope & Hard Constraints (`floor/envelope.js`, `levels.js`, `curve.js`)

- **Building Shell:** `60 × 46 m × 3` (`x ∈ [-30, +30]`, `z ∈ [0, 46]`, `STEP = 5.40 m`: L0 Station `y = 0.0`, L1 Loop `y = 5.4`, L2 Attic `y = 10.8`; clear soffits `4.91 m` L0/L1, `7.85 m` L2 barrel vault to `18.65 m`).
- **Central Atrium & Structural Columns:** `x ∈ [-10.8, +10.8], z ∈ [6.0, 26.0]`; 8 columns at `x ∈ {±10.8}, z ∈ {6.0, 12.6, 19.4, 26.0}` (`±0.33 m` collision, `±0.40 m` plinth).
- **Decisions Locked:**
  - **Decision 8 (Explore-First):** First visual blockout targets private Explore (`art-source/shelf-atlas/display-lab/floor/`); zero edits to public `game/` shift mechanics.
  - **Decision 11 (Lush Exterior Indoors):** Exterior mountain/meadow/stream (`floor/surroundings.js`) flows across the front glazing into interior botanical & water features.
  - **Decision 12 (Willy Wonka + Disney Whimsical Set Design):** Compression-then-reveal portals, oversized edible-looking alien flora + indoor water channel, visible working display whimsy (pipes, chutes, conveyors), and ride-like vertical travel — **100% original Esper Elfy IP, zero humans, zero Earth animals, zero licensed marks or recreated sets**.
  - **M57 + M58 Active:** `floor/visibility.js` now occludes both E–W (`w ≥ d`) and constant-`x` N–S (`d > w`) `opaqueBacks`, and `floor/figure-aim.js` + `floor/inspect.js` block picking through walls.
  - **Flat `floor/` Rule (`serve.mjs:184`):** All new Explore runtime modules live flat under `art-source/shelf-atlas/display-lab/floor/` (no subfolders under `floor/`).
- **Collision Proof:** All First-Stretch solids, baffles, and reveals below were Node-verified at **0 overlaps** against live `buildFloor().world.solids`.

---

## 1. Four Whimsical Spatial Beats (Coordinate-Exact)

### Beat 1 — Compression-then-Reveal Portals
Every portal enforces **global clear headroom `≥ 2.40 m`** and **clear width `≥ 2.50 m`** (or pairs theatrical compression with a **`≥ 3.10 m` bright step-free bypass** exposed before both mouths).

| Portal & Level | Center `(x, y, z)` | Span / Depth | Clear Opening `W × H` | Compression → Reveal & Clearance Notes |
| :--- | :--- | :--- | :--- | :--- |
| **P0 · Conservatory Entrance Threshold** *(L0 Store Entry)* | `(0.00, 0.00, 1.21)` | `x ∈ [-2.15, +2.15]`<br>`z ∈ [0.12, 2.30]` | **`3.40 m W × 2.85 m H`**<br>*(jambs `[-2.15,-1.70]` & `[+1.70,+2.15]`; crown `y=2.85..4.55`)* | Fluted botanical-brass vestibule arch tucked inside existing `Front` wall edges (`±2.15`), **`0` collisions** with `SPAWN (0,0,1.6)` or `counterWalk` (`z = 2.62`). Walking `z = 0.5 → 3.2` yields a **`2.85 m → 18.65 m` (`6.5×`)** reveal onto Ollo + the `12.5 m` Wonder Wheel. |
| **P1 · B2 Cold Snap Ice Portal** *(L0 East)* | `(22.00, 0.00, 23.50)` | `x ∈ [18.60, 25.40]`<br>`z ∈ [22.60, 24.40]` | **`3.60 m W × 3.20 m H`**<br>*(icicles strictly `y ≥ 2.55 m`)* | Asymmetric faceted milk-ice arch (`35°` beveled jambs) compressing `4.91 m → 3.20 m`, framing Frostbound outbound and warm Splashworks return. |
| **P2 · B3 Rock Overhang into Matt's Garage / Basalt Workshop** *(L0 Rear-West)* | `(-24.89, 0.00, 34.00)` | `x ∈ [-26.40, -23.30]`<br>`z ∈ [32.44, 35.54]` | **`2.50 m W × 2.40 m H`**<br>*(upgraded from live `2.22 × 2.28 m`)*<br>+ **`3.10 m` bright bypass** `x ∈ [-21.50, -18.40]` | Raises `workshop-passage-site.js` lintel `+12 cm` to `2.40 m`, clears `Science` endcap out of the `2.40 × 2.40 m` North turning square (`z ∈ [35.54, 37.94]`), exposes `3.10 m` bypass before both mouths (`z = 31.2` & `36.8`). `4.91 → 2.40 → 4.91 m` release into Matt's Garage / `Riftwick` / `Sky Forge` / `Calyx Orbit`. |
| **P3 · B4 Goo Spore-Gate Portal** *(L0 West-Mid — First-Stretch)* | `(-17.45, 0.00, 21.80)` | `x ∈ [-19.40, -15.50]`<br>`z ∈ [21.15, 22.45]` | **`2.80 m W × 2.65 m H`**<br>*(translucent lime-over-violet double cap `y = 2.65..4.45`)* | Paired amber Honeycap piers frame the entry into Gloxnor's Sludge Well & Giant Sofubi Blister Wall. Dual bright step-free bypasses: `3.20 m` Center-West aisle (`x ∈ [-12.50, -9.30]`) and `4.32 m` south plaza (`z ∈ [18.18, 22.50]`). |
| **P4 · B5 Split Grins / Tooth-Horror Zipper-Arch** *(L1 Rear-West)* | `(-21.80, 5.40, 24.50)` | `x ∈ [-24.10, -19.50]`<br>`z ∈ [23.60, 25.40]` | **`3.40 m W × 3.10 m H`**<br>*(brass teeth `y ≥ 5.40 + 2.75 m`)* | Preceded by a `2.00 m` horizontal eye-reset mat (`z ∈ [21.60, 23.60]`) from L1 Games into the tooth-horror animatronic zone (`Cabinet 13` / `Jawbox`); cross-floor brass zipper clasp repeats at Lift L1/L2 landings to link L2 `Odd Orchid`. |
| **P5 · B1 Little Wild Living Roof Portal** *(L2 East)* | `(21.50, 10.80, 6.20)` | `x ∈ [18.80, 24.20]`<br>`z ∈ [5.40, 7.00]` | **`4.20 m W × 3.40 m H`**<br>*(vault ribs `y = 14.71..16.74 m`)* | Cypress-and-brass conservatory vault opening from the L2 front landing into `Little Wild` & `Stillgrove`, with hanging articulated lantern seed pods strictly `≥ 3.40 m` above Attic slab. |

---

### Beat 2 — Edible-Looking Alien Botanical Landscape + Indoor Luminous River & Waterfall (Decisions 11 + 12)
Carries the exterior candy meadow, glossy stream (`surroundings.js`), and Starfall Falls (`arrival.js`) continuously across the front glazing (`z = -0.24`) into a **3-storey indoor luminous water & candy-glazed botanical network** with **`0 mm` floor trip hazard**.

1. **Exterior → Interior Botanical Continuity:**
   - Low glossy moss & candy-fern planters outside the glass (`x ∈ [-14.0, -3.6]` & `[+3.6, +18.0]`, `z ∈ [-4.2, -1.2]`, clear of sidewalk & access stalls) echo inside the front glass (`z ∈ [0.15, 3.80]`), climbing the Conservatory Arch jambs (`x = ±1.92`) and hugging front atrium columns `(±10.8, 6.0)` inside their `r ≤ 0.39 m` plinths (`0 mm` aisle loss).
2. **3-Storey Luminous Waterfall — "The Starfall Curtain" (Collision-Verified Clear of Ramp 0):**
   - **L2 Attic Source (`y = 10.804 m`, `0 mm` step):** Flush under-glass Mist-Brook Channel (`1.10 m` wide, `40 mm` flush brass rim) from Stillgrove `(28.2, 10.8, 10.0)` → open canopy court `(21.5, 10.8, 12.5)` → NE Atrium Rim Spill-Basin `(10.20, 10.80, 25.00)`.
   - **Vertical Atrium Cascade:** Drops inside the NE atrium void corner at **`x ∈ [9.80, 10.65], z ∈ [24.20, 25.65], y = 10.80 → 0.00 m`** into a translucent `0.55 m`-radius splash basin (`y = 0.00..0.42 m`, `0` collisions; clears Ramp 0 outer curve by **`+0.43 m` to `+1.66 m`**).
   - **Secondary East Wall Cascade (Full-Floor B2):** `x = 29.20, z ∈ [19.40, 21.60], y = 4.90 → 0.00 m`.
3. **L0 Flush Under-Glass Luminous River (`y = +0.006 m`, `0 mm` step, flat tempered-glass paver bridge):**
   - **East Meltwater Branch (B2):** `(29.0, 0, 20.5) → (22.0, 0, 23.5)` *(Cold Snap Portal)* `→ (10.1, 0, 25.0)` *(NE Basin)*, width `1.40 m`.
   - **Cross-Atrium Bridge Channel:** `(10.1, 0, 25.0) → (0.0, 0, 23.8) → (-10.1, 0, 23.8)` (`1.30 m` north of Wonder Wheel plinth), palette shifting glacial cyan → emerald jade → bioluminescent slime-lime (`#a7eb14`).
   - **West Goo Mushroom Confluence (B4 / First-Stretch):** `(-10.1, 0, 23.8) → (-18.9, 0, 23.5)` *(Gloxnor's Iron Well)* → `0.85 m` under-glass neon-green channel hugging the Honeycap Mushroom Colony (`x ∈ [-21.6, -18.9], z ∈ [22.5, 24.65]`) under Gloxnor's knuckles (`-21.5, 0, 23.8`) toward the Sludge Rover (`-21.8, 0, 24.1`).

---

### Beat 3 — Working Whimsy in View (Kinetic Machinery Within `≤ 250` Local Draws)
All overhead machinery clears **`y ≥ 2.65 m`**, freezes expressively under `prefers-reduced-motion`, and pairs `0`-draw `kit()` static housings with `1–2` instanced/baked animated draws (`floor/mesh-bake.js`).

1. **Transparent Pneumatic Parcel Delivery Tubes (Star Post ↔ Goo/Wonder Works ↔ 3-Storey Atrium Drop):**
   - `y = 3.85..4.40 m`: twin clear tubes (`r = 0.14 m`) launch above Star Post `(-9.60, 3.85, 8.80)` → `(-24.50, 4.10, 8.80)` → north above Goo Terrace (`z = 8.80 → 26.50`) → east across Wonder Works (`x = -24.50 → +10.20, z = 26.50, y = 4.25`) → vertical atrium drop tube beside NE column `(10.20, y = 0.80..15.20, z = 12.60)`. `12` candy-striped parcel capsules in `1` `InstancedMesh` (`2` draws total).
2. **Gloxnor's Neon Sludge Pour into the Goo Mushroom Habitat (L0 First-Stretch Hero Reveal):**
   - Footprint **`x ∈ [-21.60, -18.90], z ∈ [22.50, 24.65]`** (`2.70 × 2.15 m`, `0` live hits). Weathered pipe exits wall at `(-19.60, 3.35, 24.60)` → nozzle `(-19.60, 2.72, 23.45)` over Black Iron Overflow Well (`r = 0.52 m, rim y = 0.92 m`), feeding `14` stepped Honeycap mushrooms (`h = 0.25..1.45 m`) + `structural/goo-wells-kit` (`2` animated draws).
3. **Overhead Sorting Chutes & Clockwork Conveyors (Star Post & Wonder Works):**
   - Star Post Conveyor (`x ∈ [-13.00, -7.20], y = 3.85..4.35 m, z ∈ [7.40, 10.60]`) + Wonder Works Gear/Chute Line (`x ∈ [-14.0, +14.0], y = 4.05..4.55 m, z = 34.0`): `2` instanced draws (`18` parcels + `6` counter-rotating gears).
4. **Giant Blister-Pack Sofubi Collector Wall (29 Active Sofubi Studies; `Waxpool` Parked):**
   - First-Stretch location: **`x ∈ [-23.40, -16.80], z ∈ [24.67, 25.03], y ∈ [0.00, 3.70 m]`** (facing `-Z`, doubling as M58 E–W `opaqueBack` `FS-EW-SofubiWall`). `5` Giant Molded Blister-Pack Arch Frames (`1.24 × 2.35 × 0.42 m` each; expanding to `7` arches on Full-Floor L1 Rear `Vinyl Vault + Odd Squad`) with `1` single baked clear-dome shell + `1–2` batched atlas draws for carded Sofubi (`2–3` draws total).

---

### Beat 4 — Vertical Travel as a Ride (Glass Lantern Lift + Colorful Pair Cave Reveal)

1. **Glass Lantern Lift Theatrical Ring Upgrade (`(6.35, 7.42)`, shaft `x ∈ [5.30, 7.40], z ∈ [6.30, 8.54]`):**
   - *Hard East Clearance:* East-side elements stay strictly **`x ≤ 7.52`** (`+0.18 m` clear of Ramp 0 inner rail `7.70`), while West/North/upper-South bloom to `R = 1.60 m` (`x_min = 4.75`):
     - **Ring 1 (`y = 4.55 m`):** Station Canopy Halo (`16` warm amber bulbs + botanical vines).
     - **Ring 2 (`y = 9.95 m`):** Loop Clockwork & Mint-Glass Prism Ring.
     - **Ring 3 (`y = 14.35 m`):** Attic Crown Starburst framing the `Roof Wheel Express` (`y = 14.55 m`).
     - **Inverse Glass Counterweights:** Twin glowing mint-glass cylinders riding `y_cw = 11.4 - y_car` on West shaft rails (`x = 5.18, z = 7.42 ± 0.72`).
2. **Sculptural Cave Reveal for the Colorful Pair (`Bristlebat` & `Bristlehorn`, with `Flarefox` perched above):**
   - Preserves the canonical L1 Moon Theatre gallery-facing arch (`x = -29.88, y = 5.40 + 0.63..1.22 m, z = 44.19`, `0 mm` route intrusion) AND adds an **L1 Atrium Grotto Sightline** at **`(10.80, 6.20, 15.80)`** (`x ∈ [10.45, 11.35], y ∈ [5.50, 8.20], z ∈ [14.60, 17.00]`, facing `-X` across the open void — unobstructed `9.48 m` diagonal reveal during Glass Lantern Lift ascent!).

---

## 2. Reversible First-Stretch Playable Blockout Spec (`?remodel=1`)

Aligned with `codex/park-draft` Round 1/2 overlay (Station approach → Goo & Sofubi reveal → shared Star Post checkout + overhead scenery; preserving `Stage 03`, `Tumble Yard`, and `Cozy Construct`):

### 2.1 Continuous Walkable First-Stretch (`~58 m`, `0` Collisions, `≥ 2.86 m` Min Aisle)
1. **The Station Arrival & Compression-Reveal (`z = 1.6 → 4.2`):** Spawn `(0, 0, 1.6)` inside **P0 Conservatory Arch** (`3.40 × 2.85 m`) → opens into `18.65 m` Atrium.
2. **Dense Merchandise Approach (`(0, 4.2) → (0, 15.7) → (-15.5, 15.7)`):** `5.30 m` clear past Bolt Crew piers → `3.53–6.02 m` west cross-aisle along `z = 15.70`, with optional north-apron feeder `C1` (`x ∈ [-6.25, -5.80], z ∈ [18.50, 20.00]`, `≥ 276.9 mm` SAT bypass clear).
3. **Sculpted Reveal Plaza (`(-15.5, 15.7) → (-17.5, 21.8) → (-20.2, 20.5)`):** Enters via **P3 Goo Spore-Gate** (`2.80 × 2.65 m`) into the **`4.32 × 6.60 m` Reveal Plaza** (`z ∈ [18.18, 22.50]`) framing **Gloxnor's Neon Sludge Pour + Honeycap Colony** backed by the **`6.60 m` Giant Sofubi Blister Wall** (`+2.86 m` E to Gloop Lab, `+4.32 m` S to Try Me, `+7.11 m` W toward Bubbleform).
4. **Return to Shared Star Post Checkout (`(-17.5, 18.2) → (-11.3, 15.7) → (-9.6, 8.8)`):** `3.85 m` aisle past preserved `Tumble Yard` & `Cozy Construct` into Star Post (accommodating shared multi-vendor checkout facings, e.g. 20 vendors with one snack each) under overhead pneumatic parcel tubes & sorting chutes.
5. **Live Test Traffic Actors:** Active queue on `Express 01 (x = -11.30)` & `Family 02 (x = -7.90)` (with Express's `-59.1 mm` corner fillet widened under `?remodel=1`), opposing cart on `z = 15.70` (`+X` at `z = 16.45` vs inbound `-X` at `z = 14.95`, `1.50 m > 1.47 m` `roomFor`), and stopping shopper at `(-19.80, 0, 21.40)` (`3.22 m` south clear to Try Me).

### 2.2 Verified M58 N–S (`d > w`) & E–W (`w ≥ d`) `opaqueBacks` Baffles (`0` Collisions)

| Baffle ID | Orientation (`visibility.js`) | Center `(x, y, z)` | Dimensions `(w, h, d)` | World Bounds `x × z` | Role |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`FS-NS-TumbleBack`** | **N–S (`d > w`, M58)** | `(-21.92, 1.85, 6.50)` | `(0.36, 3.70, 6.50)` | `[-22.10, -21.74] × [3.25, 9.75]` | Flush backer behind `Tumble Yard`; culls West Backstock from Star Post & Center. |
| **`FS-NS-TryMeBack`** | **N–S (`d > w`, M58)** | `(-22.52, 1.85, 14.60)` | `(0.36, 3.70, 6.50)` | `[-22.70, -22.34] × [11.35, 17.85]` | Flush botanical backer behind `Try Me`; seals West perimeter from Reveal & Star Post. |
| **`FS-NS-EastAtrium`** | **N–S (`d > w`, M58)** | `(10.95, 1.85, 16.00)` | `(0.30, 3.70, 6.10)` | `[10.80, 11.10] × [12.95, 19.05]` | Spans between East Atrium columns `(10.8, 12.6..19.4)`; culls East wing from West First-Stretch & Star Post. |
| **`FS-EW-SofubiWall`** | **E–W (`w ≥ d`)** | `(-20.10, 1.85, 24.85)` | `(6.60, 3.70, 0.36)` | `[-23.40, -16.80] × [24.67, 25.03]` | Doubles as Giant Sofubi Blister Wall + culls `Bubbleworks`, `Science`, and Rear L0 (`z > 25`). |
| **`FS-EW-GooNorth`** | **E–W (`w ≥ d`)** | `(-19.00, 1.85, 29.40)` | `(7.00, 3.70, 0.50)` | `[-22.50, -15.50] × [29.15, 29.65]` | North B4/B3 transition baffle separating Goo Terrace from Basalt Workshop / Matt's Garage. |

### 2.3 Reversible Flat-Module Architecture (`?remodel=1`, `serve.mjs:184` Compliant)
- **Zero subfolders under `floor/`:** add two flat modules:
  - `art-source/shelf-atlas/display-lab/floor/remodel-first-stretch.js` — pure static `buildSite` extension (solids, `kit` parts, `opaqueBack` baffles) gated on `remodel === true`.
  - `art-source/shelf-atlas/display-lab/floor/remodel-first-stretch-live.js` — lazy-imported in `floor/scene-assembly.js` only when `?remodel=1`, driving animated pour/tubes/conveyors/lift rings/test traffic via `moving[]` and `track(obj, 22)`.
- Matched before/after views in `floor/views.js`: `?shot=remodel-entry`, `?shot=remodel-reveal`, `?shot=remodel-checkout`, `?shot=remodel-lift`.

---

## 3. Draw-Call, Triangle & Exterior Trim Budget (Neon Runtime Lane)

| Subsystem | Static `kit()` Draws | Dynamic / Translucent Draws | Notes |
| :--- | :---: | :---: | :--- |
| Beat 1–4 Indoor First-Stretch + Sculptural Beats | `0` | `+14` to `+16` store-wide (`+5` to `+9` local) | Distance-culled (`20–28 m`), `prefers-reduced-motion` safe |
| M58 N–S & E–W `opaqueBacks` Savings | — | **`-30` to `-70+` local draws reclaimed** | Culls opposite wings + rear bays & blocks M57 picks |
| Exterior `surroundings.js` Perf Pass *(Neon Phase 2)* | — | **−15 draws / −281.9k tris deep indoors**; peak outdoor **281.9k → ~146k tris (−48%)** | Indoor portal gate (decoupling `fog.density` from `dome.onBeforeRender`), South/North split, `openEnded` trunks/stems/conifers, `terrain` inside `FAR = 500`, `bank: 6.0` stream polish, freight fog box |
