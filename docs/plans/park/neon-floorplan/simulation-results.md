# Simulation & Geometry Verification Report

**Plan:** The Stacked Radial Compass (Neon Round 1 Unified — Post-Challenge Rev 2) · **Base SHA:** `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283` · **Generator:** [`verify_and_simulate.py`](verify_and_simulate.py)

All automated room, shaft-vs-room, shaft-vs-shell, ramp-vs-room, backstage contiguity, egress, transit, sightline, capacity, placement-schedule, and 10-minute stress checks **PASSED** after incorporating every boundary challenge from all 9 Neon sub-agents.

## 1. Measured Geometry vs. Study 03

| Metric | Study 03 | Neon Unified (Rev 2) | Delta | Basis |
| --- | ---: | ---: | ---: | --- |
| Ground footprint | 17,064 m² | 9,240 m² | -45.9% | Measured geometry |
| Public Station L0 | 10,368 m² | 6,384 m² | -38.4% | Measured geometry |
| West Ops L0 (ground) | 6,696 m² | 2,856 m² | -57.3% | Measured geometry |
| Underway L-1 (incl. 64 m² Pump Vault) | 1,148 m² | 1,221 m² | +6.4% | Measured geometry |
| Total GFA (L-1..L2) | 32,448 m² | 21,289 m² | -34.4% | Measured geometry |
| Exterior ground perimeter | 532 m | 388 m | -27.1% | Measured geometry |
| Conditioned volume | 267,630 m³ | 129,411 m³ | -51.6% | Calculated estimate |
| Room / Shaft / Shell / Ramp collisions | Unchecked | **0 / 0 / 0 / 0** | PASS | Automated geometry gate |

## 2. Vertical Circulation, Egress & Stocking Reach (Measured)

- **Single Continuous ADA Helical Ramp:** `1:12.25` on inside handrail (`1:13.67` centerline), `0.6 m` rise per flight with `1.80 m` level landings, `1.3` turns/floor (`102.1 m` centerline/floor), **`4.26 m` clear headroom** everywhere (fixing Rev 1's interleaved `1.96 m` pinch), `8.79 m` clear to `FL-SE`, and clocked open in the south Tidekeeper entry reveal window.
- **Fire Egress (`7` enclosed 2-hr stairs + Areas of Refuge, incl. 2 independent Crew Deck stairs `ST-CRW-S` & `ST-CRW-N`):** Worst-case Manhattan travel distance from room center to stair:
  - Station L0: **37.5 m** (`SWV`) `≤ 45 m` PASS
  - Loop L1: **39.0 m** (`DIN`) `≤ 45 m` PASS
  - Attic L2: **37.3 m** (`TREE`) `≤ 45 m` PASS
- **Freight Stocking Reach (`5` guest-hall recessed-alcove lifts `FL-SW/SE/NW/NE/N` + `FL-OPS` + `DW-SW` + dedicated `WL-W` soiled waste lift):** Overall worst-case push **31.2 m** (`L2:A3S`) vs. Study 03's `64.5 m` (**-51.6%**).
- **Backstage & Adjacency Contiguity Gate (`8/8` PASS):** `DUG` abuts `DUG_CANOPY` (`0` MEP crossing); `CRW0` fronts `CREW_PARKING` (`0` BOPIS crossing); `WC0/WC1/WC2` share ONE stacked SE wet riser; `L3` sits flush north of `L2` (`1 m` marble threshold); `HUSH` sits `36 m+` south of `DOCK`; `LOCK` holds `465 m²`; `FL-N` connects squarely to `L-1_SPINE_FAR_N`; Crew Deck has `2` independent stairs.

## 3. Continuous 3-Level Night Circuit Alignment (Measured)

| Metric | Study 03 | Neon Unified (Rev 2) | Status |
| --- | ---: | ---: | --- |
| 3D track length | 1006.2 m | 860.1 m | Tighter G1 closed loop |
| Max vertical grade | 8.43% | 6.64% | PASS (`≤ 7.0%`) |
| Min horizontal curve radius | 7.1 m | 20.0 m | PASS (`≥ 18.0 m`) |
| Distance to Luna Orbit `(34, -68)` | 5.45 m (FAIL) | 24.0 m (`+3.9 m` clear) | PASS |
| Clearance to Tilted Wonder Wheel `(+106, -42)` | n/a | `+8.55 m` clear of rim | PASS |
| Aerial Cage / Garden Deck / Lantern Dock hits | Crosses dock | **`0 / 0 / 0`** | PASS |
| Headroom over South Arrival Walk | At-grade crossing | 4.55 m | PASS (`≥ 4.5 m`) |
| Realistic cart dwell / 2-train headway | 6.0 s / 1-train | 14.0 s / 78.9 s (2,191 pph) | PASS |

## 4. Dual-Eye Sightline & Privacy Proofs (`0.95 m`, `1.15 m`, `1.65 m`)

- **Tidekeeper Compression Entry (`z = 1.60 m`, `2.85 m` rock tunnel brow at `z = 9.50 m`):** Hidden at spawn across all three eye heights — cart `0.95 m` ray at lintel `3.39 m`, seated `1.15 m` ray `3.53 m`, adult `1.65 m` ray `3.88 m` (all `> 2.85 m`), then bursts open to `18.5 m` at `z = 10.50 m` through the open south helix window.
- **Spatial Test A — Grin Theatre Double Screens:** `0/21` straight sightlines leaked from the unobstructed `4.0 m` Loop bypass to Mab; `3.20 m` matte-soot baffles spaced at `2.6 m` vestibule & `2.8 m` turn accommodate full carts while blocking all eye heights.
- **Spatial Test B — Goo Falls Sluice & Bubble Villa Fin:** `52.0°` curve exceeds `49.3°` minimum occlusion angle (hides exit & `Cronen 343`); Gloxnor hand tip `3.25 m ≥ 3.20 m`. The `1.18 m` banded agate fin hides the `0.90 m` tabletop (`0.914 / 0.971 / 1.112 m < 1.18 m`) while revealing the `1.45 m` shell roof (`1.308 / 1.365 / 1.507 m > 1.18 m`) at all three eye heights.
- **Pond WC Privacy:** `6.0 m` solid basalt south wall + `2.4 m` reed vestibule overlap → `0.0%` train/forecourt sightline.

## 5. Capacity Decision Tests (Calculated Estimates on Explicit Assumptions)

| Working Assumption | Demand Tested | Neon Unified Result | Verdict |
| --- | --- | --- | --- |
| 6 Hosted + 4 Self-Check | 46 groups/10 min (steady + 60-pax show + 36-pax train burst) | **63.3** (balanced) / **58.2** (show-heavy) groups/10 min capacity; peak 16 waiting carts inside 32-cart corral (`0.0 m²` spill); `2.60 m` direct exit clear | PASS — 6+4 count holds with pooled U-corral & 2 flex lanes (63.3/58.2 grp/10m vs 46 surge); Study 03 unpooled lanes spill +44.6 m² |
| 8 Pickup Bays | 32/hr sustained, 72/hr 15-min burst + exceptions | 96/hr capacity + 4-bay overflow pocket; Order 4472 `11.0 m` straight west-wall handoff; worst-case frozen `2.02 min ≤ 3.50 min` | PASS — 8 bays hold 72/hr burst ONLY with 4-bay overflow pocket protecting against exception blockers |
| 4 Freight Berths | Aerial drop + chilled + rejected pallet + oversized crate | Full 28 m west dock wall, `4.50 m` apron (`850 mm` jack clearance vs `40 mm` pinch); chilled `5.75 min`; rejected `2.50 min` to Quarantine | PASS — 4 berths handle simultaneous aerial + chilled + rejected + oversized loads with zero crossback |
| 144 Lockers (3 sizes) | 162 peak shift-overlap crew + performers | Study 03 saturates at `112.5%` (`225%` under `1.85 m`); upgraded to **182 personal (`465 m²` LOCK) + 16 costume (`89.0%` peak)** | UPGRADE REQUIRED — 144 saturates at 112.5% (225% ergonomic); 182 personal (465 m² LOCK) + 16 costume fits cleanly on +6m Crew Deck |

## 6. Simultaneous Busy 10-Minute Stress Test (`0–600 s`) & Outage Repeat

| Time (s) | Actor | Verified Event & Margin |
| ---: | --- | --- |
| 0 | **START** | All actors begin simultaneously at Weekend Peak (14:30 shift overlap: 162 crew in 182+16 lockers = 89.0%). |
| 35 | **FAMILY** | Family w/ full cart & child (0.95m) clears 2.85m rock brow -> Tidekeeper reveal (helix clocked open in south window). |
| 60 | **RUNNER** | DUG Runner launches Order 4472 from west-wall DUG Base (-58,14) via Underway FL-SE to Hatchwood/Stage 03 (0 MEP crossing). |
| 75 | **STOCKER** | Stocker exits OPS (-46,48) via FL-OPS -> Underway -> FL-NW (-18.5,50) w/ loaded Relay Works cart. |
| 120 | **TRAIN** | Night Circuit Train #1 arrives at 01 RAIL Veranda (+62,18) discharging 36 pax (14s level cart roll-on dwell, 0 crossing). |
| 150 | **SHOW** | L1 Grin Theatre (32 pax) & SHOW Midway (28 pax) release 60 guests onto Loop; unobstructed 4.0m bright bypass stays clear. |
| 185 | **RUNNER** | Runner returns to DUG Stage 03, grabs frozen item -> straight 11m handoff to Bay 03 at t=246s (frozen 2.02 min, 0 guest cross). |
| 210 | **STOCKER** | Stocker stages inside 3.8x2.6m recessed FL-NW alcove, stocks G1 shelf (+0.58m swept cart margin); soiled waste routes separately via WL-W. |
| 260 | **SURGE** | Peak checkout burst hits S1 Star Post (16 waiting carts inside 32-cart corral, 63.3/58.2 grp/10m cap; 0.0 m² spill; 2.6m direct exit clear). |
| 340 | **FAMILY** | Family rides PL-E twin-cart lift to Loop L1 -> DIN Brook Terrace (3.4m clear South Gallery) -> bypasses L1 Grin Theatre via 4.0m bypass. |
| 460 | **FAMILY** | Family ascends Single-Helix ADA 1:12.25 Ramp (4.26m headroom) to Attic A4 High Orchard -> boards flush 03 TREE Night Circuit (14s dwell). |
| 580 | **COMPLETE** | Family exits Flex Lane 05 (42s wait); Runner finishes 2nd chilled handoff; Stocker bales cardboard at WST-BAL via WL-W. |

**Outage & Degraded-Mode Repeat (`PL-W West Lantern Lift OUT OF SERVICE + West Promenade Segment (z=38..46) CLOSED`):**
- **Family Fallback:** Uses PL-E (+95s) or Single-Helix ADA Ramp (0s wait, 115s climb, 4.26m headroom) or 2-train Night Circuit (avg wait 43s); detours via Central Cross-Link (+24m, 0 reversing).
- **BOPIS Runner:** Unaffected — uses Underway H-spine & FL-SE/FL-SW completely off guest aisles.
- **Replenishment Stocker:** Uses FL-SW / FL-NW / FL-N via Underway H-spine; soiled dish/grease stays isolated on WL-W.
- **Reduced Motion / Sound Off:** All shows freeze cleanly (Tidekeeper drop static at apex, Tilted Wonder Wheel at 42 deg, Goo dual-UV static pose); tactile brass + violet Spring/Tills trail & matte floor joints maintain 100% wayfinding without color, sound, or motion.

## 7. Placement Schedule Integrity

- **Total rows verified:** `3,629 / 3,629`
- **Sellable stock:** `204` IDs summing to exact **`690` units**
- **Cast / Bays / Scenes:** `454` cast · `47` fixture families · `151` scenes
- **Intentional holds preserved strictly off-floor:** `5` (`3` Esper Elfy logos + `number 160` + `number 175`)
