# Applied · skyway seat (Art Room, issue #45)

Scope: Opus walkthrough seat B, "Skyway Racer Loop" (`opus-walkthrough.md` section 3). This is a new feature, not a numbered verdict from Steven's review. The racers are built from the kept vehicle verdicts: Turbo Puff (Pitlane Puff, Vehicles #2), the Zoomkin scooter (Vehicles #21), Cloud Racers jets (Vehicles #23) and Dirt Angel (Vehicles #13-15, Studio #133). Their looks follow [vehicles.md](vehicles.md).

Scene file: `docs/plans/park/spring-arcade/art-skyway.mjs` (only module touched; groups `skyway0` and `night0`). Branch `claude/art-skyway` on `origin/claude/artroom` at d734940a. Coordinates are plan metres: x east, z north, height above the level 0 floor. Screenshots are small JPEGs in [skyway/](skyway/). `node build.mjs` succeeds and `Sixth-Berth.html` loads with no page errors. No commentary file, layout, schedule or other module was touched.

## What was there

S8 Skyway (x 26..35.5, z 40..52, ceiling 4.4 m) had its wall runs (`S8/W` x 34.55..35.15 z 42.9..49.1 at 2.1 m, `S8/I` x 30.3..31.2 z 46.18..49.18 at 1.6 m, `S8/E` x 29.75..31.75 z 40.7..41.3 at 1.8 m), the staff2 Stack Shift shipper at (33.95, 42.1), and the sky hoops from `fittings.mjs` (13 hoops on an oval round (31, 46) at y 3.27..4.21, plus three orange ceiling rails). The room is entered from the north: the solid return covers x 26..30.3 at z 51.9, so the open entrance is x 30.3..35.5. The floor was empty apart from the runs. Before shots: [corridor](skyway/before-corridor.jpg), [table zone](skyway/before-table.jpg), [plan](skyway/before-plan.jpg).

## What was built

One circuit, travelled in this order. Everything is rough blockout: flat colours and simple primitives, with the ribbon built as a swept mesh so the bends and banking read.

| Piece | Where | Notes |
|---|---|---|
| Launch table | x 26.7..29.0, z 43.9..45.5, user stands south (z 42.4..43.9) | Low deck 0.60 m (kid lane, x 27.3) and high deck 0.85 m (adult lane, x 28.45), signed LOW LANE and HIGH LANE. Start gates with red, amber and green lights over both lanes. A LAP 03 counter board on a stalk between the lanes, lit both sides. Both decks are reachable from the south edge, and the 0.85 m deck is within the usual seated reach height. |
| Loop pad | x 26.7..29.0, z 45.5..48.6, top 0.85 m | A solid plinth. Both lanes merge and run into the single vertical loop (radius 0.85 m, 1.7 m across, base at y 0.92, plane north-south at x 27.55..28.2, crown at 2.65 m). Two silver struts steady it. |
| Climb | x 28.2..31.7, z 47.2..51.4 | Rises from the pad to 2.84 m on a solid ribbon-on-wall viaduct. The viaduct is solid wherever the ribbon is below 2.45 m, so nobody can walk under a low part. |
| Entrance gantry | z 51.4, x 31.7..33.6, 2.84..3.1 m | The track crosses the open front of the room. Three hanger rods to the lid. A lit "SKYWAY CIRCUIT" board hangs above it at 3.55..4.1 m, facing both the corridor and the room. |
| Banked overhead lap | NE corner R 1.2, east side x 34.8 (z 50.2..44.2, above the S8/W run), SE corner R 1.2, south side z 43.0 (x 33.6..27.2) | 2.8..3.1 m. Bank follows the curvature, up to 22 degrees. East side is carried by cantilever posts in the free strip x 35.3 behind the run; the south side by hanger rods. |
| Dive | x 26.3, z 43.9..49.6, from 2.84 m to 0.64 m | Down the west edge on a viaduct wall, ending at the finish pit. |
| Finish pit | (26.62, 50.55), plinth 0.44 m | An orange catch bowl with a Turbo Puff resting in it. The circuit is not physically closed: racers are carried back from the pit to the gates, like a real toy track. |
| Night | `night0` group | Continuous orange and cyan edge lights and a dashed lime centre line on every ribbon, cyan glow panels under the overhead parts, three small point lights, and a lit floor lane strip (lime chevrons) from the entrance (31.75, 52) down to z 44.4 and west to the table at x 29.4. By day the same strip is a dim painted olive stripe. |

The ribbon is 0.5 m wide with orange and yellow chevron kerbs, low side walls and a lime centre dash. The brief says about 0.25 m. At 0.25 m the racers could not be read from the corridor, so the ribbon is double that and the racers are about 0.42 m long.

## Racers (eight, frozen mid-lap)

All are original miniatures built from the kept designs, with no humans or Earth animals (the Dirt Angel rider is a mint alien with antennae).

| Racer | Where |
|---|---|
| Turbo Puff (Pitlane Puff) | Upside down at the loop apex; waiting at the low lane gate (27.3, 44.15); in the pit; on the dive |
| Dirt Angel | High lane gate (28.45, 44.15); mid-climb |
| Zoomkin scooter | Gantry crown (about 32.4, 51.4); south leg |
| Cloud Racers jets (hover on a pin) | Over the entrance at (33, 51.4); east side near z 45 |

## Checks

- Clear height over every walk route is 2.7 m or more underneath the overhead ribbon (ribbon underside 2.69 m or above at the lowest bank). The low climb and dive are solid walls with no walk-under. Guest aisles around the table, pad and viaduct stay at least 1.3 m wide (island `S8/I` to the pad: 1.3 m; the table is 2.6 m clear of the S8/E run). The entrance walk (x 30.3..35.5) is open: the climb's viaduct slab ends at about x 30.6 north of the island, leaving about 4.4 m clear up to the cantilever posts at x 35.3.
- The existing hoops are untouched. The ribbon, kerbs and racers stay below the hoop underside (3.27 m) with 0.1 m or more to spare under the hoops, and the jets are parked where no hoop is overhead (the gantry) or lowered under one (east side, z 45.1).
- The staff2 shipper is untouched: the nearest track is the south side at z 43.0, 0.3 m north of the shipper footprint and 2.8 m up, above the shipper's 2.7 m truck.
- Cart eye shots from the corridor (z 58.5 looking south at the gantry and into the room): [colour](skyway/after-corridor.jpg), [grayscale](skyway/after-corridor-gray.jpg), [night](skyway/after-corridor-night.jpg). Closer at the entrance: [colour](skyway/after-entrance.jpg), [night](skyway/after-entrance-night.jpg). Table: [colour](skyway/after-table.jpg), [night](skyway/after-table-night.jpg). Loop: [colour](skyway/after-loop.jpg), [grayscale](skyway/after-loop-gray.jpg), [night](skyway/after-loop-night.jpg). Plan: [after](skyway/after-plan.jpg).

## Flagged for Steven

1. **Not a closed circuit.** The dive ends in a catch pit at the north-west corner, 7 m from the table. I could not land it on the table without putting the track over the people using it. If you want a closed lap the pit chute needs a conveyor or lift, which I did not invent.
2. **Ribbon and racer scale.** Ribbon 0.5 m wide and racers about 0.42 m long, double the brief's 0.25 m, so they read from the corridor. The Opus loop size (about 1.6 m) is 1.7 m.
3. **Loop plane.** The loop runs north-south so it is seen at about 55 degrees from the corridor and from the aisle, not face-on. A face-on loop needs the track to run east-west across the entrance, which would put the loop at floor level in the walkway.
4. **Entrance sign wording.** "Skyway circuit" is my wording, not a decided name.
5. **West-zone pocket.** The climb viaduct cuts across the pocket north of the island (x 28..31, z 49..51.5), so the west zone is reached from the south only. No route needs it.
6. **Racers have no packaging art.** Jets follow my own shapes from the vehicles seat; Zoomkin and Turbo Puff are miniatures of the vehicles seat's builds.
