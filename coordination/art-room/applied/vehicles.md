# Applied · vehicles seat (Art Room review, issue #45)

Scope: the vehicle toy line and hover gear, built as toy hero displays (not full-size cars). Scene file: `docs/plans/park/spring-arcade/art-vehicles.mjs` (branch `claude/art-vehicles`, base `46e59be2`). Coordinates are plan metres: x east, z north, height above the floor (level 0 floor 0, level 2 floor 12). Screenshots are small JPEGs in [`vehicles/`](vehicles/); `before-*` is the empty stub at `46e59be2`, `after-*` is this branch. Nothing in `art-source/`, no commentary file and no other module was touched. `node build.mjs` succeeds and `Sixth-Berth.html` loads with no page errors. The VEYR customer cars stay with the parking seat and are not duplicated.

The toys are blown up to about 2 m so they read at cart height. Every display has a plinth, a header plate carrying the original logo (a canvas plate where the logo has more than one colour), and a ground glow. All hover vehicles share one pad kit: squat dark puck, trim rim, bowl hub, lit underside. Brand rules kept: original aliens only (the Dirt Angel rider is a mint alien with antennae), no human or Earth animal, no real marks, no Esper Elfy logo, no food.

Level 0 pieces are in group `vehicles0`, the A4 table is in `vehicles2`, so the deck cutaways show them with their floors.

## Where everything is

| Display | Room | Centre (x, z) | Footprint (x, z) | Faces |
|---|---|---|---|---|
| Dirt Angel hover dirt bike | R1 Cycles | 17.3, 74.0 | 16.0..18.6 × 72.7..75.3, backdrop at x 15.5, z 72..76 | east aisle, profile seen from the south |
| Turbo Shift hover trike + speed badge | R2 Crawler Canyon | 25.1, 78.3 | 23.9..26.3 × 77.1..79.5, header z 80.4 | south |
| Turbo Puff, Pitlane Puff | R2 | 28.8, 78.3 (header 28.4, 80.5) | 26.9..29.8 × 77.5..79.0 | south |
| Radbug remote stunt buggy + remote | R2 | 35.4, 78.0 (remote 34.4, 76.0) | stones 34.0..36.9 × 77.0..79.0, header z 80.9 | south-east three-quarter |
| Hover gear demo stage | R3 Skiff Works | 33.0, 63.4 | r 2.34: 30.7..35.3 × 61.1..65.7 | all round |
| Rock Drop + Updraft Sky Seeds table | A4 High Orchard (level 2) | 30.8, 40.9 | 29.3..32.3 × 40.2..41.6 | south |

**A4 coordinates for the outdoor seat:** one table 3.0 × 1.4 × 0.46 m at x 29.3..32.3, z 40.2..41.6, floor y 12.08, with the toys up to about y 13.7. It sits at the south end of the Moon Buddies island (A4/I runs x 30.3..31.2, z 42.88..48.88), 1.28 m clear of the island end, 2.2 m from the east run (A4/W, x 34.55) and 3.3 m from the west edge. Nothing else of mine is in A4.

Aisle check against `layout.json` items on the same level: every display is at least 1.25 m clear of every run (nearest: Turbo Shift to the R1/W wall run, 1.26 m; Rock Drop table to the A4/I island, 1.28 m; Puff to the R2/I island, 1.25 m; Dirt Angel to R1/I, 1.39 m). The hover stage is 2.7 m from R3/I and 3.7 m from R3/W. No display overlaps a fixture.

## Verdicts

### Vehicles #2 · Turbo Puff (keep-preferred #2 Pitlane Puff, retire #1)

- **Already there:** nothing. Turbo Puff exists only as the R2 master reference in `placement-schedule.tsv`.
- **Built:** R2, centre (28.8, 78.3). Chubby orange hover car on a slab plinth, bubble cabin with the black visor and white bolt, four black wheels with silver hubs (the art shows wheels, so kept), a silver turbo snail on the tail with red fan faces both sides, red collar and the swirled cream exhaust cone trailing behind. Behind it a red starburst header board with the `TURBO PUFF` plate (orange over cream) and flames. #1 is not built.
- **Shots:** [before](vehicles/before-puff.jpg) / [after](vehicles/after-puff.jpg).

### Vehicles #6 · Radbug (keep-preferred #6 remote stunt buggy)

- **Already there:** nothing.
- **Built:** R2, centre (35.4, 78.0), yawed to the south-east. Blue body, lime front plate, bumper, roof plate and side accents, a black roll cage, huge knobbly black tyres with orange hubs, red coil shocks, parked on a heap of grey stones. The remote controller (blue and black, orange thumbstick rings, lime grips and top tab) sits on a blue tray in front at (34.4, 76.0). Header board with the rainbow `RADBUG` letters, one colour each, on black.
- **Shots:** [before](vehicles/before-radbug.jpg) / [after](vehicles/after-radbug.jpg).

### Studio #137 · Rock Drop (keep)

- **Already there:** schedule lists `junk-ops-rock-drop` (Pop Ops Rock Drop) in A4 on the Moon Buddies run only as a stock plate.
- **Built:** A4, table at (30.8, 40.9), toy on the left half, centred (30.1, 40.9). Navy base with the `POP OPS / ROCK DROP` plate, lime feet, big navy arc, two orange track rails, grey faceted boulder with the lime star hub, lime catapult cup with a black pyramid, the black pop cluster and the red plunger stack.
- **Name:** the plate reads brand over toy, `POP OPS` over `ROCK DROP`, which is how the original art does it. See the flag below.
- **Shots:** [before](vehicles/before-a4.jpg) / [after](vehicles/after-a4.jpg).

### Vehicles #13–15 and Studio #133 · Dirt Angel (rework; #15 logo keep)

- **Already there:** schedule has `dirt-angel-14` shelf stock in S8 and the R1 master reference. The parking seat documented the hover-pad carry-over and did not build it.
- **Built:** R1, centre (17.3, 74.0). The rework: an alien girl riding a hover dirt bike. Two inline hover pads (front and rear, pink rim, pink glow, glow ring on the plinth) replace both wheels and the skis. Kept from #13: long low chrome body, long low seat, pink fenders and tail cowl, number plate 14 on both flanks (canvas plate), a pink and black checker band, clear canopy, pink headlamp. Rider: mint skin, two big dark eyes with a glint, two antennae with star bulbs, a pink helmet with a checker stripe, teal finlet ears, pink suit, leaning into the bars. Plinth lettering `Dirt Angel`. The original logo (#15: pink bubble `dirt`, chrome `Angel`, wings, checker band, stars) is on a 3.3 × 1.7 m backdrop behind the bike and carried through the plinth colour so it integrates with the toy instead of sitting beside it.
- **Shots:** [before](vehicles/before-da.jpg) / [after](vehicles/after-da.jpg) · [rear quarter](vehicles/after-da2.jpg).

### Vehicles #18 · Arc Forge hoverboard (keep-preferred)

- **Already there:** schedule has the `arc-forge` claim (R3 glide bay) and the R3 master reference only.
- **Built:** R3 hover gear demo, floating and banked at about (31.9, 1.4 m up, 62.2) over the stage. Carbon deck with a pointed diamond nose and kicked tail, chrome rim, two orange grip pads with an engraved star, a lime chrome nose slash that glows, chrome studs, and a lime glow below. Its own logo plate (`ARC FORGE`: lime star, lime ARC, white FORGE) is on one face of the logo totem. #17 not built.
- **Shots:** [after](vehicles/after-gear.jpg) · [second view](vehicles/after-gear2.jpg).

### Vehicles #21 · Hover scooter (keep, minor refinement) and #23 · Cloud Racers (keep)

- **Already there:** schedule has `zoomkin` (R3) and bay 26 Cloud Racers (S8) as plates and headers only.
- **Built (scooter):** R3 stage, at about (34.2, 0.9 m up, 62.2). Black deck with a pointed nose and a kicked tail, orange edge lines, white headlamp, two blue glowing hub rings under the deck, a black T-stem with an orange line, blue grips. The refinement is the glow rings projected onto the stage. Its `Zoomkin` plate is on the totem.
- **Built (Cloud Racers):** a cloud of white puffs on top of the totem column at about y 3.4, a red ring, three little jets (white fuselage, blue canopy, orange tail and wing tips) orbiting on thin wires, and the `CLOUD RACERS` plate (blue and white letters, red swoosh, cloud puffs) on the third totem face. The design is an original jet, not the logo's.
- **Stage:** 4.7 m round plinth with a lit cyan ring, centre column with cyan bands, a triangular header with the three logos, sign `Hover gear · Arc Forge · Zoomkin · Cloud Racers` on the front.
- **Shots:** [after](vehicles/after-gear.jpg) · [second view](vehicles/after-gear2.jpg) · [grayscale](vehicles/after-gearg.jpg) · [before](vehicles/before-gear.jpg).

### Vehicles #27–28 · Turbo Fern / Turbo Shift (rework)

- **Already there:** the R2 `turbo-fern-identity` and Turbo Shift brief references only.
- **Built:** R2, centre (25.1, 78.3). The rework: more speed, plus a hover vehicle for younger riders. A low hover trike on three small pads (two front, one big rear) with a lime scoop body, cyan seat and back, a lime nose wedge with two headlamps, magenta side stripes, swept lime and cyan fins, five long lit magenta and cyan speed streaks trailing behind, a green padded bumper ring with pink bumpers around it for small riders, and the old fern leaf evolved into a green infinity ribbon on a pole behind the seat. #27 reads as a round speed badge (black disc, lime ring, three chevrons) hung above the header; #28 is the `Turbo Shift` logo plate (lime Turbo over cyan Shift, pink speed lines, green infinity loop, star).
- **Shots:** [before](vehicles/before-shift.jpg) / [after](vehicles/after-shift.jpg) · [row of three](vehicles/after-r2row.jpg) (before: [empty room](vehicles/before-r2row.jpg)) · [grayscale](vehicles/after-gray.jpg).

### Studio #145 · Updraft Sky Seeds (keep, especially the lid; explore floating pieces inside)

- **Already there:** schedule has `jireh-updraft` stock on A4 beside Moon Buddies flight toys and the A4 master reference.
- **Built:** A4, same table as Rock Drop, right half, centred (31.75, 40.9), about 1.6 m tall. Cream base with the orange dial and `SKY SEEDS` plate. A clear barrel drawn as pale rails with rim rings and a thin lit green lift cone. Floating pieces inside: three knots of interlocked rings (magenta, teal, gold) at different heights. The lid, kept as in the art: navy dome with a ring of vent slots, an orange carry handle, a lime clasp, two green lamps and the orange `UPDRAFT` letters.
- **Shots:** [before](vehicles/before-a4.jpg) / [after](vehicles/after-a4.jpg).

## Not placed

Vehicles #1, #3–5 (retired or undecided Turbo Puff and Radbug versions), #7–9, #10–12 (VEYR, parking seat), #16, #17, #19–20, #22 (Glide Shells, rejected), #24–26 (Tulip Turbo), #29–30, and #31 onward belong to other seats.

## Flagged for Steven

1. **Rock Drop vs Pop-Ops (Studio #137).** The recording says to keep the toy called Pop-Ops, the catalogue calls it Rock Drop. I followed the artwork: the brand is `POP OPS` and `ROCK DROP` is the toy name beneath it, and the table sign says `Pop Ops · Updraft`. The schedule row is `Pop Ops Rock Drop`, so that reading already matches. The `Pop Ops Cloud Stack` row (A4) has no art in this review and was not built. Which name should the park use on signs?
2. **Turbo Puff keeps Earth-style wheels.** #2 shows four black wheels. The review replaced wheels with pads only for Dirt Angel, so I kept them. If the line is meant to be a hover family, swap them for the pad kit.
3. **Cloud Racers has no product art.** #23 is a logo only. The jets are my own original shapes in the logo's colours; confirm before any packaging is drawn from them.
4. **Zoomkin scooter** gets the minor refinement of visible hub glow rings. No other changes from #21.
5. **A4 table position.** Chosen at the south end of the Moon Buddies island because the outdoor seat was working in A4. If its layout needs that spot, move the three `rig(30.x, Y2…, 40.9, …)` calls and the plinth in `build()` together.
6. **Logos as plates.** The Dirt Angel, Turbo Puff, Radbug, Cloud Racers, Arc Forge, Zoomkin and Turbo Shift logos are redrawn by me in canvas (same words and colours, simplified), not copies of the images. Pop Ops is a canvas plate too. Replace with finished art when it exists.
7. **Turbo Shift and Dirt Angel plinths** are loud saturated colours on purpose for cart-height reads. They still separate in grayscale ([grayscale shot](vehicles/after-gray.jpg)).
