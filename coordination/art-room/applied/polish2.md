# Applied · polish2 seat (readability and collision pass over the cast, workshop, vehicles, outdoor and garden2 seats)

Scene files touched: `art-cast.mjs`, `art-workshop.mjs`, `art-vehicles.mjs`, `art-outdoor.mjs`, `art-garden2.mjs` (all in `docs/plans/park/spring-arcade/`). Branch `claude/art-polish2`, based on `origin/claude/artroom` 23855edf (garden2 and jewelry2 merged). Nothing in `coordination/art-room/` outside `applied/polish2*` was touched, no source art was deleted, no product was added and no approved design was changed. The only thing that moved is where some pieces stand.

Method: cart-height cameras (eye = floor + 1.03) in colour, grayscale (`study.settings(false,true,false)`) and night (`study.settings(true,false,false)`), before and after with the same camera. `node build.mjs` passes and every capture run loaded `Sixth-Berth.html` with 0 page errors. Screenshots are in [`polish2/`](polish2/): each JPEG is a 3 x 2 sheet, top row before (colour, grayscale, night), bottom row after.

Coordinates are plan metres (x east, height, z north). Level 2 floor is y 12.08, level 0 floor y 0.08, Grin floor y 1.58.

## 1. A4 High Orchard, west half: recomposed

What was wrong in the merged base (screens: [alcove before/after](polish2/a4-lamp.jpg), [entry](polish2/a4-entry.jpg), [south-west corner](polish2/a4-sw.jpg), [panel view](polish2/a4-panel.jpg), [vase](polish2/a4-vase.jpg)):

- The outdoor seat's Rootlight bloom bench, spiral planter and leaf-badge pole stood inside the garden2 lamp studio alcove (the planter lid and the bench sat on the lacquer table).
- The Twinmoon statue (28.3, 36.45) was inside the garden2 bonsai plinth (x 26.5..29.1, z 36..38), and the plinth stood directly in front of the Twinmoon panel.
- The Fuzzwick mascot (28.5, 38.4) blocked the panel and hid the bonsai plaque.
- The Hum Pot vase platform (x 29.8..31.2, z 38.55..39.65) overlapped the Fuzzwick pantry table (x 29.3..31.9, z 38.0..38.8).
- The Twinmoon steed plinth sign sat on the south face, facing into the plinth, so it was never visible.

Final layout, one clear moment each:

| Moment | Final position | Change |
|---|---|---|
| Lamp studio alcove (hero) | x 26.5..28.6, z 42.85..47.15, lamp (27.85, 45.0) | unchanged, now empty of other pieces |
| Halo Stack | base x 27.45..28.65, z 47.7..48.9 | unchanged, still beside the alcove (the schedule says assort it with the Lamp studio) |
| Plant section, south of the entry corridor, facing the threshold | spiral planter (27.2, 40.2) r 0.85; Rootlight bloom bench centre (28.6, 40.2), x 28.15..29.05, z 39.3..41.1; leaf-badge pole (28.6, 41.35) | moved out of the alcove (was planter (27.8, 43.9), bench (27.8, 46.1), pole (27.8, 47.15)). The lid still tilts west, to the arrival side. |
| Stillgrove bonsai on its own plinth | plinth x 26.5..29.1, z 36.0..38.0, tray (27.8, 37.0) | unchanged, now alone in the corner under the glass lantern |
| Camp corner, Fuzzwick | pantry table x 29.3..31.9, z 38.0..38.8 unchanged; mascot (28.95, 38.4) (was 28.5) | mascot 0.45 m east so the bonsai plaque (x 27.15..28.45) is clear |
| Hum Pot sound vase | platform x 32.05..33.35, z 38.0..39.0, pot (32.7, 38.5) (platform shrunk from 1.4 x 1.1 to 1.3 x 1.0) | moved from beside the bonsai to the east end of the camp row, next to the tent, where it overlaps nothing |
| Twinmoon Ridge panel | on the west face of the Ridge screen, plan x 20.5..20.6, z 36.65..39.35, y +1.6..+3.8, facing the plaza (west) | moved from the A4 south-west wall. The mascot no longer blocks it. |
| Twinmoon steed statue | plinth centre (19.55, 38.6), x 19.2..19.9, z 38.1..39.1, head south | moved with the panel; plinth sign now on the front face |
| Tallymark Press rack | (20.3, 36.5), x 20.05..20.55, z 36.07..36.93, facing west | moved beside the Twinmoon panel (trail field guides with trail shelters) |

The Ridge screen's other face already carries the ZipZap fold-out and the Ravine Club / Packier daypack nook, so the whole trail-gear moment (panel, steed, guides, packs, fold-out) is now on one plaza corner, 5 m from the threshold and next to the Mudberry yard, the plants and the packs, as Steven asked for the Twinmoon location in #88.

Aisles (every one at least 1.2 m unless noted):

- Bonsai plinth north edge (z 38.0) to the planter and bench (z 39.35 / 39.3): 1.3 m.
- Entry corridor between the plant section (z 41.1, pole 41.35) and the alcove piers (z 42.88): 1.5 to 1.8 m. The brass inlay starts at (26.1, 40.8) and curves through (27.5, 42.2); the planter edge is 1.7 m from its start.
- Alcove east aisle x 28.6..30.3: 1.7 m. Halo east face to the island: 1.65 m.
- Pantry table (z 38.8) to the Rock Drop / Sky Seeds table (z 40.2): 1.4 m. That table to the A4/I island (z 42.88): 1.28 m, unchanged.
- Vase platform to the A4/W run face (x 34.55): 1.2 m; to the Rock Drop table (z 40.2): 1.2 m.
- Statue plinth to the Mudberry yard (z 40.4): 1.3 m. The 2 m Mudberry walk (x 23.8..25.9) and the trail wall (x 34.55) are untouched and clear.
- Not an aisle: the 0.25 m slit between the bench (x 29.05) and the Rock Drop table (x 29.3) is closed by display, and the pocket between the rack and the south wall (1.07 m) is a dead end beside the screen end.

## 2. Readability fixes by seat

| File | Problem | Fix |
|---|---|---|
| `art-workshop.mjs` | Dark toys (Link Kit, Clickle, Scrap Snap) on dark navy back panels and charcoal tables merged in grayscale and vanished at night | lit mid-slate inset (#5d6e88) behind every toy, lit colour header bars, pale display mat on each table top. [tables 1-2](polish2/w1.jpg), [5-6](polish2/w3.jpg), [wide](polish2/s5-wide.jpg) |
| `art-cast.mjs` Grin plinth | Gorehusk, Devoura and Hushlurk (dark) against a near-black banner | banner is a lit mid mauve (#7a4a86); all cast plinth trims are lit so the edges show at night. [Grin](polish2/g-plinth.jpg), [closer](polish2/g-dg.jpg) |
| `art-cast.mjs` Deep Glow | granite Vug and cloaked figures against a black backdrop | lit violet backdrop (#4d4290). [cradle](polish2/s5-cradle.jpg) |
| `art-cast.mjs` Sniffle | periwinkle figure in a dark walnut box, invisible at night | lit lagoon-blue back panel (#3d6a85) inside the cabinet. [Sniffle](polish2/c-sn.jpg) |
| `art-cast.mjs` Goo Sluice | The curio Mondomold island (centre (-30.4, 36.2), rotated) reaches x -28.54 at z 35.5, inside the Mutation Station wall display (x -29..-28.15, z 33..36) and 0.45 m from the Jellykeep / Bubblepox plinths | Mutation Station moved south to z 38.6..41.6 (frame z 34.5 to 40.1); Goo Crew panel and the two plinths moved north to z 32.7..34.4 beside the S3/E run (nz 37.5 to 33.55). [before/after](polish2/c-goo.jpg), [pair](polish2/goo-n.jpg), [Mutation Station](polish2/goo-s.jpg) |
| `art-vehicles.mjs` Radbug | the RADBUG header was hidden by the buggy's roll cage from cart height | header plate and backing raised 1.1 m (plate centre y 3.55). [Radbug](polish2/v-rb.jpg), [R2 row](polish2/v-r2.jpg) |
| `art-vehicles.mjs` Turbo Puff | orange TURBO on the cream burst washed out in grayscale | deeper red-orange fill and a heavier dark outline |
| `art-vehicles.mjs` Cloud Racers | pale sky plate lost the white RACERS; the two words overlapped at one size | deep sky-blue plate, white CLOUD over gold RACERS, stacked at a smaller size. [gear stage](polish2/v-gear2.jpg) |
| `art-outdoor.mjs` Twinmoon | the gold steed matched the lavender screen in grayscale | plum skirt under the panel (y +0.1..+1.6) as the dark ground, gold rail stub; tag line shortened so it is not clipped by the window. [plaza](polish2/a4-plaza.jpg) |

## 3. Cross-seat collision check in shared rooms

- **A4 High Orchard:** outdoor, garden2, the vehicles table (x 29.3..32.3, z 40.2..41.6), SipZip tower (34.8, 35.85), the garden seat's Mudberry walk, boulders (26.4, 47.8) and (26.6, 49.8), Drifting Terrace (28.15, 50.7) and the north bay: no remaining overlaps. The brass inlay line (26.1, 40.8) to (30.6, 40.7) runs under the Rock Drop table; it is a floor line, left as is.
- **Understone S5:** workshop tables (x -3.9..-2.86, z 60.4..68.4) and the Deep Glow cradle (x 2.1..5.4, z 57.5..59.0) are 6 m apart. The Calyx Orbit demo is no longer at (3.0, 61): the sound seat moved it to Opal Atelier (A1, level 2), so nothing contests the cradle's north side. Cradle east edge to the S5/E run (x 5.8, z 59.25..61.25) is still 0.4 m, as the cast seat flagged; the cradle faces north and its front is open, so it is a corner, not a through route.
- **Grin Theatre L1:** the cast plinth (x -39.7..-35.15, z 60.4..61.65, aisle north 2.4 m) and the curio Split Grins logo (-30, 59.7, y 8.1, on the entrance header) share no space. The cabinet 13 plinth (x -37.6..-36.4) is clear of the L1/W run.
- **Goo Sluice S3:** the Mondomold island overlap, fixed above. The goo seat's curb walk (x -31.7..-30.4) keeps 1.5 m to the moved plinths (x -28.91).

## 4. Flags for files I do not own, or for Steven

1. `art-garden.mjs` (garden seat): the navy Canyon Daypack at (34.75, 37.0) still does not match #134 (also flagged by the outdoor seat). The tent and daypack plinth now sit at the camp row's east end next to the relocated vase.
2. `applied/outdoor.md` and `applied/garden2.md` still describe the old positions (Twinmoon on the A4 south-west wall, the plants and vase in the alcove and beside the bonsai). This file is the current record; those notes were not edited.
3. The Fuzzwick mascot is still a 2.1 m standing placeholder; if it should be smaller or sit on the counter, that is a design call, not a polish one.
4. The ZipZap fold-out and the Packier P pack are dark navy and black on dark backing in grayscale (`outdoor` seat, nook). They read but are the weakest remaining pair; a lighter back panel would help. I left the approved art colours alone.
5. The Dirt Angel logo board is partly hidden by the rider from the east aisle at cart height (the rider is 2 m tall, the board 2 m behind). I did not move either.
6. Hum Pot and Halo Stack are still placeholder products with no reviewed art.

Not done on purpose: no toy was rescaled (the workshop toys are 0.3 to 0.7 m by design), no colour of an approved design was changed, and no schedule or ledger file was touched.
