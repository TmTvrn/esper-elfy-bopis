# fixpass: ceiling dressing, Clock Garden doorway, lava landing, signs (Opus walkthrough 2, issues 2–5 and part of 8)

Seat `fixpass`, branch `claude/art-fixpass`, based on `origin/main` 290c0760. Source: [opus-walkthrough-2.md](opus-walkthrough-2.md). There is no numbered Art Room image or ledger verdict here. These are corrections to earlier blockout.

Shots are at cart eye (1.03 m above the deck), 800 px JPEGs in [fixpass/](fixpass/), each as `<name>-before.jpg` and `<name>-after.jpg`. Grayscale pairs are marked `-gray`. Checks: `node build.mjs` passes, one load of the built page shows 0 page errors, and `python3 verify.py` reports 61 of 61 rooms.

## 1. Old ceiling dressing (fittings.mjs, issue 2)

| Place | What was there | What changed | Shots |
|---|---|---|---|
| Midway (SHOW, level 1) | `details1`: nine tinted `post` slabs at x 33, z 25..33, y 9.81 (the "disc chain", jagged and overlapping over the MIDWAY header) | Removed. Bunting and the festoon already dress that ceiling. | `midway-ceiling`, `midway-header`, `midway-header-gray` |
| Skyway (S8, level 0) | 13 neon hoops on an oval round (31, 46) at y 3.74, plus the three generic ceiling strips the room loop adds | Hoops cut to three gate hoops on the lap's z 43 straight: x 29.65, 31.5 and 33.55, y 3.3, radius 0.7, ring plane across the ribbon. The generic strips are skipped for S8. | `skyway-entry`, `skyway-entry-gray`, `skyway-lap` |
| Clock Garden (L3, level 1) | Nine orange hoops (radius 3 round (-31, 45.2), y 9.9) and the three generic cyan strips | Hoops removed (they shared a loop with the Midway slabs). The generic strips are skipped for L3. | `clock-doorway`, `clock-doorway-gray`, `clock-west` |

Everything else in `scenic()` is untouched: the room-wide ceiling strips in other rooms, the brass fan vault, the Fossil Dig excavator, the Relay Works robot and so on. The comment in `art-skyway.mjs` that said the sky hoops were left alone is updated.

## 2. Clock Garden doorway (plan.py, issue 3)

- `L3/E` was at x -31.25..-30.25, z 39.7..40.3, dead centre in the south frontage. It is now **vertical against the east wall**, x -26.95..-26.35, z 40.65..41.65, in line with `L3/W` (z 42..49) with a 0.35 m gap and facing west into the room.
- The medallion on a pole is the fixture's own topper (the `L3` mark in `fittings.mjs`), so it moved with the run. `art-clock.mjs` has no clock pole of its own. Its brass chime post stands at (-33.6, 40.5), 3 m west of the old run position, and is unchanged. It is the first note of the marble run, not an obstruction.
- Regenerated with `merch.py` (no change) and `plan.py`. **Runs stay at 75 and faces at 1106 in `fittings.mjs`, so the manifest check is unchanged.** `stock.json` did not change. `verify.py`: 61 of 61. `access.tsv` moved by two rows (L3 samples 1487 to 1511, REED1 by 0.25 m), which is the rerun output.
- Shots: `clock-doorway`, `clock-east-wall`.

## 3. Lava edging at the PL-E lift landing (art-volcano.mjs, issue 4)

- PL-E0/E1 face west at x 20.6, z 24.6..31.4. New rule: within 3.2 m of that lift block there are **no edging rocks, no vent chimneys, no steam puffs, and the basalt column tops become flat inlay tiles** (0.8 cm, laid on the glow layer). The crust border and the glow inlay stay flush, so the lava path still reads there.
- Rocks of 16..40 cm now start at least 3.2 m from the lift face. Beyond that the path is as before.
- The "Ember Peak" plinth (0.6 m tall) stood at x 19.15, z 25.4, 1.5 m from the lift doors and inside the landing strip. It moved to x 15.7, the path's west edge, same z.
- Not changed: the Lookout ledge on the volcano's east flank (x 19.15..19.8, z 21.2..22.8, 0.5 m high). It is south of the lift block's south end (z 24.6) and outside the 2.4 x 7 m landing strip, but it is about 2 m from the doors' south corner. Steven may want it trimmed.
- Shots: `lava-landing-south`, `lava-landing-mid`, `lava-landing-north`.

## 4. Signs

- **Velvet Comet (art-curio.mjs)**: the `plate()` helper takes a `two` flag that makes two front-side-only planes back to back, so the back face is correct text. The mirror came from a double-sided single plane. Comet's drape was cut from 1.6 to 1.24 m tall so the back of "Comet" is no longer behind it from the north aisle. **Velvet Chainsaw** got the same back-facing plate on the back of its lid.
- **Bohemian Blends**: the plate, backing and hang posts rose from 3.7 to 4.25 m, and the hang tag's cords were lengthened to match. From the scent-row frontage at cart eye the Chainsaw lid was in front of it. It now reads as a header above the row.
- **MIDWAY (art-midway.mjs)**: it was lettered three times, namely the 7.3 m lit header and both faces of the west blade (the east face looks straight at the header). The header and the **west** blade face (the only one readable from the lift lobby) stay. The east face is now a lit gear emblem, with a small gear at each side, between two amber rules.
- Shots: `scent-row`, `scent-row-gray`, `comet-back`, `comet-back-gray`, `comet-front`, `midway-header`.

## 5. Steven's rule: "Plants Only" and "Zero Suffering" copy

Grep of `docs/plans/park/spring-arcade/*.mjs` for "Plants only", "PLANTS ONLY", "Zero Suffering", "ZERO SUFFERING", "PLANT POWERED" (case-insensitive, with hyphen and "plant-based" variants):

| File:line | Text | Owner |
|---|---|---|
| art-burger.mjs:191 | `ZERO SUFFERING` | other seat (burger) |
| art-burger.mjs:193 | `PLANT POWERED` | other seat (burger) |
| art-burger.mjs:355 | `ZERO SUFFERING` (PETALSTACK board) | other seat (burger) |
| art-burger.mjs:362 | `PLANTS ONLY  GROWN UP THERE  PICKED  GRILLED` | other seat (burger) |
| art-products.mjs:713 | comment: "zero-suffering cue" | other seat (products) |
| art-products.mjs:740 | `sign('Plants only', ...)` | other seat (products) |
| art-snacks.mjs:216 | `sign('Plant-based snacks · zero suffering', ...)` | **unassigned: neither burger nor products owns this file** |

None of my owned files carry the copy, so I changed nothing for rule 5. **`art-snacks.mjs:216` needs an owner.** Also, `art-burger.mjs:362` ends in "GRILLED", which keeps the food ethos but is worth a look in the same pass.

## Flags for Steven and the director

1. The Odd Orchid plinth still reads "(NEW NAME)" and faces guests (seen in `scent-row`). It is a placeholder pending a name. I did not touch it.
2. Midway's west blade is now the only lettering that works from the lift lobby. If Steven wants a single MIDWAY, the header alone would leave the lobby without a read.
3. Skyway gates sit only on the z 43 straight. If more "lap" feel is wanted, the east leg (x about 34.8) can take more hoops using `fittings.mjs` coordinates; I did not have the ribbon heights there.
