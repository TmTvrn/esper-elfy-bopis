# Art Room seat "lagoon" (Opus walkthrough shot 03, seat C: Lagoon in Miniature)

Module: `docs/plans/park/spring-arcade/art-lagoon.mjs` (groups `lagoon0` and `night0`). Nothing else was edited: no layout.json item, stock row, schedule row, ledger row or commentary file. Coordinates are plan metres (x, height, z north); the floor top is y 0.08. Art meshes block nothing. Brief: `applied/opus-walkthrough.md` section 3, seat C, plus the guide line "Discover a lagoon in miniature on a play table. Let a quiet jade lagoon follow a noisy machine room."

## Before
Agate Lagoon (S7) was a teal shop with three runs, the water corner, the Slime Division bench, Blue Basin and the Sniffle cabinet, but no water. Standing at the Sluice exit, the eye landed on the S7/W wall and a staff scale figure. See `lagoon/before-exit.jpg`, `before-exit-gray.jpg`, `before-exit-night.jpg`, `before-east.jpg`, `before-aisle.jpg`, `before-plan.jpg`.

## What was built
**The Little Lagoon play table**, x -31.75..-28.8 (2.95 m), z 43.5..45.1 (1.6 m), directly in the line of sight out of the Sluice mouth (x -33..-28.15).

| Piece | Where | Notes |
|---|---|---|
| Tide shelf, 0.85 m working height | z 43.5..44.15, rim top 0.85 | Shallow jade pool with two petal boats, pearl nosing and a coral inlay plate on the near rim. Open knee space under it: 0.72 m clear, 0.65 m deep, posts only at the two ends, 1.7 m wide. This is the wheelchair side, facing the Sluice with 1.5 m of open floor in front. |
| Lagoon, 0.60 m working height | z 44.1..45.1, rim top 0.60 | Child height. Deep jade water with a lighter shallow ring, pearl-dot fascia on the far face and both ends, pale pearl rims. |
| Spill | x -30.1, z 44.15..44.5 | A lit water sheet falls from the shelf over the weir wall into the lagoon. |
| Tidekeeper island | centre (-29.95, 44.64), figure about 0.7 m tall | Sand mound with moss cap, pink and teal rocks, reeds and a coral shrub. The figure is the spring's Tidekeeper shrunk to a toy: indigo dome head, two gold eyes with slit pupils facing the exit, a stack of teal water-twist lobes for a body, leaf fins, a coral crown, an arm holding out the pink sixth boat, and the little floating orchard (plum disc, green top, three tiny houses, a glowing tree) held above the head by three water jets. Everything was drawn at table scale and enlarged 1.35x so it reads from the exit. |
| Pearl stepping stones | 9 pearls, from (-31.45, 44.38) curving to the island's west shore, plus three on the east side | Echo the Pond's pearl trail. |
| Petal boats | 5 on the pools, 1 in the Tidekeeper's hand | Pink, amber, coral, peach, lilac, each with a cream cup, sail and amber lantern. A small stack of spare petals sits on the shelf. |
| Ripple panel | 3.3 x 1.8 m, centre (-30.3, 3.6, 44.3); north edge 3.45, south edge 3.75 | Translucent jade panel with painted concentric ripples, tipped so its face looks toward the Sluice exit. Pale lacquer frame, four hangers to the ceiling (about 4.7 m), and a small "LITTLE LAGOON" plaque under the south edge. |
| Jade light | floor pool 4.6 x 3.3 m centred (-30.3, 43.7); caustic rings on both water surfaces; a faint additive shaft from panel to table | Day-time look, no real lights. The floor pool spreads out toward the Sluice exit so the table is lit before you reach it. |
| Night layer | group `night0`, shown only by the Night button | Water glows (additive sheets), the panel glows, a smaller dimmer floor pool, one cool jade spot (60) from the panel, one dim blue fill (6), pearl glints. Kept cool and dim on purpose. |

## Clearances (checked against layout.json and the other seats' boxes)
- Villa (x -34..-31.9, z 43..43.7): 0.15 m gap to the table's west end. That is a closed pocket, nobody walks it. Because of the villa the table is centred at x -30.3, not -30.8 as briefed (at -30.8 its west corner overlaps the villa).
- S7/I island (z 46.55..47.45): 1.45 m aisle to the table's far side.
- S7/E run (x -27.2..-26.6, z 43.5..45.5): 1.6 m aisle to the table's east end.
- Slime Division bench (x -27.5..-26.62, z 45.65..47.85), Blue Basin, water corner (x < -34.45) and Sniffle: clear, nothing touched.
- Sluice side: z 42..43.5 is 1.5 m of open floor. The exit path forks east (1.6 m) and then runs down the 1.45 m aisle south of the island; both are above 1.2 m.
- `python3 verify.py`: 61 rooms of 61 connected (nothing in layout changed).

## Shots (`applied/lagoon/`)
- Cart eye from the Sluice exit: `before-exit` / `after-exit`; grayscale `before-exit-gray` / `after-exit-gray`; night `before-exit-night` / `after-exit-night`.
- `before-east` / `after-east`, `after-east-gray`, `before-aisle` / `after-aisle`, `after-aisle-night`, `before-plan` / `after-plan` (raised, level 0), `after-low` (wheelchair-eye close view), `after-panel`, `after-west`.
- All shots use "Hide figures" (see flag 1). `after-figure-conflict.jpg` shows the same view with the figure shown.

## Grayscale and night result
In grayscale the first things the eye lands on coming out of the Sluice are the pale light pool on the floor, the pearl-white table rim and the dark Tidekeeper dome silhouetted against the pale back wall, with the lit ripple panel above. My additions are pale, low-saturation jade, so the room is not louder in value than before, but I did not measure the room's saturation against the rest of the Station level; please check that line of the brief by eye. At night the table is the only cool glow in a dim room.

## Flags for Steven and the director
1. **Staff scale figure in the table.** `fittings.mjs` (the people loop) places a staff figure at level 0 (-30, 45), which is inside the table's far rim. I cannot edit that file. Suggested fix: move it to z 45.9 (the aisle south of the island), or delete the `['0',-30,45]` entry. Until then, "Hide figures" removes it.
2. **Table position.** The villa forced x centre -30.3 (see clearances). If the villa moves, the table can go to -30.8.
3. **Tidekeeper design.** It follows the painting (dome head, gold eyes, leaf fins, coral, floating orchard, pink boat) but is my own simplification. The name "Little Lagoon" on the plaque is a placeholder.
4. **Wheelchair side** is the Sluice-facing long side (z 43.5). The far side faces the 1.45 m island aisle and is child height only.
5. **Light.** Day-time jade light is painted (additive meshes), not real lights, so it stays flat and cheap. Night adds one spot and one fill.
