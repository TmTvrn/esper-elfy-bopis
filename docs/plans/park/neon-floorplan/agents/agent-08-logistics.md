# Neon Agent 8 — Receiving, Fulfillment & Stock

**Round 1 Floor Plan Overhaul · Branch:** `neon/park-floorplan-overhaul` · **Base SHA:** `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`  
**Scope:** 2D Floor Plan & Logistics Engineering ONLY (no runtime, 3D, asset, or existing-study edits).  
**Handoff Assignment (Row 8 + Decision Test):** Follow a pallet to a shelf and a pickup order to a numbered bay. Fit flying carriers, apron, inspection, quarantine, storage, unpacking, dispatch, pick carts, three temperature zones, staff express, lifts, last-metre staging, and reverse flows. Test an oversized or rejected load, and rigorously evaluate the brief's working assumption: **eight pickup bays and four freight berths**.

---

## 0. Inspection & Evidence Ledger

All baseline findings below were verified directly against repository source files, drawings, and captured walkthrough frames on base commit `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`. Live WebGL rendering was not run; geometry, movement limits, and visual evidence were audited from the authoritative 3D generator scripts and captured frames as directed by the review brief.

| Source Inspected | Key Measured Facts Extracted |
| --- | --- |
| [Park review README](../../../../../coordination/park-review/README.md) (L1–67) | Round 1 rubric, 9-agent handoff table, Study 03 footprint (`96 × 108 m` guest floor + `62 × 108 m` west staff wing), required evidence categories. |
| [Theme Park Visual Design brief](../../theme-park-visual-design.md) (L1–504) | "Follow a carton" (L64), "Follow an order" (L66), Decision Test table (L70–75: *Eight pickup bays and four freight berths*), and Sections 1–18 (especially §1, §12, §13, §14, §15 *Hiding the machinery*). |
| [Study 03 plan.mjs](../../blockout/plan.mjs) (L1–83) | Level datums (`Station 0 m`, `Loop +8 m`, `Attic +16 m`, `Underway -6 m`), all 42 room coordinates, only 2 guest-hall freight lifts `(-23.5, 57)` & `(+23.5, 57)` and 2 crew-wing lifts `(-71, 57)` & `(-71, 27)`. |
| [Study 03 operations.mjs](../../blockout/operations.mjs) (L1–228) | `DOCK` (`46 × 25 m`), 4 berths at local `x = -16, -6, 6, 16`, animated hover tug sweeping `x = ±12 m` at `y = 4.88 ± 0.73 m` directly over/in front of 5 unpacking benches (`z_local = 6`, workers at `4.95`); `DUG` (`18.6 × 13.4 m` indoor + 8 exterior bays at local `z = 21` → world `z = -6`); `OPS` (`18.6 × 13.4 m`, 3 open pallets); `S1` & `DIN`/`CAFE` counters. |
| [Study 03 mobility.mjs](../../blockout/mobility.mjs) (L1–147) | `TUBE` at `y = -6 m` (`104 × 9 m` E–W + `8 × 28 m` N–S = `1,160 m²`), oscillating shuttles, unscreened `r = 1.66 m` floor pads, Night Circuit (`1,003 m`) flying over west wing (`x = -123..-57`, `z = 65..117`, `y = +10.8..14.5 m`). |
| [Study 03 navigation.mjs](../../blockout/navigation.mjs) (L1–62) & [maps.mjs](../../../../../coordination/park-review/study-03/maps.mjs) (L1–426) | Walkable bounds, open service wall gaps at `x = -48` (`z = 26, 56.5, 84`), schematic room dimensions, south forecourt overlap with pickup bays (`R(xx, -6, 4.05, 7)`). |
| [Study 03 lands.mjs](../../blockout/lands.mjs) (L1–80) | Hover trolley model (`0.87 W × 1.34 L` base + handle) and actor sizing. |
| Captured Study 03 views: [ww-DOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-DOCK.jpg), [ww-DUG.jpg](../../../../../coordination/park-review/study-03/views/ww-DUG.jpg), [ww-TUBE.jpg](../../../../../coordination/park-review/study-03/views/ww-TUBE.jpg), [Wonder-Wheel-Plans.png](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png), [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg), [ww-S1.jpg](../../../../../coordination/park-review/study-03/views/ww-S1.jpg) | Visual verification of hover tug flying directly above workers (`ww-DOCK.jpg`), open uninsulated chill/frozen cubbies facing crew kitchen (`ww-DUG.jpg`), bare `-6 m` tunnel (`ww-TUBE.jpg`), bloated West Wing voids and forecourt-colliding pickup bays (`Wonder-Wheel-Plans.png`). |
| [Round 3 walk-cart-test.md](../../../../../coordination/claude/round-3/walk-cart-test.md) (L1–188) | Rigid swept footprints (`0.60 × 0.95 m` store cart, `0.809 × 1.531 m` family cart, `2.42 m` loaded GMA pallet jack + operator requiring `2.25 m` pull-tail beyond pivot), the **`40 mm` (`0.04 m`) tail-lift jack pinch (`T3`, route `S0`)**, and `3.10 × 2.80 × 2.60 m` freight cab tightness (`T9`). |
| [pickup-route.js](../../../../../art-source/shelf-atlas/display-lab/floor/pickup-route.js) (L1–80), [plan.js](../../../../../art-source/shelf-atlas/display-lab/floor/plan.js) (L21–36), [staff.js](../../../../../art-source/shelf-atlas/display-lab/floor/staff.js) (L360–656), [freight.js](../../../../../art-source/shelf-atlas/display-lab/floor/freight.js) (L1–66) | Preserved **`Order 4472`** (`Cosmic Sprout`, `23 Hatchwood`, `Attic`) + 3-stop guided route (`30 Bubble Boat`, `21 Canal Lock Set`, `17 Stadium Set` → `Stage 03` → `Bay 03`, with `Bay 06` wrong-bay check), Parcel Express tail-lift pinch geometry (`x = -31.78` vs wall `-30.115`), and Issue `#35` replenishment/return scope. |
| [checkout.md](../../checkout.md), [inventory.tsv](../../../../../coordination/vendor/stock/inventory.tsv), [Study 02 README](../../revision/README.md), [connected-worlds.md](../../connected-worlds.md) | `204` sellable stock IDs / `690` units at full capacity (`106` units in `S1 Star Post`: `39` dry reserve + `46` chilled + `5` frozen), `0.90 × 1.52 m` design cart envelope (`0.883 m` half-diagonal). |

**Evidence Confidence Tags Used Throughout:**
- **`[M]` Measured geometry** directly read from repo code/drawings.
- **`[C]` Calculated estimate** derived from explicit equations and stated operational assumptions.
- **`[A]` Untested assumption / code-review flag** requiring simulation or licensed engineering sign-off prior to construction.

---

## 1. Critique of Study 03 Logistics & Backstage Failures

Study 03 allocates a massive **`62 × 108 m = 6,696 m²`** `[M]` West Wing (`x = -110..-48`, `z = 0..108`) plus a **`1,160 m²`** `[M]` service tunnel at `-6.0 m` (`6,960 m³` excavation `[C]`) and **`432 m²`** `[M]` south pickup apron — yet **`~4,052 m²` (`60.5%`)** `[C]` of the West Wing is unprogrammed dead slab swimming between seven floating islands (`DOCK 1,150 m²`, `OPS 249 m²`, `DUG 249 m²`, `LOCK/CAFE/PLAY/HUSH 996 m²`), and the facility **still fails six core operational tests**:

| # | Study 03 Failure Mode | Measured Evidence | Operational & Safety Consequence |
| --- | --- | --- | --- |
| **F1** | **DUG pickup bays dump onto the south guest forecourt** | `operations.mjs` L145–152 places Bays `01–08` at local `z = 21` (`world z = -6`, `x = -85.75..-54.25`), rendered in `Wonder-Wheel-Plans.png` directly on the continuous `158 × 16 m` south forecourt slab alongside `MAIN ENTRY (0, 0)` and `01 Night Circuit (0, -18)` `[M]`. | Pickup cars backing out of `4.05 × 7.0 m` stalls conflict with pedestrian families walking between guest parking, the train platform, and the front doors. Zero dedicated overflow pocket causes late/substitution orders to stall the forecourt. |
| **F2** | **Aerial hover tug flies directly above open unpacking benches — ZERO safety exclusion zone** | `operations.mjs` L72–92 & `ww-DOCK.jpg`: the `Airfreight tug` (`11.6 m` wide thruster span) oscillates along `x = ±12 m` at `y = 4.88 ± 0.73 m`, suspending cargo down to `y ≈ 2.08 m` immediately in front of/above 5 open unpacking benches (`z_local = 6`, workers at `z_local = 4.95`) with no roof, no barrier, and no interlock `[M]`. Furthermore, `mobility.mjs` L9–10 sends the passenger **Night Circuit** train over the open-air dock at `y = +10.8..14.5 m` `[M]`. | Catastrophic overhead-drop and rotor-wash hazard to ground staff, direct violation of Visual Design §1 & §15 (*No visual contradictions / Hiding the machinery*), and airspace conflict between passenger transit and freight aircraft. |
| **F3** | **Only 2 guest-hall freight lifts force `46.5–72.5 m` cart pushes across crowded public aisles** | `plan.mjs` L51 & `mobility.mjs` L100–106 place only 2 public-hall freight lifts at `(-23.5, 57)` (`S3`) and `(+23.5, 57)` (`S7`), opening as unscreened `r = 1.66 m` floor pads directly in the main aisle intersections (`Wonder-Wheel-Plans.png`) `[M]`. | Manhattan pushes from lift pad to far shelves measure: **`S1 Star Post` `46.5–62 m`**, **`S6 Tumble Yard` `46.5–63.5 m`**, **`L4/DIN Sky Canteen` `30–57.5 m`**, **`L1 Grin Theatre` `46.5–61.5 m`**, **`WC The Pond` `64.5–72.5 m`** `[C]`. Stockers must unpack cartons directly inside public guest aisles. |
| **F4** | **No dedicated cold/frozen receiving transfer & unenclosed DUG cold cubbies** | `ww-DUG.jpg` & `operations.mjs` L135–143 show `AMBIENT`, `CHILL`, and `FROZEN` as open, doorless colored shelf boxes (`1.14 m` deep) facing the open room (with `CREW KITCHEN` visible behind). Neither `DOCK` nor `OPS` contains insulated walk-in cold/frozen reserve rooms or a cold-chain link to `S1 Star Post` (`51` cold/frozen units `[M]`) or `L4 Sky Canteen` `[M]`. | Immediate thermal excursion on frozen (`-18 °C`) and chilled (`2–4 °C`) inventory; chilled deliveries for `L4` must cross warm ambient aisles and share clean toy lifts. |
| **F5** | **No quarantine enclosure, cardboard baler, sealed compactor, or dish/waste reverse separation** | `operations.mjs` L154–160 reduces `OPS` to 3 unenclosed pallets labeled `HOLD / RESTOCK / REPAIR` `[M]`. Zero baler, compactor, tote wash, or dedicated dirty-dish hoist exists anywhere in `plan.mjs` or `operations.mjs`. | Damaged/recalled stock can mix with sellable stock; flattened cardboard accumulates in aisles; soiled `L4 Sky Canteen` / `DIN` dish racks and kitchen waste must travel down the same freight lifts and corridors as clean toys and food. |
| **F6** | **Unresolved `40 mm` tail-lift jack pinch (`T3`) and tight freight cab (`T9`) from Display-Lab / Issue `#35`** | `walk-cart-test.md` L41, L52 & `staff.js` L524–606: lowered Parcel Express tail-lift edge (`x = -31.78`) sits `1.665 m` from the apron wall (`x = -30.115`), leaving **`0.04 m` (`40 mm`)** clearance for a `2.42 m` pulled pallet jack + operator (`2.25 m` pull-tail beyond pivot) `[M]`. | A single wider turn or operator step stalls receiving entirely; Study 03 enlarged the dock slab blindly (`1,150 m²`) without dimensioning berth pitch, tail-lift clearance, or oversized crate geometry. |

---

## 2. Coordinate System, Compact Footprint & Area Reconciliation

To stand up to a capital review while keeping shared world coordinates consistent with [plan.mjs](../../blockout/plan.mjs) (`+X` East, `-X` West, `+Z` North, `-Z` South, `+Y` Up in metres):

- **Compact Reference Guest Hall:** `76 × 84 m = 6,384 m²` (`x ∈ [-38, +38]`, `z ∈ [0, 84]`, saving `3,984 m²` / `-38.4%` vs Study 03's `96 × 108 m = 10,368 m²`). All logistics dimensions below are anchored to the **West Service Wall (`x_SW = -38.0 m`)** and scale cleanly if Agent 1 adjusts the public hall envelope by `±4 m`.
- **Compact West Service & Crew Wing:** **`38 × 84 m = 3,192.0 m²`** (`x ∈ [-76.0, -38.0]`, `z ∈ [0.0, 84.0]`) — **eliminating `3,504 m²` (`-52.3%`)** `[C]` of Study 03's `6,696 m²` West Wing while enclosing every missing operational function with **zero spatial overlap**!
- **Compact H-Underpass (`TUBE-R1`) at `y = -4.5 m`:** Replaces Study 03's `1,160 m²` tunnel at `-6.0 m` (`6,960 m³`) with an **`894 m²`** H-underpass at `-4.5 m` (`3.40 m` clear ceiling + `1.10 m` structural slab/MEP plenum = `4,023 m³`), saving **`266 m²` (`-22.9%`)** floor area and **`2,937 m³` (`-42.2%`)** `[C]` excavation volume while doubling guest-hall lift coverage (`2 → 4` lifts + `1` dedicated sanitary hoist).

### 2.1 Zero-Overlap West Wing & Logistics Area Schedule (Ground `0.0 m` + Underpass `-4.5 m`)

| Zone ID | Function & Key Equipment | World Bounds `x` [m] | World Bounds `z` [m] | `W × D` [m] | Net Area [m²] | Owner |
| --- | --- | --- | --- | --- | ---: | --- |
| `RCV-APR` | Interior Dock Apron — Berths 1–4 (`4.50 m` clear behind tail-lifts + `5.50 m` cross-aisle) | `-58.8 .. -41.4` | `74.0 .. 84.0` | `17.4 × 10.0` | `174.0` | Agent 8 |
| `AER-LCK` | Aerial Hover-Tug Interlock Airlock & Pallet De-Sling Bay | `-70.0 .. -58.8` | `74.0 .. 84.0` | `11.2 × 10.0` | `112.0` | Agent 8 |
| `WST-BAL` | Reverse Cardboard Baler, Tote Wash, Sanitary Lift `WL-NW` & Compactor Vestibule | `-76.0 .. -70.0` | `64.0 .. 84.0` | `6.0 × 20.0` | `120.0` | Agent 8 |
| `RCV-QA` | Scan/Receive Gate & Quality Inspection (3 lanes: Cold Express, Ambient, Oversize) | `-62.0 .. -41.4` | `64.0 .. 74.0` | `20.6 × 10.0` | `206.0` | Agent 8 |
| `QRN-CAG` | Physically Segregated Quarantine, Damaged & Returns Cage (locked mesh, badge access) | `-70.0 .. -62.0` | `69.5 .. 74.0` | `8.0 × 4.5` | `36.0` | Agent 8 |
| `OVR-STG` | Oversized Crate Uncrating, Ride-On & Scenery Prep Pocket (aligned with Berth 4) | `-70.0 .. -62.0` | `64.0 .. 69.5` | `8.0 × 5.5` | `44.0` | Agent 8 |
| `BULK-AM` | Bulk Ambient Reserve Racking (3-tier narrow-aisle, `72` GMA pallet slots) | `-64.0 .. -48.0` | `52.0 .. 64.0` | `16.0 × 12.0` | `192.0` | Agent 8 |
| `COLD-BH` | BOH Walk-In Cold Block (`78 m²` Chilled `2–4 °C` + `42 m²` Frozen `-18 °C` + `24 m²` Airlock) | `-76.0 .. -64.0` | `52.0 .. 64.0` | `12.0 × 12.0` | `144.0` | Agent 8 |
| `UNBOX` | Unboxing & De-trashing Benches (4 stations + overhead gravity cardboard chute to `WST-BAL`) | `-48.0 .. -41.4` | `52.0 .. 64.0` | `6.6 × 12.0` | `79.2` | Agent 8 |
| `SPN-W` | West Backstage Staff Express Spine (`3.40 m` clear width, isolated from crew welfare) | `-41.4 .. -38.0` | `0.0 .. 84.0` | `3.4 × 84.0` | `285.6` | Agent 8 |
| `DUG-FRZ` | DUG Frozen Staging Walk-In (`-18 °C`, door-ajar telemetry, thermal totes) | `-76.0 .. -73.0` | `12.0 .. 16.0` | `3.0 × 4.0` | `12.0` | Agent 8 |
| `DUG-CHL` | DUG Chilled Staging Walk-In (`2–4 °C`, PVC strip curtain, door-ajar telemetry) | `-73.0 .. -69.0` | `12.0 .. 16.0` | `4.0 × 4.0` | `16.0` | Agent 8 |
| `DUG-AMB` | DUG Ambient Order Staging (`48` numbered tote cubbies incl. `Stage 03` + bulky slot) | `-69.0 .. -60.0` | `12.0 .. 16.0` | `9.0 × 4.0` | `36.0` | Agent 8 |
| `DUG-PK` | DUG Pick-Cart Charging/Launch (`12` docks, `Order 4472`) & Dual-Sided Packing Benches | `-60.0 .. -48.0` | `4.0 .. 16.0` | `12.0 × 12.0` | `144.0` | Agent 8 |
| `DUG-DIS` | DUG Weather-Locked Dispatch Vestibule, Verification Gate & One-Way Return Airlock | `-76.0 .. -60.0` | `0.0 .. 12.0` | `16.0 × 12.0` | `192.0` | Agent 8 |
| `DUG-EXC` | DUG Indoor Exceptions Desk (late arrivals, substitutions, cancellations, returns) | `-60.0 .. -48.0` | `0.0 .. 4.0` | `12.0 × 4.0` | `48.0` | Agent 8 |
| `S1-BK` | `Star Post` Direct Dry/Chilled/Frozen Backstock & Express Refill Buffer (`≤ 14 m` to tills) | `-48.0 .. -41.4` | `0.0 .. 16.0` | `6.6 × 16.0` | `105.6` | Agent 8 |
| **Subtotal** | **Agent 8 Indoor Ground Logistics & Fulfillment** | — | — | — | **`1,946.4`** | **Agent 8** |
| `A9-CREW` | Reserved Ground Block for Agent 9 (Crew Entry, 144 Lockers, Kitchen, Lounge, Sleep, MEP) | `-76.0 .. -41.4` | `16.0 .. 52.0` | `34.6 × 36.0` | `1,245.6` | Agent 9 |
| **Total** | **Compact West Service Wing Ground Slab (`38.0 × 84.0 m`, 0 overlaps)** | **`-76.0 .. -38.0`** | **`0.0 .. 84.0`** | **`38.0 × 84.0`** | **`3,192.0`** | **A8 + A9** |

*Exterior Operational Pads (100% Isolated from South Guest Forecourt & Night Circuit):*
- `EXT-AER` Aerial Hover-Tug Safety Interlock Cage: `x ∈ [-76.0, -60.0]`, `z ∈ [88.0, 104.0]` (`16 × 16 m = 256 m²`, `4 m` apron buffer to `z = 84`).
- `EXT-TRK` North-West 4-Berth Freight Apron & Turning Yard: `x ∈ [-62.0, -38.0]`, `z ∈ [84.0, 108.0]` (`24 × 24 m = 576 m²`, `16 m` straight tractor-trailer approach + `8 m` apron).
- `EXT-CMP` Sealed Exterior Compactor & Recycling Dock: `x ∈ [-84.0, -76.0]`, `z ∈ [72.0, 84.0]` (`8 × 12 m = 96 m²`, behind planted acoustic berm).
- `EXT-DUG` West-South Covered 8-Bay BOPIS Canopy + 4-Bay Overflow Pocket: `x ∈ [-97.5, -76.0]`, `z ∈ [0.0, 32.0]` (`21.5 × 32.0 m = 688 m²` total sheltered footprint: `2.5 m` runner walkway + `6.0 m` active bays `01–08` + `7.0 m` one-way southbound drive lane + `6.0 m` 4-bay overflow pocket `OV-1..OV-4`).

---

## 3. "Follow a Carton" — End-to-End Receiving, Replenishment & Reverse Flow

```text
NORTH (+Z)  ▲   [NW FREIGHT ROAD — 100% ISOLATED FROM GUESTS, NIGHT CIRCUIT & DUG]
            │
  z=104  ┌────────────────────┐    ┌────────────────────────────────────────┐
         │ EXT-AER: HOVER-TUG │    │  EXT-TRK: 4-BERTH GROUND TRUCK APRON   │
         │ SAFETY INTERLOCK   │    │  (16m straight backing, screened berm) │
         │ CAGE (16 × 16 m)   │    │  [B4:4.8m] [B3:4.2m][B2:4.2m][B1:4.2m] │
  z=84  ═╧═══[INTERLOCK DOOR]═╧════╧═[4.8×4.5m]═[3.0m]═══[3.0m]═══[COLD B1]═╧═╗
   ┌─────┐┌──────┬────────────┬───────────────────────────────┬─────┐         ║
   │EXT- ││WST-  │  AER-LCK   │ RCV-APR: 4.50m CLEAR BEHIND   │     │         ║
   │CMP  ││BAL   │ De-Sling   │ TAIL-LIFTS (+5.5m cross-aisle)│     │         ║
   │Comp-││Baler │            ├───────────────────────────────┤     │         ║
   │actor││+Wash │┌──────────┐│ RCV-QA: SCAN / RECEIVE GATE   │SPN-W│  PUBLIC ║
   └─────┘│+WL-NW││ QRN-CAG  ││  Lane 3 (Ovr) | L2 (Amb) | L1 │3.4m │   HALL  ║
  z=64    │120m² ││ 36m² 🔒  ││      ◄─── REJECT BRANCH       │     │ x=-38.. ║
          │      │├──────────┤│                               │Staff│   +38   ║
          ├──────┴┤ OVR-STG  │├───────────────────────┬───────┤Expr.│         ║
          │COLD-BH│  44m²    ││   BULK-AM (192m²)     │ UNBOX │     │         ║
          │144m²  │          ││   72 GMA Pallet Slots │79.2m² │FL-BH│ (down   ║
          │Ch/Frz │          ││                       │(chute)│(-40,│  to     ║
  z=52    ├───────┴──────────┴───────────────────────┴───────┤ 62) │ -4.5m)  ║
          │                                                   │     │         ║
          │         A9-CREW: RESERVED FOR AGENT 9             │     │         ║
          │   (Acoustically buffered crew welfare & MEP:      │     │         ║
          │    144 Lockers, Kitchen, Lounge, Sleep Garden)    │     │         ║
          │   ZERO freight pallet crossings through crew!     │     │         ║
  z=16    ├─────┬──────┬──────────┬──────────────┬────────────┤     │         ║
          │FRZ  │ CHL  │ DUG-AMB  │   DUG-PK     │   S1-BK    │     │         ║
   Bays   │12m² │ 16m² │  36m²    │  12 Pick     │ Star Post  │FL-DG│         ║
  08..01  │-18C │ 2-4C │(Stage 03)│  Carts/4472  │ Cold/Dry   │(-40,│         ║
   +OV1-4 ├─────┴──────┴──────────┤  Pack Bench  │ Buffer     │ 24) │         ║
   (WEST) │  DUG-DIS (192m²)      ├──────────────┤ (≤14m to   │     │         ║
  ◄═══════│  Outbound z=10 (Bay3) │ DUG-EXC 48m² │  S1 Tills) │     │         ║
  z=0     │  Return   z=2  (1-way)│ Late/Sub/Ret │            │     │         ║
          └───────────────────────┴──────────────┴────────────┴─────┘         ║
          x=-76                  x=-60          x=-48        x=-41.4 x=-38    ║
                                                                              ║
          SOUTH (-Z) — GUEST FORECOURT & NIGHT CIRCUIT STAY EAST OF x = -38! ═╝
```

### 3.1 Aerial Hover-Tug Safety Interlock Cage & 4 Recessed Ground Berths (Fixing `#35` & `40 mm` Pinch)

1. **Physical Aerial Safety Interlock Cage (`EXT-AER`, `16 × 16 m` + `AER-LCK`, `112 m²`):**
   - Completely eliminates Study 03's lethal open-air hover-over-workers condition (`ww-DOCK.jpg`).
   - `EXT-AER` (`x = -76..-60, z = 88..104`) is ringed by a `2.6 m` perimeter safety cage with acoustic baffle louvers and dual-interlocked roll-up transfer doors (`4.2 m W × 3.8 m H`) into `AER-LCK`.
   - **Hardwired Two-State Safety Interlock `[A]`:** When a hover tug enters the `25 m` NW approach cone, deck beacons flash amber and **mechanically lock the inner personnel doors** between `AER-LCK` and `EXT-AER`. Only after ultrasonic/optical deck sensors confirm the tug has ascended clear (`> 15 m`) and the dropped pallet frame is stationary do the inner doors unlock for a pallet-jack pull into `AER-LCK` for de-slinging.
   - **Acoustic Roof Shell & Airspace Separation:** All unpacking, inspection, and staging sit inside a fully roofed `+8.0 m` structure so neither rain nor rotor downwash reaches workers, and the Night Circuit hover train is kept east/south of `x = -58` (or inside a sculpted rock bore) so passenger sightlines and airspace NEVER overlap the aerial pad (Visual Design §15).
2. **4 Recessed Ground Freight Berths (`z = 84`, `x = -58.8..-41.4`):**
   - **Berth 1 (`x = -45.6..-41.4`, `4.20 m` pitch):** Dedicated **Chilled / Frozen Express Berth** with inflatable thermal dock seal, rapid insulated vertical door (`3.0 × 3.2 m`), hydraulic dock leveler, and straight-line `RCV-QA` Cold Lane 1 directly to `COLD-BH`.
   - **Berths 2 & 3 (`x = -54.0..-45.6`, `4.20 m` pitch each):** Routine ambient merchandise, vendor parcel vans, and outbound quarantine back-haul (Berth 3).
   - **Berth 4 (`x = -58.8..-54.0`, `4.80 m` pitch):** **Oversized Freight Berth** with a **`4.80 m W × 4.50 m H` heavy-duty roll-up door**, flush reinforced apron ramp/leveler (`6,000 kg` capacity), and direct straight-line entry into `OVR-STG` (`8.0 × 5.5 m = 44.0 m²`) for ride-in trucks (`R2`), Trail Cycles (`R1`), Skiff Works (`R3`), and animatronic/scenery crates (`L1`, `S9`).
3. **Eliminating the `40 mm` (`0.04 m`) Tail-Lift Jack Pinch (`T3`, Route `S0`):**
   - In Display-Lab (`walk-cart-test.md` L52, `staff.js` L596), the lowered tail-lift edge sits `1.665 m` from the apron wall, leaving **`0.04 m` (`40 mm`)** `[M]` clearance for a `2.42 m` loaded GMA pallet jack + operator (`2.25 m` pull-tail beyond load-roller pivot).
   - In `RCV-APR`, we provide **`4.50 m` clear apron depth behind every dock leveler / lowered tail-lift** (plus a `5.50 m` unobstructed cross-aisle behind that within the `10.0 m` deep receiving bay):
     - Unobstructed rear pull clearance: `4.50 m − 2.42 m = 2.08 m` clear `[C]`.
     - Worst-case clearance when a `1.40 m` active pallet-staging strip is occupied along the opposing lane edge: `4.50 m − 1.40 m − 2.25 m = 0.85 m` (**`850 mm` minimum clearance** `[C]` — a **`21.25×`** improvement over the `40 mm` pinch!).

### 3.2 Linear Zero-Crossback Processing Flow & Compact `-4.5 m` H-Underpass

Every inbound carton moves strictly **North → South** (`z = 84` → `z = 52`) with zero crossback:

1. **Unload (`RCV-APR` / `AER-LCK`)** → **Scan/Receive Gate & QA Inspection (`RCV-QA`, `206 m²`):** 3 color-coded parallel lanes (`Lane 1: Cold Express`, `Lane 2: Ambient Merch`, `Lane 3: Oversize/Aerial`). Handheld RF & overhead portal scanners reconcile against the `204` sellable stock IDs / `690` capacity ledger ([inventory.tsv](../../../../../coordination/vendor/stock/inventory.tsv)).
2. **Binary QA Split — Quarantine vs Clean Stock:**
   - **Damaged / Wet / Recalled / Vendor Returns → `QRN-CAG` (`8.0 × 4.5 m = 36.0 m²`, exceeding the `32 m²` target):** Full-height lockable wire-mesh cage with magnetic badge lock, red floor hatching, discrepancy photo desk, and direct outbound path to Berth 3 so rejected pallets NEVER touch clean reserve racking.
   - **Clean Stock → `BULK-AM` (`192 m²`, 3-tier racking, `72` GMA pallet positions) or `COLD-BH` (`144 m²`: `78 m²` Chilled `2–4 °C`, `42 m²` Frozen `-18 °C`, `24 m²` insulated airlock).**
3. **Unboxing / De-trashing (`UNBOX`, `79.2 m²`):** 4 ergonomic height-adjustable benches with knife-safety stations and an **overhead gravity cardboard chute** feeding straight west into `WST-BAL`'s hydraulic baler. Clean retail units transfer into nested `0.60 × 0.40 m` color-coded replenishment totes on **`0.90 × 1.52 m` replenishment carts** (each carrying up to `12` totes or `1` half-pallet).
4. **Staff Express Spine (`SPN-W`, `3.40 m` wide) & Compact H-Underpass (`TUBE-R1`, `y = -4.5 m`, `894 m²`):**
   - Crew welfare (`A9-CREW`, `z = 16..52`) sits cleanly west of `SPN-W` behind a full acoustic wall — **crew entering shift change NEVER cross loaded pallet jacks or freight shuttles**.
   - Two backstage transfer lifts (`FL-BH` at `(-40, 62)` beside `UNBOX`/`COLD-BH`; `FL-DG` at `(-40, 24)` beside `DUG`/`S1-BK`) drop loaded carts `4.5 m` into the **Compact H-Underpass (`TUBE-R1`)**:

```text
COMPACT H-UNDERPASS (TUBE-R1 @ y = -4.5 m | 3.40 m Clear Ceiling | 894 m² | -42.2% Excavation vs Study 03)

    x=-73                x=-44               x=-21                        x=+21  x=+24
  z=64 ┌──[WL-NW]═════════════════════════════[SOILED CHASE 2.0m — CURBED]═══════[DW-NE] (Sanitary Hoist
       │  (up to      ┌──[FL-BH]──────────────[FL-NW ★]───────────────────[FL-NE]┘        from L4 Canteen)
  z=62 │  WST-BAL)    │  (from UNBOX/COLD)    (Oversized 3.6×3.4m)        (3.2×2.9m)
       └──────────────┤  5.0m TWO-WAY CLEAN SHUTTLE TRUNK (North Trunk: x=-44..+24, z=62)
                      │
                      │  5.0m WEST CONNECTOR (x=-44, z=24..62)
                      │
  z=24                └──[FL-DG]──────────────[FL-SW]─────────────────────[FL-SE *]
                         (from DUG/S1-BK)     (3.2×2.9m)                  (3.2×2.9m — see §6 Conflict)
                         5.0m TWO-WAY CLEAN SHUTTLE TRUNK (South Trunk: x=-44..+24, z=24)
```

### 3.3 Four Quadrant Freight Lifts & Last-Metre Recessed Staging Alcoves (`≤ 28 m` Max Push)

Every public-hall freight lift opens on `Station (0 m)`, `Loop (+8 m)`, and `Attic (+16 m)` into a **themed, acoustically screened `3.20 × 2.40 m` (`7.68 m²`) recessed staging alcove** concealed behind pocket doors clad in the adjacent land's rockwork/trim (Visual Design §15). A stocker parks the `0.90 × 1.52 m` cart completely inside the alcove (`2.30 m` clear standing/opening room beside the cart), opens master cases, flattens cartons, and walks out onto the floor with a shelf-ready tote — **never blocking two-way guest traffic!**

| Lift ID | World `(x, z)` | Clear Cab `W × D × H` | Door Mouth | Floors Served | Primary Departments Served | Max Manhattan Push `[C]` |
| --- | --- | --- | --- | --- | --- | ---: |
| **`FL-NW`** ★ | `(-21, 62)` | **`3.60 × 3.40 × 3.20 m`** (Oversize-Capable, `4,500 kg`) | `3.00 m W × 3.00 m H` | `TUBE (-4.5)`, `0`, `+8`, `+16` | `G1 Relay Works`, `GX Game Night`, `S5 Understone`, `SD Fossil Dig`, `L1 Grin Theatre`, `L5 Cast Parade`, `A2 Crystal Choir` | **`23.0 m`** (`GX`) |
| **`FL-SW`** | `(-21, 24)` | `3.20 × 2.90 × 2.75 m` (`3,000 kg`) | `2.60 m W × 2.50 m H` | `TUBE (-4.5)`, `0`, `+8`, `+16` | `S1 Star Post` (also direct `14 m` ground feed via `S1-BK`), `S2 Print Shop`, `S3 Goo Falls`, `L2 Listening Room`, `REST`, `A1 Opal Atelier` | **`25.0 m`** (`S2`) |
| **`FL-NE`** | `(+21, 62)` | `3.20 × 2.90 × 2.75 m` (`3,000 kg`) | `2.60 m W × 2.50 m H` | `TUBE (-4.5)`, `0`, `+8`, `+16` | `R1 Trail Cycles`, `R2 Crawler Canyon`, `R3 Skiff Works`, `S8 Skyway`, `L4 Sky Canteen` (clean food inbound), `DIN`, `A4 High Orchard` (N) | **`23.0 m`** (`R1`) |
| **`FL-SE`** \* | `(+21, 24)` | `3.20 × 2.90 × 2.75 m` (`3,000 kg`) | `2.60 m W × 2.50 m H` | `TUBE (-4.5)`, `0`, `+8`, `+16` | `S6 Tumble Yard`, `S7 Agate Lagoon`, `S4 Vinyl Arches`, `HELP`, `WC The Pond` (custodial), `SHOW`, `L3 Clock Garden`, `L6 Vinyl Vault`, `A3 Cloud Room` | **`25.0 m`** merch (`S4`/`HELP`), **`27.0 m`** (`WC`) |
| **`DW-NE`** | `(+24, 62)` | `1.80 × 2.20 × 2.40 m` (Stainless Wash-Down Sanitary Hoist) | `1.40 m W × 2.20 m H` | `TUBE (-4.5)`, `+8` (`L4/DIN`) | **Strictly Soiled Outbound Only:** sealed `L4/DIN` dish transport racks, compost, grease, recycling & kitchen trash → `WST-BAL` via `WL-NW` | **`11.0 m`** (`L4` wash) |

**Result:** Maximum last-metre push drops from Study 03's **`46.5–72.5 m`** `[C]` down to **`≤ 25.0 m` for EVERY retail shelf and `≤ 27.0 m` (`≤ 28 m` target met!) for custodial replenishment across all three levels**, while upgrading standard cab depth from `2.80 m` (`0.38 m` margin in `walk-cart-test.md` `T9`) to **`2.90 m`** (`0.48 m` margin) and giving `FL-NW` oversized ride-on/scenery capability!

### 3.4 Complete Segregated Reverse Flow Loop

| Reverse Stream | Origin | Dedicated Path | Termination | Clean-Stock Crossing? |
| --- | --- | --- | --- | :---: |
| **Empty Folded Totes** | All 4 quadrant staging alcoves (`0/+8/+16 m`) | Nested on empty return carts → `FL-NW/SW/NE/SE` → `TUBE-R1` clean return lane → `FL-BH` | `WST-BAL` tote wash & drying rack → re-staged at `UNBOX` & `DUG-PK` | **None** (washed before reuse) |
| **Flattened Cardboard** | `UNBOX` benches + quadrant staging alcoves | Overhead gravity chute (`UNBOX` → `WST-BAL`) + return carts from alcoves via `TUBE-R1` | Vertical hydraulic **Cardboard Baler** (`WST-BAL`, `x = -73, z = 76`) → bales out NW waste door (`z = 84`) | **None** |
| **Soiled `Sky Canteen` (`L4`) Dish Racks & Kitchen Waste** | `L4` / `DIN` tray return & on-floor warewash (`+8 m`) | On-floor dishmachine handles immediate clean-plate cycle; bulk soiled transport racks, sealed compost & grease descend **`DW-NE` (`+24, 62`)** → curbed **`2.0 m` North Soiled Chase** (`TUBE-R1`) → **`WL-NW` (`-73, 66`)** | `WST-BAL` scullery/wash-down pit (`x = -76..-70, z = 64..74`) | **`0.0 m` crossing** (physical concrete curb + separate lifts!) |
| **Sorted Compost, Recycling & Trash** | Public 3-stream bins, `WST-BAL`, `CAFE`, `DUG` | Sealed wheeled totes via `WL-NW` / perimeter service spine → wash-down vestibule (`WST-BAL`) | **Sealed Exterior Compactor Dock (`EXT-CMP`, `x = -84..-76, z = 72..84`)** with negative-pressure odor exhaust & vermin seal | **None** |
| **Damaged / Rejected Pallets & Returns** | `RCV-QA` / `HELP` / `DUG-EXC` | Tagged & routed directly into locked **`QRN-CAG` (`36.0 m²`)** | Outbound vendor back-haul via **Berth 3** (`x = -52, z = 84`) | **None** |

---

## 4. "Follow an Order" — Drive Up & Go (DUG) BOPIS System

### 4.1 Site Relocation & Three-Way Traffic Isolation

Study 03's south forecourt conflict (`Wonder-Wheel-Plans.png`) is resolved by relocating all **8 Covered Numbered Pickup Bays (`Bay 01–08`)** plus a **4-Bay Overflow Pocket (`OV-1..OV-4`)** to a **dedicated West-South Angled/Drive-Through Canopy (`x = -97.5..-76.0, z = 0..32`)** entered from a dedicated **West-South BOPIS Loop Road**, completely separated from:
1. **Guest Parking, Main Entry (`0, 0`), & `01 Night Circuit` (`z = -18`)** (all strictly east of `x = -38.0`).
2. **North-West Heavy Freight & Aerial Hover-Tug Yard** (`z > 84`, separated by the `36 m` acoustic crew wing and a planted perimeter berm).

```text
WEST-SOUTH DUG BOPIS CANOPY & BASE (Ground 0.0 m | 100% Isolated from Guest Forecourt & Freight)

     x=-97.5    x=-91.5         x=-84.5   x=-78.5  x=-76.0              x=-60.0       x=-48.0   x=-41.4
  z=32              │  ▼ ONE-WAY │ ┌───────┐        │
                    │  SOUTH     │ │BAY 08 │ 4.0m   │   (A9-CREW above z=16, solid acoustic wall)
  z=28              │  BOPIS     │ ├───────┤ pitch  │
                    │  DRIVE     │ │BAY 07 │ (6.0m  │
  z=24              │  LANE      │ ├───────┤ deep,  │
                    │  (7.0m W)  │ │BAY 06 │ covered│  ◄── Wrong-Bay Verification Control (pickup-route.js)
  z=20 ┌────────┐   │            │ ├───────┤ canopy)│
       │ OV-4   │   │            │ │BAY 05 │        │
  z=16 ├────────┤   │            │ ├───────┤ 2.5m   ├────┬─────┬──────────┬──────────────┬───────────┐
       │ OV-3   │   │            │ │BAY 04 │ Curb-  │FRZ │ CHL │ DUG-AMB  │   DUG-PK     │   S1-BK   │
  z=12 ├────────┤   │            │ ├───────┤ Safe   │12m²│16m² │  36m²    │  12 Pick     │ Star Post │
       │ OV-2   │   │  4-BAY     │ │BAY 03 │ Runner │-18C│2-4C │(Stage 03)│  Carts/4472  │ Cold/Dry  │
  z=8  ├────────┤   │  OVERFLOW  │ ├───────┤ Apron  ├────┴─────┴──────────┤  Dual-Sided  │ Backstock │
       │ OV-1   │   │  POCKET    │ │BAY 02 │ ◄─OUT──┼─[OUTBOUND DOOR z=10]│  Pack Bench  │           │
  z=4  └────────┘   │ (Late/Sub/ │ ├───────┤  (Bay3)│   DUG-DIS (192m²)   ├──────────────┤           │
                    │  Cancel/   │ │BAY 01 │ ──IN──►├─[RETURN AIRLOCK z=2]│ DUG-EXC 48m² │           │
  z=0               │  Return)   │ └───────┘ (1-way)│  Empty-Cart Return  │ Subst/Return │           │
                    ▼ EXIT SW TO PUBLIC ARTERIAL (NEVER CROSSES GUEST FORECOURT x=-38..+38!)
```

### 4.2 Internal DUG Base, 3 Temperature Zones & Preserved `Order 4472` Workflow

- **Pick-Cart Charging & Launch Bay (`DUG-PK`, `144 m²`):** Houses `12` inductive-charging docks for `0.90 × 1.52 m` pick carts (`8` active peak pickers + `4` charging/spares) and `2` dual-sided ergonomic packing benches (`4` packing stations with overhead bag dispensers, thermal liners, and label printers).
- **Preserved `Order 4472` & Guided Pickup Control ([pickup-route.js](../../../../../art-source/shelf-atlas/display-lab/floor/pickup-route.js), [plan.js](../../../../../art-source/shelf-atlas/display-lab/floor/plan.js)):**
  - Pickers exit `DUG-PK` onto the SW sales floor via a dedicated low-traffic staff pick portal at `(-41.4, 14)` (bypassing `Star Post` queues!) to execute the 3-stop pickup (`30 Bubble Boat` → `21 Canal Lock Set` → `17 Stadium Set`) and **`Order 4472` (`Cosmic Sprout`, `23 Hatchwood`, `Attic`)**, returning directly into `DUG-PK` → **`Stage 03`** inside `DUG-AMB` → Outbound Door (`z = 10`) → **`Bay 03`** (`11.0 m` direct straight-line handoff!), with **`Bay 06`** (`z = 22`, `12.0 m` north) retained as the wrong-bay verification test!
- **Three Physically Insulated Temperature Staging Zones (`64.0 m²` net):**
  1. **`DUG-AMB` Ambient (`36.0 m²`, `x = -69..-60, z = 12..16`):** `48` numbered tote cubbies (`6` racks × `8` slots, incl. `Stage 03`) + `6 m²` oversized/bulky toy floor zone (`1.5×` peak hourly order buffer).
  2. **`DUG-CHL` Chilled (`16.0 m²` @ `2–4 °C`, `x = -73..-69, z = 12..16`):** Insulated walk-in cooler with PVC strip curtain, self-closing magnetic door, `24` chilled tote slots, and **door-ajar telemetry** (`30 s` amber strobe, `60 s` audible dispatch alert, automatic excursion log `> 4.5 °C`).
  3. **`DUG-FRZ` Frozen (`12.0 m²` @ `-18 °C`, `x = -76..-73, z = 12..16`):** Insulated walk-in/reach-in freezer with heated sill, `16` frozen tote slots, pre-chilled insulated transfer liners, and **door-ajar telemetry** (`20 s` amber strobe, `45 s` audible alert).
- **Cold-Chain Staging-to-Trunk Verification (`≤ 3.5 min` Target):**
  - Shortest walk (`DUG-FRZ` → Outbound Door `(-76, 10)` → `Bay 03`): `11.0 m` (`9.2 s` at `1.2 m/s`) → total pull + scan + walk + verify + trunk-load = **`1.55 min`** `[C]`.
  - Worst-case walk (`DUG-FRZ (-74.5, 14)` → Outbound Door `(-76, 10)` → `Bay 08 (-81.5, 30)`): `1.5 + 4.0 + 20.0 + 5.5 = 31.0 m` (`25.8 s` walk) + `20 s` pull/bag + `15 s` bay/order verification scan + `60 s` trunk load = **`121 s = 2.02 min`** `[C]` — **`1.48 min` below the `3.5 min` cold-chain limit!**
- **Sheltered One-Way Empty-Cart Return Lane:** Loaded handoff carts exit north via Outbound Door `(-76, 10)` onto the `2.50 m` wide curb- and bollard-protected runner walkway (`x = -78.5..-76.0`). After trunk loading, runners push empty carts south along the dedicated inside curb lane back through the **One-Way Return Airlock at `(-76, 2)`** into `DUG-DIS` → `DUG-PK` — eliminating head-on cart collisions in the doorway.
- **4-Bay Overflow / Exception Pocket (`OV-1..OV-4`, `x = -97.5..-91.5, z = 4..20`) + `DUG-EXC` (`48 m²`):** Vehicles arriving early/late (`> 15 min` window), requesting substitutions, cancelling, or returning BOPIS items are waved straight across the `7.0 m` drive aisle into `OV-1..OV-4` (completely outside active Bays `01–08`) and served by the dedicated `DUG-EXC` runner without stalling a single active dispatch bay!

---

## 5. Quantitative Capacity & Stress Tests (Decision Tests)

All assumptions are stated explicitly `[A]` and solved analytically `[C]`.

### 5.1 Test 1 — Peak Simultaneous Handoffs (`8` Pickup Bays Decision Test)

**Explicit Demand & Timing Assumptions `[A]`:**
- Sustained peak-hour arrivals: **`24–32` pickups/hr** (design baseline = `32`/hr; `15-min` arrival wave surge factor = `2.25×` → `18` cars in `15 min` = **`72` cars/hr instantaneous wave**).
- Active bay cycle time: **`4.0 min` dwell** (`0.5 min` app check-in & bay lock + `2.5 min` pull/walk/verify/trunk-load + `1.0 min` trunk close & pull-out) + **`1.0 min` bay turnover** = **`5.0 min/vehicle`** (`12` vehicles/bay/hr).
- Exception rate (late arrivals, substitutions, cancellations, returns): **`10%`** of peak arrivals (`~3` cars/hr) requiring **`12–15 min`** resolution dwell.

| Configuration | Active Bays | Max Bay Capacity | Sustained Peak (`32`/hr) Util. | `15-Min` Wave (`72`/hr eq.) Util. | Surge Headroom (vs Wave) | Max Cold-Chain Time | Verdict |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | --- |
| **Study 03 (`8` bays, NO overflow, forecourt)** | `8` (`5` effective when `3` stuck in exceptions) | `60`/hr effective (`96` nominal) | `53.3%` | **`120.0%` (OVERFLOW!)** | **`-20.0%` (spillback `3–4` cars onto Guest Forecourt!)** | Uncontrolled (open cubbies) | **FAIL** |
| **Neon R1 (`8` bays + `4` Overflow Pockets `OV-1..OV-4`)** | **`8` active + `4` overflow** | **`96`/hr active** (`+16`/hr overflow) | **`33.3%`** | **`75.0%`** | **`+33.3%` surge headroom** (`(96−72)/72`) | **`2.02 min`** (`≤ 3.5 min` target) | **PASS** |

**Decision Test Verdict #1:** **Eight (`8`) pickup bays are VERIFIED SUFFICIENT — ONLY WITH the dedicated 4-space Overflow Pocket (`OV-1..OV-4`), insulated 3-zone cold staging, and sheltered one-way empty-cart return lane.** Removing the 4-bay overflow pocket causes immediate queue spillback during any `15-min` arrival wave whenever `3` bays are held by substitution/late/return exceptions.

### 5.2 Test 2 — `4` Freight Berths + Aerial Drop + Oversized Delivery + Rejected Pallet

**Simultaneous Worst-Case Receiving Window (`t = 00:00` to `t = 45:00`) `[A]`:**
Five concurrent events hit receiving during a `45-min` morning replenishment window:
1. **Event A (Aerial Drop):** Hover tug delivers `4` ambient toy pallets into `EXT-AER` Safety Interlock Cage (`t = 00:00–08:00`).
2. **Event B (Berth 1 — Cold Express):** Refrigerated truck delivers `4` chilled/frozen pallets for `L4 Sky Canteen` & `S1 Star Post` (`t = 00:00–22:00`).
3. **Event C (Berth 2 — Ambient Stock):** Box truck delivers `8` routine toy pallets (`t = 00:00–34:00`), including **`1` crushed/wet rejected pallet** detected at `RCV-QA` (`t = 09:00`).
4. **Event D (Berth 4 — Oversized Crate):** Flatbed delivers `1` oversized scenery/ride-on crate (`3.2 × 1.8 × 2.4 m`, `850 kg`) for `R2 Crawler Canyon` / `L1 Grin Theatre` (`t = 02:00–25:00`).
5. **Event E (Berth 3 — Reserve / Back-Haul):** Remains open as surge berth (`t = 00:00–26:00`), then accepts outbound vendor back-haul of the rejected pallet from `QRN-CAG` (`t = 28:00–38:00`).

| Time `[min]` | `EXT-AER` / `AER-LCK` | Berth 1 (Cold) | Berth 2 (Ambient) | Berth 3 (Surge/Ret) | Berth 4 (Oversize) | Conflict / Cold-Chain Check `[C]` |
| --- | --- | --- | --- | --- | --- | --- |
| `00:00–04:00` | Hover tug descends, releases 4-pallet frame, ascends clear. **Inner doors LOCKED.** | Truck docks & seals (`t=02:00`). Pallet 1 pulled to `RCV-QA` Lane 1. | Truck docks (`t=02:00`). Pallets 1–2 pulled across `4.5 m` apron (`≥ 850 mm` clear). | Clear / Open | Oversized flatbed backs into `4.8 × 4.5 m` door (`t=02:00`). | **0 workers exposed** during hover drop! Berth 1 cold timer starts `t=02:00`. |
| `04:00–08:00` | Inner doors unlock (`t=04:30`); 4 pallets pulled to `AER-LCK` & de-slung. | All 4 chilled/frozen pallets scanned & moved into **`COLD-BH` by `t=07:45`**! | Pallets 3–5 unloaded & scanned on `RCV-QA` Lane 2 → `BULK-AM`. | Clear / Open | Oversized crate winched off into `OVR-STG` (`44 m²`). | **Cold-chain: `5.75 min` truck-to-cooler (`≤ 6.0 min` PASS!)** (`36.5 m` linear pull). |
| `08:00–12:00` | Aerial pallets scan at `RCV-QA` Lane 3 → `BULK-AM` / `UNBOX`. | Berth 1 chilled totes staged via `FL-BH` → `TUBE-R1` → `FL-NE` (`L4`) & `FL-SW` (`S1`). | **Pallet 6 REJECTED (crushed/wet) at `t=09:00`!** Diverted `6 m` west into **`QRN-CAG`** by `t=11:30`. | Clear / Open | Crate uncrated in `OVR-STG`; timber/foam binned to `WST-BAL`. | **Rejected pallet isolated in `2.5 min`** with **0 s delay** to Berths 1, 2, or 4! |
| `12:00–25:00` | `AER-LCK` clear for next tug cycle (`15-min` headway). | Berth 1 truck departs `t=22:00`; berth ready for midday produce run. | Pallets 7–8 scanned → `BULK-AM`; `UNBOX` fills carts for 4 quadrant lifts. | Clear / Open | Ride-on/prop rolled via `SPN-W` → `FL-BH` → `FL-NW` (`3.6 × 3.4 m` cab) to `L1`/`R2` (`t=24:00`). | Oversized load clears `3.4 m` spine & `3.0 m` `FL-NW` door (`0.60 m` side margin `[C]`). |
| `28:00–38:00` | Clear | Clear | Berth 2 truck departs `t=34:00`. | Return carrier backs into Berth 3; loads rejected pallet directly from `QRN-CAG`. | Berth 4 truck departs `t=25:00`. | **Zero clean-stock crossback** during outbound quarantine pickup! |

**Decision Test Verdict #2:** **Four (`4`) ground freight berths plus `1` isolated aerial hover-tug interlock pad are VERIFIED SUFFICIENT** for simultaneous routine, chilled, aerial, oversized, and rejected loads — **conditional on:** (a) Berth 4 sized at `4.80 m` pitch × `4.50 m` door height, (b) `4.50 m` clear apron depth behind tail-lifts (`≥ 850 mm` jack margin), (c) off-line `36.0 m²` locked `QRN-CAG`, and (d) `FL-NW` enlarged to `3.60 × 3.40 × 3.20 m` for vertical oversized movement.

### 5.3 Test 3 — Swept-Cart Last-Metre Turning Pinch, Paid BOPIS Crossings & Closed-Lift Fallback

**Tested Rigid Footprints `[M]/[A]`:**
- Replenishment / BOPIS Pick Cart: **`0.90 m W × 1.52 m L`** (`0.883 m` half-diagonal `[C]`, rear fixed axle `0.15 m` from handle end, plus `0.50 m` pusher behind handle → `2.02 m` total length, matching Study 02 `connections.py` & `walk-cart-test.md`).
- Stopped Family Footprint: **`1.20 m W`** (adult + stroller/child or `0.90 m` Luna cart + `0.30 m` shoulder margin).
- Public Main Aisle Clear Width: **`3.20 m`** (per Study 02 `crossing.py` baseline); Recessed Alcove: **`3.20 × 2.40 m`**.

| Pinch Point / Scenario | Geometry & Turn Model | Required Swept Width `[C]` | Available Clear Width | Net Clearance `[C]` | Status |
| --- | --- | ---: | ---: | ---: | :---: |
| **Straight passing in main aisle (`3.20 m`)** | `0.90 m` stock cart + `1.20 m` stopped family | `2.10 m` | `3.20 m` | **`1.10 m` (`1,100 mm`)** | **PASS** |
| **90° swept turn out of `3.2 × 2.4 m` alcove (realistic `R_axle = 1.10 m`)** | `R_out = √(1.37² + 1.55²) = 2.069 m`, `R_in = 0.650 m` → swept track `1.419 m` + `1.20 m` stopped family | `2.62 m` | `3.20 m` | **`0.58 m` (`580 mm`)** | **PASS** |
| **90° swept turn out of alcove (worst-case zero-inner-radius pivot)** | `R_out = √(1.37² + 0.90²) = 1.639 m` + `1.20 m` stopped family | `2.84 m` | `3.20 m` | **`0.36 m` (`360 mm`)** | **PASS** |
| **Tail-lift pallet jack pull (`2.42 m` loaded GMA jack + operator)** | `4.50 m` apron − `1.40 m` adjacent staged pallet − `2.25 m` pull-tail beyond pivot | `3.65 m` | `4.50 m` | **`0.85 m` (`850 mm`)** (vs `40 mm` in `T3`!) | **PASS** |
| **Paid BOPIS runner crossings (pick → `Stage 03` → `Bay 03`)** | Indoor DUG pickers enter SW floor at `(-41.4, 14)` and NEVER enter `RCV-APR`, `BULK-AM`, or `TUBE-R1`; exterior handoffs sit exclusively at `x = -84.5..-78.5`. | `0` freight crossings; `0` guest-forecourt crossings | — | **100% separated** | **PASS** |
| **Single-Point Failure: `FL-SW` Out of Service at Peak** | `S1 Star Post` uses ground-level `S1-BK` service door (`14 m` push, zero vertical lift needed!). `S2/S3/L2/A1` reroute via `FL-NW (-21, 62)` through `TUBE-R1`. | Max push rises `25 m → 36 m` (recoverable, no guest queue stall) | `3.20 m` aisles | **`≥ 0.58 m` swept** | **PASS (Degraded)** |
| **Single-Point Failure: `DW-NE` Sanitary Hoist Out of Service** | Sealed leak-proof bins staged in `L4` closed holding closet; transferred during off-peak window via `FL-NE` using dedicated sanitization protocol (never concurrent with open food/toys) `[A]`. | Scheduled protocol | `FL-NE` cab | Segregated by time | **PASS (Protocol)** |

---

## 6. Hardest Unresolved Boundary Conflict (Escalated to Director)

### Primary Escalation: Locating SE Freight Lift `FL-SE` (`+21, 24`) Without Encroaching on the Tidekeeper Spring (`S9`) or `The Pond` Sanctuary (`WC`)

- **Why this conflict is hard:** On `Station (0 m)`, the SE quadrant is the tightest four-way boundary in Wonder Wheel:
  1. **Center (`x = 0..+18, z = 14..38`):** The **Tidekeeper Spring (`S9`)**, its surrounding **spiral ramp**, and the **East Lantern Lift (`L-E`)** landing (Agents 1, 4, 5).
  2. **South-East Perimeter (`x = +26..+38, z = 0..14`):** **`The Pond` (`WC`)** — family/accessible washrooms and quiet room behind a screen of reeds requiring low noise and zero utilitarian doors (Visual Design §15, Agents 4, 5).
  3. **East Mid-South (`x = +24..+38, z = 14..34`):** **`Tumble Yard` (`S6`)** (early play / soft floor requiring safe parent sightlines) below **`SHOW The Midway`** (`+8 m`) and **`A3 Cloud Room`** (`+16 m`).
  4. **Logistics Requirement (Agent 8):** Keep max last-metre cart push `≤ 28 m` across all SE departments (`S6`, `S4`, `HELP`, `WC`, `SHOW`, `L3`, `L6`, `A3`) with a `3.2 × 2.4 m` recessed alcove.

| Option | `FL-SE` World `(x, z)` | Worst-Case SE Push `[C]` | Impact on Spring / Ramp / `L-E` | Impact on `The Pond` (`WC`) | Area / Underpass Delta `[C]` | Agent 8 Assessment |
| --- | :---: | ---: | --- | --- | --- | --- |
| **Option A (Recommended)** | `(+21, 24)` embedded inside NW rockwork pier of `S6 Tumble Yard` | **`25.0 m` merch / `27.0 m` `WC`** (`≤ 28 m` PASS) | Requires Agent 1/4 to hold Spring spiral ramp outer radius `≤ 17.5 m` (keeps `3.5 m` clear aisle past alcove) | **Zero encroachment** (`18 m` north-west of `The Pond`) | Baseline (`894 m²` underpass) | **Best operational balance**; needs Director lock on Spring outer radius (`≤ 17.5 m`). |
| **Option B (East Wall Shift)** | `(+35, 26)` recessed into east exterior wall | `34.0–37.0 m` (`S4`, `HELP` — **violates `≤ 28 m` by `+9 m`**) | **Zero conflict** with Spring ramp or `L-E` | Clear of `WC` (`14 m` north) | **`+70 m²` / `+315 m³`** extra `-4.5 m` tunnel excavation | Acceptable fallback ONLY if Agent 1 expands the central Spring ramp past `r = 18.5 m`. |
| **Option C (3-Lift Cut)** | Omit `FL-SE` (serve SE from `FL-NE (+21, 62)`) | **`44.0–48.0 m`** (`S6`, `SHOW`, `WC` — **reintroduces Study 03 failure!**) | Zero conflict | Zero conflict | Saves `~42 m²` shaft/floor + `110 m²` tunnel | **REJECTED by Agent 8** — forces peak restock carts `48 m` through `Agate Lagoon`, `Midway`, and `Tumble Yard`. |

### Secondary Cross-Agent Boundary Flag (Agent 6 — Night Circuit Airspace)
In Study 03 (`mobility.mjs` L9–10), the **Night Circuit** hover train loops over the West Wing at `x = -123..-57, z = 65..117, y = +10.8..14.5 m` `[M]`. Agent 6 must keep the Night Circuit viaduct **east of `x = -56`** (or inside a fully enclosed sculpted mountain bore with no west-facing windows) so passenger trains NEVER cross the NW aerial hover-tug approach cone (`x = -76..-60, z = 88..104`) or look down onto the exterior freight apron or compactor dock.

---

## 7. Visual Design Guide Compliance & Professional Code-Review Flags

| Visual Design Section | How Agent 8's Logistics Plan Complies |
| --- | --- |
| **§1 No visual contradictions** | Fully roofed `+8.0 m` receiving hall, enclosed NW berm screening berths/compactor, and themed pocket doors over all four `3.2 × 2.4 m` staging alcoves remove all modern dock/pallet clutter from public sightlines. |
| **§12 Lighting & night version** | Full-cutoff downward LED fixtures on `EXT-DUG` canopy (`3000K` warm-white wayfinding matching bay numbers) and `EXT-TRK` apron prevent sky-glow bleed into Night Meadow / mountain silhouettes. |
| **§13 Sound & smell** | `A9-CREW` sits behind an STC-55+ acoustic partition from `RCV-APR`/`UNBOX`; `EXT-CMP` compactor uses negative-pressure activated-carbon exhaust; `WST-BAL` & `DW-NE` keep kitchen/compost odors 100% isolated from guest halls. |
| **§14 Movement** | Paid pickup handoffs and freight shuttles are intentionally hidden (not competing with show kinetics), while `DUG` canopy bay beacons provide clear utilitarian status for arriving drivers. |
| **§15 Hiding the machinery** | Layered screening (earth berm + native planting + acoustic wall), underground `-4.5 m` `TUBE-R1` H-underpass (Magic Kingdom utilidor principle), and recessed department staging alcoves. |

**Flags Requiring Professional Code & Engineering Review Before Construction `[A]`:**
1. **Fire & Life Safety (IBC / NFPA 13 / NFPA 82):** Two-hour fire-rated separation between `TUBE-R1 (-4.5 m)` and public decks, dedicated egress stairs from both ends of the H-underpass, rated elevator shaft pressurization for `FL-NW/SW/NE/SE` and `DW-NE`, and high-hazard sprinkler + smoke-exhaust sizing for the cardboard baler / compactor room (`WST-BAL`).
2. **Food Safety & Mechanical Refrigeration (HACCP / ASHRAE 15):** Health-department sign-off on `DW-NE` sanitary-only hoist, wash-down floor drains/grease trap in `WST-BAL`, and refrigerant leak detection/ventilation for `COLD-BH` (`144 m²`) and `DUG-CHL/FRZ` (`28 m²`).
3. **Aerial Carrier / VTOL Safety:** Certification of `EXT-AER` (`16 × 16 m`) pad load rating, downwash deflection louvers, fail-safe PLC interlock certification for personnel doors, and local airspace clearance relative to the mountain facade and Night Circuit viaduct.
4. **Structural & Accessibility Verification:** Structural slab loading (`≥ 12 kPa` live load) for `BULK-AM` 3-tier pallet racking and `FL-NW` (`4,500 kg`) oversized lift; ADA curb-ramp slopes and tactile warning strips along the `2.50 m` `EXT-DUG` runner walkway and `DUG-EXC` customer interface.
