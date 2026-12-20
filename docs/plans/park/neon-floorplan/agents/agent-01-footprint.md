# Agent 1 — Building Footprint & Vertical Layout

**Role:** Neon Agent 1 (Building Footprint & Vertical Layout)  
**Round:** Round 1 Floor Plan Overhaul (`neon/park-floorplan-overhaul`, base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`)  
**Scope:** 2D Floor Plan & Vertical Section Coordination ONLY (3D blockout, game, assets, and prior studies untouched)  
**Coordinate System:** World metres — `+x` East, `+z` North (top of plan), `+y` Up; Station datum `y = 0.0 m`.

**Evidence Classification Tags Used Throughout:**
- **`[Measured]`** — Directly read or computed from Study 03 source geometry (`plan.mjs`, `world.mjs`, `lands.mjs`, `operations.mjs`, `mobility.mjs`, `navigation.mjs`, `keeper.mjs`, `village.mjs`, `maps.mjs`).
- **`[Calculated]`** — Deterministic geometric, area, volume, slope, clearance, or travel-distance calculation for Candidate A or Candidate B.
- **`[Code Review Required]`** — Life-safety, accessibility, structural, or fire-separation parameter requiring licensed architect/engineer and AHJ (Authority Having Jurisdiction) stamp prior to construction.

---

## 0. Required Reading & Inspection Log

All source evidence was read directly at base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283` before proposing geometry:

1. [Park Review Brief](../../../../../coordination/park-review/README.md) — Round 1 capital-review mandate, nine-agent boundary matrix, and 2D-only stop rule.
2. [Theme Park Visual Design](../../theme-park-visual-design.md) (all 504 lines, §§1–18) — Design brief, squeeze-and-reveal arrival, Tidekeeper vertical story, Devoura/sluice benchmarks, working demand assumptions, and hiding-the-machinery principles.
3. [Connected Worlds](../../connected-worlds.md) — Six walk principles, flush-glass crossing, double-height East canyon vs west gallery over North Hall, and multi-floor sixth-boat staging.
4. [Study 02 Revision Notes](../../revision/README.md) — Earlier `60 × 70 m` station extension tests, `z = 49 / y = +10.8 m` train crossing conflicts, and catalogue reconciliation rules.
5. Study 03 3D Blockout Source:
   - [plan.mjs](../../blockout/plan.mjs) — Exact room coordinates `(x, z, level)`, datums `[0, 8, 16, -6]`, lift coordinates `lifted` & `service`, and train platforms.
   - [world.mjs](../../blockout/world.mjs) — Exact deck slabs (`96 × 108`, `96 × 101`, `96 × 63`, `62 × 108` west wing), `26 × 29 m` atrium void, painted aisle widths (`4.25 m` N–S, `3.84 m` E–W), and non-functional `r = 9 m` ball-marker spiral track (`lines 81–85`).
   - [lands.mjs](../../blockout/lands.mjs) — Exact district pad dimensions (`18.4 × 16.4 m = 301.76 m²`), Grin Theatre wings, and Goo Falls sluice widths.
   - [operations.mjs](../../blockout/operations.mjs) — Exact ops pad (`18.6 × 13.4 m = 249.24 m²`), Star Post checkout (`33 × 18 m = 594 m²`), Air Freight dock (`46 × 25 m = 1,150 m²`, `9.0 m` berth arches, hover tug at `y = 4.88 ± 0.73 m`), and `LOCK` appended staff washroom.
   - [navigation.mjs](../../blockout/navigation.mjs) — Walkable bounds (`canWalk`), Underway clear tunnel dimensions, and 2D SVG map footprint.
   - [mobility.mjs](../../blockout/mobility.mjs) — `1,003 m` Night Circuit spline, `39 × 6.05 m` train platforms, Underway tunnel boxes (`104 × 9 m` + `8 × 28 m`), and lift pads.
   - [keeper.mjs](../../study/keeper.mjs) & [village.mjs](../../study/village.mjs) — Exact vertical elevations of the Tidekeeper show (`world.mjs` translates `spring` by `z = +8 m`): Sixth Boat at `y = 5.95–6.17 m`, Tidekeeper head centered at `y = 9.14 m` (`7.28–11.00 m`), and Floating Village islands/towers at `y = 11.81–14.86 m` with tram wire at `y = 13.64 m`.
6. [Study 03 Map Generator](../../../../../coordination/park-review/study-03/maps.mjs) and [Study 03 Ground Floor Plan Sheet](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png) — Inspected visually; confirmed floating-island room layout, vast dead gaps, south-wall WC overhang, and detached single-storey west wing sprawl.

---

## 1. Exact Study 03 Area, Perimeter & Structural Waste Audit

### 1.1 Measured Floor-by-Floor Geometry `[Measured]`

All areas below are measured directly from Study 03's 3D slab and pad boxes in [world.mjs](../../blockout/world.mjs), [lands.mjs](../../blockout/lands.mjs), [operations.mjs](../../blockout/operations.mjs), and [mobility.mjs](../../blockout/mobility.mjs) (note: `maps.mjs` renders district boxes `0.15 m` wider at `18.55 × 16.4 m = 304.22 m²` and Star Post `1.0 m` deeper at `33 × 19 m = 627 m²`; both are reconciled in footnotes).

| Level & Datum (`y`) | Bounding Envelope (`x × z`) | Atrium Void (`m²`) | Net Gross Floor Area (`m²`) | Programmed Room Pads (`m²`) | Marked Main Aisles (`m²`) | Unprogrammed / Dead Space (`m²`) | Dead Share (`%` of Net Gross) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **L0 Station — Public** (`0.0 m`) | `96 × 108 m` (`x ∈ [-48,+48], z ∈ [0,108]`) | `0` | `10,368.0` | `5,135.4`¹ | `1,810.8`² | `3,421.8` | **33.0%** |
| **L0 Station — West Staff Wing** (`0.0 m`) | `62 × 108 m` (`x ∈ [-110,-48], z ∈ [0,108]`) | `0` | `6,696.0` | `2,735.4`³ | `0.0`⁴ | `3,960.6` | **59.1%** |
| **L1 Loop — Public** (`+8.0 m`) | `96 × 101 m` (`x ∈ [-48,+48], z ∈ [0,101]`) | `754.0` (`26 × 29 m`) | `8,942.0` | `2,846.8`⁵ | `1,751.3`² | `4,343.9` | **48.6%** |
| **L2 Attic — Public** (`+16.0 m`) | `96 × 63 m` (`x ∈ [-48,+48], z ∈ [0,63]`) | `754.0` (`26 × 29 m`) | `5,294.0` | `1,443.0`⁶ | `1,092.3`² | `2,758.7` | **52.1%** |
| **Subtotal Above-Ground** | `158 × 108 m` max ground footprint | `1,508.0` | **`31,300.0`** | **`12,160.5`** | **`4,654.4`** | **`14,485.1`** | **46.3%** |
| **L−1 Underway Tunnel** (`-6.0 m`) | `104 × 9 m` E–W + `8 × 28 m` N–S spur | `0` | `1,148.0`⁷ | `0.0` | `995.3`⁸ | `152.7` (walls/stubs) | 13.3% |
| **Study 03 Total Gross** | — | `1,508.0` | **`32,448.0`**⁷ | **`12,160.5`** | **`5,649.7`** | **`14,637.8`** | **45.1%** |

**Measurement Notes:**
1. L0 Public programmed pads: 13 retail districts (`13 × 18.4 × 16.4 = 3,922.9 m²`), `HELP` + `WC` (`2 × 18.6 × 13.4 = 498.5 m²`), `S1` Star Post (`33 × 18 = 594.0 m²`), `S9` Spring basin (`12 × 10 = 120.0 m²`). Using `maps.mjs` schematic footprints (`18.55 × 16.4`, `S1 33 × 19`, `S9 r = 9.2 m`) increases L0 Public pads by `+209.5 m²` to `5,344.9 m²`, still leaving `3,212.3 m²` (31.0%) dead gap.
2. Painted aisles from `world.mjs` lines 41–48: two N–S avenues (`4.25 m` wide at `x = ±23.5`) plus E–W cross-aisles (`3.84 m` wide at `z = 34, 57, 80`), minus exact intersections.
3. West Staff Wing pads: `DOCK` (`46 × 25 = 1,150.0 m²`), 6 ops pads (`DUG, LOCK, CAFE, PLAY, HUSH, OPS = 6 × 249.24 = 1,495.4 m²`), plus `LOCK` appended staff washroom (`~90.0 m²`).
4. West Staff Wing has zero demarcated aisles in `world.mjs`; even crediting `~1,100 m²` for truck/cart circulation still leaves `~2,860 m²` (42.7%) as pure unprogrammed warehouse emptiness.
5. L1 Loop pads: 7 district pads (`L1, L2, L3, L4, L5, L6, SHOW = 2,112.3 m²`), 2 ops pads (`DIN, REST = 498.5 m²`), plus `SKY` train platform (`39 × 6.05 = 236.0 m²`).
6. L2 Attic pads: 4 district pads (`A1, A2, A3, A4 = 1,207.0 m²`) plus `TREE` train platform (`39 × 6.05 = 236.0 m²`).
7. Underway slab footprint from `mobility.mjs` lines 86–87: `104 × 9 + 8 × 28 - 8 × 1.5` overlap `= 1,148.0 m²` outer concrete box (`1,016 m²` in `navigation.mjs` SVG; the brief cites `~1,080 m²` yielding `~32,372–32,380 m²` gross). All comparisons below use the exact measured `32,448 m²` (`1,148 m²` tunnel) and note the `~32,372 m²` brief baseline explicitly.
8. Net clear walkable tunnel inside `canWalk` (`navigation.mjs` line 12): `101 × 7.76 + 7.8 × 31 - 7.8 × 3.88 = 995.3 m²`.

### 1.2 Study 03 Envelope, Volume & Journey Metrics `[Measured]`

- **Ground Exterior Envelope Perimeter:** `2 × (158 + 108) = 532.0 m` (`408 m` public hall + `232 m` exposed west wing walls sharing a `108 m` party wall). Upper exterior walls add `394 m` (L1) and `318 m` (L2).
- **Conditioned Building Volume:** `208,896 m³` public hall (`[10,368 + 9,696 + 6,048] × 8.0 m`) + `53,568 m³` west staff wing (`6,696 × 8.0 m`, rising to `9.65 m` at `DOCK` signs/arches) + `5,166 m³` tunnel (`1,148 × 4.5 m`) = **`267,630 m³`**.
- **Longest Public Ground Walk:** Main Entry `(0, 0)` to `R2 Crawler Canyon (35, 92)` or `G1 Relay Works (-35, 92)` along orthogonal avenues = **`127.0 m`** (`98.4 m` direct Euclidean; extreme corner-to-corner diagonal = `144.5 m`).
- **Shortest Practical Errand:** Main Entry `(0, 0)` → `S1 Star Post (-30, 17)` → Main Entry `(0, 0)` = **`94.0 m`** Manhattan (**`~76 m`** curved round-trip), with no dedicated direct no-purchase exit lane.
- **Worst-Case Freight Push Distance:** With only 2 public-hall freight lifts centered at `(±23.5, 57)`:
  - To furthest programmed room (`WC` at `(35, 4)`): **`64.5 m`** Manhattan (`46.5 m` to `S1`, `S6`, `R2`, `G1`; average across all 16 L0 rooms = **`36.6 m`**).
  - To extreme public slab corner `(±48, 0)`: **`81.5 m`** Manhattan.
  - Full carton path (`DOCK (-81, 91)` → `OPS Lift (-71, 57)` → `Underway` → `East Lift (+23.5, 57)` → `WC/S6`): **`203.0 m`**.

### 1.3 Critical Structural, Life-Safety & Experience Defects in Study 03 `[Measured]` `[Code Review Required]`

1. **Zero Real Stairs (Fatal Life-Safety Defect):** `world.mjs` and `mobility.mjs` contain **zero** interior or exterior stairs between `0 m`, `+8 m`, `+16 m`, and `-6 m`. If power fails or a fire trips lift recall, visitors on Loop (`+8 m`) and Attic (`+16 m`) and staff in Underway (`-6 m`) have **zero legal means of egress**.
2. **Non-Functional Ramp Marker:** `world.mjs` lines 81–85 render 32 decorative balls (`0.05 m` tall) in a `9.0 m` radius ring on `y = 0.14 m` labeled *"marks a possible future spiral."* At `8.0 m` floor-to-floor, a real ADA 1:12 ramp requires **`96.0 m`** of sloped run plus `10 × 1.8 m = 18.0 m` of landings = **`114.0 m` per floor** (`228 m` total to Attic) — physically impossible on a `9.0 m` radius (`56.5 m` circumference) without double-looping and blocking headroom.
3. **Exposed South-Wall Overhang at The Pond (`WC`):** In `plan.mjs` line 24, `WC` sits at `(35, 4)` with depth `13.4 m` (`z ∈ [-2.7, +10.7]`). **`2.7 m` (`50.2 m²`) of the family restroom slab literally protrudes past the south exterior building wall (`z = 0`)** onto the forecourt!
4. **Detached Single-Storey Staff Sprawl & Acoustic Collision:** The `62 × 108 m` (`6,696 m²`) West Wing spreads 7 rooms across a single giant slab, placing `HUSH Sleep Garden (-95, 60)` only `14 m` south of `DOCK Air Freight (-81, 91)` hover-tug operations (`~85–95 dBA` peak rotor/pallet noise) with zero structural floor separation.
5. **Tidekeeper Vertical Mismatch (Measured from `keeper.mjs` & `village.mjs`):** Because Study 03 forces `8.0 m` floor-to-floor heights:
   - The **Sixth Boat** hovers at `y = 5.95–6.17 m` — stranded **`1.83 m` below the Loop deck (`+8.0 m`)**, hidden beneath the Loop railing edge.
   - The **Floating Village** sits at `y = 11.81–14.86 m` (tram wire at `13.64 m`) — sunken **`2.8–5.8 m` below Attic eye height (`17.65 m`)**, forcing guests on Attic to peer steeply downward over the boxy `26 × 29 m` guardrail instead of looking across into the glowing village.
6. **Single-Point Lift Fragility & Boxy `754 m²` Void:** Only 2 public lifts (`±20, 31`) serve a `96 × 108 m` hall (both clustered south of center; zero lift in the North Hall), while the `26 × 29 m` rectangular void wastes `1,508 m²` of stacked slab area across Loop and Attic without creating a sculpted sightline funnel.

---

## 2. Two Genuinely Different Compact Architectural Candidates

Both candidates obey the shared coordinate system (`+x` East, `+z` North, `+y` Up, Station `y = 0.0 m`), preserve 100% of the 204 sellable stock IDs, 423 active cast entries, all 27 public/crew destinations, and all visual-design benchmarks from [theme-park-visual-design.md](../../theme-park-visual-design.md).

---

### 2.1 Candidate A — "The Stacked Radial Compass" *(Recommended Target)*

**Architectural Thesis:** Replace Study 03's sprawled `96 × 108 m` box + `62 × 108 m` single-storey warehouse with a **sculpted `76 × 84 m` radial hall** organized around a `r = 10.5 m` teardrop Tidekeeper atrium, paired with an **integrated 2-storey stacked West Operations & Crew Wing (`26 × 72 m`)** and a **tight `6.0 m` floor-to-floor vertical stack (`0.0 / +6.0 / +12.0 m`, Roof Apex `+19.5 m`)** fed by a compact `540 m²` H-shaped Service Spine at `-4.5 m`.

#### A.1 Footprint, Vertical Datums & Tidekeeper Alignment `[Calculated]`
- **Ground Footprint:** Public Hall `76 × 84 m` (`x ∈ [-38, +38], z ∈ [0, 84]`, `6,384 m²`) + West Operations Wing `26 × 72 m` (`x ∈ [-64, -38], z ∈ [8, 80]`, `1,872 m²`) = **`8,256 m²`** (**`-51.6%`** vs Study 03's `17,064 m²`).
- **Level Datums (6.0 m floor-to-floor):**
  - `L−1 Service Spine`: `y = -4.50 m` (`3.80 m` clear ceiling, `0.70 m` transfer slab/MEP plenum).
  - `L0 Station`: `y = 0.00 m` (`5.40 m` typical clear ceiling; **`2.90 m` sculpted rock compression soffit** at entry `z ∈ [0, 10]` hiding the Tidekeeper's face before releasing into the **`18.50 m` clear central atrium**!).
  - `L1 Loop`: `y = +6.00 m` (`5.40 m` typical clear ceiling; steps back at `z = 80` and carves out a **`24 × 22 m = 528 m²` Double-Height Ride-On Canyon Void** at NE `x ∈ [+14, +38], z ∈ [58, 80]` directly over `R2/R3` with `11.5 m` clear height to roof!).
  - `L2 Attic`: `y = +12.00 m` (`5.20 m` perimeter clear rising to **`+19.50 m` apex** over the atrium skylight dome; steps back cleanly to `z ∈ [0, 58]` to align structurally with the north core line and open clerestory skylights over North Hall).
- **Measured Tidekeeper Vertical Payoff:** Compacting `8.0 m → 6.0 m` floor-to-floor aligns the built architecture with the actual 3D show coordinates in [keeper.mjs](../../study/keeper.mjs) & [village.mjs](../../study/village.mjs):
  - At **L0 (`0.0 m`)**: Entry soffit at `2.90 m` masks Tidekeeper's head (`7.28–11.00 m`) until guests step past `z = 10 m` into the `18.5 m` atrium reveal.
  - At **L1 (`+6.0 m`)**: The **Sixth Boat (`y = 6.17 m`)** glides literally at Loop handrail height right beside guests (`7.65 m` standing eye, `6.95 m` cart eye), with the Tidekeeper's face rising dramatically above.
  - At **L2 (`+12.0 m`)**: The **Floating Village (`y = 11.81–14.86 m`, tram wire `13.64 m`)** sits directly at Attic eye level (`13.65 m`), transforming a steep downward peer into an eye-level threshold view across the village rooftops!
- **2-Storey Stacked West Operations & Quiet Crew Wing (`x ∈ [-64, -38], z ∈ [8, 80]`):**
  - **L0 (`0.0 m`, `1,872 m²`):**
    * North Double-Height Air Freight Bay (`z ∈ [56, 80]`, `26 × 24 m = 624 m²`, **`10.5 m` clear height** — NO L1 slab above so the `9.0 m` berth arches and `y = 5.6 m` hover tug operate without overhead conflict!).
    * Central Unpacking / Scan / Sort / Quarantine / OPS (`z ∈ [32, 56]`, `26 × 24 m = 624 m²`, `5.4 m` clear), feeding `FL-OPS` (`-41, 42`) down to the `-4.5 m` H-Spine.
    * South Drive Up & Go (DUG) + Ambient/Chilled/Frozen Rooms + Covered 8-Bay Dispatch (`z ∈ [8, 32]`, `26 × 24 m = 624 m²`, `5.4 m` clear), discharging straight south to the 8 pickup bays (`z ∈ [-8, +4]`).
  - **L1 (`+6.0 m`, `1,248 m²`, `z ∈ [8, 56]` ONLY — acoustically separated from North Air Freight by a 2-hour STC-65 masonry/insulated wall at `z = 56`):**
    * Quiet South End (`z ∈ [8, 22]`, `364 m²`): **Sleep Garden, Quiet Pods & Nursing Care** — positioned `34 m` south of Air Freight and one full structural concrete deck above DUG!
    * South-Central (`z ∈ [22, 34]`, `312 m²`): **144+ Lockers (3 sizes), Showers, Accessible WC & Changing Benches** + dedicated Staff Entry Stair (`ST-CRW` at `-60.5, 11.0`).
    * North-Central (`z ∈ [34, 46]`, `312 m²`): **Free Zero-Suffering Crew Kitchen, Hydration & Dish Return** (direct vertical supply via `FL-OPS` at `-41, 42`!).
    * North (`z ∈ [46, 56]`, `260 m²`): **Crew Lounge, Table Tennis, Staff Arcade, Briefing Room & Performer Green Room / Costume Laundry** (direct backstage corridor door into `L1 Grin Theatre` & `SHOW Midway` at `x = -38`!).

#### A.2 Sculpted Atrium Void & Real Structural ADA Spiral Promenade Ramp `[Calculated]` `[Code Review Required]`
- **Inner Atrium Sky Void:** Centered at `(0.0, 28.0)` — sculpted oval/teardrop with inner radius `r_in = 10.5 m` (`346.4 m²` core circle + `19.6 m²` sculpted north water-drop prow toward `z = 39.7 m` = **`366.0 m²`** clear open sky eye, **`-51.5%`** vs Study 03's boxy `754 m²` hole!).
- **Ramp Structural Annulus:** Wraps the atrium eye from `r_in = 10.5 m` to `r_out = 13.3 m` (`2.80 m` gross structural width = **`2.60 m` clear width** between handrails + `2 × 0.10 m` parapet/curb, allowing two `0.90 m` hover carts to pass with `0.80 m` margin). Centerline radius `R_c = 11.90 m` (exact 360° circumference `= 74.77 m`).
  - Structural slab cutout on L1 and L2 = `366.0 m²` open sky eye + `190.0 m²` sloped ramp annulus = `556.0 m²` cutout (the `190.0 m²` ramp deck counts as active vertical circulation per flight, NOT dead void!).
- **Exact Segment-by-Segment Geometry (100% ADA 2010 §405 Compliant: Max 1:12.0 slope, max `0.75 m` rise per run, level landings `≥ 1.96 m` > `1.80 m` spec, structural deck thickness `0.45 m`):**
  - **Flight 1 (`L0 0.00 m → L1 +6.00 m`, total centerline path `86.27 m` — `72.00 m` sloped @ 1:12.0 + `14.27 m` level landings — 25% shorter than Study 03's `8.0 m` height would require!):**
    1. *West-South Tangent Launch:* Starts on L0 Plaza at `(-11.9, 16.5, y = 0.00 m)`, rises north along `x = -11.9` via Run 1 (`9.00 m` @ 1:12 → `y = +0.75 m`) + Landing 1 (`2.50 m` level) to ring entry `(-11.9, 28.0, y = +0.75 m)`. Passes beneath the L1 slab rim (`z = 22.06 m`, soffit `y = 5.50 m`) at `y = +0.46 m` → **`5.04 m` clear headroom**.
    2. *360° Clockwise Helix (`74.77 m` along `R_c = 11.9 m` around `(0, 28)`):* 7 runs × `9.00 m` @ 1:12 (`+5.25 m` rise) + 6 intermediate level landings × `1.96 m` (`11.77 m`). Sweeps North `(0, 39.9, +2.06 m)` → East `(+11.9, 28.0, +3.38 m)` → South `(0, 16.1, +4.69 m)` → arrives at **L1 West Landing** `(-11.9, 28.0, y = +6.00 m)` directly above its own entry (`y = +0.75 m` → `5.25 - 0.45` = **`4.80 m` clear headroom**), connecting west via a `3.2 m` wide level bridge onto the L1 West Concourse `(-15.5, 28.0, +6.00 m)`.
  - **Flight 2 (`L1 +6.00 m → L2 +12.00 m`, 180° azimuth offset to eliminate L1 landing collision):**
    1. *East-South Tangent Launch:* Starts on L1 East Overlook at `(+11.9, 16.5, y = +6.00 m)` (right beside East Lantern Lift `PL-E`), rises north via Run 1 (`9.00 m` @ 1:12 → `y = +6.75 m`) + Landing 1 (`2.50 m` level) to ring entry `(+11.9, 28.0, y = +6.75 m)`. Passes beneath L2 slab rim (`z = 22.06 m`, soffit `y = 11.50 m`) at `y = +6.46 m` → **`5.04 m` clear headroom**.
    2. *360° Clockwise Helix (`74.77 m` along `R_c = 11.9 m`):* Sweeps South `(0, 16.1, +8.06 m)` → West `(-11.9, 28.0, +9.38 m)` → North `(0, 39.9, +10.69 m)` → arrives at **L2 East Landing** `(+11.9, 28.0, y = +12.00 m)` (`4.80 m` clear over its own entry), bridging east onto L2 East Concourse `(+15.5, 28.0, +12.00 m)`.
  - **Inter-Flight Headroom Verification Across All 360°:** Because Flight 2 starts `180°` opposite Flight 1 and spirals in the same clockwise direction, the minimum vertical center-to-center separation at ANY azimuth `θ ∈ [0°, 360°)` is `3.375 m` (at `θ = 0°` East and `θ = 180°` West). Subtracting `0.45 m` structural steel/concrete ramp deck yields **`2.925 m` minimum clear headroom everywhere** — exceeding the `2.40 m` IBC/ADA minimum by `0.525 m`!

#### A.3 Vertical Transport, 4 Fire-Egress Stairs & 4+1 Freight Lifts (Zero-Clash Verified) `[Calculated]` `[Code Review Required]`
Every vertical shaft below was 3D clash-tested across `L−1`, `L0`, `L1` (against both the `r = 13.3 m` Atrium cutout and the NE `24 × 22 m` Double-Height Canyon void), and `L2` (`z ≤ 58 m`): **0 clashes**.

1. **3 Public Passenger Lifts (`3.2 × 3.0 m` shaft = `9.6 m²` each; `2.2 × 2.0 m` cab fits 2 hover carts + 4 guests; serve `L0, L1, L2`):**
   - `PL-W` (`-16.5, 28.0`) & `PL-E` (`+16.5, 28.0`): Dual Lantern Lifts flanking the Atrium concourse.
   - `PL-N` (`0.0, 54.0`): North Canyon / Orchard Lift — gives direct vertical access to North Hall (`G1/GX/R1/R2`), `SKY` Loop platform, and `TREE` Attic platform so any single lift outage never bottlenecks the store!
2. **4 Enclosed 2-Hour Fire-Egress Stair Cores (`6.4 × 3.6 m` = `23.04 m²` each, `1.22 m` clear scissor/dog-leg flights + accessible Area of Refuge) + 1 Dedicated Crew Stair (`ST-CRW`):**
   - `ST-SW` (`-24.0, 5.0`, `L0–L2`) & `ST-SE` (`+24.0, 5.0`, `L0–L2`): Discharge directly south to exterior forecourt (`z = 0`).
   - `ST-NW` (`-27.0, 54.5`, `L−1–L2`) & `ST-NE` (`+10.5, 54.5`, `L−1–L2`): Clear south of the L1 Canyon void (`z_max = 56.3 < 58.0`) and inside L2 Attic (`z ≤ 58.0`); discharge to exterior grade at L0 via dedicated 2-hour fire-rated exit passageways.
   - `ST-CRW` (`-60.5, 11.0`, `L0–L1`): Dedicated West Crew Wing 2-hour exit stair discharging directly outdoors.
   - **Verified Maximum Travel Distance (with L0 Main Entry `(0, 0)` + 2 North grade exit doors `(±18, 84)`):**
     * **L0 Station:** `33.1 m` Euclidean / **`45.0 m`** strict Manhattan (`≤ 45.0 m` sprinklered target!).
     * **L1 Loop:** `33.1 m` Euclidean / **`45.0 m`** strict Manhattan (`≤ 45.0 m`!).
     * **L2 Attic:** `33.1 m` Euclidean / **`45.0 m`** strict Manhattan (`≤ 45.0 m`!).
3. **4 Dedicated Public-Hall Freight Lifts (`3.4 × 3.6 m` = `12.24 m²` each; 2-pallet / 2-pick-cart capacity; ALL 4 serve `L−1, L0, L1, L2`) + `FL-OPS` (`-41.0, 42.0`, `L−1, L0, L1`):**
   - `FL-SW` (`-20.0, 18.0`), `FL-SE` (`+20.0, 18.0`), `FL-NW` (`-20.0, 54.5`), `FL-NE` (`+18.0, 54.5` — sits `1.7 m` clear south of L1 Canyon void, right behind `L4 Sky Canteen` kitchen and `A4 High Orchard`!).
   - **Max Room-Center Stocking Push Distance:** Cut from **`64.5 m`** (Study 03) down to **`29.5 m`** (**`-54.3%` reduction**; average push cut from `36.6 m` to `18.7 m`, `-49.0%`).
   - **Compact `-4.5 m` H-Shaped Service Spine (`540.0 m²` exact):**
     * E–W Main Trunk (`z ∈ [40.0, 44.0]`, `x ∈ [-43, +20]`, `63 × 4.0 m = 252.0 m²`, running `1.5 m` clear north of the Atrium Spring footing).
     * West N–S Bar (`x ∈ [-21.8, -18.2]`, `z ∈ [16.2, 56.3]`, net `130.0 m²`) connecting `FL-SW` and `FL-NW`.
     * East N–S Bar (`x ∈ [+17.2, +20.8]`, `z ∈ [16.2, 56.3]`, net `130.0 m²`) connecting `FL-SE` and `FL-NE`.
     * West `FL-OPS` Drop & Turn Pocket (`-41, 42`, `28.0 m²`).

---

### 2.2 Candidate B — "The Stepped Mountain Terraces" *(Alternative Topology)*

**Architectural Thesis:** A genuinely different, wider East–West massing (`88 × 70 m`) that hugs the mountain slope with **terraced south-to-north floor setbacks (`70 m → 60 m → 48 m`)**, eliminates basement excavation altogether via a **grade-level buried berm service corridor** along the north rock face, uses a **`6.5 m` floor-to-floor module (`0.0 / +6.5 / +13.0 m`)** with a **split-level `+3.25 m` Mezzanine Overlook**, and houses operations in a **single-storey `28 × 66 m` West Operations Bar**.

#### B.1 Footprint, Terraces & Zero-Basement Logistics `[Calculated]`
- **Ground Footprint:** Public Hall `88 × 70 m` (`x ∈ [-44, +44], z ∈ [0, 70]`, `6,160 m²`) + North Berm Grade Service Corridor (`x ∈ [-44, +44], z ∈ [70, 75]`, `440 m²`) + Single-Storey West Operations Bar (`x ∈ [-72, -44], z ∈ [4, 70]`, `1,848 m²`) = **`8,448 m²`** (`-50.5%` vs Study 03).
- **Stepped Terraces (`6.5 m` floor-to-floor, Roof `+19.5 m`):**
  - `L0 Station` (`0.0 m`): `88 × 70 m` (`6,160 m²` public).
  - `Split-Level Mezzanine Overlook` (`+3.25 m`): `32 × 8 m` (`256 m²`) perched along the north canyon edge (`x ∈ [-16, +16], z ∈ [60, 68]`), reached via a short `1:12` split-ramp off the main switchback, giving an intermediate vantage over Ride-On Canyon and the Tidekeeper spring.
  - `L1 Loop` (`+6.5 m`): `88 × 60 m` (`z ∈ [0, 60]`, stepped back `10 m` on North to form an outdoor-feeling planted cliff terrace!). Bounding `5,280 m²` minus `283 m²` oval void (`19 × 19 m`) minus `240 m²` switchback ramp well + `240 m²` ramp deck = **`4,997 m²`**.
  - `L2 Attic` (`+13.0 m`): `88 × 48 m` (`z ∈ [0, 48]`, stepped back `12 m` further from L1, `22 m` from L0, framing direct mountain vistas!). Bounding `4,224 m²` minus `523 m²` void/ramp cutout + `240 m²` ramp deck = **`3,941 m²`**.
  - **Total Gross Floor Area:** `8,448 + 256 + 4,997 + 3,941` = **`17,642 m²`** (`-45.6%` vs Study 03), Conditioned Volume = **`117,524 m³`** (`-56.1%`), Ground Perimeter = **`382 m`**.
- **Vertical Circulation (`6.5 m` rise per floor):**
  - **Linear Switchback ADA Ramp (1:12.0):** Rising `6.5 m` requires `9` runs (`78.0 m` sloped) + `8 × 1.8 m` landings (`14.4 m`) = **`92.4 m` per floor** (`184.8 m` to Attic — `6.1 m` longer per floor than Candidate A's spiral). Placed as a dramatic 2-leg glazed mountain switchback along the central-north spine (`2.6 m` clear width, `240 m²` per flight).
  - **3 Public Lifts:** `(-20, 26)`, `(+20, 26)`, `(0, 45)`.
  - **4 Fire-Egress Stairs:** `(-38, 8)`, `(+38, 8)`, `(-36, 44)`, `(+36, 44)` (max Manhattan travel on L1/L2 `44.0 m`, passing `≤ 45 m`).
  - **Zero-Basement Perimeter Freight:** 4 perimeter freight lifts (`FL-NW (-42, 66)`, `FL-NE (+42, 66)`, `FL-SW (-42, 18)`, `FL-SE (+42, 18)` — note: `FL-SE` requires an east-side exterior berm spur or crossing the south hall after hours, and North lifts stop at L0/L1 because L2 steps back to `z = 48`!). Max room-center push = **`42.0 m`** (only `-34.9%` vs Study 03, failing the `>50%` target).

#### B.2 Honest Weaknesses Discovered During Candidate B Sizing `[Calculated]`
1. **Single-Storey West Bar Overcrowding:** Fitting Air Freight (`4` hover berths + `5` benches), OPS/Quarantine, DUG (`3` temp zones), AND the entire Crew Wing (144 lockers, showers, kitchen, lounge, sleep garden) inside `28 × 66 m = 1,848 m²` on ONE floor forces a `~887 m²` deficit compared to Study 03's `2,735 m²` operational pads! Either Air Freight berths are pushed uncovered outdoors (exposing stock to weather) or the Crew Wing is crushed to `<700 m²` with Sleep Garden still adjacent to dock noise.
2. **Perimeter-Only Freight Lifts Hurt Stocking:** Eliminating the `-4.5 m` tunnel saves `~\$2.2–\$3.0 M` excavation capex, but pushing freight lifts to the outer `x = ±42 m` perimeter increases max stocking push by `+42%` over Candidate A (`42.0 m` vs `29.5 m`), and the `z = 48` Attic setback orphans the two North freight lifts below Attic.
3. **Wider E–W Walk & Weaker Tidekeeper Wrap:** The `88 m` E–W width flattens the radial compass into a wide shopping-mall bar, and a linear switchback ramp loses the 360° cinematic wrap around the Tidekeeper's rising boat.

---

## 3. Side-by-Side Quantitative Comparison & Tradeoff Analysis

### 3.1 Master Quantitative Comparison Table

| Metric | Study 03 Baseline `[Measured]` | Candidate A: Stacked Radial Compass `[Calculated]` *(Recommended)* | Candidate B: Stepped Mountain Terraces `[Calculated]` | Cand A vs Study 03 |
| --- | ---: | ---: | ---: | ---: |
| **Ground Footprint (Total)** | `17,064 m²` (`10,368` pub + `6,696` staff) | **`8,256 m²`** (`6,384` pub + `1,872` ops) | `8,448 m²` (`6,160` pub + `1,848` ops + `440` berm) | **`-51.6%`** |
| **Total Gross Floor Area (GFA)** | `32,448 m²` (`~32,372` brief est.) | **`19,272 m²`** | `17,642 m²` | **`-40.6%`** |
| **Usable Program Area** | `12,161 m²` (`37.5%` of GFA) | **`11,920 m²`** (`61.9%` of GFA) | `10,560 m²` (`59.9%` of GFA) | `-2.0%` *(richer densification)* |
| **Circulation, Ramp & Queues** | `5,650 m²` (`17.4%` — aisles + tunnel only) | **`5,638 m²`** (`29.3%` — incl. `380 m²` real ramp + bypasses) | `5,328 m²` (`30.2%` — incl. `480 m²` ramp) | `-0.2%` *(real vertical circ)* |
| **Cores, Stairs, Lifts & BOH** | `0 m²` stairs / `~85 m²` lift pads (`0.3%`) | **`1,094 m²`** (`5.7%` — 5 stairs, 8 lifts, staging, MEP) | `1,014 m²` (`5.7%`) | **`+1,009 m²`** *(code-compliant)* |
| **Unprogrammed / Wasted Space** | `14,638 m²` (**`45.1%`**; `14,485 m²` above-ground) | **`620 m²`** (**`3.2%`** intentional flex/expansion reserve) | `740 m²` (`4.2%` flex reserve) | **`-95.8%`** |
| **Recovered Space vs Study 03** | Baseline (`0 m²`) | **`14,485 m²` reconciled** (`13,176` cut + `1,309` reinvested) | `14,806 m²` GFA cut (ops squeezed) | **100% accounted** |
| **Exterior Ground Perimeter** | `532.0 m` (`158 × 108 m`) | **`372.0 m`** (`102 × 84 m` stepped) | `382.0 m` (`116 × 75 m` stepped) | **`-30.1%`** |
| **Conditioned Building Volume** | `267,630 m³` | **`126,948 m³`** | `117,524 m³` | **`-52.6%`** |
| **Floor-to-Floor Heights** | `8.0 m` (`0 / +8 / +16 / -6 m`) | **`6.0 m`** (`0 / +6 / +12 / -4.5 m`, apex `+19.5 m`) | `6.5 m` (`0 / +3.25 / +6.5 / +13.0 m`, no bsmt) | **`-25.0%` height** |
| **Atrium Open Void (per upper flr)** | `754 m²` (`26 × 29 m` box) | **`366 m²`** (`r = 10.5 m` teardrop; `+190 m²` ramp annulus) | `283 m²` (`19 × 19 m` oval; `+240 m²` ramp well) | **`-51.5%` void** |
| **Max Public Walk (Entry → R2)** | `127.0 m` orth (`98.4 m` direct) | **`87.6 m`** radial/aisle (`79.1 m` direct) | `86.0 m` aisle (`71.7 m` direct) | **`-31.0%`** |
| **Shortest Errand (Entry→Tills→Out)** | `~76 m` (`94 m` orth, no direct exit) | **`32.0 m`** round-trip (w/ dedicated no-buy exit) | `37.0 m` round-trip | **`-57.9%`** |
| **ADA Ramp Run & Grade (per floor)** | Non-functional `r = 9 m` ball marker | **`72.0 m` sloped (`86.3 m` w/ landings) @ 1:12.0** | `78.0 m` sloped (`92.4 m` w/ landings) @ 1:12.0 | **Real vs Fake** |
| **Public Lifts / Freight Lifts** | `2` public / `2` hall + `2` wing freight | **`3` public / `4` hall + `1` ops freight** | `3` public / `4` perimeter freight | **`+1` pub / `+2` hall** |
| **Max Freight Push (Room Center)** | `64.5 m` (`36.6 m` avg; `81.5 m` corner) | **`29.5 m`** (`18.7 m` avg; `41.0 m` corner) | `42.0 m` (`25.4 m` avg) | **`-54.3%`** |
| **Fire-Egress Stairs & Max Travel** | **`0` stairs** (Unbuildable / Illegal) | **`4` public + `1` crew (`≤ 45.0 m` Manhattan)** | `4` public + `1` crew (`≤ 44.0 m` Manhattan) | **Code Compliant** |
| **Structural Span Efficiency** | `18.5 m` irregular grid, detached wing | **Regular `9.5 × 9.5 m` / `8.0 m` bay grid**; stacked walls | Good E–W grid, but 2 setback transfer lines | **High** |

### 3.2 Exact Recovered Area Reconciliation — Where Every Recovered `m²` Goes (Candidate A) `[Calculated]`

Study 03 carried **`14,485.1 m²`** of unprogrammed above-ground dead gaps (`3,421.8 m²` L0 public + `3,960.6 m²` L0 staff + `4,343.9 m²` L1 Loop + `2,758.7 m²` L2 Attic). Candidate A eliminates or converts **100.0% (`14,485 m²`)** into two transparent buckets:

1. **Permanent Capital Footprint Elimination (`13,176 m²` removed from building shell — `-40.6%` GFA, `-52.6%` HVAC volume):**
   - Collapsing detached `62 × 108 m` single-storey staff sprawl (`6,696 m²`) into 2-storey stacked West Wing (`1,872 + 1,248 = 3,120 m²`): **`-3,576 m²`**
   - Compacting L0 Public Hall from `96 × 108 m` (`10,368 m²`) to `76 × 84 m` (`6,384 m²`): **`-3,984 m²`**
   - Compacting L1 Loop from `8,942 m²` to `5,186 m²` (including carving the `528 m²` sculpted Double-Height Ride-On Canyon void): **`-3,756 m²`**
   - Compacting L2 Attic from `5,294 m²` to `4,042 m²` (while simultaneously expanding `A1–A4` themed program by `+1,133 m²` over Study 03's cramped pads!): **`-1,252 m²`**
   - Shrinking Underway from `1,148 m²` (`-6.0 m`) to the `540 m²` H-Spine (`-4.5 m`): **`-608 m²`**
   - *Subtotal Eliminated:* `3,576 + 3,984 + 3,756 + 1,252 + 608` = **`13,176 m²`** (`32,448 - 19,272 = 13,176 m²` exact).

2. **Reinvested Inside the `19,272 m²` Envelope into Missing Life-Safety & Experience Space (`1,309 m²`):**
   - Real 2-storey structural ADA spiral ramp decks (Flight 1 `190 m²` + Flight 2 `190 m²`): **`+380 m²`**
   - 4 public 2-hour fire-egress stair cores + 1 crew stair + L0 fire-rated exit passageways (Study 03 had `0 m²`!): **`+368 m²`**
   - 3rd Public Passenger Lift (`PL-N`), 2 additional hall freight lifts (`FL-SW/SE/NW/NE` + `FL-OPS`), and recessed cart staging alcoves: **`+186 m²`**
   - Dedicated spectator pockets, cart parking bays, Grin Theatre `4.0 m` quiet bypass, Goo Falls dry bypass, and Tidekeeper seating ring: **`+375 m²`**
   - *Subtotal Reinvested:* `380 + 368 + 186 + 375` = **`1,309 m²`**.

**Check:** `13,176 m² + 1,309 m²` = **`14,485 m²` (`100.0%` of Study 03 above-ground dead space accounted for!)**.

### 3.3 Explicit Capital & Experience Tradeoff Analysis

| Decision Tradeoff | Candidate A (Stacked Radial Compass) | Candidate B (Stepped Mountain Terraces) | Committee Verdict |
| --- | --- | --- | --- |
| **Underground Excavation vs Stocking Speed** | Keeps a `540 m²` `-4.5 m` H-Spine (cuts excavation `-53%` vs Study 03's `1,148 m²` `-6.0 m` tunnel) to place 4 freight lifts at interior quarter-points → cuts max shelf push **`-54.3%` (`29.5 m`)** and keeps 100% of freight off guest aisles. | Eliminates basement entirely (`~\$2.2–\$3.0 M` civil capex savings), but forces perimeter lifts (`42.0 m` push) and leaves Attic north unserved by North lifts. | **Choose A:** A `540 m²` shallow (`-4.5 m`) spine pays back rapidly in labor savings and guest safety during show releases. |
| **2-Storey Stacked West Wing vs Single-Storey Bar** | Adds one structural slab (`1,248 m²` at `+6.0 m`) over south ops → delivers `3,120 m²` total ops/crew capacity on `1,872 m²` ground, keeping `10.5 m` clear height for Air Freight and isolating the Sleep Garden `34 m` away + 1 floor up. | Single-storey `1,848 m²` bar saves structural steel, but suffers an `~887 m²` capacity crunch and leaves Sleep Garden acoustically exposed to freight tugs. | **Choose A:** Meets the *"A shift worth working"* brief without exterior sprawl. |
| **`6.0 m` vs `6.5 m` Floor-to-Floor** | `6.0 m` aligns Sixth Boat (`6.17 m`) with Loop (`+6.0 m`) and Floating Village (`11.8–14.9 m`) with Attic (`+12.0 m`), cuts ADA ramp run `6.1 m`/floor vs B (`24 m`/floor vs Study 03), and retains `5.4 m` clear heights (`18.5 m` atrium, `11.5 m` canyon). | `6.5 m` provides slightly taller flat ceilings (`5.9 m`) and supports a `+3.25 m` split mezzanine, but pushes Attic slightly above the village (`13.0 m`) and stretches ramps to `92.4 m`/floor. | **Choose A:** Superior Tidekeeper sightlines and shorter vertical journeys. |

---

## 4. Annotated Coordinate Zone Envelope Table — Candidate A *(Recommended)*

All coordinates in world metres (`+x` East, `+z` North, `+y` Up, Station `y = 0.0 m`). Ceiling height `ceiling_h` is **clear height** beneath structure/MEP unless noted.

### 4.1 Primary Floor Plates & Sculpted Voids `[Calculated]`

| Zone ID | Level & Name | `x_min` | `x_max` | `z_min` | `z_max` | `y` (`m`) | `ceiling_h` (`m`) | Area (`m²`) | Structural & Functional Notes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `FP-L-1` | L−1 Service H-Spine | `-43.0` | `+20.8` | `+16.2` | `+56.3` | `-4.5` | `3.8` | `540.0` | H-shaped: E–W trunk `63×4.0` (`z:40–44`) + W/E bars (`x:-20,+19`) + `FL-OPS` drop bay |
| `FP-L0-PUB` | L0 Station Public Hall | `-38.0` | `+38.0` | `0.0` | `+84.0` | `0.0` | `5.4`¹ | `6,384.0` | ¹Entry squeeze `z:0–10` = `2.9 m` rock soffit; Atrium `18.5 m`; NE Canyon `11.5 m` |
| `FP-L0-DOCK` | L0 West Air Freight Bay | `-64.0` | `-38.0` | `+56.0` | `+80.0` | `0.0` | `10.5` | `624.0` | Double-height hover-tug bay (`4` berths); NO L1 slab overhead |
| `FP-L0-OPS` | L0 West Unpack/OPS/DUG | `-64.0` | `-38.0` | `+8.0` | `+56.0` | `0.0` | `5.4` | `1,248.0` | North `z:32–56` Unpack/Quarantine/OPS; South `z:8–32` DUG/3-Temp Cold/Dispatch |
| `FP-L1-PUB` | L1 Loop Public Slab (Net) | `-38.0` | `+38.0` | `0.0` | `+80.0` | `+6.0` | `5.4` | `4,996.0` | `6,080` gross minus `556` atrium/ramp cutout minus `528` NE Canyon void (`+190` ramp = `5,186`) |
| `FP-L1-CRW` | L1 West Quiet Crew Wing | `-64.0` | `-38.0` | `+8.0` | `+56.0` | `+6.0` | `5.2` | `1,248.0` | STC-65 wall at `z=56`; Sleep Garden at quiet South end `z:8–22` |
| `FP-L2-PUB` | L2 Attic Public Slab (Net) | `-38.0` | `+38.0` | `0.0` | `+58.0` | `+12.0` | `5.2–7.5` | `3,852.0` | `4,408` gross minus `556` atrium/ramp cutout (`+190` ramp = `4,042`); roof apex `+19.5 m` |
| `VD-ATRIUM` | Central Atrium Sky Eye | `-10.5` | `+10.5` | `+17.5` | `+39.7` | `0.0→19.5` | `18.5` | `366.0` | Sculpted teardrop oval (`r = 10.5 m` circle + north prow) centered at `(0, 28)` |
| `VD-CANYON` | L1 NE Ride-On Canyon Void | `+14.0` | `+38.0` | `+58.0` | `+80.0` | `+6.0→12.0` | `11.5` | `528.0` | Double-height glazed canyon over `R2/R3`; viewed from L1 dining balcony at `x=14, z=58` |

### 4.2 Spiral Promenade Ramp, Lifts & Fire-Egress Stair Cores `[Calculated]` `[Code Review Required]`

| Core ID | Element & Levels Served | `x_min` | `x_max` | `z_min` | `z_max` | `y` Range (`m`) | Min Clear `h` (`m`) | Footprint (`m²`) | Exact Geometric Spec & Clearance Proof |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `RMP-F1` | Spiral Ramp Flight 1 (`L0→L1`) | `-13.3` | `+13.3` | `+14.7` | `+41.3` | `0.0→+6.0` | `2.93` | `190.0` | Tangent launch `(-11.9,16.5→28.0)` + 360° CW ring (`R_c=11.9`); `2.6 m` clear, 1:12, `7` landings `≥1.96 m` |
| `RMP-F2` | Spiral Ramp Flight 2 (`L1→L2`) | `-13.3` | `+13.3` | `+14.7` | `+41.3` | `+6.0→+12.0` | `2.93` | `190.0` | 180° offset East launch `(+11.9,16.5→28.0)` + 360° CW ring; `≥2.925 m` clear over F1 everywhere |
| `PL-W` | West Lantern Lift (`L0–L2`) | `-18.1` | `-14.9` | `+26.5` | `+29.5` | `0.0→+12.0` | `2.6` cab | `9.6` | Center `(-16.5, 28.0)`; 2-cart cab; `3.2 m` clear landing queue west of atrium rim |
| `PL-E` | East Lantern Lift (`L0–L2`) | `+14.9` | `+18.1` | `+26.5` | `+29.5` | `0.0→+12.0` | `2.6` cab | `9.6` | Center `(+16.5, 28.0)`; paired beside Flight 2 ramp launch on L1 |
| `PL-N` | North Canyon Lift (`L0–L2`) | `-1.6` | `+1.6` | `+52.5` | `+55.5` | `0.0→+12.0` | `2.6` cab | `9.6` | Center `(0.0, 54.0)`; direct vertical transfer between North Hall, `SKY`, and `TREE` platforms |
| `FL-SW` | SW Freight Lift (`L−1–L2`) | `-21.7` | `-18.3` | `+16.2` | `+19.8` | `-4.5→+12.0` | `2.8` cab | `12.2` | Center `(-20.0, 18.0)`; serves `S1`, `S3`, `REST`, `A1`; recessed `2.5 m` staging pocket |
| `FL-SE` | SE Freight Lift (`L−1–L2`) | `+18.3` | `+21.7` | `+16.2` | `+19.8` | `-4.5→+12.0` | `2.8` cab | `12.2` | Center `(+20.0, 18.0)`; serves `S6`, `WC`, `HELP`, `SHOW`, `A3`; recessed staging pocket |
| `FL-NW` | NW Freight Lift (`L−1–L2`) | `-21.7` | `-18.3` | `+52.7` | `+56.3` | `-4.5→+12.0` | `2.8` cab | `12.2` | Center `(-20.0, 54.5)`; serves `G1`, `GX`, `S5`, `SD`, `L1`, `L5`, `A2` |
| `FL-NE` | NE Freight Lift (`L−1–L2`) | `+16.3` | `+19.7` | `+52.7` | `+56.3` | `-4.5→+12.0` | `2.8` cab | `12.2` | Center `(+18.0, 54.5)`; `1.7 m` south of L1 Canyon void; serves `R1–R3`, `S8`, `L4/DIN`, `A4` |
| `FL-OPS` | West Wing Ops Lift (`L−1–L1`) | `-42.8` | `-39.2` | `+40.1` | `+43.9` | `-4.5→+6.0` | `2.8` cab | `13.7` | Center `(-41.0, 42.0)`; connects L0 Unpacking/OPS ↔ L−1 H-Spine ↔ L1 Crew Kitchen |
| `ST-SW` | SW Fire Stair Core (`L0–L2`) | `-27.2` | `-20.8` | `+3.2` | `+6.8` | `0.0→+12.0` | `2.4` | `23.0` | Center `(-24.0, 5.0)`; 2-hr enclosure, Area of Refuge; direct South exterior discharge |
| `ST-SE` | SE Fire Stair Core (`L0–L2`) | `+20.8` | `+27.2` | `+3.2` | `+6.8` | `0.0→+12.0` | `2.4` | `23.0` | Center `(+24.0, 5.0)`; 2-hr enclosure, Area of Refuge; direct South exterior discharge |
| `ST-NW` | NW Fire Stair Core (`L−1–L2`) | `-30.2` | `-23.8` | `+52.7` | `+56.3` | `-4.5→+12.0` | `2.4` | `23.0` | Center `(-27.0, 54.5)`; serves Spine + L0–L2; L0 exits west via 2-hr exit passageway |
| `ST-NE` | NE Fire Stair Core (`L−1–L2`) | `+7.3` | `+13.7` | `+52.7` | `+56.3` | `-4.5→+12.0` | `2.4` | `23.0` | Center `(+10.5, 54.5)`; west of Canyon void; L0 exits north via 2-hr exit passageway |
| `ST-CRW` | Crew Wing Fire Stair (`L0–L1`) | `-63.5` | `-57.5` | `+9.3` | `+12.7` | `0.0→+6.0` | `2.4` | `20.4` | Center `(-60.5, 11.0)`; dedicated 2-hr staff entry & egress stair discharging outdoors |

*Note on L0 Exterior Egress:* In addition to the 4 stair cores, L0 provides direct exterior egress via Main Entry `(0, 0)`, Checkout Direct Exit `(-14, 0)`, and two North Hall exterior fire doors at `(-18, 84)` and `(+18, 84)`. `The Pond (WC)` is pulled cleanly inside the south thermal envelope (`z ∈ [1.5, 11.5]`), eliminating Study 03's `2.7 m` exterior wall protrusion.

---

## 5. Hardest Unresolved Boundary Conflicts for Director Escalation

1. **Hover Train Vertical Guideway & Platform Clearance vs Compacted `6.0 m` Deck Stack (Interface: Agent 1 ↔ Agent 6 & Agent 4):**
   - **The Conflict:** Compacting floor-to-floor from `8.0 m` to `6.0 m` (`L0 = 0.0`, `L1 = +6.0`, `L2 = +12.0 m`) brings the `SKY` Loop platform (`z ≈ 76–80`, `y = +6.0 m`) and `TREE` Attic platform (`z ≈ 54–58`, `y = +12.0 m`) `22 m` closer horizontally and `4.0 m` lower vertically than Study 03 (`z = 103/+8 m` and `z = 65/+16 m`). Meanwhile, Study 02 ([revision/README.md](../../revision/README.md)) requires a `3.7 m` vertical + `1.1 m` under-guideway clearance box (`4.8 m` total vertical envelope) and `≤ 9.3%` max track grade.
   - **Why It Matters:** If the Night Circuit enters **inside** the Attic North Wall at `y = +12.0 m, z = 56 m`, its `4.8 m` envelope fits beneath the `+17.2 m` Attic perimeter ceiling (`5.2 m` clear) with only `0.40 m` structural margin — AND the Loop-to-Attic exterior climb (`+6.0 m` vertical rise) requires at least `65–75 m` of exterior loop track at `8–9%` grade (easily achieved around the West/North mountain loop, but its portal cut through the North facade directly impacts `PL-N (0, 54)` and `ST-NE (+10.5, 54.5)`).
   - **Requested Director Ruling:** Confirm with Agent 6 whether the `TREE` Attic platform cantilevers **on the north rim at `z = 56–60 m`** (preserving `PL-N` at `(0, 54)` for a `4 m` transfer!) and whether the guideway enters via a recessed open-air canyon notch rather than piercing the enclosed Attic roof truss.

2. **Long-Span Transfer Girders Over Double-Height Canyon (`24 × 22 m`) & Air Freight Hover Bay (`26 × 24 m`) (Interface: Agent 1 ↔ Agent 8 & Structural):**
   - **The Conflict:** Keeping the NE Ride-On Canyon (`x ∈ [14, 38], z ∈ [58, 80]`) column-free for double-height ride-on trials and keeping the NW Air Freight Bay (`x ∈ [-64, -38], z ∈ [56, 80]`) column-free for `11.6 m`-wide hover tugs requires **`24–26 m` long-span roof trusses** (`1.8–2.2 m` truss depth). In Candidate A, no occupied floor sits above either zone (Attic stops at `z = 58 m`, Crew Wing stops at `z = 56 m`), which avoids heavy floor-bearing transfer girders — **provided** Agent 3 & Agent 7 keep all L2 Attic loads south of `z = 58.0 m` and Agent 9 keeps all L1 Crew Wing loads south of `z = 56.0 m`.
   - **Requested Director Ruling:** Lock the `z = 56.0 m` (West Wing) and `z = 58.0 m` (Attic) structural step-back lines across all nine agents so neither long-span bay is forced to carry an occupied upper floor.

3. **Items Flagged for Licensed Professional Code Review `[Code Review Required]`:**
   - **Atrium Smoke Control & 2-Hour Separation (IBC §404):** The 3-storey open Tidekeeper Atrium (`18.5 m` tall, `366 m²` clear eye + `190 m²` spiral ramp annulus) and 2-storey NE Ride-On Canyon (`528 m²`) require engineered mechanical smoke exhaust (`≥ 6 ACH` or NFPA 92 design fire sizing), automatic sprinkler draft curtains or dedicated smoke baffles at the ramp annulus, and AHJ approval of the open spiral ramp as an accessible route (not counted toward required exit capacity, which is 100% satisfied independently by the 4 enclosed 2-hour stair cores).
   - **L0 Exit Passageways for `ST-NW` & `ST-NE` (IBC §1024):** Because `ST-NW (-27.0, 54.5)` and `ST-NE (+10.5, 54.5)` sit at the Attic north line rather than the L0 north wall (`z = 84`), their L0 ground discharge requires dedicated 2-hour fire-rated horizontal exit passageways (`11 m` west for `ST-NW` to exterior west yard; `28 m` north for `ST-NE` to exterior north wall — or shifting `ST-NE` to the east wall `x = +35.5` if Agent 5 accepts a `48 m` Euclidean / `59 m` Manhattan travel distance from `SKY` platform under IBC `61 m` sprinklered A-2 allowance).
   - **Hover-Tug Hazardous/Aerosol Separation & Structural Live Load:** Air Freight receiving (`L0-DOCK`) requires a 2-hour fire barrier (IBC Table 508.4 Group S-1/F-1 vs Group M/A-2) along `x = -38.0` and `z = +56.0`, plus confirmation of floor live load (`12 kN/m²` pallet racking vs `4.8 kN/m²` retail) on the West Wing slab.
