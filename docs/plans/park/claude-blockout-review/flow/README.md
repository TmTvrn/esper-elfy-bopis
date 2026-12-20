# Flow seat · guest and staff movement

Base: Astra's `astra/park-spring-arcade` at 8ad5c9f0. Lane: Astra's priority 4. That covers approach distances, discharge, step-free routes, chair pull-out, cart pinches, lift loss, queues and wayfinding. Files changed: `plan.py`, `verify.py`, `layout.json`, `access.tsv` and `palette.tsv` (all regenerated), plus `merch.py` and `stock.json` for the selling hand-off. Images are 1088 × 648 colour frames from the rebuilt study (`before-*` / `after-*`).

## Results

| Measure | Before | After |
|---|---|---|
| Worst guest first approach (decks 0, 1, 2, G) | 43.71 m, Canopy dining | **35.56 m**, Relay Works (unchanged) |
| Canopy dining (DIN) | 43.71 m, worst alternative 55.51 | **34.71 m**, alternative 37.71 |
| Paper houses (A3S) | 42.24 m | **33.99 m** |
| Worst staff approach | 50.64 m, Free kitchen | **32.60 m**, Changing (unchanged) |
| Free kitchen (CAFE) | 50.64 m | **17.84 m** |
| Underway plant (PUMP) | 37.34 m | 37.34 m (not in lane) |
| Disconnected samples | 0 of 92,827 | **0 of 90,289**. Fewer samples because there are more fixtures, not lost floor. |
| 2.4 m cart to every Station room | Sluice and Agate Lagoon cut off | **all rooms reached** |
| Queue pads on the 11 traced through routes | 0 (cart bays on 3 routes) | 0 (cart bays on 0 routes) |

`python3 -B verify.py` passes: 36,158 disjoint pairs, 54 of 54 rooms, track and terrain checks. It also asserts a new passing-bay clearance. `envelope.py` passes: DIN cross aisle 1.25 m with chairs pulled 0.6 m. `simulation.py` passes unchanged. `merch.py` regenerates `placement-schedule.tsv` byte-identical: 3,629 records, 204 stock IDs, 690 units.

## §18 scorecard: "always clear where to go next" and the flow checks

| Place | Street | Room | Hand | Note |
|---|---|---|---|---|
| Entrance ([after](after-entrance.jpg)) | pass | pass | pass | The spring is on axis under the Sixth Berth sign. The teal cart line leads in. |
| PL-W landing, Station ([after](after-liftW0.jpg)) | pass | weak | weak | The spring dominates. A root column sits on the door axis. No shop signs face the landing. |
| PL-E landing, Loop ([after](after-liftE1.jpg)) | pass | pass | weak | Reunion and Reed baths signs read. The Canopy direction is hidden behind the coil. |
| PL-N landing, Attic ([after](after-liftN2.jpg)) | pass | weak | weak | Seed village and spiral read strongly. Side-shop signs are small under a heavy soffit. |
| Spring rim, Loop, looking south ([before](before-springrim.jpg) / [after](after-springrim.jpg)) | pass | **weak** | fail | No stair sign faces the floor. The new Pond stair now hides the Pond court. See objection 1. |
| Reverse: Canopy west end looking east ([after](after-reverse1.jpg)) | pass | pass | weak | The east stair door reads as a teal mass. Its exit sign faces the façade. |
| Sluice mouth ([before](before-sluice0.jpg) / [after](after-sluice0.jpg)) | pass | pass | pass | The amber grating draws you in. The lift front no longer pinches it. |
| Grin house right, seats occupied ([after](after-grinG.jpg)) | pass | pass | weak | Exit sign is visible. Ramp reservation marked. Its stage join is unresolved. |

Motion-off makes no difference to these routes: nothing on the floor moves except the spring and the train, and both stay outside the walking grid.

## Objections

1. **Every stair sign faces the wrong way** ([after-springrim](after-springrim.jpg), [after-reverse1](after-reverse1.jpg)). `model.mjs` puts each stair's tag on the south face (`z-.07`). South stairs open north, so their exit signs face the façade glass and guests on the floor never see them. This breaks §18 "always clear where to go next" for egress. It belongs to ops-light (`signs.mjs`) or architecture (model.mjs).
2. **The Pond court is now hidden behind the stair** ([before-pond1](before-pond1.jpg) / [after-pond1](after-pond1.jpg)). Moving the court east trades its diagonal reveal for 9 m off dining egress. A 9 m frontage still faces north (x 30.6–35.5 is open). Give Pond a lantern or seed-ring marker above the stair roof so you can see it from the rim.
3. **Losing a lift bank roughly doubles step-free walks.** The worst walk to a working landing is 42 m on Loop and 40 m on Attic with all banks in service. It rises to 60.5 m on Loop with PL-W lost (Sky Canteen) and 68.2 m on Attic with PL-W lost (Quiet garden). Losing PL-E makes it 66–67 m on all decks (Pond). The limited programme in `service.md` should send PL-N cars to Attic first when PL-W fails, and sign the spiral as the step-free bypass. Nothing in the scene marks where the spiral meets each deck yet.
4. **The Grin side exit is not step-free.** The G-level side door (−21.4, 71) drops 1.5 m by stair into Relay Works. I added a lift-lobby refuge, so assisted evacuation has a waiting place. Continuing the discharge from that stair to ST-N2 is still open.
5. **The Pond stair refuge touches the Main-to-Pond route** within 0.5 m. Every stair refuge in the model sits like this, so I left it. A real refuge would need a lobby.

## What I changed and why

- **Pond stair ST-P** [22, 0, 4.5, 9] on Station, Loop and Attic, with a 2.4 × 3.6 refuge. It is a protected stair, and on Station it discharges straight south through the façade onto the 9 m fire lane, so it needs no internal transfer. Loop and Attic add a 1.2 m west door at (21.25, 4.5), facing the east end of the dining and paper-house rows. This is the "closer egress" `colour-review.md` asked for. It is clear of Collect and Guest care on Station. **Room boundary change for the integrator:** Pond WC0–WC2 shrink from [22, 0, 13.5, 11.5] to [26.5, 0, 9, 11.5]. The rooms still hold 7 stalls (5 + 2 accessible wet rooms), basins and the changing place, and simulation's 14-stalls-per-deck check holds. The Pond end-return wall is drawn from layout, so it follows automatically. The privacy screen was dropped because the new court has none to shield. The viewer's `roomBath` camera now looks at the stair wall.
- **Crew door into ST-SW from the Free kitchen** (Loop partition gap z 3.5–5.5, crew exit at −41, 4.5). The café no longer walks around the sleep pods. Café tables tightened to a 1.8 m pitch with rows at z 1.3 and 4.6, still 12 tables. With chairs pulled 0.6 m: cross aisle 1.26 m, 1.06 m to the meal counter, 1.75 m clear aisle to the door.
- **Sluice mouth set back 0.8 m** (south screens to z 18.8, side screens start at 18.8). The 2 m pinch between the Sluice walls and the FL-SW and MEP0 fronts becomes 2.8 m, so carts reach the sluice-to-lagoon walk. Agate Lagoon's back screen is trimmed 1 m (x −25) to widen its corner to 3 m. Story seat: please check the hand's reach against the new mouth.
- **Cart bays:** the Star Post corral moves from x −16 (it sat in front of the Pay door) to −25.5. The PL-E rear bay moves from (25, 32) to (25, 21.8), off the Rail-to-north-lift route.
- **Grin:** a non-solid 1.3 × 7.8 m house-right ramp reservation, 0.6 m rise at 1:13, from z 66.6 to the stage front, plus a lift-lobby refuge beside the GR cars. Theatre geometry needs to meet the ramp head.
- **Hand-offs applied.** Ops-light grey fixes: S1F, S7, S2 and L5 swap floor and wall colours, and A4 walls become #a77a95 and G1 walls #5279b3. Verify's 20 L* field pairs still pass. Ops-light OPS strip: I added a **passing bay** [−61.6, 37.6, 4.5, 5.6] at the drive-up to stock-control corner (−58, 42). It is clear of racks, the crew lift and Clock in, and verify asserts that. `simulation.py` still models a single lane, so ops-light should credit the bay. Selling: the five wall runs grow as empty growth (L2/W +6, SD/W +4.5, A2/W +3, L3/W +3, S8/W +1.2; 335.9 → 353.6 m). Routes, collisions and 2.4 m carts still pass. Turning island runs to face the approach is not done.
- **Architecture note:** the L1 Canyon screen [13.5, 57, 0.4, 18] is recorded here as a glazed guard, a 1.05 m kerb with glass to 3.3 m. Plan.py has no guard-type field and its geometry is unchanged.

## Later passes

Measure travel through to the real façade discharge, not just the stair door. Add door swings, people and pulled-out seats to the grid. Choose an evacuation-lift policy for Grin and both upper decks. Turn island runs so their pick side faces the approach. Add exit and destination signs that face the floor at every lift landing.
