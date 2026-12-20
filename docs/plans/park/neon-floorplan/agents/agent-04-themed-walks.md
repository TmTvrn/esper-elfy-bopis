# Neon Agent 4 — Themed Walks, Entertainment & Imagineering Spatial Choreography

**Round 1 Floor Plan Overhaul · Branch `neon/park-floorplan-overhaul` · Base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`**
**Scope:** 2D Floor Plan & Imagineering Spatial Choreography ONLY (read-only audit of existing 3D prototype, game, assets, live coordinates, and Studies 01–03; zero edits outside this file).

---

## 0. Inspection Manifest & Shared Coordinate Convention

### Exactly What Was Inspected (Read-Only Evidence)
- **Visual Benchmarks (inspected directly as images):**
  - [Devoura's Grin Theatre (`grin-theatre-devoura.webp`)](../../revision/grin-theatre-devoura.webp) — Madame Devoura's black-cherry toothed velvet dress-curtain studded with 6 amber eyes and 3-eyed collar; Mab Milktooth on brass spindle apron with 6 chattering wind-up tooth footlights; foreground brass palm-pedestal with tooth crest; Tessel Morrow giant split-face guardian arch framing left curio carousel hall; right-curtain peeking toothed critter; curving brass floor ribbon.
  - [Goo Falls Sluice (`sluice.png`)](../../revision/sluice.png) — Curved industrial pipe-ribbed tunnel bending right (hiding exit); left-side glazed churning lime-green slime vat with orange bumper wheels & warm bulkhead lamps; Gloxnor's massive slime-dripping arm reaching from upper-left ledge over dry yellow-chevron metal grating; overhead rusted/magenta segmented pipes with valve seam pouring lime cascade behind right-side toy shelves.
- **Design Briefs, Rubrics & World Rules:**
  - [Park Review Handoff (`coordination/park-review/README.md`)](../../../../../coordination/park-review/README.md)
  - [Theme Park Visual Design (`theme-park-visual-design.md`, all 504 lines, §§1–18)](../../theme-park-visual-design.md)
  - [Connected Worlds (`connected-worlds.md`)](../../connected-worlds.md)
  - [Study 02 Revision (`revision/README.md`)](../../revision/README.md) & [Horror Register (`revision/horror.md`)](../../revision/horror.md)
  - [The Sixth Boat Show Direction (`show.md`)](../../show.md)
  - [BOPIS Floor Plan Revisions (`bopis-floor-plan-revisions.md`)](../../../../bopis-floor-plan-revisions.md)
  - [Esper Elfy World References (`esper-elfy-world.md`)](../../../../esper-elfy-world.md)
- **Study 02 & 03 Spatial Drawings & Code Coordinates:**
  - [Study 03 Ground Floor Plan (`Wonder-Wheel-Plans.png`)](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png)
  - [Study 03 Coordinates (`plan.mjs`)](../../blockout/plan.mjs), [Navigation (`navigation.mjs`)](../../blockout/navigation.mjs), [Mobility (`mobility.mjs`)](../../blockout/mobility.mjs), and [Sets (`sets.tsv`)](../../sets.tsv)
  - [Study 02 Measured Plates (`theatre.svg`)](../../revision/theatre.svg) & [Bubble Villa Section (`villa.svg`)](../../revision/villa.svg)
  - Study 03 Walkthrough Captures inspected visually: [`ww-S9.jpg`](../../../../../coordination/park-review/study-03/views/ww-S9.jpg) (Spring), [`ww-L1.jpg`](../../../../../coordination/park-review/study-03/views/ww-L1.jpg) (Grin Theatre), [`ww-S3.jpg`](../../../../../coordination/park-review/study-03/views/ww-S3.jpg) (Goo Falls), [`ww-SHOW.jpg`](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg) (Midway), [`ww-S7.jpg`](../../../../../coordination/park-review/study-03/views/ww-S7.jpg) (Agate Lagoon), [`ww-A4.jpg`](../../../../../coordination/park-review/study-03/views/ww-A4.jpg) (High Orchard), [`ww-SD.jpg`](../../../../../coordination/park-review/study-03/views/ww-SD.jpg) (Fossil Dig), [`ww-G1.jpg`](../../../../../coordination/park-review/study-03/views/ww-G1.jpg) (Relay Works).

### Shared Coordinate System, Level Datums & Hard World Rules
- **World Axes (metres):** Origin `(x = 0, z = 0)` at Main South Entrance Portal (`P0`). `+x` = East, `-x` = West, `+z` = North (deeper into building), `-z` = South (Arrival Forecourt & Southern Stream Bend), `y` = Elevation above Station floor.
- **Level Datums (Reconciling Study 03 Baseline vs. Compact Neon Overhaul):**
  - `Underway` (`TUBE` service tunnel): `y = -6.00 m`
  - `Station` (Ground public & crew floor): `y = 0.00 m`
  - `Loop` (Mid deck): `y = +6.00 m` compact proposal *(Study 03 baseline `+8.00 m`; Study 02 `+5.40 m`; preserves `≥ 3.20 m` clear guest height + `2.80 m` rockwork/MEP plenum)*
  - `Attic` (Upper canopy deck): `y = +12.00 m` compact proposal *(Study 03 baseline `+16.00 m`; Study 02 `+10.80 m`)*
  - `Atrium Vault Crown` (over `S9` Tidekeeper Spring): `y = +18.50 m` *(gives a `6.4×` vertical expansion from the `2.90 m` structural entry squeeze!)*
- **Dual-Eye + Seated Verification Standard:** Every sightline, mask, reveal, and wayfinding cue is tested at **cart/child height (`0.95 m`)**, **seated/wheelchair height (`1.15 m`)**, and **standing adult height (`1.65 m`)**, in **both directions**, and under **zero-sensory parity** (color OFF / grayscale, sound OFF, motion OFF).
- **Hard World Rules:** 100% original non-Earth Esper Elfy universe. **Zero** humans, **zero** Earth animals (all legacy dragon/rabbit/owl/turtle/frog stand-ins flagged for native Esper Elfy creature replacement), **zero** real-world IP/marks (external theme parks cited strictly as spatial design principles only), and the **Esper Elfy logo stays strictly archived** (never in signage, packaging, or UI).

### Diagnosis of Study 03 Walkthrough Failures
Visual inspection of Study 03's captured views exposed four structural Imagineering failures our overhaul corrects:
1. **`ww-S9.jpg` (Spring):** Zero entry compression — Tidekeeper's face and the floating Attic village islands are exposed simultaneously from `z = +7.65 m` under a flat ceiling, spoiling the 3-storey reveal.
2. **`ww-L1.jpg` (Grin Theatre):** Open proscenium directly facing the Loop walkway with zero light-lock, zero baffle walls, and zero family bypass shielding — Devoura's teeth, amber eyes, and Mab are visible from the public deck at all eye heights.
3. **`ww-S3.jpg` (Goo Falls):** Straight barrel tunnel exposing the rear `Goo Crew` shelf immediately from the entry, with zero curve, zero splash-lipped glazing, zero `Cronen 343` chamber, and zero bright dry alternate walk.
4. **`ww-SHOW.jpg` (Midway):** Unscreened flat pad directly beside the public `E / LIFT` landing, zero recessed greeting pocket, zero quiet bypass, zero backstage cooling room, and zero distinction between costumed performer and animatronics.

---

## 1. Giving the Repositioned Wonder Wheel a Genuine Architectural & Experiential Reason to Exist

In Study 03, "Wonder Wheel" was an orphaned banner label with no functional link to the building's water or spatial story. In Study 02 (`show.md`), the tilted orbital ring at `(x = +34.0, y = +11.69, z = -68.0)` existed purely as an exterior animated motif. **Our Round 1 overhaul transforms the repositioned Wonder Wheel into the kinetic hydraulic heart of the entire park: the Tilted Kinetic Sky-Wheel (Tide-Lifter Wheel).**

### Exact Placement & Geometry (Measured from `show.md` + Exterior Integration)
- **Site Location:** Centered at **`(x = +34.0 m, y = +11.69 m, z = -68.0 m)`** suspended diagonally out over the **East Lagoon & Mountain Gorge** on the south-east arrival flank (avoiding the Starfall facade occlusion documented in `show.md`).
- **Elliptical Ring & Pitch:** `28.0 m` major axis × `14.0 m` minor axis tilted **`32°` south-high** about the x-axis:
  - Parametric rim curve: `x(t) = 34 + 7·cos(t)`, `z(t) = -68 + 14·cos(32°)·sin(t)`, `y(t) = 11.69 - 14·sin(32°)·sin(t)`.
  - High apex (south-southeast): `y = +19.11 m` (`z = -79.87 m`); low scoop pass (north-northwest over East Lagoon): `y = +4.27 m` (`z = -56.13 m`), with upright suspended siphon pods hanging `1.80 m` below the rim (`lowest clearance ≥ 2.56 m` over terrain/water; `18.0 m` clear orbit reserve radius; south arc kept free of spokes for an "impossible lifted" baroque silhouette per `§3`).
- **Aqueduct Conduit Tie-In (Reason to Exist #2):** At the north-west upper-mid rim (`x = +28.5 m, y = +10.2 m, z = -56.5 m`), the wheel discharges luminous cyan-opal droplets into an elevated basalt-and-aged-brass **Tideworks Aqueduct Flume** (`width 1.4 m`, `slope 1.2%` gravity fall) that bridges the East Lagoon Gorge (`z = -56.5 m → 0.0 m`) and penetrates the east facade at `(x = +28.0 m, y = +9.2 m, z = 0.0 m)`. Inside the building, this flume splits visibly along the upper ceiling ribs to feed:
  1. The central **`S9` Tidekeeper Spring Conduit** (`z = +20.0 m`), visually proving where the Tidekeeper's rising sixth-boat water-drop originates;
  2. The **`S7` Agate Lagoon / Gel Falls** cascade (`y = 0.0 m`);
  3. The **`L3` Clock Garden** petrol-blue water-escapement trough (`y = +6.0 m`).

```text
          EXTERIOR EAST LAGOON GORGE                       INTERIOR BUILDING SHELL (z >= 0)
  (z = -80 m)         (z = -68 m)        (z = -56 m)      (z = 0 m)               (z = +20 m)
      __
    /    \  Apex +19.1m                                   East Facade             Atrium Vault
   |  32° | Tilted Sky-Wheel                              Penetration               +18.5m
    \____/  (x=+34, y=+11.7)                              (x=+28, y=+9.2)             |
      ||    Upright Siphon Pods                              |=========[Aqueduct]====>|
      ||~~~ Low Scoop (+4.3m) ~~~> [Copper Catch Basin]======+                        v
   ~~~~~~~~~ EAST LAGOON ~~~~~~~~~~~~ (x=+28.5, y=+10.2)                  [S9 TIDEKEEPER SPRING]
   (Reflects rim 2x at night)                                             (Feeds S7 Lagoon & L3)
```

### Four Architectural & Experiential Payoffs
1. **Secondary Outdoor "Weenie" Without Spoiling the Indoor Reveal (`§2`):** From road and aerial arrival (`z = -120 m` to `-32 m`), the tilted Sky-Wheel anchors the east skyline beside the stepped cobalt-and-plum Mountain Gorge. From the arrival crescent `(x = +1.5 m, z = -32.0 m)`, **100% of all 360° pod positions are visible** at both `0.95 m` and `1.65 m` eye heights. As guests walk past the blue-basalt entry berm (`z = -18 m → 0 m`), the wheel tucks completely out of view so the indoor Tidekeeper remains the sole central landmark (`§2` & `§17`).
2. **Living Hydraulic Story (`§6`):** Visitors immediately understand *why* the park is named **Wonder Wheel** — the wheel is not decorative signage; it is a working non-Earth hydraulic clockwork engine lifting glowing water from the gorge into the heart of the mountain.
3. **Triple Interior & Transit Framed Panoramas:**
   - **Sky Canteen (`L4`) & Canopy Dining (`DIN`) East Terrace (`y = +6.0/+8.0 m`):** Framed horizontally across the still East Lagoon (`§6` doubling the lit wheel rim at night).
   - **High Orchard (`A4`, `y = +12.0/+16.0 m`):** Framed downward through parted native lantern-pod fronds against the distant stepped mesas.
   - **Night Circuit Hover Train (`RAIL` ↔ `TREE` east/south descent):** Passes parallel to the wheel with **`≥ 8.5 m` lateral clearance** (`verified against Study 03 mobility.mjs curve at x≈68..90, z≈-57..-22`), turning the wheel into kinetic ride scenery (`§14`).
4. **Zero-Motion Parity (`prefers-reduced-motion`):** When motion is paused, the wheel locks at `t = 42°` heroic elevation with three fixed translucent cyan-opal water-beads suspended along the brass aqueduct flume, preserving 100% of its mechanical story.

---

## 2. Two Mandatory Spatial Tests (Plan, Section & Dual-Eye Sightlines)

### Spatial Test A — Devoura's Grin Theatre (`L1`, West Loop Wing)

**Visual Benchmark:** [`grin-theatre-devoura.webp`](../../revision/grin-theatre-devoura.webp) · **Measured Baseline:** [`theatre.svg`](../../revision/theatre.svg) & [`horror.md`](../../revision/horror.md)
**Location & Envelope:** West Loop Wing (`y = +6.0 m` compact / `+8.0 m` Study 03 baseline), gross footprint **`26.0 m × 19.0 m` (`494 m²`)** spanning `x = -30.0 m` to `-4.0 m`, `z = +46.0 m` to `+65.0 m`, backed by a sealed **`2.0 m` Scenic Service Corridor** at `z = +65.0 m` to `+67.0 m` (`52 m²`) and fronted by the **`4.0 m` Quiet Loop Bypass** at `z = +40.0 m` to `+44.0 m`.

#### 2A. Plan Choreography (2D Measured Layout, North ↑)
```text
z=+67.0 ┌────────────────────────────────────────────────────────────────────┐
        │////////// SEALED SCENIC SERVICE CORRIDOR (2.0 m, LOCKED) //////////│ -> West Freight Lift
z=+65.0 ├──────────────┬────────────────────┬────────────────────┬───────────┤
        │ H4 CABINET 13│  H5 BROKEN PLAY    │   H6 BRIDGE DEN    │  H7 ICE   │
        │ 13 Curios    │  YARD (Sillfang /  │ (Bristlehorn /     │ (Rimejaw) │
        │ Tessel Arch  │  Tanglegrin/Drain) │  Bristlebat split) │  [Niche]  │
        │  [Tessel->   ├───────┐    ┌───────┴────┐               ├───────────┤
        │   faces Mab] │  4.0m │ -> │  3.2m clear│               │  H8 SPORE │
z=+57.8 │ [H3 STAGE]   │  Walk │    │  Cellar    │               │  ORCHARD  │
        │  Mab Spindle │       │    │  Walk      │               │(Matchlight│
        │  x=-27.3     │       │    └────────────┘               │ exit cue) │
        │  (r=2.1m)    │ [Audience Recess 3.8x4.5m]              │           │
        │  Brass Palm  │  x=-24.2, z=+56.0  ┌────────────────┐   │   ┌───────┤
        │  Pedestal    │                    │  PROP CELLAR   │   │   │ B4    │
z=+53.0 │ [H2 STUB]    │   D=4.0m REVEAL    │  7.4m x 3.5m   │   │   │ 3.8mH │
        ├──────┐ B2 ───┴── (x=-23.3,z=+54.8)│  (Control/DMX/ │   │   └───┐   │
        │ 2.6m │ 3.8mH                      │   Maintenance) │   │ 2.6m  │   │
        │ Turn └───┐       B1 (3.8mH)       └────────────────┘   │ B3    │   │
z=+49.7 │ H1 LOCK  │  ███████████████████        ████████████████│ 3.8mH │   │
        │  2.6m    │  (x=-27.5..-21.6)           (x=-13.8..-7.8) │       │   │
z=+46.0 ════╗ 2.2m ╔═════════════════════════════════════════════╗ 2.2m  ╔════  STC 55 Double Wall
        [IN: x=-27.2..-25.0]    [L2 Music / Odd Squad 2.0m]      [OUT: x=-11.9..-9.7]
z=+44.0 ─────────────────────────────────────────────────────────────────────
        <============ BRIGHT QUIET LOOP BYPASS (4.0 m clear, 300 lux) =======>
z=+40.0 ──────────────────── [Bay 39 / Atrium Balustrade] ───────────────────
                             [Violet "Spring · Tills" Home Marker ->]
```

#### 2A. Vertical Section Through Entry Lock (`H1`) & Devoura Proscenium (`H3`)
```text
y_rel +5.4m ══════════════════════════════════════════════════════════════════════ Slab Above
            [Concealed Winch/Spot Catwalk +4.9m]   [Acoustic Mineral Deck NRC 0.85]
y_rel +4.8m ──────────────────────────────────┐   ┌───────────────────────────────
                                              │   │  Devoura 3-Eyed Collar (+4.65m)
y_rel +3.8m ─────────────┐  B1/B2 Sealed Full │   │  Outstretched Arms (+3.70m)
            Plenum Baffle│  Height to +3.8m   │   │  Upper Bone Teeth (+3.65m)
y_rel +3.2m ─────────────┴──[3.20m Proscenium]┘   │  6 Amber Eyes (+2.75/+1.95/+1.15m)
            Bright Bypass    Velvet Overhang      │    Mab Head/Ring (+2.10m)
y_rel +1.65m o (Adult) ─X─> B1 Blocks 100%        │      o (Standing 1.65m) -> Sees Mab
y_rel +1.15m o (Seated)─X─> B1 Blocks 100%        │      o (Seated 1.15m)   -> & Curtain Mouth
y_rel +0.95m o (Child) ─X─> B1 Blocks 100%        │      o (Child 0.95m)    -> Simultaneously
            │ Bypass │2m│ H1 Lock │ B2 │4.0m Reveal│     [Stage +0.55m] [H3 Rear Hatch]
y_rel  0.0m ══════════════════════════════════════════════════════════════════════ Loop Deck
            z=+40..44    z=+46..52.6   z=+54.8           x=-27.3,z=+57.8  Service Core
```

#### 2A. Exact Answers to Mandatory Spatial Test A Questions
1. **Where does a family bypass the scare without seeing faces/eyes at `0.95 m`, `1.15 m`, AND `1.65 m`?**
   - Along the **`4.0 m`-wide Bright Quiet Loop Bypass** (`z = +40.0 m` to `+44.0 m`, continuous `3500K` / `300 lux` daylight-warm lighting, `≤ 50 dBA` ambient).
   - **Ray Verification:** The continuous `STC 55` opaque south wall (`z = +46.0 m`, full height `0.0 m → 5.4 m`) opens ONLY at two recessed `2.2 m` opt-in vestibules (`H1` IN: `x = -27.2..-25.0 m`; `H8` OUT: `x = -11.9..-9.7 m`). Inside `H1`, full-height matte-soot baffle `B1` (`z = +49.7 m`, `x = -27.5..-21.6 m`, `y_rel = 0.0..3.8 m` sealed to plenum, `LRV 4%`) overlaps the doorway by `2.2 m` east and `0.3 m` west; baffle `B2` (`z = +52.6 m`, `x = -30.0..-25.0 m`, `y_rel = 0.0..3.8 m`) forces a second `90°` turn (`2.6 m` clear corridor width; `0.88 m` cart radius clears with `≥ 0.42 m` each side). Every horizontal or vertical sightline from `z ∈ [40.0, 44.0]` at `0.95 m`, `1.15 m`, or `1.65 m` terminates on `B1` or the west matte wall within `3.7 m`. Zero faces, zero teeth, zero glowing eyes, and zero flicker reach the bypass. From the bypass, guests see only an aged-brass `GRIN THEATRE · OPT-IN SCARE · BYPASS STRAIGHT →` plaque and a quiet backstage bell.
2. **Where does the curtain become a mouth?**
   - Rounding `B2` at `(x = -23.3 m, z = +52.6 m)` under a **`3.20 m` clear sculpted velvet soffit** (`d = 6.2 m` from stage center), guests first read the black-cherry velvet (`#561124`) and scalloped ivory hem at an oblique `28°` angle as ornate antique theatre drapery.
   - Advancing **`2.2 m` north to `(x = -23.3 m, z = +54.8 m)` (`d = 4.0 m`)**, guests step out from beneath the `3.20 m` soffit into the `4.8 m` auditorium vault: the vertical FOV opens `38°` upward, revealing **Madame Devoura's** three-eyed ruffled collar (`y_rel = +3.85..+4.65 m`) and outstretched gloved arms (`span 5.8 m`, `y_rel = +3.70 m`) hoisting her dress hem — snapping the scalloped ivory trim into **upper and lower bone-enamel teeth** (`y_rel = +0.85..+3.65 m`) and illuminating the **six amber curtain eyes** (`y_rel = +1.15 m, +1.95 m, +2.75 m`) simultaneously for `0.95 m`, `1.15 m`, and `1.65 m` observers!
3. **Where does the visitor first see Mab Milktooth?**
   - **Mab Milktooth** (`height 1.55 m` on a `+0.55 m` circular brass spindle apron, `r = 2.1 m`, lined with 6 chattering tooth footlights) stands at **`(x = -27.3 m, z = +57.8 m)`**, recessed `1.8 m` behind the toothed curtain lip.
   - First unobstructed reveal occurs at **`(x = -23.3 m, z = +54.8 m)` (`d = 5.0 m`)** under a focused `3000K` `450 lux` downspot against an `18 lux` auditorium surround.
   - The opt-in **Brass Palm Pedestal** (`grin-theatre-devoura.webp` foreground) sits inside the **`3.8 m × 4.5 m` recessed audience pocket** at `(x = -24.2 m, z = +56.0 m)` (`rim height 0.88 m`, `15°` angled palm switch reachable from `0.95 m` / `1.15 m` wheelchair and `1.65 m` standing positions). Pressing it triggers the 35-second mechanical show (Devoura lifts hem `22 cm`, Mab spins `360°`, inner mini-stage reveals); without pressing, Mab holds her serene iconic pose and all 6 Split Grins blister cards + prices stay steadily lit (`4000K`, `250 lux`).
   - Across the northwest corner (`x = -27.3 m, z = +60.5 m`), **Tessel Morrow's** giant split-face guardian arch (`4.4 m` tall, `2.8 m W × 3.2 m H` clear opening) frames `H4 Cabinet 13`, aligning Tessel's red split face directly across the corner with Mab's split face.
4. **What is overhead, what blocks spill light & audio, where is backstage/maintenance access, and what leads people home?**
   - **Overhead:** Structural slab at `+5.4 m`; suspended `NRC 0.85` matte-soot acoustic deck at `+4.8 m` over auditorium, stepping down to **`3.20 m` clear** in `H1`, `H5/H6` cellar yard, and `H8`; concealed rigging catwalk at `+4.9 m` for Devoura's hoist and DMX spotlights.
   - **Spill Light & Audio Isolation:** Continuous `STC 55` double-stud mineral-wool south perimeter wall (`z = +46.0 m`); twin staggered `90°` double-bend vestibules (`H1` west, `H8` east) lined with dark acoustic velvet pleats (`α = 0.70`, `LRV < 5%`) delivering `≥ 26 dB` insertion loss and `0.0 lux` direct spill; hyper-cardioid overhead speaker arrays aimed strictly down into the `3.8 × 4.5 m` `H3` pocket (`> 18 dB` drop before reaching `H1`/`H8`).
   - **Backstage & Maintenance Access:** Sealed **`2.0 m` Scenic Service Corridor** along the north wall (`z = +65.0..+67.0 m`) linking straight to the West Freight Lift, PLUS the central **`7.4 m × 3.5 m` (`25.9 m²`) Prop Cellar & Animatronic Control Room** (`x = -17.0, z = +54.5`) with flush velvet-disguised `1.0 × 2.1 m` hatches directly behind `H3` (Mab/Devoura winches), `H4` (Cabinet 13 rotating shutters), `H5` (drain foam tank), and `H7` (Rimejaw niche). Zero technicians cross public aisles.
   - **What Leads People Home:** Exiting `H8` Spore Orchard (`Matchlight`'s warm amber flame cues the final bend), the continuous **warm brass floor ribbon** (matching `grin-theatre-devoura.webp`) guides guests through the `2.2 m` east lock (`x = -11.9..-9.7 m, z = +46.0 m`) onto the `4.0 m` bright bypass beside `Odd Squad`. Directly ahead on the south Atrium balustrade (`z = +40.0 m`, `y_rel = 1.35..2.20 m`), the **violet `Spring · Tills` emblem + notched brass directional arrow** points straight east-south (`22 m`) to the West Lantern Lift and spiral ramp down to `S9` Spring and `S1` Checkout.

---

### Spatial Test B — Goo Falls Sluice (`S3`) + Agate Lagoon / Bubble Villa (`S7`)

**Visual Benchmark:** [`sluice.png`](../../revision/sluice.png) · **Measured Baseline:** [`villa.svg`](../../revision/villa.svg), [`revision/README.md`](../../revision/README.md), [`esper-elfy-world.md`](../../../../esper-elfy-world.md#cronen-and-the-pulsating-sac)
**Location & Adjacency Rationale:** West-central Station deck (`y = 0.0 m`). Unlike Study 03 (which separated `S3` Goo Falls at `x = -35` and `S7` Agate Lagoon at `x = +35` across unrelated aisles), **our Neon layout pairs `S3 Goo Falls` directly into the `Lucky Tree Coin Fountain` → `S7 Agate Lagoon / Bubble Villa` transition** (`theme-park-visual-design.md` line 30: *"Let a quiet jade lagoon follow a noisy machine room"*).

#### 2B. Plan Choreography (`S3` Curved Sluice + Dry Bypass + `Cronen 343` + `S7` Bubble Villa Fin)
```text
                         NORTH ↑ (Toward S5 Understone / North Hall)
        ┌─────────────────────────────┐
        │  RECESSED CRONEN 343 CHAMBER│ (Arc s=17.5m, 4.2m W x 3.2m D,
        │  [Pulsating Sac + Drip Eyes]│  behind 0.95m glazed splash rail)
        └─────────┬───────────┬───────┘
                  │           │  52° RIGHTWARD BEND (R=9.5m)
       [Glazed    │  ///////  │  Hides exit & Cronen 343 from entry!
        Slime Vat │ //4.0m/// │  (Tangent hits inner shelf at s=12.4m)
        1.6m W]   │//DRY GRATE│         \
                  │//CHEVRONS/│  [Right  \=========+ [Tangerine Agate Arch]
     [Gloxnor     │ ///////// │   Toy     \  4.5m  | (Gel Falls Water Wall:
      Ledge +3.45m│/OVH PIPE /│   Shelves  \ Cross |  62->48 dBA buffer)
      Hand >=3.25m│ + VALVE  /│  + Hidden   \Disslv|
      Overhead!]  │  ///////  │   Cascade]   \     v
                  │  ///////  │  (3.2mH Solid \  ┌──────────────────────────┐
   (x=-35,z=+34)  │  s=0.0m   │   Acoustic     \ │  LUCKY TREE FOUNTAIN     │
   ENTRY FORK ===>+===IN======+=== Wall)        \│  (10.5m dia, 3.2m walk)  │
        │         └───────────┘                  │       │                  │
        │   BRIGHT DRY ALTERNATE WALK            │       v                  │
        └──>====================================>┤  JELLY PALM LAGOON       │
            (3.2m W, 4200K 350 lux limestone,    │  (Level Rainbow Boardwalk)
             Pocket Weather / Night Jelly dry    │       │                  │
             displays — zero slime, zero scares) │       v  [1.60m PASS]    │
                                                 │  Pt 1 ──> [1.12m FIN]    │
                                                 │   \  [1.20m VIEW]  |Case │
                                                 │    +-> Pt 2 ===> [VILLA] │
                                                 │    (S7 Bubbleform 2.1x0.7)
```

#### 2B. Transverse Section Through `S3` Goo Falls Sluice (`sluice.png` Exact Dimensions)
```text
y +4.80m ══════════════════════════════════════════════════════════════════════ Structural Deck
         [Outer West Service Wall]      [Ø 0.85m Overhead Pipe Bridge +3.85..+4.40m]
y +3.85m ├───────────────────┐         /=====================================\
         │  GLOXNOR MASSIF   │=======>/  (Rusted/Magenta Segmented Pipe)      \
y +3.45m │  Concrete Ledge   │  [Gloxnor Hand]                                 [VALVE COLLAR]
y +3.25m │  (Cantilevered)   │  Lowest Tip >= +3.25m  (STRICT >= 3.20m MIN!)   (Hides Pipe Seam!)
         │                   │      (Clear of 1.65m adult + 2.6m tall cart)     |  [2-UV Scroll
         │                   │                                                  |   Slime Cascade
y +2.20m │                   │         4.00 m DRY GRATED WALK                   |   0.35m BEHIND
         │                   │      (Flush <=6mm ADA micro-grate, R11)          |   Shelf Back!]
y +1.65m │                   │            o Adult     o Cart-Pass               ├───┬──────────┐
y +1.15m ├──[12cm Splash Lip]┤                                                  │Toy│ 3.2mH    │
         │ / Curved Tempered │ [Bumper]  <-- Yellow Directional Chevrons -->    │Shf│ Solid    │
y +0.45m │/  Glass Vat (18°) │ (2700K)                                          │   │ Backing  │
y  0.00m ═══════════════════════════════════════════════════════════════════════╩═══╩══════════
         |<---- 1.60 m ----->|<----------- 4.00 m Dry Grated Walk ------------->|<1.1m>|<3.2m Dry
             Churning Vat            (2x 0.90m carts + 1.10m stopped family)     Shelf  Bypass>
```

#### 2B. Diagonal Section Through `S7` Agate Lagoon / Bubble Villa Forced-Perspective Fin (`villa.svg` Verified)
```text
y +2.60m                                                       |  Painted Distant Lagoon Sky
y +1.65m  o Adult (1.65m) ───────────────────────────────────\ |
                          \ (Roof ray @ fin = 1.485m: CLEAR!) \|
y +1.45m                   \                       [Shell Roof Peak +1.45m]
y +1.15m  o Seated (1.15m) ─\──────────────────────\           |   |
                             \ (Roof @ fin=1.397m)  \          |   |
y +1.12m                      \          ┌──┐<── 1.12m AGATE FIN   |  (Case 2.10m x 0.70m)
y +0.95m  o Child (0.95m) ─────\─────────┤  ├────────\─────────|───┤
                                \ (Table @ fin: 0.909 / 0.944 / 1.033m -> ALL BLOCKED!)
y +0.90m                         \_______|  |__________________|═══╧═══ Tabletop (+0.90m)
                                         │  │                  │       (Red Sofa + Villa)
y  0.00m ════════════════════════════════╧══╧══════════════════╧═══════════════════════════════
         |<--------- d_fin = 2.70 m --------->|<--- 0.58 m --->|
         Pt 1: Approach (-20.45, 22)          Fin Edge         Villa Center (d_total = 3.28 m)
         (Round fin to Pt 2 (-21.45, 19.50), d=1.27 m square -> Tabletop & Red Sofa REVEALED!)
```

#### 2B. Exact Answers to Mandatory Spatial Test B Questions
1. **Which bend hides the end of the sluice (and the recessed `Cronen 343` pulsating sac chamber)?**
   - A **`52°` rightward (east-northeast) curved industrial tunnel bend** (`centerline radius R = 9.5 m`, arc length `8.6 m` from `z = +40.0 m` to `z = +47.5 m`, exit tangent heading `052°`).
   - **Sightline Proof:** With the `4.0 m` grated walk (`inner R = 7.5 m`, `outer R = 11.5 m`) bounded inside by the `2.2 m`-tall toy-shelf/pipe bulkhead and outside by the `1.15 m` glazed vat + `3.8 m` Gloxnor pipe wall, any straight sightline from the south entry (`s = 0.0 m`) strikes the inner merchandise bulkhead at **`s = 12.4 m`** — hiding both the north-east exit (`s = 22.0 m`) and the **`Cronen 343` Pulsating Sac Chamber** (`s = 17.5 m`, recessed `4.2 m W × 3.2 m D × 4.6 m H` on the outer north-west flank behind a `0.95 m` curved glazed containment rail) at `0.95 m`, `1.15 m`, and `1.65 m` eye heights.
   - **Cronen 343 Discovery Beat:** At `s = 13.5 m`, guests first spot the milky-green pulsing reflection rippling across the vat surface *before* rounding the inner pipe rib at `s = 15.5 m` to see the towering veined sac and its hanging slit-pupil eyes (`343-cronen.jpg`), with all green uplight baffled off the `4000K` retail price strips across the walk.
2. **Which ledge carries the slime over the dry `4 m` grated walk (`≥ 3.2 m` overhead min, splash lip, hidden pipe seam under valve)?**
   - **Gloxnor Ledge (Left/Outer Chord):** Cantilevered sculpted rock/pipe ledge at **`y = +3.45 m`** anchored into the west service wall, projecting Gloxnor's slime-draped reaching hand over the outer third of the walk with a strict **`y = +3.25 m` lowest tip clearance (`≥ 3.20 m` minimum met with `+5 cm` margin)** — safe for standing adults (`1.65 m`) and tall replenishment carts (`2.40 m`).
   - **Splash-Lipped Vat Containment:** Below Gloxnor, the `1.60 m`-wide churning lime vat sits behind an `18°` inward-tilted curved tempered-glass wall rising to **`y = +1.15 m`**, capped by a **`12 cm` inward-returning bolted steel splash lip** (`2700K` recessed bulkhead lights at `y = +0.45 m`, orange bumper wheels). Zero liquid or foam reaches the `4.00 m` dry micro-grated ADA walkway (`≤ 6 mm` flush slot pattern over solid waterproof slab, slip-resistant `R11`, painted yellow directional chevrons).
   - **Hidden Pipe Seam Under Valve:** Overhead `Ø 0.85 m` rust-and-magenta pipes span the walk at `y_soffit = +3.85..+4.40 m` and terminate on the right (inner) side at `y = +3.35 m` inside a **cast-iron bolted handwheel valve collar** that completely conceals the modular pipe joint. The sculpted two-UV-scrolling lime cascade drops `0.35 m` *behind* the right-hand retail shelf backplane into a sealed dry-front trough.
3. **Where is the dry bright alternate walk?**
   - Running directly parallel along the south-east outer chord of `S3` is the **`3.20 m`-wide Bright Dry Alternate Walk ("Clean Valve Arcade")**, separated from the dim sluice by the `3.20 m`-tall solid acoustic rear wall of the right-hand toy shelves. Finished in pale sunlit limestone tile (`4200K`, `350 lux`, `≤ 48 dBA`), it carries dry packaged `Pocket Weather`, `Night Jelly`, and `Pocket Forest` preview bays and rejoins the main flow directly at the **Lucky Tree Coin Fountain**, letting sensory-sensitive families bypass Gloxnor and Cronen 343 completely.
4. **What screens the next land (Lucky Tree / Agate Lagoon / Bubble Villa forced-perspective `1.12 m` agate fin)?**
   - **Sluice-to-Lagoon Buffer:** At `s = 22.0 m`, rusty ribs cross-dissolve over `4.5 m` into layered blue-and-orange **Tangerine Agate stone arches** paired with a glass-enclosed **Gel Falls** laminar water curtain (`62 dBA → 48 dBA` masking), opening onto the **`10.5 m`-diameter Lucky Tree Coin Fountain** (`3.2 m` perimeter walk so two carts pass behind rail-watchers) and the level rainbow boardwalk of **Jelly Palm Lagoon**.
   - **Bubble Villa `1.12 m` Agate Fin Proof (exact trigonometry verified for `d_total = 3.28 m`, `d_fin = 2.70 m` from approach Pt 1 to fin, `0.58 m` fin to villa center, matching `villa.svg`):**
     - *Eye `0.95 m` (child/cart):* Tabletop (`0.90 m`) ray passes fin at **`0.909 m`** (blocked by `+0.211 m`); Shell Roof (`1.45 m`) ray passes fin at **`1.362 m`** (clears fin by `+0.242 m`).
     - *Eye `1.15 m` (seated/wheelchair):* Tabletop ray passes fin at **`0.944 m`** (blocked by `+0.176 m`); Shell Roof ray passes fin at **`1.397 m`** (clears fin by `+0.277 m`).
     - *Eye `1.65 m` (standing adult):* Tabletop ray passes fin at **`1.033 m`** (blocked by `+0.087 m`); Shell Roof ray passes fin at **`1.485 m`** (clears fin by `+0.365 m`).
   - Rounding the fin to **Pt 2** (`1.20 m` recessed viewing strip beside a `1.60 m` passing strip) snaps the illusion open to reveal the `0.90 m` tabletop, movable miniature red sofa, and `2.10 × 0.70 m` Bubble Villa case. Looking *back* through the tiny villa window frames the real full-size alien palms and Lucky Tree across the lagoon (`connected-worlds.md`).

---

## 3. Complete Imagineering Visual Design Application Matrix (`theme-park-visual-design.md` §§1–18)

Every applicable section of [Theme Park Visual Design (`theme-park-visual-design.md`)](../../theme-park-visual-design.md) directly governs our 2D floor plan geometry, materials, and zoning:

| Section | Imagineering Principle | Direct 2D Floor Plan & Spatial Application at Wonder Wheel |
| --- | --- | --- |
| **§1 Core Idea** | No visual contradictions · One story at a time · Architecture of reassurance | Every district is bounded by full-height visual baffles or `≥ 4.5 m` cross-dissolves so modern retail fixtures, crew carts, and clashing genres never share a single frame. Even `L1 Grin Theatre` and `S3 Goo Falls` preserve dry, level floors, steady `4000K` price lighting, visible exits, and bright bypasses. |
| **§2 Layout & Controlled Views** | Berm · Weenie · Hub-and-Spoke · Squeeze & Reveal · Hide & Show · Loops · Prospect & Refuge | Exterior basalt berm (`z = -18..0 m`) hides exterior arrival roads & masks the Tilted Sky-Wheel on entry; **`S9` Tidekeeper Spring** acts as single central Hub Weenie; **`2.90 m` structural / `2.40 m` foliage squeeze → `18.50 m` atrium reveal** (`6.4×`); zero dead-end retail spurs (every wing loops back to the central ring or cross-promenade); recessed benches under overhangs provide Prospect & Refuge overlooking water/shows. |
| **§3 Sculpted Rock, Cliffs & Overhangs** | 5 rock languages · Consistent geological dip · Water-carved stains · Disguised structural supports | **Sandstone** (horizontal warm bands) in `SD Fossil Dig` & `R1–R3 Ride Canyon`; **Blue-plum Basalt** (vertical faceted columns) at Arrival Berm & `S9` Spring backdrop; **Karst/Agate** (pitted caves, hanging native vines) at `S7 Agate Lagoon` & `A4 High Orchard`; **Fractured Slate** at `S5 Understone`; **Geode Basalt/Crystal** at `A2 Crystal Choir`. Steel columns inside `A4` & `S9` are disguised inside hanging native root/vine clusters (`§3` Pandora principle). |
| **§4 Faking Scale & Distance** | Shrinking upper stories · Fading color with height · Protected forced-perspective sightlines | **Attic Village Islands (`S9` upper crown, `y = +12.2..+15.0 m`):** Built at `5/8` scale with lighter atmospheric violet-mist paint and tiny funicular windows; kept `≥ 1.08 m` clear of full-size guests behind clear glass guards. **`S7` Bubble Villa (`1.12 m` fin):** Keeps full-size shelves/people out of the backdrop sky cone. **Exterior Stepped Mesas:** Dwarf native shrubs on upper tiers pale into cobalt haze. |
| **§5 Biomes & Planting** | 7-layer native alien biomes · Ruth Shellhorn repeating thread · Stepped "birthday-cake" planters | All flora are 100% original Esper Elfy species (zero Earth oaks/pines/animals): **(1) Landform:** basalt/agate shelves; **(2) Canopy:** luminous curled ferns & lantern-pod arches (`A4`, `S9`); **(3) Middle:** stepped agate planters screening adjacent lands; **(4) Groundcover:** bioluminescent moss & smooth river-pebble inlays; **(5) Edge dressing:** hanging root-tendrils softening floor joints; **(6) Hero plant:** `Lucky Tree` rainbow trunk (`S3/S7`) & `Little Wild` splitting lantern-pod (`A4`); **(7) Air:** subtle light shafts & enclosed glass misting (`Tom Neff` tile chamber, dry walkways). Repeating pale-mint curled fern acts as the park-wide unifying botanical thread. |
| **§6 Water** | Gravity-driven palettes · Acoustic masking · Night reflection doubling · Barrier-free separation | Single gravity chain powered by the **Tilted Sky-Wheel Aqueduct** (`+10.2 m`) → **`S9` Tidekeeper Spring** (`opal-cyan`) → **`L3` Clock Garden** (`petrol blue`, `+6.0 m`) → **`S7` Agate Lagoon & `Lucky Tree`** (`luminous turquoise`, `0.0 m`) → **`S3` Goo Falls** (`sealed acid-lime industrial vat`, `0.0 m`) → **`L1` Grin Theatre** (`garnet reflecting pool` beneath charcoal causeway) → **`A2` Crystal Choir** (`dark moss mineral pool`). Falling water at `Gel Falls` drops noise `62 → 48 dBA`; still East Lagoon doubles Sky-Wheel at night; flush framed glass river strip crosses Sky Hall promenade underfoot. |
| **§7 Color** | 60/30/10 per land · `ΔL* ≥ 15` grayscale separation across EVERY neighbor · Shared path neutral | Unified warm-basalt neutral path stone (`#6E6A75`, `L* = 45.2`) threads all public circulation. Every district follows strict `60% dominant / 30% secondary / 10% action-only accent` — verified mathematically below so **all 28 adjacent district borders achieve CIE `ΔL* ≥ 17.9` (zero failures!)**. |
| **§8 Transitions Between Areas** | Cross-dissolve · Bridging object · Neutral passage · Hard cut · Slow reveal · Buffer zone | **Cross-dissolve:** `S3` Goo → `S7` Lagoon (`4.5 m` agate arch), `G1` Relay → `GX` Game Night (`brass trace forks into rubber`). **Bridging object:** `Lucky Tree` fountain between `S3` & `S7`; `Little Wild` greenhouse between `A3` Cloud Room & `A4` Orchard. **Hard cut:** `L1` Grin Theatre twin `90°` light-locks; `S5` Understone shutter tunnel. **Slow reveal:** Arrival berm → `S9` Spring; `A2` split geode → puzzle room. **Buffer zone:** `REST` Sensory Retreat (`+4.0 m` acoustic vestibule); `WC` The Pond reed screen. |
| **§9 Buildings, Props & Shape Language** | Basic geometric shape per land · Themed trash/lamps · In-world drainage · Story props | **Circles/Arcs** (friendly): `S9` Spring, `S6` Tumble Yard, `A3` Cloud Room, `SHOW` Midway. **Squares/Hexes** (stable/technical): `G1` Relay Works, `S5` Understone, `S1` Star Post. **Points/Spikes/Arches** (magical/thrilling): `L1` Grin Theatre (teeth/velvet), `A2` Crystal Choir (shards), `S3` Goo Falls (pipe ribs). Every trash bin, luminaire, and `RH HVAC` / `Power Pro's` service badge is themed per land. |
| **§10 Aging & Surface Texture** | Story-driven patina (dirt in corners, wear on handles, damp low, faded high) | `S3` Goo Falls concentrates rust streaks below pipe joints & wear on yellow grate chevrons (keeping floors clean/dry); `L1` Grin Theatre puts lime crust around brass screws & a missing enamel tile near `H2` ticket shutter; `S5` Understone shows oil-warm patina on garage hinges & bench edges; `A1` Opal Atelier stays crisp lacquer-fresh. |
| **§11 Ground & Paving** | Border-change signal · Pressed story inlays · Softened non-parking-lot edges | Every threshold swaps paving texture + joint rhythm so routes read in grayscale & with eyes down: curving brass strips (`L1`, `S9`), flush micro-grate (`S3`), rainbow patterned boardwalk (`S7`), terracotta canyon slabs (`R1–R3`), split brass PCB traces (`G1/GX`), mossy tile with native creature tracks (`A4`), flush glass river strip (Sky Hall). |
| **§12 Lighting & Night Version** | 6-layer stage lighting (Base / Path / Feature / Windows / Accent / Landmark) · Low raking rock light | Designed twice (Day + Night Circuit mode): **(1) Base:** cool `15–30 lux` ambient in theatrical lands, `250–350 lux` crisp neutral in retail/checkout/bypasses; **(2) Path:** warm `2700K` pools along brass strips; **(3) Feature:** low `15°` side-raking light on sculpted rock (never flat front floods); **(4) Windows:** glowing Attic village & `T6 017` dining interiors; **(5) Accent:** `T6 027` arcade tubes, `Matchlight` flame, bioluminescent pods; **(6) Landmark:** Tidekeeper eyes & Tilted Sky-Wheel rim remain brightest points in view. |
| **§13 Sound & Smell** | Directional sound zones · Quiet gaps · Hidden speakers · Local scent cues | Hyper-cardioid overhead arrays keep cross-aisle spill `< -15 dB` outside each zone. Mandatory **`≥ 6 m` quiet acoustic valleys (`≤ 48 dBA`)** separate every show (`S9` ↔ `S3`, `L1` ↔ `L2/REST`, `SHOW` ↔ `L3/L4`). Subtle local scent emitters (recirculating filtered): mineral rain (`S9`), sweet cedar-resin (`A4`), warm baked plant-vanilla (`L4/DIN`), clean ozonic mist (`S7`), zero acrid chemical odor in `S3`. |
| **§14 Movement (Kinetics)** | 3 rhythms (constant / periodic / rare) · Vehicles as scenery · `prefers-reduced-motion` static parity | **Constant:** Sky-Wheel water-siphon rotation, Night Circuit train glides, `Gel Falls` shimmer, marble runs (`L3`). **Periodic (60–90 s):** Tidekeeper 90 s Sixth-Boat cycle, Midway Mechanical Band 5-min set, `Cronen 343` slow pulse. **On-Demand/Rare:** `H3` Brass Palm Devoura/Mab show, `Lucky Tree` coin-drop light spiral, `Understone` folding mech finger. Every single zone retains 100% spatial & narrative readability when motion is paused. |
| **§15 Hiding the Machinery** | Go Away Green · Blending Blue · Underground `TUBE` · Layered screening · Back-of-house outside berm | All freight docks, `DUG` staging, `OPS`, and `TUBE` (`y = -6.0 m`) sit behind the west acoustic bulkhead or underground. Exterior HVAC chillers and aerial freight aprons sit behind the `6 m` north-west planted berm painted **Go Away Green** (`#5C6E58`) & **Blending Blue** (`#7C98B3`) against the sky. Interior ceiling rigging & backstage doors use matte soot (`#140F16`) or district-matched flush camouflage seams. |
| **§16 Case Studies** | 6 benchmark syntheses applied directly to Wonder Wheel | **Tokyo DisneySea:** Central mountain/spring does 4 jobs (exterior icon, interior divider, multi-floor show, dining backdrop). **Cars Land:** Stepped mesa walls screen freight/parking. **Pandora:** Floating Attic village & glowing non-Earth night flora. **Galaxy's Edge:** Gradual discovery in `S5`/`A4` instead of flat signs. **Big Thunder:** Night Circuit train weaves organically through sculpted cliffs. **Epic Universe:** Full portal separation for `L1` Grin Theatre & `S5` Understone. |
| **§17 Common Mistakes Audit** | Prevent all 9 fatal pitfalls | (1) Quiet neutral floor/wall rests between detailed hero fixtures; (2) 60/30/10 reserves saturation for 10% focal accents; (3) Tidekeeper hidden by `2.40 m` lip until reveal step; (4) Multi-scale rock massing (macro/meso/micro); (5) Every neighbor shifts ceiling + floor + `ΔL* ≥ 15` + sound; (6) Full-size fixtures barred from forced-perspective cones (`S7` villa, Attic village); (7) Targeted story wear only; (8) 6-layer theatrical night palette; (9) Recessed quiet pockets & `REST` retreat between shows. |
| **§18 Design Worksheet** | 6-point verification gate per land | All 26 rooms/zones pass thumbnail recognition, grayscale `ΔL* ≥ 15`, L/M/C shot composition, zero-sensory wayfinding, zero story contradiction, and `≥ 1` sheltered Prospect & Refuge bench/recess per wing. |

### Verified 60 / 30 / 10 District Color Palettes & Grayscale Luminance Matrix (`ΔL* ≥ 15` Proof)

All CIE `L*` values below were computed directly from linearized sRGB luminance (`Y`) of each district's **60% dominant envelope color**. Every single one of the **28 adjacent district borders** meets **`ΔL* ≥ 17.9`** (exceeding the `≥ 15` requirement with zero failures!).

| District | 60% Dominant (Envelope/Floor) | `L*` | 30% Secondary (Fixtures/Trim) | 10% Accent (Action/Wayfinding) | Key Adjacent `ΔL*` Checks |
| --- | --- | ---: | --- | --- | --- |
| **Arrival Forecourt** | Slate Cobalt Basalt `#3E4C6E` | `32.5` | Weathered Plum Rock `#5A4A68` | Mint Rim / Warm Brass `#7EEAE7` | ↔ `S9` (`22.6`) |
| **`S9` Tidekeeper Spring** | Deep Plum Vault `#211535` | `9.9` | Faceted Cobalt `#4083E8` | Opal Mint / Warm Eyes `#7EEAE7` | ↔ `S1` (`51.2`), `S2` (`69.9`), `S6` (`76.0`), `S7` (`53.3`) |
| **`S1` Star Post / Checkout** | Warm Terracotta Stone `#B88A6A` | `61.1` | Deep Plum Canopy `#522B47` | Amber Till Numbers `#FFBC62` | ↔ `S9` (`51.2`) |
| **`S2` Print Shop** | Bright Cream Newsprint `#D8C2B0` | `79.8` | Ink-Berry Rollers `#6E245A` | Cyan/Magenta Print Ribbon `#FFA1CF` | ↔ `S9` (`69.9`), `S3` (`62.9`), `S4` (`55.8`) |
| **`S3` Goo Falls** | Dark Oiled Pipe-Pine `#172E28` | `16.9` | Rusted Magenta-Iron `#6E3848` | Acid Lime Ooze / Yellow Chevrons `#BDFF32` | ↔ `S7` (`46.3`), `S2` (`62.9`), `S5` (`18.3`) |
| **`S7` Agate Lagoon** | Luminous Jade-Turquoise `#46A8A0` | `63.2` | Banded Tangerine Agate `#D97E4A` | Bubble Pink Villa `#FF84BD` | ↔ `S3` (`46.3`), `S4` (`39.2`), `S8` (`18.7`), `S9` (`53.3`) |
| **`S6` Tumble Yard** | Sunlit Warm Birch-Sand `#E6D5B8` | `85.9` | Soft Teal Pads `#3A7880` | Honey Marigold `#FFC457` | ↔ `S9` (`76.0`) |
| **`S5` Understone (Lip)** | Weathered Slate-Shale `#58505C` *(inner cave `#201B24`, `L* 11.4`)* | `35.2` | Charcoal Garage Shutter `#302C36` | Amber Workshop Lamps `#FFBD4B` | ↔ `S3` (`18.3`), `SD` (`31.3`) |
| **`SD` Fossil Dig** | Layered Ochre Sandstone `#C29B6B` | `66.5` | Warm Umber Timber `#5C432C` | Amber Dig Lanterns `#FFD276` | ↔ `S5` (`31.3`), `G1` (`47.5`) |
| **`G1` Relay Works** | Deep Cobalt Rubber `#1A2B5E` | `19.0` | Industrial Steel Rib `#4A5878` | Electric Cyan / Yellow Enamel `#38EFFF` | ↔ `SD` (`47.5`), `GX` (`24.5`) |
| **`GX` Game Night** | Mid-Bright Plum-Lilac `#7A589C` | `43.5` | Matte Charcoal Console `#2E243D` | Neon Rose Contacts `#FC76D8` | ↔ `G1` (`24.5`), `R1–R3` (`26.9`) |
| **`R1–R3` Ride Canyon** | Sunlit Canyon Sandstone `#DDA05A` | `70.4` | Sooty Iron / Rust Arch `#6B3424` | Signal Orange / Turquoise `#FF8955` | ↔ `GX` (`26.9`), `S8` (`25.9`) |
| **`S8` Skyway** | Brushed Steel-Cerulean `#3B6E94` | `44.5` | Graphite Track Loop `#2B3442` | Pit-Lane Amber `#FDAB35` | ↔ `R1–R3` (`25.9`), `S7` (`18.7`), `S4` (`20.5`) |
| **`S4` Vinyl Arches** | Deep Collector Plum `#482E5C` | `24.0` | Satin Charcoal Blisters `#282230` | Electric Orchid Glow `#CF91FF` | ↔ `S2` (`55.8`), `S7` (`39.2`), `S8` (`20.5`) |
| **`L1` Grin Theatre** | Matte Soot-Black Cherry `#140F16` | `5.0` | Scab-Red Velvet `#8B2433` | Bone Ivory / Aged Brass `#E9DBB1` | ↔ `L2` (`39.3`), `L5` (`22.9`) |
| **`L2` Listening Room** | Muted Mid-Light Teal Felt `#4A6E7A` | `44.3` | Walnut / Matte Brass `#7A5C44` | Mint Sound-Wave Trim `#89E8BB` | ↔ `L1` (`39.3`), `REST` (`37.0`) |
| **`REST` Sensory Retreat** | Pale Calming Sage-Mist `#B8CFC9` | `81.3` | Warm Birch Slats `#C8B498` | Soft Pearl Wayfinding `#EAECEB` | ↔ `L2` (`37.0`) |
| **`L5` Cast Parade** | Heroic Cobalt-Indigo `#3E3A78` | `27.9` | Brushed Titanium Cases `#6A7088` | Coral Hero Spot `#FF758D` | ↔ `L1` (`22.9`), `L6` (`17.9`) |
| **`L6` Vinyl Vault** | Mid-Light Slate Lavender `#766494` | `45.8` | Dark Plum Window Frames `#381D50` | Collector Violet `#E795FF` | ↔ `L5` (`17.9`) |
| **`SHOW` The Midway** | Carnival Crimson-Berry `#7E2448` | `29.8` | Deep Navy Tent Rib `#282848` | Marigold Marquee Bulbs `#FFD645` | ↔ `L3` (`32.3`), `L4` (`52.2`) |
| **`L3` Clock Garden** | Warm Honey-Brass Timber `#B88E68` | `62.1` | Petrol-Blue Water Trough `#1E5468` | Orbiting Gold Gears `#FFDD73` | ↔ `SHOW` (`32.3`), `L4` (`19.9`) |
| **`L4` Sky Canteen / `DIN`** | Sunlit Ivory-Terracotta `#E3C8A4` | `82.0` | Blue-Inlaid Stair Arch `#2A5C8A` | Warm Lava-Fall Amber `#FF9844` | ↔ `L3` (`19.9`), `SHOW` (`52.2`) |
| **`A1` Opal Atelier** | Iridescent Pearl-Rose `#C99EB4` | `69.6` | Cream Lacquer Wardrobes `#F0E6EC` | Champagne Brass Runway `#FFE098` | ↔ `A2` (`52.6`), `A3` (`20.8`) |
| **`A2` Crystal Choir** | Deep Geode Indigo `#282258` | `17.0` | Dark Moss Stone `#2A3E36` | Prismatic Cyan Shards `#8CF8FA` | ↔ `A1` (`52.6`), `A4` (`19.7`) |
| **`A3` Cloud Room** | Luminous Warm Cloud-Cream `#EDE2D5` | `90.4` | Soft Mauve Cushions `#8C687E` | Peach Reading Glow `#FFDAAA` | ↔ `A4` (`53.7`), `A1` (`20.8`) |
| **`A4` High Orchard** | Rich Canopy Forest-Jade `#2E6044` | `36.7` | Terracotta Clay / Brass `#9C583C` | Lantern-Pod Chartreuse `#CDF96D` | ↔ `A2` (`19.7`), `A3` (`53.7`) |

---

## 4. Show, Entertainment & Roaming Performer Engineering

### 4.1 Central Tidekeeper Sixth-Boat Show (`S9`, Multi-Floor Atrium)
- **Compression-and-Reveal Entry Geometry (Verified Trigonometry):**
  - Portal `P0` (`z = 0.0 m`, `3.40 m W × 2.90 m H` structural basalt lintel) leads beneath a suspended native fern foliage valance extending to **`z = +5.30 m` at `y = +2.40 m` clear headroom** *(adjusted `+0.43 m` north from `show.md`'s `z = 4.87 m` to match the `z = 20.0 m` Spring center; scales linearly by `Δz_lip = 0.20 · Δz_spring` if Agent 1 adjusts Spring `z`)*.
  - *At Spawn (`z = +1.60 m`):* Eye rays aimed at Tidekeeper's amber eyes (`z = 20.0 m, y = 9.10 m`) strike `z = 5.30 m` at `y = 2.59 m` (`0.95 m` child), `2.75 m` (`1.15 m` seated), and `3.15 m` (`1.65 m` adult) — **100% hidden above the `2.40 m` lip!** Meanwhile, the still glowing spring pool (`y = 0.80 m`) is completely visible beneath the lip (`0.92..1.48 m`), reading as an ordinary fountain until the first drop rises.
  - *At Reveal Step (`z = +4.80 m`, two paces later):* Eye rays pass `z = 5.30 m` at `1.22 m` / `1.41 m` / `1.90 m` — **all clearing `2.40 m` by `+0.50 m` to `+1.18 m`** as the ceiling vaults violently upward from **`2.40 m / 2.90 m` to `18.50 m`** (`6.4×` vertical expansion), revealing Tidekeeper's faceted opal-and-cobalt face against the dark plum dome (`#211535`, `12.11:1` mint rim contrast)!
- **Three-Floor Integrated Payoff:**
  - **Station (`y = 0.0 m`):** `11.30 × 5.00 m` island at `(0, 20)`. Four curved **recessed spectator seating pockets** (`1.80 m` deep × `4.80 m` arc each, capacity `24` seated + `8` wheelchair/cart bays) sit tucked *inside* `r = 7.5..9.3 m`, leaving the **`4.20 m`-wide primary circulation ring (`r = 9.3..13.5 m`) 100% clear** for BOPIS runners, strollers, and passing carts during the `36–70 s` show peak!
  - **Loop Overlook (`y = +6.0 m`):** `2.40 m`-wide frameless clear structural-glass guard bay centered on `x = 0` with etched gold cradle marks (`y_rel = 0.884 m / 0.969 m / 1.278 m`) optically docking the rising sixth boat across the void while preserving continuous collision and handrail support.
  - **Attic Overlook (`y = +12.0 m`):** Matching `2.40 m` clear glass bay (`no opaque top bar at 1.05 m`) so `0.95 m` and `1.15 m` seated guests see the low-slung Attic village funicular windows lighting up one by one (`y = +12.20..+14.80 m`), including the miniature-store-inside-the-store room linked to `A1`.
- **Show Focus & Reduced-Motion Parity:** During the `36–70 s` climax, the Night Circuit train holds briefly behind the north ridge and nearby bright effects pause; with `prefers-reduced-motion` ON, the open glowing seed, hanging rising drop, and lit village street hold cleanly as a permanent tableau.

### 4.2 The Midway (`SHOW`, Loop East Deck — `y = +6.0 m`)
Fixing every defect observed in Study 03 [`ww-SHOW.jpg`](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), The Midway (`18.0 m × 14.0 m` = `252 m²` gross) is partitioned into four spatially disciplined zones with zero spill into the main circulation lane:

1. **Mechanical Band Stage & Audience Recess:**
   - Recessed `5.0 m W × 3.2 m D` proscenium stage (`+0.45 m` deck, acoustic rear shell `STC 52`), backed by a locked **`2.2 m`-deep Animatronic Maintenance Envelope** (`11.0 m²`, direct door to East Service Core for hydraulic/servo access without crossing public space).
   - Dedicated **`4.5 m × 3.0 m` (`13.5 m²`) recessed audience pocket** stepped completely off the `3.6 m` East Loop promenade so watching families never block lift traffic.
2. **Token Arcade & `T6 027 / 028` Alien Game Bay:**
   - Semi-circular cluster of 6 playable cabinets (`1.5 m` player depth + `1.2 m` companion margin, `≥ 1.5 m` escape aisle) featuring low radial tentacle consoles (`0.72 m` height) and tall dual-bank four-hand crystal cabinets (`0.90 m` & `1.35 m` decks) with floating translucent score panels (`esper-elfy-world.md#alien-arcade`).
3. **Clearly Costumed Roaming Performer + Dedicated Escort:**
   - **Mandatory Human-Free / Non-Animatronic Visual Distinction:** The roaming Esper Elfy mascot performer is unmistakably differentiated from stage animatronics by **(a) visible articulated fabric/vinyl suit seams & breathable mesh collar**, **(b) a high-contrast illuminated Wonder Wheel Staff Badge** worn on a brass chest lanyard, **(c) unscripted responsive greetings** (kneeling to `0.95 m` child height, gesturing dynamically), and **(d) a uniformed plain-sight Escort** (`1.2 m` lateral offset) managing line pacing, rotation timers, and guest comfort.
   - **Recessed Greeting Pocket:** **`4.0 m × 3.8 m` (`15.2 m²`, exceeding the `≥ 3.5 × 3.5 m` requirement)** lined with sound-damped crimson-berry felt and framed by a warm brass arch off the through lane (holds `6–8` waiting families completely off traffic).
   - **Discreet Backstage Entry & Performer Support Suite:** A flush double-door acoustic/light-lock portal (`1.4 m` wide, camouflaged into the rear crimson drapery seam) opens directly off the back of the greeting pocket into an **`18.0 m²` Performer Changing, Cooling & Hydration Room** (`18°C` dedicated spot-cooling unit, articulated shell drying rack, cushioned bench, chilled water tap, full mirror, radio charger; `12 m` straight shot to East Service Lift; `≤ 15 s` off-stage rotation).
4. **Bright Quiet Bypass (`3.2 m` clear):** Runs continuously along the west Atrium-balustrade edge of `SHOW` (`3500K` / `300 lux`, `≤ 52 dBA`), shielded from the band and greeting queue by an angled acoustic planter spine (`height 2.1 m`, `NRC 0.80`), giving families and lift users a calm direct path between `East Lantern Lift`, `L3 Clock Garden`, and `L4 Sky Canteen`.

### 4.3 Esper Elfy `T6` & Walk-Under Setpieces (Child-Describable Landmarks)
Satisfying the brief's gold standard (*"A child should be able to tell a friend how to find the tooth girl by describing what they walked under"*):

| Setpiece / District | Spatial Choreography & Walk-Under Geometry | Bright / Accessible Bypass & Reduced-Motion Parity |
| --- | --- | --- |
| **Understone / Matt's Garage (`S5`)** | Disneyland-tunnel-inspired fractured-slate rock lip (`2.80 m` apparent dark angled ribs masking **`3.20 m` real clear headroom**, `3.60 m` walk width). Mid-tunnel `Dream Works` tabletop diorama transitions rock strata into a model-scale ridge. Opens into the dark workshop cutaway under a **half-built giant mech** whose articulated snap-joint finger casts its shadow across the assembly bench (tiny forgotten teacup inside matches the boxed kit!). Exit features `Matt's Garage` miniature working spring-pull shutter at `0.90 m` hand height (`bopis-floor-plan-revisions.md`). | Parallel **`3.00 m`-wide bright exterior bypass** skirts outside the fractured-slate cliff (`350 lux`), rejoining `SD Fossil Dig` and `G1 Relay Works` without entering the dark tunnel. Reduced motion holds the mech finger mid-snap over the illuminated bench. |
| **Fossil Dig (`SD`)** | Giant alien prehistoric **long-neck sculpted/skeletal bridge** spans **`6.50 m`** directly overhead across the `4.00 m` main walk (`≥ 3.60 m` clear underbelly height), guiding children straight under the rib-arch into recessed sand-free tactile excavation tables (`0.75 m` & `0.95 m` dual heights). | Open-sided `4.00 m` dry stone walk directly below bridge; zero pinch points (`1.80 m` passing strip beside recessed dig pits). |
| **High Orchard (`A4`)** | Rainforest-Cafe-inspired **walk-under native alien canopy** (`Little Wild` brass-edged greenhouse + `The Plant Room` hanging folded lantern seed pods splitting open `3.40 m` overhead directly above matching boxed clay pots + `Stillgrove` miniature alien tree beneath its full-scale counterpart). Canopy parts dramatically on the north-east terrace (`Sky Gardens` motif) to reveal the **stepped cobalt-and-plum exterior mountain mesas**, the `T6 023` forked tower crown, and the **Tilted Sky-Wheel** below. **Native Fauna Note:** Legacy red dragon stand-in (`ww-A4.jpg`) is explicitly replaced by an original Esper Elfy **feathered-vane spire-glider**! | Level `3.40 m` dry mosaic path beneath canopy (`Tom Neff` misting chamber sealed behind glass so floor stays 100% dry). Static backlit pods maintain full glow with motion off. |
| **Alien Arcade (`T6 027/028` in `G1`/`GX`/`SHOW`)** | Thick curved green-shell hardware with circular joints (`027`) + overhead translucent cyan-pulse conduits feeding a central violet energy column (`028`). Pairs **low radial tentacle consoles (`0.72 m` deck)** beside **tall dual-bank four-hand crystal cabinets (`0.90 m` & `1.35 m` decks)** with angled floating spectator score panels. | `1.50 m` companion standing pocket + open lateral exit lane on every cabinet so no guest is boxed in mid-game. Sculpted shell & crystal hardware read distinctly alien even with power/motion OFF. |
| **Dining / Garden Floor Windows (`T6 017/059` across `A4`/`DIN`/`L4`)** | Attic Garden Pergola (`A4`, `T6 059`) sets two flush structural laminated non-slip **glass floor windows (`1.80 m × 1.00 m`)** opposite burgundy benches: Window 1 reveals a glowing amber mineral-lava fissure stream (`dry enclosed theatrical trough`); Window 2 looks directly down into the **round pedestal tables, hourglass stools, and blue-inlaid stair arch** of `DIN` Canopy Dining (`T6 017`) below! From seated dining eye height (`1.15 m`), diners look past native palms through a rounded window at the glowing lava fall and across the East Lagoon to the **Tilted Sky-Wheel**. | Continuous solid terracotta stone walk (`≥ 2.20 m` wide) runs beside every floor glass panel so guests uncomfortable walking over glass pass effortlessly on solid stone. |

---

## 5. Bidirectional View & Return-Journey Wayfinding Table

Every major threshold below is choreographed **in both directions** and audited for **Zero-Sensory Return Parity** (Sound OFF + Color OFF / Grayscale + Motion OFF): every return route repeats the **violet ringed `Spring · Tills` emblem (distinct geometric ring-and-drop silhouette)** + **notched warm-brass tactile/visual floor strip** + **unique portal outline** leading directly back to `S9` Spring, Lantern Lifts, and `S1` Star Post Checkout.

| Threshold (Zone A ↔ Zone B) | Inbound View (FG / MG / BG / Overhead) | `§8` Transition Style | Return View (Leaving District) | Zero-Sensory Return Wayfinding (Sound/Color/Motion OFF) |
| --- | --- | --- | --- | --- |
| **1. Arrival Forecourt → `S9` Tidekeeper Spring** | **FG:** Basalt berm & brass triple-arc floor inlay (6 pips, 1 dark). **MG:** `P0` portal (`3.4×2.9 m`) & calm glowing spring basin. **BG:** Dark plum backdrop (eyes hidden!). **OH:** `2.40 m` fern valance → opens to **`18.5 m` vault** at `z=+4.8 m`. | **Slow Reveal + Squeeze & Reveal** | Looking south from Spring: sunlit cobalt forecourt arch frames distant stepped mesas; direct no-purchase exit lane bypasses `S1` tills cleanly. | Distinct wide arched daylight portal silhouette + notched brass triple-arc floor inlay pointing straight to `EXIT / NIGHT CIRCUIT`. |
| **2. `S9` Spring → `S3` Goo Falls** | **FG:** Limestone edge breaks into steel grate chevrons. **MG:** Curved glazed green vat + bumper wheels; **`52°` bend hides exit & Cronen 343**. **BG:** Rusty pipe ribs receding into curve. **OH:** Gloxnor's hand (`≥ 3.25 m`) & overhead valve pipe. | **Hard Cut (Sluice) + Parallel Bright Bypass** | Leaving south from `S3` (or bright Clean Valve Arcade): pipe ribs frame the calm deep-plum Spring void & bright warm-terracotta `S1` Checkout canopy ahead. | Notched brass floor ribbon merges out of grate kerb → points to ringed `Spring · Tills` totem (`18 m` straight to `S1` tills). |
| **3. `S3` Goo Falls → `S7` Agate Lagoon / Bubble Villa** | **FG:** Rusty pipe dissolves into banded Tangerine Agate arch. **MG:** Glass `Gel Falls` curtain → **Lucky Tree** turquoise plaza. **BG:** `1.12 m` agate fin frames floating pink Bubble Villa roof. **OH:** Industrial ribs open into luminous jade-teal vault. | **Cross-Dissolve + Bridging Object (`Lucky Tree`)** | Looking back through tiny Bubble Villa rear window reveals real alien palms & Lucky Tree; rounding lagoon frames dark-plum `S9` arch & `West/East Lifts`. | Distinct domed-arch Spring portal silhouette + continuous brass border strip along rainbow boardwalk edge back to `S9` & `East Lift`. |
| **4. `S9` Spring → `S5` Understone & `SD` Fossil Dig** | **FG:** Warm amber raking lamps on fractured slate. **MG:** Charcoal 4-pane shutter (`Matt's Garage`) & narrow rock seam framing one lit collectible. **BG:** Giant half-built mech / long-neck bridge. **OH:** `2.8 m` apparent dark ribs (`3.2 m` clear) / `3.6 m` long-neck bridge. | **Hard Cut (Tunnel) + Bright Exterior Bypass** | Exiting `S5` past working miniature `Latch` shutter (or back under `SD` long-neck): dark rock lip frames the towering glowing `S9` Tidekeeper across open floor. | High-contrast silhouette of Tidekeeper ring-emblem illuminated at `300 lux` neutral white directly along brass seam back to `S9` & `West Lift`. |
| **5. `S5`/`SD` → `G1` Relay Works & `GX` Game Night** | **FG:** Brass stone seam forks into twin controller traces on cobalt rubber. **MG:** `T6 027` radial & 4-hand cabinets; Mech kits face Game Night. **BG:** Glowing violet energy column (`T6 028`). **OH:** Click-together robot elbow/rib arch (`3.4 m` clear). | **Cross-Dissolve (Material + Inlay)** | Twin brass floor traces converge back into single solid bar leading straight out to `SD` sunlit ochre sandstone & `S9` water reflection. | Converging V-shaped raised brass trace on dark floor points unambiguously south-west to `Spring · Tills` & `West Lift`. |
| **6. `GX` Game Night → `R1–R3` Ride Canyon & `S8` Skyway** | **FG:** Cobalt rubber shifts to warm terracotta treadway. **MG:** Sweeping orange ride-on trial bank (`R1/R2`) & double-height hover skiff court (`R3`). **BG:** High rust arch & viaduct view. **OH:** Moving skiff shadow & diagonal cycle rail (`≥ 4.2 m` clear). | **Cross-Dissolve + Double-Height Reveal** | Leaving `R3`/`S8` south-west: sweeping tread tracks straighten into the `5.0 m` Sky Hall glass-river promenade; water shimmer marks the turn back to `S9`. | Flush glass-river strip + notched brass edge leads to `East Gate (P1)` marked with ringed `Spring · Tills` portal silhouette. |
| **7. `S9` Spring → `S2` Print Shop & `S4` Vinyl Arches** | **FG:** Warm cream plaster paving & stamped wax-star floor tiles. **MG:** Overhead parcel tube opens into `Ink Parade` roller & five glowing collector blister arches (`S4`). **BG:** Glowing silhouettes pointing up to `L6`. **OH:** Curling printed paper ribbon (`3.2 m` clear). | **Bridging Object (Overhead Parcel Tube)** | Looking south out of `S2`/`S4`: bright cream/plum arches frame `S9` Spring island and `S1` Star Post checkout counters (`12 m` away). | Unobstructed direct line of sight to `S1` amber till beacons + ringed `Spring · Tills` brass kerb strip. |
| **8. Loop Deck (`z=+40..44`) → `L1` Grin Theatre** | **FG:** Calm teal/brass bypass + `OPT-IN SCARE` brass plaque. **MG:** Two `90°` matte-soot light-lock bends (`zero faces/eyes visible`). **BG:** Black-cherry curtain resolves into Devoura's toothed mouth & Mab at `d = 4.0 m`. **OH:** `3.20 m` velvet soffit → `4.8 m` vault. | **Hard Cut (Twin `90°` Light & Sound Locks)** | Exiting `H8` east lock past `Matchlight`'s warm flame: curved brass floor ribbon emerges into `300 lux` bright Loop bypass facing `Odd Squad` & open Atrium void. | Continuous curved brass ribbon + immediate south balustrade totem bearing ringed `Spring · Tills` emblem pointing `22 m` to `West Lift`. |
| **9. Loop Deck → `L2` Listening Room & `REST` Retreat** | **FG:** Teal acoustic felt & matte brass inlay. **MG:** Softly lit synth/drum niches (`L2`) transitioning through `4.0 m` quiet vestibule into pale sage-mist recliners (`REST`). **BG:** Glazed calm sky-well. **OH:** Stepped sound-baffle ceiling (`≤ 35 dBA` in `REST`). | **Buffer Zone (`4.0 m` Acoustic Airlock)** | Leaving `REST`/`L2` eastward: calm daylight vestibule opens gently onto the Loop balcony overlooking `S9` Tidekeeper's slow water column (never onto `L1` or `SHOW`). | High-contrast dark-on-light ringed `Spring · Tills` icon + tactile brass floor rail straight `14 m` to `West Lantern Lift` & family WC. |
| **10. Loop Deck → `SHOW` Midway → `L3` Clock Garden & `L4` Sky Canteen** | **FG:** Bright `3.2 m` balustrade bypass skirts crimson-berry Midway pockets (`Band` + `4.0×3.8 m` Performer Greeting Pocket). **MG:** `L3` orbiting brass gears & marble run over petrol-blue water → `L4` sunlit ivory-terracotta dining. **BG:** `T6 017` lava fall & **Tilted Sky-Wheel** across East Lagoon! **OH:** Carnival bulbs → brass clockworks → airy timber trellis. | **Cross-Dissolve + Acoustic Planter Screen** | Leaving `DIN`/`L4`/`L3` westward: `T6 017` blue-inlaid stair arch & warm brass floor line lead past the quiet bypass edge directly to `East Lantern Lift` and Loop boat overlook. | Distinct ringed `Spring · Tills` totem at `East Lift` landing (`16 m` from `L3`, `24 m` from `L4`), visible from dining tables without crossing Midway queue. |
| **11. Attic Deck → `A1` Opal Atelier & `A2` Crystal Choir** | **FG:** Pearl-rose lacquer paving → faceted dark indigo stone. **MG:** Turning couture runway + parallax suspended pearl-wardrobe (`A1`) → **split geode portal** (`A2`) framing puzzle lock table. **BG:** Luminous cyan crystal comb. **OH:** Suspended pearl jewel (`3.5 m` clear) → jagged geode vault. | **Slow Reveal (Split Geode Portal)** | Looking back through split geode & `A1` dollhouse window: bright Attic skylight gallery reveals the central Atrium void & `West Lantern Lift` glass tower. | Angular cyan crystal floor shards merge into notched brass strip pointing straight to `West Lift` (`18 m`) & Attic `Spring · Tills` balustrade sign. |
| **12. Attic Deck → `A3` Cloud Room & `A4` High Orchard** | **FG:** Soft cloud-cream woven floor → terracotta-and-moss mosaic with native tracks. **MG:** Sheltered reading den (`A3`) → `Little Wild` greenhouse & `T6 059` glass floor windows over dining. **BG:** Parted alien canopy framing stepped mesas & **Tilted Sky-Wheel**! **OH:** Hanging lantern seed pods splitting above toy pots (`3.4 m` clear). | **Bridging Object (`Little Wild` Greenhouse)** | Leaving `A4` west through greenhouse arch: canopy frames the bright warm `A3` Cloud Room and the glowing top of `East Lantern Lift` & Attic village funicular. | Raised brass leaf-vein strip turns into notched brass home bar leading `15 m` to `East Lift` + ringed `Spring · Tills` totem. |
| **13. Night Circuit Platforms (`RAIL` / `SKY` / `TREE`) ↔ Store Decks** | **FG:** Ink-blue arched `Last Departure` platform (`24 m` straight, continuous luminous brass tactile edge). **MG:** Warm station windows & single red signal lamp. **BG:** Misty grotto/canopy descent or `S9` interior atrium. **OH:** Slender ink-blue & brass vault ribs (`≥ 4.2 m` clear). | **Hard Cut (Ink-Blue Station Portal)** | Stepping off platform into store: dark misty ink-blue frame bursts into warm-lit `S9` arrival, `Loop` sky-rim, or `A4` High Orchard canopy. | Bold illuminated `01 STATION · TILLS / 02 LOOP / 03 ATTIC` monoliths + ringed `Spring · Tills` symbol at every platform gate. |

---

## 6. Hardest Unresolved Boundary Conflict (Director Escalation)

### Primary Escalation: The Loop-Deck Acoustic, Light & Crowd-Release Isolation Triangle (`L1` / `L2` / `REST` / `SHOW` in a Compact Footprint)

**Affected Agents:** Agent 1 (Footprint & Vertical), Agent 4 (Themed Walks & Entertainment), Agent 5 (Guest Flow & Inclusive Access), Agent 7 (Dining), Agent 9 (Facilities & Independent Challenge).

**The Measured Conflict:**
To satisfy the capital-review mandate to shrink Study 03's oversized `96 × 108 m` (`10,368 m²`) ground plate into a compact, buildable footprint (e.g., `~68–76 m × 78–86 m`), the **Loop Deck (`y = +6.0 m`)** loses `~30–35%` of its Study 03 perimeter length — yet must simultaneously house four acoustically and atmospherically incompatible programs:
1. **`L1` Grin Theatre:** `68–72 dBA` mechanical show bursts, `18 lux` pitch-dark theatrical lock, burst exit surges of `25–35` guests, and **`44 m²` of mandatory dead space** consumed strictly by its two staggered `90°` double-bend light-and-sound locks (`H1`/`H8`) plus `25.9 m²` internal Prop Cellar and `52 m²` rear Scenic Service Corridor (`121.9 m²` non-selling support inside a `546 m²` gross envelope = `22.3%` overhead).
2. **`L2` Listening Room:** Interactive musical instruments requiring `≤ 42 dBA` ambient noise floor immediately next to `L1`'s south/east perimeter.
3. **`REST` Sensory Retreat:** Strict neuro-inclusive quiet sanctuary requiring **`≤ 35 dBA` peak intrusion**, zero light flicker, and zero theatrical crowd surges — sitting on the same West Loop Wing as `L1` in Study 03 (`x = -35, z = 22` vs `L1` at `x = -35, z = 92`).
4. **`SHOW` The Midway:** `70–75 dBA` mechanical band + costumed performer greeting queue (`15.2 m²` pocket + `18 m²` backstage cooling room) sitting on the East Loop Wing directly beside delicate `L3` Clock Garden chimes and `L4` Sky Canteen's quiet dining seating.

**Quantitative Structural Penalty:** Achieving `72 dBA → ≤ 35 dBA` (`37 dB` net attenuation) across a compressed Loop deck requires `STC 60–62` staggered double-stud masonry/gypsum partitions (`0.45 m` wall thickness) + `4.0 m` vestibules, consuming **`~68–84 m²` of scarce Loop deck area** and introducing a potential **`1.8–2.4 m` pinch** along the `4.0 m` West Loop bypass when a `30`-guest Grin Theatre release collides with an arriving `SKY` Night Circuit train (`45` riders) and a cart-pushing family!

### Three Concrete Options for Director Ruling

| Option | Spatial Strategy | Area / Cost Impact | Experience & Risk Tradeoff |
| --- | --- | --- | --- |
| **Option A (Recommended by Agent 4): Split-Level Sanctuary & Mid-Deck Acoustic Buffer** | Keep **`L1` Grin Theatre** at North-West Loop (`z = +46..+65 m`) buffered south by **`L5` Cast Parade** (`20 m` dry retail sound sponge!) and move **`REST` Sensory Retreat** to a dedicated enclosed acoustic sanctuary on **South-West Attic** (adjacent to calm `A3` Cloud Room / `A1` Atelier, `≥ 35 m` & one full concrete slab away from `L1` and `SHOW`), keeping a smaller `22 m²` ground-level quiet waiting alcove inside `HELP` / `WC` The Pond (`Station`). | Saves **`~38 m²`** of thick `STC 62` Loop double-walls; preserves full **`4.0 m`** Grin bypass AND full **`18 m²`** Midway performer cooling room. | **Tradeoff:** Loop-level guests needing a full sensory retreat take the adjacent `West Lantern Lift` (`14 m` away, `12 s` ride) up one level to Attic `REST` (or down to Station `WC` quiet room). Must verify with Agent 5 whether a full `REST` suite is mandatory on Loop itself. |
| **Option B: Keep All Four on Loop, Compress `L1` Theatre Envelope by 22%** | Shrink `L1` from `26 × 19 m` (`494 m²`) down to `21 × 17 m` (`357 m²`), merging `H6/H7/H8` into a tighter single return and inserting a `6 m` `L2` + `STC 62` acoustic wall between `L1` and `REST`. | Recovers **`137 m²`** on Loop; adds higher partition cost (`STC 62` double masonry). | **High Risk:** Compresses `H3` Devoura reveal distance from `4.0 m` down to `2.9 m` (too close for full curtain-as-mouth vertical framing at `1.65 m` eye height!) and shrinks Prop Cellar maintenance access below safe servo-clearance minimums. **Rejected by Agent 4.** |
| **Option C: Relocate `SHOW` Midway Mechanical Band to Ground Forecourt/Atrium Edge, Keep Performer Pocket on Loop** | Move the `75 dBA` Mechanical Band to an acoustic outdoor-adjacent pavilion near `S6` Tumble Yard / South Forecourt; keep only quiet token arcade + `4.0 × 3.8 m` Costumed Performer Greeting Pocket (`≤ 62 dBA`) on East Loop. | Eliminates `~24 m²` of heavy East Loop acoustic baffling; frees space for `L4` quiet dining. | **Tradeoff:** Splits the "Midway" brand story across two floors (`Station` band vs `Loop` performer/arcade), reducing East Loop entertainment draw. |

### Secondary Boundary Handoffs Flagged for Director Alignment
- **Agent 1 & Agent 6 (Wonder Wheel Aqueduct Structural Penetration):** Confirm structural framing at `(x = +28.0 m, y = +9.2 m, z = 0.0 m)` where the exterior **Tilted Sky-Wheel Aqueduct Flume** enters the East Facade and confirm `≥ 8.5 m` clearance to the Night Circuit east descent guideway.
- **Agent 2 & Agent 3 (`S3` Goo Falls ↔ `S7` Agate Lagoon Adjacency):** Study 03 placed `S3` (`x = -35`) and `S7` (`x = +35`) on opposite sides of the building. Agent 4 strongly recommends making `S3` Goo Falls → `Lucky Tree` → `S7` Agate Lagoon / Bubble Villa a **direct adjacent transition** (as specified in `bopis-floor-plan-revisions.md` and `theme-park-visual-design.md` line 30) so messy slime dissolves immediately into the calm jade lagoon and `1.12 m` Bubble Villa reveal.
- **Agent 5 & Agent 9 (Performer Cooling Room & `L1` Scenic Service):** Verify `18 m²` East Loop Performer Changing/Cooling Room connects directly to East Staff Core (`≤ 15 s` off-stage) and `L1` North Scenic Service Corridor (`2.0 m` wide) connects cleanly to West Freight Lift without crossing guest circulation.

---

### Verification Status Summary (Measured vs. Calculated vs. Untested)
- **Measured Geometry (from Study 02/03 drawings & code):** `show.md` Sky-Wheel orbit (`x=34, y=11.69, z=-68`, `32°` tilt, `2.56 m` terrain clearance), `theatre.svg` (`26 × 19 m`, `2.2 m` doors, `4.0 m` bypass, `3.20 m` clear), `villa.svg` (`2.10 × 0.70 m` case, `0.90 m` table, `1.12 m` fin, `1.45 m` roof), `S9` island (`11.30 × 5.00 m`).
- **Calculated Estimates (verified trigonometrically / photometrically in Round 1):** All 28 adjacent CIE `ΔL* ≥ 17.9` grayscale separations; `S7` `1.12 m` fin blocking/clearance rays at `0.95 m / 1.15 m / 1.65 m`; `S9` `2.40 m` foliage lip ray masking at `z = 5.30 m`; `S3` `52°` bend tangent occlusion at `s = 12.4 m`; acoustic `STC 55–62` insertion losses.
- **Untested Assumptions Requiring Dynamic Blockout / Code Review:** Dynamic crowd egress & queue spill during simultaneous `L1` show release + `SKY` train arrival; sprinkler/smoke-exhaust code compliance inside twin `90°` light-lock vestibules (`H1`/`H8`) and `S5` Understone tunnel; structural wind-load engineering on the exterior `32°` cantilevered Sky-Wheel ring and Aqueduct bridge.
