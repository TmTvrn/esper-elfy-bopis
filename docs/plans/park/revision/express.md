# The undertow · A fast ride under Station

[Transit drawing](express.svg) · [Motion and clearance check](express.mjs) · [Existing access study](../amenities.md)

![Reversible hover-cart loop beneath Station, four landing tables and door-to-door travel times](express.svg)

**Take the long leg. Walk the short crossing.** From Star Post, roll your own hover cart onto a brass table. Choose the robot workshop. The guard closes and the table sinks beneath the shop. Watch the underside of the green wells give way to stone, then a row of pulsing drive belts. The belt lights slow as you brake. When the floor rises, the same teeth on the last belt turn in the giant robot’s elbow.

This is a proposed guided ride. The [current Explore controls](../../../../art-source/shelf-atlas/display-lab/floor/explore-nav.js) switch the camera to cart height. The new ride needs a physical cart and moving lift tables. Keep the destination visible in the cart’s small route display. Never call the display jump command, fade to black or cut between levels.

## Four through stations

| Table | Centre x, z in m | Door on Station |
| --- | --- | --- |
| A | −15.8, 10 | Star Post and the west walk to Goo |
| B | −15.8, 58 | G1 games and robots |
| C | +15.8, 58 | R1 bikes, R2 driven ride-ons and R3 hovercraft |
| D | +15.8, 10 | Water toys and the Pond walk |

Reserve a **2.60 m square** per lift table. The nearest side of the new passage sits 2.90 m below Station at the riding surface. Keep the lid underside at −0.50 m for 2.40 m clear inside. The northern run goes beneath the edge of the staff band. Keep freight on its own route at ground level. An above-floor track at the same coordinates clashes with the Pond roof, portal frames and rear wall displays.

- **Front fit.** A intersects Cozy Construct. Slide that display south 5.80 m. D intersects Ladder Track. Move the demonstration to R2. These two moves clear the tables against the existing shell plus [reviewed obstacles](../sketch.mjs). Recheck the moved demo, price targets and checkout walk in the new layout.
- **Passing space.** At each table hold |x| 11.30–14.50 as the inner aisle and 17.10–18.90 as the outer bypass. Protect z 8.40–12.40 in front and 56.40–60.40 at the back. Two 0.90 m buffered carts and a 0.50 m player proxy leave 0.90 m total in the 3.20 m straight aisle. Give way at turns. Keep the 1.80 m bypass free of queues. Use a reservation light on the cart, with no waiting line or unguarded pit.
- **Other routes.** Preserve the full surface walk, 5 m central link and 5 m east–west cross aisle at z 46.5–51.5. Maintain step-free boarding with a flush threshold and a stationary hold until the visitor accepts. The Lantern Lift stays available for Loop and Attic. This first circuit only serves Station. Staff take the separate freight lift.

## Dispatch and time

Single player. Lock the guideway in one direction per trip, choose the shorter arc and allow no opposing launches. Use a continuous rail beneath intermediate tables. At a locked departure or destination, retract that short piece of rail for the platform. Keep non-participating carts and pedestrians outside the gate. Clear the destination before dispatch. If obstructed after dispatch, brake below and wait with the guard shut.

| Route, either way | Track | Guided | Walk, ideal | Sprint, ideal |
| --- | ---: | ---: | ---: | ---: |
| Same side A–B or C–D | 48.00 m | 9.83 s | 14.77 s | 7.38 s |
| Diagonal A–C or B–D | 88.45 m | 15.55 s | 17.68 s | 8.84 s |
| Across A–D or B–C | 40.45 m | 10.87 s | 9.72 s | 4.86 s |

The guided straight saves about one third of a normal walk. Unobstructed sprinting beats every ride. The [game’s movement settings](../../../../archive/gray-store/src/game/player-state.js) give 3.25 and 6.50 m/s. The walking estimates use straight-line distance between table centres, excluding obstacles and acceleration. Guided time includes closing and reopening, two 1.50 s lift strokes, acceleration and braking. It excludes walking to the pad, choosing a stop and any wait.

Run `node docs/plans/park/revision/express.mjs` from the repository root after installing game dependencies. The study integrates a 12 m/s straight limit, 5.4 m/s bends at 6 m radius and 6.5 m/s² acceleration and braking. It reuses the [0.49 s gate timing](../../../../art-source/shelf-atlas/display-lab/floor/lift.js). The vertical strokes use continuous cubic easing, including in reduced motion. Keep the horizon level, remove camera banking, fade the passing lights and offer slower travel.

## What the test covers

- All 12 directed journeys reached the chosen pad. A 120 Hz position check rejects discontinuities larger than one speed-limited step. A forward and backward speed pass reserves braking distance before curves and destinations.
- The [shopper proxy](../../../../art-source/shelf-atlas/display-lab/floor/shopper-route.js) with margins is 0.90 × 1.52 m. A swept disk that encloses it at all angles leaves 412 mm radial spare including a half-sample allowance. All four **front** approaches connect from the door in the pedestrian planner.
- The reviewed collision list contains **no buried solids** in the proposed layer. It cannot establish foundation clearance. Prototype the excavation, services, lift pits, ceiling thickness and rear approaches against the expanded building. Check moving queues, companion turning, visibility, emergency stops, camera comfort and actual cart dimensions before accepting the timings.
- **Rendering budget.** Bake light into the ribs. Slide repeating cyan highlights and a second sparse foam strip at different speeds along the tunnel. Reuse the same mesh and UV strips with green drips under Goo. Show only the current and next rail segments beyond each bend, with opaque backs. Benchmark on target hardware before adding reflections.
