# Neon Agent 3 — Department Relationships & Shopping Adjacencies

**Round 1 Floor Plan Overhaul · Wonder Wheel (`neon/park-floorplan-overhaul`)**
**Base SHA:** `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`
**Scope:** 2D Floor Plan & Department Adjacency Architecture Only (no edits to 3D prototype, `game/`, `art-source/`, `blockout/`, `revision/`, or `coordination/park-review/`).
**Compact Vertical Datums:** Station L0 `0.0 m` · Loop L1 `+6.0 m` · Attic L2 `+12.0 m` (Service Underway `-5.0 m` / `-6.0 m` per Agent 1/8).
**Proposed Compact Public Footprint:** `76 m (E–W, x: -38..+38) × 82 m (N–S, z: 0..82)` = `6,232 m²` gross Station L0 (**40.0% tighter** than Study 03's `96 × 108 m = 10,368 m²`), with Staff/BOPIS/Freight attached west of `x = -38` and South Entry Forecourt + Night Circuit Station stop at `z < 0`.

---

## 0. Evidence Inspected

Every critique, move, and reconciliation below is grounded in direct inspection of the repository at SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`:

- **Brief & Visual Rubric:** [Park Review README](../../../../../coordination/park-review/README.md), [Theme Park Visual Design](../../theme-park-visual-design.md) (complete brief, "Give the whole collection a home", and §§1–18, especially §§7–9 on color, transitions, and shape language).
- **Narrative & Spatial Continuity:** [Connected Worlds](../../connected-worlds.md), [Study 02 Revision README](../../revision/README.md), [Grin Theatre Horror Spec](../../revision/horror.md), [The Sixth Boat Show Direction](../../show.md), [BOPIS Floor Plan Revisions](../../../../bopis-floor-plan-revisions.md), [Esper Elfy World References](../../../../esper-elfy-world.md), and [Star Post Checkout Ledger](../../checkout.md).
- **Data & Study 03 Geometry:** [Zones Ledger](../../zones.tsv), [Bays Ledger](../../bays.tsv), [Products Ledger](../../products.tsv) (204 stock IDs), [Study 03 Plan Coordinates](../../blockout/plan.mjs), [Study 03 Navigation](../../blockout/navigation.mjs), [Study 03 Mobility](../../blockout/mobility.mjs), [Study 03 Addresses](../../blockout/addresses.tsv) (3,629 source records across stops), and [Study 03 Sheet Generator](../../../../../coordination/park-review/study-03/maps.mjs).
- **Study 03 Visual Drawings & Captured Views:** [Station Ground Floor Sheet](../../../../../coordination/park-review/study-03/Wonder-Wheel-Plans.png) plus nine captured 3D walkthrough views: [`ww-G1.jpg`](../../../../../coordination/park-review/study-03/views/ww-G1.jpg), [`ww-GX.jpg`](../../../../../coordination/park-review/study-03/views/ww-GX.jpg), [`ww-R2.jpg`](../../../../../coordination/park-review/study-03/views/ww-R2.jpg), [`ww-S3.jpg`](../../../../../coordination/park-review/study-03/views/ww-S3.jpg), [`ww-S7.jpg`](../../../../../coordination/park-review/study-03/views/ww-S7.jpg), [`ww-L1.jpg`](../../../../../coordination/park-review/study-03/views/ww-L1.jpg), [`ww-SHOW.jpg`](../../../../../coordination/park-review/study-03/views/ww-SHOW.jpg), [`ww-DIN.jpg`](../../../../../coordination/park-review/study-03/views/ww-DIN.jpg), and [`ww-A1.jpg`](../../../../../coordination/park-review/study-03/views/ww-A1.jpg).

---

## 1. Critique of Study 03 Adjacencies (What Works vs What Breaks)

Study 03 (`plan.mjs`) successfully establishes the 3-level vertical zoning concept (energetic ground Station, show/collector/dining Loop, serene tactile Attic), separates board games (`GX`) from consoles/robots (`G1`), splits full-size ride-ons (`R1`/`R2`/`R3`) out of `S8` in name, and anchors early play (`S6`) beside `WC` Pond near the front doors.

However, because Study 03 stamps nearly identical `18.55 × 16.4 m` (`~304 m²`) rectangular pads onto an oversized `96 × 108 m` orthogonal grid (`x ∈ {-35, -12, +12, +35}`, sliced by 4.25 m pedestrian highways at `x = ±23.5` and `z = 34, 57, 80`), it breaks twelve high-value shopping, narrative, safety, and acoustic relationships:

### 1.1 Soft Vinyl Vertical Disconnect (`S4 Vinyl Arches` vs `L6 Vinyl Vault`)
- **Study 03 Placement:** `S4` sits at `(12, 46)` on Station (L0); `L6` sits at `(12, 70)` on Loop (L1) — **24 m offset horizontally** with no vertical sightline, stairwell, or lift alignment.
- **What Breaks:** `zones.tsv` and `connected-worlds.md` define `S4` as a **demo-only preview** (5 giant blister arches with zero sales wall) pointing straight up to `L6` (the **only** soft-vinyl sales gallery, 7 collector windows, 57 sofubi references). In Study 03, a collector leaving `S4 (12, 46)` must walk 17 m *south* to the east Lantern Lift `(20, 31)`, ascend +8 m, and trek 40 m *north* to `L6 (12, 70)` — a **57 m blind detour** that breaks the blister-key reveal and invites guests to assume soft vinyl is out of stock downstairs.
- **Fix:** Stack `S4` (`x: -18..-6, z: 36..48`, L0) **directly beneath** `L6` (`x: -18..-2, z: 36..54`, L1) with a dedicated double-height **Blister-Key Lightwell & Collector Stair/Lift** so visitors literally look *up* through the 5th blister arch directly into `L6`'s illuminated collector windows.

### 1.2 Wet-Wonder & Lagoon Schism (`S3 Goo Falls` vs `S7 Agate Lagoon`)
- **Study 03 Placement:** `S3 Goo Falls` at `(-35, 46)` on the far west wall; `S7 Agate Lagoon` at `(35, 46)` on the far east wall — **70 m center-to-center (80 m edge-to-edge)** across `S2 Print Shop` and `S4 Vinyl Arches`.
- **What Breaks:** `bopis-floor-plan-revisions.md` (§§ "Goo area and the Lucky Tree" & "Frutiger Liminal playsets") and `connected-worlds.md` design one continuous, graded wet-wonder and mineral-lagoon sequence: **Pocket Forest → Goo Falls Sluice (Gloxnor overhead hand & recessed Cronen 343 chamber) → Lucky Tree Coin Fountain → Jelly Palm Lagoon boardwalk → Tangerine Agate shared arch → Bubble Villa / Skylight Grotto forced-perspective playsets & SipZip Tideworks**. Splitting `S3` and `S7` across opposite ends of a 96 m hall destroys the Tangerine Agate arch sightline to the Lucky Tree, orphans the Lucky Tree altogether (absent from Study 03's pads!), and forces duplicate wet plumbing/drainage risers on both sides of the building.
- **Fix:** Unite `S3` + **Lucky Tree Coin Fountain** + `S7` into **one continuous 676 m² West-Mid Wet-Wonder & Lagoon Wing (`x: -38..-12, z: 28..54`)**, feeding directly east out of `S3` into `S4 Vinyl Arches`.

### 1.3 Dining Marooned Away from Front Glass, Entry & Show Hub (`L4` + `DIN` vs `SHOW` & `S9`)
- **Study 03 Placement:** `L4 Sky Canteen` at `(35, 70)` and `DIN Canopy Dining` at `(35, 87)` in the remote northeast rear corner of Loop L1, while `SHOW` Midway is at `(35, 22)` (**48–65 m south**) and `S9` Tidekeeper Spring is at `(0, 28)` (**65 m southwest**).
- **What Breaks:** Violates both `zones.tsv` (*"Choose a counter near the front glass… seats at the edge of the void with a view of the village"*) and `theme-park-visual-design.md` (*"Give diners a view of the show and a quieter seating choice"*). Families entering from the south `(0, 0)` face a **~95 m trek** (lift + full-length north march) just to reach food, and diners sitting at `ww-DIN.jpg` stare at a blank mountain wall instead of watching the Sixth Boat reveal or the Midway band.
- **Fix:** Relocate `L4 Sky Canteen` + `DIN` to the **South-Center Front Glass & Spring Void Rim (`x: -22..+18, z: 0..14`, L1)** — 25 m from entry via lifts or spiral ramp, directly adjacent to `SHOW` Midway (`x: +16..+38, z: 14..34`) on the east and offering quiet mountain-window tables on the west!

### 1.4 Early Play (`S6 Tumble Yard`): Strong Anchor, Missing Buffer & Showroom Program
- **What Works in Study 03:** Placing `S6` `(35, 22)` directly beside `WC` Pond `(35, 4)` and near `HELP` `(14, 9)` on Station L0 is the **strongest front-of-house adjacency in Study 03** — step-free stroller access, immediate family bathroom/nursing reach, and zero lift dependency.
- **What Breaks:**
  1. Treated as a generic 304 m² box with **no carved parent-seating sightline** watching both toddlers and the Spring.
  2. Fails to unite **Stage 03**, **Try Me (17)**, **Discovery Lab (21)**, soft **Brickworks (27)**, **Pillow Forts**, **Cozy Construct**, and **Pogoform** (note: `products.tsv` still misfiles `Pogoform Play Furniture` upstairs in `A3`, contradicting `bopis-floor-plan-revisions.md` p. 120, which requires an assembled walk-around Pogoform sofa vs fort comparison right beside Pillow Forts & Cozy Construct).
  3. North exit opens straight onto the east corridor descending from `R3`/`R2` ride-ons with no speed or acoustic buffer.
- **Fix:** Expand `S6` to `384 m²` (`x: +14..+38, z: 14..30`) directly north of `WC` Pond, migrate `Pogoform` from `A3` to `S6`'s dedicated walk-around Soft Construction Pad, carve a curved parent-seating overlook along its west/south rim, and buffer its north boundary behind `S8 Skyway` and a sculpted acoustic rock berm.

### 1.5 Softness & Sparkle Demoted to Secondary Corners (`A1 Opal Atelier` & `A3 Cloud Room`)
- **Study 03 Placement:** `A1 (-35, 22)` and `A3 (35, 22)` get identical 304 m² stamps separated by **70 m** across the Attic void, while machines/vehicles (`G1`, `GX`, `R1`, `R2`, `R3`, `S8`, `S5`, `SD`) receive **eight full pads (~2,430 m²)** on Station. Meanwhile `REST` Sensory Retreat is stranded on Loop L1 `(-35, 22)`, leaving `A3` without its adjoining quiet room.
- **What Breaks:** Directly violates `theme-park-visual-design.md` (*"Let softness and sparkle occupy as much space as machines"*) and severs the `connected-worlds.md` Attic thread (*"A loom thread enters a dollhouse. A tiny furnished room becomes the full-size Cloud Room"*). `ww-A1.jpg` also reveals a cramped single drum instead of a true turning runway and long-sightline gallery for `Odd Orchid` portraits and `Bohemian Blends`.
- **Fix:** Elevate `A1 Opal Atelier` (`~840 m²`, South-West Attic) and `A3 Cloud Room` (`~840 m²`, South-East Attic) into **co-equal luminous flagship realms (`1,680 m²` combined)** linked across the bright South Gallery by Prism Heddle's overhead loom-thread bridge, and attach an acoustically sealed **Attic Quiet Room (`A3-Q`, `100 m²`)** directly off `A3`'s reading den (in addition to preserving `REST` on Loop L1).

### 1.6 Games + Robots/Mecha Coupling & Kiosk vs Tabletop Confusion (`G1` + `GX`)
- **What Works in Study 03:** Placing `G1 Relay Works (-35, 92)` directly adjacent to `GX Game Night (-12, 92)` on Station L0 correctly unites mecha/consoles/handhelds with board games.
- **What Breaks:**
  1. Buried at the dead-end northwest extreme (`z = 92`, ~100 m from entry) and severed from `S5 Understone (-35, 69)` by a 4 m cross-aisle (`z = 80`), killing the `connected-worlds.md` rock-cut transition where a hinge becomes a robot's elbow.
  2. `ww-G1.jpg` and `ww-GX.jpg` show wide-open pads with **zero spatial or acoustic distinction** between **high-energy playable demo kiosks** (dual-height controls, companion viewing pockets, open mid-game exit) and **focused seated tabletop demo tables** (`44 Game Night` board games).
  3. Legacy `products.tsv` still strands 5 video-game/console SKUs (`Crush Protocol`, `Ghoul Patrol`, `Phase Core`, `Power Duo`, `Pixel Pod`) in `L2`, muddying `L2`'s identity as the Listening Room.
- **Fix:** Connect `S5 Understone` directly north through the robot-elbow rock cut into `G1 Relay Works` (`x: -38..-16, z: 68..82`, `308 m²`), place `GX Game Night` (`x: -16..+6, z: 68..82`, `308 m²`) flush on `G1`'s east wall, lock all console/game SKUs into `G1`/`GX`, and physically divide `GX` into **GX-A Playable Demo Kiosks** (west, high-energy, dual-height controls, companion pockets, open exit) and **GX-B Tabletop Demo Hall** (east, acoustically baffled timber/felt screen, quiet seated board-game tables).

### 1.7 Ride-On Scattering, Missing Test Route & Die-Cast Collision (`R1`, `R2`, `R3` vs `S8`)
- **Study 03 Placement:** `R1 (12, 92)`, `R2 (35, 92)`, and `R3 (35, 69)` sit as three isolated square pads sliced apart by the `x = 23.5` and `z = 80` main pedestrian aisles (`Wonder-Wheel-Plans.png`, `ww-R2.jpg`). `S8 Skyway (12, 69)` sits trapped right inside the ride-on cluster, and Loop L1 slabs (`L4`/`DIN`/`L6`) cap the ceiling at +8 m.
- **What Breaks:**
  1. **Zero separated test course, zero return lane, zero fitting bay, zero `Power Pro's` charging dock** — any child test-riding a bike, 4×4 crawler, or hovercraft drives straight into pedestrian and cart traffic!
  2. **Miniature die-cast racers (`S8`) are muddled into full-size ride-on bays**, and legacy `products.tsv` still lists full-size ride-ons (`Loop Hauler`, `Dirt Angel #14`, `Loopwood Cycle`, `Arc Forge`, `Glide Shells`, `Zoomkin`) under `S8`.
  3. **Double-height canyon lost** under Loop L1's rear deck, flattening the overhead floating skiff and canyon overlook balcony from `connected-worlds.md`.
- **Fix:** Consolidate `R1`, `R2`, and `R3` into one **Double-Height East Ride-On Canyon (`x: +10..+38, z: 48..82`, `952 m²`, `12.0 m` clear)** enclosed by a sculpted canyon pit-wall and 1.1 m safety rail, with a dedicated **68 m one-way banked Test Loop + Return Lane**, single controlled **Fitting & Mount Gate**, and **`Power Pro's` Charging Dock** — 100% isolated from pedestrians, BOPIS, food, and `S6`. Pull **`S8 Skyway` (`x: +12..+24, z: 30..48`, `216 m²`)** completely outside the ride-on loop as a dedicated miniature die-cast double-loop track and rescue-playset pavilion with a glazed spectator window peeking into the canyon!

### 1.8 Five Additional Adjacency Failures Caught in Study 03
1. **`L2 Listening Room (-35, 46)` vs `L3 Clock Garden (35, 46)` — 70 m Split:** Severs the `Crown Chimes` → ceiling marble run → wind-up escapement transition (`connected-worlds.md`). **Fix:** Place `L2` and `L3` flush along West Loop (`z = 12..40`) with an overhead brass chime-to-marble bridge.
2. **`L1 Grin Theatre (-35, 92)` Open Spill & Proscenium Exposure:** `ww-L1.jpg` and `maps.mjs` show Devoura's toothed stage and "Show spill space" bleeding directly into Loop's main north corridor and `SKY` platform. **Fix:** Enclose `L1` (`x: -38..-12, z: 62..82`) behind two offset opaque screens (`H1`–`H8`) with a continuous **4.0 m bright neutral Family Bypass** separating `L1` from `L5 Cast Parade`, `L6 Vinyl Vault`, and `SKY` platform.
3. **`S5 Understone (-35, 69)` vs `SD Fossil Dig (-12, 69)` Highway Slice:** The `x = -23.5` main aisle bisects them, breaking the overhead long-neck bridge into Matt's rock-lip garage. **Fix:** Fuse `SD` + `S5` into one contiguous geology/prehistoric wing (`x: -38..-12, z: 54..68`) with no through-highway cutting between them.
4. **`S1 Star Post (-30, 17)` vs `S2 Print Shop (-12, 46)` Parcel-Tube Break:** 35 m diagonal gap across the west lift and Goo Falls severs the overhead parcel-tube-to-ink-roller reveal (`connected-worlds.md`). **Fix:** Place `S2` (`x: -38..-14, z: 16..28`) directly north of `S1` (`z = 2..16`) so the brass tube runs 4 m straight from tills into rollers.
5. **`A2 Crystal Choir (-35, 46)` vs `A4 High Orchard (35, 46)` — 70 m Split:** Breaks the `Vitreel Guide` shard trail from `A4` back to `A2` bay 45 and disconnects `A2`'s `Latch Pocket Hideout` vertically from `S5` Matt's Garage. **Fix:** Place `A2` (`x: -38..-4, z: 36..62`, directly above `S5`) linked east across the North Attic Shard Bridge straight into `A4` (`x: +4..+38, z: 36..62`).

---

## 2. Recommended Department Adjacency Matrix & Floor-by-Floor Clustering Plan

### 2.1 Schematic 2D Floor-by-Floor Clustering Diagrams (`76 × 82 m` Public Envelope)

All coordinates in metres: `x` increases East (`-38` west staff wall to `+38` east exterior wall); `z` increases North (`0` south entry wall to `82` north canopy/canyon wall). Main walkways `≥ 3.2 m` clear; bypass lanes `≥ 1.8–4.0 m`; Spring central void `x: -10..+10, z: 14..34` (`400 m²`).

```text
STATION L0 (y = 0.0 m) — Energetic Discovery, Errands, Wet-Wonder, Tech/Games & Ride-On Canyon
      x=-38       x=-16        x=+6  x=+10                 x=+38
z=82  +------------+-----------+-----+---------------------+  N ↑
      | G1 RELAY   | GX-A |GX-B|     |  R2 CRAWLER CANYON  |
      | WORKS      | Kiosk|Tbl | Sky |  + Bolt Crew Yard   |
z=68  +====[elbow]=+-----------+ Hall|  R1      [TEST LOOP |  DOUBLE-HEIGHT
      | S5 UNDER-  | SD FOSSIL |Walk |  CYCLES   68m oval  |  RIDE-ON CANYON
      | STONE/Matt | DIG (neck)|     |           & Return] |  (12.0 m clear)
z=54  +------------+----+------+-----+--+  R3 SKIFF WORKS  |
      | S7 AGATE LAGOON |  S4 VINYL  |  | [Fit/Power Pro's]|
      | Bubble Villa    |  ARCHES    |  +------------------+
z=42  | *(Lucky Tree)*  | [↑ L6 Lift]| S8 SKYWAY (Die-Cast)|  ← Glazed canyon
      | S3 GOO FALLS    +------+-----+ (Double-loop track) |    view; NO riders!
z=28  +-(Cronen 343)----+ [L]  |     +---------------------+
      | S2 PRINT SHOP   |  S9  | [L] | S6 TUMBLE YARD      |
      | ↑(parcel tubes) |SPRING|     | Pogoform/Stage 03   |
z=16  +-----------------+------+-----+----------+----------+
      | S1 STAR POST    |  P0  | HELP Guest Aid | WC POND  |
z=0   +---(Direct Exit)-+ENTRY-+----------------+----------+
      ← West Wing (DUG / Crew / Freight at x < -38)       Forecourt & RAIL (z < 0)
```

```text
LOOP L1 (y = +6.0 m) — Shows, Dining, Collectors, Music/Clocks & Opt-In Horror
      x=-38         x=-18        x=-2  x=+10  x=+14        x=+38
z=82  +-------------+------------+-----+------+------------+  N ↑
      | L1 GRIN THEATRE (Opt-In) | SKY Train  |            |
      | [Double opaque screens]  | Platform   |  OPEN TO   |
z=62  +==== 4.0 m BRIGHT BYPASS =+------------+  DOUBLE-   |
      | L5 CAST     | L6 VINYL   | Central    |  HEIGHT    |
      | PARADE      | VAULT      | Concourse  |  RIDE-ON   |
      | (NO horror!)| [↑ from S4]| (Overlook) |  CANYON    |
z=40  +-------------+------------+------------+  (VOID)    |
      | L3 CLOCK    |                         +------------+
      | GARDEN      |  [L]    S9 VOID    [L]  | Canyon     |
z=26  +===(marble)==+       (6th Boat)        | Terrace    |
      | L2 LISTEN-  |                         +------------+
      | ING ROOM    |                         | SHOW       |
z=12  +-------------+-------------------------+ THE MIDWAY |
      | REST Quiet  | L4 SKY CANTEEN & DIN    | (4m Bypass)|
z=0   +-------------+----(Front Glass)--------+------------+
```

```text
ATTIC L2 (y = +12.0 m) — Co-Equal Softness & Sparkle, Puzzles/Geodes & Alien Canopy
      x=-38                x=-4     x=+4               x=+38
z=64  +--------------------+--------+------------------+  N ↑  (TREE Platform z=62..68)
      | A2 CRYSTAL CHOIR   | Shard  | A4 HIGH ORCHARD  |
      | (Geode portal,     | Bridge | (Walk-under alien|
      |  Latch Hideout     | (Vit-  |  canopy, Bonsai, |
      |  above S5 Garage)  |  reel) |  Tom Neff mist)  |
z=36  +--------------------+--------+------------------+
      | A1 OPAL ATELIER    |   S9   | A3 CLOUD ROOM    |
      | (Turning runway,   | VILLAGE| (Plush, Reading  |
      |  Mini Homes, Odd   |  VOID  |  Den, Room Twin, |
      |  Orchid, Charms)   | [L][L] |  Grove Textiles) |
z=12  |                    +--loom--+---------+--------+
      | (Sunlit Frontage)  | Gallery| (Plush) | A3-Q   |
z=0   +--------------------+--------+---------+--------+
```

### 2.2 Master Department Adjacency & Separation Matrix

Legend: **`ADJ`** = Direct flush threshold / shared portal · **`VERT`** = Vertical alignment (lightwell, stair/lift, or architectural echo) · **`BUF`** = Neutral transition / acoustic buffer · **`SEP`** = Hard separation (physical barrier, opaque screen, or different floor; zero leakage/crossing).

| Department | Direct Adjacencies (`ADJ`) | Vertical Links (`VERT`) | Hard Separations (`SEP`) |
| --- | --- | --- | --- |
| **`G1` Relay Works** | `GX-A` Kiosks (E), `S5` Understone via elbow rock cut (S) | Below `L1` rear slab (sealed acoustic slab) | `SEP` from `REST`, `A3`, `L2` quiet booths, `S6` infants |
| **`GX` Game Night** | `G1` (W), Sky Hall glass-river walk (S); split `GX-A` Kiosks / `GX-B` Tabletop | Below `SKY` north concourse | `GX-A` acoustically baffled from `GX-B`; `SEP` from Ride-On track |
| **`R1`+`R2`+`R3` Canyon** | Mutual triad around 68 m Test Loop + Fitting Bay + `Power Pro's` Dock | **Double-height (`12 m`) void** through Loop L1 with Canyon Overlook | **Total `SEP`** from pedestrians, `S8` die-cast, `S6` early play, `DUG`, food |
| **`S8` Skyway** | `S6` (S, via rock berm), glazed peek into `R3`/Canyon (N/E), `S9` walk (W) | Below `SHOW` / Canyon Terrace | **Hard rail/glass `SEP`** from full-size ride-on test track |
| **`SD` Fossil Dig** | `S5` Understone (W, overhead long-neck bridge), Sky Hall walk (E) | Below `L5`/`L6` collector wing | No pedestrian highway between `SD` and `S5` |
| **`S5` Understone** | `SD` (E), `G1` via robot elbow (N), green-lit peek to `S3`/`S7` (S) | **Directly below `A2` Latch Pocket Hideout** | Bright bypass outside dark garage rock lip |
| **`S3` Goo Falls** | `S2` (S, via Pocket Forest), **Lucky Tree** & `S7` (N), `S4` (E) | Below `L3` Clock Garden / `L5` | Dry grate + bright east bypass (`x = -18..-14`); Cronen 343 recessed |
| **`S7` Agate Lagoon** | **Lucky Tree** & `S3` (S), Tangerine Agate Arch → Bubble Villa + SipZip | Below `L5` Cast Parade | Water/mist kept off dry boardwalk; drinks stay at `S1` |
| **`S2` Print Shop** | `S1` Star Post (S, overhead parcel tube), `S9` Spring (E), `S3` (N) | Below `L2` Listening Room | Steady neutral light on stamps/worktops; no wet spill from `S3` |
| **`S6` Tumble Yard** | `WC` Pond (S), `HELP` (SW), `S9` Spring (W), `S8` buffer (N) | Below `SHOW` (acoustic floor slab) | **`SEP`** from ride-ons (`R1`–`R3`), horror (`L1`), freight (`x < -38`) |
| **`S4` Vinyl Arches** | `S3` Goo east exit (W), `S9` north promenade (S) | **Direct vertical lightwell + stair/lift straight into `L6` Vinyl Vault** | **Zero sales wall** downstairs (demo arches only) |
| **`L1` Grin Theatre** | Opt-in cul-de-sac off 4.0 m bright bypass north of `L5` | Above `G1` (sealed floor) | **Double opaque screens (`H1`–`H8`), zero sight/audio/light spill** to `L5`, `L6`, `DIN`, `SHOW`, `SKY` |
| **`L5` Cast Parade** | `L6` Vinyl Vault (E), `L3` Clock Garden (S), 4.0 m bypass to `L1` (N) | Above `S7`/`SD` | **Zero horror variants** outside `L1` |
| **`L6` Vinyl Vault** | `L5` Cast Parade (W), North Concourse / Canyon Overlook (E) | **Directly atop `S4` Vinyl Arches** | Calm collector gallery; quiet relative to `SHOW` & Canyon |
| **`L2` Listening Room** | `L3` Clock Garden (N, Crown Chimes → marble), `REST` (S, acoustic wall) | Above `S2` Print Shop | Sound-damped listening booths; zero bleed into `REST` |
| **`L3` Clock Garden** | `L2` (S, marble run), `L5` (N), `S9` west overlook (E) | Above `S3` Goo Falls | Local chime/tick cues only; clear bright floor |
| **`L4`+`DIN` Canteen** | `SHOW` Midway (E), `S9` Spring void rim (N), `REST` (W, quiet tables) | Above `S1` / `P0` / `HELP` | Separate order/collect queues; zero animal ingredients; `SEP` from BOPIS |
| **`A1` Opal Atelier** | `A2` Crystal Choir (N, geode portal), `A3` via South Gallery loom bridge (E) | Overlooks `S9` Attic Village (matching miniature room!) | Equal area & daylight prestige to machine wing |
| **`A3` Cloud Room** | `A1` via loom bridge (W), `A4` High Orchard (N, Grove → Lunar Vine), `A3-Q` Quiet Room (SE) | Above `SHOW` (acoustic slab + plush damping) | Acoustic seal for `A3-Q`; zero loud show bleed |
| **`A2` Crystal Choir** | `A1` (S, split geode), `A4` via North Shard Bridge (E, Vitreel Guide) | **Directly above `S5` Matt's Garage** (`Latch Pocket Hideout`) | Dark moss recess buffered from bright South Gallery |
| **`A4` High Orchard** | `A3` (S, Grove textiles), `A2` (W, Vitreel shards), `TREE` Platform (N) | Bridges north canyon skylight / mountain view | Misting chamber (`Tom Neff`) behind glass; walking floor 100% dry |

---

### 2.3 Detailed Plan for All 13 Required Merchandise Families

Each family below integrates merchandising rules from `theme-park-visual-design.md` ("Give the whole collection a home" & §§7–9), `bopis-floor-plan-revisions.md`, `connected-worlds.md`, `zones.tsv`, `bays.tsv`, and `products.tsv`:

1. **Games (Tabletop vs Playable Kiosks) + Robots & Mecha (`G1 Relay Works` + `GX Game Night` — Station L0, NW, `616 m²` combined)**
   - **Merchandise:** `05 Robots`, `09 Consoles`, `10 Video Games`, `11 Handhelds`, `12 Electronics`, `24 Studio Arcade`, `33 Bit Parade`, `34 Pocket Pixels`, `44 Game Night`, compact `ChargePoint` packs, plus the 5 video-game SKUs consolidated out of legacy `L2` (`Crush Protocol`, `Ghoul Patrol`, `Phase Core`, `Power Duo`, `Pixel Pod`).
   - **Kiosk vs Tabletop Split:** `GX` is divided by a half-height acoustic timber-and-felt fin wall into **`GX-A` Playable Kiosks** (adjacent to `G1`: alien arcade cabinets per `esper-elfy-world.md` `T6 027/028`, Echo Recall brass button, controls at **0.75 m & 1.05 m**, 1.5 m companion viewing pockets, open walk-away mid-game exit) and **`GX-B` Tabletop Demo Hall** (quiet, warm pools of downlight over 4-to-6-seat demo tables for board & card games, 1.8 m chair clearance, zero arcade sound bleed).
   - **Visual Grammar (§§7–9):** Cobalt rubber (`60%`), yellow enamel ribs (`30%`), pink controller contacts (`10%`); angular/square-beveled shape language; projected assembling mecha overhead; rock-cut hinge threshold from `S5` Understone.

2. **Ride-In Trucks (`R2`), Bikes (`R1`), Hovercraft (`R3`) + Test Route vs Die-Cast Racers (`S8 Skyway`) — Station L0, East (`952 m²` Canyon + `216 m²` Skyway)**
   - **Locomotion Separation:** Full-size ride-ons occupy the **Double-Height East Ride-On Canyon (`12.0 m` clear)** sorted by movement: **`R1` Trail Cycles** (bikes, trikes, `Loopwood Cycle`, `Dirt Angel #14`, one-wheel trial), **`R2` Crawler Canyon** (`25 Motor Pool`, 4×4 ride-in trucks, `Loop Hauler`, relocated `Ladder Track`, `Treadmaw` side track, `Bolt Crew` salvage yard with one-sided table reach & rear return carrier), and **`R3` Skiff Works** (hovercraft, kickboards, `Arc Forge`, `Glide Shells`, `Zoomkin`, recessed `Veyr Scout` plinth under twin amber beams, floating full-scale skiff overhead).
   - **Separated Test Infrastructure:** Dedicated **68 m one-way banked Test Loop** (`3.6 m` wide, zoned lane textures for cycles/crawlers/hover), controlled south **Fitting & Mount Bay**, dedicated **Return Lane**, and **`Power Pro's` Charging Dock** — sealed behind a canyon pit wall & 1.1 m rail with **zero crossings** by guests, carts, BOPIS, food, or toddlers.
   - **Die-Cast Separation (`S8 Skyway`):** Completely outside the test loop at `x: +12..+24, z: 30..48` (`216 m²`) for miniature die-cast racers (`03 Playsets`, `22 Build & Rescue`, `26 Cloud Racers`, Hot Wheels/Matchbox IP-replacement fixtures) circling an overhead double-loop track through a rock arch, with a glazed pit-wall window overlooking the full-size canyon.

3. **Dinosaurs / Alien Prehistoric Giants & Building / Construction (`SD Fossil Dig` + `S5 Understone / Matt's Garage` — Station L0, NW-Mid, `364 m²` combined)**
   - **Merchandise:** `14 Building Sets`, excavation kits, dinosaur/alien prehistoric giants (redesign-flagged Earth silhouettes kept traceable) in **`SD`**; `13 Model Kits`, `29 Little Inventors`, geology/geodes (`Dawn/Tide/Dusk Prism`, `Gazestone`, `Quakebelly`), snap-joint kits (`Drop Wall`, `Clickle Grabber`, `Link Kit`, `Mobile Mechanic`) in **`S5`**.
   - **Spatial Story:** Visitors spot a towering alien long-neck dinosaur skeleton rising over `SD` construction tables and follow its neck west under the fractured slate lip and four-pane charcoal shutter (`Mike's Garage Door`) into **Matt's hidden workshop** (`S5`), where a giant half-built sleeping mech overhead demonstrates the snap joint (tea cup easter egg on the bench!). `Dream Works` ridge inlay at passage midpoint; bright alternate bypass outside the rock lip; hand-height miniature `Matt's Garage Door` latch at exit echoing `A2`.

4. **Goo, Slime, Lucky Tree & Agate Lagoon / Water Experiments (`S3 Goo Falls` + `S7 Agate Lagoon / Tideworks` — Station L0, West-Mid, `676 m²` united)**
   - **Merchandise:** `Gunkworks Kit`, `Sludge Wink Kit`, `Mutation Station`, `Mondomold`, `Swamp Club`, `Slime Division` ready-made tubs, `Glopod`, `Cobalt Wisp` & `Candy Reaper` shared case, `Castle Flyer` storm-meadow case (`S3`); `16 Science`, `31 Bubbleworks`, `Bubble Villa`, `Skylight Grotto`, `Sunset Run`, `Pocket Horizon`, `Pocket Weather` / `Night Jelly` liminal studies, `SipZip` reusable bottles (`Cobalt Straw`, `Fuchsia Sip`, `Lime Loop`) & water toys (`Float Rings`, `Tide Maze`, `Sail Racer`, `Splash Targets`) (`S7`). Drinks stay at `S1` checkout.
   - **Spatial Story:** One continuous wet-wonder wing: enter from `S2` through **Pocket Forest** & **Prism Cap** → dry 4 m grated walk through **`S3` Goo Falls Sluice** beneath Gloxnor's overhead hand & rusty dripping pipes (with a bright dry east bypass and recessed dark **`Cronen 343`** chamber on the west wall where green glow hits the stream before the pulsating sac appears!) → emerge at the **Lucky Tree Coin Fountain** (`(-26, 42)`, 360° two-cart-wide circular walk!) → curve along **Jelly Palm Lagoon** rainbow boardwalk (shaded cabanas facing `Amber Siren`, `Big Blip` tucked in a quiet photo pocket outside fountain sightlines) → frame **`Bubble Villa`** through the **Tangerine Agate shared arch** (`image 184` blue-and-orange banded stone) before stepping around the fin to reveal the toy-scale neighborhood table → finish at **`SipZip Tideworks`** dock!

5. **Art, Crafts & Print Shop (`S2 Print Shop` — Station L0, West-South, `288 m²`)**
   - **Merchandise:** `15 Crafts`, `Three Stroke Kit`, `Roller Paint Pods`, `Wax Star Stamps`, `Think Drip`, `Tideform`, screen prints, drawing tools, and stamp worktops.
   - **Spatial Story:** Directly north of `S1 Star Post` so small parcels climbing `S1`'s overhead brass tubes visibly enter `S2` and open into the **Ink Parade wall of rollers**, unfurling a curling printed paper ribbon canopy over the worktops (`Wax Star Stamps` carries the same mark!). Steady, neutral CRI light over craft surfaces; easy exit east to `S9` Spring or north into Pocket Forest / `S3`.

6. **Early Play & Soft Construction (`S6 Tumble Yard` — Station L0, South-East, `384 m²`)**
   - **Merchandise:** `17 Try Me`, `21 Discovery Lab`, `27 Brickworks` (early/soft build), `30 Tumble Yard`, `Stage 03`, `Fuzzy Theory`, `Baby Muscles`, `Nibbin Letter Board`, `Oddbean`, `Asphalt Jelly`, `Bramblepop`, `Foamline`, **`Pillow Forts`**, **`Cozy Construct`**, and **reconciled `Pogoform Play Furniture`** (migrated from `A3` per `bopis-floor-plan-revisions.md`).
   - **Spatial Story:** Gentle resilient floor directly adjacent to `WC` Pond (`12 m` walk) and `HELP`, featuring a dedicated **360° walk-around Pogoform showroom pad** comparing an assembled sofa against an assembled play fort, framed by a soft-sewn Pogoform entry arch. Curved padded parent seating along west/south edge gives unobstructed sightlines across the entire play floor and back toward `S9` Spring; buffered from fast ride-ons behind `S8` Skyway.

7. **Horror (`L1 Grin Theatre` — Loop L1, North-West Opt-In Pocket, `520 m²`)**
   - **Merchandise:** All 11 horror stock IDs (6 `Split Grins` blister editions: `Mirebelly`, `Madame Devoura`, `Gorehusk`, `Hushlurk`, `Mab Milktooth`, `Tallowgob` + `Cryptid Department`, `Hazard Pulse`, `Parasite Picnic` pouch/blister, `Rotten Glitch Arcade`), `Tessel Morrow` (facing `Mab` across the first curio return), 32 active cast designs (`Cabinet 13` rotating paired windows), and unmodeled horror critter reserves (`Sillfang`, `Tanglegrin`, `Goop Gasp`, `Tarbelly`, `Bristlehorn`, `Rimejaw`, `Bogbeard`). Keeps `Flarefox` held; keeps `Chrome Fang` in `A1` and `Briarbite`/`Marrowbat` in `L6`.
   - **Containment Architecture:** Strictly **opt-in** off a **4.0 m bright, neutral Family Bypass** (`z = 58..62`). Two offset full-height opaque screens (`3.2 m+`) at both entry (`H1` Service Passage) and exit (`H8` Spore Orchard) guarantee **zero sightline, zero black-cherry/cyan light spill, and zero audio leakage** into `L5`, `L6`, `DIN`, `SHOW`, or `SKY` platform. Palette (§7): soot `#140F16` (`60%`), scab red `#8B2433` (`30%`), dirty ivory & verdigris accents (`10%`); dry even floor; steady light on all six price cards and exits; performance starts only on deliberate palm press.

8. **Action Figures (`L5 Cast Parade` — Loop L1, West-Mid, `400 m²`)**
   - **Merchandise:** `01 Action Figures`, `02 Figure Sets`, `35 Hero Hall`, `36 Tiny Titans`, **Serpent Trio (`068 Venoma`, `069 Vez` centered in white/gold cobra armor, `070 Serpent Wrought`)**, **`Lithoid B` (`319`)** wide-stance crystal lance showcase, non-horror **Esper Elfy monster figures** (`Cronen`, `Demon`, `Vanta/Wrought Sentai`, `Kaiju` lines from `esper-elfy-world.md`), and the interactive **rebuild-from-parts bench**. Legacy licensed shapes (`Marvel`/`Mego`) logged as `replace IP` research only.
   - **Boundary Rule:** **Zero frightening/horror variants outside `L1`.** Positioned flush beside **`L6 Vinyl Vault`** so action-figure and designer-toy collectors cross-shop seamlessly without ever entering `L1` unless they choose to turn through the double screen.

9. **Soft Vinyl (`S4 Vinyl Arches` [Station L0, `144 m²` demo] → `L6 Vinyl Vault` [Loop L1, `288 m²` sales gallery])**
   - **Merchandise:** `04 Soft Vinyl`, `20 Collectors`, `38 Vinyl Vault`, `39 Odd Squad`, all **57 sofubi study concepts** (including `Thumbsquish`, `Briarbite`, `Marrowbat` briefs) and collector blister editions.
   - **Vertical Continuity:** `S4` on Station L0 holds **zero sales stock** — five sculptural blister arches catch the glowing `Sludge Wink` bead from `S3` and open into a **vertical Blister-Key Lightwell & Collector Stair/Lift** rising straight up into `L6`. Upstairs, the five arches resolve into **seven illuminated collector windows** with quiet inspection ledges and neutral museum-grade light. No second vinyl sales wall downstairs.

10. **Music & Clocks (`L2 Listening Room` [`280 m²`] + `L3 Clock Garden` [`280 m²`] — Loop L1, West-South & West-Mid)**
    - **Merchandise:** **`L2`**: `Echo Pulse`, `Echo Mix`, `Patchbay`, `Crown Chimes`, `Wildflower Frequency`, `Rift Echo Drums`, synths, and two **sound-damped acoustic listening booths** (all speakers strictly local; game SKUs removed to `G1`/`GX`). **`L3`**: `28 Marble Falls`, `32 Wind-up Wonders`, pocket wind-ups, gravity runs at low worktops, and orbiting brass gears over petrol-blue `Bellwater` reflections.
    - **Spatial Link:** Flush north-south threshold at `z = 26`: striking the final **`Crown Chimes`** note in `L2` visibly launches a brass marble across an overhead acoustic track into `L3`'s tall escapement tower — a bridging kinetic object (§8) that remains legible even with sound muted!

11. **Fashion, Dolls, Mini Homes & Jewelry (`A1 Opal Atelier` — Attic L2, South-West Flagship, `840 m²`)**
    - **Merchandise:** `06 Fashion Dolls`, `07 Mini Worlds`, `08 Accessories`, `46 Dress Circle`, `47 Little Homes`, `Daytide`, `Drainlight`, `Velvet Chainsaw Miniatures`, `Chrome Fang` atomizer, `Basement UFO Star Jacket`, `Cloudberry Rain Loop Cape`, **`Odd Orchid`** sweaters/portraits, **`Bohemian Blends`** wraps, **`Prism Heddle`** couture & loom, and **`Opaline`** charms/beauty/fragrance.
    - **Spatial Parity & Design:** Occupies the premier sunlit south-west Attic deck (**co-equal in area and prestige to machines**). Features **Prism Heddle's turning runway** (parallax pearl-to-open-wardrobe suspended jewel per `show.md`), a **24 m long-sightline gallery** showcasing large `Odd Orchid` portraits, close-up touchable fixtures for `Bohemian Blends` orange/magenta tags, `Opaline`'s seated charm bench, and the `Little Homes` case containing a **miniature model of the Attic Village room** visible across the Spring void!

12. **Plush & Pocket Companions (`A3 Cloud Room` — Attic L2, South-East Flagship, `840 m²` + `100 m²` `A3-Q` Quiet Room)**
    - **Merchandise:** `18 Plush Theater`, `19 Pocket Toys`, `40 Cuddle Corner`, `41 Fluff Parade`, `42 Soft Friends`, `43 Pocket Pals`, `Rooms on a Reel`, `Phantom Picnic`, `Plushtosh`, `Snugbug Home`, `Peppermoon`, `BlobLight`, `Glowcurl`, `Ember Glass`, `Root & Rising` rugs, and the **`Grove` furnished textile showroom** (flat boxes & rolled rugs stocked directly under samples). (`Pogoform` moved to `S6`.)
    - **Spatial Parity & Design:** Co-equal luminous counterpart to `A1` (`1,680 m²` combined softness/sparkle!). Prism Heddle's illuminated thread crosses the South Gallery from `A1`'s dollhouse straight into `A3`'s **miniature-to-full-size room twin**, where guests build a tiny room and then sit inside its softly lit full-size twin. Translucent moon-fins lead past a **sheltered reading den** directly into the acoustically sealed **`A3-Q` Attic Quiet Room** (`x: +28..+38, z: 2..12`), while the north edge flows gently into `A4`'s Lunar Vine nursery game!

13. **Puzzles & Crystals (`A2 Crystal Choir`, `780 m²`) + Garden & Camping (`A4 High Orchard`, `780 m²`) — Attic L2, North Wing**
    - **Merchandise (`A2`):** `45 Puzzle Palace`, `Latch Pocket Hideout`, `Sector 13`, `Renewal Turn Gate`, `Finders and Keepers`, optical toys, and `Vitreel` crystal locks.
    - **Spatial Story (`A2`):** Guests split through a **sculpted geode portal** from `A1` into dark moss reflections (`60%` deep indigo/moss, `30%` crystal lavender, `10%` cyan prism light from the **crystal comb** falling onto lock tables). **`Latch Pocket Hideout`** sits directly above `S5` Matt's Garage as a vertical architectural echo!
    - **Merchandise (`A4`):** `23 Hatchwood` (33 SKUs including `Canyon Daypack`, `Vitreel Guide`, `After-dark Lamp`, `Updraft Sky Seeds`, `Stillgrove Ripple`, `Furrow`, `Drifting Terrace`, `Rootlight`, `Pod Guard`), `37 Adventure Club`, **`Little Wild`** brass greenhouse, **`Stem & Soil`** cutaway root plinth, **`The Plant Room`**, **`Stillgrove`** alien bonsai & landscape kits, **`Tom Neff`** copper-arch/teal-diamond misting chamber behind glass (dry floor!), **`Lunar Vine` / `Thrum`** 3-bloom pollinator nursery game, and **`Ravine Club`** trail/camping gear. Earth dragon silhouette retained strictly as `alien pass` scale reference pending native flier sculpt.
    - **Spatial Story (`A4`):** **Rainforest Cafe–style enveloping walk-under alien canopy** overflowing fixtures with hanging lantern seed pods; canopy thins toward `Ravine Club` trail gear and parts at the north/east windows to frame the **real mountain skyline** and `TREE` Orchard Platform. Angular glass shards lead shoppers from **`Vitreel Guide`** in `A4` west across the North Shard Bridge directly to `Vitreel` in `A2`!

---

## 3. "Explain Every Move" Decision Log Table

Every Study 03 department and key SKU-family relocation is accounted for below relative to [`plan.mjs`](../../blockout/plan.mjs) (`96 × 108 m`, floors `0 / +8 / +16 m`) versus the proposed compact plan (`76 × 82 m`, floors `0 / +6 / +12 m`):

| ID & Department | Study 03 (Level, `x, z`, Area) | Proposed (Level, Bounds, Area) | Reason for Move / Resize | Guest & Shopping Benefit | Cost / Tradeoff |
| --- | --- | --- | --- | --- | --- |
| **`S1` Star Post** | L0 `(-30, 17)`, `~627 m²` | L0 `x:-38..-12, z:2..16`, `364 m²` | Compact checkout block flush to West DUG wall & south exit; opens north face to `S2` | 50-maker impulse test fits cleanly; direct no-purchase exit; 4 m parcel tube to `S2` | Tighter queue buffer depth (`z=2..16`) requires strict lane metering (Agent 7 check) |
| **`HELP` Guest Help** | L0 `(14, 9)`, `~248 m²` | L0 `x:+8..+22, z:2..13`, `154 m²` | Trim dead perimeter while keeping immediate south-entry sightline | Instant first-aid, returns & mobility hire right beside entry & `WC` | Slightly smaller back-desk storage; overflow uses West Wing `OPS` |
| **`WC` The Pond** | L0 `(35, 4)`, `~248 m²` | L0 `x:+22..+38, z:2..14`, `192 m²` | Preserve winning SE front anchor adjacent to `S6` & `HELP` | Stroller-friendly family/accessible WC & nursing 12 m from `S6` | Compacted 56 m²; requires efficient dual-corridor stall layout (Agent 5) |
| **`S9` Tidekeeper Spring** | L0 `(0, 28)`, `~266 m²` circle | L0–L2 `x:-10..+10, z:14..34`, `400 m²` void | Pull 4 m south toward entry P0; fit spiral ramp + twin glass lifts at `(±12, 24)` | Faster "squeeze and reveal" at `z=6`; shorter spokes to every land | Larger central void consumes `400 m²` per deck (down from Study 03's `754 m²` L1/L2 void — net **+354 m² saved** on L1 & L2!) |
| **`S6` Tumble Yard** | L0 `(35, 22)`, `~304 m²` | L0 `x:+14..+38, z:14..30`, `384 m²` (+80 m²) | Expand for walk-around `Pogoform` sofa/fort pad, `Stage 03`, `Pillow Forts`, parent benches | Unbroken parent sightline to toddlers & Spring; 12 m to `WC`; zero ride-on conflict | Shifts `S8` north to `z=30..48` |
| **`Pogoform` (SKU Move)** | `A3` (`products.tsv`) | **Moved → `S6` Tumble Yard** | Reconciles `products.tsv` with `bopis-floor-plan-revisions.md` soft-play brief | Shoppers compare assembled sofa vs fort right beside `Pillow Forts` & `Cozy Construct` | Leaves 1 open display slot in `A3` (reassigned to `Grove` rugs/textiles) |
| **`S2` Print Shop** | L0 `(-12, 46)`, `~304 m²` | L0 `x:-38..-14, z:16..28`, `288 m²` | Move 22 m south directly north of `S1` Star Post | Restores overhead brass parcel tube → Ink Parade roller & `Wax Star Stamps` payoff | Displaces `S3` 10 m north (which benefits `S3`+`S7` unification!) |
| **`S3` Goo Falls** | L0 `(-35, 46)`, `~304 m²` | L0 `x:-38..-18, z:28..42`, `338 m²` (half of united `676 m²` wing) | Unite with Lucky Tree & `S7` on west wet plumbing spine; recess `Cronen 343` | Continuous Pocket Forest → Sluice → Lucky Tree → Lagoon flow; east exit straight into `S4` | Wet/slime wall borders West Wing crew wall (`x=-38`) — needs acoustic/moisture barrier (Agent 9) |
| **`S7` Agate Lagoon** | L0 `(35, 46)`, `~304 m²` | L0 `x:-38..-18, z:42..54`, `338 m²` (half of united `676 m²` wing) | **Moved 65 m west** to join `S3` across Lucky Tree & Tangerine Agate Arch | Closes 80 m Study 03 split; restores Jelly Palm Lagoon → Bubble Villa → SipZip sequence; consolidates plumbing | East flank loses its water biome (replaced by dedicated `S8` Skyway & Ride-On Canyon) |
| **`S4` Vinyl Arches** | L0 `(12, 46)`, `~304 m²` | L0 `x:-18..-6, z:36..48`, `144 m²` (-160 m²) | Shrink bloated empty pad; move west beside `S3` exit & **directly under `L6`** | Zero wasted frontage; vertical Blister-Key Lightwell & lift link 5 arches straight up to 7 `L6` windows | Adds one secondary collector stair/lift shaft outside main Lantern Lifts (Agent 1/5 review) |
| **`SD` Fossil Dig** | L0 `(-12, 69)`, `~304 m²` | L0 `x:-24..-12, z:54..68`, `182 m²` (half of united `364 m²` zone) | Pull 15 m south; remove bisecting pedestrian highway between `SD` & `S5` | Overhead alien long neck bridges directly from dig/construction into Matt's garage lip | Tighter individual dig footprint; shares circulation spine with `S5` |
| **`S5` Understone** | L0 `(-35, 69)`, `~304 m²` | L0 `x:-38..-24, z:54..68`, `182 m²` (half of united `364 m²` zone) | Fuse with `SD` (E), `G1` elbow rock cut (N), `S3`/`S7` green edge (S), & **align beneath `A2`** | Restores Disneyland-tunnel Batcave reveal, `G1` elbow transition, and vertical echo to `A2` Latch Hideout | Compacted pad relies on vertical rockwork/overhead sleeping mech for drama |
| **`G1` Relay Works** | L0 `(-35, 92)`, `~304 m²` | L0 `x:-38..-16, z:68..82`, `308 m²` | Pull 17 m south; join directly to `S5` rock cut; absorb 5 legacy `L2` game SKUs | Robots/mecha/consoles/handhelds unified; dramatic entry under robot elbow; zero cross-aisle break | Still northernmost west destination (~72 m from entry, 28 m shorter than Study 03) |
| **`GX` Game Night** | L0 `(-12, 92)`, `~304 m²` | L0 `x:-16..+6, z:68..82`, `308 m²` | Pull 17 m south flush beside `G1`; split into **`GX-A` Kiosks** & **`GX-B` Tabletop** | Clear acoustic/circulation split: high-energy dual-height kiosks vs calm board-game tables | Partition fin slightly narrows visual width of `GX` (offset by glass-river promenade south) |
| **`S8` Skyway** | L0 `(12, 69)`, `~304 m²` | L0 `x:+12..+24, z:30..48`, `216 m²` | Pull 30 m south **out of ride-on cluster**; place between `S6` & Canyon; remove full-size SKUs | Miniature die-cast double-loop & rescue playsets completely distinct from ride-ons; buffers `S6` | Compacted 88 m²; relies on vertical double-loop track overhead |
| **`R1`+`R2`+`R3` Canyon** | L0 `(12,92)`, `(35,92)`, `(35,69)` (~912 m² fragmented) | L0 `x:+10..+38, z:48..82`, **`952 m²` double-height (`12 m`)** | Unite into one isolated **East Ride-On Canyon** with 68 m Test Loop, Fitting Bay & `Power Pro's` Dock | Safe in-store riding (bikes/4×4s/hovercraft) with zero pedestrian, BOPIS, food, or toddler crossings; soaring floating skiff! | **Punches `816 m²` void out of Loop L1** & requires long-span truss under `A4` (see §5 Conflict!) |
| **`L4`+`DIN` Canteen** | L1 `(35, 70)` & `(35, 87)` (~552 m²) | L1 `x:-22..+18, z:0..14`, `560 m²` | **Move 70 m south to Front Glass & Spring Rim**, directly beside `SHOW` Midway | Cuts walk from entry by ~70 m; diners watch Sixth Boat & Midway OR sit in quiet mountain window seats | Kitchen moves away from NW freight core; needs south-west culinary service riser (Agent 7/8) |
| **`SHOW` The Midway** | L1 `(35, 22)`, `~304 m²` | L1 `x:+16..+38, z:14..34`, `440 m²` (+136 m²) | Keep SE Loop anchor; expand for recessed Greeting Pocket, backstage changing & 4.0 m Quiet Bypass | Adjacent to `L4`/`DIN`; performer & escort have dedicated pocket clear of carts; families bypass cleanly | Acoustic slab required above `S6` Tumble Yard & below `A3` Cloud Room |
| **`REST` Sensory Retreat** | L1 `(-35, 22)`, `~248 m²` | L1 `x:-38..-22, z:0..12`, `192 m²` (+ `100 m²` `A3-Q` on L2) | Tuck into quietest SW Loop corner away from `SHOW` & `L1`; add Attic companion `A3-Q` | Total acoustic refuge on Loop + dedicated quiet room off `A3` reading den (`292 m²` total quiet care!) | Requires high-STC acoustic wall separating `REST` from `L2` Listening Room |
| **`L2` Listening Room** | L1 `(-35, 46)`, `~304 m²` | L1 `x:-38..-18, z:12..26`, `280 m²` | Pull 24 m south; purge 5 game SKUs to `G1`/`GX`; place flush south of `L3` | Pure music/synth realm with sound-damped booths; `Crown Chimes` launches marble straight into `L3` | Damped booth walls essential beside `REST` |
| **`L3` Clock Garden** | L1 `(35, 46)`, `~304 m²` | L1 `x:-38..-18, z:26..40`, `280 m²` | **Move 63 m west** directly north of `L2` | Restores chime-to-marble ceiling kinetic bridge; frees East Loop for double-height Canyon Overlook | East Loop loses clock motif (replaced by dramatic Canyon Overlook Terrace) |
| **`L5` Cast Parade** | L1 `(-35, 69)`, `~304 m²` | L1 `x:-38..-18, z:40..60`, `400 m²` (+96 m²) | Pull 19 m south; expand for Serpent Trio, Lithoid B, Esper Elfy monsters & parts bench; place beside `L6` | Seamless collector pairing (`L5` figures ↔ `L6` sofubi); strictly horror-free | Borders 4.0 m bright bypass north toward `L1` (must enforce zero horror spill) |
| **`L6` Vinyl Vault** | L1 `(12, 70)`, `~304 m²` | L1 `x:-18..-2, z:36..54`, `288 m²` | **Move 22 m west & 25 m south** directly atop `S4` Vinyl Arches & flush beside `L5` | Eliminates 57 m blind detour; 5 arches downstairs rise straight into 7 collector windows upstairs | Secondary vertical shaft reduces central floor plate by `~24 m²` |
| **`L1` Grin Theatre** | L1 `(-35, 92)`, `~304 m²` | L1 `x:-38..-12, z:62..82`, `520 m²` (+216 m²) | Pull 17 m south; expand to fit full `H1`–`H8` sequence + **double opaque entry/exit screens** | 100% opt-in horror with zero light, sound, or sightline bleed to `L5`, `L6`, or `SKY` train | Consumes `216 m²` more NW Loop area to guarantee acoustic/visual containment |
| **`A1` Opal Atelier** | L2 `(-35, 22)`, `~304 m²` | L2 `x:-38..-10, z:2..36`, **`840 m²`** (+536 m²) | **2.76× expansion** into flagship sunlit SW Attic realm with 24 m runway & `Odd Orchid` gallery | Softness & sparkle achieve true area/prestige parity with machines; houses Attic Village mini-room twin | Larger Attic footprint increases L2 HVAC/glazing load (Agent 1/9) |
| **`A3` Cloud Room** | L2 `(35, 22)`, `~304 m²` | L2 `x:+10..+38, z:2..36`, **`840 m²`** (+536 m²) + `100 m²` `A3-Q` | **2.76× expansion** mirroring `A1` across South Gallery loom bridge; attaches `A3-Q` Quiet Room | Miniature-to-full-size room twin, sheltered reading den, `Grove` textiles + instant quiet sanctuary | Reassigns `Pogoform` to `S6`; acoustic isolation needed above `SHOW` Midway |
| **`A2` Crystal Choir** | L2 `(-35, 46)`, `~304 m²` | L2 `x:-38..-4, z:36..62`, `780 m²` (+476 m²) | Expand across NW Attic **directly above `S5` Garage**; link east to `A4` via Shard Bridge | Split geode portal from `A1`, vertical echo of `S5` Garage (`Latch Pocket Hideout`), `Vitreel` shard payoff | Requires dark-moss acoustic/light buffer from bright `A1` South Gallery |
| **`A4` High Orchard** | L2 `(35, 46)`, `~304 m²` | L2 `x:+4..+38, z:36..62`, `780 m²` (+476 m²) | Expand across NE Attic flush north of `A3` & east of `A2`; opens to real mountain & `TREE` platform | Full enveloping walk-under alien canopy, `Stillgrove` bonsai, `Tom Neff` glass misting, `Lunar Vine`/`Thrum` & `Ravine Club` | **Overhangs south half of double-height Canyon (`z=48..62`)** — see §5 Conflict! |

---

## 4. Cross-Floor Narrative & Retail Pairing Threads

A child or collector should be able to navigate Wonder Wheel purely by following physical motifs across thresholds and floors (`theme-park-visual-design.md`, `connected-worlds.md`, `show.md`). Our compact clustering locks **ten continuous spatial-retail threads**:

| # | Narrative / Retail Thread | Origin → Destination (Floors & Coords) | Physical Bridging Motif (Works with Sound & Motion Off) | Retail Cross-Shopping Payoff |
| --- | --- | --- | --- | --- |
| 1 | **Tidekeeper & Sixth Boat** | `P0` Entry (`0, 0`, L0) → `S9` Spring (`0, 24`, L0) → Loop Guard Cradle (`0, 14`, L1) → Attic Village (`0, 24`, L2) → `A1` Mini Homes (`-16, 20`, L2) | Rising water drop reveals Tidekeeper face → aligns with empty gold cradle on Loop glazing → reveals lit funicular village on Attic → exact miniature of the village store-room sits inside `A1` `Little Homes`! | Ties central park icon directly to `A1` miniature homes and keeps families oriented home via the violet spring symbol. |
| 2 | **Parcel Tube to Ink Roller** | `S1` Star Post (`-22, 16`, L0) → `S2` Print Shop (`-22, 19`, L0) | Clear overhead brass pneumatic parcel tube arcs 4 m from Star Post tills directly into `S2`'s Ink Parade rollers, unfurling a curling printed paper ribbon overhead. | Pairs checkout impulse/stationery shoppers directly with `Wax Star Stamps` and craft kits. |
| 3 | **Wet-Wonder & Lagoon Journey** | `S2` (`-26, 28`) → `S3` Goo Sluice (`-28, 36`) → **Lucky Tree** (`-26, 42`) → `S7` Jelly Palm Lagoon (`-28, 48`) → Tangerine Agate Arch → `Bubble Villa` & `SipZip` (`-22, 50`, L0) | Pocket Forest root arch → green ooze pipes & dry grate (with recessed `Cronen 343` glow) → rainbow coin tree → boardwalk → blue-orange banded agate arch revealing toy-scale villa table. | Turns messy slime, water science, reusable bottles, and forced-perspective doll playsets into one unforgettable west-wing progression. |
| 4 | **Blister Key Ascent** | `S3` Goo east exit (`-18, 38`, L0) → `S4` Vinyl Arches (`-12, 42`, L0) → **`L6` Vinyl Vault (`-12, 44`, L1)** | Glowing `Sludge Wink` bead threads 5 giant blister arches into a double-height lightwell & collector stair/lift rising straight into 7 illuminated collector windows upstairs. | Converts casual ground-floor curiosity directly into high-value soft-vinyl gallery visits (`L6`) and adjacent `L5` action figures. |
| 5 | **Long Neck → Garage → Robot Elbow → Controller Traces** | `SD` Fossil Dig (`-18, 60`, L0) → `S5` Understone (`-30, 60`, L0) → `G1` Relay Works (`-26, 74`, L0) → `GX` Game Night (`-6, 74`, L0) | Overhead prehistoric long neck leads under slate shutter into Matt's sleeping-mech garage → rock-cut hinge morphs into giant robot's elbow → twin brass floor seams split into `GX` controller contacts (`Power Duo`). | Connects construction, dinosaurs, model kits, mecha, consoles, playable kiosks, and board games in one continuous northwest loop. |
| 6 | **Garage Door to Latch Hideout** | `S5` Matt's Garage Door (`-32, 64`, L0) → **`A2` Crystal Choir `Latch Pocket Hideout` (`-32, 54`, L2)** | Hand-height miniature garage door & spring pull at `S5` exit vertically echoes the boxed `Latch Pocket Hideout` puzzle lock two decks directly overhead in `A2` (same northwest stone core!). | Rewards repeat explorers across floors and bridges model-kit builders (`S5`) to puzzle/geode collectors (`A2`). |
| 7 | **Chime to Marble Escapement** | `L2` Listening Room (`-28, 22`, L1) → `L3` Clock Garden (`-28, 30`, L1) | Last note of `Crown Chimes` releases an overhead brass marble ticking across the ceiling into `L3`'s orbiting gears and wind-up escapement over petrol-blue `Bellwater` reflections. | Pairs musical instruments with kinetic wind-ups and marble runs while keeping both rooms acoustically calm. |
| 8 | **Loom Thread to Full-Size Room Twin** | `A1` Opal Atelier (`-14, 10`, L2) → South Gallery (`0, 8`, L2) → `A3` Cloud Room (`+14, 10`, L2) → `A3-Q` Quiet Room (`+32, 8`, L2) | Prism Heddle's illuminated ribbon thread leaves a dollhouse in `A1`, bridges the sunlit South Gallery, and expands into `A3`'s full-size furnished Cloud Room twin, reading den, and quiet room. | Unites fashion dolls, couture, mini homes, plush, pocket pals, and `Grove` home textiles into one co-equal luminous Attic experience. |
| 9 | **Canopy Seed & Vitreel Shards** | `A3` Grove Room (`+24, 34`, L2) → `A4` High Orchard (`+22, 48`, L2) → North Shard Bridge (`0, 48`, L2) → `A2` Crystal Choir (`-16, 48`, L2) | Grove textiles face `Lunar Vine` crescent & `Thrum` blooms → alien seed silhouette repeats on `Ravine Club` trail packs → angular glass shards from `Vitreel Guide` in `A4` lead directly west to `Vitreel` in `A2` bay 45. | Closes the entire Attic into a seamless 360° discovery loop (`A1 → A2 → A4 → A3 → A1`). |
| 10 | **Die-Cast Pit Window to Double-Height Canyon** | `S8` Skyway (`+18, 42`, L0) → Glazed Pit Wall (`+18, 48`, L0) → `R1`–`R3` Canyon (`+24, 64`, L0) → Loop Canyon Overlook (`+12, 62`, L1) | Miniature die-cast racers loop through a rock arch beside a glazed pit wall overlooking real ride-on bikes, 4×4 trucks, and overhead hovering skiffs, viewed again from the Loop balcony above. | Preserves the thrill of shared vehicle enthusiasm while maintaining 100% physical safety isolation between miniature toys, pedestrians, and full-size ride-ons. |

---

## 5. Hardest Unresolved Boundary Conflicts (For Director Arbitration)

### 5.1 Primary Escalation: Double-Height Ride-On Canyon (`816 m²` Void) vs Attic Structural Span (`A4`) & Loop Service Core (`L4`)

Preserving the **Double-Height East Ride-On Canyon (`x: +14..+38, z: 48..82`, `12.0 m` clear)** is non-negotiable for safe, thrilling in-store ride-on testing (`R1`/`R2`/`R3` + 68 m test loop + overhead floating skiff) and directly fulfills `connected-worlds.md` (*"Keep the east side double height"*). However, it creates the sharpest multi-agent conflict in the entire building across **Agents 1, 6, 7, and 8**:

1. **Structural Span Collision with `A4 High Orchard` (Agent 1 & Agent 3):**
   - In the compact `76 × 82 m` footprint, `A4 High Orchard` (`x: +4..+38, z: 36..62`, L2 `+12.0 m`) overlaps the south `14 m` of the Ride-On Canyon (`z = 48..62`), requiring a **`24 m` clear-span transfer truss** above active riders. At `~1.8–2.2 m` structural depth, that truss cuts Canyon clear height from `12.0 m` down to `~9.8 m` right over `R3`'s floating skiff, and adds major capital cost.
   - **Three Concrete Options for Director Decision:**
     * **Option A (Recommended — Step Attic East Edge to `z = 50`, Extend `A4` East-South/North Balance):** Cap Attic L2 on the east flank at `z = 50` (leaving `z = 50..82` on the east open straight up to a lightweight clerestory roof at `+14 m` — zero transfer truss!) and recover `A4`'s `240 m²` by extending Attic slightly north on the west (`A2` to `z = 66`) and shifting `A3`/`A4` split south by `4 m` (`z = 32`). *Tradeoff:* `A3` trims from `840` to `~730 m²` (still `2.4×` Study 03!), and `TREE` Orchard Platform shifts slightly west (`x: -20..+8, z: 62`) to stay off the open canyon roof.
     * **Option B (Pay for 24 m Truss, Keep `A4` Rectangular to `z = 62`):** Keep full `840 m²` `A3` + `780 m²` `A4` rectangular symmetry; budget steel transfer truss and raise Attic L2 datum from `+12.0 m` to `+13.0 m` (or locally raise roof over Canyon). *Tradeoff:* Higher structural cost and longer ramp/lift travel (+1 m vertical).
     * **Option C (Slide Canyon North to `z = 58..88`):** Extend north building wall `6 m` on the east only (`88 m` deep on east, `82 m` on west) so `A4` ends cleanly at `z = 58` right at the Canyon's south edge — zero truss AND full `A3`/`A4` area! *Tradeoff:* Adds `~168 m²` ground footprint on the NE corner (`+2.7%`) and requires Agent 6 check on `SKY` / `TREE` hover-train curve clearance.

2. **Secondary Boundary Conflict — `L4 Sky Canteen` Front-Glass Relocation vs Back-of-House Freight & Grease Exhaust (Agents 7, 8 & 9):**
   - Moving `L4 Sky Canteen` + `DIN` to the south front glass (`x: -22..+18, z: 0..14`, L1) fixes Study 03's worst guest-experience flaw (cutting the walk from 95 m to 25 m and restoring front-glass + show + Sixth Boat views).
   - **Conflict:** Kitchen receiving, chilled/frozen pantry, and dish/waste return now sit at `z = 0..14` on Loop L1 instead of adjacent to `OPS`/`DOCK` at `z = 54..82`!
   - **Mitigation to Coordinate with Agents 7 & 8:** Route a dedicated **South-West Culinary Service Lift (`F-SW`)** directly from the West Wing `DUG` cold-storage / Underway tunnel (`x = -38, z = 12`) straight up into `L4`'s west kitchen back-of-house (`x = -22..-14, z = 2..10`). This also serves `S1` Cold Snap restocking on Station L0 without ever crossing guest checkout queues!

3. **Tertiary Interface Flag — `S4` → `L6` Collector Shaft & `S3` Wet Wall (Agents 1, 5 & 9):**
   - The vertical Blister-Key Lightwell & Collector Stair/Lift connecting `S4` (`L0`) straight into `L6` (`L1`) at `x ≈ -12, z ≈ 44` adds a third floor penetration requiring smoke-curtain/fire-compartmentation coordination (Agent 1) and verifying that wheelchair/cart users have an equally clear route via the West Lantern Lift `(-12, 24)` (`20 m` away) if the collector link is stair + lightwell only (Agent 5).
   - Backing `S3` Goo Falls + `Cronen 343` against the west staff partition (`x = -38, z = 28..54`) consolidates wet plumbing cleanly onto the crew wall (huge win for Agent 9 maintenance), provided a waterproof, acoustic-rated masonry/sealed chase isolates `S3` mist/sound from `CAFE` and `PLAY` on the crew side.
