# Operations seat · Spring Arcade (Astra Round 2, a7f16655)

Scope: back of house, stocking, receiving, BOPIS fulfilment, dining supply, utilities, egress and whether a later employee simulation could run here. Diagram: [operations.svg](operations.svg).

**Method.** I copied the submission into a scratch mirror and reran `service.py`, `stock.py`, `routes.py` and `transit.py`. `service.md`, `fixture-capacity.tsv`, `placement-schedule.tsv` and `routes.json` came out byte-identical. The transit figures match (884.20 m plan, 6.9043 %, R20, 326.1 s lap). Every new number below is my own, computed by `fpr/operations-tools/*.py` on Astra's own `plan.py` geometry. Routes use a 0.25 m Dijkstra grid with rooms treated as open and fixtures as solid. Clearance radius is 0.45 m for a person and 0.6 m for a cart, plus Astra's 1.25 m stair approach. Unless noted, lift legs assume a 30 s wait, a 16 s door cycle and 1 m/s travel. Carts move at 1 m/s.

## 1. Verdict: ready with changes

The plan is ready with changes. Astra kept the back of house compact on the west side, separated arrivals into bands and put an Underway beneath the guest floor. That skeleton is sound, and it maps well onto the game's existing Stage 03 → Bay 03 loop. But all logistics run through one cart lift. Online orders are picked from public shelves by way of the tunnel. Reserve is display-scale. Waste has no way out except through the pickup bays or the clean dock. Fire access and refuge are not drawn. None of these fixes moves a public room. All of them sit in the west wing, the cores and the Underway. **Public-area blockout can start. Fix defects 1–5 in the plan before blocking out the back of house.** Decision 8 defers the employee slice, but these defects would block it later.

## 2. Preserve

- **The west wing as one back-of-house band** (x −70…−40). DOCK, OPS, DUG, MEP, the crew entry and the crew deck all sit on one side, beside the five arrival bands at the west gates (`transit.py` SITE: Freight, Staff, Pickup, Return, Crew). This is §15 "put it outside" done properly, and Neon's forecourt clash with BOPIS is gone.
- **Underway at −4.5 m.** Four stairs descend to it. It has an 8 m west spine, a 6 m south loop and a 4 m north trunk, and every freight shaft reaches it. It follows the Magic Kingdom tunnel model the guide cites in §15.
- **DUG as specified in the brief.** It has 8 numbered reverse-in bays, 4 holding places, ambient, chilled and frozen holds, a packing bench, returns and 12 carts. Bay 03 and Stage 03 match `game/src/game/stations.js`, so the shelved FLASHFOLD loop keeps its vocabulary.
- **The dock sequence.** Inspect, reject quarantine, unpack, oversize, aerial cage and four berths labelled cold, dry, return and oversized.
- **Crew facilities.** 182 lockers against Astra's 162-person overlap, separate costume lockers, a free crew kitchen with its own lift, and briefing at PLAY. These meet the brief's "A shift worth working".
- **Honest limits.** `staff-access.tsv` records second approaches. `approvals.md` J/K/M/P explicitly hold egress, atrium, kitchen transfer and aerial freight. Keep this candour.

## 3. Critical defects

**1. Critical. FL-OPS is the only cart path between stock and the building. [doc]**
OPS and DUG reach the Underway only through FL-OPS (`rooms.tsv`: x −44.15…−40.35, z 40.3…43.7). Sheet 06 note 01 says "one cart at a time". WL-W carries waste and DW-SW carries food, so neither can substitute. The following all pass through FL-OPS twice: every refill of every public shelf, every BOPIS pick, the hidden performer route to SHOW, and the Mab stocking trip (audit 02 takes Mab from OPS5.2). Load estimate: 32 BOPIS orders/h × 2 legs, plus about 12 stock trips/h × 2 legs, is 88 legs/h. At 36–40 s per leg (peak.md uses 40) that keeps the lift **88–98 % busy**. If FL-OPS fails, fulfilment and replenishment stop entirely, or carts cross the public Station. Peak.md tests closing a passenger lift but never FL-OPS. *Employee:* queues at the lift dominate every trip. *Sim:* one resource deadlocks every agent.

**2. Critical (simulation), major (plan). BOPIS picks from public shelves through the tunnel. [doc]**
The tested runner goes DUG → FL-OPS → Underway → FL-NE → A4, 108.06 m one way (`routes.json`). Picking at the shelf face, I get:

| Item | One way | Round trip + 27.5 m to Bay 03 | Lift legs | Total time |
|---|---:|---:|---:|---:|
| A1 (L2) | 121.5 m | 270.5 m | 4 | **10.3 min** |
| A4 (L2) | 112.9 m | 253.2 m | 4 | 10.0 min |
| R2 (ground floor) | 125.3 m | 278.2 m | 4 | 10.0 min |
| L1 Grin | 99.8 m | 227.2 m | 4 | 9.4 min |
| S5 (ground floor) | 89.2 m | 205.8 m | 4 | 8.8 min |

Times include 30 s to pick and 90 s to pack. Ground-floor items detour down and back up 4.5 m because OPS and DUG have no Station door. `service.py` assumes 7 min per pick. At 10 min, four pickers manage **24/h against 32/h demand (133 %)**, not Astra's 93 %. The game's timed order race would be dominated by lift waits.

**3. Major. Reserve is display-scale, not zoned and missing for half the range. [doc]**
`placement-schedule.tsv` gives OPS reserve to only **88 of 179 shelf SKUs. 91 have none.** When their shelf empties there is nothing to refill, so the game's "empty shelf → reserve" outcome cannot happen for them. Total OPS reserve is 204 units in 8 bays × 2 decks (`stock.py` `reserve()`, items ≤ 760 mm tall), inside a 6 m storey. Lanes are assigned widest-first regardless of zone, so A4's reserve is scattered over 15 slots in all eight bays. Meanwhile the dock is sized for 16 loads/h (`service.md`, Berths 55 %). As an assumption, about 290 units/h (150 paying groups × 1.5 items plus 32 BOPIS × 2) would empty the 390 units on the floor plus 204 in reserve in roughly two hours. The floor plan's receiving and its storage disagree by orders of magnitude.

**4. Major. No recessed staging, and every freight landing opens into the commons. [doc]**
The brief asks for "recessed staging near each department" and for the person stocking the tooth girl to know "where to park the cart". `verification.md` records nine lift landings in the commons and no staging rooms. Audit 05 mentions a "service recess" that is not drawn. For Grin, the trip runs FL-NW → 28.4 m across the public L1 and through the scare baffles to the stage. Grin starts at z 58 and PERF ends at z 55.5, so **the theatre has no backstage door**. A costumed performer bound for SHOW walks 77.3 m across public L1, or takes FL-OPS → 94.4 m of tunnel → FL-SE plus two lifts. This conflicts with §15 and the brief's "backstage entry".

**5. Major. Waste and kitchen reverse flow. [doc]**
(a) SWV (x −48…−40.5, z 22…27) is landlocked by DUG, MEP, OPS and the public wall. Waste leaves either through DUG, 28.0 m past the chilled order holds, or through OPS and the clean dock, 62.6 m to berth 3. No compactor or waste bay is drawn at the apron. SWV also combines waste with power.
(b) L4 has no back-of-house door. Clean food, dirty returns and sealed waste cross 4.0 m (to FL-SW) and 5.3 m (to DW-SW) of public L1 floor. FL-SW carries both clean food and waste, separated only by time window.
(c) On L1, WL-W opens 1.1 m from the CAFE crew prep counter (x −51…−48.5).
(d) Kitchen waste rides two lifts: FL-SW down, then WL-W up.

**6. Major. Egress is incomplete on the drawings. [doc] Distances: [3D test]**
These are my worst-case figures from any point to the nearest exit:

| Floor | Exits | Worst | p95 |
|---|---|---:|---:|
| L0 | Astra's basis (all stairs plus P0, EAST, NORTH) | 37.5 m | 29.7 |
| L0 | P0, EAST and NORTH doors only | **69.8 m** at (−39.5, 59) | 56.7 |
| L1 | 5 stairs | 52.2 m: DIN tables at 0.85 m gaps form a 23 m dead-end strip | 33.7 |
| L1 | ST-N2 lost | 58.0 m | 48.5 |
| L2 | 4 stairs | 43.0 m | 37.1 |
| L2 | ST-NE lost | **60.5 m** | 48.4 |
| Underway | 4 stairs | 46.2 m. FL-N stub is a 39.7 m dead end | 41.1 |
| Staff L0 | Crew stairs only | 60.2 m at the DOCK NE corner; personnel doors at the berths are not drawn | 36.6 |

All of these pass a sprinklered 76 m limit. L1 and L2-with-one-stair-lost exceed a 45 m multi-direction shop limit. The documents have three real gaps:
- **No L2 refuge.** Audit 04 asks for a 2.4 × 3.6 m lobby per stair, but none is drawn. The 4.6 × 9 m shafts cannot hold one.
- **No exit door widths** anywhere.
- **ST-NW discharges into the hall at L0.** It backs onto the staff wing, so people coming down from L1 and L2 still face **57.7 m to P0**.

**7. Major. No fire-apparatus face. [doc]**
- East: the at-grade guideway (x 70, z 4…32), the platform and the veranda.
- North: the SKY guideway and bridge at +6.
- South: the arrival walk under the viaduct has 4.01 m clear (transit.py), below a typical 4.11 m apparatus clearance. The 16 m flying pad sits 1 m off the façade (Air z −17…−1).
- West: DUG bays and berths line the wall, and the apron lies 14–42 m out.

For an 18 m tall building, no side offers an aerial-apparatus lane.

**8. Major. Utilities are undersized and not drawn. [doc]**
MEP, MEP2, SWV and PUMP total 253 m², **1.2 % of the 21,189 m² of plates**, with no stated rooftop zone. There are no vertical MEP risers among the 413 m² of cores per floor. Also missing: a grease shaft (L4 sits under L2 REST), a sprinkler valve and fire-pump room, a show-control room for Grin, SHOW and the Tidekeeper boat lift, and atrium smoke plant for the open spring, helix and canyon. PUMP (64 m², x −17…−9) sits under the spring edge. It is the only waterworks for the spring basin, the boat lift, the Lagoon S7 and the Goo Falls channel. Goo cannot share filtration with clear water. transit.py forbids plant over the north roofs (0.399 m reserve).

**9. Minor.**
- HUSH sits over DUG (Astra flags this).
- All 8 bays are served through a single runner door at z 10.5, sharing the strip with the ST-CS discharge at z 5.
- The aerial cage is 3.75 m beside the +12 train corridor and needs a drop interlock tied to train passes. [3D test]

## 4. Overlooked opportunities

- **Forward pick from OPS.** OPS aisle → DUG is 31.1 m with no lift (my route). A one-item pick becomes 89.5 m in about 3.5 min, and four pickers then reach 68/h. Public shelves stay for overflow and on-floor theatre.
- **Walk-in pickup.** Guests who arrive by train, on foot or by air cannot collect an online order, because only drive-up exists. A locker or counter wall at HELP (x 7…11, z 6…11) beside P0 would give the brief's "five-minute errand" its fastest form. It can be fed from the Underway by the existing FL-SE/DW route or a small parcel lift.
- **Visible stocking as show.** The guide's "follow a carton" wants the last worker opening a case. Staging alcoves with a themed hatch, for example at the Print Shop parcel tube in worksheets S2, make replenishment part of the story instead of carts left in an aisle.
- **Taller OPS racking.** A 6 m storey with 2 decks wastes height. Four decks roughly double reserve to about 400 units with no extra floor.
- **Game mapping.** The current loop (shelf → reserve → Stage 03 → Bay 03) already matches OPS → DUG → Bay 03. Name the OPS lanes as the game's "Reserve" faces now.

## 5. Recommended changes

1. **Add FL-OPS2** at x −44.15…−40.35, z 45.5…48.9. That is the free strip between OPS and the ST-NW wall, directly north of FL-OPS, over the existing Underway slab (−48…−40, 46…50). Give the pair a shared lobby. Test the closure of either lift in peak.py.
2. **Change BOPIS sourcing** to forward pick from OPS. Rerun `service.py` with a measured pick time: about 3.5 min from OPS and about 10 min from the floor.
3. **Reserve:** give every shelf SKU at least one reserve unit, keep each zone's lanes contiguous (change `stock.py` `reserve()` to group by `new_zone`) and go to four decks.
4. **Staging alcoves** of 3.2 × 3.0 m beside the five freight landings on each public floor, recessed behind a themed hatch. That costs about 48 m² per floor out of 2,100–3,800 m² of remaining floor. **Grin backstage:** extend the L1 west-wing slab north over DOCK at x −48…−40, z 56…66, under the existing +10.5 roof cap, so that PERF runs along Grin's west wall (x −39) and gains a stage door near the stage (−29, 73) and the Mab case (−38.4, 69).
5. **Waste:** move SWV to the west wall as a compactor bay at x −70…−66, z 62…72 off berth 3, kept apart from the cold-berth inspection.
6. **Kitchen:** add an L4 back-of-house vestibule west to CAFE at x −40…−34, z 9…13, north of ST-SW. Move WL-W's L1 door away from crew prep.
7. **Egress:** draw a refuge lobby and door widths for each stair. Give ST-NW a protected corridor through the 4.5 m strip to the crew exit, or an exterior door. Add a second exit to the FL-N stub.
8. **Fire lane:** designate x −40…40, z −1.5…−9.4 along the south façade as a 7.9 m apparatus lane and move the flying pad at least 10 m south or east.
9. **MEP:** reserve a rooftop plant zone on L2 at about z 0…40, four 2 × 3 m risers (one per quadrant), a grease shaft inside L4, a sprinkler and fire-pump room in the west wing, a show-control room, and separate goo and lagoon plant beside PUMP.

## 6. Decisions for Steven and Astra (prioritized)

1. **Second cart lift, or a single point of failure?** I recommend the paired FL-OPS.
2. **Where do online orders come from?** OPS forward pick (fast, hidden, matches Bay 03), or the public shelves (visible staff, slow, lift-bound). A hybrid is possible.
3. **Stock scale.** Declare that 690 units is a game abstraction, or size reserve and racking to match the 4-berth dock.
4. **Add walk-in pickup at HELP** for train and foot guests, or stay drive-up only.
5. **Grin and performer back of house.** Extend PERF to touch Grin, or accept performers using the tunnel and public floor.
6. **Waste bay at the apron**, or continue to share DUG and the clean dock.
7. **Fire realism.** Designate a lane and refuge, and move the pad, or treat emergency access as out of scope for the fiction.
8. **MEP allowance.** Reserve risers and a roof zone now (cheap), or after blockout (costly to retrofit around the helix and train).

*Document defects: 1–8. To test during 3D blockout: egress distances once partitions and furniture are in, DIN aisle spacing, aerial-cage and train interlock, and lift wait times under real call patterns.*
