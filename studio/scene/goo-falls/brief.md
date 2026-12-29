# Goo Falls: how the picture becomes the room

Picture: [target.webp](target.webp). Land: `park/src/lands/pipe-row/falls-room/`. All places are `[x, y, z]` in meters in the room's own frame: x right, y up, −z ahead. The camera stands at (0, 1.6, 0) and is the park's own Sluice view, so an outline that lands on the picture is right in the park too. Pixels are those of the 1672 × 941 picture.

All sixteen pieces are finished. `node studio/scene/peek.mjs goo-falls <folder> 0,.33,.36,.8 "-1.9,1.6,-2.8>-4.2,1.3,-4.9>60"` draws an enlarged part of the view, or any camera, in 20 seconds.

## Rules for this room

- **Words:** `NIGHTSILK` on the cabinet. Nothing else new. The tally board has strokes only. Name plates, logos and packs of the park stay as they are.
- **Mark of the house:** a goo splat with a round body, six short drips around it, two feelers with balls and two eyes. The same mark goes on banners, cups, bucket, boots, hatches, tank plate and flag. It is `splat(size, depth)` in [parts.mjs](../../../park/src/lands/pipe-row/falls-room/parts.mjs), which also holds `drip`, `sagging`, `smear`, `puddle`, `bubble`, `boulder`, `bolt`, `rivet`, `band`, `flange`, `pipe`, `chain`, `portLamp`, `dial`, `steam`, `aim` and `put`. Use these before you write your own.
- **No Earth animal, plant, building, brand or person.** No blood. Red is paint, gum or paper.
- Not free to move: people, `fig_*`, stands with name plates, products, shelves, the crossing plates, doors. Nothing new on the grating between x −3.3 and 0.4, nor on the shop floor right of x 2.25.
- Colors come from `looks.mjs`, lamps from `light.mjs`. A lamp mesh stands exactly at its place in `LIGHT.lamps`.
- Five materials were made for this room: `hide` and `nugget` (the monster), `crag` (the cave), `ooze` (needs `smooth: 60`, lights from within, bubbles) and `silk` (black with an oil film, needs `smooth: 60`). Both live from round shapes: many rings, soft swells, thick drops at the ends. A flat face of `silk` looks like painted board.

## What changes from the picture

| In the picture | In the room | Why |
| --- | --- | --- |
| Yellow toy bear with a flag | **Pim the Scout**: a yellow vinyl toy of the same size with three eyes, two feelers with lime balls, purple collar and boots | bear is an Earth animal. The park's scout already stands here |
| Bear faces on the cabinet hatches | six different faces of the goo explorers that live in the bays above | same reason |
| Skull-like mark on the bucket | splat mark | one mark, no skull |
| Man with cap on the cups | **Geyser**, the figure the park has: stacked striped cups, blue curled crest, grey face, blue eyes. No cap, no human hand | named character |
| Hooded statues | **Wrack** and **Plasmo** plane for plane as the park has them, in finished materials ([friends.mjs](../../../park/src/lands/pipe-row/falls-room/friends.mjs)) | named characters, they stay |
| Boots at the lower left, on a crate | the same row on a low bench between Big Gloop's stand and Geyser's | Big Gloop stands in the picture's corner and stays |
| Mop and bucket on the shop floor | on a small steel tray bolted across the trough | the floor there belongs to guests |
| Snout with nostrils on the monster | a short ridge with two slits, no snout | reads as an ape otherwise |
| Rock over the whole middle | rock in the slot up to y 10.6 | the Loop opens above |

The monster is **Gloxnor** and stays the park's character: violet planes, pointed ears, two rows of blunt gold teeth, burning eyes, crown of goo, one hand over the walkway, one on the tank.

## Light and mood

Dark, wet and warm. Three light colors tell the places apart: acid green left, amber above and on the floor, violet with orange right. The rock stays nearly black so that the violet of the monster stands out. Highlights come from wet edges, not from bright paint. Sixteen lamps are in use, none is free. A small bulb that is not in the list only shines by itself (`lamp`), it lights nothing.

The recipes `ooze` and `silk` belong to this room alone (`goo` is used by other rooms). `ooze` keeps a dark heart and gathers its light at the lower far side and in the ends of drops, so give it round bodies. `silk` is blue on the back of the wave, violet on its side and orange in the hollow. Lamp 12 stands inside the cabinet, lamp 13 under the claws. The hall leans toward gray as soon as `front` is pink or `fill` weak.

## Pieces

Plan for the room: 260,000 triangles, 170 meshes. Meshes are within it: `joined(group, {tones: true})` puts things of one recipe into one mesh even when their colors differ, and the look stays the same. Triangles are still over, about 363,000 after [unseen.mjs](../../../park/src/style/pbr/unseen.mjs) drops faces no guest can see. Largest: tank 51,000, cabinet 45,000, stories 33,000, nightsilk, lamps, pipes and cups just under 30,000 each. If the park gets slow, thin the tank and the backs of the cups first. Give all metal and enamel `smooth: 40`, then it joins into few meshes.

**Shapes that flow or are cut:** [sculpt.mjs](../../../park/src/lands/pipe-row/falls-room/sculpt.mjs) has `board` (spots read off an enlarged cut of the picture become places on a slanted plane), `gem` (a body cut from corners, all edges planed off) and `melt` (strands of goo that flow into one skin with webs). Use `melt` for any goo larger than a hand.

### floor · 18,000 triangles, 10 meshes

- Grating x −3.35…0.15, z −0.4…−16.4, top y 0.04. Light bars at x −3.46 and 0.26, first at z −0.85, then every 0.79. Copper lips x −3.65 and 0.45. Arrow tips at (−1.55, −0.86), (−1.55, −4.1), … every 3.25, measured in the picture, 2.0 wide and 1.5 deep, y at most 0.07.
- Parts: woven grating with worn bright crossings, dark wet floor below (`resin`) with green puddles that shine through, bolted curb plates with amber bars in frames, seams every 2 m with bolts, scuffed arrows with chipped edges, thin green drips and a few puddles **flat** on the grating (≤ 6 mm).
- Colors: DARK_IRON, AMBER, SLOT, COPPER, GOO. Moves: nothing. Free: all of it, guests and carts roll here.

### cave · 22,000 triangles, 6 meshes

- West wall x −7.55 from floor to y 5.28. Shoulders' underside y 5.14…5.28 for x < −4.5 and x > 1.3. Slot between, x −4.3…1.15, up to y 10.6. East wall x 4.24 above y 3.4. Far end z −16.45, over the gate from y 5.
- Measured in the picture: goo from the roof at (−6.5, 5.5, −3.8), (−5.0, 5.3, −3.0), (−3.8, 4.65, −3.0).
- Parts: broken rock in large slabs with cracks and small rubble at their feet, hanging stone teeth, wet runs, roots of old cable looped between hooks at the upper left, goo that seeps from cracks and ends in drops.
- Colors: ROCK, SOOT, GOO. Moves: a slow drop or two. Free: signs on the east wall (x 4.15…4.25), all doors, the space above y 5.3 in the slot must stay dark but not black.

### pipes · 20,000 triangles, 14 meshes

- Great beam at z −5.57: (−0.29, 4.64), (2.15, 4.29), (4.3, 3.94) in the picture, so it slopes down to the right by 8 degrees. More beams at z −8.7, −11.3, −13.9.
- Return pipe: (0.94, 3.6, −3.2) → (0.55, 3.8, −7.0) → (−2.9, 3.86, −7.82) → (−5.25, 2.6, −7.82). Dial on it at (0.06, 4.24, −7.4), 0.27 radius.
- Banners: top edge (−2.28, 4.6, −7.4), 0.55 wide, tips y 3.36. Second (0.66, 4.1, −9.9), tips y 3.21.
- Gate: left foot (−4.05, 0, −16.4), right foot (0.97, 0, −16.4), crown y about 4.6, open width 5.0.
- Post at the right: (2.61, 1.22…4.2, −6.2), hung from the beam down to y 2.45, because shelves stand below.
- Parts: riveted flanges, straps, elbows with rings, valves, chipped claret paint, cable loops, goo that has run along the lower sides and drips, purple cloth with gold hem and splat, copper gate with bolts and a lamp in its crown (lamp 6).
- Colors: CLARET, PLUM, COPPER, GOLD, BANNER, CARD. Moves: needle trembles, banners sway by 2 degrees. Free: nothing below y 3.3 over the walkway.

### tank · 32,000 triangles, 18 meshes

- Solid x −7.45…−3.7, z −0.4…−16.4. Top rail (−3.8, 1.65), windows y 1.0…1.45, plinth top y 0.75. Copper hoops every 1.94 from z −0.65. Port lamps y 0.42 at z −1.6, −3.55, −5.15, −6.96, −9.2, −10.86, −12.9, −14.8. The bay in front of Quiver Glop is only 1.12 high.
- Upper boiler x −4.3, y 1.9…2.4, from z −2.4 to −3.3 and on toward the viewer. Red hand wheel (−3.7, 1.88, −3.12), radius 0.2. Dial (−4.0, 2.15, −5.18), radius 0.25. Copper pipe (−3.8, 2.11, −2.06). Pipes at the upper left (−4.6, 3.05…3.41, −2.5).
- Parts: glass windows with copper frames and bright goo with bubbles behind, a dome window in the boiler, cast plinth with rounded panels, rivets, amber warning stripes, plate with the splat at (−3.7, 0.6, −2.3), port lamps with three bars, small steam at the upper left (two or three soft `light` sheets).
- Colors: IRON, COPPER, GOLD, GOO_TANK, SLOT, PANE, AMBER with SOOT. Moves: bubbles (in the material), the wheel creeps. Free: **Quiver Glop** and its brim at x −5.2…−3.6, z −10.3…−12.1, y 1.2…3.9, its sign at x −3.82. Do not pass x −3.62 toward the walkway.

### monster · done, 18,000 triangles, 13 meshes

- Traced from the picture on a plane through (−4.47, 3.49, −4.46) that is turned 27 degrees toward the way in and leans over by 14 degrees (`HEAD`). The crown stays under the rock at y 5.2, for which the cave gives way there. 7 teeth above and 8 below, as in the picture.
- Parts: planes cut like a gem with bright edges, heavy brow that presses on the eyes, cheek plates, dark gums, 8 + 8 blunt gold teeth of unequal size with pits, goo crown with long tongues over the brow, thick drool out of the mouth into the tank at (−4.8, 1.5, −4.3), shoulder and neck that recede into the dark, a hand on the tank rail with claws, forearm along the wall to z −9.3.
- The **jaw is a part of its own** named `jaw`, with its pivot at (−4.9, 3.0, −5.0) (`JAW`), axis (0.89, 0, −0.45). The park opens it by the hour (`hourly-acts.mjs`): rotate up to 0.3, drop 0.14.
- Colors: HIDE, HIDE_DEEP, CLAW, GUM, GOO, BULB with a `#ff6a18` for the eyes. Moves: jaw, eyes glow and fade slowly, a drop falls. Free: the smoke-blue ribbons beside the ear at x −4…−3 stay in the picture and in the room.

### hand · done, 16,000 triangles, 4 meshes

- Claw tips (−3.71, 4.17, −4.33), (−2.56, 4.17, −4.33), (−1.57, 3.94, −4.48), (−0.60, 4.08, −4.89). Claws leave the fingers at y 4.8…5.1. Knuckle tops y 5.7, 6.0, 5.7, 5.5 at z −4.6…−5.
- Longest goo drops end at pixels (490, 268), (627, 298), (738, 280), (855, 290), that is y 3.45…3.6.
- Parts: four thick fingers from cut planes (two joints each), claws as long pyramids with a ridge, pits and a worn tip, webs of goo from claw to claw that sag and thin out, with drops, back of the hand and wrist into the dark behind.
- Colors: HIDE, HIDE_DEEP, CLAW, GOO. Moves: drops stretch a little. Free: **nothing below y 3.36**, guests walk under it.

### falls · done, 24,000 triangles, 7 meshes

- Curtain at x −4.55 from z −7.35 to −15.75, from the gutter at y 4.3…4.5 down to the tank. Behind Quiver Glop it draws back to x −5.7. The old goo and the white board behind Quiver Glop are gone, his name sign stays, and he stands on a copper lid.
- Parts: a broad folded sheet with bright ridges, single strands in front, gaps that show the wall, thick lips where it leaves the pipe, foam rings and bubbles where it lands, mist low down.
- Colors: GOO with k [1.2, 0.8, 1], CLARET for the pipe above. Moves: slow run downwards (`k` third value). Free: Quiver Glop.

### nightsilk · done, 30,000 triangles, 10 meshes

- One body swept along its flow (`FLOW`: back, hollow, depth, width). The film runs along the flow through the fourth number `k` of `silk`, which needs `uv` from the shape. A smaller wave stands at z −10.15. The ports have no halo (`k` fourth number 1).

- Trough x 0.7…2.0, z −0.65…−13.65, lip y 0.44. Plates z −2.7, −8.3, −12.0, each x 0.45…2.25, y 0.42…0.47, 0.9 deep. They carry guests and stay flat.
- Wave in the picture: foot (0.5, 0.76, −5.5), back (1.09, 2.35, −5.0), crest (1.51, 2.5, −5.0), lip (1.9, 1.98, −4.7), inside (1.56, 1.59, −4.7), foot in front (1.53, 0.58, −4.6). Drop tip (1.67, 1.32, −4.6). Lamp eye (0.99, 1.79, −5.3), radius 0.1 with a brass ring.
- Parts: the wave as one smooth body (section `WAVE`, but swelling and thinning along z, with folds that run up from the foot and over the crest), a near face that is **rounded, never flat**, the drop on a thin neck, ripples where it rises, trough with bolted copper lip, corner caps, teal and amber ports in the side.
- Colors: SILK, DARK_IRON, COPPER, TEAL_LAMP, SLOT. Moves: film wanders (material), the drop swells. Free: plates, round sump at z −14.7, the edge x 0.45.

### lamps · done, 30,000 triangles, 27 meshes

- The vat stands 0.19 higher than first measured: bottom ring at y 3.52, so that the return pipe of `pipes` ends in it. A second, ribbed kettle hangs at (3.27, 4.5, −4.75).

- Rims in the picture: (1.73…2.57, 3.27, −3.9), (1.40…2.31, 3.64, −6.4), then (1.65, 3.48, −8.9), (1.53, 3.62, −11.4), (−1.11, 5.24, −8.3), (−1.2, 4.19, −11.05).
- Vat: bottom ring (0.82, 3.33, −3.18), left rim (0.22, 3.84, −3.18), right rim (1.51, 3.69, −3.18). It fills pixels 1000…1330 at the top edge.
- Parts: yellow bell shades with chips, dents and a rolled rim, warm white inside, visible bulb, brass neck, rod with joint, goo on the shade that drips from the rim (large one: five drops). Vat with riveted staves in claret, ring of bolts, two port lights, copper foot ring, goo over the rim, cut pipe above at (0.94, 5.12, −4.2).
- Colors: YELLOW, GOLD, SOOT, BULB, CLARET, COPPER, GOO. Moves: the large lamp swings by 1 degree around its rod (take the bulb along). Free: `goo valve` and `goo drops` of the park work here. The hand wheel is at (0.94, 6.04, −5.4).

### cabinet · done, 45,000 triangles, 22 meshes

- Front at x 3.345, strips to x 3.31. The park's empty shelf run (`fit0`) stands inside the case with its edges at x 3.37, so rails, sills and hatches lie in front of them. The sign spans only the far bay (z −5.79…−4.19), so that the whole word shows in the main view. The park's round mark on the wall behind is taken away, because the case cut it in half. The explorers have the park's ten characters (atlas, snorkel, head lamp, spyglass, swimming ring, pilot, headphones, glasses, hat, bundle). Lamp 14 now stands in front of the glass.

- Front x 3.4, z −2.64…−5.77, height 3.0. In the picture: (3.4, 2.98, −4.51) top, (3.4, 2.58, −6.09) and (3.4, 0.79, −6.5) at the far edge. Sign center (3.53, 2.64, −4.83), 2.1 wide. Shelves y 0.84 and 1.49, top 2.18.
- Parts: claret case with rounded corners and brass edge, sign board in violet with `NIGHTSILK` in thick ivory-to-teal letters that melt into drops, a glass drop below it, a chain of small amber bulbs along the crown, two bays by two rows with lit back, ten goo explorers (round bodies, feelers, big eyes, in pink, teal and amber, each with its own small thing in hand), glass, light bars under each shelf, six amber hatches below with the explorers' faces and a round lock.
- Colors: CLARET, PLUM, GOLD, YELLOW, SLOT, PANE, creatures in `slime` or `rubber`. Moves: one explorer looks around, bulbs breathe. Free: the Black Lagoon case (z −0.8…0.3), shelf runs from x 3.4 at z −0.9…−5.9 (`fit0`), front not past x 3.3.

### cups · done, 32,000 triangles, 24 meshes

- Stand x −3.65…−2.64, z −2.89…−3.91, top y 0.54. The tower stands in the middle of the drum and leans as in the picture. The fallen cup lies at (−2.72, 0.13, −3.12), where nobody walks. Lamp 8 now stands at (−2.96, 0.26, −2.82), in front of the drum's port.
- Parts: the stand as a banded drum with barred port lamp (lamp 8) under the park's name plate `Geyser`, which stays in its place, two large cups and a crooked tower of small ones, striped paper with splat marks and rolled rims, Geyser on top with crest, face and one lifted cup, goo that runs over one rim.
- Colors: CARD, STRIPE, IRON, COPPER, GOO. Geyser is a part of its own named `geyser`, so that the park can move it along with `fig_geyser_pipe` when a cart knocks it. Moves: he lifts the cup, the crest bobs. Free: the walkway from x −2.6. Cup and plate must not take the clicks: no new touch area.

### stories · done, 33,000 triangles, 28 meshes

- The chest is left out: the shelf run below its place ends at y 1.55 and holds goods in the game. The bucket is larger than first noted, as in the picture: radius 0.2, height 0.39, center (1.885, −3.6). The tray reaches to x 2.05.

- **Pim the Scout** on a round brass stand: feet (1.76, 0.72, −4.6), head top y 1.19, flag (2.11, 1.19, −4.6), stand 0.28 radius from y 0.44 to 0.7. One arm up, flag in the other.
- **Mop and bucket** on a steel tray over the trough: bucket (1.96, 0.45, −3.57), 0.3 high, 0.16 radius, mop head (1.55, 0.45, −3.57), top of the handle (1.92, 1.63, −3.5). Tray x 0.75…2.0, z −3.2…−3.9, top y 0.46. Goo runs over the bucket's rim.
- **Boots**: four pairs in yellow, teal and violet, x −3.53…−3.1, y 0.45, z −1.9…−2.6, on a bench x −3.65…−2.9, z −1.86…−2.8, top y 0.45. One boot has goo over its shaft.
- **Tally board** on chains from the great beam: x 2.07…2.99, y 2.58…3.28, z −5.6. Timber frame with brass corners, dark board, one large splat, eight strokes in chalk: a bundle of five and three.
- **Chest** in violet with brass bands on top of the shelf run only if nothing of `fit0` is there, about (3.2, 2.0, −7.5).
- Colors: YELLOW and PLUM as `rubber`, TIMBER, GOLD, `steel` with DARK_IRON, CARD for the mop's cords, GOO. Moves: the flag waves, the board swings by 1 degree. Free: walkway, crossing plates, name plates.

### gloop · done, 23,000 triangles, 26 meshes

- **Big Gloop** in his goo press on an eight-sided stand of iron and copper at (−2.4, −0.6), same place, pose, size and colors as the park's figure `fig_big_gloop_pipe`. The name plate of the old stand stays at x −1.18.
- Also the stands under Wrack (z −7.6) and Plasmo (z −11.8), x −3.14, as large as the old ones, with their old name plates in front.

### aisle · done, 12,000 triangles, 14 meshes

- Iron panels, pipes and a claret post on the east wall, z −6…−13, and a frame with dark violet boards round the shelf run at x 3.24…4.16, z −6.9…−9.9. Boards keep their height and depth: the skins are 2 mm. `dressRun` does the same for the two shelf runs that stand alone, at z −0.9…−2.6 beside the cabinet and at z −10.9…−12.9.

### friends · done, 5,000 triangles, 13 meshes

- Wrack (z −7.6) and Plasmo (z −11.8), read from `figures.bin.mjs`, sorted by color into tin, cloth, beads, hide and eyes. Feet at y 0.53, x −3.15, turned to the east. Goo and a puddle on each. Moves: they breathe and turn a little.

### quiver · done, 5,000 triangles, 14 meshes

- **Quiver Glop** plane for plane from the park's own file `jelly_gardener.glb`, in rubber, cloth, hide, wood, brass and pink jelly. Place, pose, height and name sign as in the park. The lid under him is oval (in `falls`), so that both boots stand on it. The sign's posts have copper feet.

## In the park

`CLEAR` also takes away what the old pipes and the old case left hanging on the right and in the slot (collars, rings, posts, the old Nightsilk letters). After a change there, look up and to the right from the way in and from the far end. The workbench hides more than the park does, so only `shots.mjs` proves it.

The room is in `ROOMS` of `assembly/finished-rooms.mjs`. `CLEAR` in `index.mjs` hides the old pictures. A figure that a cart knocks over may show its old picture while it falls. The hourly act does not move the jaw: the monster bites by himself every 40 seconds.

The falling drops of the park (`goo drips`) are gone, four drops in [hand.mjs](../../../park/src/lands/pipe-row/falls-room/hand.mjs) let go of the claws instead. Do not edit `park/src` while `shots.mjs` runs: the park reloads and the pictures fail. Run it from a copy.

## Notes from before the move

- Hide the picture of `fig_big_gloop_pipe`, `podium_pipe` and of the plinths at z −7.6 and −11.8 up to x −2.66, but keep name plates, touch areas and falls.
- The park's ribbons for the smell of wet stone (`moves0`, `smell`) are hidden on the workbench. One soft ribbon beside the monster's ear (`wisp`) takes their place in the picture.

- `index.mjs` has `CLEAR`, `STAYS` and `INSIDE`. The `water` sheets of `settling-run.mjs` are not in the frozen room, but must go too.
- `goo jaw` and `Goo Sluice · lump` move by the hour: link the act to the part `jaw`. The old Geyser is an instance of `fig_geyser_pipe`: hide its picture, keep its touch area and its fall.
- Both side walls and the Loop above are shared with neighbors. Take away only what `CLEAR` names.
