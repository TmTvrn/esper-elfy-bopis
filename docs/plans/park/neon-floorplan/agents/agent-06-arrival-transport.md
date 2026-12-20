# Neon Agent 6 — Arrival, Landscape & Transport

**Round 1 Floor Plan Overhaul** · Branch `neon/park-floorplan-overhaul` · Base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`  
**Scope:** 2D Site/Floor Plan & Transport Engineering ONLY (no 3D, game, asset, or prior study edits).  
**Coordinate Convention:** World metres, right-handed (`+x` East, `+z` North, `+y` Up). Origin `(0, 0, 0)` at Main Public Entry doors on the south façade (`z = 0`).  
**Compacted Building Envelope (Neon Round 1 Reference):**
- **Public Hall:** `80 × 84 m` (`x ∈ [-40, +40], z ∈ [0, 84]`, `6,720 m²` Station plate; `35.2%` tighter than Study 03's `96 × 108 m` = `10,368 m²`).
- **West Operations Wing:** `44 × 84 m` (`x ∈ [-84, -40], z ∈ [0, 84]`, `3,696 m²`; `44.8%` tighter than Study 03's `62 × 108 m` = `6,696 m²`).
- **Total Ground Plate:** `124 × 84 m` (`10,416 m²` vs. Study 03's `17,064 m²` — **`6,648 m²` (`39.0%`) recovered** for perimeter berms, close mountain rockwork, waterfront cafés, and grade-separated transport!).
- **Vertical Datums:** Underway Service Tunnel `y = -5.0 m` · **Station `y = 0.0 m`** · **Loop `y = +6.0 m`** (`z ∈ [0, 84]`) · **Attic `y = +12.0 m`** (`z ∈ [0, 50]` interior + recessed `TREE` veranda to `z = 52`). Floor-to-floor spacing drops from Study 03's `8.0 m` to **`6.0 m`**, directly enabling comfortable `≤ 6.5%` hover train grades and shorter vertical journeys.

---

## 0. Evidence Inspected

Every geometric measurement, clearance check, and critique below is derived directly from inspecting the following read-only baseline files and renders:

- **Review Charter & Rubric:** [Park Review README](../../../../../coordination/park-review/README.md) · [Theme Park Visual Design](../../theme-park-visual-design.md) (brief, "What the walk should feel like", "Guest trip", "What to test", §§1–18, especially §§2–6) · [Connected Worlds](../../connected-worlds.md) · [BOPIS Floor Plan Revisions](../../../../bopis-floor-plan-revisions.md) ("Perimeter hover train", "Water palettes and the bone ferry", "Sunken Arcade", "Waterfront walk", "Outside the park and the garden cafés")
- **Study 03 Source & Renders:** [Study 03 Plan (`plan.mjs`)](../../blockout/plan.mjs) · [Study 03 Mobility (`mobility.mjs`)](../../blockout/mobility.mjs) · [Study 03 World (`world.mjs`)](../../blockout/world.mjs) · [Study 03 Operations (`operations.mjs`)](../../blockout/operations.mjs) · [Study 03 Navigation (`navigation.mjs`)](../../blockout/navigation.mjs) · [Study 03 Ground Plan Render (`Wonder-Wheel-Plans.png`)](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png) · [Study 03 Train View (`ww-train.jpg`)](../../../../../coordination/park-review/study-03/views/ww-train.jpg)
- **Study 02 & Atlas Surveys:** [Study 02 README](../../revision/README.md) · [Study 02 Rail Script (`rail.py`)](../../revision/rail.py) · [Study 02 Sky Hall Section (`sky.py`)](../../revision/sky.py) · [Study 02 Train Simulation (`train.mjs`)](../../revision/train.mjs) · [Undertow Express Study (`express.md`)](../../revision/express.md) · [Undertow Kinematics (`express.mjs`)](../../revision/express.mjs) · [Site Atlas (`site.md`)](../../atlas/site.md) · [Luna Orbit Survey (`orbit-survey.md`)](../../orbit-survey.md) · [Show Direction (`show.md`)](../../show.md) · [Amenities (`amenities.md`)](../../amenities.md) · [Roof Express Clearance (`train.md`)](../../study/train.md) · [Explore Terrain & Stream Source (`surroundings.js`)](../../../../../art-source/shelf-atlas/display-lab/floor/surroundings.js)

### Key Study 03 Defects Verified Directly from Evidence
1. **Forecourt BOPIS / Guest / Train Collision ([`Wonder-Wheel-Plans.png`](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png) & [`operations.mjs`](../../blockout/operations.mjs#L145-L152)):** Study 03 dumps all 8 Drive Up & Go pickup bays (`x = -86..-54, z = -6`) straight onto the open South Forecourt slab (`z ∈ [-20, 0]`) directly adjacent to Main Entry `(0, 0)` and the `y = 0.0 m` Night Circuit (`z = -18`). Pickup cars, pedestrians from parking (`z = -30`), and the live ground-level hover train collide on one undifferentiated slab.
2. **Open Sightline from Train into The Pond WC ([`ww-train.jpg`](../../../../../coordination/park-review/study-03/views/ww-train.jpg)):** Riding the front coach along `z = -18, y = 0.0 m` looks straight across the right-hand rail into The Pond's unscreened washroom mirrors and `WC / ACCESS / CHANGE` stall doors at `(35, 4)`.
3. **Catastrophic Luna Orbit Reserve Violation & Unbuildable Tight Curve ([`mobility.mjs`](../../blockout/mobility.mjs#L7-L12)):** Numerical sampling of Study 03's Catmull-Rom spline (`1,006.2 m` 3D / `1,003 m` reported) reveals a **`7.1 m` minimum horizontal curve radius** (far below the `18.0 m` minimum for a `21 m` 3-car train), **`8.43%` peak vertical grade**, and a southern return `(68, 11, -57) → (15, 9, -63)` that passes **`5.45 m` from the Luna Orbit center `(34, -68)`** — slicing `14.65 m` straight through the protected `18.0 m` skiff reserve!
4. **Unrealistic `6 s` Dwell ([`mobility.mjs`](../../blockout/mobility.mjs#L71)):** `train.wait = 6` seconds cannot physically unload/board families, mobility devices, and rolling shopping carts on a 3-car train.

---

## 1. Site Approach Separation — Zero Mixed Conflicts

To eliminate Study 03's forecourt collision permanently, the site is reorganized into **four physically separated approaches** fed from the existing west/south road network (`ORBIT 07` West Arterial at `z ≈ -38..-30` and North-West Service Boulevard at `z ≈ +56..+72`), separated by sculpted `4.5–6.0 m` planted berms and grade-separated from the Night Circuit Hover Train (`0` at-grade rail crossings site-wide).

### Master 2D Site Approach Schematic (North ↑ `+z`, East → `+x`)

```text
                           [NORTH-WEST SERVICE BOULEVARD: z=+56..+72, 9.0m 2-way]
                                  |
            +---------------------+--------------------------+
            | (4B) Freight Apron  |                          |       SKY (+6.0m) (0, 90)
            |  x:-112..-84        |    NIGHT CIRCUIT NW      |      [======28m======]
            |  z:+56..+88         |    VIADUCT (+8.2..9.8m)  |      /               \
            |  4 Truck Berths     +====[7.67m headroom!]=====+-----+                 \
            |  + Aerial Tug Pad   |  WEST OPS WING (44x84m)  |     PUBLIC HALL        \  (NE Terrace
            |    (x:-78..-56)     |  x:-84..-40, z:0..84     |     (80x84m)            |  +6.3% climb)
            +--------+------------+  [DOCK]  [OPS]   [HUSH]  |     x:-40..+40          |
                     |            |  [CAFE]  [PLAY]          |     z:0..84             |
            (4A) Crew Lot (18 sp) |  [LOCK]  <-- Crew Entry  |                         |
            x:-108..-86, z:26..48 |   at (-84, +32)          |     TREE (+12.0m)       |==[Starfall
            ======================|  +---6.0m BERM WALL---+  |     [==28m==(0,52)]=====+===Portal]===+
            === 6.0m SOUND WALL ==|  [DUG Hub x:-84..-62] |  |     Spring (0,26)       |             |
            +---------------------+  z:0..22              |  |     Lifts (-18,+18,28)  |  RAIL (0m)  |
            | (3) WEST-SOUTH      |                       |  |     [S1]  [HELP] [WC*]  |  (+56,+26)  |
            | BOPIS 8-BAY CANOPY  +-----------------------+--+-----+------||-----------+  [28m N-S]  |
            | x:-106..-84         |  [Optional +6.0m Deck]   |     | MAIN ENTRY (0,0)  |  (Veranda)  |
            | z:-18..+22          |  x:-68..-36, z:-30..-2   |     |                   |             |
            | + 3.6m Bypass Lane  |  (+10 pub / +12 crew)    |   4.5m    (1) GUEST MOTOR COURT       |
            | + 3 Hold Bays       |                          |   BERM    x:-34..+36, z:-30..-8       |
            +----------+----------+                          |   x:-42   39 Ground + Kiss&Ride       |
                       |                                     |           + Cart Apron (x:+20)        |
            [BOPIS Exit Spur]            ==== ENTRY VIADUCT OVERPASS (0,-24, y=+5.06m, 4.51m clr) ====
                       |                                     |     |                                 |
            ====[ORBIT 07 WEST ARTERIAL (z=-38)]=============+     | (2) 36.1m LEVEL LUNA WALK       |
                                                             |     |   Brass Dot (1.5,-32) -> SE     |
            [SW Train Turnaround (-44,-42, y=+8.04m)]        |     |   Luna Deck (0,-34.5)           |
                                                             |     |                                 |
            ~~~~~~~~~~ MOUNTAIN STREAM (z≈-60) ~~~~~~~~~~~~~~+==[STREAM BRIDGE]==~~~~~~~~~~~~~~~~~~~~~
                                                                   |     \   WATERFRONT / GROTTO /   |
                                                                   |      \  CORAL CAFE / WHEEL      |
                                                                   |       \                         |
                                                                   |    [18m LUNA SKIFF ORBIT]       |
                                                                   |     Center (34, -68)            |
                                                                   |     ZERO TALL PLANTING          |
```
*(Note: `WC*` = The Pond interior at `x ∈ [+26, +36], z ∈ [+2, +12]` behind a solid opaque `6.0 m` basalt south/east wall and stepped reed vestibule — zero view from train or forecourt.)*

### Quantitative Specification of the Four Separated Approaches

| Parameter | Approach 1: Guest Road & Motor Court | Approach 2: Flying Arrivals (Luna Garden) | Approach 3: Drive Up & Go BOPIS | Approach 4: Crew Entry + Freight & Aerial Apron |
| --- | --- | --- | --- | --- |
| **Zone Coordinates** | `x ∈ [-34, +36], z ∈ [-30, -8]` (+ Optional Deck `x ∈ [-68, -36], z ∈ [-30, -2], y = +6.0 m`) | Deck `(0, 0, -34.5)`; Walk `x ∈ [-3.5, +3.5], z ∈ [-34.5, +1.6]`; Orbit `(34, 11.69, -68), r = 18 m` | `x ∈ [-106, -84], z ∈ [-18, +22]` (flush with West `DUG` wall at `x = -84`) | Crew Lot `x ∈ [-108, -86], z ∈ [+26, +48]`; Freight Apron `x ∈ [-112, -84], z ∈ [+56, +88]`; Aerial Pad `x ∈ [-78, -56], z ∈ [+66, +84]` |
| **Road / Path Width** | `7.4 m` two-way collector (`2 × 3.7 m` lanes); `6.5 m` parking aisles; `2.0 m` perimeter walks | `4.8 m` stream bridge & fern walk; `7.0 m` central Arrival Walk; `1.8 m` turn circle at brass dot | `4.5 m` one-way active pickup lane + `3.6 m` bypass/overflow lane + `3.0 m` covered runner apron | `9.0 m` two-way heavy service boulevard (`2 × 4.5 m`); `28 × 32 m` truck turning apron |
| **Min Turning Radius** | `R = 12.0 m` collector centerline (`9.0 m` inner curb for coaches/SUVs); `R = 12.0 m` deck ramp | N/A (pedestrian + hover-cart `1.8 m` clear turn circles; `1.48 m` side hull passages kept moving) | `R = 10.5 m` inner / `15.0 m` outer loop (full-size SUVs & delivery vans) | `R = 15.0 m` inner / `20.5 m` outer (WB-20 `16.5 m` articulated semi-truck sweep) |
| **Capacity & Stalls** | **39 ground public** (`4` ADA van-accessible at `z = -10`, `2` curbside family, `33` standard `2.7 × 5.4 m`) + **3 kiss-and-ride drop-off bays** (`z = -8`) + **Suspended Deck `+10 public / +12 crew`** → **`49 public + 12 crew`** | `1` Luna Airship berth + `5` active Luna Line orbiting skiffs (+ `1` missing 6th berth in show narrative) | **8 covered angled (`45°`) bays** (`3.2 × 6.4 m` on `3.0 m` pitch, `y = +4.2 m` canopy) + **3 late-arrival / substitution hold bays** | **18 ground crew spaces** (`2` ADA + EV/bike shelter) + `12` deck crew = **30 crew total**; **4 ground truck berths** (`4.2 m` wide, `6.0 m` centers) + **1 aerial hover-tug pad (`22 × 18 m`)** |
| **Physical Screening / Separation** | `4.5 m` basalt & fern berm at `x = -42..-36` blocks BOPIS; `+5.06 m` Night Circuit viaduct clears road by `4.51 m` | `18.0 m` tall-planting exclusion around `(34, -68)`; motor court kept strictly north of `z = -31` (behind brass dot!) | `4.5 m` east berm blocks Guest Court; `6.0 m` masonry + planted wall at `z = +24` blocks Crew & Freight; dedicated spur off West Arterial | `6.0 m` planted perimeter berm hides service boulevard from entire park; Crew split at `z = +50` prevents employee cars crossing reversing trucks |
| **Crossings with Other Flows** | **0** freight crossings; **0** BOPIS crossings; **0** at-grade rail crossings; `1` raised `10 km/h` granite/brass crosswalk on `x = 0` Arrival Walk | **0** vehicle crossings south of `z = -31`; passes *under* Night Circuit viaduct at `(0, -24)` with `4.51 m` clear headroom | **0** guest pedestrian crossings; **0** freight truck crossings; **0** rail crossings; runners stay under cover on flush `0.0 m` apron | **0** guest or BOPIS crossings; Night Circuit spans *over* freight road at `y = +8.22..+9.78 m` (`≥ 7.67 m` headroom); aerial tugs descend from NW sky (`y ≥ +18 m`) behind interlock gates |

### Critical Engineering Fixes Incorporated in Approaches 1–4
- **Cart Return Apron Fix (`atlas/site.md`):** Removes the Study 03/Atlas stall at `x = +20` (`0.18 m` car conflict) and converts it into a **`4.5 × 6.0 m` hatched cart-return apron**, extending the eastern `2.0 m` walkway cleanly to `x = +32`.
- **Brass Viewpoint Protection (`orbit-survey.md`):** Python ray-tracing of all `360` sample angles from `(1.50, 0.95, -32.00)` to the pitched Luna Skiff ellipse confirms that at `z ∈ [-40, -34]`, seated sightlines pass at `y = 1.15–3.83 m` across `x ∈ [+2.7, +12.7]`. Keeping all Guest Motor Court stalls north of `z = -31` (behind the brass dot) and shifting the eastern lollipop plant from `(8.4, -38.8)` to `(14.4, -38.8)` guarantees **`360/360` unobstructed sightlines at both `0.95 m` and `1.65 m` eye heights**.
- **Suspended Garden Parking Deck (`atlas/site.md` Upper Fork):** Shifting the Loop datum from `+8.0 m` to **`+6.0 m`** reduces the elevated deck ramp length from `80 m` to `60 m` (at `10%` max vehicle ramp grade with `5%` `4 m` transitions), lowers visual mass behind the `4.5 m` west berm, and preserves the `x = -44` vertical core (front accessible lift + far egress stair) to hit the **`49 public + 12 crew`** combined target.
- **Tail-Lift Jack Pinch Fix (`atlas/site.md` & `#35`):** Replaces the tight `40 mm` tail-lift clearance with a **`4.5 m`-deep interior unloading pocket** behind hydraulic dock levelers at Berths `01–04` plus a `28 × 32 m` paved apron outside.

---

## 2. Mountain, Planting & Outdoor Park Grounds Integration

Grounded directly in [`theme-park-visual-design.md`](../../theme-park-visual-design.md) §§2–6 and [`bopis-floor-plan-revisions.md`](../../../../bopis-floor-plan-revisions.md) (*Outside the park and the garden cafés*), the recovered `6,648 m²` ground footprint pulls the sculpted mountain, layered planting, and waterfront destinations close around the park without breaking a single sightline or betraying backstage machinery.

### 2.1 Four-Layer Arrival Depth Composition (Visual Design §§2–4)
Every guest arriving by road (Approach 1) or air (Approach 2) experiences the brief's exact four-layer composition:
1. **Layer 1 — Near Foreground Leaves (`z = -38..-28`, `y = 0..2.8 m`):** Luminous ferns, low burgundy root clusters, and cream seedheads in teal cups lining the `4.8 m` bridge and `36.10 m` Arrival Walk (strictly below `1.1 m` inside the SE brass-dot sightline cone `x ∈ [+2.7, +12.7]`).
2. **Layer 2 — Walkable Rock Shelf & Sculpted Viaduct (`z = -24`, `y = 0..5.5 m`):** Layered plum-and-basalt sandstone strata following one consistent `12°` geological bedding dip (`§3`). The Night Circuit Entry Viaduct crosses `x = 0, z = -24` as a sculpted basalt-and-brass arch (`+4.51 m` clear headroom) — creating a textbook **Disneyland Main Street "squeeze and reveal"** (`§2`) before the South Forecourt opens onto the faceted entrance canopy.
3. **Layer 3 — Moving Line of Passengers (`z = -44` at `+9.34 m`, `z = -24` at `+5.06 m`, `z = +52` at `+12.0 m`):** Guests watch the glowing 3-car lantern train glide high above the skiffs, pass overhead across the Entry Viaduct, **vanish east into dense fern rockwork (`x = +36..+56`)**, and later **reappear high inside the sunlit Attic glass (`y = +12.0 m`)** (`§14` kinetics).
4. **Layer 4 — Distant Stepped Mesas, Arched Bridges & Floating Concrete Vegetation Discs (`r > 95 m`):** Replacing Study 03's repetitive pointed cones (`world.mjs`) with **broad stepped plum-and-ochre mesas** separated by long sky gaps spanned by slender arched viaducts (`bopis-floor-plan-revisions.md`). Trees scale down progressively with height (`§4` forced perspective — full `9–12 m` at base, `4–6 m` on mid-shelves, `2 m` dwarf conifers on upper mesas) and desaturate toward `#c98aa8` lavender haze. **Huge floating concrete vegetation discs** hover over the east/south-east waterfront (`x = +64..+92, z = -30..+40, y = +14..+26 m`) with open sky centers, bare concrete rim intervals between lush overflowing plant clusters, and structural steel supports **disguised inside limp draped vine columns** (`§3`, Bernini/Pandora floating-rock technique).

### 2.2 Seven-Layer Biome Planting & Perimeter Berm (`§§2, 5, 15`)
- **Perimeter Berm (`6.0 m` high West/North-West, `4.5 m` high South-West):** Earth-formed bank topped with stepped "birthday cake planters" (`§5`) completely hides the ORBIT 07 arterial, BOPIS canopy, employee lot, and NW freight apron from all guest zones and from Loop/Attic decks (`+6.0 m` / `+12.0 m` sightlines meet only mesa ridges and canopy crowns). Utility boxes and backstage walls use muted **Go Away Green / Plum Shadow (`#243548` / `#382b50`)** (`§7`).
- **Ruth Shellhorn Unifying Thread (`§5`):** One signature native hero species — the **Curled Bioluminescent Lantern Fern** (`#29818b` teal fronds with `#9f5993` plum tips) — repeats subtly from the Luna Stream Bridge through the Motor Court berm, East Garden Veranda, Waterfront Walk, and up into the Attic High Orchard (`A4`), tying indoor and outdoor worlds together.
- **Gravity-Fed Dyed Water (`§6`):** The Mountain Stream cascades off the east massif (`(+88, +36)`), splits into a **dyed dark-jade channel** masking underwater pump/ferry guides behind the Starfall cliffs (`(+72, 0)`), feeds the **Smoky Lavender Grotto** and **Coral Café turquoise shallows**, passes beneath the **Luna Stream Bridge** (`z = -60`, acting as a literal moat doorway), and frames the low pass of the `18 m` Luna Skiff Orbit.

### 2.3 Outdoor Park Grounds, Waterfront Cafés & Tilted Wonder Wheel Overlook
Using the eastern and southern grounds outside the compacted `80 × 84 m` hall (`x ∈ [+42, +96], z ∈ [-56, +46]`):

| Outdoor Destination | Coordinates `(x, z, y)` | Architectural & Landscape Program | Transport & Sightline Integration |
| --- | --- | --- | --- |
| **Lantern Dock & Bone Ferry** | `(+68, -22, 0.0)` | Low persimmon branches frame a distant root arch across still lavender water; frog boatman & crane set off-axis; reflects orange skiff lanterns to the ramp (`bopis-floor-plan-revisions.md`). Optional dry **Sunken Arcade** loop (`y = -3.2 m`) dips under the lake + glass floor panel over basalt lava fissure (`4.0 m` wide solid stone bypass beside overlook). | Overlooked directly from the Night Circuit East Ridge (`x = +84, y = +10.2 m`) so train riders gaze down into the **Smoky Lavender Grotto** watching the ivory bone ferry's wake (story kept strictly separate from the indoor Sixth Boat). |
| **Coral Café** | `(+70, +8, +0.5)` | Accessed via burgundy root arches from the East Garden Promenade (`+40, +16`); peach tensile sails shade tables above turquoise shallows (`zero-suffering` plant menu synced with Sky Canteen); open horizon past end table; `2.4 m` level cart route behind seats. | Sits cleanly *under* a `16 m`-diameter floating concrete vegetation disc (`y = +16 m`, vine-clad pier set outside seating) and directly beneath the Night Circuit high ridge (`x = +84, y = +10.6 m`). |
| **Moon Court Makers' Market** | `(+58, -32, 0.0)` | Inward-facing crescent of `8` face-to-face vendor stalls (toy artists, local makers, tea stands) curved around a violet pool; `2.0 m` recessed stall queues keep the `4.2 m` center promenade clear; musicians stage across the water so guests hear music before seeing them; view breaks between stalls to tiered waterfalls and upper walks. | Sits north-east of the `18.0 m` Luna Orbit Reserve (closest stall edge `23 m` from `(34, -68)` — `0` orbit encroachment) and connects via a `4.0 m` level boardwalk to Lantern Dock and the Luna Stream Bridge. |
| **Tilted Wonder Wheel Overlook** | `(+74, -44, +1.5)` *(Wheel rim tilted `22°` toward park center, `Ø = 26 m`)* | **Second Discovery Landmark (`theme-park-visual-design.md` Brief):** Repositioned out of the indoor hall (where Tidekeeper holds the single central tall landmark) onto a sculpted basalt promontory beside the east waterfall and Moon Court. Serves as a slow scenic observation landmark + photo overlook framing the whole mountain park, floating discs, and skiff orbit. | Kept `40.4 m` east of the Luna Orbit center `(34, -68)` (`> 18 m` reserve + `13 m` wheel radius + `9.4 m` clear buffer!). Train sweeps just inside/north at `(+78, -38, +10.0)` giving riders a dramatic close-pass curve around the tilted brass spokes. |

---

## 3. Continuous 3-Level Night Circuit Hover Train — Full Geometric & Kinematic Specification

### 3.1 Architecture & Comparison Against Study 03 and Study 02
Our compacted **Neon Round 1 Night Circuit** is an **exact piecewise line-and-circular-arc closed loop** (closure error `0.000000 m`, `0.000000°`) with C¹-continuous parabolic vertical easement curves, `0.00%` dead-level `28.0 m` boarding platforms on **all three public levels (`Station 0.0 m`, `Loop +6.0 m`, `Attic +12.0 m`)**, and **Last Departure** station architecture ([`Last-Departure.png`](../../../../../art-source/studies/park/Last-Departure.png): tall ink-blue arches, slender brass frames, misty darkness between warm lit station windows, a single red departure signal, and a continuous illuminated turquoise/gold platform edge).

| Metric | Study 02 ([`train.mjs`](../../revision/train.mjs)) | Study 03 ([`mobility.mjs`](../../blockout/mobility.mjs)) | **Neon Round 1 Night Circuit** | Improvement / Rationale |
| --- | --- | --- | --- | --- |
| **Public Levels Served** | 1 indoor (`Attic +10.8 m` only) + 4 outdoor | 3 (`0.0 / +8.0 / +16.0 m`) | **3 (`0.0 / +6.0 / +12.0 m`)** | Fulfils full 3-level brief on compacted `6.0 m` datums |
| **Stops** | 5 (`Luna, Sky Hall, Crown Fern, Glass River, Night Meadow`) | 3 (`RAIL, SKY, TREE`) | **3 (`RAIL, SKY, TREE`)** | Eliminates slow outdoor detours; fast 3-floor vertical circulation |
| **Horizontal / 3D Circuit Length** | `990.2 m` plan | `1,003 m` (`1,006.2 m` spline) | **`804.47 m` plan (`805.03 m` 3D)** | **`19.8%` tighter than Study 03** (`18.8%` tighter than Study 02); right inside `780–860 m` target |
| **Peak Vertical Grade** | `9.3%` | `8.43%` (spline check) | **`6.45%` max** (`+6.32%` climb, `-6.45%` descent) | Meets **`≤ 6.5%`** target (`23%` gentler than Study 03; `31%` gentler than Study 02) |
| **Min Horizontal Curve Radius** | `18.0 m` | `7.1 m` *(unbuildable pinch)* | **`18.0 m`** (`R = 18, 19, 20 m`) | Strictly **`≥ 18.0 m`** for smooth `21 m` 3-car envelope |
| **Straight Level Platform Length** | `24.0 m` | `39.0 m` deck (spline bends inside) | **`28.0 m` dead-level (`0.00%`)** | `21.0 m` 3-car train + `3.5 m` stopping buffer each end; flush cart roll-on |
| **Station Dwell Time** | `6.0 s` *(unrealistic)* | `6.0 s` *(unrealistic)* | **`14.0 s` design (`12–15 s` band)** | Realistic cart, stroller, wheelchair, and family roll-on/off |
| **Full Lap Time / Headway** | `185.2 s` (1 train, `6 s` dwell) | `~172 s` (`6 s` dwell, `14 m/s` cubic) | **`175.2 s` (1 train) / `87.6 s` (2-train peak)** | `2-train` peak headway cuts average wait to **`43.8 s`** even with `14 s` dwell! |
| **At-Grade Pedestrian Crossings** | `0` (elevated `+7..+18 m`) | **1 major** (`z = -18` slices Arrival Walk!) | **`0`** (`+5.06 m` Entry Viaduct = `4.51 m` clear) | 100% grade-separated from Luna Walk, Motor Court, BOPIS, and Freight |
| **Luna `18 m` Orbit Clearance** | Clear | **FAIL (`5.45 m` from center — clips `14.65 m`!)** | **PASS (`24.00 m` from center → `+3.90 m` margin)** | Preserves **`360/360`** skiff sightlines (`3.0–3.5 m` below track soffit!) |
| **Pond WC Privacy (`ww-train.jpg`)** | Clear | **FAIL (looks into WC mirrors/stalls)** | **PASS (`0%` sightline)** | `RAIL` shifted to East Veranda (`+56, +26`); `WC` behind `6 m` basalt wall |

### 3.2 Exact 3D Waypoint & Alignment Table (`804.47 m` Closed Loop)

*Kinematics modeled with `11.0 m/s` straight cruise, `5.6 m/s` curve limit on `R = 18–20 m` arcs, `1.4 m/s²` comfortable passenger acceleration/braking (no jerk spikes), and **`14.0 s` cart-inclusive dwell** at every stop.*

| WP | Location / Feature | Arc `s` (m) | `x` (m) | `z` (m) | Track `y` (m) | Grade (%) | Radius `R` | Engineering & Experience Note |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **W01** | **Stop 1: `RAIL` Station Center** | `0.0` | `+56.0` | `+26.0` | **`0.00`** | `0.00%` | `∞` | **East Garden Veranda** (`z = +12..+40`, `28 m` straight level, Last Departure ink-blue/brass arch, heading North `+z`). |
| **W02** | `RAIL` Platform North End | `14.0` | `+56.0` | `+40.0` | `0.00` | `0.00%` | `∞` | End of level boarding zone; begins `12 m` parabolic vertical climb transition. |
| **W03** | East Over-Under Lower Pass | `27.2` | `+60.7` | `+52.1` | `+0.46` | `+6.32%` | `18 m` | Passes **under** East Attic exit (`W12` at `+11.46 m` → **`11.00 m` vertical separation**, `~7.4 m` clear above coach roof!). |
| **W04** | East Hillside Climb Mid | `35.0` | `+65.5` | `+58.2` | `+0.95` | `+6.32%` | `∞` | Rock-cut fern shelf climbing alongside the East Massif (`18 m` outer curve). |
| **W05** | NE Mountain Terrace Curve | `79.8` | `+55.1` | `+90.0` | `+3.78` | `+6.32%` | `18 m` | Sweeps left (`135°`) around North-East waterfall terrace; riders glimpse North Hall skyline ahead. |
| **W06** | **Stop 2: `SKY` Loop Center** | `134.9` | `0.0` | `+90.0` | **`+6.00`** | `0.00%` | `∞` | **North Loop Platform** (`x = +14..-14`, `28 m` straight level, heading West `-x`; flush with Loop North Promenade `z = +84..+88`). |
| **W07** | NW Viaduct West Entry | `176.9` | `-42.0` | `+90.0` | `+6.69` | `+3.62%` | `∞` | Leaves Public Hall north cornice; spans out over West Operations Wing north edge. |
| **W08** | **West Freight Road Overpass** | `231.8` | `-92.9` | `+79.6` | **`+8.68`** | `+3.62%` | `19 m` | Spans West Freight Road (`x ∈ [-96, -84]`) at `y = +8.22..+9.78 m` → **`≥ 7.67 m` clear headroom** (`+2.17 m` above `5.5 m` minimum!). |
| **W09** | NW Canyon Hairpin Apex | `240.7` | `-95.0` | `+71.0` | `+9.00` | `+3.62%` | `19 m` | `180°` basalt canyon bend (`R = 19 m`) buffered from Aerial Tug Pad (`x = -78..-56`, approach from NW sky `y ≥ +18 m`). |
| **W10** | Attic West Glass Portal | `306.6` | `-40.0` | `+52.0` | `+11.38` | `+3.62%` | `∞` | Re-enters building high through glazed lantern portal — guests below in Relay Works / East-West Promenade see the train glide overhead! |
| **W11** | **Stop 3: `TREE` Attic Center** | `346.6` | `0.0` | `+52.0` | **`+12.00`** | `0.00%` | `∞` | **Attic Orchard Platform** (`x = -14..+14`, `28 m` straight level, heading East `+x`; recessed concourse `z = 46..50` north of Orchard aisle). |
| **W12** | **Starfall Mineral Portal / Overpass** | `398.6` | `+52.0` | `+52.0` | `+11.58` | `-1.39%` | `∞` | Exits East Attic through explicit **carved Starfall mineral portal (`4.2 × 4.8 m` gauge)**; sails `11.0 m` over `W03` lower track. |
| **W13** | East Ridge / Coral Café Overlook | `470.0` | `+84.0` | `+4.0` | `+10.59` | `-1.39%` | `∞` | Panoramic glide past floating concrete vegetation discs (`y = +16..+24 m`) looking down onto Coral Café peach sails & turquoise shallows. |
| **W14** | Smoky Lavender Grotto / Wheel Bend | `513.7` | `+78.1` | `-38.1` | `+9.98` | `-1.39%` | `20 m` | Curves past the **Tilted Wonder Wheel** (`+74, -44`) with dramatic down-views into the **Smoky Lavender Grotto** & bone ferry wake. |
| **W15** | **Luna Skiff Overlook (North of Reserve)** | `559.4` | `+34.0` | `-44.0` | **`+9.34`** | `-1.39%` | `∞` | Closest point to Luna Orbit `(34, -68)` = **`24.00 m`** (`+3.90 m` outside `20.1 m` clearance zone); **`0/360`** sightline hits from brass dot! |
| **W16** | Stream S-Bend Midpoint | `598.0` | `-2.0` | `-52.0` | `+8.80` | `-1.39%` | `20 m` | Crosses high over Mountain Stream (`y = -1.0 m` → `9.25 m` clear) & southern Luna boardwalk via gentle `3-4-5` Pythagorean S-curve (`R = 20 m`). |
| **W17** | SW Fern Meadow Turnaround Apex | `652.8` | `-44.0` | `-42.0` | `+8.04` | `-1.76%` | `18 m` | `180°` elevated turnaround (`7.49 m` clear headroom over ORBIT 07 Guest Collector road below; `18 m` east of BOPIS canopy). |
| **W18** | **Arrival Walk Entry Viaduct Overpass** | `707.1` | `0.0` | `-24.0` | **`+5.06`** | `-6.45%` | `∞` | Crosses `x = 0` Arrival Walk & Motor Court entrance with **`+4.51 m` clear headroom** under `0.55 m` basalt/brass girder. Zero at-grade crossing! |
| **W19** | SE Fern Berm Descent Bend | `758.8` | `+50.1` | `-18.1` | `+1.72` | `-6.45%` | `20 m` | Train vanishes into lush South-East fern canyon planting — exactly matching the brief's arrival reveal! |
| **W20** | `RAIL` Platform South End | `790.5` | `+56.0` | `+12.0` | `0.00` | `0.00%` | `∞` | Smooth `10 m` bottom vertical easement completes; glides silently into `W01 RAIL` (`14 m` south half-platform). |

### 3.3 Vehicle Envelope, Platform Architecture, Dwell & Capacity
- **3-Car Lantern Train Envelope:** `3 × 6.6 m` coaches + `2 × 0.6 m` articulated couplers = **`21.0 m` total length**; **`3.31 m` static body width** (`4.20 m` dynamic swept envelope including `±0.445 m` lateral buffer & curve throw on `R = 18 m` arcs); `3.05 m` coach height above track centerline (`3.70 m` vertical dynamic gauge + `0.55 m` box-girder beam below centerline = **`4.25 m` total structural-to-crown envelope**).
- **Platforms (`28.0 m` straight × `4.0 m` minimum waiting depth):**
  - `21.0 m` train + `3.5 m` stopping tolerance each end = **`28.0 m` dead-level (`0.00%`) boarding edge**.
  - **Flush Level Roll-On Boarding:** Horizontal gap `≤ 45 mm`, vertical step `0 mm` (auto-leveling hover-pad alignment) with `1.60 m`-wide double sliding doors per coach so guests with **hover-carts, double strollers, and power wheelchairs roll straight aboard without lifting or folding**.
  - **Last Departure Atmosphere:** Continuous illuminated aqua/brass tactile edge strip (`#73deff` + `#ffd553`), tall ink-blue ribs (`#201d54`), warm lit window bays, recessed benches set `2.4 m` back from the passing lane, and one red departure signal lantern that shifts amber `4 s` before door close.
- **Realistic Dwell & Throughput:**
  - **Design Dwell = `14.0 s`** (`2.0 s` door open + `10.0 s` bidirectional boarding/alighting of `8–12` guests + `2–3` carts + `2.0 s` amber chime & door close; tunable `12–15 s` vs. Study 03's unrealistic `6 s`).
  - **Leg Run Times (`11.0 m/s` straight, `5.6 m/s` curves, `1.4 m/s²` accel/decel):** `RAIL → SKY`: `25.8 s` (`134.9 m`) · `SKY → TREE`: `34.2 s` (`211.7 m`) · `TREE → RAIL`: `73.2 s` (`457.9 m`) · Total moving time = `133.2 s`.
  - **Cycle & Capacity:** With `3 × 14.0 s = 42.0 s` total dwell, full lap = **`175.2 s` (`2.92 min`)**.
    * **Off-Peak (1-Train Operation):** Headway `175.2 s` (average wait `87.6 s`), capacity `48 guests + 8 carts / train` = **`986 guests/hr`**.
    * **Peak (2-Train Operation with Moving-Block Interlock):** Trains run `180°` out of phase (`≥ 402 m` separation, `> 9×` emergency braking distance of `43 m`), cutting headway to **`87.6 s`** (**average wait `43.8 s`**) and doubling capacity to **`1,972 guests/hr` (`328 carts/hr`)**!

### 3.4 Clearances & Transfer Walks Verification
- **Starfall Flutes (`W12`, `x = +44..+62, z = +52, y = +11.6 m`):** Explicit **carved mineral portal (`4.2 m` wide × `4.8 m` high)** replaces Study 02's `53 m` uncarved cliff overlap. Portal trims frame the daylight burst over the East Ridge while preserving `0.45 m` lateral and `1.10 m` vertical structural margins.
- **West Freight Road (`W08`, `x ∈ [-96, -84], z = +71..+90`):** Minimum track centerline `y = +8.22 m` − `0.55 m` girder = **`+7.67 m` clear vertical headroom** (exceeds `5.5 m` semi-truck / aerial-service clearance by `+2.17 m`).
- **Pond WC Privacy (`ww-train.jpg` fix):** Relocating `RAIL` to the East Veranda (`x = +56, z = +12..+40`) and enclosing The Pond (`WC` at `x ∈ [+26, +36], z ∈ [+2, +12]`) behind a full-height `6.0 m` solid basalt/masonry south & east wall + staggered reed vestibule yields **0% visual exposure** from every train coach and platform.
- **Luna `18 m` Skiff Orbit Reserve (`W15`, `(+34, -44, +9.34)`):** Minimum distance to `(34, -68)` is **`24.00 m`** (`+3.90 m` margin beyond `18.0 m` reserve + `2.1 m` dynamic half-width). Sightline ray-casting from brass dot `(1.50, 0.95/1.65, -32.00)` confirms **`0/360` rays obstructed** (`+3.51 m` vertical clearance below track soffit at `0.95 m` seated height; `+2.99 m` at `1.65 m` standing height).
- **Transfer Walks to Public Lifts & Spiral Ramp:**
  - **`RAIL` (`+56, 0, +26`) → East Public Lift (`+18, 0, +28`):** `38.0 m` (`29 s` flat covered walk through East Atrium). → **Main Entry `(0, 0)`:** `54.0 m` (`42 s` via South-East Colonnade).
  - **`SKY` (`0, +6, +90`) → Loop Sky Canteen `L4` (`+28, +6, +66`):** `36.0 m` (`28 s` flat walk). → **North-East Escalator/Lift to North Canyon `R2` (`+20, +6, +76`):** `24.0 m` (`18 s`). → **Central Public Lifts (`±18, +6, +28`):** `65.0 m` (`50 s`).
  - **`TREE` (`0, +12, +52`) → High Orchard `A4` (`+28, +12, +42`):** `34.0 m` (`26 s` flat walk). → **Central Public Lifts (`±18, +12, +28`):** `30.0 m` (`23 s`).

---

## 4. Modal Travel-Time Comparison: Night Circuit vs. Walking vs. Fast Hover-Cart Express

### Modeling Assumptions (Distinguishing Measured Geometry from Operating Estimates)
- **Measured Geometry:** Exact coordinates on the compacted `80 × 84 m` hall (`6.0 m` floor-to-floor), `804.47 m` Night Circuit kinematics, `168.4 m` 2-floor ADA `1:12` Spiral Ramp (`84.2 m` horizontal travel per `6.0 m` floor including mandatory `1.52 m` ADA level landings every `0.76 m` vertical rise), and compacted **Undertow Hover-Cart Express** (`4` flush `2.60 m` lift tables at `A(-16, 12)` Star Post, `B(-16, 68)` Relay/Game Night, `C(+16, 68)` Canyon `R1–R3`, `D(+16, 12)` Pond/East Lift: `56.0 m` N–S straight = `10.49 s` guided; `40.85 m` E–W cross = `10.91 s` guided; `96.85 m` diagonal = `16.27 s` guided using [`express.mjs`](../../revision/express.mjs) `12 m/s` straight / `5.4 m/s` `6 m`-radius curves / `6.5 m/s²` accel + `3.98 s` gates & vertical strokes).
- **Calculated Operating Estimates (Realistic Human/Family Pace — *not* video-game `3.25 m/s` sprint):**
  - **Walking (family/cart):** `1.30 m/s` flat (`4.68 km/h`); `0.95 m/s` ascending `1:12` ADA spiral ramp.
  - **Public Lantern Lifts (`2` dual glass lifts at `±18, 28`, `1.5 m/s`):** `1` floor (`6 m`) = `34 s` (`18 s` avg wait + `10 s` doors/board + `6 s` ride); `2` floors (`12 m`) = `38 s`. **1-Lift-Out-of-Service Scenario:** Wait climbs from `18 s` to `44 s` under peak load (`60 s` for 1 floor, `64 s` for 2 floors).
  - **Night Circuit Hover Train:** `14.0 s` dwell; includes `½` headway average wait (`43.8 s` on **2-train peak** / `87.6 s` on **1-train off-peak**) + flat transfer walks.
  - **Fast Hover-Cart Express (Crowd-Safe Protocol):** Combines the subterranean **Undertow** guided loop for long Station legs (`A↔B/C/D`) with `2.0 m/s` average speed on marked surface bypass lanes (auto-throttled to `0.8–1.2 m/s` slow approach near doors, shows, and kiosks + **`6.0 s` designated parking-pocket dock time** — zero racing through crowds!).

### Origin–Destination Travel-Time Comparison Table

| Origin ↔ Destination Pair | (a) Walking + Public Lift | (b) Walking + ADA Spiral Ramp | (c) Night Circuit Hover Train *(2-Train Peak / 1-Train Off-Peak)* | (d) Fast Hover-Cart Express *(Undertow + Slow Approach + Park)* | Modal Winner & Operational Insight |
| --- | ---: | ---: | ---: | ---: | --- |
| **0. Short Errand (Baseline):** Main Entry `(0, 0, 0)` ↔ Star Post `S1 (-24, 12, 0)` *(28 m)* | **`21.5 s`** *(walk only)* | **`21.5 s`** *(walk only)* | N/A *(same floor, no stop)* | `24.5 s` *(fetch + `6 s` dock + slow approach)* | **Walking wins short trips** (`< 40 m`) — docking/unparking a cart adds overhead that naturally discourages crowding short hops. |
| **1. Full Vertical Scenic:** Main Entry `(0, 0, 0)` ↔ Attic High Orchard `A4 (+28, 42, +12)` | `82.6 s` *(58 m walk + 38 s 2-fl lift)* | `225.0 s` *(62 m walk + 168.4 m ramp)* | `185.5 s` / `229.3 s` *(88 m xfer + wait + 74 s ride)* | **`66.0 s`** *(44 m express + 38 s lift + 6 s park)* | **Hover-Cart / Lift win speed; Train wins effort-free scenic arrival** (`40 s` faster than ADA ramp on 2-train peak, zero climb fatigue). |
| **2. Long Ground Errand:** Main Entry `(0, 0, 0)` ↔ North Canyon `R2 (+28, 74, 0)` | `64.6 s` *(84 m walk)* | `64.6 s` *(84 m walk)* | `182.1 s` / `225.9 s` *(102 m xfer + wait + 25.8 s ride + 34 s NE lift down)* | **`43.0 s`** *(36 m access + `10.5 s` Undertow `D→C` + `8 s` table + `6 s` park)* | **Undertow Hover-Cart wins by `33%`** (`21.6 s` saved over walking, keeping fast errands completely off the crowded Station floor!). |
| **3. Cross-Floor Dining:** Star Post `S1 (-24, 12, 0)` ↔ Loop Sky Canteen `L4 (+28, 66, +6)` | `87.8 s` *(70 m walk + 34 s 1-fl lift)* | `153.2 s` *(84 m walk + 84.2 m ramp)* | `157.3 s` / `201.1 s` *(114 m xfer + wait + 25.8 s ride)* | **`77.5 s`** *(26 m access + `16.3 s` Undertow `A→C` + `8 s` table + `34 s` NE lift + `6 s` park)* | **Hover-Cart wins fast errands**; Walk+Lift is close (`+10.3 s`). Train works best from East side (`RAIL → L4` = `105 s` total!). |
| **4. Degraded Mode (1 Lift OOS):** Main Entry `(0, 0, 0)` ↔ Attic High Orchard `A4 (+28, 42, +12)` | `108.6 s` *(+26 s queue wait; risk of overflow during show release)* | `225.0 s` *(unchanged, high physical effort)* | `185.5 s` / `229.3 s` *(from Entry)* · **`156.3 s`** *(from East Atrium `+40, 26` — virtually ties surviving West Lift at `148.6 s`!)* | **`92.0 s`** *(44 m express + 64 s OOS lift + 6 s park)* | **Night Circuit acts as high-capacity vertical relief valve** (`1,972 guests/hr`), absorbing families & carts off the single working lift without forcing an exhausting `168 m` ramp climb! |

### Summary of Modal Roles (Validating the Design Brief)
- **Walking (`< 40 m`):** Unbeatable for short intra-zone browsing and checkout hops; zero dock overhead.
- **Fast Hover-Cart Express (Undertow + Controlled Surface Lanes):** Wins every point-to-point errand (`> 45 m`) by `12–33%` while keeping high-speed travel (`12 m/s`) safely **underground beneath Station** and enforcing `0.8–1.2 m/s` slow approaches into marked parking pockets at doors, shows, and kiosks.
- **Night Circuit Hover Train (2-Train Peak):** Never pretends to beat a direct express lift for a hurried shopper — instead it delivers **a continuous `3`-level scenic ride**, eliminates vertical fatigue (`0` steps, roll-on carts), and provides **critical redundant vertical capacity (`328 carts/hr`)** whenever a Lantern Lift is out of service or a Midway/Tidekeeper show releases!

---

## 5. Hardest Unresolved Boundary Conflict (For Director Decision)

### Primary Escalation: Station Platform (`RAIL`) Proximity vs. Grade-Separated Zero-Crossing Arrival (`Agent 6 ↔ Agents 1, 4, 5`)

**The Physical Dilemma:**
1. Preserving the brief's **100% level (`y = 0.0 m`) `36.10 m` Luna Arrival Walk** (`x = 0, z ∈ [-34.5, 0]`) with **zero at-grade train crossings** forces the Night Circuit to cross `x = 0, z = -24` **overhead at `y = +5.06 m`** (`+4.51 m` clear headroom).
2. Descending from `y = +5.06 m` to a dead-level `y = 0.0 m` Station Platform at **`≤ 6.45%` maximum grade** with smooth parabolic vertical curves requires **`83.4 m` of horizontal descent run** — which physically pushes **Stop 1 `RAIL`** out to the **East Garden Veranda at `(+56.0, 0.0, +26.0)`** (`54 m` walk from Main Entry `(0, 0)` and `38 m` from the East Public Lift `(+18, +28)`).
3. Meanwhile, moving `RAIL` back to Study 03's front-door position `(0, 0.0, -10)` cuts Entry-to-Train walk from `54 m` down to `10 m` — **but destroys zero-crossing safety** (either re-introducing a gated at-grade track crossing across the main entrance stream, or forcing arriving families with strollers and wheelchairs to climb up and down a `4.5 m` pedestrian bridge/underpass just to reach the front door!).

| Director Decision Option | Entry → `RAIL` Walk | Max Vertical Grade | At-Grade Crossings | Luna `360/360` View & Pond Privacy | Capital / Footprint Cost |
| --- | ---: | ---: | ---: | --- | --- |
| **Option 6A (Recommended):** East Veranda `RAIL` at `(+56, 0, +26)` + `+5.06 m` Entry Viaduct | `54 m` (`42 s`) · `38 m` from East Lift | **`6.45%`** | **`0`** | **Pass (`0/360` hits, `0%` WC view)** | Adds `16 × 10 m` covered East Garden Veranda linking Hall wall (`x = +40`) to `RAIL` (`x = +56`). |
| **Option 6B:** Front-Door `RAIL` at `(0, 0, -12)` + Gated At-Grade Crossing | `12 m` (`9 s`) | `6.8%` | **1 major** *(blocks arrival crowd every `88 s`!)* | Risk of WC exposure unless solid south wall extended | Lowest veranda cost, **highest safety & crowd-spill risk** during peak `87.6 s` 2-train headways. |
| **Option 6C:** Elevated South `RAIL` at `(0, +4.8, -16)` *(Elevated Mezzanine Station)* | `16 m` + `34 s` dedicated station lift | `5.8%` | **`0`** | **Pass** | Breaks the brief's **level `y = 0.0 m` roll-on Station boarding** requirement and adds two station lifts + stairs. |

**Recommendation to Director:** Lock **Option 6A** (East Veranda `RAIL` at `(+56, 0, +26)`), turning the `16 m` covered veranda into a signature **Last Departure** atmospheric transition directly off the East Atrium/Spring promenade (`38 m` from the East Lift) — and pair it with a secondary interface confirmation from **Agents 1, 2 & 5** to reserve the **`28 × 4.0 m` (`112 m²`) recessed `TREE` boarding concourse (`z = +46..+50`)** on the north rim of the Attic so `48`-guest train releases never spill into the High Orchard (`A4`) shopping aisle.
