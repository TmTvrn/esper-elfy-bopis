# Neon Agent 5 — Guest Movement & Inclusive Access

**Round 1 Floor Plan Overhaul** · Branch `neon/park-floorplan-overhaul` · Base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`  
**Scope:** 2D Floor Plan & Circulation Engineering Only (no changes to `game/`, `art-source/`, `docs/plans/park/blockout/`, `docs/plans/park/revision/`, or `coordination/park-review/`)

---

## 0. Inspection Ledger (Evidence Audited Before Designing)

Every measurement, critique, and trade-off below is grounded in direct inspection of the following repository files and Study 03 rendered views:

- **Review rubric & brief:** [coordination/park-review/README.md](../../../../../coordination/park-review/README.md), [docs/plans/park/theme-park-visual-design.md](../../theme-park-visual-design.md) (including *Wonder Wheel design brief*, *Make a busy day believable*, *Everyday care*, *Next review*, and §§1–18), [docs/plans/park/connected-worlds.md](../../connected-worlds.md), and [docs/plans/park/revision/README.md](../../revision/README.md).
- **Study 03 geometry & movement code:** [docs/plans/park/blockout/plan.mjs](../../blockout/plan.mjs), [docs/plans/park/blockout/navigation.mjs](../../blockout/navigation.mjs), [docs/plans/park/blockout/operations.mjs](../../blockout/operations.mjs), [docs/plans/park/blockout/world.mjs](../../blockout/world.mjs), [docs/plans/park/blockout/mobility.mjs](../../blockout/mobility.mjs), [docs/plans/park/blockout/lands.mjs](../../blockout/lands.mjs), and [coordination/park-review/study-03/maps.mjs](../../../../../coordination/park-review/study-03/maps.mjs).
- **Prior circulation, checkout & amenity checks:** [docs/plans/park/tills.md](../../tills.md), [docs/plans/park/checkout.md](../../checkout.md), [docs/plans/park/atlas/pond.md](../../atlas/pond.md), [docs/plans/park/amenities.md](../../amenities.md), [docs/plans/park/amenities.tsv](../../amenities.tsv), [docs/plans/park/review.md](../../review.md), and [docs/plans/park/revision/express.md](../../revision/express.md).
- **Study 03 captured views & plan sheet inspected visually:** `coordination/park-review/study-03/views/` directory listing (all 22 JPEGs verified) and direct visual inspection of [Wonder-Wheel-Plans.png](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png), [ww-S6.jpg](../../../../../coordination/park-review/study-03/views/ww-S6.jpg), [ww-S7.jpg](../../../../../coordination/park-review/study-03/views/ww-S7.jpg), [ww-SHOW.jpg](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), [ww-train.jpg](../../../../../coordination/park-review/study-03/views/ww-train.jpg), [ww-S1.jpg](../../../../../coordination/park-review/study-03/views/ww-S1.jpg), [ww-S9.jpg](../../../../../coordination/park-review/study-03/views/ww-S9.jpg), [ww-S3.jpg](../../../../../coordination/park-review/study-03/views/ww-S3.jpg), [ww-L1.jpg](../../../../../coordination/park-review/study-03/views/ww-L1.jpg), [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg), and [ww-GX.jpg](../../../../../coordination/park-review/study-03/views/ww-GX.jpg).

> **Evidence Epistemology:** Throughout this document, **Measured** = exact coordinates/dimensions from Study 03 source code or Agent 5's proposed 2D coordinate grid; **Calculated** = derived from measured geometry using stated speed, headway, and slope equations; **Untested Assumption** = dynamic crowd merges, live braking, and human dwell variance requiring future blockout/simulation validation.

---

## 1. Critique of Study 03 Movement & Accessibility Failures

Study 03's `96 × 108 m` Station (`10,368 m²`), `96 × 101 m` Loop (`8,942 m²` net), and `96 × 63 m` Attic (`5,294 m²` net) total **`24,604 m²`** of public floorplate (`31,300 m²` with the `62 × 108 m` west crew wing) yet fail basic life safety, dignity, cart logistics, and everyday care.

| # | Defect in Study 03 | Measured Evidence in Code & Views | Guest / Life-Safety Impact |
| --- | --- | --- | --- |
| **1** | **Pond WC exposed on open south glass right beside Night Circuit** | `WC` sits at `(35, 4)` ([plan.mjs](../../blockout/plan.mjs)) rotated `180°` (`world.mjs:135`), putting its back wall at `z = +10.55` and opening directly south toward the Night Circuit platform (`z = -18`) with **no south facade wall** (`world.mjs:52`). In [ww-train.jpg](../../../../../coordination/park-review/study-03/views/ww-train.jpg), riders aboard the hover train look straight into the pink-rimmed vanity mirrors and `WC / ACCESS / CHANGE` doors. | Total loss of visual & acoustic privacy at a family/nursing restroom; train noise and forecourt crowds intrude directly on caregivers and children. |
| **2** | **Zero fire-egress stairs & zero Areas of Refuge** | Neither [plan.mjs](../../blockout/plan.mjs), [world.mjs](../../blockout/world.mjs), nor [mobility.mjs](../../blockout/mobility.mjs) contains a single enclosed exit stair or protected Area of Refuge on Loop (`+8 m`), Attic (`+16 m`), or Underway (`-6 m`). | Fatal code failure. In fire or power outage, lifts cannot be used and guests—especially wheelchair, stroller, and elderly visitors—are trapped on upper decks. |
| **3** | **Fake central ramp marker & impossible `8.0 m` single-ring math** | `world.mjs:81–85` places 32 decorative balls on a `R = 9.0 m` flat ring (`y = 0.14 m`) around `(0, 28)` as a placeholder. An `8.0 m` rise at ADA `1:12` max needs `96.0 m` sloped run + `10` level rest landings (`18.0 m`) = **`114.0 m` minimum** (or `~130 m` keeping the inside handrail `≤ 1:12`), impossible inside a `56.5 m` circumference circle. | Zero step-free non-mechanical vertical path between floors; if a lift fails, mobility-aid users have no walking/rolling alternative. |
| **4** | **`108 m` north–south haul & bloated travel** | Station stretches `z = 0..108 m` ([world.mjs](../../blockout/world.mjs)); `S1 Star Post` is pushed far west to `(-30, 17)`. A single-item errand to `S6` or `S4` and back through checkout is **`133–141 m`**; a full family loop is **`471 m`** of walking across repetitive pads with **only 2 benches** on the entire `10,368 m²` Station deck (`(±8, 26)`). | Exhausting for young children, older adults, and mobility-aid users; destroys the brief's 5-minute errand target. |
| **5** | **Zero recessed cart parking anywhere** | Inspected in [ww-S6.jpg](../../../../../coordination/park-review/study-03/views/ww-S6.jpg), [ww-S7.jpg](../../../../../coordination/park-review/study-03/views/ww-S7.jpg), [ww-SHOW.jpg](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), [ww-GX.jpg](../../../../../coordination/park-review/study-03/views/ww-GX.jpg), and [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg): zero cart bays exist at doors, shows, playable kiosks, dining, or restrooms. | A single `0.90 × 1.52 m` parked cart narrows `3.84 m` cross-aisles below the `2.80 m` two-way cart passing minimum, causing immediate deadlock. |
| **6** | **Lift landings dump straight into main cross-aisles** | `lifted = [[-20, 31], [20, 31]]` ([plan.mjs](../../blockout/plan.mjs)) are open `Ø4.0 m` floor discs `1.0 m` from the `z = 34` cross-aisle and `1.5 m` from the `x = ±23.5` promenade, with `MAP / M` kiosks right opposite at `(±18, 36)`. In [ww-SHOW.jpg](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), the Loop east lift opens directly into The Midway show crowd and performer patrol. | Boarding queues with carts collide directly with cross-traffic and show audiences; no protected waiting vestibule. |
| **7** | **`HELP` isolated with sign-only First Aid & no ambulance path** | `HELP` sits at `(14, 9)` ([operations.mjs:161–166](../../blockout/operations.mjs)) with a floating `+ FIRST AID` sign, no enclosed treatment room, and no service egress. | An EMT stretcher must cut straight through the Main Entry crowd and Night Circuit forecourt; zero clinical privacy. |
| **8** | **Single quiet room on Loop only; no Station retreat or Attic quiet room; missing upper WCs** | `REST` exists only on Loop at `(-35, 22)` (`+8 m` up), and its `FAMILY WC / NURSING` is only a wall sign (`operations.mjs:175`) with zero fixtures. Attic has neither a WC nor [amenities.md](../../amenities.md)'s Orchard quiet room. | An overstimulated child on Station must travel `> 40 m` + queue for a lift to find calm; families on Loop/Attic must change floors for an actual WC. |
| **9** | **Motor Pool `#36` privacy hazard & inaccessible kiosks/dining** | [atlas/pond.md](../../atlas/pond.md) explicitly warns to keep Motor Pool (`#36`) outside Pond privacy; in Study 03 `GX` Echo Recall buttons sit at a single `1.42 m` height ([ww-GX.jpg](../../../../../coordination/park-review/study-03/views/ww-GX.jpg), unreachable from `0.95 m` child/wheelchair eye height); `DIN` (`(35, 87)`, [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg)) is a dead-end behind `L4` with fixed stool clusters, zero roll-under tables, zero handwashing basin, and zero sightline to `SHOW` (`65 m` away). | Excludes children and wheelchair users from playable kiosks and dining; fails the brief's dual-height demo and "view of the show + quieter seating" dining mandate. |
| **10** | **Perimeter-only safety gear & unbuffered navigation checks** | Waste bins and fire extinguishers sit only at `x = ±45.87` (`operations.mjs:208`), up to `46 m` from floor center. `navigation.mjs:11` tests only a `r = 0.39 m` walker—never the `0.90 × 1.52 m` buffered cart (`r = 0.88 m`), two-way passing, turning circles, or queues. | Extinguishers exceed NFPA 10 maximum `22.9 m` (`75 ft`) Class A travel distance; static reachability hides real cart pinches. |

---

## 2. Compact Circulation Datum & Three Core Guest Journeys

To eliminate Study 03's `108 m` haul, fit a real ADA helical ramp, and cut guest walking distances by **35–66%** while widening active clearances, Agent 5 establishes a **Compact Ring-Around-Spring Circulation Datum** (origin `(0, 0)` at center of South Main Entry threshold; `+x` East, `+z` North):

- **Station (L0, `y = 0.0 m`):** `72 × 68 m` public footprint (`x: -36..+36`, `z: 0..+68`; **`4,896 m²`** gross, **−52.8%** vs Study 03). West Crew Wing isolated behind fire/acoustic wall at `x = -36`.
- **Loop (L1, `y = +6.0 m`):** `72 × 64 m` minus `Ø26.4 m` central Spring void centered at `(0, 26)` (**`4,061 m²`** net).
- **Attic (L2, `y = +12.0 m`):** `72 × 52 m` minus `Ø26.4 m` central Spring void (**`3,197 m²`** net).
- **Total Public Area:** **`12,154 m²`** (vs Study 03's `24,604 m²`, **−50.6%**). Floor-to-floor height **`6.0 m`** (`0.0 / +6.0 / +12.0 m`) enables a **true 1-turn ADA helical ramp** around the Tidekeeper while keeping `4.8–5.2 m` clear ceilings (see §7 Escalation if Agent 1 proposes `8.0 m`).

### Journey Comparison Summary (Measured Plan Distances & Calculated Times)

| Journey | Study 03 Walk (Measured) | Overhaul Walk (Measured) | Reduction | Target Time (Calculated) | Max Leg Without Seating |
| --- | ---: | ---: | ---: | --- | ---: |
| **Route A — 5-Minute Errand (A1 Pickup / A2 Front-Bay / A3 Cart Quick-Shop)** | `133.0–141.0 m` (retail) | **`36.5 m` (A1) / `45.5 m` (A2) / `58.8 m` (A3)** | **−58% to −68%** | **2.0–4.3 min** (target `≤ 5 min`, `≤ 65 m`) | `≤ 15 m` |
| **Route B — Unhurried Collector / Browsing Loop** (with `L1` / bypass `L1`) | `353.0 m` (via lifts) | **`230.0 m`** (lifts) / **`206.0 m`** (bypass `L1`) / `310.0 m` (ramp L0→L1) | **−35% to −42%** | **45–65 min** (incl. browsing dwells) | `≤ 22 m` |
| **Route C — All-Day Family Visit** (Full Cart + Stroller/Mobility Aid, 3 floors + Train) | `471.0 m` | **`289.0 m`** (+ `~2.5 min` Night Circuit ride) | **−39%** | **2.5–4.0 hr** (all-day dwell) | `≤ 22 m` |

*(Calculated walk speeds: Route A brisk `1.20 m/s`; Route B browsing `0.85 m/s`; Route C family/cart/stroller `0.90 m/s`. Lift cycle assumed `25 s` wait + `15 s` ride per vertical transfer; untested in dynamic crowd simulation.)*

---

### Route A — The 5-Minute Errand (`≤ 65 m` Round Trip)

**Design Strategy:** Pull `S1 Star Post` from Study 03's distant `(-30, 17)` right to the south-west arrival threshold (`x: -24..-6, z: 2..14`), place `HELP` / In-Store Order Pickup immediately opposite at `x: +6..+18, z: 2..11`, preserve a **`2.40 m` Direct No-Purchase Exit** at `(-4.5, 0)` beside the `3.40 m` `P0` Main Entry (with shortened west jamb at `z = 1.20` per [tills.md](../../tills.md)), and place high-velocity grab-and-go bays directly on the South Ring (`S1-Q` / `S6` front).

| Variant | Waypoint Sequence `(x, z)` on Station (L0) | Segment Lengths (m) | Total Walk (m) | Est. Time (Walk + Service) | Study 03 Equivalent |
| --- | --- | --- | ---: | --- | ---: |
| **A1 · Pre-Paid Pickup / Return at `HELP`** | Entry `(0, 0)` → Plaza `(0, 5.5)` → `HELP` Desk `(+10.5, 6.5)` → Direct Exit Lane `(-4.5, 5.5)` → Exit `(-4.5, 0)` | `5.5 + 10.5 + 15.0 + 5.5` | **`36.5 m`** | `30 s` walk + `90 s` pickup = **`2.0 min`** | `33.2 m` *(crosses entry; no direct exit)* |
| **A2 · 1-Item Grab (Station Front / Star Post) → Self/Hosted Till → Exit** | Entry `(0, 0)` → South Ring `(0, 12)` → Express/Front Bay `(-14, 16)` → `S1` Till `(-11, 9)` → Departing Curve `(-5.5, 3)` → Exit `(-4.5, 0)` | `12.0 + 14.6 + 7.6 + 8.1 + 3.2` | **`45.5 m`** | `38 s` walk + `120 s` pick/pay = **`2.6 min`** | `133.0 m` (`S4`→`S1`→Exit) |
| **A3 · Quick Cart Errand to `S6` Tumble Front → Hosted Till → Exit** | Entry `(0, 0)` → Plaza `(0, 6)` → `S6` Front `(+14, 15)` → South Ring `(0, 11)` → `S1` Hosted Till `(-10, 8)` → Direct Exit `(-4.5, 0)` | `6.0 + 16.6 + 14.6 + 10.4 + 9.7` *(+1.5 m curve)* | **`58.8 m`** | `49 s` walk + `180 s` pick/pay = **`3.8 min`** | `141.0 m` (`S6`→`S1`→Exit) |

- **Pass Criterion:** All three errand profiles stay comfortably **`≤ 65 m`** and **`≤ 4.0 min`**, with zero backtracking through show crowds and full compliance with [tills.md](../../tills.md)'s metered 3-cart-per-lane spacing (`1.80 m` path spacing, `≥ 102 mm` buffered till clearance, `114 mm` `P0` west jamb clearance).

---

### Route B — The Unhurried Collector / Browsing Loop

**Sequence:** Compression entry (`P0`) → Tidekeeper (`S9`) → `S4` Vinyl Arches → Lift (`L-E`) or Helical Ramp (`RMP-1`) → `L6` Vinyl Vault → `L5` Cast Parade → Optional `L1` Grin Theatre (or `4.0 m` Scare Bypass) → Lift (`L-W`) → `A1` Opal Atelier → `A2` Crystal Choir → `L-W` down → `S1` Star Post → Exit.

| Leg | Floor | From → To `(x, z)` | Walk (m) | Key Movement & Sightline Notes |
| --- | --- | --- | ---: | --- |
| **B1** | L0 | `P0 (0, 0)` → Rock Squeeze `(0, 10)` → Tidekeeper Ring `(0, 18)` | `18.0` | `3.60 m` clear floor under `3.0 m` sculpted overhang; full `18 m` vertical reveal at `z = 11`. |
| **B2** | L0 | Tidekeeper `(0, 18)` → `S4` Vinyl Arches `(+10, 41)` | `25.0` | Curved Inner Ring (`4.00 m`); S4 arches point visually up toward `L6` & `L-E`. |
| **B3** | L0→L1 | `S4 (+10, 41)` → `L-E (+22, 28)` *(or Helical Ramp `RMP-1`)* | `18.0` *(or `98.0` ramp)* | Recessed `4.0 × 4.0 m` vestibule; `2.20 × 2.60 m` twin-cart cab (`~40 s` lift cycle). |
| **B4** | L1 | `L-E (+22, 28)` → North Overlook → `L6` Vinyl Vault `(0, 48)` | `30.0` | Continuous `3.80 m` ring with sightline to sixth boat & seven collector windows. |
| **B5** | L1 | `L6 (0, 48)` → `L5` Cast Parade `(-26, 40)` | `27.0` | West transition; clear fork at `(-26, 44)` with pre-scare placard & bright bypass. |
| **B6** | L1 | *Optional:* `L1` Grin Theatre `(-26, 54)` (double baffled entry/exit) | `+24.0` | `2.20 m` baffled doors; `CP-L1` cart bay (6 carts) outside; `4.00 m` bypass skips `L1` cleanly (`0 m` scare sightline). |
| **B7** | L1→L2 | Fork `(-26, 44)` → `L-W (-22, 28)` → `A1` Opal Atelier `(-25, 18)` | `24.0` | `13 m` on L1 + lift (`~40 s`) + `11 m` on L2. `A1` has `1.80 m` clear runway + `4.0 m` couture case reach. |
| **B8** | L2 | `A1 (-25, 18)` → `A2` Crystal Choir `(-25, 38)` | `20.0` | `2.60 m` clear split-geode threshold; sightline to Vitreel puzzles. |
| **B9** | L2→L0 | `A2 (-25, 38)` → `L-W (-22, 28)` → L0 → `S1 (-12, 9)` → Exit `(-4.5, 0)` | `44.0` | `11 m` L2 + lift (`~45 s`) + `21 m` to `S1` + `12 m` to Direct Exit. |
| **Total** | **All** | **Full Collector Loop (with `L1` / without `L1`)** | **`230.0 m` / `206.0 m`** | **−35% vs Study 03 (`353 m`)**; zero dead-end walks; `0` pinch points `< 2.20 m`. |

---

### Route C — The All-Day Family Visit (Full Cart + Stroller / Mobility Aid)

**Sequence:** Entry → Arrival Map / Mobility Hire (`HELP`) → Pond Family Sanctuary (`WC-0`) → `S6` Tumble Yard / Stage 03 → `S7` Agate Lagoon & `S3` Goo Falls (with dry bypasses) → Lunch at `L4` Sky Canteen / `DIN` → `SHOW` Midway (recessed seating) → `A4` High Orchard → Night Circuit (`TREE` → `RAIL`) → `S1` Checkout → Exit.

| Leg | Floor | From → To `(x, z)` | Walk (m) | Inclusive Access & Cart-Care Check |
| --- | --- | --- | ---: | --- |
| **C1** | L0 | `P0 (0, 0)` → Arrival Map & Mobility Hire at `HELP (+10, 6)` | `12.0` | Dual-height map (`0.95 / 1.65 m`); mobility scooter/stroller issue bay off main stream. |
| **C2** | L0 | `HELP (+10, 6)` → Pond Sanctuary `WC-0 (+25, 13)` | `17.0` | Park full cart in recessed **`CP-WC0` (6 carts)**; enter `1.80 m` sliding door into `Ø1.80 m` clear suite. |
| **C3** | L0 | `WC-0 (+25, 13)` → `S6` Tumble Yard / Stage 03 `(+24, 24)` | `12.0` | Recessed parent benches + companion bay with unbroken sightline over soft-play mat; **`CP-S6` (6 carts)**. |
| **C4** | L0 | `S6 (+24, 24)` → `S7` Agate Lagoon `(+27, 38)` | `15.0` | `1.60 m` passing strip + `1.20 m` viewing pocket at Shell Villa ([revision/README.md](../../revision/README.md)). |
| **C5** | L0 | `S7 (+27, 38)` → North Cross-Concourse (`z = 48`) → `S3` Goo Falls `(-27, 38)` | `58.0` | `4.00 m` clear cross-concourse (2 benches along leg, `≤ 22 m` apart); **`3.20 m` dry mess-free bypass** on `S3` east edge (`x = -19`) or `4.00 m` dry grate walk. |
| **C6** | L0→L1 | `S3 (-27, 38)` → `L-W (-22, 28)` *(or Helical Ramp)* → Loop | `12.0` | Twin-cart cab fits full family cart + stroller simultaneously with zero separation. |
| **C7** | L1 | `L-W (-22, 28)` → North Overlook (`z = 48`, bypassing `L1`) → `L4` / `DIN (+24, 50)` | `52.0` | `4.00 m` bright bypass skips Grin Theatre; **`CP-DIN` (8 carts)**; handwashing at `0.65 / 0.85 m`, allergen desk, roll-under tables, Midway view + quiet dining alcove. |
| **C8** | L1 | `DIN (+24, 50)` → `SHOW` Midway `(+24, 24)` | `26.0` | **`3.20 m` deep recessed audience pocket** + `0.90 × 1.30 m` wheelchair bays outside `3.80 m` East Promenade; **`CP-SHOW` (8 carts)**; emergency `WC-1` only `16 m` south at `(+26, 8)`! |
| **C9** | L1→L2 | `SHOW (+24, 24)` → `L-E (+22, 28)` → Attic → `A4` High Orchard `(+25, 38)` | `18.0` | `5 m` L1 + lift + `13 m` L2; `REST-2` Orchard Quiet Alcove `8 m` north at `(+26, 46)`, `WC-2` at `(+26, 8)`. |
| **C10** | L2→L0 | `A4 (+25, 38)` → Night Circuit `TREE (0, 52)` → Scenic Train to `RAIL (0, -11)` | `29.0` | Flush level boarding (`≤ 15 mm` gap) with onboard cart securement bay; `~2.5 min` scenic glide over stream/trees. |
| **C11** | L0 | `RAIL (0, -11)` → `P0 (0, 0)` → `S1` Hosted Family Till `(-14, 8)` → Exit `(-4.5, 0)` | `38.0` | Metered family lane (`150 mm` buffered margin per [tills.md](../../tills.md)); exit clear of incoming queue. |
| **Total** | **All** | **All-Day Family Visit** | **`289.0 m`** | **−39% vs Study 03 (`471 m`)**; emergency WC on **every floor**; calm break within `≤ 30 m` everywhere. |

---

## 3. Dimensional Standards Schedule

All clear widths below are **unobstructed floor-to-`2.40 m` vertical clearances** excluding display overhangs, railing stanchions, door swings, queue posts, and parked carts.

### 3.1 Shared Envelopes & Human Factors

| Element | Dimension (m) | Engineering Rule |
| --- | --- | --- |
| **Shopping Cart (Body)** | `0.70 × 1.20` | Physical hover-cart chassis ([tills.md](../../tills.md)). |
| **Shopping Cart (Buffered Envelope)** | `0.90 × 1.52` | Includes `100 mm` lateral / `160 mm` longitudinal dynamic buffer; circumscribed radius **`0.88 m`**. |
| **Wheelchair / Double Stroller** | `0.85 × 1.35` | Companion/transfer clear pad: **`0.90 × 1.30 m`** (per [amenities.md](../../amenities.md)). |
| **Turning Circles** | `2.40 m` cart / `1.80 m` Pond WC / `1.50 m` ADA min | Mandatory `Ø2.40 m` cart turn at every bend, aisle end, and barricade; `Ø1.80 m` inside all Family WCs. |
| **Eye Heights** | `0.95 m` (child/cart/wheelchair) · `1.15 m` (seated) · `1.65 m` (standing adult) | Every map, price target, wayfinding sign, and show reveal must be unobstructed at all three elevations. |

### 3.2 Circulation, Portal, Queue & Vertical Geometry Schedule

| Element | Minimum Clear | Recommended / Design | Governing Basis & Anti-Pinch Rule |
| --- | --- | --- | --- |
| **Primary Curved Ring Promenade** | `3.60 m` | **`3.80–4.20 m`** | Passes 2 buffered carts (`2 × 0.90 m = 1.80 m`) + passing family/walker (`0.90 m`) + `1.10–1.50 m` kinetic margin. |
| **Secondary Department Aisles** | `2.80 m` | **`3.00–3.20 m`** | Two-way buffered cart passing (`1.80 m`) + `1.00–1.40 m` browsing/reach margin; never drop `< 2.80 m`. |
| **Quiet / Scare / Mess Bypasses** | `3.20 m` | **`3.20–4.00 m`** | `3.20 m` Goo/Garage bypass; `3.60 m` Midway quiet bypass; **`4.00 m`** Grin Theatre bright bypass (matches [revision/README.md](../../revision/README.md)). |
| **Door & Portal Clear Openings** | `1.80 m` pinch / `2.20 m` std | **`2.20–3.40 m`** | `P0` Main Entry **`3.40 m`** (west jamb shortened to `z = 1.20`); Direct Exit **`2.40 m`**; `P2` Garage **`2.50 m`**; `L1` baffled doors **`2.20 m`**; Pond sliding doors **`1.80 m`**; `REST`/`REST-2` pocket doors **`1.60–1.80 m`**. |
| **Spectator & Show Pockets** | `2.40 m` deep | **`2.40–3.20 m` deep** | Fully recessed **outside** through-lanes; includes front `0.90 × 1.30 m` wheelchair/stroller bays + `0.45 m` bench ledges (`SHOW` pocket = `3.20 m` deep × `14.0 m` wide). |
| **Playable Game Kiosks (`GX`, `G1`, `SHOW`)** | `1.80 m` recess | **`2.20 m` deep recess** | Dual-height controls at **`0.78 m`** (wheelchair/child) & **`1.10 m`** (standing), `0.90 m` knee clearance (`0.68 m` high), `0.90 × 1.30 m` companion spot, and **`1.50 m` mid-game walk-out aisle** behind player. |
| **Recessed Cart Parking Bays** | `≥ 6` carts/cluster (L0/L1) | **`1.10 × 1.70 m` / stall** | Recessed `1.80 m` deep outside circulation lanes with wheel-stop rail & floor icon. **58 total bays across 3 floors** (see §3.3). |
| **Checkout Lanes & Queues (`S1`)** | `1.60 m` lane | **`1.80 m` hosted / `1.60 m` self** | Metered **3 carts max per lane** at `1.80 m` path spacing (per [tills.md](../../tills.md)); queue spill pocket kept south of Ring Promenade; `2.40 m` Direct No-Purchase Exit stays 100% unobstructed. |
| **Lift Landing Vestibules (`L-W`, `L-E`)** | `3.60 × 3.60 m` | **`4.00 × 4.00 m` clear** | Fully recessed outside Ring Promenade; houses 2 waiting carts + `Ø2.40 m` turn. **Cab interior `2.20 × 2.60 m`** (fits 2 full carts + 2 companions or stretcher), door **`1.60 m` clear**, flush sill `≤ 12 mm`. |
| **ADA Helical Ramp (`RMP-1`)** | `2.40 m` clear | **`2.60 m` clear width** | Wraps Tidekeeper void (`R_inner = 13.20 m`, `R_center = 14.50 m`, `R_outer = 15.80 m`). `10` flights/floor × `0.60 m` rise (`6.0 m` floor-to-floor): centerline **`1:13.6`** (`7.35%`, `8.16 m` run), **inside handrail `1:12.38`** (`8.08% ≤ 1:12` ADA!), **outer run `8.89 m ≤ 9.0 m`**. `9` intermediate level rest landings (`1.80 m` centerline / `1.64 m` inner ≥ `1.525 m` ADA). Dual handrails (`0.75 / 0.90 m`) + `100 mm` edge curb. Total length: `97.8 m` (`386°`) per floor. |
| **Train Platforms (`RAIL`, `SKY`, `TREE`)** | `3.20 m` deep | **`3.60 m` deep × `26.0 m` long** | Recessed off main aisles; `600 mm` high-contrast tactile warning edge; flush level boarding (`≤ 15 mm` gap) + onboard cart bays. |
| **Sightlines & Floor Wayfinding** | `0.95 / 1.15 / 1.65 m` | Matte flush crossings (`≥ 1.20 m`) | Violet edge + warm brass directional beads lead home to **`Spring · Tills`**; overhead signage bottom edge `≥ 2.40 m` (`≥ 3.20 m` at portals); zero specular glare on crossings. |

### 3.3 Recessed Cart Parking Schedule (58 Spaces Total — Zero Aisle Intrusion)

| Bay ID | Floor | Coordinates `(x, z)` | Serves | Capacity (Carts) | Recess Footprint (m) |
| --- | --- | --- | --- | ---: | --- |
| `CP-ENT` | L0 | `(-6.5, 4.5)` & `(+6.5, 4.5)` | Main Entry / Arrival Map / `HELP` | `8` (4+4) | `4.6 × 1.8` each |
| `CP-WC0` | L0 | `(+23.5, 15.5)` | Pond Sanctuary (`WC-0`) | `6` | `6.8 × 1.8` |
| `CP-S6` | L0 | `(+18.5, 22.0)` | Tumble Yard / Stage 03 (`S6`) | `6` | `6.8 × 1.8` |
| `CP-GX` | L0 | `(-14.0, 56.5)` | Game Night & Relay Kiosks (`GX`, `G1`) | `6` | `6.8 × 1.8` |
| `CP-SHOW` | L1 | `(+19.5, 19.5)` | The Midway Show & Arcade (`SHOW`) | `8` | `9.0 × 1.8` |
| `CP-DIN` | L1 | `(+17.5, 48.0)` | Sky Canteen & Canopy Dining (`L4`, `DIN`) | `8` | `9.0 × 1.8` |
| `CP-L1` | L1 | `(-20.0, 49.5)` | Grin Theatre (`L1`) | `6` | `6.8 × 1.8` |
| `CP-WC1` | L1 | `(+21.5, 10.5)` | Loop Family WC (`WC-1`) & `REST` drop | `6` | `6.8 × 1.8` |
| `CP-WC2` | L2 | `(+21.5, 10.5)` | Attic Family WC (`WC-2`) & Cloud Room (`A3`) | `4` | `4.6 × 1.8` |
| **Total** | **L0–L2** | **9 Recessed Clusters** | **All Doors, Shows, Kiosks, Dining & WCs** | **`58 carts`** | **Zero lane width lost** |

---

## 4. Complete Guest Care, Inclusive Amenity & Life-Safety Placement Map (All 3 Floors)

### 4.1 Spatial Schematic — Station (L0), Loop (L1) & Attic (L2)

```text
STATION (L0 · y = 0.0 m · 72 × 68 m Public · West Crew Wall at x = -36)
  N (+z = 68)
  ┌────────────────────────────────────────────────────────────────────────────┐
  │ [ST-NW]  G1 Relay   GX Game Night  [CP-GX]  R1 Cycles   R2 Crawlers [ST-NE]│ z=62
  │  F1(svc) ── S5 Garage ── SD Fossil ─────── S8 Skyway ── R3 Skiffs ── F2(svc)│ z=52
  │ ═══════════════ 4.00 m NORTH CROSS-CONCOURSE (2 Benches + Maps) ═══════════│ z=48
  │  S3 Goo Falls │3.2m Bypass│ S2 Print   S4 Arches │ S7 Agate Lagoon         │ z=38
  │               │           ╭───────────────────────╮                        │
  │  [L-W 4×4m]───┼───────────┤  HELICAL ADA RAMP     ├───────[L-E 4×4m]       │ z=28
  │   (Map+Bin)   │           │  R_in=13.2 R_out=15.8 │       (Map+Bin)        │
  │               │           │   (S9) TIDEKEEPER     │   [CP-S6] S6 Tumble    │ z=22
  │  West Ring    │           │    Spring + Benches   │    East Ring           │
  │  (3.80 m)     │           ╰───────────────────────╯    (3.80 m)            │
  │               │  S1 STAR POST (6 Host / 4 Self)   │   [CP-WC0] ┌─────────┐ │ z=12
  │               │  [20 Dry + Chill + Frozen]        │ [CALM-0]   │ WC-0    │ │
  │  [ST-SW]      │   ↓ Direct Exit (-4.5,0)          │ HELP(+11,7)│ THE POND│ │ z=6
  │               │      [CP-ENT]  P0 (0,0)  [CP-ENT] │ AID(+21,5) │ (Baffled│ │
  └───────────────┴──────────────[ 3.40m ]────────────┴─[EMT Door]─┴─[ST-SE]─┘ z=0
                 South Arrival Promenade (9.0 m clear) ───► [01 RAIL (0,-11)]

LOOP (L1 · y = +6.0 m · 72 × 64 m)              ATTIC (L2 · y = +12.0 m · 72 × 52 m)
  ┌─────────────────────────────────────────┐     ┌─────────────────────────────────────────┐
  │ [ST-NW] L1 Grin Theatre │ [02 SKY(0,64)]│     │ [ST-NW]  [03 TREE (0,52)] [REST-2 Quiet]│
  │  (Double Baffled Doors) │  L4 / DIN     │     │   A2 Crystal     Overlook   A4 High     │
  │ ══ 4.0m SCARE BYPASS ═══╪═ [CP-DIN] ════│     │    Choir (Geode)            Orchard     │
  │  L5 Cast   L6 Vinyl     │  L3 Clocks    │     │         ╭──────────────╮                │
  │ [L-W] ───╭──────────────╮─── [L-E]      │     │  [L-W]──┤ HELICAL RAMP ├──[L-E]         │
  │  L2      │ HELICAL RAMP │  SHOW Midway  │     │   A1    │ (Spring Void)│   A3 Cloud     │
  │  Listen  │ (Spring Void)│  [3.2m Pocket]│     │  Opal   ╰──────────────╯    Room        │
  │          ╰──────────────╯  [CP-SHOW]    │     │         South Gallery (3.80 m)          │
  │ [ST-SW] REST Sensory    │ [CP-WC1] WC-1 │     │ [ST-SW]  [Map+Bench]   [CP-WC2] WC-2    │
  │         Retreat (Quiet) │  (Pond L1)    │     │  (Refuge)              (Pond L2) [ST-SE]│
  └─────────────────────────┴───────[ST-SE]─┘     └─────────────────────────────────────────┘
```

### 4.2 Complete Master Placement Schedule (Guest Care, Inclusive Amenities & Life Safety)

| Category & ID | Floor(s) | Coordinates `(x, z)` | Clear Footprint / Specs | Design & Accessibility Requirements |
| --- | --- | --- | --- | --- |
| **Wayfinding Maps** (`MAP-01`..`MAP-14`) | L0 (6), L1 (4), L2 (4) | L0: `(0, 4.5)`, `(-17, 28)`, `(+17, 28)`, `(-19, 48)`, `(+19, 48)`, `(0, -7)`; L1: `(-17, 28)`, `(+17, 28)`, `(-24, 44)`, `(0, 58)`; L2: `(-17, 28)`, `(+17, 28)`, `(0, 12)`, `(0, 46)` | `1.80 × 0.40 m` kiosk recessed off lane | Placed at Arrival, every Lift/Ramp/Train landing, and major forks. Mounted `0.85–1.75 m` (readable from `0.95 / 1.15 / 1.65 m`), tactile raised plan, Braille, high-contrast exits, WCs, quiet rooms, `HELP`, and **`Spring · Tills`** home compass. |
| **Pond Sanctuary (`WC-0`)** | L0 | `(+25..+35, +4..+16)` (entry at `(+25, 13)`) | `10.0 × 12.0 m` (`120 m²`) | **Relocated off south glass** into baffled, acoustic SE sanctuary (zero sightline from Night Circuit or Motor Pool `#36`). Contains: **2 Family/Accessible Suites** (`Ø1.80 m` turn, petal-boat ceiling light box, `0.95 m` porthole mirror, inlaid pearl trail, jade tile band, adult + child changing beds, fold-up side transfer rail, `0.90 × 1.30 m` companion zone, matte floor); **1 Nursing Room** (rocker, bottle warmer, sink, stroller park); **6-stall Gender-Inclusive Bank** (2 ADA + 2 ambulatory + 2 std, sinks at `0.65 / 0.85 m`); **Rear Custodial Access Door** at `x = +35`. |
| **Loop Family WC (`WC-1`)** | L1 | `(+23..+33, +4..+12)` (entry at `(+23, 9)`) | `10.0 × 8.0 m` (`80 m²`) | Stacked above `WC-0` plumbing riser! **Loop Pond motif** (petal boat passing brass reeds). 2 Family/Accessible Suites (`Ø1.80 m` turn, changing beds), 1 Nursing Nook, 2 ADA/ambulatory stalls, custodial closet. Eliminates cross-floor WC emergencies during `SHOW`/`DIN`. |
| **Attic Family WC (`WC-2`)** | L2 | `(+24..+33, +4..+11)` (entry at `(+24, 8)`) | `9.0 × 7.0 m` (`63 m²`) | Stacked on same SE riser! **Attic Pond motif** (petal boat docked in orchard roots). 2 Family/Accessible Suites (`Ø1.80 m` turn, changing bed), Nursing Nook, custodial closet. |
| **Ground-Floor Calm Alcove (`CALM-0`)** | L0 | `(+14..+18, +8..+12)` | `4.0 × 4.0 m` (`16 m²`) | Immediate sensory decompression `< 18 m` from Main Entry & `< 30 m` from any Station pad. Acoustic glass/felt vestibule (`STC 50+`), dimmable warm glow, 2 acoustic armchairs + `Ø1.80 m` wheelchair/stroller turn, zero show audio. |
| **Sensory Retreat (`REST`)** | L1 | `(-31..-17, +4..+12)` | `14.0 × 8.0 m` (`112 m²`) | Full quiet sanctuary in Loop SW—**`52 m` from `SHOW` and `46 m` from `L1 Grin Theatre`**. `STC 55+` envelope, `1.80 m` baffled pocket door, 4 recliners, 2 wheelchair/stroller bays, low circadian lighting, zero show audio, soft floor. |
| **Orchard Quiet Alcove (`REST-2`)** | L2 | `(+24..+31, +44..+49)` | `7.0 × 5.0 m` (`35 m²`) | Preserves [amenities.md](../../amenities.md)'s Attic quiet room: `1.80 m` pocket door, tactile leaf badge, fixed bench + `Ø1.80 m` turn, no through traffic, no show audio, linked to every lift map. |
| **Guest Help, Returns, Lost Guests & Mobility Hire (`HELP`)** | L0 | `(+6..+18, +2..+11)` | `12.0 × 9.0 m` (`108 m²`) | Immediately east of Main Entry (`11 m` walk). Dual-height service counter (`0.82 m` ADA / `1.05 m` std), sheltered **Lost Guest Reunion Seating Bench** with visual privacy screen, dedicated **Mobility Hire Bay** (4 powered scooters, 4 wheelchairs, 6 strollers with charging), Returns & Order Pickup lane. |
| **First Aid & Direct Ambulance Egress (`AID`)** | L0 | `(+18..+24, +2..+8)` | `6.0 × 6.0 m` (`36 m²`) | Enclosed clinical treatment room (`STC 50+`) with `1.80 m` double-leaf door directly onto **protected SE Exterior Ambulance & Service Apron** at `(+21, 0)` (screened by mountain rockwork/planting). EMT stretchers reach treatment bed in **`< 15 m`** without crossing Main Entry or Night Circuit crowds! |
| **Hydration / Water Fountains (`H2O`)** | L0 (3), L1 (3), L2 (2) | Adjacent to `WC-0`, `WC-1`, `WC-2`, `S6`, `GX`, `DIN`, `SHOW`, `A4` | Dual-height (`0.68 m` & `0.95 m`) + bottle filler | Recessed `0.60 m` into alcoves (zero cane-detection hazard); matte slip-resistant floor tray underneath. |
| **Rest Seating (`28` Nodes, every `≤ 25 m`)** | L0 (12), L1 (9), L2 (7) | Spring ledges `(±6.3, 26)`, Ring & Concourse benches at `≤ 22 m` spacing, recessed pockets at `S6`, `S7`, `GX`, `SHOW`, `DIN`, `A1`, `A3`, `A4` | `1.80 × 0.55 m` bench (`0.45 m` seat height) + `0.90 × 1.30 m` companion bay | **Max spacing between seats on any public path: `≤ 25 m`** (achieved: `≤ 22 m` everywhere!). Every seating node has back/armrests for older/low-mobility guests and an adjacent wheelchair/stroller companion pad. |
| **4 Enclosed Fire-Egress Stairs + Areas of Refuge** | L0–L2 | `ST-SW (-34, 4)` · `ST-SE (+34, 4)` · `ST-NW (-34, 62/58/48)` · `ST-NE (+34, 62/58/48)` | `2-hr` rated enclosure, `1.50 m` clear stair width, `2 × (0.85 × 1.35 m)` refuge pads on L1 & L2 | **Max egress travel distance from any point on L0/L1/L2: `≤ 42 m`** (well below IBC sprinklered `76 m` limit!). Direct exterior discharge at L0 (NW discharge uses a `3.0 m` protected barrier walk clear of Freight Apron). Every L1/L2 stair vestibule includes an illuminated, Braille **Two-Way Area of Refuge Comm Station** wired to `HELP`/Security. |
| **Waste Sorting & Fire Extinguishers (`BIN/FE`)** | L0 (10), L1 (8), L2 (6) | Recessed niches at all 4 stair vestibules, both lift lobbies, `S1`, `HELP`, `DIN`, `SHOW`, North Concourse, and department hubs | Recessed `0.90 m` deep niches; `≤ 22.0 m` max travel distance to any FE | Solves Study 03's `46 m` perimeter-only hazard. 3-stream themed waste sorting + Class ABC fire extinguisher + AED cabinets (`HELP`, `L-E L1`, `L-W L2`) recessed completely outside queue spill zones so they remain 100% reachable at peak crowd. |

---

## 5. Closed-Route & Outage Stress Test

Every failure mode is tested under **peak simultaneous load** (Midway show release + Night Circuit train arrival + busy family & cart traffic):

### (a) Scenario A — One Public Lift Out of Service (`L-W` Down)

- **Trigger:** West Lantern Lift (`L-W`, `(-22, 28)`) is taken out of service for maintenance during peak afternoon traffic while a family with a full cart and mobility aid is on Loop (`L5 Cast Parade`, `(-26, 40)`) needing to reach Attic (`A1`) or Station (`S1`).
- **Verified Fallbacks & Calculated Detour Penalties:**
  1. **Primary Mechanical Fallback — East Lantern Lift (`L-E`, `(+22, 28)`):** Cross North Overlook (`z = 48`, `4.00 m` clear) or South Gallery (`z = 12`, `3.80 m` clear) — **`+44.0 m` horizontal walk** (`+49 s` at `0.90 m/s`). Because `L-E` has a **`2.20 × 2.60 m` twin-cart cab** inside a `4.00 × 4.00 m` vestibule, it absorbs doubled peak demand at `~60–75 s` wait (vs `~25 s` normal) without spilling queues into the East Ring Promenade. **Total penalty: `~100–125 s` (`≤ 2.1 min`)**.
  2. **Zero-Wait Continuous Step-Free Fallback — Central Helical ADA Ramp (`RMP-1`):** Enter at `(-14.5, 26)` (`18 m` from `L5`), climb/descend `97.8 m` around Tidekeeper (`1:13.6` centerline, `≤ 1:12.38` inside rail, `1.80 m` rest landings every `0.60 m` rise) with **`0 s` queue wait**. **Total transfer time: `~105–125 s` (`≤ 2.1 min`)**.
  3. **Tertiary Scenic Fallback — Night Circuit Hover Train (`SKY (0, 64)` ↔ `TREE (0, 52)` ↔ `RAIL (0, -11)`):** Step-free level boarding with full cart; `~3.0 min` headway.
- **Verdict:** **PASS.** Zero guests stranded; no single point of vertical failure; worst-case penalty `< 2.2 min`.

### (b) Scenario B — West Promenade / North Gate Closed

- **Trigger:** West Promenade (`x = -19`, `z = 35..50`) is closed on Station (e.g., spill cleanup outside `S3 Goo Falls` or technical maintenance at `S5` / `P2`), OR the West-North Bypass on Loop (`z = 44`, `x = -24..-14`) is closed during a `L1 Grin Theatre` reset.
- **Verified Continuity & Anti-Reversing Geometry:**
  - **Barricade Turning Checks:** Both ends of the closed segment open onto `Ø2.40 m` clear turning zones (`(-19, 33)` on the West Ring and `(-19, 50)` on the `4.00 m` North Cross-Concourse), so **zero carts ever have to reverse** out of a blind alley.
  - **Station Reroute:** Guests heading from `S1` / `L-W` to `G1 Relay Works` / `GX Game Night` / `SD Fossil Dig` route via the **Central-North Cross Link** (`S9` Inner Ring → between `S2` & `S4` at `x = 0, z = 41` → `4.00 m` North Cross-Concourse `z = 48` → `G1/GX`), adding **`+24.0 m` (`+27 s`)** while preserving `≥ 3.60 m` clear two-way cart flow. Access to `ST-NW` remains open via the North Cross-Concourse (`z = 48..62`).
  - **Loop Reroute:** Closing the west bypass reroutes `L5` ↔ `L6`/`DIN` via the **Inner Spring South/East Ring** (`+38.0 m`, `+42 s`) without ever pushing families through `L1 Grin Theatre`'s interior!
- **Verdict:** **PASS.** Zero dead ends, zero cart reversing, zero forced entry into scare zones, and unbroken access to all 4 fire stairs.

### (c) Scenario C — Reduced-Motion, Sound-Off & Grayscale Mode

- **Trigger:** All kinetic props (Tidekeeper boats, Goo drips, Clock Garden marbles, Midway band, Night Circuit chimes) are frozen, all audio cues are muted, and color saturation is stripped to grayscale (per [theme-park-visual-design.md](../../theme-park-visual-design.md) *Next review* and [connected-worlds.md](../../connected-worlds.md) *Walk it before dressing it*).
- **Verified Static Legibility Audit:**
  - **`Spring · Tills` Return Home:** Continuous matte **raised tactile brass bead + deep-violet floor band (`≥ 70% LRV` luminance contrast against neutral path stone)** traces every secondary aisle back to the central Spring Ring, paired with overhead static directional plaques (`Spring · Tills ↑`) visible at `0.95 / 1.15 / 1.65 m`.
  - **Exits & Fire Stairs:** High-contrast illuminated static green/cream running-man signage at every stair portal + photoluminescent floor-edge markers (`0.30 m` AFF) readable in smoke or dim zones.
  - **Restrooms (`WC-0/1/2`) & Quiet Rooms (`CALM-0`, `REST`, `REST-2`):** Distinct static architectural silhouettes (Pond lily-reed screen & petal-boat medallion; Orchard tactile leaf emblem) + high-contrast pictograms at `1.20 m` & `2.40 m`.
  - **Threshold & Hazard Legibility:** `S3 Goo Falls` dry grate retains a matte `≥ 1.20 m` flush central band with curb lips separating frozen ooze channels; `L1 Grin Theatre` pre-scare warning placard and bright `4.00 m` bypass stay 100% legible without sound or flashing lights; train platform edges use `600 mm` high-contrast tactile strips independent of arrival chimes.
- **Verdict:** **PASS.** Every critical safety, care, and return-to-checkout path remains 100% legible without motion, sound, or color.

---

## 6. Code-Review Flags (Required for Professional Architect / Engineer Sign-Off)

The following items are **engineered design targets** in this 2D concept and MUST be formally certified by a licensed Architect and Fire/Life-Safety Engineer before schematic freeze:

1. **Occupant Load & Aggregate Egress Width (IBC Chapter 10 / NFPA 101):** Verify mixed Mercantile (`5.6 m²` / `60 ft²` gross, IBC Table 1004.5) vs. Assembly (`SHOW`, `L1`, `DIN` at `0.65–1.4 m²` / `7–15 ft²` net) occupant loads across all 3 levels (`~1,850–2,400` calculated peak design load). Confirm 4 enclosed `1.50 m` (`60 in`) stairs (`~1,200` persons total upper-deck stair capacity at `5 mm`/person sprinklered) plus ground-level direct exits satisfy both total load and **single-largest-exit-blocked (50% rule)** requirements.
2. **Atrium Smoke Control & Open Helical Ramp (IBC §404):** The 3-story open Tidekeeper Spring void (`Ø26.4 m`) with the open helical ramp (`RMP-1`) requires an engineered mechanical smoke-exhaust system, automatic sprinkler spacing (NFPA 13), and glass/draft-stop separation verification for upper-deck rooms opening onto the atrium.
3. **Egress Travel Distance & Common Path (IBC §1006 / §1017):** Verify measured worst-case paths inside dense department fixtures (`S5`, `G1`, `L1`, `A2`) stay `≤ 23 m` (`75 ft`) common path and `≤ 76 m` (`250 ft`) total sprinklered travel distance (currently `≤ 42 m` on open plan). Confirm `ST-NW` ground discharge maintains a code-compliant exterior fire-rated separation from the West Freight Apron.
4. **Two-Way Areas of Refuge & Accessible Means of Egress (IBC §1009):** Confirm `2-hr` stair enclosure ratings, standby power, illuminated signage, and UL-listed two-way voice+visual communication systems at all 8 upper-deck stair refuge landings (`ST-SW/SE/NW/NE` on L1 & L2), plus elevator emergency standby power for `L-W` / `L-E`.
5. **Curved ADA Ramp Slope, Cross-Slope & Handrails (ADA 2010 §405 / ANSI A117.1):** Certify that the curved helical ramp maintains **`≤ 1:12` (`8.33%`) along the inside handrail** (designed at `1:12.38`), `≤ 1:48` (`2.08%`) cross-slope, `≥ 1.525 m` (`60 in`) minimum clear level landing depth at the inner arc (designed at `1.64 m`), continuous graspable handrails with `305 mm` extensions, and edge protection curbs.
6. **Plumbing Fixture Counts & Adult Changing Facilities (IPC Table 403.1 / IBC Ch. 29):** Confirm combined fixture counts across `WC-0`, `WC-1`, and `WC-2` meet total male/female/all-gender ratios for peak Mercantile + Assembly + Dining occupant load, plus `227 kg` (`500 lb`) structural wall backing for power-adjustable adult changing beds and `AID` exterior ambulance turning radius (`≥ 12.8 m` outer radius).

---

## 7. Hardest Unresolved Boundary Conflict — Escalation to Director

### Conflict: Floor-to-Floor Height (`6.0 m` vs. Study 03's `8.0 m`) & Central Helical Ramp Footprint (`R_outer = 15.8 m`)

- **Boundary Affected:** **Agent 5 (Circulation/ADA Access)** ↔ **Agent 1 (Building Footprint & Vertical Layout)** ↔ **Agent 4 (Themed Walks, Central Tidekeeper Reveal & Double-Height Landmarks)**.
- **The Physics:** To make the brief's central spiral ramp around the Tidekeeper **real and ADA-compliant** (keeping the *inside handrail* `≤ 1:12` on a `2.60 m` clear cart-passing ramp with `1.80 m` level landings every `≤ 9.0 m` run):
  - At **`6.0 m` floor-to-floor (`0.0 / +6.0 / +12.0 m`)**: Requires **`97.8 m`** centerline (`10` flights × `0.60 m` rise) = **`386°`** around a `Ø26.4 m` (`R_inner = 13.2 m`, `R_outer = 15.8 m`) atrium void — **one clean scenic turn per floor** with `5.45 m` clear headroom at the `26°` overlap.
  - At **Study 03's `8.0 m` floor-to-floor (`0.0 / +8.0 / +16.0 m`)**: Requires **`130.4 m`** centerline (`13.3` flights) = **`515°` (`1.43` revolutions per floor!)** — creating heavy stacked structural soffits that block Tidekeeper sightlines and add `+65 m` of ramp walking across two floors.

| Director Option | Pros | Trade-Off / Cost |
| --- | --- | --- |
| **Option 1 (Agent 5 Recommended):** **`6.0 m` floor-to-floor (`0 / +6 / +12 m`)** with selective `12.0 m` double-height voids over Spring & East Canyon | True 1-turn helical ADA ramp around Tidekeeper (`386°`); cuts structural steel & lift shaft height 25%; matches Explore's intimate scale (`5.4 m` in [amenities.tsv](../../amenities.tsv)); preserves `18 m` full atrium height to skylight. | Standard department clear ceilings drop from `~6.8 m` to `~4.8–5.2 m` (still well above `3.2 m` portals and `4.0 m` tall rigs). |
| **Option 2:** Keep **`8.0 m` floor-to-floor**, replace central spiral with a **folded perimeter switchback ramp** | Preserves `8.0 m` structural height everywhere. | Consumes **`~380 m²` per floor** along perimeter wall, loses the brief's signature Tidekeeper spiral view, and adds `+33 m`/floor of utilitarian ramp travel. |
| **Option 3:** Keep **`8.0 m` floor-to-floor**, limit central ramp to **Station → Loop only** (Attic lift/train only) | Reduces upper-void occlusion above Loop. | Violates full-building step-free non-mechanical redundancy; Attic loses continuous ramp access during lift maintenance. |

**Escalation Request:** Director to lock the master floor-to-floor datum (`6.0 m` vs `8.0 m`) and atrium void radius between Agents 1, 4, and 5 before drawing the unified Round 1 SVG/PDF sheet set.
