# Wonder Wheel Floor Plan Overhaul — Opening Sheet (Neon Round 1)

**Plan:** The Stacked Radial Compass (Post-Challenge Rev 2) · **Director:** Cloud Neon High + **9 Neon Specialist Sub-Agents**
**Starting `main` SHA:** `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283` · **Scope:** 2D Floor Plan Package Only (**3D prototype, game, assets & Study 03 untouched**)

![Opening Sheet — The Stacked Radial Compass](sheets/01-opening-sheet.svg)

---

## Quick Navigation — Complete 2D Review Package

- **Opening Sheet & Complete Dimensioned SVG Drawing Set (`8` sheets, scaled from [`plan_data.py`](plan_data.py)):**
  - [Sheet 01 · Opening Sheet & Study 03 Comparison](sheets/01-opening-sheet.svg)
  - [Sheet 02 · Site Master Plan, 4 Approaches & 3-Level Night Circuit](sheets/02-site-and-transit.svg)
  - [Sheet 03 · Station — Ground Floor (`0.0 m`)](sheets/03-l0.svg)
  - [Sheet 04 · Loop & Stacked Quiet Crew Deck (`+6.0 m`)](sheets/04-l1.svg)
  - [Sheet 05 · Attic Canopy (`+12.0 m`)](sheets/05-l2.svg)
  - [Sheet 06 · Underway (`−4.5 m`) & Backstage Logistics](sheets/06-underway-and-logistics.svg)
  - [Sheet 07 · 2D Vertical Sections & Spatial Benchmark Proofs (Devoura + Goo Sluice + Bubble Villa)](sheets/07-sections-and-reveals.svg)
  - [Sheet 08 · Circulation Overlays, 10-Minute Stress Test & Residual Risks](sheets/08-overlays-and-stress.svg)
- **Placement Schedule & Automated Verification:**
  - [Master 3,629-Row Placement Schedule (`placement-schedule.tsv`)](placement-schedule.tsv) · [Schedule Compiler (`build_schedule.py`)](build_schedule.py)
  - [Simulation & Geometry Verification Report (`simulation-results.md`)](simulation-results.md) · [Executable Verifier (`verify_and_simulate.py`)](verify_and_simulate.py)
  - [Checks, Visual Design Guide Impact & Open Decisions (`checks-and-decisions.md`)](checks-and-decisions.md)
  - [Canonical Coordinate Model (`plan_data.py`)](plan_data.py) · [SVG Sheet Renderer (`render_plans.py`)](render_plans.py)
- **Nine Neon Specialist Reports:**
  [Agent 1 · Footprint & Vertical](agents/agent-01-footprint.md) · [Agent 2 · Assortment & Capacity](agents/agent-02-assortment.md) · [Agent 3 · Department Adjacencies](agents/agent-03-adjacencies.md) · [Agent 4 · Themed Walks & Show](agents/agent-04-themed-walks.md) · [Agent 5 · Guest Movement & Access](agents/agent-05-circulation.md) · [Agent 6 · Arrival & Transport](agents/agent-06-arrival-transport.md) · [Agent 7 · Checkout & Dining](agents/agent-07-checkout-dining.md) · [Agent 8 · Receiving & Fulfillment](agents/agent-08-logistics.md) · [Agent 9 · Crew, Facilities & Challenge](agents/agent-09-crew-facilities-challenge.md)

---

## Executive Comparison: Study 03 vs. Neon Unified (Rev 2)

Coordinate system: right-handed world metres (`+x` East, `+z` North / top of plan, `+y` Up). Level datums compacted from Study 03's `−6 / 0 / +8 / +16 m` to **`−4.5 / 0.0 / +6.0 / +12.0 m` (Roof Apex `+19.5 m`)**, which puts the Sixth Boat (`+6.17 m`) directly at Loop rail height and the Floating Village (`+13.6 m`) directly at Attic eye height while cutting conditioned volume in half.

| Metric | Study 03 Baseline | Neon Unified (Rev 2) | Delta | Evidence Basis |
| --- | ---: | ---: | ---: | --- |
| **Ground footprint** | 17,064 m² (`158 × 108 m`) | **9,240 m²** (`110 × 84 m`) | **−45.9%** | Measured geometry (`plan_data.py`) |
| **Total GFA (`L-1..L2`)** | 32,448 m² | **21,289 m²** | **−34.4%** | Measured geometry (`plan_data.py`) |
| **Exterior ground perimeter** | 532 m | **388 m** | **−27.1%** | Measured geometry |
| **Conditioned volume** | 267,630 m³ | **128,832 m³** | **−51.9%** | Calculated estimate |
| **Floor-to-floor height** | 8.0 m (strands 6th boat & village) | **6.0 m** (aligns both reveals) | **−25.0%** | Measured vs. `keeper.mjs` / `village.mjs` |
| **Real structural ADA ramp** | None (`32` floor ball markers) | **Single-Helix `1:12.25` inner** (`4.26 m` clr) | **ADDED** | Measured geometry |
| **Enclosed 2-hr fire stairs** | 0 (life-safety failure) | **7 enclosed + Refuge** (`≤ 39.0 m` travel) | **ADDED** | Measured Manhattan check |
| **Guest / Freight / Waste lifts** | 2 public / 2 guest freight | **3 public + 1 crew / 6 freight + DW-SW + WL-W** | **+8 cores** | Measured geometry |
| **Shortest 5-min errand** | 133.0 m | **45.5–58.8 m** (`2.60 m` direct exit) | **−60%** | Measured polyline |
| **Max retail stocking push** | 64.5 m | **31.2 m** (5 guest-hall lifts + L0 ops doors) | **−51.6%** | Measured Manhattan check |
| **3-Level Night Circuit** | 1,006.2 m · 8.43% · `R = 7.1 m` · clips Luna | **860.1 m · 6.64% · `R = 20.0 m` · `+3.9 m` Luna** | **0 conflicts** | Measured G1 closed alignment |
| **Checkout (`6+4` tills)** | Unpooled (`+44.6 m²` spill) · 20 facings | **Pooled U-corral (`0 m²` spill) · 50 vendors** | **12.9× denser** | Calculated queueing model |
| **Zero-suffering indoor dining** | 20 seats · no commercial kitchen | **88 seats + 140 m² plant kitchen** (`144` park-wide) | **4.4× seats** | Measured plan + Agent 7 |
| **Crew lockers (`144` test)** | 144 nom. (`72` usable `< 1.85 m`, `112.5%` sat.) | **182 ergonomic personal + 16 costume** (`89.0%`) | **Upgraded** | Peak 162-crew overlap model |
| **Baseline catalog coverage** | 76 unassigned (`-`) | **3,629 / 3,629** (`204` stock = `690` units, `5` holds) | **0 orphans** | Verified by `build_schedule.py` |
| **Room / Shaft / Shell / Ramp / Train collisions** | Unchecked | **0 / 0 / 0 / 0 / 0** | **PASS** | Automated gate (`verify_and_simulate.py`) |

### Area-by-Use & Where Recovered Square Metres Go

Study 03 carried **`14,485 m²` (`46.3%`)** of unprogrammed dead gaps between identical `18.55 × 16.4 m` boxes and a sprawling `6,696 m²` single-storey West Staff Wing. Our overhaul permanently removes **`11,159 m²`** of redundant shell/HVAC area and reinvests **`3,326 m²`** directly into missing multimillion-dollar destination infrastructure:
- **Public Retail, Ride-On Canyon & Show Pads (`~6,850 m²` across 25 modular zones):** Exceeds Agent 2's `4,447 m²` compact fixture minimum by `+2,400 m²` purposefully reserved for walk-under sculpted biomes, `#44` transparent-billboard galleries, `10 × 1.5 m` incoming flex inserts (`120` faces), and zero-demolition Phase 2 SKU growth.
- **Vertical & Life-Safety Infrastructure (`+1,050 m²`):** Single-Helix ADA ramp, `7` enclosed 2-hr fire stairs with Areas of Refuge, `3` twin-cart public lifts (`4 × 4 m` vestibules), `58` recessed cart parking stalls, and `5` guest-hall recessed freight alcoves.
- **Commercial Culinary, Care & Acoustic Sanctuaries (`+890 m²`):** `140 m²` zero-suffering plant kitchen + `88` dining seats (`L4`/`DIN`), `3`-floor stacked Pond WCs (`WC0/WC1/WC2`), `3` quiet retreats (`CALM-0`, `REST1`, `180 m²` `REST`), `HELP` + First Aid ambulance door + `FCC`.
- **Stacked `+6.0 m` Quiet Crew & Performer Deck (`1,904 m²`):** `465 m²` ergonomic `182`-locker & private shower hall, `64`-seat free plant kitchen, `383 m²` Performer & Animatronic Suite, and SW `≤ 32 dBA` Sleep Garden (`36 m+` clear of Air Freight).

### Rejected Alternative — Candidate B ("Stepped Mountain Terraces")

Agent 1 rigorously evaluated **Candidate B** (`88 × 70 m` stepped `70 → 60 → 48 m` terraces, `6.5 m` storeys, single-storey `28 × 66 m` West Bar, zero basement, `17,642 m²` GFA). Although Candidate B saves `~$2.2–$3.0 M` in basement excavation, it was **rejected** because: (1) the single-storey West Bar falls **`~887 m²` short** of fitting the 4-berth dock, DUG, MEP, Performer Suite, and 182 lockers while forcing Sleep Garden onto the same slab as freight; (2) eliminating the Underway spine raises max stocking push to `42.0 m` and forces soiled kitchen waste across guest corridors; and (3) stepping back every deck orphans north lifts below Attic and breaks the 360° Tidekeeper atrium wrap.

---

## Nine-Agent Boundary Challenge Pass (How Rev 1 Became Rev 2)

After compiling Rev 1, all **nine Neon sub-agents independently challenged `plan_data.py` and `simulation-results.md`** at their boundaries, catching and resolving every geometric defect before publishing:

| Agent | Critical Boundary Catch on Rev 1 | Resolved Fix Verified in Rev 2 (`verify_and_simulate.py`) |
| --- | --- | --- |
| **1 & 5** | Interleaved `1.30`-turn helix dropped headroom to `1.96 m`; `FL-NW/NE` & `ST-N2` overhung upper shells; shafts clipped `L6`/`SHOW`/`A1`. | Switched to **Single Continuous Helix (`4.26 m` headroom)**; pulled all shafts strictly inside served shells; added automated **0 shaft/shell/ramp collision gate**. |
| **2** | `S7` Agate Lagoon was `-28 m²` tight; `S6` vs `A3` `Pogoform` SKU drift; `S1F` needed zero-dup ledger linkage. | Shifted `S3/S7` wall `2 m` south (`S7 = 216 m²`); locked `Pogoform` live stock in `A3` (`S6` demo cameo); marked `S1F` as `L4`-fed satellite (`204` IDs / `690` units exact). |
| **3** | `L2` Listening & `L3` Clock Garden were split `39 m` across void; `A1/A3` trailed machines by `34%`; `S4` had minimal overlap under `L6`. | Swapped `L3` flush north of `L2` (`1 m` marble link) & `L5` east; expanded `A1+A3+A3S` to `1,100 m²` w/ `24 m` Odd Orchid view; shifted `S4` east beside `PL-N` under `L6`. |
| **4** | Tilted Wonder Wheel `(+74, −44)` collided with Night Circuit; `FL-NW` sat in Grin's `4 m` bypass; `0.5 m` Grin baffle vestibule impassable; helix flight crossed Tidekeeper reveal. | Moved Wonder Wheel to **`(+106, −42)` (`+8.55 m` clear)**; shifted `FL-NW` to `(-18.5, 50)`; spaced Grin baffles to `2.6 m / 2.8 m` turns (`0/21` leaks); clocked south helix open air. |
| **5** | Pond WCs unstacked across floors; missing Ground `CALM-0`; `S1` blocked entry view to `HELP`. | Stacked `WC0/WC1/WC2` on ONE SE wet riser; swapped `HELP + CALM-0 + FCC` directly onto front-east plaza visible from `P0`; moved `ST-NE` to east perimeter. |
| **6** | Night Circuit clipped `MOTOR_COURT`, `GARDEN_DECK_OPT`, `LANTERN_DOCK` & `DOCK_VOID`; `SKY`/`TREE` platforms misaligned. | Trimmed `MOTOR_COURT` (`x ≤ 14`) & `GARDEN_DECK_OPT` (`z ≥ −18`); relocated `LANTERN_DOCK`; aligned `SKY` (`z=82.3`) & `TREE` (`z=54.3`) flush to track; enclosed `z=56` NW bore. |
| **7** | `S1` (`300 m²`) too tight for 6+4 tills + 50 vendors; `L4` cookline sat under `REST`; throughput needed `18%` assist correction. | Expanded `S1` to `427 m²` incl. corral; kept `L4` hot cookline & `DW-SW` strictly east of `x = −23.5` (clear of `REST`); calibrated surge cap to **`63.3 / 58.2` grp/10 min**. |
| **8** | `DUG` was landlocked behind `MEP`; `AERIAL_CAGE` blocked west dock berths; `FL-N` sat `3.4 m` off spur; `DW-SW` lacked dedicated waste lift. | Moved `DUG` onto west exterior wall directly abutting `DUG_CANOPY`; placed `AERIAL_CAGE` SE-Dock freeing full `28 m` 4-berth wall; aligned `L-1_SPINE_FAR_N`; added **`WL-W` Waste Lift**. |
| **9** | `HUSH` sat beside `DOCK`/`z=56` train; `LOCK` (`352 m²`) squeezed showers; Crew Deck had only 1 stair (`48.5 m` dead-end); `CRW0` crossed BOPIS. | Moved `HUSH` SW (`36 m+` from Dock); expanded `LOCK` to **`465 m²`**; added 2nd Crew Stair **`ST-CRW-N`**; moved `CRW0` to front `CREW_PARKING` (`84` stalls) north of `z=29` sound wall. |

---

## Exact Inspection Manifest & Scope Confirmation

- **Inspected Read-Only Evidence (Base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`):**
  - Charter & Visual Rubric: [`coordination/park-review/README.md`](../../../../coordination/park-review/README.md), [`docs/plans/park/theme-park-visual-design.md`](../theme-park-visual-design.md) (all 504 lines, §§1–18), [`connected-worlds.md`](../connected-worlds.md), [`revision/README.md`](../revision/README.md), [`revision/horror.md`](../revision/horror.md), [`bopis-floor-plan-revisions.md`](../../../bopis-floor-plan-revisions.md), [`esper-elfy-world.md`](../../../esper-elfy-world.md).
  - Study 03 Source, Maps & Views: [`blockout/plan.mjs`](../blockout/plan.mjs), `world.mjs`, `navigation.mjs`, `mobility.mjs`, `operations.mjs`, `lands.mjs`, `addresses.tsv` (3,629 rows), `assets.tsv`, [`coordination/park-review/study-03/maps.mjs`](../../../../coordination/park-review/study-03/maps.mjs), `Wonder-Wheel-Plans.png`, and captured 3D views (`ww-S9.jpg`, `ww-L1.jpg`, `ww-S3.jpg`, `ww-S1.jpg`, `ww-S6.jpg`, `ww-S7.jpg`, `ww-SHOW.jpg`, `ww-DIN.jpg`, `ww-GX.jpg`, `ww-G1.jpg`, `ww-R2.jpg`, `ww-A1.jpg`, `ww-A4.jpg`, `ww-SD.jpg`, `ww-DOCK.jpg`, `ww-DUG.jpg`, `ww-LOCK.jpg`, `ww-PLAY.jpg`, `ww-TUBE.jpg`, `ww-train.jpg`), plus visual benchmarks `revision/grin-theatre-devoura.webp` & `revision/sluice.png`. *(Note: headless cloud Linux VM inspected the exact captured views and Study 03 source/coordinates rather than live desktop WebGL 2.)*
  - Inventory Ledgers: [`revision/catalog.tsv`](../revision/catalog.tsv) (3,629 rows), [`products.tsv`](../products.tsv), [`bays.tsv`](../bays.tsv), [`sets.tsv`](../sets.tsv), [`cast.tsv`](../cast.tsv), [`checkout.md`](../checkout.md), [`checkout.tsv`](../checkout.tsv), [`tills.md`](../tills.md), [`atlas/pond.md`](../atlas/pond.md), [`atlas/site.md`](../atlas/site.md), and [`coordination/vendor/stock/inventory.tsv`](../../../../coordination/vendor/stock/inventory.tsv).
- **Prototype & Existing Studies Untouched:** Zero modifications to `game/`, `art-source/`, `docs/plans/park/blockout/`, `docs/plans/park/revision/`, or `coordination/park-review/`. Ready for **Cloud Astra Round 2** on Steven's signal.
