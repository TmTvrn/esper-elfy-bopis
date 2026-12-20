# Independent final review · Spring Arcade Round 2

**Claude director's design committee** · Reviewed: Cloud Astra's [Round 2 submission](../astra-floorplan/README.md) at `a7f16655`, which builds on [Neon's Round 1](../neon-floorplan/README.md) at `720850ba`. Yardstick: the [theme park visual design guide](../theme-park-visual-design.md) (decision 14) and the two benchmarks, [Devoura's Grin Theatre](../revision/grin-theatre-devoura.webp) and [Goo Sluice](../revision/sluice.png). Review only. Both earlier submissions are preserved unchanged, and nothing in Explore or the game is modified.

Five independent seats, all Opus at medium effort, each measured the geometry themselves from `plan.py`, the sheets and the TSVs, and reran Astra's scripts. `routes.py`, `peak.py`, `service.py`, `stock.py` and `transit.py` all reproduce their published outputs byte for byte. The numbers below are the committee's own unless marked otherwise.

| Seat | Report | Diagram | Verdict |
|---|---|---|---|
| Architecture and spatial composition | [architecture.md](architecture.md) | [Loop plan and north section](architecture.svg) | Not ready |
| Themed entertainment and art direction | [artdirection.md](artdirection.md) | [Station, sections and arrival sightline](artdirection.svg) | Not ready |
| Merchandising | [merch.md](merch.md) | [Stock density by room](merch.svg) | Not ready |
| Guest experience | [guest.md](guest.md) | [Routes, pinches and amenities](guest.svg) | Not ready |
| Operations | [operations.md](operations.md) | [Service, tunnel and egress](operations.svg) | Ready with changes |

## Verdict

**Not ready for 3D development of the final layout.** It is ready for a **massing-only section study**: grey boxes used to settle heights, structure and the vertical strategy. Run that study together with a focused Round 3 on paper.

The submission is unusually rigorous. It reproduces, it is honest about what is untested, and its catalogue ledger is exact. But the brief warned that "a compelling written description can disguise an ordinary physical layout", and that is what we found. The drawn plan is a field of similar rounded rooms of about 170 m² each, sitting under one 6 m ceiling around a spring that can be seen from most of every floor. The two benchmark moments cannot physically fit where they are drawn. The worksheets describe a world-class park. The geometry describes a well-organised exhibition hall.

## What deserves preservation

- **The organising idea.** One spring and a three-deck Tidekeeper as the weenie, entered under a low rock brow (§2 squeeze and reveal). The quick-purchase or long-way choice at the door is a strong first decision.
- **Opt-in scares with a bright bypass** (Grin's 4 m bypass), and the reduced-motion stills.
- **The catalogue ledger.** All 204 stock products in `placement-schedule.tsv` match `inventory.tsv` and the products ledger by name and capacity, with no orphans or duplicates. The totals add up: 177 visible, 213 behind and 300 reserve, for 690 units. No product is wider than its slot.
- **The train circuit:** 884.2 m, a 6.90% maximum grade and R20 curves, with honest lap times.
- **Separate arrival streams** for cars, flying guests, staff, pickup and freight (sheet 02), and the west service spine concept.
- **Reproducible tooling** (`verify.py`, `routes.py`, `peak.py`, `service.py`, `transit.py`), plus the habit of separating study checks from live-walk tests. Keep both for every future round.
- **The worksheets as a format.** Every area is described against §18. The content now has to be made true in geometry.

## Critical defects

Each defect below was found independently by two or more seats.

1. **Grin Theatre cannot reach benchmark height.** (Architecture 1, art direction 1, operations 3)
   - L1 sits on Loop at +6 m inside the north strip, where the roof is capped at **+10.5 m** for the train at +12 (`transit.py:129`, `transit.md:28`).
   - After structure (Astra's own span/12) and roof build-up, that leaves **≈2.6–3.4 m clear**.
   - Devoura's Grin Theatre needs **≈6–9 m** of proscenium plus rigging. The "velvet vault" in the worksheet is unbuildable there.
   - No approvals row checks upper-floor clear heights. Grin also has no backstage door.
2. **Goo Sluice is a box, not a tunnel.** (Art direction 2, architecture 8)
   - S3 is **17 × 16 m** with **≈4.2–5 m** clear. Its dry walk is **8.6 m**, or about 16 m at best. The overhead slime at 3.4 m leaves roughly a 1 m band for the giant and the pipes.
   - The benchmark is a long, receding, enclosed gallery with tanks on one side, a creature looming overhead and product on the other.
   - Its door is 6.7 m from the spring's edge, so there is no buffer between two big moments (§8, §17 "no quiet space").
3. **The close mountain has no geometry** (decision 11). (Art direction 3, architecture 4)
   - It is drawn as a wavy line 24–42 m **behind the freight apron and air cage**, opposite every guest arrival.
   - To show over a +16 m roof from the arrival walk it would need to be **≈93 m** tall, or ≈119 m over +20.
   - The "walkable shelf of rock" is a 4 × 55 m strip. Interior rock never meets exterior rock, and the train never enters the building.
4. **One ceiling, one room type, one view.** (Architecture 3–4, art direction 6–7)
   - 81% of the ground floor and 53% of public room area sit under a uniform 6 m storey. Only the spring and the canyon are double height.
   - The 28 public rooms are near-square, with a median of 174 m². Rooms repeat almost exactly from deck to deck, with plan overlap of 0.73–0.92.
   - Straight vistas run 60–80 m. The spring is visible from **60–73% of open floor**, or 75–90% of all floor, depending on the sampling basis.
   - These are the guide's §17 mistakes: equal detail everywhere, a landmark visible from everywhere, and neighbours sharing ground, light and skyline. They also miss Steven's "dense aisle into a broad clearing".
5. **The store is a gallery, not a toy store.** (Merchandising 1–3)
   - `plan.py:86-96` gives each department **one identical 0.6 m run**. That totals 149.4 m of shelf over 4,749 m² of sales rooms, or **1.9% of the floor**.
   - Outside checkout, 130 products have one face and 36 have none. There are no peg walls, glass cases or endcaps.
   - **Seven rooms sell nothing:** Game Night, Fossil Dig, the Vinyl room, Clock Garden, Cast Parade, Vinyl Vault and the paper houses. Together they are 1,191 m², 25% of the sales floor, and include every collector destination.
   - Mecha and model builders have no home.
6. **Vertical circulation is a bottleneck.** (Guest 1, 3; architecture 2)
   - Every cart, stroller, wheelchair and hover cart uses **three single-party lifts** (3.2 × 3.2 m shafts) or a 2.6 m spiral that runs about 205 m from L0 to L2. There is no escalator, travelator or public stair.
   - The hub ring pinches to **3.0–3.8 m** exactly at the lift landings, below Astra's own 4.1 m rule.
   - `peak.py` uses 20 s lift legs. At 30 s, the family trip finishes at 796 s, against 676 s published.
7. **A single freight lift carries the whole operation.** (Operations 1–2)
   - FL-OPS is the only cart route between the store room, the drive-up base and the tunnel. Refills, online-order picks and the performers' route all pass through it twice, so it runs **88–98% busy with no fallback**.
   - Online orders are picked from public shelves through the tunnel, taking **8.8–10.3 min per order** against the assumed 7 min, so pickup demand runs at **133%** of picker capacity.
8. **Basic guest and building systems are missing.** (Guest 2, 5; operations 4–5)
   - There is one washroom stack, in the south-east corner, with no general toilets. The farthest room is 85 m away, and the north-west quadrant has no water or nursing room.
   - No public seating, lockers, cart corrals or upper-floor lost-child points are drawn.
   - Waste and kitchen traffic cross public floor.
   - There is no L2 refuge, no exit widths and no fire-apparatus lane.
   - Plant space is 1.2% of floor area, with no risers. The spring, lagoon and goo channel share one 64 m² pump room.
   - The package never states a **design-day attendance**, so no washroom, lift, seat or locker count can be judged.

## Overlooked opportunities

- **Sink Grin into a recess.** An auditorium at about +1.5 m under a Loop opening gives Devoura 8–9 m and matches the brief's own "audience in a recess". The scare then sits physically below the family deck, which is better staging.
- **Use the mountain as the berm and the train's portal** (§2 berm, §16 Cars Land). Move its shoulder north-east and east, within 15 m of the SKY and RAIL stops, and carry the train over the arrival walk on a rock arch that continues into the entrance brow. Exterior rock then becomes interior rock, as at Tokyo DisneySea, where one mountain does many jobs.
- **Give each wing one tall moment.** The west wing holds both benchmarks and has no space taller than 6 m.
- **Run one visible water thread** from the spring through Goo to the outdoor dock (§6: water ties lands together).
- **Use forced perspective on the miniature village.** Move the spiral ramp 3 m off the show edge so full-size guests stop standing at its +13.64 m roofline (§4).
- **Make collector rooms the dense, quiet, high places.** Vinyl Vault and Cast Parade are ideal prospect-and-refuge galleries once they are stocked.
- **Pick online orders from the store room:** 31 m, no lift, about 3.5 min per order. This one choice relieves FL-OPS, the tunnel and the public floor.

## Recommended changes

These are spatial and measured. Full coordinates are in the seat reports.

| # | Change | Why | Seat |
|---|---|---|---|
| 1 | Sink the Grin auditorium to about +1.5 m. Otherwise move the TREE stop so the north roof rises, or swap Grin into the 8.1 m canyon. Add a backstage door from an extended staff wing. | Gives the benchmark height of 6–9 m clear | Architecture R1, art direction |
| 2 | Open a 6 × 16 m double-height slot over the Goo channel, giving up 96 m² of Loop. Straighten the walk to 16 m or more with receding arches, and add a 6–8 m buffer before the spring. | Gives the benchmark a tunnel and a forced-perspective depth | Art direction |
| 3 | Give the mountain a footprint and height. Put its shoulder north-east and east facing arrivals, with a rock arch carrying the train into the entrance brow. | Decision 11, §2 berm, §16 | Art direction |
| 4 | Consolidate pods into 2–3 streets per deck, with named dense aisles opening into broad clearings. Break the 60–80 m vistas with offsets. Stop repeating rooms deck to deck. | §2 hide and show, §17, "leave room to breathe" | Architecture, art direction |
| 5 | Move the lift cores outward to give a hub ring of at least 6 m, and add travelators or more cars (decide the strategy). | Vertical flow; meets Astra's own 4.1 m rule | Architecture R2, guest |
| 6 | Re-merchandise as a toy store: mixed fixtures (peg walls, glass, endcaps, gondolas), stock in every sales room, a mecha home in Relay Works, and growth bays of about 6 m feminine, 6 m mecha and 8 m collector. Add an `approved_art` column and link the research rows. | A believable store, and no art duplicated | Merchandising |
| 7 | Add a second cart lift at x −44.15…−40.35, z 45.5…48.9. Pick online orders from OPS. Give waste its own bay at the freight apron. Add recessed staging at the freight landings. | Removes the single point of failure | Operations |
| 8 | State a design-day attendance. Add a second wet core in the north-west, seating, lockers and cart corrals. Draw exit widths, an L2 refuge, a fire lane (at the fiction level if Steven prefers) and MEP risers. | Basics that can be checked | Guest, operations |
| 9 | Move the stair cross-aisle (z 40–43.6) out of the S7 lagoon. Separate the 6.5 m south-east train/WC/play/freight pocket. Give TREE waiting space. | Calm handovers and safe pinches | Art direction, guest |
| 10 | Give each worksheet's palette real colour values and lightness targets, so the grayscale test can run. G1/S5, L1/L6/S4 and L5/REST1 likely collide. | §7, §18 final checks | Art direction |

## Plan document defects vs 3D blockout tests

- **Fix on paper, Round 3:** items 1–10 above. Grin height, the Goo volume, the mountain footprint, the plan type and ceiling variety, the lift strategy, shelving and stocking, the second freight lift and picking source, attendance and amenities, the cross-aisle and pockets, and palette values.
- **Test in the massing blockout:**
  - the exact spring sightlines once walls exist, and the fossil neck;
  - Orchard daylight and the night versions;
  - real lift waits;
  - exit distances with furniture;
  - dining aisle spacing;
  - the aerial cage's interlock with the train;
  - the off-axis view of the Tidekeeper's eyes;
  - lit grayscale.

## Decisions for Steven and Cloud Astra, in priority order

1. **Grin:** sunken auditorium (recommended), raised north roof by moving TREE, or a ground-floor theatre.
2. **Plan type:** keep the open hall of pods, or consolidate into streets with named clearings and one tall moment per wing (recommended).
3. **Goo Sluice:** spend about 96 m² of Loop for a double-height tunnel (recommended), or accept a low gallery.
4. **Mountain:** move it to face arrivals and carry the train through it (recommended), or keep it north behind freight.
5. **Store character:** a stocked toy store with mixed fixtures (recommended), or a one-face gallery. Also decide which collector rooms get stock, and whether mecha goes to Relay Works or Matt's Garage.
6. **Vertical strategy:** travelators, more lift cars, timed lift calls only, or send-to-pickup, plus a hub ring of 6 m or more.
7. **Design-day attendance figure.** This unlocks the washroom, seating, locker and lift counts. Also decide one wet core or two.
8. **Operations realism:** a second cart lift; online orders picked from OPS or public shelves; whether the 690-unit stock level is a game simplification or sized to the dock; a walk-in pickup point at Guest Help.
9. **Fire and egress scope:** designate a lane and refuges, or treat them as outside the fiction.
10. **Research billboards:** physical faces beside their products, or texture-only references. Either way, add the `approved_art` link.

*Stop here for Steven's approval. No 3D work has started.*

---
_Generated by [Claude Code](https://claude.ai/code)_
