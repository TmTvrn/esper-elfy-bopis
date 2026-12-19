# Wonder Wheel Walkable Biome Floor Redesign Proposal (Issue #13)

> **Status:** Planning only — docs-only branch (`neon/floor-redesign-plan` from `origin/main` @ `6026f1be`)  
> **Owner:** Cloud Neon Floor Design Lead & Research / Audit / Architecture Team  
> **Scope:** Complete audit of the existing Wonder Wheel floor (`art-source/shelf-atlas/display-lab/floor/play.js`, placement modules, `game/data/layout`, `coordination/vendor/queue/progress.tsv`), primary-source themed-environment & empirical wayfinding research, two genuinely distinct scaled walkable biome master plans coordinated with [Issue #12 performance constraints](https://github.com/TmTvrn/esper-elfy-bopis/blob/neon/perf-overhaul-plan/docs/plans/explore-performance-overhaul.md), sculptural architecture in plan & section, bidirectional eye-level reveals, playability/accessibility feasibility, and a phased first prototype stretch. Zero changes to the live floor or existing assets.  
> **Related:** [Issue #13](https://github.com/TmTvrn/esper-elfy-bopis/issues/13) · [Performance Overhaul Plan #12](https://github.com/TmTvrn/esper-elfy-bopis/issues/12) · [Checkout Density #14](https://github.com/TmTvrn/esper-elfy-bopis/issues/14) · [Independent Review #15](https://github.com/TmTvrn/esper-elfy-bopis/issues/15) · [Team idea log](../bopis-idea-checklist.md#team-idea-log) · [Remodel notes](../bopis-floor-plan-revisions.md)

> **Labeling Convention:** Throughout this proposal, **[Observed in Code/Data]** and **[Documented Practice / Empirical Evidence]** are separated explicitly from **[Hypothesis]** and **[Proposal / Recommendation]**.

---

## Executive Summary

Steven wants walking through the Wonder Wheel to feel like an **immersive, original alien destination** — uniting the narrative craft of Disney's Animal Kingdom and the enveloping overhead magic of Rainforest Cafe without Earth animals, sensory-assault traps, or sacrificing BOPIS speed and order-picking clarity.

Our read-only baseline audit (`6026f1be`) found that the current `60 × 46 m × 3-level` floor (`47` bays, `38` walls, `14` islands, `68` feature modules, `214/214` `progress.tsv` jobs) has **14 major stranded product splits** (up to `149.2 m` walked across 2 floors), **`180 m` / `138 m` of unbroken flat perimeter walls**, **`27–41 m` opaque gondola fences** hiding rear feature walls, **10 sub-cart pinch points (`0.30–0.99 m`, below the `1.39 m` cart turn diameter)**, and a **6-way Front-East funnel** plus live Star Post cart cross-traffic over `Stage 03` / `Pickup Counter`.

We present **two genuinely different, comparable-scale walkable biome master plans** engineered directly against Issue #12's hard rendering/streaming constraints (`≤ 18–22 m` general sightlines, `≥ 6.4 m` `opaqueBacks` occluders, `≥ 1.1 m` solid atrium parapets + `0.8 m` dropped soffits, `≤ 4` draws / `≤ 2` atlases for the 50-vendor shared checkout aisle):

- **Plan A — "The Braided Ribbon" *(Recommended)*:** Continuous organic perimeter biome river (`3.6–4.8 m`) braided with a straight `3.2 m` **West Express Spine**, forward-visible `2.8 m` **Cross-Cuts**, **Dual Step-Free Through-Car Lifts** (East Lantern + West Compass), and mandatory `≥ 6.4 m` serpentine occlusion baffles. Cuts the 3-floor first visit from `546.1 m → 312 m` (`22 → 11` decisions), keeps `Order 4472` at `101.5 m` (`31.2 s` walk / `15.6 s` run vs. `44 s` clock), isolates the 3-stop dry pickup (`82 m`), and delivers organic Rainforest-Cafe biome spillover with the lowest refactor risk onto `plan.js`.
- **Plan B — "The Star-Hub Constellation":** Octagonal central Wonder Wheel Sanctuary with sculpted `3.6–4.4 m` radial threshold portals into self-contained biome worlds, outer `3.2 m` Discovery Bridges, Twin Atrium Lifts (`±6.35, 7.42`), and a dedicated `2.8 m` **SW BOPIS Express Ring**. Achieves the strongest native GPU occlusion (`≤ 1.5` biomes in frustum, `≤ 180–200` draws) and fastest targeted pickup/return trips (`96 m` Order 4472, `74 m` 3-stop, `92 m` return), trading away organic cross-biome spillover and requiring ~26 relocated gondolas.
- **First Walkable Prototype Stretch (Phase 1A):** **"Canopy to Crown" — Attic East** (`x ∈ [13.5, 29.98], z ∈ [0.5, 37.5], y = 10.8 m`: Little Wild Living Roof → Stillgrove Specimen House & Quiet Reading Room → Ravine Club Trail Threshold → `23 Hatchwood` Order 4472 target), with explicit numeric **Keep vs. Reject** gates before scaling to the full store.

---

## 1. Existing Floor & Merchandise Baseline Audit `[Observed in Code/Data]`

![Annotated Current Baseline Floor Audit](floor-redesign/current-floor-audit.svg)

### 1.1 Hard Spatial Envelope & Engine Constants (`floor/plan.js`, `hall.js`, `curve.js`, `levels.js`)
- **Footprint:** `60.0 × 46.0 m` (`x ∈ [-30, +30]`, `z ∈ [0, 46]`), 3 levels (`STEP = 5.40 m`: `▲ Station y = 0.0 m`, `● Loop y = 5.4 m`, `◆ Attic y = 10.8 m`; clear soffits `4.91 m` on L1/L2, barrel vault `18.65 m` / `7.85 m` clear on L3), `7,416 m²` indoor sales slab + `226.8 m²` upper West Galleries (`Abyss Club`, `Palace Charms`) + `920 m²` West Crew Wing (`x ∈ [-50, -30]`).
- **Central Atrium Void:** `21.60 × 20.00 m` (`x ∈ [-10.8, +10.8], z ∈ [6, 26]`, `432 m²`) framing the `12.5 m`-tall **Wonder Wheel** (`(0, 0, 20)`, `R = 5.31 m` outer tread, collision `11.3 × 5.0 × 12.5 m`) and overhead **Roof Wheel Express** (`y = 14.55 m`).
- **Vertical Circulation:**
  - **Curved U-Ramps (Wheel Promenade):** `2.70 m` wide, `24.09 m` horizontal run/leg, **`22.42%` avg / `24.58%` inner grade** (fast game climb, **not** step-free or cart-friendly; a true `1:12` ramp rising `5.4 m` requires `73.8 m` incl. landings — exceeding the `46 m` hall depth!).
  - **Lantern Lift:** `(6.35, 7.42)`, `1.60 m` door, through-car, Explore-only today.
  - **Lockstep Freight Lift** *(replaced former Scarab crest at `dcfee6f` to honor no-Earth-animals rule, `0.000 m` relief intrusion)*: `(-31.9, 44.2)`, `3.10 × 2.80 m` cab, `2.40 m` door.
- **Merchandise Scale:** **47 bays** (`1,714` unique bay SKUs / `6,431` non-dup front packs; `1,242` catalog stock items), **38 walls**, **14 islands**, **17 endcaps**, **26 rear displays**, **2 play tables**, **68 feature modules**, **214/214** `progress.tsv` jobs (`70` L1, `52` L2, `92` L3), plus reconciled **27 departments** in `game/data/layout/` (`80 × 50 m` single-floor graybox).
- **Clearance Envelopes:** Player `0.50 × 0.50 × 1.80 m` (`3.25 / 6.50 m/s`; eye `1.62–1.65 m` standing, `0.95 m` cart); Shopper cart `0.70 × 1.20 m` (**`1.39 m` swept turn diameter** → `≥ 1.60 m` buffered turn, `≥ 2.40 m` two-way passing, `≥ 2.80 m` browse + pass).

### 1.2 Fourteen Stranded Product Splits (`floorPlanner()` Walked Distances)

| # | Play Family | Split Locations | Walked Distance | Floor Δ |
| :-: | :--- | :--- | ---: | :-: |
| 1 | **Hidden Workshop + Dark Collectibles + Latch** | Mike's Arch (L1 SW) ↔ Cabinet 13 (L2 SW) ↔ Matt's Latch/Lockworks (L3 S) | **110.5–149.2 m** | 1–2 |
| 2 | **Music & Echo Pulse** | Echo Pulse Drums (L1 S) ↔ 17 Try Me (L1 W) ↔ Echo Pulse Lamp (L3 NE) | **26.3–117.7 m** | 0–2 |
| 3 | **Soft Play & Pillow Forts** | Cozy Construct (L1 W) ↔ Pogoform & Pillow Forts (L3 NE) | **> 115 m** | 2 |
| 4 | **Plants, Garden & Outdoors** | Little Wild / Stillgrove (L3 NE) ↔ Adventure/Ravine Club (L2 NE) ↔ 23 Hatchwood (L3 S) ↔ Packier Pack (L3 Dress Circle) | **41.5–102.4 m** | 0–1 |
| 5 | **Wind-Up / Clockwork** | 32 Wind-up Wonders (L1 E) ↔ Windwonder Island & Wall (L2 W/SW) | **> 95 m** | 1 |
| 6 | **Food Hall & Snack Market** | Tasting Counter (Chromabyte) & Snack Express (L1 E) ↔ Sprout Riot/Daily Pour/Melt House (L2 E) & Six Spoons/Rootkind dip (L2 W) | **61.9–65.6 m** | 1 |
| 7 | **Water, Bath & Abyss** | Discovery Lab / Bubbleworks (L1 W) ↔ Splashworks / Boatyard / SipZip (L1 E); Abyss Club (L2 Far W) ↔ Wreck Divers (L2 SE) | **50.8–57.6 m+** | 0–1 |
| 8 | **Ride-Ons & Vehicles** | Motor Pool / Veyr / Trail Deck (L1 NE) ↔ Glide Bay / Zoomkin (L1 SE); Bolt Crew Salvage (L1 E) ↔ Mobile Mechanic (L1 SW) | **46.7–54.0 m** | 0 |
| 9 | **Video Games & Power Bay / Electronics** | Video Games / Consoles / Handhelds (L2 W) ↔ Power Bay / ChargePoint (L2 S) ↔ 12 Electronics (L2 E) | **31.2–51.6 m** | 0 |
| 10 | **Goo / Slime (3-way L1 split)** | Gloop Lab Island & Gunkworks (L1 W) ↔ Gloop Lab Wall / Sludge Wink / Monster Maker (L1 E rear) | **41.5 m** | 0 |
| 11 | **Arts, Crafts & Paints** | 15 Crafts / Ink Parade Wall (L1 SW) ↔ Ink Parade Island (L1 C) ↔ Coatroom / Waxworks paints behind Vinyl Vault (L2) | **30–100+ m** | 0–2 |
| 12 | **Afterlight / Soft Studio / Moon Buddies** | Centerpieces split cross-wing from matching walls on L3 | **30–55 m** | 0 |
| 13 | **Palace Charms** | Charm Bar Island (L3 W) ↔ Jewel Stair Gallery (L3 Far W annex) | **> 38 m** | 0 |
| 14 | **Garden Crammed Inside Plush** | 13 stops (Stillgrove, Little Wild, Pogoform, Reading Room) stacked inside Bays 40 & 43 Plush corner | Overcrowded | 0 |

### 1.3 Spatial Defects vs. Spaces Worth Saving
- **Defects Observed:** `60 m × 3` (`180 m`) unbroken rear walls, `46 m × 3` (`138 m`) unbroken east walls, `27.2–41.4 m` opaque rear gondola fences hiding 18 feature walls; **10 sub-cart pinches** (`0.30 m` Lift–Ramp 01, `0.55–0.72 m` Lift–Bolt Crew, `0.61 m` Moonmilk–Chimepuff, `0.76 m` Snack Express–Restroom, `0.83 m` Orchard Dragons–Column, `0.84 m` × 3 between Attic bays 45/23/19/44, `0.85 m` Pickup–Stage 03, **`0.92 m`** Bay 14–Flick Table, **`0.99 m`** Bay 22–Canal Table, `0.99 m` Windwonder–Column); dead-end West Galleries (`Abyss Club`, `Palace Charms`); Front-West `Star Post` outbound carts (`cartZ = 2.62`) crossing `Stage 03`, `Pickup Counter`, and `Main Doors`; Front-East 6-way collision funnel; zero Zoomkin ride-on loop room.
- **Spaces Worth Saving (`PICKUP.md` 87/100 baseline):** Wonder Wheel centerpiece + Roof Wheel Express + Ollo + Luna Line; Glass Lantern Lift + realistic BOH Holding Room & SweepVolt SV-42 recess + Lockstep Freight Lift; working Little Wild canopy (`garden-canopy.js`) and Mike's slate portal (`workshop-passage.js`) prototypes; Star Post shared snack shelf & Folds porters; tactile micro-playables (Patchbay, Canal Races, Salvage Yard, Cabinet 13/Jawbox, Chimepuff, Wander Stage, Loopworks); compact ground-floor 3-stop pickup pocket.

### 1.4 Department & Biome Adjacency Matrix (`[Design Proposal]`)

**Legend:** `++` Must be adjacent / direct sightline · `+` Helpful transition · `0` Neutral · `−` Keep separated · `××` Hard separation (traffic/theme conflict)

| Biome / Hub | 1. Atrium | 2. Living Canopy | 3. Soft Haven | 4. Fashion/Story | 5. Wonder Works | 6. Velocity/Rides | 7. Cold/Splash | 8. Arcade/Music | 9. Shadow/Goo | 10. Food Hall | 11. Checkout 50 | 12. BOPIS/Crew |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **1. Arrival & Atrium** | — | `+` | `+` | `+` | `++` | `+` | `+` | `+` | `−` | `++` | `++` | `++` |
| **2. Living Canopy** (Little Wild, Stillgrove, Hatchwood, Ravine) | `+` | — | `++` | `+` | `+` | `0` | `++` | `−` | `+` | `+` | `0` | `0` |
| **3. Soft Haven** (Plush, Pogoform, Pillow Forts, Cozy Construct) | `+` | `++` | — | `++` | `−` | `××` | `−` | `−` | `−` | `+` | `0` | `0` |
| **4. Fashion & Story Court** (Dolls, Odd Orchid, Charms, Crafts) | `+` | `+` | `++` | — | `0` | `−` | `0` | `+` | `+` | `+` | `+` | `0` |
| **5. Wonder Works** (Bolt Crew, Bricks, Science, Robots, Clockwork) | `++` | `+` | `−` | `0` | — | `++` | `+` | `+` | `++` | `0` | `0` | `+` |
| **6. Velocity Track** (Motor Pool, Veyr, Zoomkin Oval, Orbit League) | `+` | `0` | `××` | `−` | `++` | — | `+` | `+` | `0` | `××` | `××` | `××` |
| **7. Cold Snap & Splash** (Frostbound, Splashworks, Bubbleform, Abyss) | `+` | `++` | `−` | `0` | `+` | `+` | — | `0` | `+` | `0` | `−` | `+` |
| **8. Arcade & Soundstage** (Video Games, Power Bay, Patchbay, Stage) | `+` | `−` | `−` | `+` | `+` | `+` | `0` | — | `+` | `+` | `0` | `0` |
| **9. Shadow Workshop & Goo** (Mike's Arch, Riftwick, Cab 13, Goo, Latch) | `−` | `+` | `−` | `+` | `++` | `0` | `+` | `+` | — | `−` | `−` | `0` |
| **10. Food Hall & Market** (Sprout→Melt→Pour, Moonmilk, Six Spoons) | `++` | `+` | `+` | `+` | `0` | `××` | `0` | `+` | `−` | — | `+` | `××` |
| **11. Checkout (Star Post + 50-Vendor Aisle)** | `++` | `0` | `0` | `+` | `0` | `××` | `−` | `0` | `−` | `+` | — | `−` |
| **12. BOPIS Pickup, Holding & Crew** | `++` | `0` | `0` | `0` | `+` | `××` | `+` | `0` | `0` | `××` | `−` | — |

### 1.5 Current-to-Proposed Home Mapping (All 47 Bays + 27 Graybox Depts + Services)

| Proposed Home (7 Biomes + Hub + Market/BOPIS) | Shopper Intent | Reunited Display Lab Bays & Features (Current → Target Floor) | WebGPU Graybox Equiv. |
| :--- | :--- | :--- | :--- |
| **Hub · Wonder Wheel Atrium** | Orient & choose vertical path | Entrance spine, Wonder Wheel, Ollo, Roof Wheel Express, Dual Lifts, Curved U-Promenade (`L0–L2`) | Entrance, Center Court, Front Features |
| **B1 · Little Wild Living Roof, Stillgrove, Ravine & Soft-Play** | Grow, hike, furnish calm rooms, soft fort play | `23 Hatchwood` (`L3`), `37 Adventure Club` (`L2→L2/Attic`), `18, 40–43` Plush (`L3`), `Cozy Construct` (`L1→L2/Attic!`), `Little Wild` canopy, `Stillgrove` (6 stops + Reading Room), `Ravine Club / Field Club`, `Packier` (out of Dress Circle), `Pogoform`, `Pillow Forts`, `Soft Studio` unified | Bugs & Gardens, Explorers, Plush, Baby & Toddler, Bedroom Showroom |
| **B2 · Cold Snap Ice Portal & Meltwater Cove** | Arctic play, splash, bubbles, chilled novelties | `Frostbound`, `Icebox`, `Frostfire`, `Splashworks` / `Canal Races` / `Boatyard` / `SipZip`, `31 Bubbleworks` + `Bubbleform`, `21 Discovery Lab`, `30 Tumble Yard`, `Wreck Divers` (`L0 East`, plus `Abyss Club` linked cleanly) | Ocean & Bath |
| **B3 · Basalt Workshop, Sky Forge & Clockwork Reef** | Hidden tunnel, build, invent, rescue, science | `Mike's Hidden Workshop`, `Deep Glow`, `Riftwick`, `Sky Forge`, `29 Little Inventors` (`Gearbench`), `22 Build & Rescue` (`Bolt Crew Salvage`), `13 Model Kits`, `14 Building Sets`, `16 Science`, `27 Brickworks`, `28 Marble Falls`, `03 Playsets`, `Matt's Latch` (`L3→L0!`), `05 Robots`, `32 Wind-up` + `Windwonder` unified (`L0 Rear-W / L1 Rear`) | Building, Trains, Construction, Workshop, Science, Dinosaurs, Sky |
| **B4 · Bioluminescent Goo Terrace** | Pump, mix, stretch slime & vinyl oddities | `Gunkworks`, `Gloop Lab` (unified island + wall!), `Slime Division`, `Sludge Wink` (`L1 E→W`), `Monster Maker`, `Black Lagoon`, `38 Vinyl Vault`, `04 Soft Vinyl`, `39 Odd Squad`, `Blockhead Bullies` (`L0 West-Mid`, stepping directly out of Basalt Workshop) | Gloop Lab, Mystery & Spy |
| **B5 · Split Grins Zipper-Arch & Odd Orchid Fashion Arcade** | Nocturnal dolls/theater, fashion, scents, charms, crafts | `20 Collectors`, `Cabinet 13` / `Split Grins` (`Mab Milktooth`), `Jawbox Theater`, `06 Fashion Dolls`, `07 Mini Worlds`, `08 Accessories`, `46 Dress Circle` (`Odd Orchid` 19.5 m runway + `Bohemian Blends`), `47 Little Homes`, `Afterlight` unified, `Palace Charms` unified, `15 Crafts` / `Ink Parade` / `Coatroom` / `Waxworks` / `Solweft` (`L1 SW / L2 West`) | Fashion Dolls, Pretend Play, Costumes, Arts & Crafts |
| **B6 · Sky-Track Speedway, Ride-On Oval & Kinetic Arcade** | Live ride-ons, racing, video games, music, heroes | `Zoomkin` curbed `16 × 9.5 m` Test Oval, `Glide Bay`, `Power Pro's`, `25 Motor Pool` / `Veyr` Dark Bay, `26 Cloud Racers`, `Orbit League` (`L0 SE`); `01–02` Figures, `35 Hero Hall`, `36 Tiny Titans`, `09–12, 24, 33–34` Video Games/Consoles/Electronics + `Power Bay` (`ChargePoint`) reunited, `17 Try Me` / `Noise Parade` / `Patchbay` / `Aster Duet` (`L1`), `19, 44–45` Tabletop/Puzzles (`L2 Crown`) | Die-cast, Wheels & Sports, Video Games, Music, Games & Puzzles, Action Figures |
| **B7 · Star Post 50-Vendor Checkout, Food Row & BOPIS** | 50-maker impulse aisle, ordered food hall, fast pickup | `Star Post` 50-Vendor Shared Checkout (`L0 Front-W`), `Snack Express` + Family Restrooms/Stroller/Water (`L0 Front-E`), `Food Row` ordered `Sprout Riot + Jelly Milk → Melt House → The Daily Pour` + `Moonmilk / Six Spoons` (`L1 Front Balcony`), `Stage 03` / `Pickup Counter` / `Bay 03` / Crew Wing / `SweepVolt SV-42` / `Lockstep Freight Lift` (`L0 West Express Spine`) | Checkout, Candy, Cafeteria, Order Staging, Staff Corridor |

---

## 2. Primary-Source Themed Environment & Wayfinding Research

Every source below was verified directly during this session; **documented practice / empirical evidence** is separated from **practitioner hypotheses**.

### 2.1 Disney Imagineering & Disney's Animal Kingdom (DAK)
- **Citations:**
  - Joe Rohde, *Animal Kingdom 10th Anniversary Presentation* (Apr 23, 2008; Laughing Place archive, Apr 22, 2021): https://www.laughingplace.com/w/articles/2021/04/22/from-the-archives-joe-rohde-presentation-on-animal-kingdoms-10th-anniversary/
  - Joe Rohde, *Pre-Opening DAK Cast Lecture* (Jun 14, 1998; MousePlanet, Nov 28, 2018): https://mouseplanet.com/joe-rohde-the-philosophy-behind-dak-1998/6741/
  - Joe Rohde, *Welcome Home Podcast* timestamped transcript (`[0:00]`–`[56:22]`, Oct 5, 2026): https://welcomehomepodcast.co/epsode/interview-with-disney-legend-joe-rohde/
  - John Hench & Peggy Van Pelt, *Designing Disney* (Disney Editions, 2003, p. 108) & Jim Korkis, *Disney Design Insights From John Hench* (MousePlanet, Jul 19, 2017): https://mouseplanet.com/disney-design-insights-from-john-hench/6035/
  - *Inside the Magic* (Jul 16, 2026, *"The End of The Oasis Bottleneck"*): https://insidethemagic.net/2026/07/disney-changes-animal-kingdom-rope-drop-forcing-guests-to-adjust-their-strategy-for-the-park-rl1/
- **How It Works (`Documented Practice`):** Rohde treats theme as an underlying value system (*"not the fake wood detailing on the outside of a box"*), subordinating architecture to landscape, using a sharp **10-inch floor texture transition** at entry, **Harambe angular contrast** to make organic worlds feel wilder, **180° storyboards every 5 seconds of travel** + terrain berms to cap visible Safari trucks to 3–4, and diegetic signage (*"If something is in the land, the cause for it to exist must also be in the land"*, `[0:00]`). John Hench pairs tall visual magnets (**"weenies"**) with **reassurance** (open staging, hub-and-spoke validated by WDW mainframe guest-flow modeling, film cross-dissolves, and **binary two-choice intersections** to avoid World's Fair sensory exhaustion).
- **Evidence vs. Failures:** Operational evidence proves open hubs prevent entry congestion while DAK's narrow curving Oasis choked morning traffic so severely Disney relocated rope-drop holding to Discovery Island in 2026; over-engineered kinetic setpieces risk permanent failure debt (Expedition Everest's stationary Yeti, Rohde `[5:52]`–`[8:49]`). Delayed-orientation "constant curve" is a **practitioner hypothesis** that harms task-driven pickers if applied to primary circulation.
- **Wonder Wheel Adaptation & Test:** Put BOPIS order picking on **Hench's reassurance spine** (straight, bright, binary choices, tall Wonder Wheel "weenies") and reserve **Rohde's compression-and-reveal** strictly for **off-spine biome pockets** (Basalt Workshop, Stillgrove terrace) with bright bypasses. *Test:* Timed dual-mission walkthrough (N ≥ 12) verifying Order 4472 ≤ 1 wrong turn and ≥ 65% unprompted explorer detours toward tall biome weenies.

### 2.2 Rainforest Cafe
- **Citations:**
  - Rainforest Cafe official brand & sensory-warning page: https://www.rainforestcafe.com/themed-restaurant/ (*"Our storms include flashing lights and loud thunder sounds, which may cause discomfort for guests with photosensitive epilepsy or sensory sensitivities."*)
  - Michael Fickes, *"All or Nothing at the Rainforest Cafe,"* *Retail Store Image* (Mar 1995, pp. 45–51): https://schusslercreative.com/documents/95.03-RetailStoreImagelowrez.pdf (13,800 sq ft, 60% dining / 40% retail, 2,000 SKUs, 140-ft open frontage, 7,500 sq ft sculpted concrete, 12-ft banyan canopy + equatorial sky clearing, 5,500-gal aquarium portal, acid-stained floor, *"often making children cry. At first."*).
  - Rainforest Cafe & National Autism Association, *"Silence in the Rainforest Breakfast"* (Sep 21, 2024): https://www.rainforestcafe.com/event/silence-in-the-rainforest/
  - Atlas Obscura (May 17, 2016): https://www.atlasobscura.com/articles/the-true-story-of-the-rainforest-cafe-is-even-wilder-than-you-thought; plus visitor dim-lighting menu-legibility & sensory-overload critiques (Disney Food Blog, Oct 2025; NewsBreak, May 2026; Typically Twitterpated, Aug 2026).
- **Evidence vs. Failures:** Trade figures confirm walk-under canopies + open frontage drive strong draw (\$7.8M/yr opening run rate in 13,800 sq ft), **but** forced 20–30 min room-wide strobe/thunder loops demonstrably exclude autistic/photosensitive guests, dim canopies make labels/menus hard to read, spilling floor roots create trip hazards, and routing diners through Retail Village chokes merchandise aisles.
- **Wonder Wheel Adaptation & Test:** Strictly separate **flush/cutaway floor roots (`0 mm` intrusion)** from **overhead canopy (`≥ 2.40 m` / `80 in+` clear)** with a central sky clearing; add dedicated **100–300 lux neutral-white shelf task lighting** under every mood-lit canopy; replace forced storms with **localized, zero-flash (`0 Hz` / `< 0.2 Hz` drift) opt-in phenomena** (dry behind-glass Tom Neff misting alcove); keep Food Row queues off retail/pickup lanes. *Test:* Canopy + dark-corner legibility & camera-clipping audit (`≥ 95%` label accuracy in `≤ 1.5 s`, `0%` canopy clip, `≥ 4.0/5` wonder score with audio muted + reduced motion ON).

### 2.3 Independent Precedent 1 — Meow Wolf's Omega Mart (Las Vegas)
- **Citations:**
  - *Los Angeles Times* (Aug 8, 2020): https://www.latimes.com/entertainment-arts/story/2020-08-08/how-meow-wolf-las-vegas-reshape-themed-entertainment (Emily Montoya, Corvas Brinkerhoff, Spencer Olsen); Blooloop (Mar 11, 2026): https://blooloop.com/brands-ip/in-depth/meow-wolf-immersive-art/ (52,000 sq ft, 60 environments, 325 artists, 1,000,007 Year-1 visitors); Vince Kadlubek, Future of StoryTelling (Apr 14, 2021): https://www.youtube.com/watch?v=ugnBoRnsve8.
  - Meow Wolf IBCCES **Certified Autism Center™** & Accessibility FAQs: https://meowwolf.com/blob/certified-autism-centers and https://faq.meowwolf.com/is-meow-wolf-accessible (flashing-light rooms behind clearly labeled doors, low-sensory quiet spaces, candid disclosure of 2nd-floor steps & narrow tunnels).
  - Independent UX reviews: Medium (Jan 2024) on single-user terminal bottlenecks; Sunshine Whispers (Nov 2026) on maze disorientation.
- **Wonder Wheel Adaptation & Test:** Use a readable store shell so zero tutorial is needed; **frame portals visibly from the spine with a direct sightline back out** (never hidden maze traps); enforce step-free `≥ 2.22 m` wide portals + a bright bypass; design playable demos (*Aster Duet / Calyx Orbit*, *Bolt Crew*) for multi-user 360° access; include a labeled calm respite (Stillgrove Quiet Reading Room). *Test:* 50-vendor findability (`≥ 90%` first-try pick accuracy, `≤ 8 s/item`) + `100%` of testers exiting Hidden Workshop to spine in `≤ 15 s` without backtracking.

### 2.4 Independent Precedent 2 — Empirical Wayfinding, Space Syntax & Accessibility Standards
- **Citations:**
  - Stephen Bitgood, *Ch. 17: Problems in Visitor Orientation & Circulation* (InformalScience PDF, pp. 155–165): https://informalscience.org/wp-content/uploads/2019/02/VSA-a0a1o7-a_5730.pdf; Bitgood & Dukes, *"Not Another Step! Economy of Movement"* (*Environment & Behavior*, 2006); Bitgood, *Museum Fatigue* (*Curator*/*Visitor Studies*, 2009).
  - Alan Penn, *"Space Syntax and Spatial Cognition"* (*Environment & Behavior* 35(1):30–65, 2003, via Centre for Conscious Design): https://theccd.org/spotlight-research/space-syntax-and-spatial-cognition-or-why-the-axial-line/; Penn & Batty on IKEA hidden-shortcut crush points (*The Guardian* / Resilience, Feb 17, 2005): https://www.resilience.org/stories/2005-02-17/crush-was-waiting-happen/; Space Syntax VGA "butt-brush" retail study (*IJRDM* 37(3):286–294, 2009): https://www.emerald.com/ijrdm/article/37/3/286/150376/Driving-sales-through-shoppers-sense-of-sound; Vilar et al. (2012/2014) VR proof that architectural affordances override contradicting signage.
  - **2010 ADA Standards** §§304.3.1 (`60 in / 1.525 m` turn circle), 307.2 (`≤ 4 in` protrusion between `27–80 in`), 307.4 (`≥ 80 in / 2.03 m` vertical clearance), 403.5 (`≥ 36 in` min / `60 in` passing): https://www.access-board.gov/ada/chapter/ch03/ · https://www.access-board.gov/ada/chapter/ch04/
  - **Smithsonian Guidelines for Accessible Exhibition Design** (pp. 6–31: `100–300 lux`, `≥ 70%` LRV contrast, `43–51 in` seated eye, multi-channel redundancy, explicit silent-interactive labels): https://www.sifacilities.si.edu/sites/default/files/Files/Accessibility/accessible-exhibition-design1.pdf
  - **W3C WCAG 2.2** SCs 2.2.2, 2.3.1 (`≤ 3` flashes/sec), 2.3.3 (`prefers-reduced-motion`): https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold
- **Empirical Takeaway:** Pedestrians optimize **economy of movement** and follow **topological sightlines over signage**. Hiding shortcuts (IKEA model) drives ~60–67% impulse spend **at the cost of crush points and goal-directed frustration**; making cross-shortcuts **forward-visible** supports both wandering explorers and fast BOPIS pickers. Alternating distinct material biomes prevents Bitgood's homogeneous museum fatigue.

---

## 3. Two Scaled Walkable Biome Layouts (Comparable `60 × 46 m × 3` Scale)

Both plans reunite 100% of the 14 stranded product splits into 7 coherent biomes, respect **100% of Issue #12's occlusion & 50-vendor checkout budgets**, enforce `≥ 2.40 m` canopy headroom (with `2.28 m` deliberate compression + `3.10 m` bright bypass solely inside the 3.1 m Basalt Workshop shutter), and deliver **100% step-free multi-floor access via dual through-car guest lifts** (keeping the `22.4%` Curved U-Promenade strictly as an optional fast game/scenic ramp).

### 3.1 Plan A — "The Braided Ribbon" *(Recommended)*

![Plan A — The Braided Ribbon](floor-redesign/plan-a-braided-ribbon.svg)

- **Topology:** Continuous winding `3.6–4.8 m` perimeter biome river braided with a straight `3.2 m` **West Express Spine** (`x = -13.0`), three forward-visible `2.8 m` **Cross-Cuts** per floor, and mandatory `≥ 6.4 m` `opaqueBacks` inflection baffles spaced every `16–20 m` (capping internal sightlines to `14–20 m` and max `2` visible biomes for #12!).
- **Vertical Access:** Curved U-Promenade (fast game race) + **East Lantern Lift** `(6.35, 7.42)` + **new West Compass Lift** `(-11.9, 25.4)` + Lockstep Freight Lift `(-31.9, 44.2)`.
- **Level Distribution:**
  - **L0 Station (`y = 0.0 m`):** Wonder Wheel Hub + Star Post **50-Vendor Shared Checkout** (`[-14.5, -5.5] × [4.2, 13.8]`, `2.6 m` queue + `1.8 m` bypass) + Snack Express & Restrooms (`[7.2, 18.0] × [0.2, 5.2]`) + West BOPIS Express Spine & 3-Stop Dry Pickup Pocket (`[-29.8, -12.0] × [0.5, 19.5]`) + **B2 Cold Snap & Meltwater Cove** (`[14.0, 29.9] × [6.0, 32.0]`, Ice Portal at `(22.0, 23.5)`) + **B6 Sky-Track Ride-On Test Oval** (`[3.0, 29.8] × [32.0, 45.8]`, `0.90 m` safety curb) + **B4 Bioluminescent Goo Terrace** (`[-29.8, -14.5] × [19.5, 29.5]`) + **B3 Basalt Seam Workshop, Riftwick, Sky Forge & Gearbench** (`[-29.8, -2.0] × [29.5, 45.8]`, `3.10 m` bright bypass on `-X`).
  - **L1 Loop (`y = 5.4 m`):** Front Balcony **Food Row** (`Sprout Riot + Jelly Milk → Melt House → The Daily Pour` East; `Moonmilk / Six Spoons` West; `2.2 m` queue + `2.4 m` pass) + **B6 Hero Hall, Kinetic Arcade, Video Games + ChargePoint & Patchbay** + **B3 Clockwork Reef & Vinyl Rear Rim** + **B5 Split Grins Zipper-Arch, Cabinet 13 & Jawbox** (`[-29.8, -14.0] × [24.0, 45.8]`, Zipper-Arch at `(-21.8, 24.5)`).
  - **L2 Attic (`y = 10.8 m`, `7.85 m` clear vault):** **B1 Little Wild Living Roof & Stillgrove Botanical Vault + Quiet Reading Room** (`[13.5, 29.9] × [0.5, 23.0]`) → thinning directly into **Ravine Club Trail** (`[13.5, 29.9] × [23.0, 37.0]`) → **Night Orchard Crown & `23 Hatchwood` Order 4472 Target** (`[-13.5, +13.5] × [26.5, 45.8]`) → **Soft-Play Meadow** (`Pogoform` + `Pillow Forts` + `Cozy Construct` reunited, `[-29.8, -13.5] × [22.0, 45.8]`) → **Odd Orchid `19.5 m` Fashion Runway, Bohemian Blends & Palace Charms** (`[-29.8, -12.5] × [0.5, 22.0]`).

### 3.2 Plan B — "The Star-Hub Constellation"

![Plan B — The Star-Hub Constellation](floor-redesign/plan-b-star-hub-constellation.svg)

- **Topology:** Octagonal **Wonder Wheel Sanctuary Atrium** (`[-13.5, +13.5] × [4.0, 28.5]`) ringed by sculpted `3.6–4.4 m` radial threshold portals (each with a `1.8 m` acoustic/visual baffle vestibule and `6.5–12.0 m` solid `opaqueBacks` flanking piers) opening into self-contained biome worlds linked by outer `3.2 m` **Discovery Bridges**, plus a dedicated `2.8 m` **SW BOPIS Express Ring** (`x ∈ [-29.6, -26.8]`).
- **Vertical Access:** Curved U-Promenade + **Twin Atrium Lifts** at `(±6.35, 7.42)` flanking the hub (Ollo centered at `(0, 11.2)`) + Lockstep Freight Lift.
- **Level Distribution:**
  - **L0 Station:** Sanctuary Hub + SW Star Post 50-Vendor Pavilion + SW BOPIS Express Ring + **W1 Cold Snap & Meltwater** (SE) + **W2 Sky-Track Ride-On Arena** (NE-Rear) + **W3 Basalt Workshop, Sky Forge & Goo Terrace** (NW-Rear).
  - **L1 Loop:** Front Balcony Food Row + **W4 Hero Hall & Clockwork** (East) + **W5 Games, ChargePoint & Patchbay** (West-Front) + **W6 Split Grins Zipper-Arch, Cabinet 13 & Jawbox** (NW-Rear).
  - **L2 Attic:** **W7 Little Wild Living Roof, Stillgrove, Quiet Room & Ravine Club** (East) + **Central Night Orchard Crown / `23 Hatchwood`** (Rear-Center) + **W8 Odd Orchid Runway & Soft-Play Meadow** (West).

### 3.3 Quantitative 4-Journey Comparison (`3.25 m/s` Walk / `6.50 m/s` Run)

| Journey | Current Baseline (`6026f1be`) | **Plan A — "Braided Ribbon"** | **Plan B — "Star-Hub Constellation"** | Winner & Tradeoff |
| :--- | :--- | :--- | :--- | :--- |
| **1. Curious First Visit** (full 3-floor tour + checkout) | `546.1 m` · `168 s` walk · `22` turns (`~18` dec.) | **`312 m` · `96 s` walk** (+`17 s` lifts) · **`11` decisions** | `278 m` outer / `345 m` hub · **`8` hub decisions** | **Plan A** for unfolding Rainforest-Cafe flow; **Plan B** for low-decision hub picking. |
| **2. Timed Order 4472** (`44 s` shelf clock to `23 Hatchwood`) | `99.8 m` to shelf (`30.7 s` walk / `15.4 s` run); `223.5 m` total | `101.5 m` to shelf (**`31.2 s`** walk / **`15.6 s`** run); `206 m` total · `5` dec. | **`96.0 m`** to shelf (**`29.5 s`** walk / **`14.8 s`** run); **`194 m`** total · **`4` dec.** *(or `32.5 s` step-free via West Lift)* | Both comfortably beat the `44 s` clock (`+12.8–14.5 s` walk margin); **Plan B** is `1.7 s` quicker. |
| **3. 3-Stop Dry Pickup** (Rill 4472 ground floor) | `52.3 m` (`16.1 s`) — *crosses Star Post `cartZ=2.62`* | `82 m` (`25.2 s`) · `4` dec. — *100% separated from checkout/food/rides* | **`74 m`** (`22.8 s`) · **`3` dec.** — *dedicated SW BOPIS Ring* | **Plan B** (`-8 m`); both eliminate all checkout/food/ride conflicts. |
| **4. Repeat Return Trip** (targeted biome → checkout → exit) | `194.7 m` (L2 Games→L1 Star Post `74.3 m` ramp backtrack) | `112 m` (`34.5 s`) · `4` dec. *(West Compass Lift + cross-cuts)* | **`92 m`** (`28.3 s`) · **`3` dec.** | **Plan B** (`-20 m`) on point-to-point returns; both slash baseline backtrack by `42–53%`. |
| **Issue #12 GPU / Occlusion Isolation** | Poor (`40–58 m` runs, `600–1,100+` draws) | Good (`14–20 m`, `≤ 2` biomes, `≤ 250` draws **with enforced baffles**) | **Best** (`13.5–18 m`, `≤ 1.5` biomes, `≤ 200` draws natively) | **Plan B** natively; **Plan A** passes cleanly when `≥ 6.4 m` baffles are enforced. |
| **Refactor Risk onto `plan.js`** | Baseline | **Low–Medium** (reuses spine, lifts & perimeter envelopes) | **High** (~26 relocated gondolas + new radial walls) | **Plan A** by a wide margin. |

---

## 4. Sculptural Architecture, Cross-Sections & Bidirectional Eye-Level Reveals

![Architectural Cross-Sections & Bidirectional Eye-Level Reveals](floor-redesign/sections-and-reveals.svg)

Every biome replaces flat walls with **5 shared sculptural devices** (sculpted alcoves, occupied demo niches, `≥ 2.40 m` overhead canopies, walk-through landmarks, and `0 mm`-step floor inlays) creating **3-layer depth** (*Near `0–4 m` · Mid `4–14 m` · Distant `14–28 m`*), plus building realism (**RH HVAC** clean manufacturer plates on Station West service wall & Attic Little Wild hatch; **Power Pro's** charging dock emblem at Glide Bay; **SweepVolt SV-42** crew scrub recess at `(-33.6, 0, 21.4)` with subtle drying sheen).

### 4.1 Seven Wonder Wheel Biomes & Sound-Off / Reduced-Motion Parity

| Biome | Signature Architecture & Section Clearances | Palette, Lighting & Interactive Product Moment | What Stays Magical With Sound & Motion OFF |
| :--- | :--- | :--- | :--- |
| **B1 · Little Wild's Living Roof** *(Required)* | Arched cypress-and-brass vault (`y = 3.91–5.94 m`), hanging articulated lantern seed pods (`≥ 3.40 m` clear), flush glass cutaway root plinth (`0.19–0.65 m`), dry-glass Tom Neff misting alcove, thinning into wind-bent Ravine Club trail flora. | Deep cypress, antique brass, terracotta, saffron; `3200 K` dappled morning key + `4000 K` crisp label strips. Turn **Stillgrove** brass collars, unfurl **Plant Room** sprout, trigger dry misting tile, spot matching seed patch on **Ravine Club** pack. | Structural rib vault, static baked dappled floor pools, cutaway pale roots beneath `Stem & Soil`, open seed-pod glow kernels, and 1:1 scale echo to tabletop bonsai bowl. |
| **B2 · Cold Snap's Ice Portal** *(Required)* | Asymmetric faceted crystalline arch (`3.60–3.80 m` wide × `3.20 m` crown, `35°` beveled jambs, night-slate scuff kickplates, icicles strictly `≥ 2.55 m`) bridging **Frostbound** snowcat cave into **Splashworks** wave arches. | Glacial ice, backlit milk-ice, safety-tangerine snowcat, Casteel **Bubble Gel** (`SipZip`) & **Inflatable Vinyl** (`TumbleTub`); `6000 K` ice facets + `4000 K` shelf strips. Lift **Isolde Coldfire** / **Thunderbud**, follow meltwater floor inlay to **SipZip** & **3 Aces** targets. | Multi-faceted parallax specular shimmer as player walks (zero shader animation needed!), layered snow-ridge silhouettes, vivid tangerine-on-ice contrast. |
| **B3 · Level Basalt Workshop With Light in the Seams** *(Required)* | **Exact `0 mm`-step honed volcanic basalt pavers** inlaid with flush `14 mm` amber/copper luminous resin seams → fractured charcoal slate & 4-pane amber **Mike's Garage Door** (`2.22 m` wide × `2.28 m` headroom, parallel **`3.10 m` bright bypass**!) → recessed `Dream Works` mine & miniature `Matt's Latch` wall alcoves (`0 mm` aisle intrusion) → `4.92 m` **Riftwick / Sky Forge / Gearbench** reveal. | Honed basalt `#181a24`, hammered copper, incandescent amber seams, **Renewal Slow Lava**, **Sector 13**, **Bedrock Ivory Mechanics**; raking `2700 K` slate sconces opening to `4500 K` museum-white gallery wash. Solve **Riftwick** 4-dial mountain lock, crack **Deep Glow** geode, pull toy-scale **Latch** shutter. | Blazing amber basalt veins, dramatic `4.92 → 2.28 → 4.92 m` compression-release geometry, fractured slate relief, and static backlit alcoves. |
| **B4 · Bioluminescent Goo Terrace** *(Fresh)* | Translucent double-layered lime-over-violet resin canopy fold (`y = 2.85–4.45 m`) over terraced cylindrical lab plinths (`Gunkworks` raised to ergonomic `0.76 m` demo ledge with stock at `0.20–0.68 m`, `Gloop Lab` twin wells + `0.85 m` child step-in bay). | Plum, ultraviolet, neon slime-lime, Casteel **Slime Over Slime** (`Slime Division`), **Liquid Chrome** (`Black Lagoon`), **BlobLight** columns; `4200 K` shelf task beams. Pump **Bubblepox**, pop wet slime vs. pour dry beads (**Sludge Wink**). | Glossy chrome tins vs. frosted translucent slime lids, sculpted frozen drips framing upturned jar silhouettes, crisp bounce color. |
| **B5 · Split Grins Zipper-Arch & Odd Orchid Runway** *(Fresh)* | Walk-through `3.40 × 3.10 m` brass-and-glowing-enamel **Zipper-Tooth Arch** (`≥ 2.75 m` teeth) framing **Cabinet 13** velvet proscenium (13 rubies, **Mab Milktooth** on `2.26 m` plinth) & **Jawbox**, paired across a `2.0 m` eye-reset mat with the bright `19.5 m` **Odd Orchid** portrait runway & **Bohemian Blends** arcade. | Deep plum velvet, antique brass, glowing-fang lime vs. sunlit cream/sunset magenta; `4000 K` neutral shelf strips. Compare **Mab** in blister vs. carton at identical scale; browse **Bohemian Blends** prismatic clasps & **Common Scent**. | Architectural parted zipper silhouette, theatrical ruby proscenium depth, crisp illuminated portrait gallery vista. |
| **B6 · Sky-Track Kinetic Canopy & Ride-On Oval** *(Fresh)* | Suspended tubular sky-track (`≥ 3.60 m` clear) hovering over an enclosed `16 × 9.5 m` curbed (`0.90 m`) **Zoomkin / Glide Bay** test oval, dimmed **Veyr** twin-headlight bay, **Power Pro's** dock, and Loop **Video Games + ChargePoint + Patchbay** studio. | Matte slate track, signal-lime/copper track accents, warm brass speedway trims. Mount & bank **Zoomkin**, verify **Veyr**'s two pools of light, co-play 360° **Aster Duet / Calyx Orbit** & **Patchbay**. | Strong suspended sky-track silhouette, curbed track banking graphics, paired twin headlamp pools in the Veyr alcove. |
| **B7 · Star Post Winged-Parcel Canopy & 50-Vendor Checkout** *(Shared Shelf Test #14)* | One sculpted brass-and-enamel **Winged-Parcel Canopy** (`y = 2.85–3.95 m`) unifying a `9.0 m` dual-facing impulse run (`2 × 4.5 m` banks × 3 tiers = 48 bays + 2 `Sunpogo` chilled endcaps = **50 distinct makers** in `21.66 m²` incl. `2.60 m` queue = **`2.31 unique vendors/m²`** vs. `1.86` baseline, saving **`~248 m²`** vs. 50 kiosks!) + `1.80 m` external pass-through bypass. | Postal brass, warm ivory, hanging wax-seal category lanterns (`CRUNCH · SWEET · PUFF · BAKED · CHILLED`), `0.45 m` bays with `0.05 m` brass divider fins & `36 mm` price rails; **≤ 2 shared `2048²` atlases & ≤ 4 draws (#12!)**. | Unified postal canopy frame, rhythmic jewel-box patchwork of 50 crisp wrappers under neutral task light, parked Folds porters. |

### 4.2 Bidirectional Eye-Level Reveal Summary (`1.62 m` Standing & `0.95 m` Cart Height)
All 5 key transitions (see `sections-and-reveals.svg` panel E) were checked in **both directions (`A → B` and `B → A`)** at **both `1.62 m` standing and `0.95 m` cart height**:
1. **Attic Cross-Aisle ↔ Little Wild Living Roof ↔ Ravine Club:** Outbound cart eye (`0.95 m`) aligns directly with cutaway pale roots & lower seed trays while pods stay `≥ 2.45 m` above camera; return (`B → A`) matches stitched Ravine Club seed patch to overhead pod with Wonder Wheel upper rim visible through NW gap.
2. **Splashworks ↔ Cold Snap Ice Portal ↔ Frostbound:** Outbound frames tangerine snowcat inside `3.60 × 3.20 m` backlit milk-ice facets (`35°` beveled jambs, icicles `≥ 2.55 m`); return bursts back into warm teal Splashworks & front sunlit windows.
3. **Bright Bypass ↔ Level Basalt Workshop ↔ Riftwick & Goo:** Outbound cart eye follows `0 mm` amber basalt veins directly into `Dream Works` mine alcove (`y = 0.84–1.52 m`) while parallel `3.10 m` bright bypass stays visible left; return (`B → A`) aligns miniature `Latch` door (`y = 0.74–1.69 m`) with sunlit Goo canopy & mint Express Spine stripe beyond (`980 mm` east pier bevel guarantees zero blind exit).
4. **Odd Orchid Runway ↔ Split Grins Zipper-Arch ↔ Cabinet 13:** Outbound crosses a `2.0 m` neutral mat into brass zipper pull-tab at child reach and lit Mab cartons; return opens straight onto `19.5 m` sunlit Odd Orchid runway & atrium Wheel.
5. **Wonder Wheel Atrium ↔ Star Post 50-Vendor Canopy ↔ Luna Line Exit:** Outbound puts middle impulse tier (`y = 0.92 m`) dead-level with cart camera (`0.95 m`), brass divider fins preventing visual smear across 50 makers; return frames `12.5 m` Wonder Wheel through the Winged-Parcel Canopy completely clear of `Stage 03 → Bay 03` pickup runners.

---

## 5. Playability, Accessibility, Kiosk Audit & Feasibility

- **Universal Clearances:** Main ribbons `3.60–4.80 m`; Express Spine / BOPIS Ring / Cross-Cuts `2.80–3.20 m`; Checkout queue `2.60 m` + `1.80 m` bypass; Basalt passage `2.22 × 2.28 m` + `3.10 m` bright bypass; **`1.80 m` min turnaround circle** at every alcove/lift/exit (beats ADA `1.525 m` and `1.39 m` cart diagonal); **`y ∈ [0.40, 1.55 m]`** primary reach zone for all unique order/interactive items (no unique order targets above `1.55 m`).
- **50-Vendor Checkout Pickability & Legibility (`#14` + `#12`):** `0.45 m × 0.36 m` compartments separated by `0.05 m` brass fins subtend `21° × 17°` (`> 110 CSS px` at `1.2 m`, far above `44 px` touch minimum and `shopTarget`'s `3.1 cm` aim cone); `36 mm` price rails render `~22–30 px` tall with `≥ 7:1` contrast verified in `&look=gray`.
- **Standalone Kiosk Audit:** Keep dedicated footprints **only** for live activity spaces (**Zoomkin Ride Oval `140 m²`**, **Pogoform 360° mat `2.5 × 1.45 m`**, **Bolt Crew Salvage table**, **Aster Duet / Calyx Orbit 360° play table**, **Stillgrove Reading Room `22 m²`**, and **1 consolidated Food-Side Tasting Counter** for Thrum/Sunspill/Moonmilk). Merge all 50 single-SKU snacks into Star Post Checkout and all one-off accessories (ChargePoint, Patchbay cables, Charms) onto neighbor shelves!
- **Strict Traffic Separation & Quiet Pockets:** Ride-On Oval enclosed behind `0.90 m` curb in Rear-East Station; Food Row elevated to L1 Front Balcony (`2.2 m` queue + `2.4 m` pass); BOPIS Pickup locked to West Express Spine / SW Ring; **Stillgrove Quiet Reading Room** (`22 m²`, zero audio, warm `2700 K` lamps, direct sightline back to toys/lift), **Family Restrooms / Changing / Stroller / Water Refill**, and **Basalt Bright Bypass** ensure sensory comfort.
- **Issue #12 Technical Alignment:** All modules snap to `6 m` hall cells, every biome threshold embeds `w ≥ 6.4 m, h ≥ 2.6 m` `opaqueBacks`, canopies use instanced opaque/`alphaTest` kits (zero stacked `transparent: true` foliage), and 50 checkout wrappers share `≤ 2` `2048²` atlases (`≤ 4` draws).

---

## 6. Recommendation, First Walkable Prototype Stretch & Open Decisions

### 6.1 Recommended Master Plan: **Plan A — "The Braided Ribbon"** *(With Plan B's Non-Negotiable `opaqueBacks` Baffles)*
1. **Best delivers Steven's Rainforest-Cafe biome spillover** (Little Wild → Ravine Club, Ice Portal → Splashworks, Basalt Workshop → Goo Terrace) instead of boxed doorways.
2. **Lowest refactor risk** — preserves the `60 × 46 m` column grid, atrium void, Curved U-Promenade, Lantern & Lockstep Lifts, and `Stage 03 / Bay 03` footprints so the store can be refactored stretch-by-stretch.
3. **Protects BOPIS & #12 FPS** once `≥ 6.4 m` `opaqueBacks` baffles + `≥ 1.1 m` solid atrium parapets + `0.8 m` soffits are enforced as hard build checks. *(Switch to **Plan B** if Steven prioritizes discrete portal-world isolation and the fastest `92 m` point-to-point return trips over continuous biome blending.)*

### 6.2 First Walkable Prototype Stretch (Phase 1A): **"Canopy to Crown" — Attic East**
- **Bounds:** `x ∈ [13.5, 29.98]`, `z ∈ [0.5, 37.5]`, `y = 10.8 m` (~`36 m` continuous ribbon + turn to `23 Hatchwood` at `(0, 10.8, 31.4)`).
- **4 Displays & Transitions:** (1) Little Wild Living Roof vault & cutaway roots → (2) Stillgrove Specimen House, dry misting alcove & recessed Quiet Reading Room behind `7.0 m` trellis baffle → (3) Canopy-thinning to Ravine Club Trail behind `6.5 m` ridge baffle → (4) Night Orchard Crown & `23 Hatchwood` (Order 4472 target + Reserve R1). *(Phase 1B immediate Station companion: Star Post 50-Vendor Checkout + Goo Terrace → Level Basalt Workshop.)*

#### Explicit Numeric **Keep vs. Reject** Gates
| Gate | **KEEP (Scale to Full Store)** | **REJECT / REWORK** |
| :--- | :--- | :--- |
| **Performance (#12 Balanced MBA)** | Median **≥ 58 FPS** (`p95 ≤ 20 ms`), `0` stalls `> 50 ms`, local draws **≤ 250** (`≤ 280` overlook) | Median `< 45 FPS`, `p95 > 30 ms`, any stall `> 100 ms`, or draws `> 350` |
| **Clearance & Headroom** | Min aisle **≥ 2.80 m** (`≥ 3.60 m` ribbon), `1.80 m` turnarounds, canopy **≥ 2.40 m** (pods `≥ 3.40 m`), `0%` camera clip at `1.65 m` & `0.95 m` | Any choke `< 2.40 m`, cart snag, or foliage/pod camera clip |
| **Bidirectional Sightline & Grayscale Legibility** | Next biome peek at `10–18 m`; signs & return-to-Lift legible at `≥ 8 m` from both `1.62 m` & `0.95 m` in `&look=gray` | Dead-end confusion, shadow-crushed labels, or hidden exit |
| **Order 4472 Timed Playability** | Spawn → `23 Hatchwood` **≤ 33.0 s** walk / **≤ 17.0 s** run (≥ 11 s margin on `44 s` clock); Reserve R1 clear | Arrival `> 36.0 s` walk or baffle blocking Hatchwood approach |
| **Reduced-Motion & Sound-Off Magic** | `≥ 4.0/5` wonder score & `100%` silhouette/dapple/root/interaction parity with audio muted + `prefers-reduced-motion` ON | Biome reads as flat or broken when frozen/muted |
| **Pick & Touch Accuracy** *(incl. Phase 1B 50-Vendor Checkout)* | **100%** first-try pick accuracy on 10 random SKUs (and 50/50 at checkout) at `1.2 m`, `0` neighbor mis-picks, labels `≥ 16 px` | Any neighbor mis-pick or illegible price at cart height |

### 6.3 Conflicts & Open Decisions for Steven

| # | Decision | Options | Proposal |
| :-: | :--- | :--- | :--- |
| **D1** | **Master Plan Choice** | **Plan A ("Braided Ribbon")** vs. **Plan B ("Star-Hub Constellation")** | **Plan A** + Plan B's mandatory `≥ 6.4 m` `opaqueBacks` baffles |
| **D2** | **Order 4472 Step-Free Lift Racing** | Keep timed race exclusive to `22.4%` U-Promenade, or allow step-free lift users (`~7.5 s/story`) to race too? | **Allow both** so step-free players can beat the `44 s` clock (`~32.5 s` walk) |
| **D3** | **Food Row Elevation** | Keep `Sprout Riot + Jelly Milk → Melt House → Daily Pour` on **L1 Front Balcony** vs. move to L0 East Front | **Keep on L1 Front Balcony** (zero conflict with BOPIS & Checkout; Snack Express covers L0 grab-and-go) |
| **D4** | **50-Vendor Checkout Placeholders** | Prototype all 50 slots now (`38` named + `12` `[PLACEHOLDER]` indie packs) vs. wait for 12 new brands | **Prototype all 50 slots now** on 1 shared atlas to validate #14 & #12 immediately |
| **D5** | **Curved U-Promenade (`22.4%`) vs. Step-Free** | Keep fast `22.4%` promenade + **2 guest through-car lifts**, or replace promenade with stairs + lifts? | **Keep U-Promenade (*Express Climb*) + add West Compass Lift (*Step-Free*)** |
| **D6** | **Basalt Workshop Headroom (`2.28 m` vs. `2.40 m`)** | Keep intimate `2.28 m` shutter compression (with `3.10 m` bright bypass) vs. raise lintel `12 cm` to `2.40 m` | **Keep `2.28 m`** inside the 3.1 m passage (`0.63 m` above eye) with bright bypass always open |
| **D7** | **Prototype Stretch Order** | **Phase 1A Attic East ("Canopy to Crown")** first vs. **Station West (50-Vendor Checkout + Basalt Workshop)** first | **Attic East first** (matches `bopis-floor-plan-revisions.md`), immediately followed by Station West as Phase 1B |
