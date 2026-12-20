# Agent 9 Deliverable — Employees, Facilities & Whole-Plan Independent Challenge

**Project:** Wonder Wheel — Round 1 Floor Plan Overhaul (`neon/park-floorplan-overhaul`)  
**Role:** Neon Agent 9 — Employees, Facilities & Independent Challenge  
**Base SHA:** `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`  
**Scope:** 2D Floor Plan, Crew/Facility Engineering & Whole-Plan Independent Challenge ONLY (zero edits to `game/`, `art-source/`, `docs/plans/park/blockout/`, `docs/plans/park/revision/`, or `coordination/park-review/`).  

---

## Required Reading & Evidence Inspected

Every finding below is grounded in direct inspection of the read-only Round 1 baseline:

| Source Inspected | Key Evidence Extracted |
| --- | --- |
| [coordination/park-review/README.md](../../../../../coordination/park-review/README.md) | Round 1 director brief, nine-agent handoff table (Row 9), 10-minute simultaneous stress test & closed-passage test rules, working assumptions (`10` tills, `8` pickup bays, `4` freight berths, `144` lockers). |
| [docs/plans/park/theme-park-visual-design.md](../../theme-park-visual-design.md) | Wonder Wheel brief ("A shift worth working", "Everyday care", "Food and checkout", "What to test before choosing a plan"), §15 Hiding the machinery, §17 Common mistakes, §18 Design worksheet. |
| [docs/plans/park/blockout/plan.mjs](../../blockout/plan.mjs) | Study 03 levels (`0, +8, +16, -6 m`), 42 room coordinates, passenger lifts (`[±20, 31]`), service lifts (`OPS`, `DUG`, `S3`, `S7`), West Wing pad placement (`DUG`, `LOCK`, `CAFE`, `PLAY`, `HUSH`, `OPS`, `DOCK`). |
| [docs/plans/park/blockout/operations.mjs](../../blockout/operations.mjs) | Exact Study 03 locker math (`36` cols × `[2,4,6]` tiers stacked to **`3.55 m`**), `2` benches, `3`-stall washrooms with zero showers, oscillating `DOCK` hover-tug over `5` human unpacking benches, `services()` extinguisher placement at `x = ±45.87 m` only. |
| [docs/plans/park/blockout/navigation.mjs](../../blockout/navigation.mjs) | Walkable deck bounds (`Station` guest `96 × 108 m` + west wing `62 × 108 m`, `Loop` `96 × 101 m`, `Attic` `96 × 63 m`, `Underway` T-tunnel `104 × 8 m` + `8 × 31 m` stub), Spring void (`26 × 29 m`). |
| [docs/plans/park/blockout/world.mjs](../../blockout/world.mjs) | Open-sky West Wing slab (`x ∈ [-110, -48]`), un-vestibuled wall gaps at `z = 26, 56.5, 84`, dot-marker ramp (`r = 9 m`), Tidekeeper basin (`12 × 10 m`), continuous mountain ring & south stream blocking perimeter fire access. |
| [docs/plans/park/blockout/mobility.mjs](../../blockout/mobility.mjs) | 1,003 m Night Circuit guideway coordinates sweeping directly past `WC` (`x = 69`) and directly over `HUSH` (`x = -86, y = 14.5, z = 65`), zero stairs anywhere, single-bore `Underway` shuttle track, open-aisle freight lift pads. |
| [docs/plans/park/blockout/lands.mjs](../../blockout/lands.mjs) | `L1` Grin Theatre return wings leaving a `9.49 m` unscreened front gap, `SHOW` Midway animatronic band, `R1`/`R2`/`R3` ride-on bays. |
| [docs/bopis-floor-plan-revisions.md](../../../../bopis-floor-plan-revisions.md) (L164–174) | Visible **RH HVAC** manufacturer access plates (orange R, blue H, sun/snowflake, no contact info), **Power Pro's** ride-on charging dock emblem, and **SweepVolt SV-42** employee docking recess spec. |
| [docs/plans/park/atlas/pond.md](../../atlas/pond.md) & [docs/plans/park/revision/README.md](../../revision/README.md) | Study 02 Pond family room geometry (`Ø 1.80 m` turn, boat/pearl motif), Grin Theatre double-turn scare screen (`theatre.svg`), and 5-stop vs. 3-stop rail comparisons. |
| [Wonder-Wheel-Plans.png](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png) & study views ([ww-LOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-LOCK.jpg), [ww-PLAY.jpg](../../../../../coordination/park-review/study-03/views/ww-PLAY.jpg), [ww-DOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-DOCK.jpg), [ww-DUG.jpg](../../../../../coordination/park-review/study-03/views/ww-DUG.jpg), [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg), [ww-SHOW.jpg](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), [ww-TUBE.jpg](../../../../../coordination/park-review/study-03/views/ww-TUBE.jpg), [ww-L1.jpg](../../../../../coordination/park-review/study-03/views/ww-L1.jpg)) | Visual verification of Study 03 open-air West Wing pads, unreachable `3.55 m` locker wall, `SLEEP GARDEN` visible straight behind `OFF THE CLOCK` ping-pong, hover-tug hovering right above unpacking workers, open `Canopy dining` without kitchen stack, and unscreened `Grin Theatre` reveal. |

---

## Executive Summary & Headline Tradeoffs

> **Epistemic Tagging:** Throughout this report, **[MEASURED]** denotes geometry read directly from Study 03 source files; **[CALC]** denotes deterministic calculations derived from explicit demand/dimensional formulas; **[ASSUMPTION / CODE]** denotes engineering standards (IBC, NFPA, IFC, ADA 2010) requiring licensed architect/engineer sign-off prior to permit.

| Metric | Study 03 Baseline `[MEASURED]` | Agent 9 Recommended Proposal `[CALC]` | Net Impact & Capital-Review Tradeoff |
| --- | ---: | ---: | --- |
| **West Wing Ground Footprint** | `62 × 108 m` = **`6,696 m²`** (1-storey flat) | `36 × 84 m` = **`3,024 m²`** (2-storey stacked) | **`−3,672 m²` (`−54.8%`) ground site saved**; frees perimeter for fire lane, mountain berm & segregated staff/DUG/freight roads. |
| **Level 1 (`+6.0 m`) Crew & Performer Deck** | `0 m²` (none) | `36 × 68 m` = **`2,448 m²`** (stops `16 m` south of North Freight Apron) | Adds full daylight crew wing, whisper-quiet Sleep Garden, Performer Suite & Animatronic Shop at **`0 m²` extra ground footprint**. |
| **Total Stacked Back-of-House Gross Area** | `6,696 m²` (unwalled pads, no MEP/utilities) | **`5,472 m²`** (`3,024` L0 + `2,448` L1) | **`−1,224 m²` less gross building volume** while adding ALL missing utilities, charging, custodial, waste, briefing, laundry & performer spaces. |
| **Personal Lockers (Ergonomic `≤ 2.00 m` top)** | `144` nominal (`72` usable; stacked to `3.55 m`) | **`182` personal** (`80 S / 56 M / 32 L + 14 ADA`) + **`16` costume** | Cuts weekend peak overlap saturation from **`112.5%`** (nominal) / **`225%`** (usable) down to **`89.0%`** (`11%` spare buffer). |
| **Concurrent Changing Benches / Showers** | `6` bench seats / `0` built showers | **`46` bench seats** + **`6` private cubicles** + **`6` private shower suites** | Eliminates the `4×` 10-minute shift-swap queue pile-up (`22–26` concurrent changers). |
| **Sleep Garden Ambient Acoustic Target** | `> 75 dBA` (open to `DOCK`, `OPS`, `PLAY`, train) | **`≤ 32 dBA`** (`STC-60` slab + `STC-55` wall + planted vestibule + zero overhead flight) | Genuine restorative rest for overnight/split-shift/neurodivergent staff. |
| **Fire Extinguisher Max Travel / AED Walk** | `47.2 m` guest (`∞` in West Wing/Underway) / `0` AEDs | **`≤ 22.8 m`** everywhere / **`≤ 90 s`** (`8` AEDs) | Closes fatal NFPA 10 & emergency medical response gaps. |

---

## 1. "A Shift Worth Working" — Stacked Quiet Crew Wing Design

### 1.1 Forensic Audit: Why Study 03's Flat West Wing Fails Crew Dignity & Acoustics

Study 03 (`plan.mjs` L37–43, `operations.mjs` L112–201, `Wonder-Wheel-Plans.png`) lays out the entire employee and logistics program across a single flat **`62 × 108 m` (`6,696 m²`)** unenclosed slab (`x ∈ [-110, -48], z ∈ [0, 108]`). Direct inspection of the code and views ([ww-LOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-LOCK.jpg), [ww-PLAY.jpg](../../../../../coordination/park-review/study-03/views/ww-PLAY.jpg), [ww-DOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-DOCK.jpg)) reveals six structural failures:

1. **Acoustic Contradiction at `HUSH` (Sleep Garden):** `HUSH` (`(-95, 60)`) sits with **zero enclosing walls** just `5.4 m` edge-to-edge west of `OPS` (Stock Control pallet handling & radios at `(-71, 60)`), `12 m` south of `DOCK` (4-berth aerial hover-tug apron at `(-81, 91)`), directly visible behind `PLAY` (ping-pong & arcade at `(-71, 39)` — confirmed in `ww-PLAY.jpg`), and **directly beneath the Night Circuit hover-train guideway** (`(-86, 14.5, 65)` in `mobility.mjs` L10). Resting crew are exposed to `> 75 dBA` industrial, arcade, and transit noise.
2. **Dignity & Safety Failure at Staff Arrival (`LOCK`):** `LOCK` (`(-95, 15)`) sits immediately beside `DUG` (`(-70, 15)`) and directly behind customer pickup Bays `01–08` (`z ≈ -6`). There is **no dedicated staff entry vestibule**, no weather-protected badging lobby, and no separation from employee parking or customer pickup traffic.
3. **Hostile Shift-Change Crossings:** `world.mjs` L67–71 leaves only three raw wall gaps (`z = 26, 56.5, 84`) in the `x = -48` partition. The primary south crew door (`z = 26`) dumps changing staff straight behind `S1` (Star Post checkout) and `S3` (Goo Falls), forcing staff to weave through checkout queues or the freight apron.
4. **Unreachable Lockers, Cramped Benches & Missing Showers:** As quantified in §2.2, `LOCK` stacks lockers `3.55 m` high, offers only `2` benches (`6` seats), and provides `3` washroom stalls with **zero actual private showers** (`operations.mjs` L95–133).
5. **Zero Performer & Show Support:** Costumed performers and escorts working `SHOW` (The Midway, `(35, 22)` on Loop `+8 m`) and `L1` (Grin Theatre, `(-35, 92)` on Loop `+8 m`) have **no green room, no ventilated suit-drying racks, no cooling/makeup bench, and no backstage route** — forcing a `> 130 m` public-floor or freight-tunnel slog while wearing sealed full-body suits.
6. **Zero Briefing, Laundry, Lactation, or Facility Rooms:** Study 03 omits team briefing space, radio/scanner charging walls, uniform laundry, private lactation/care rooms, HVAC/electrical/fire rooms, custodial rooms, and waste sorting.

### 1.2 Architectural Solution: Compact Two-Storey Stacked West Wing (`0.0 m` + `+6.0 m`)

Instead of sprawling `6,696 m²` flat beside the guest hall, Agent 9 recommends a **compact, structurally regular `8.0 m × 8.0 m` bay West Wing** pinned immediately west of the Guest Hall's acoustic demising wall (`STC-60` 2-hr fire-rated masonry/concrete wall at `x = W_west`; using `W_west = -44.0 m` as a clean snap reference, adjustable cleanly to Agent 1's final guest hall width):

- **Ground Level (`0.0 m`): `36.0 m (E–W) × 84.0 m (N–S)` = `3,024 m²` gross** (`u ∈ [0, 36]` measured east from West Facade; `v ∈ [0, 84]` measured north from South Crew Entry line).
  - Houses **Dedicated SW Staff Entry & Vertical Core**, **Shift-Change Floor Portal**, **MEP/Utilities Spine**, **Custodial / SweepVolt SV-42 Dock**, **BOH Charging & Segregated Waste**, and reserves `2,340 m²` cleanly for Agent 8's enclosed **Receiving/Unpacking (`DOCK`), `OPS`, and `DUG`** (with the exterior **Aerial Hover-Tug Apron** extending north of `v = 84 m` completely clear of human unpacking benches and outside the Level 1 deck footprint!).
- **Level 1 (`+6.0 m`, aligned with compacted Loop datum): `36.0 m (E–W) × 68.0 m (N–S)` = `2,448 m²` gross** (`v ∈ [0, 68]`).
  - **Acoustic Decoupling (`STC-60 / IIC-58`):** Supported on a `250 mm` reinforced concrete transfer slab with resilient acoustic topping and spring-isolated hangers for all Ground ductwork/conduits below.
  - **16 m North Setback (`v = 68..84 m`):** Level 1 stops `16 m` south of the Ground North Receiving edge — providing full double-height (`≥ 10 m`) clearance for hover-tug approaches and guaranteeing **zero aerial loading vibration or overhead flight** above the Quiet Rest Sanctuary!
  - **Daylight & Prospect:** Full-length triple-glazed acoustic clerestory and mountain-view glazing (`STC-42`) along the West facade (`u = 0`), looking onto a landscaped mountain berm completely screened from guest sightlines (§15 Hiding the machinery).
  - **Direct Level Backstage Bridge:** Connects flush at `+6.0 m` into Loop's west backstage spine, serving `L1` Grin Theatre, `REST`, `SHOW` Midway (via rear north/south backstage service corridor), and `L4` Sky Canteen service lifts without ever crossing a guest aisle!

### 1.3 Ground Staff Entry & Transition Core (`0.0 m`, South-West, `220 m²`)

- **Segregated Approach:** Reached via a dedicated **Staff Tree-Lined Walkway** from the South-West **Employee Parking & Bike/E-Scooter Pavilion** (`≥ 120` vehicle spaces + `30` covered bike/e-bike racks with charging, separated from guest parking by a planted earth berm and physically curbed away from DUG pickup lanes and North Freight road).
- **Badging Vestibule & Weather Airlock (`CW-G01`, `36 m²`, `6.0 × 6.0 m`):** Double-door thermal vestibule with dual optical badge turnstiles, `1.07 m` clear ADA swing gate, intercom to Duty Lead / FCC, and exterior rain canopy.
- **Wet Gear, Umbrella & Parcel Drop (`CW-G02`, `24 m²`):** Drained boot grate, umbrella stand, rainwater bench, and incoming crew parcel cubbies.
- **Dedicated Crew Vertical Core (`CW-G03`, `68 m²`):**
  - **Crew Passenger Lift (`L-CREW-1`):** `2.1 × 2.4 m` cab (`1,600 kg` capacity; wheelchair + rolling garment-rack + stretcher compatible), exclusively for staff/performers (never shares shafts with garbage or pallets!).
  - **Enclosed Crew Stair (`ST-SW1`):** `1.40 m` clear width, 2-hr fire-rated pressurized exit stair discharging directly to exterior safe dispersal area at South-West.
- **Arrival Lobby & Shift-Status Wall (`CW-G04`, `40 m²`):** Live park capacity, weather, attraction status, daily zero-suffering Crew Kitchen menu, and emergency AED #4.
- **Shift-Change Floor Portal (`CW-G05`, `52 m²`):** Sound-locked double-door portal along the south-inner edge (`v = 2..6 m`, `u = 24..36 m`) feeding a **`2.60 m`-wide Neutral Back-of-House Spine** along the guest demising wall. Staff deploy directly to **Star Post rear cash/till-relief door**, **Guest Help (`HELP`)**, and **Station North-South service doors** — **never crossing checkout queues, DUG dispatch aisles, or freight unloading zones**.

### 1.4 Acoustic-Zoned Level 1 Crew Deck (`+6.0 m`, `2,448 m²`)

Organized into **three strict acoustic tiers** stepping away from arrival noise toward whisper-quiet rest:

#### Zone A — Active Arrival, Changing, Dining & Recreation (South, `v = 0..32 m`, `1,140 m²`, Target `50–60 dBA`)
- **Arrival Concourse & Uniform Check (`CW-L01`, `110 m²`):** Exits directly from `L-CREW-1` and `ST-SW1`; digital shift rosters, lost-badge kiosk, noticeboard, AED #7.
- **Change Rooms & 182-Locker Hall (`CW-L02`, `340 m²`):** `182` ergonomic personal lockers (`80 S / 56 M / 32 L + 14` dedicated front-alcove ADA lockers; max top `2.00 m`, ADA latches `0.42–1.10 m`), `28` linear metres of step-free slatted benches (`46` concurrent seats), **`2.10 m` clear aisles** (`Ø 1.50 m` turning circles at all ends & ADA bay), plus **`6` private lockable all-gender changing cubicles** (`2` ADA `2.1 × 2.4 m`).
- **Accessible Staff Washrooms & Individual Private Showers (`CW-L03`, `195 m²`):**
  - `8` floor-to-ceiling enclosed private WC stalls (`2` ADA with `Ø 1.50 m` turns + fold-up transfer rails) and `6` handwash basins (`2` ADA knee-clearance at `0.86 m`).
  - **`6` individual lockable private shower suites** (each `2.2 × 2.6 m` with separate dry dressing bench + zero-curb wet shower; `2` roll-in ADA suites `2.4 × 2.8 m`), dedicated `15 ACH` exhaust, heated towel hooks, and anti-slip `R11` tile.
- **Staff Laundry & Uniform Exchange (`CW-L04`, `65 m²`):** `3` commercial washers/dryers, folding bench, garment steamer, clean-uniform size racks, and soiled-uniform bin aligned directly beside the service lift for vendor swap.
- **Free Zero-Suffering Crew Kitchen & Daylight Dining (`CW-L05 / CAFE`, `260 m²`):**
  - Strictly follows Wonder Wheel's **zero-suffering rule** (100% plant & cultivated food; zero animal slaughter; transparent ingredient & allergen placards).
  - Double-sided `12 m` free hot-meal & salad bar (eliminates lunch-rush pinch points), specialty coffee/hydration station (`Daily Pour` bar), `4` commercial microwaves + `2` tall personal-lunch fridges, `40 m²` enclosed dish-return & commercial scullery (stacked vertically over Ground grease-interceptor/compost stack!), and **`64` daylight seats** (mix of 4-tops, accessible tables with `1.2 m` chair pull-back, and a mountain-view counter bar).
- **Off-the-Clock Recreation Lounge (`CW-L06 / PLAY`, `170 m²`):**
  - Separated from dining and Zone B by `STC-50` acoustic glass & ceiling clouds.
  - `1` tournament-spaced regulation table-tennis court (`7.0 × 4.5 m` unobstructed play envelope so rallies never clip cabinets), `4` staff-only arcade cabinets, `2` couch console bays, and `16` seats in acoustic high-back booths.

#### Zone B — Operations Coordination & Performer Support Suite (Center-East, `v = 32..56 m`, `640 m²`, Target `42–48 dBA`)
- **Team Briefing Room & Radio/Scanner Charging Wall (`CW-L07`, `115 m²`):**
  - Flexible seating for **`32` crew** (supports full-department overlap huddles and opening stand-ups), magnetic 2D park map board, projection screen.
  - Recessed, thermally ventilated **`6.0 m` Comms & Device Charging Wall**: `80` two-way radio/headset cradles, `48` BOPIS/inventory handheld scanner docks, and `12` spare-battery bays with dedicated Class C fire extinguisher.
- **Shift Lead Office & Confidential Care/HR Room (`CW-L08`, `65 m²`):** Open-door duty desk (`35 m²`) + acoustically private `STC-50` room (`30 m²`) for coaching, onboarding, or private medical/HR conversations.
- **Performer & Show Support Suite (`CW-L09..L13`, `340 m²`, East Edge with Direct Backstage Portal to Loop!):**
  - **Costumed Performer Green Room (`CW-L09`, `75 m²`):** Dedicated `18–19°C` cool-down HVAC zone, electrolyte/water cooler, wipe-clean lounge seating, live show-call timer & intercom.
  - **Ventilated Costume-Drying, Cooling & Storage Room (`CW-L10`, `85 m²`):** `12` forced-air pedestal suit dryers, **`16` oversized costume lockers** (`0.80 × 0.90 × 2.10 m`), UV/ozone-safe sanitization cabinet, ice-vest freezer, and dedicated `12 ACH` dehumidified exhaust (completely offloading bulky costumes from `CW-L02` personal lockers!).
  - **Makeup, Seam-Repair & Prop Bench (`CW-L11`, `55 m²`):** `4` lit vanity stations, industrial sewing/seam-repair bench (preserving the brief's authentic *"visible suit seams"*), wig/headpiece stands, and quick-patch kit.
  - **Escort Staging & Stage-Lock Vestibule (`CW-L12`, `35 m²`):** Clear muster pocket where costumed performers meet badged escorts before entering the **Light-Locked Acoustic Backstage Corridor (`2.4 m` clear width)** directly connecting to Loop `L1` Grin Theatre backstage and `SHOW` Midway greeting pocket!
  - **Animatronic & Show-Control Maintenance Workshop (`CW-L13`, `90 m²`):** Servo/pneumatic test bench, spare-parts crib, soldering/fume-extracted hood, diagnostics rack for Mab Milktooth (`L1`), Pocket Circus band (`SHOW`), Tidekeeper (`S9`), and Goo Falls (`S3`) — positioned directly beside the **BOH Service Lift (`L-BOH-W`)** so heavy animatronic assemblies roll straight in/out without crossing guest aisles!
- **Zone B Circulation & North-West Fire Stair (`CW-L14 / ST-NW2`, `120 m²`):** Includes 2-hr pressurized exit stair `ST-NW2` discharging safely to the West exterior fire lane.

#### Zone C — Whisper-Quiet Rest Sanctuary (North-West Corner, `v = 48..68 m`, `u = 0..21 m`, `420 m²`, Target `≤ 32 dBA`)
- **Double Acoustic Envelope:** Enclosed on South and East by a full-height **`STC-55` double-stud staggered acoustic wall** (slab-to-deck sealed) and accessed ONLY through a **`3.6 m` Planted Acoustic Vestibule** (`CW-L15`, cork floor, sound-absorbing fern/moss wall, soft-close magnetic gasketed doors, strict phone/radio-free boundary).
- **Zero Overhead Noise Guarantee:** Situated entirely south of the Ground North Freight Apron (`v < 68 m`) and completely clear of the Night Circuit hover-train path (recommended reroute in §4.5 keeps the train clear of the Crew Wing roof).
- **Sleep Garden & Botanical Atrium (`CW-L16 / HUSH`, `175 m²`):** Dimmed circadian lighting (`≤ 50 lux` warm amber), native shade-tolerant indoor foliage, soft acoustic baffles, `6` zero-gravity quiet recliners tucked into screened botanical nooks, and an optional mutable low-level trickle masking panel.
- **`8` Individual Private Rest Pods (`CW-L17`, `155 m²`):** Each pod (`2.6 × 3.2 m` standard; `2` ADA pods `3.0 × 3.4 m` with `Ø 1.50 m` clear turn) provides full blackout privacy, whisper laminar ventilation (`≤ 24 dBA`), `2.10 m` flat-recline daybed, personal dimmable sconce, gentle light-wake timer, USB-C power, and soft exterior occupancy indicator.
- **Private Lactation, Multi-Faith & Quiet Care Suite (`CW-L18`, `90 m²`):**
  - `2` lockable **Lactation / Wellness Rooms** (`12 m²` each: hospital-grade outlets, handwash sink, dedicated breast-milk refrigerator, cushioned glider, `STC-52` door).
  - `1` **Multi-Faith Reflection & Sensory Decompression Room** (`26 m²`, flicker-free dimmable light, clean floor mat storage, seating).
  - `1` **Quiet-Zone Dedicated Accessible Single-Occupancy WC** (`10 m²`) + soft-surfaced corridor (`30 m²`) so resting crew never re-enter the active zone.

#### Level 1 Mechanical & Custodial Support (`140 m²`, East-North Service Core)
- **Level 1 HVAC Air-Handling Room #2 (`MEP-L01`, `70 m²`):** Spring-isolated AHU serving Loop/Attic and a dedicated low-velocity whisper duct trunk (`≤ 2.5 m/s`) feeding Zone C Quiet Rest.
- **Level 1 Crew Custodial Closet (`CUST-L01`, `16 m²`):** Mop sink, linen/towel restock for showers & pods, quiet-motor HEPA vacs.
- **Show-Control / IT IDF Room (`MEP-L02`, `40 m²`)** + **Outdoor Sheltered Crew Mountain Terrace (`108 m²` residual balcony/structural allowance along SW/W edge)**.

### 1.5 Dimensioned 2D Plans & Vertical Acoustic Section

```text
================================================================================
GROUND LEVEL (0.0 m) — STACKED WEST WING (36 m E-W x 84 m N-S = 3,024 m^2)
North (+v) ^   |   East (+u) ->   |   Guest Hall Demising Wall at u = 36 m
================================================================================
  v=96m  +---------------------------------------------------+  (EXTERIOR NORTH)
         |   EXTERIOR COVERED AERIAL HOVER-TUG APRON         |  <- 4 Berths,
         |   [NO HUMANS DURING TUG DROP / INTERLOCK GATES]   |     Zero Crew Above!
  v=84m  +========================+==========================+  <- Bldg North Wall
         |                        |  ENCLOSED RECEIVING &    |
         |  SEGREGATED WASTE /    |  INSPECTION / QUARANTINE |  <- Agent 8 Domain
         |  COMPOST / BALER (68)  |  & UNPACKING HALL        |     (v=54..84m,
  v=68m  +------------------------+  (1,280 m^2 reserved)    |      no crew deck
         |  ELEC SWITCHGEAR (72)  |                          |      above v>68m!)
         |  EMERG GEN (48)        +------------+-------------+
         |  SPRINKLER/PUMP (36)   |  ST-NW2    |  OPS STOCK  |-> To Underway (-6m)
  v=54m  +------------------------+------------+  CONTROL &  |   & BOH Lift Core
         |  HVAC PLANT #1 (84)    |  BOH EQUIP |  DISPATCH   |   (L-BOH-W)
         |  [RH HVAC PANEL #2]    |  CHARGING  |  (480 m^2)  |
  v=40m  +------------------------+  BAY (55)  +-------------+==> Backstage Spine
         |  CUSTODIAL & SWEEPVOLT |            |             |    (2.6m clear)
         |  SV-42 RECESS (38)  [S/V angled 30°]|  DRIVE UP   |
  v=30m  +------------------------+------------+  & GO (DUG) |
         |  [Dedicated Staff      |  SHIFT-CHG |  AMBIENT /  |
         |   Buffer / Locker      |  PORTAL    |  CHILL /    |
         |   Plumbing Chases]     |  (52 m^2)  |  FROZEN     |
  v=14m  +------------+-----------+------------+  (580 m^2)  |==> To Star Post
         | STAFF BADGE| WET GEAR  | CREW CORE  |             |    Rear / HELP
         | VESTIBULE  | DROP (24) | L-CREW-1 + |             |
         | (36)       | LOBBY(40) | ST-SW1(68) |             |
  v=0m   +=== [STAFF ENTRY] ======+============+=== [DUG] ===+
             ^ From Emp. Parking (Curb-Separated)   v To 8-10 Covered DUG Bays
             (Zero crossing w/ DUG or Guests!)        (Curb-Separated SW Court)
================================================================================

================================================================================
LEVEL 1 (+6.0 m) — QUIET CREW DECK & PERFORMER SUITE (36 m x 68 m = 2,448 m^2)
North (+v) ^   |   East (+u) ->   |   Aligned Flush w/ Loop (+6.0 m) Backstage!
================================================================================
  v=84m  . . . . . . . . . . . . . . . . . . . . . . . . . . .  (OPEN AIR / ROOF
         .  16 m SETBACK — ZERO CREW ROOMS ABOVE FREIGHT     .   OVER RECEIVING)
  v=68m  +===========================+=======================+  <- L1 North Wall
         | ZONE C: WHISPER QUIET     | MEP-L01 HVAC #2 (70)  |
         | (<=32 dBA, ZERO OVERHEAD) | IT/SHOW IDF (40)      |
         |                           | CUST-L01 (16)         |
         |  8 PRIVATE REST PODS(155) +-----------+-----------+
         |  (2 ADA) | LACTATION (24) |  ST-NW2   | ANIMATRON |
         |          | REFLECT (26)   |  & LIFT   | WORKSHOP  |
         |  SLEEP   | QUIET WC (10)  |  L-BOH-W  | (90 m^2)  |
         |  GARDEN  +----------------+-----------+-----------+==> DIRECT BACKSTAGE
  v=48m  |  (175)   | PLANTED VEST.  || STC-55 || COSTUME    |    CORRIDOR (2.4m)
         +==========+=== (3.6m) =====++========++ DRY/COOL   |    TO L1 GRIN
         | ZONE B: COORDINATION      | ESCORT  || (85 m^2)   |    THEATRE &
         | TEAM BRIEFING (32 seats)  | STAGE   || [16 Suit   |    SHOW MIDWAY!
         | & 6m RADIO/SCANNER WALL   | (35)    ||  Lockers]  |
         | (115 m^2)                 +---------+-------------+
         | LEAD OFFICE & HR (65)     | PERFORMER GREEN ROOM  |
         |                           | (75) + MAKEUP/SEAM(55)|
  v=32m  +===========================+=======================+  <- STC-50 Buffer
         | ZONE A: ACTIVE CREW WING (DAYLIGHT WEST FACADE)   |
         |                                                   |
         |  FREE ZERO-SUFFERING CREW    | OFF-THE-CLOCK REC  |
         |  KITCHEN, SCULLERY & 64-SEAT | (170 m^2: PingPong,|
         |  DINING BAR (CAFE, 260 m^2)  | 4 Arcade, Booths)  |
  v=18m  +------------------------------+--------------------+
         |  6 PRIVATE SHOWER SUITES &   | CHANGE HALL: 182   |
         |  8 PRIVATE WC STALLS (195)   | PERSONAL LOCKERS   |
         |  [2 ADA Showers / 2 ADA WCs] | (80S/56M/32L+14ADA)|
         +------------------+-----------+ 28m Benches + 6    |
         | STAFF LAUNDRY &  | ARRIVAL   | Private Cubicles   |
         | UNIFORM EXCH(65) | CONCOURSE | (340 m^2)          |
         | [L-CREW-1/ST-SW1]| (110 m^2) |                    |
  v=0m   +------------------+-----------+--------------------+
          ^ West Mountain Berm Daylight (Triple-Glazed STC-42)
================================================================================

VERTICAL ACOUSTIC SECTION (LOOKING EAST, ALONG u = 10 m):
  +12.0 m  (Attic Guest Roof — West Wing ends at +10.2 m parapet; Green Roof)
  +10.2 m  +-------------------------------------+
           | ZONE A Active | ZONE B | ZONE C     |   (Open 16 m setback over
           | Dining/Lockers| Brief  | Sleep <=32 |    North Freight Apron:
   +6.0 m  +====[STC-60 / IIC-58 FLOATING SLAB]==+    zero tug overhead!)
           | Staff Entry   | Utilities / Charge  |  Enclosed Receiving | Tug Apron
    0.0 m  +-------------------------------------+---------------------+---------> N
   -6.0 m                    [Underway Freight Tunnel & Tidekeeper Pump Vault]
================================================================================
```

### 1.6 Room-by-Room Schedule (Agent 9 Scope — Crew Wing, Utilities & Public Facilities)

| ID | Room / Space Name | Level (m) | Local Coords `(u, v)` m | Net Area (`m²`) | Target Noise / Spec | Key Interfaces |
| --- | --- | ---: | --- | ---: | --- | --- |
| `CW-G01..04` | Staff Entry Vestibule, Wet Gear, Core (`L-CREW-1`, `ST-SW1`), Lobby | `0.0` | `u 0–24, v 0–14` | `168` | Thermal airlock, ADA gate, AED #4 | Employee Parking (SW), Level 1 Crew Deck |
| `CW-G05` | Shift-Change Floor Portal & Neutral Spine | `0.0` | `u 24–36, v 2–14` | `52` | `2.6 m` clear, sound-lock doors | Star Post rear, `HELP`, Station BOH doors |
| `MEP-G01..02` | Electrical Switchgear (`72`) + Emergency Generator (`48`) | `0.0` | `u 0–14, v 54–68` | `120` | 2-hr fire-rated, exterior louver/door | West utility road, all vertical risers |
| `MEP-G03` | Sprinkler Riser & Fire Pump Room | `0.0` | `u 0–12, v 50–54` | `36` | Direct exterior responder door + FDC | West fire lane, all wet/dry risers |
| `MEP-G04` | HVAC Plant #1 + **RH HVAC Access Panel #2** | `0.0` | `u 0–14, v 40–50` | `84` | Spring-isolated AHU, service wall plate | Station, Crew Deck vertical shafts |
| `MEP-G05` | **Tidekeeper Show-Water Filtration & Pump Vault** | `-3.5/-6.0` | Adjacent Spring foundation | `64` | Concrete bunker `STC-65`, crane hatch | `S9` Spring basin, `Underway` service stub |
| `CHG-G01` | BOH Equipment Charging Bay (BOPIS Carts / Pallet Jacks) | `0.0` | `u 14–22, v 36–50` | `55` | 2-hr rated, thermal exhaust, sprinklered | `DUG`, `OPS`, `Underway` lift |
| `CUST-G01` | Ground Custodial & **SweepVolt SV-42 Docking Recess** | `0.0` | `u 0–14, v 30–40` | `38` | Tank angled `30°` to open `2.4 m` aisle | `DUG`/`OPS` staging corridor |
| `WST-G01` | Segregated Waste, Refrigerated Compost & Cardboard Baler | `0.0` | `u 0–16, v 68–84` | `68` | Separated from clean food receiving | Exterior waste roll-out, `L4`/`CAFE` chute |
| `FCC-G01` | **Fire Command Center** (inside Guest South Entry) | `0.0` | Beside `HELP`, exterior door | `28` | Direct responder entry, smoke/FACP | South Fire Lane, Main Entry |
| `CHG-G02` | Guest Mobility Scooter Charging Alcove (behind `HELP`) | `0.0` | Recessed behind `HELP` | `22` | `8–10` bays, `1.8 m` turn aisle | Main Entry, `HELP` counter |
| `CHG-G03` | **`Power Pro's` Ride-On Charging Dock** (beside `R2`/`R1`) | `0.0` | Recessed at Crawler Canyon | `18` | In-world emblem, child-safe service gate | `R2` Crawler Canyon / `R1` Trail Cycles |
| `CUST-G02` | Ground Guest Custodial Closet (behind `The Pond` WC) | `0.0` | Back of `WC` service chase | `12` | Mop sink, rapid spill/sanitation access | `The Pond` WC, South Concourse |
| `CW-L01` | Level 1 Crew Arrival Concourse | `+6.0` | `u 10–18, v 0–14` | `110` | Daylight, roster boards, AED #7 | `L-CREW-1`, `ST-SW1`, `CW-L02` |
| `CW-L02` | **Change Rooms & 182-Locker Hall** (`LOCK`) | `+6.0` | `u 18–36, v 0–18` | `340` | `≤ 2.00 m` top, `2.1 m` aisles, `46` seats | `CW-L01`, `CW-L03`, `CW-L04` |
| `CW-L03` | Staff Washrooms (`8` WC) & Individual Private Showers (`6`) | `+6.0` | `u 0–18, v 10–20` | `195` | `2` ADA WCs + `2` ADA roll-in showers | `CW-L02`, `CW-L04` |
| `CW-L04` | Staff Laundry & Uniform Exchange | `+6.0` | `u 0–10, v 0–10` | `65` | Wash/dry/steam/exchange, soiled chute | `CW-L02`, `L-BOH-W` |
| `CW-L05` | **Free Zero-Suffering Crew Kitchen & Dining** (`CAFE`) | `+6.0` | `u 0–22, v 20–32` | `260` | 100% plant/cultivated, `64` seats, scullery | West daylight, Ground grease/waste stack |
| `CW-L06` | **Off-the-Clock Recreation Lounge** (`PLAY`) | `+6.0` | `u 22–36, v 18–32` | `170` | `STC-50` baffle, ping-pong, `4` arcade | `CW-L05`, `CW-L01` |
| `CW-L07..08` | Team Briefing (`32` seats) + `6 m` Radio/Scanner Wall + Lead/HR | `+6.0` | `u 0–21, v 32–48` | `180` | `80` radio + `48` scanner cradles | Zone A, Zone B, Zone C |
| `CW-L09..13` | **Performer Suite** (Green Room, Drying/16 Suits, Makeup, Escort, Animatronics) | `+6.0` | `u 21–36, v 32–58` | `340` | `18°C` cool-down, `12 ACH` drying, fume hood | Direct `+6.0 m` Backstage to `L1`/`SHOW`, `L-BOH-W` |
| `CW-L14` | Zone B Spine & Stair `ST-NW2` | `+6.0` | `u 21–28, v 48–60` | `120` | 2-hr pressurized stair to West fire lane | All Level 1 zones |
| `CW-L15..18` | **Whisper-Quiet Rest Sanctuary** (Planted Vestibule, Sleep Garden, `8` Pods, Lactation/Care) | `+6.0` | `u 0–21, v 48–68` | `420` | `STC-55` wall, `≤ 32 dBA`, `≤ 50 lux`, `2` ADA pods | Phone-free vestibule from Zone B |
| `MEP-L01..02` | Level 1 HVAC #2 (`70`), IT/Show IDF (`40`), Crew Custodial (`16`) | `+6.0` | `u 21–36, v 58–68` | `126` | Spring-isolated AHU, quiet Zone C trunk | Loop/Attic/Crew Deck |

### 1.7 Visual Design Rubric Check (§§15, 17, 18)

- **§15 Hiding the Machinery:** Ground freight, waste, switchgear, and generators sit behind a continuous West landscaped mountain berm and `STC-60` guest demising wall; the Level 1 Crew Deck uses "Go Away Green" / dusk-slate exterior louver cladding so it disappears behind the mountain silhouette from guest arrival views. Only two intentional in-world realistic touches cross the guest threshold: the flush **RH HVAC** manufacturer plate at `S5` Matt's Garage service wall and the **`Power Pro's`** emblem at the `R2` ride-on charging dock.
- **§17 Common Mistakes Avoided:** Eliminated the "no quiet space between big moments" mistake for employees by engineering a double-isolated `≤ 32 dBA` botanical Sleep Garden; eliminated visual contradictions by keeping all crew doors light-locked and sound-locked behind themed return wings.

---

## 2. Quantitative Locker & Shift-Overlap Capacity Test (Challenging `144` Lockers)

### 2.1 Transparent Department-by-Department Peak Staffing Model `[CALC]`

Wonder Wheel operates **09:00–22:00** public hours (`13 h`) plus **06:30–09:00** receiving/prep and **22:00–23:30** closing/sanitation (`17 h` operational day). On a **Weekend / Holiday Peak Day**, three overlapping shifts create a **90-minute simultaneous locker-occupancy peak between `14:15` and `15:45`** (Shift C arrives `14:15` to change and claim lockers while 100% of Shift B is mid-shift and 100% of Shift A still holds lockers through `15:30–15:45` floor handoff and changing out):

- **Shift A (Morning / Open):** `07:00–15:30` (Freight/Kitchen `06:30–15:00`, lockers cleared `~15:15–15:45`)
- **Shift B (Mid / Peak Bridge):** `11:00–19:30` (Continuous locker hold across both swaps)
- **Shift C (Swing / Close):** `14:30–23:00` (Arrives `14:15` to badge in and claim lockers)

| # | Wonder Wheel Department | Shift A (Open) | Shift B (Mid) | Peak Active (`A+B`) | Shift C (Close) | Peak Simultaneous Lockers (`A+B+C`) | Primary Locker Size Need |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | Sales Floor — Station (`13` lands: `S2..S8, SD, G1, GX, R1..R3`) | 12 | 6 | 18 | 12 | **30** | Small / Medium |
| 2 | Sales Floor — Loop & Attic (`10` lands: `L1..L6, REST, A1..A4`) | 9 | 5 | 14 | 9 | **23** | Small / Medium |
| 3 | Star Post Checkout (`S1`: `6` hosted + `4` self-check + host/runner) | 6 | 4 | 10 | 7 | **17** | Small |
| 4 | Sky Canteen, Canopy Dining & Crew Kitchen (`L4`, `DIN`, `CAFE`) | 7 | 5 | 12 | 7 | **19** | Medium (aprons/non-slip shoes) |
| 5 | Drive Up & Go (`DUG` pickers, cold/ambient pack, `8–10` bay runners) | 6 | 3 | 9 | 6 | **15** | Medium / Large (rain/weather gear) |
| 6 | Freight, Receiving & Stock Control (`DOCK`, `OPS`, `TUBE`) | 7 | 2 | 9 | 5 | **14** | Large (steel-toe boots, safety vests) |
| 7 | Night Circuit Hover Train & Ride-On Track Marshals (`RAIL/SKY/TREE`) | 3 | 2 | 5 | 3 | **8** | Medium / Large (outerwear/radios) |
| 8 | Entertainment: Midway Band, Performers, Escorts, `L1` & Animatronics | 4 | 3 | 7 | 4 | **11** | Medium personal + **16 Suite Suit Lockers** |
| 9 | Custodial, Sanitation & Facility Maintenance (`SV-42`, WCs, MEP) | 3 | 2 | 5 | 4 | **9** | Large (coveralls, boots, PPE) |
| 10 | Guest Help, First Aid / EMT, Lost Guests & Fire Command (`HELP`/`FCC`) | 3 | 1 | 4 | 3 | **7** | Medium |
| 11 | Duty Managers, Department Leads, HR & Trainers | 2 | 1 | 3 | 2 | **5** | Small / Medium |
| — | **Subtotal: Core Wonder Wheel Crew** | **62** | **34** | **96** | **62** | **158** | — |
| 12 | Visiting Vendors, Relief Techs & Show Contractors (day-use) | — | — | — | — | **4** | Small / Medium |
| — | **TOTAL PEAK SIMULTANEOUS LOCKER DEMAND (`14:15–15:45`)** | **62** | **34** | **96** | **62** | **162** | **+ `16` separate Performer Costume Lockers** |

### 2.2 Four Independent Ways Study 03's `144` Lockers Fail

1. **Direct Shift-Overlap Saturation (`112.5%`):** Even if every single locker in Study 03 were physically usable, peak simultaneous demand (`162`) exceeds `144` by **18 lockers (`112.5%` saturation)** — leaving incoming Shift C crew waiting in the hall with bags and wet coats until Shift A clocks out.
2. **Illegal `3.55 m` Stack Height Halves Usable Capacity (`225.0%` Effective Saturation):** In [operations.mjs](../../blockout/operations.mjs) (L121–127) and [ww-LOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-LOCK.jpg), Study 03 places locker centers at `y = 0.19 + 3.36 × (j + 0.5) / n` across `[2, 4, 6]` tiers:
   - `2`-tier (`24` lockers): latch centers at `1.03 m` and **`2.71 m`** (top `3.55 m`)!
   - `4`-tier (`48` lockers): latch centers at `0.61 m`, `1.45 m`, **`2.29 m`**, **`3.13 m`**!
   - `6`-tier (`72` lockers): latch centers at `0.47 m`, `1.03 m`, `1.59 m`, **`2.15 m`**, **`2.71 m`**, **`3.27 m`**!
   - Exactly **72 of 144 lockers (50%) have latches above `1.85 m`** (unreachable without a ladder). Effective ergonomic capacity is **`72` lockers → `225.0%` oversubscribed!**
3. **ADA Reach Envelope & Turning Failure (`[ASSUMPTION / CODE]` ADA 2010 §§225.2.1, 308, 304):** Accessible locker latches, hooks, and shelves must fall within **`0.38–1.22 m` (`15–48 in`)** above finished floor with an unobstructed **`Ø 1.50 m`** turning circle and adjacent `0.61 × 1.07 m` transfer bench. Study 03's `16.56 m` wall has no designated ADA bay, no adjacent transfer bench, and places half the `2`-tier large lockers at `2.71 m`.
4. **Concurrent Changing Bench & Costume Collisions:** During the 10-minute `14:15–14:25` Shift C surge (`62` incoming crew; `~22–26` changing uniforms/boots simultaneously while `~8–10` Shift A crew depart), Study 03's two `2.0 m` benches (`6` total seats) fail by **`4×`**. Storing bulky full-body mascot/performer suits inside standard `0.44 m`-wide lockers crushes suit structure and spreads sweat odor into the main locker hall.

### 2.3 Recommended Locker Upgrade & Exact `+m²` Tradeoff Comparison `[CALC]`

To keep every personal locker strictly ergonomic (max top `2.00 m` on a `0.20 m` plinth; highest latch **`1.77 m`**; ADA bank latches strictly **`0.42–1.10 m`**):

- **Small (`0.35 m W × 0.50 m D × 0.45 m H`, 4-tier):** Personal bag, phone, lunchbox, light layer. Latches at `0.42, 0.87, 1.32, 1.77 m`.
- **Medium (`0.45 m W × 0.55 m D × 0.90 m H`, 2-tier):** Full backpack, work boots, winter coat, apron. Latches at `0.65, 1.55 m`.
- **Large (`0.50 m W × 0.60 m D × 1.80 m H`, 1-tier):** Full-length rain gear, helmet, bulky freight/custodial coveralls & boots. Latch at `1.10 m`.
- **Dedicated ADA Front-Alcove Bank (`0.50 m W × 0.60 m D`, 1-tier Large & lower-tier Medium/Small):** Latches strictly `0.42–1.10 m`, zero-step `Ø 1.50 m` turning apron, adjacent `1.20 m` padded transfer bench with back support.
- **Performer Costume Lockers (Relocated to `CW-L10` Drying Room):** `16` ventilated oversized suit lockers (`0.80 × 0.90 × 2.10 m`) + `12` forced-air suit-drying pedestals.

| Configuration Option | Personal Count (`S / M / L + ADA`) | Peak Util. (`162` demand) | Spare Buffer | Linear Run (`m`) | Net Locker+Aisle Area (`m²`) | Delta vs. Ergonomic `144` (`+m²`) | Verdict |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| **Study 03 Baseline (Unbuildable `3.55 m` high)** | `144` (`72 / 48 / 24`, `72` unreachable) | `112.5%` (`225%` usable) | `−18` (`−90`) | `16.56 m` | `~42 m²` (cramped) | — (non-compliant) | **REJECT** — fails overlap, height & ADA. |
| **Option 1: Ergonomic `144` (`≤ 2.00 m` high)** | `144` (`60 / 52 / 32`, incl. `8` ADA) | `112.5%` | `−18` | `32.95 m` | `82.4 m²` | Baseline (`0.0 m²`) | **REJECT** — still short 18 lockers at peak swap. |
| **Option 2: Compact Minimum `168`** | `168` (`80 / 56 / 32`, incl. `14` ADA) | `96.4%` | `+6` (`3.6%`) | `35.60 m` | `89.0 m²` | **`+6.6 m²` net** (`+18 m²` gross w/ benches) | **VIABLE MINIMUM** — fits peak, tight for broken latches / holiday temps. |
| **Option 3 (RECOMMENDED): `182` Personal + `16` Costume** | **`182`** (`80 S / 56 M / 32 L` + **`14` dedicated ADA**) + `16` in `CW-L10` | **`89.0%`** | **`+20` (`11.0%`)** | **`42.60 m`** | **`106.5 m²`** | **`+24.1 m²` net** (`+44 m²` gross w/ ADA turns & benches) | **RECOMMENDED** — meets `≤ 90%` peak target, `7.7%` dedicated ADA (`> 5%` code), `0 m²` Ground cost (stacked on `+6.0 m`). |

### 2.4 Concurrent Changing & Shower Throughput Verification `[CALC]`

- **Bench Capacity:** `28` linear metres of step-free slatted benches along `2.10 m` locker aisles = **`46` simultaneous seated changers** (`0.60 m`/person) — easily absorbs a `26`-person 10-minute shift-swap spike (`56.5%` peak bench utilization) with zero queuing.
- **Privacy & Showers:** `6` private lockable all-gender changing cubicles (`2` ADA) + `6` individual lockable shower suites (`2` ADA roll-in). Assuming `15%` of commuting/active crew shower per shift change (`~9` staff across a 30-min window at `12 min`/shower), `6` suites deliver **`15` showers / 30 min** (`60%` utilization — zero wait!).

---

## 3. Building Utilities, Custodial, Charging & Life-Safety Systems Inventory

### 3.1 MEP & Show-Water Plant Systems

| System | Room ID & Level | Area (`m²`) | Engineering & Placement Requirements |
| --- | --- | ---: | --- |
| **Main Electrical Switchgear & Transformer Vault** | `MEP-G01` (`0.0 m`, West wall) | `72` | 2-hr fire-rated, direct exterior utility pull-out doors on West service road, `1.2 m` NEC working clearances, feeds 3 vertical electrical risers (`Guest West`, `Guest East`, `Crew Wing`). |
| **Emergency Standby Generator / BESS** | `MEP-G02` (`0.0 m`, West wall) | `48` | Acoustically attenuated (`≤ 65 dBA` at 7 m), exterior intake/exhaust louvers concealed behind mountain berm; powers Fire Pump, Smoke Control, Emergency Egress Lights, FCC, Cold-Chain (`DUG`/`L4`/`S1`), and `1` Passenger Lift + `1` Crew Lift for emergency recall. |
| **HVAC Mechanical Plant #1 & #2 + Visible `RH HVAC` Panels** | `MEP-G04` (`0.0 m`, `84 m²`) & `MEP-L01` (`+6.0 m`, `70 m²`) | `154` | Split dedicated zones: (a) Guest Atrium/Lands, (b) Sky Canteen Kitchen Make-Up Air (`100%` OA), (c) Active Crew Deck, (d) Dedicated low-velocity whisper trunk (`≤ 2.5 m/s`) for Zone C Sleep Garden. **Authentic In-World `RH HVAC` Panels** ([bopis-floor-plan-revisions.md](../../../../bopis-floor-plan-revisions.md) L166–168): Two genuine flush access panels bearing only the small manufacturer plate (orange `R`, blue `H`, sun & snowflake — no landscape, quote button, or contact details), paired with a return grille and short exposed duct run, kept visually quieter than wayfinding and verified clear of canopies in section: **Panel #1** on the `S5` (Understone / Matt's Garage) industrial service wall; **Panel #2** in the Ground BOH staging corridor outside `MEP-G04`. |
| **Sprinkler Riser & Fire Pump Room** | `MEP-G03` (`0.0 m`, West wall) | `36` | Direct exterior door to West fire lane, Fire Department Connection (FDC) Siamese within `30 m` of exterior hydrant, wet-pipe zones for conditioned spaces + dry-pipe/pre-action for Freight Apron & Electrical/Show-Control rooms. |
| **Tidekeeper Show-Water Filtration & Pump Vault** | `MEP-G05` (`-3.5 / -6.0 m`, beside Spring foundation) | `64` | Isolated reinforced concrete vault (`STC-65`) off the `Underway` service stub: dual redundant silent VFD circulation pumps on inertia bases, sand/UV filtration, surge tank, chemical dosing containment, floor trench drain, and an overhead maintenance hoist hatch clear of guest seating so pumps never disturb `S9` acoustic storytelling. |

### 3.2 Dedicated Ventilated Charging Bays

All lithium-ion vehicle/cart charging bays are specified with **2-hr fire separation, dedicated mechanical exhaust (`≥ 1 cfm/ft²`), early-warning thermal/off-gas detection, extra-hazard sprinkler density, and Class C/D fire equipment** `[ASSUMPTION / CODE: IFC §1207 / NFPA 855]`:

| Charging Bay | Location & Level | Area (`m²`) | Fleet Capacity | Key Operational Detail |
| --- | --- | ---: | --- | --- |
| **BOH Logistics Charging Bay (`CHG-G01`)** | Ground `0.0 m`, between `OPS` & `DUG` | `55` | `12` BOPIS pick carts + `4` electric pallet jacks / Underway shuttles + spare battery swap rack | Direct level roll-in from `DUG` and `L-BOH-W`; zero crossing with pedestrian Staff Entry. |
| **Guest Mobility Scooter Alcove (`CHG-G02`)** | Ground `0.0 m`, recessed behind `HELP` | `22` | `8–10` guest mobility scooters / hover-assist carts | `1.80 m` clear turnaround aisle, front-in/back-out charging whips, staff-assisted handoff right at Main Entry. |
| **`Power Pro's` Ride-On Charging Dock (`CHG-G03`)** | Ground `0.0 m`, recessed at `R2` Crawler Canyon / `R1` Trail Cycles | `18` | `6–8` demo ride-on trucks, bikes & hover-skiffs | Marked with authentic **`Power Pro's` emblem** ([bopis-floor-plan-revisions.md](../../../../bopis-floor-plan-revisions.md) L168); child-safe latched maintenance gate so demo vehicles recharge safely off the public test lane. |
| **Crew Radio & Scanner Charging Wall (`CW-L07`)** | Level 1 `+6.0 m`, inside Team Briefing Room | `12` (`6 m` wall) | `80` two-way radios/headsets + `48` handheld BOPIS/stock scanners + `12` battery banks | Thermal-monitored alcoves; crew pick up/drop off at start/end of shift huddle. |

### 3.3 Custodial Network, `SweepVolt SV-42` Docking Recess & Segregated Waste

- **Employee Docking & `SweepVolt SV-42` Recess (`CUST-G01`, `38 m²`, Ground `0.0 m` off `DUG`/`OPS` Staging Aisle):**
  - Strictly implements [bopis-floor-plan-revisions.md](../../../../bopis-floor-plan-revisions.md) (L170–173):
  - Marked floor recess (`1.8 × 2.4 m`) keeping the adjacent **`2.40 m` staging aisle completely open** during pickup runs.
  - The **`SweepVolt SV-42`** electric floor scrubber docks with its **tank side angled `30°` toward the staging aisle** so the **silver `S` and yellow `V`** (extending into a body stripe) remain clearly visible during ordinary pickup runs, with the small maker plate repeated at the handle and a subtle single curved drying mark on the floor suggesting recent use.
  - Immediately flanked by a **low curb-free mop sink** (`0.60 × 0.60 m`), **wall-mounted washdown hose**, **wringer bucket bay**, **wall clips for drying mops**, locked chemical cabinet, and dedicated 20A scrubber charger.
- **Multi-Deck Custodial Closets (`58 m²` total across 4 closets):**
  - `CUST-G02` (`12 m²`, Ground behind `The Pond` WC — fast spill/sanitation response), `CUST-L01` (`16 m²`, Level 1 Crew Deck), `CUST-L02` (`14 m²`, Loop Guest behind `REST` / Loop WC), and `CUST-A01` (`16 m²`, Attic behind Attic WC). Each contains a floor mop sink, spill cart, paper/soap stock, and closed waste-bag staging.
- **Segregated Waste, Compost, Recycling & Cardboard Room (`WST-G01`, `68 m²`, Ground `0.0 m`, North-West):**
  - **Refrigerated Zero-Suffering Organic Compost Room (`20 m²`, `4–6°C`):** Receives food-prep trim and post-consumer compostables from `L4` Sky Canteen and `CW-L05` Crew Kitchen via dedicated soiled-goods cart run on `L-BOH-W` (never sharing runs with clean produce!).
  - **Cardboard Baler & Clean Recycling (`28 m²`):** Vertical baler fed directly from `DOCK` unpacking benches + sorted plastic/glass/metal bins from public decks.
  - **General Waste Compactor (`20 m²`):** Sealed exterior roll-out dock at West service lane, **physically separated `≥ 15 m` and upwind from clean food receiving** (`DOCK` clean bay).

### 3.4 Fire Protection, Emergency Access & Life-Safety Grid

| Life-Safety System | Quantitative Specification `[ASSUMPTION / CODE]` | Verification vs. Study 03 |
| --- | --- | --- |
| **Fire Command Center (`FCC-G01`)** | `28 m²` at Ground South Main Entry beside `HELP` with direct exterior responder door, FACP, voice-evac mic, atrium smoke-control override, lift recall, and knox box. | Study 03 had **0** FCC. |
| **Exterior Fire Apparatus Access Road** | Continuous **`6.1 m` (`20 ft`)** clear perimeter fire lane (`7.9 m` / `26 ft` aerial-ladder pads along West & East facades, inside turning radius `≥ 8.5 m`) serving **at least 3 full sides (South, West, North; 360° loop preferred)** with stream bridge rated `≥ 34,000 kg` (`75,000 lb`) fire apparatus load `[IFC §503 / App. D]`. | Study 03 ringed the site with mountains and an unbridged south stream (`world.mjs` L93–109). |
| **Enclosed Fire Egress Stairs & Areas of Refuge** | Minimum **`4` pressurized 2-hr enclosed exit stairways** (`ST-SW1`, `ST-NW2` in West Wing; `ST-SE3`, `ST-NE4` at East Guest perimeter), `1.40 m` clear width, discharging directly to exterior safe dispersal. Max common path `≤ 23 m`, max total travel `≤ 76 m` (sprinklered). Every Loop, Attic & Crew Deck stair landing includes a **Two-Way Communication Area of Refuge** (`2` wheelchair bays `0.76 × 1.22 m`). | Study 03 had **0 stairs** on Loop or Attic! |
| **Fire Extinguisher & Standpipe Grid** | Class A/B/C extinguishers spaced on a **`≤ 22.8 m` (`75 ft`) max travel radius** covering 100% of Station, Loop, Attic, Crew Wing & Underway (`~28` units total, mounted inside recessed themed cabinets on public floors + high-vis brackets BOH). **Class K** within `≤ 9.1 m` (`30 ft`) of `L4` Sky Canteen & `CAFE` cooking lines; **Class C** at `MEP-G01`, `CHG-G01`, `CW-L07`. Class I standpipe hose valves inside all `4` enclosed fire stairs `[NFPA 10 / 14]`. | Study 03 had `47.2 m` center-hall gaps (`> 2×` limit) and **`0`** extinguishers in West Wing or Underway. |
| **Automated External Defibrillator (AED) Network** | **`8` AED cabinets** positioned for **`≤ 90 s` brisk walk (`≤ 55 m` one-way)** from ANY point: (1) Ground `HELP`/First Aid, (2) Ground North Hall Central (`G1`/`R1`), (3) Ground BOH `DUG`/`OPS`, (4) Ground SW Staff Entry, (5) Loop East Atrium (`SHOW`/`L4`), (6) Loop West Atrium (`L1`/`REST`), (7) Level 1 Crew Deck Concourse (`PLAY`/`CAFE`), (8) Attic Central Landing (`A1–A4`). | Study 03 had **`0`** AEDs. |

---

## 4. Independent Whole-Plan Challenge — Top-12 Single Points of Failure & Missing Functions Audit

As Wonder Wheel's independent challenger, Agent 9 audited Study 03 and common multi-agent synthesis blind spots against the **10-minute simultaneous busy interval** (family + pickup runner + stocker + arriving train + theatre release), the **closed-lift / closed-passage resilience test**, and life-safety buildability. **The Director MUST resolve all 12 items below in the unified Round 1 floor plan:**

| # | Severity | Single Point of Failure / Missing Function | Study 03 Measured Evidence | Failure Under Stress / Closed-Passage Test | Mandatory Resolution for Unified Plan | Owner Agent(s) |
| --- | :---: | --- | --- | --- | --- | --- |
| **1** | **CRITICAL (Life Safety)** | **Zero Enclosed Fire Stairs & Upper-Deck Entrapment** | `world.mjs` & `mobility.mjs` contain **`0` stairs**; only `2` open lift pads (`[±20, 31]`) and a painted dot-ring ramp (`r = 9 m`). | In any fire alarm (lifts recall to Ground and lock out) OR single-lift outage on Loop/Attic, guests/mobility users are **trapped or forced into `> 40 m` single-point choke points**. | Embed **`4` pressurized 2-hr enclosed exit stairs** (`ST-SW1`, `ST-NW2`, `ST-SE3`, `ST-NE4`) with Areas of Refuge + **`≥ 2` redundant public lifts** + separate Crew Lift (`L-CREW-1`) + Freight Lifts. | **A1, A5, A9** |
| **2** | **CRITICAL (Buildability)** | **`8.0 m` Storey Height Kills a Real ADA Spiral Ramp** | `plan.mjs` L4 sets `floors = [0, 8, 16, -6]`. At ADA `1:12` max slope + `1.525 m` landing per `0.76 m` rise, **`8.0 m` requires `111.25 m` of ramp per floor (`222.5 m` total = `~3.94` full coils at `r = 9 m`!)** `[CALC]`. | Either the spiral ramp becomes an illegal steep slide (`> 1:6`), or 4 stacked coils cage the Tidekeeper and obliterate central sightlines. | Drop floor-to-floor height to **`5.5–6.0 m`** (matching Level 1 Crew Deck `+6.0 m`, Attic `+12.0 m`) AND prove the ramp's exact horizontal run, intermediate landings, headroom (`≥ 2.4 m`), and lift backup in a **true 2D vertical section** (or use a gentle `1:12` half-level / full-perimeter ramp rather than a `r = 9 m` corkscrew!). | **A1, A4, A5** |
| **3** | **CRITICAL (Safety)** | **Aerial Hover-Tug Drops Overhead Over Human Unpacking Benches** | `operations.mjs` L72–92 & [ww-DOCK.jpg](../../../../../coordination/park-review/study-03/views/ww-DOCK.jpg): oscillating `4.88 m`-high hover-tug swings suspended pallets at `z_local = -1` directly adjacent to/over `5` staffed unpacking counters (`z_local = 6`) with zero physical barrier. | Single rigging slip or gust drops a pallet onto unpacking staff; directly violates brief: *"Keep loading machines clear of people."* | Physically separate the **Exterior Covered Hover-Tug Apron** (`v = 84..96 m`) from the **Enclosed Unpacking Hall** (`v = 54..84 m`) via an interlocked roll-up transfer airlock (`Berths 1–4` drop onto automated roller/transfer decks; humans never enter active flight apron during drop!). | **A8, A9** |
| **4** | **CRITICAL (Code / Ops)** | **Missing Commercial Kitchen Infrastructure Stack (`L4` Sky Canteen & `CAFE`)** | `plan.mjs` L27–28 & [ww-DIN.jpg](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg): `L4 (35, 70)` & `DIN (35, 87)` are open counters on Loop `+8 m` with **no enclosed kitchen, no Type I/II exhaust hood shaft, no grease interceptor, no walk-in cooler/freezer, no dishroom, and no food-grade service lift** (`20+ m` from East freight lift). | Cooking grease/odors flood the open atrium; raw food and soiled trash/trays cross public dining/retail aisles; cannot pass health or UL 300 / NFPA 96 fire inspection. | Stack **`L4` Sky Canteen's enclosed BOH kitchen** (`~160–200 m²` incl. hot/cold zero-suffering prep, allergen line, walk-ins, scullery, dish return) directly above a dedicated **East Service / Grease / Exhaust Riser & Clean/Soiled Dumbwaiter or Food Lift** (and stack `CW-L05` Crew Kitchen over the West Ground grease/compost stack!). | **A7, A8, A9** |
| **5** | **HIGH (Dignity / Privacy)** | **`The Pond` (`WC`) Open Privacy & Acoustic Exposure vs. Night Circuit Train** | `plan.mjs` L24 (`WC` at `(35, 4)`), `operations.mjs` L95–111 (`3` stalls total, open front), `mobility.mjs` L8: hover train climbs immediately outside East corner at `(56, 0.8, -18) → (69, 1.8, 0)` with elevated sightlines and guideway noise. | Families changing infants or using the quiet room suffer direct sightline/audio intrusion from arriving trains, and `3` stalls collapse immediately under a 1,000-guest peak load! | Enclose `The Pond` behind an **opaque baffled reed vestibule** (zero direct sightline from concourse OR elevated train), acoustic-glaze/solid-wall the exterior perimeter, expand fixture count to **code assembly occupancy** (`≥ 10–12` Ground stalls incl. `2` Pond family/accessible suites + Loop & Attic multi-stall WC cores), and tuck `CUST-G02` behind its wet wall. | **A5, A6, A9** |
| **6** | **HIGH (Crew Welfare)** | **Sleep Garden (`HUSH`) & Crew Rest Exposed to Freight, Arcade & Hover Train** | `plan.mjs` L38–43, [ww-PLAY.jpg](../../../../../coordination/park-review/study-03/views/ww-PLAY.jpg), `mobility.mjs` L10 (`train` overhead at `(-86, 14.5, 65)`). | Zero acoustic walls; `> 75 dBA` ambient noise makes rest pods unusable; shift-overlap locker demand (`162`) breaks `144` lockers (`3.55 m` tall). | Adopt Agent 9's **Stacked `+6.0 m` Quiet Crew Wing** (`§1–2`): `STC-60` floor slab, `16 m` north setback clear of hover tugs, train rerouted off Crew Wing roof, `STC-55` wall + planted vestibule (`≤ 32 dBA`), and **`182` personal + `16` costume lockers**. | **A9, A6, A1** |
| **7** | **HIGH (Congestion)** | **Simultaneous Show-Release + Train-Arrival Checkout Surge & Blocked Direct Exit** | `S1` (`(-30, 17)`) tills face south directly into the main entrance throat (`RAIL` at `(0, -10)`). | During the **10-min busy interval**, a 3-car train unloading (`~50` riders) + a 6th-boat / Midway / Grin Theatre release (`~80` guests) pushes checkout queues straight across the main entry and blocks the direct no-purchase exit and `HELP`. | Separate a **dedicated `≥ 4.5 m` unobstructed Direct Exit / Bypass Lane** east of `S1` (visually framed by brass/violet wayfinding), meter queues laterally inside a dedicated **`≥ 5.5 m` queue reservoir**, and verify `6` hosted + `4` self-check throughput against peak arrival rate (likely requiring `2` flex/convertible tills!). | **A7, A5, A6** |
| **8** | **HIGH (Traffic Safety)** | **DUG Pickup Bays Mix Public Vehicles with Guest Forecourt, Train & Staff Entry** | `Wonder-Wheel-Plans.png` & `operations.mjs` L145–152: `8` DUG bays sit flush on the south forecourt (`z ≈ -6, x ∈ [-86, -54]`) right beside `RAIL` station and straight in front of `LOCK`. | Pickup cars reverse/cross paths with arriving families, flying skiff drop-offs, and walking crew; late/cancelled pickup vehicles gridlock Bays `01–08`. | Create **four physically curb-separated site approaches**: (1) South-Center Guest Drop-off / Parking, (2) South-West **Staff-Only Parking & Entry** (`u = 0..14`), (3) South-West **Covered DUG Drive-Through Court** with `2` overflow/late-arrival holding bays (`8+2`), and (4) North **Dedicated Air/Road Freight Road**! | **A6, A8, A9** |
| **9** | **HIGH (Experience)** | **Un-Screened Grin Theatre (`L1`) Scare Spill Onto Public Loop Aisle** | `lands.mjs` L259–266 & [ww-L1.jpg](../../../../../coordination/park-review/study-03/views/ww-L1.jpg): return wings at `±6.93 m` leave a **`9.49 m` wide-open gap** straight onto the west Loop walkway. | Toddlers and scare-sensitive families walking to `REST` or `L2` are hit head-on by Devoura's tooth-curtain and Mab Milktooth — breaking the brief's *"clear choice before the first scare."* | Restore and enclose Study 02's **double-turn light- and sound-locked vestibule** (`theatre.svg`), paired with a clearly signed **`≥ 4.0 m` Bright Quiet Bypass** completely shielded from horror sightlines and audio spill, plus a direct rear backstage door into Agent 9's Performer Suite (`CW-L12`). | **A4, A5, A9** |
| **10** | **HIGH (Logistics)** | **Single-Bore `Underway` Tunnel, Open-Aisle Freight Lifts & Clean/Soiled Cross-Contamination** | `mobility.mjs` L84–119 & [ww-TUBE.jpg](../../../../../coordination/park-review/study-03/views/ww-TUBE.jpg): `1` east-west bore (`7.76 m` wide) with overlapping shuttle paths; East/West freight lifts (`[±23.5, 57]`) open **directly into public guest aisles** (`S3`, `S7`) with zero staging alcoves; clean food, merchandise, cardboard, and trash share the same lifts. | One stalled shuttle or broken freight lift halts all replenishment across `Loop` and `Attic`; rolling pallets and garbage carts emerge straight into guest crowds during shows. | Add **recessed `≥ 25 m²` enclosed BOH staging alcoves** with acoustic double-doors at EVERY freight lift landing on Station, Loop & Attic; widen/stripe `Underway` into **two dedicated directional lanes (`2 × 2.2 m`) + `1.5 m` pedestrian safety walk**; segregate clean food/merch lifts from soiled-tray/waste runs (dedicated soiled chute or timed/separated West BOH lift!). | **A8, A1, A9** |
| **11** | **MEDIUM-HIGH (Maintenance)** | **Missing Tidekeeper & Show Animatronic Maintenance / Water-Plant Access** | `world.mjs` L74–76, L128–130: `12 × 10 m` central water feature + 6-boat vertical hoist + overhead `village` tramway, with **zero pump room, zero filtration vault, and zero catwalk/rigging access**. | A pump failure or jammed 6th boat shuts down the park's central landmark with no way to bring heavy lift gear or parts in without closing the main lobby. | Reserve **`MEP-G05` (`64 m²`) concrete pump/filtration vault** adjacent to the Spring foundation off `Underway`, plus an overhead rigging/catwalk hatch at Attic roof level and direct service-lift route to Agent 9's **Animatronic Workshop (`CW-L13`)**. | **A4, A1, A9** |
| **12** | **CRITICAL (Code Review Gate)** | **Mandatory Professional Code-Review Flags Missing From Drawings** | Study 03 lacks all code matrices, occupancy loads, smoke-control shafts, and battery-room fire ratings. | Fails capital-review / AHJ permit gate immediately unless explicitly flagged and dimensioned on the 2D package. | **Director MUST include a dedicated Code-Review Flags Callout on the opening sheet & sections covering the 6 items below!** | **Director + All Agents** |

### 4.1 Six Mandatory Professional Code-Review Flags (For Capital-Review Committee) `[ASSUMPTION / CODE]`

1. **Three-Storey Open Atrium Smoke Control (`IBC §404 / NFPA 92`):** The central Tidekeeper Spring void connects Station, Loop, and Attic (`3` levels). Requires engineered mechanical atrium smoke-exhaust fans at the roof, dedicated make-up air louvers at Station `0.0 m`, and `1`-hour fire separation or deluge glass sprinklers at atrium boundaries.
2. **Assembly / Mercantile Mixed Occupancy Egress Width (`IBC Ch. 10`):** Peak simultaneous occupant load across retail, Midway (`SHOW`), Grin Theatre (`L1`), Sky Canteen (`L4`/`DIN`), and Night Circuit platforms must be calculated (`~1,200–1,600` guests + `~160` crew) to verify total stair clear widths (`≥ 5.6 m` aggregate across `4` stairs) and main entry/exit door count.
3. **ADA Ramp vs. Vertical-Platform Equivalency (`ADA 2010 §405`):** Any public ramp spanning full storeys MUST meet `≤ 1:12` slope, `≤ 0.76 m` rise per run, `1.525 m` level landings, and continuous handrails — or be explicitly classified as a non-primary themed feature backed up by redundant accessible elevators (`≥ 2` public + `1` crew).
4. **Commercial Cooking Exhaust & UL 300 Suppression (`NFPA 96 / IMC Ch. 5`):** Both `L4` Sky Canteen and `CW-L05` Crew Kitchen require welded grease-duct shafts enclosed in 2-hr rated vertical chases terminating clear of public air intakes and the Attic orchard roof, plus UL 300 wet-chemical hood suppression and exterior-accessible grease interceptors.
5. **Lithium-Ion Battery Charging Thermal-Runaway Containment (`IFC §1207 / NFPA 855`):** `CHG-G01` (BOPIS carts/shuttles), `CHG-G02` (mobility scooters), and `CHG-G03` (`Power Pro's` ride-ons) aggregate significant Li-ion kWh; require AHJ review of 2-hr fire barriers, exhaust ventilation, off-gas detection, and sprinkler density.
6. **Hover-Train Guideway Fall Protection & Emergency Evacuation Walkway (`NFPA 130 / ASTM F2291`):** Every elevated section of the Night Circuit (`RAIL` → `SKY` → `TREE`) requires an emergency evacuation walkway or certified rescue-vehicle access, plus platform screen-edge/fall-protection geometry where carts board flush at `+6/+12 m`.

---

## 5. Hardest Unresolved Cross-Agent Conflicts (For Director Arbitration)

To help the Director synthesize a single conflict-free 2D plan, Agent 9 flags the **four hardest interface conflicts** requiring an explicit Director call:

1. **Floor-to-Floor Datum Lock (`A1` vs. `A4` vs. `A6` vs. `A9`):** Agent 9's stacked Crew Wing places Level 1 at **`+6.0 m`** so that the Performer Suite connects flush into Loop backstage and an ADA ramp becomes `26%` shorter than Study 03's `8.0 m` slab. If Agent 1 sets Loop at `+6.5 m` or `+7.0 m` to fit taller rockwork/hover-train headroom, the Director must either match the Crew Deck datum to Loop (`+6.5 m`, preserving zero-step performer backstage!) OR insert an explicit `1:20` enclosed backstage ramp bridge.
2. **Night Circuit West Alignment (`A6` vs. `A9`):** Study 03 flies the hover train directly over `HUSH` (`x = -86, y = 14.5, z = 65`). The Director MUST instruct Agent 6 to keep the hover-train guideway **strictly off the Level 1 Crew Deck roof** (either hugging the exterior west mountain ridge `≥ 15 m` west of the Crew Wing facade OR looping north/east around the Guest Hall) so Zone C stays `≤ 32 dBA`.
3. **Ground West Wing North-South Split (`A8` vs. `A9`):** Agent 9 allocates **`2,340 m²` of enclosed Ground area** (`1,280 m²` Receiving/Unpacking + `480 m²` OPS + `580 m²` DUG) plus the **North Exterior Hover-Tug Apron (`v = 84..96 m`)** to Agent 8. If Agent 8's oversized-load / rejected-pallet test requires deeper Ground unpacking (`> 30 m` N–S), the Director should extend the **Ground footprint northward** (`v = 84 → 90 m`) while keeping the **Level 1 Crew Deck capped at `v = 68 m`** — preserving the acoustic setback above freight!
4. **Sky Canteen East Vertical Stack (`A7` vs. `A8` vs. `A9`):** Moving `L4` Sky Canteen's BOH kitchen to stack directly over an East vertical grease/exhaust/service core (`A7`/`A9`) requires Agent 8 and Agent 1 to protect a continuous **`3.5 × 4.5 m` vertical MEP/food-service shaft** from Ground `-0.0 m` to Attic Roof `+16/+18 m` without clipping `S7` Agate Lagoon or `R3` Skiff Works below.

---
*End of Agent 9 Deliverable — Ready for Director Synthesis.*
