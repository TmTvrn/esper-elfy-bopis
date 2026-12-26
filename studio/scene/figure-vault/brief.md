# Figure Vault: the plan

View `roomVault`, storey 1, room `L6`. Land: Collectors' Quarter. Code: `park/src/lands/collectors-quarter/vault-room/`. Old room: `park/src/building/fittings/figure-vault.mjs` (never edit it, never import it).
The frame: 0 on the slab under the view's camera, x right, y up, -z ahead. **The floor you walk on is y 0.08.** Camera `[0.2, 1.45, 1.1]`, 64.5 degrees. Commands: `look.mjs figure-vault/<piece>`, `at.mjs figure-vault .5,.3@-3.2`.

Every stub holds rough boxes in the right places, checked against the picture ([refs/rough.webp](refs/rough.webp) is all of them together). Replace them, keep the exported numbers, then set `ready = true`.

## The room as it is

- Free height 4.6. Walls: west x -4.0, east x 7.0 (only z -2.95 to -7.65), north z -7.65 (only x -4 to 4.8, 3.3 high). South (z 0.35) is open to the street.
- **Ways that must stay free:** the front aisle z 0.35 to -3.1; both sides of the cabinet (x -4 to -1.7 and 4.7 to 7); the aisle between cabinet and rear shelf (z -4.15 to -6.65); the way out at the right rear, x 5.8 to 6.75, up to y 3.2; the opening in the east, z -2.9 to 0.35.
- Along a wall a thing may be 0.25 deep at the floor, 0.40 above y 1.1, 0.55 above y 2.0. Nothing else new stands on the floor.
- **Cabinet** x -1.5 to 4.5, z -3.2 to -4.1. Front: 15 x 2 windows for display boxes, which nobody can buy. Its back is a **stocked shelf** with boards at y 0.23 and 0.70, product cards behind it at z -3.446. The stock is not on the workbench: it fills z -3.5 to -4.1, y 0.21 to 1.4. Keep every new part in front of z -3.44, except the top, the two ends and one partition at x 1.5 (z -3.47 to -4.06, 2 cm).
- **Rear shelf** x -2.7 to 5.7, z -6.7 to -7.3, up to y 2.18: stocked at y 0.18, 0.63 and 1.74. Built anew by `shelves`, the tops of all boards kept. Its top row shows in the picture as the row of small colored cards under the pedestals. We build only above y 2.1.
- **East shelf** x 5.8 to 6.4, z -0.15 to -3.15, up to y 1.9, with goods and finds on it. Stays. Touches the right edge of the picture.
- **Try-it stand** near (-2.7, -0.5) and **stool** (-3.5, -0.85): both used by guests. Stay, untouched. Nothing in front of them.
- Nothing in the seven figures, the sign or the wheel is clickable today. Two guests by the rear shelf walk on in the game.
- The frieze of the street sticks into the room at both ends of the north wall (z -7.25 to -6.95, y 3.4 to 5.6, x < -2.75 and x > 5.75). It cannot be taken out. `shell` boxes it in.

## Words

Only **FIGURE VAULT**, once, on the drum. Labels of boxes, dials and plaques get strokes and dots that are no letters or digits. The product cards of the park behind the cabinet keep their words.

## What changes from the picture, and why

| In the picture | In the room |
| --- | --- |
| Octopus of a chandelier with sucker lamps | **The crown**: a lacquered clockwork. Three round plates with cogged rims, a faceted lamp, seven jointed brass pipes with collars, clamps and a valve each |
| Spiral tentacles in the ceiling | **Unrolling vault springs**: flat green lacquered watch springs with brass edges and rivets, ending in a square hook on an arbor. The opals are set jewels (a watch has jewels), each in a plain brass ring (claws cut the round lamps into flowers). Never cups in pairs, never tapering to a tip like a limb |
| Pink sucker tentacle in the big flask | **Corkroot**: a pink glassy seedling wound like a corkscrew, with a square stem, seed ribs and a glowing bud at the end |
| Statue with a dinosaur's jaw | **First Mould 1**: a giant raw casting of Zippermaw: one eye, five horns, mold seams, casting plugs. Violet stone |
| Rabbit statue | **First Mould 2**: a giant raw casting of Thumbsquish: three eye stalks, two square teeth |
| Horned urn behind them | a covered casting ladle with a glowing slit |
| Magenta house plant in a pot | **Ribbon fern of this world**: nine folded strap leaves with a bead at each tip, in a pot on the counter of the west wall, not on the floor |
| Honeyknuckle | keep round amber robot, goggles, ear caps, brass key held like an instrument. No wings, no feelers, no stripes, no honeycomb: not an insect |
| Spiral Reef's coral | crown of open **lace loops** and petals with a hole each. No coral branches, no feelers |
| Glove with five fingers | collector's glove with three fingers and a thumb, a spark stitched on it |
| Velvet rope on the floor | in the way of carts. Two swags on the west arcade between the columns, y 0.95, plus a tiny rope with four 12 cm posts on the cabinet top for the tiny collectors |
| Ladder on the floor at the right | in the way out of the aisle. A tiny one, 0.5 high, same shape, on the cabinet top at the right end |
| 14 columns of boxes | the real 15 |
| Floor rope posts, round hall on the right | the real walls. The arcade ideas stand on the walls that exist |
| House emblem | eye over a keyhole, as in the picture. Four-point sparks are allowed |

## Shared

Colors: `looks.mjs`, never a brass of your own. Options go straight in: `...BRASS`. Boards and brushing run `along` the long side; tubes `along: 'uv'`. Round: `smooth: 40` to `50`.
Mood: warm in the windows and under the hoods, green gloom above, violet in the corners. The picture's middle brightness is 66 of 255; the rough room has 69. What it lacks is **black between things**: gaps, undercuts and deep moldings bring it, no darker colors. Large enamel fields turn gray at a flat angle, so break them into panels, ribs and moldings no wider than 0.5, or give them `gloss` below 1.
The room lives from its own lamps. In `light.mjs`, `park` 0.22 takes away most of the park's soft light, `behind` is the dark color that stands in the mirror at the open sides, `mirror` lets brass reflect the room (0.8) and lacquer and stone hardly (0.16), `glint` puts long bright windows into metal. `coat` does nothing on `enamel` and `resin`; use `gloss` there. New colors in `looks.mjs`: TIMBER for dark wood.
`parts.mjs` holds shapes for all pieces: `sweep`, `mold`, `arch`, `folds`, `banner`, `lantern`, `spark`, `keyhole`, `stud`. Give all brass `smooth: 35`, then it is one mesh.
A piece that is not ready is left out and the old thing of the park stands there. To see the rough boxes, set `ready = true` for a while and set it back before you commit.
The lamps are fixed in `light.mjs` (16, all used). Bulbs: crown (1.5, 3.95, -4.15); hoods at bay x, y 3.8 (hero 4.2), z -6.5; light strips over the windows (-0.95 / 0.68 / 2.32 / 3.95, 1.2, -2.88), one set for both rows; west lanterns (-3.45, 3.45, -4.1) and (-3.62, 2.7, -5.16); mauve over the giants (6.55, 3.75, -3.75); behind the hero a ring of light in the sun (1.5, 3.02, -6.93). The lantern at the way out only glows.
All thirteen pieces are built and the room stands in the park (`finished-rooms.mjs`): 318,000 triangles, 87 meshes (one mesh for each recipe, `tones` in joined.mjs), over the aim of 260,000. `unseen.mjs` drops faces nobody can see (backs of figures, tops of what lies on the ceiling), `joined()` makes one mesh of equal materials. The most are left in `editions`, `ceiling`, `crown` and `case`. Do not raise `crush` in `editions`: the chalk eyes tear.
Figures: `cast.mjs` holds what all of them share. `stage()` gives `put('gloss' | 'matte' | 'eye', shape, color)`, where every color is a tint, so a figure of twenty colors is three meshes. `print()` lays a flat outline on a sculpted body, `cuff()`, `eye()`, `horn()`, `bean()` do the rest. One function draws both the star and its small edition; `q` is how coarse, `STAR` the coarseness on the gallery.
Floor: GREEN_STONE and VIOLET_STONE have `calm: 0.0001`: even 0.03 of the lamp streaks lay as a grainy gray patch before the cabinet, because the seven hoods add up. `veil: 0.6` lets the lens mirror the room softly, so the veins and joints stay visible and the cabinet throws a warm glow. `gloss: 0.015` tames the mirror picture of the large lamp. `top: 14` in LIGHT caps highlights: above 200 a color channel drops out and polished gold shone blue. No jewel of the ceiling may lie over the plates of the crown (`covered`): its halo shines through the lacquer with a cut edge. The rails, foot and ends of the cabinet are BRONZE, the darkest brass, between thin BRASS lines; the posts stay NIGHT. Brighter rails turn mustard or look like planks. The light in the boxes is painted: `glowing(x, y)` in editions.mjs is the glow under the strip, on a sheet with enough corners to carry it.
Color: `shade` in LENS lifts blue in the dark parts. Without it the whole room turns yellow (the picture has almost twice as much blue). A row of enamel pins along the back of the board hides the bare rear shelf, and a short curtain (down to y 2.16) in the way out hides the sky.
Brass: BRASS is polished yellow gold, OLD_BRASS its darker brother. Both have clouds of tarnish (`k`), so large smooth pieces do not look like plastic. A `lamp` whose fourth number `k` is 1 gets no halo (MINT).

## The pieces

Points are x, y, z in the room. "Spot" is where they lie in the picture, 0 to 1.

### 1 `shell` · floor, north wall, way out, cornice (18,000 tris, 14 meshes)
- Floor x -4 to 7, z 0.35 to -7.65, top y **0.088** and flat, nowhere higher. Polished stone (`resin`) in cut fields 0.5 to 1.1 wide: GREEN_STONE and VIOLET_STONE, joints 4 mm. Inlaid flat brass bands 5 cm wide: two large interlocking arcs from the front edge around the cabinet, center (1.5, -3.6), radii 3.4 and 4.3, spots (.02,.83) (.12,.93) (.60,.98) (.97,.90), and one spiral of the house in the middle of the front aisle at (1.5, -1.6). Brass threshold along z 0.35, 6 cm wide, flush. Wheel tracks and a polished path along the aisles by `rough`.
- Curtain, `velvet` PLUM, z -7.14 (nothing behind -7.18 above y 3.78: a beam of the park is there), x -2.74 to 5.74, y 2.28 to 3.75, real folds 8 to 14 cm wide. Left return x -4 to -2.74 at z -7.42 down to the floor. Spots (.24,.40) (.24,.60) (.70,.45) (.79,.42).
- Cornice at y 3.72 to 3.88, front z -6.79: three-step brass molding, spots (.28,.44) (.73,.47). Above it dark green panels with ribs up to y 4.62. End boxes x -4 to -2.72 and 5.72 to 7, y 3.33 to 4.65, front z -6.79: finish them as paneled lockers with brass corners.
- Way out: arch between (5.62, z -7.48) and (6.9, z -7.45): green column r 0.12 behind the end of the rear shelf, half arch with brass edge, clear height 3.2, lantern hanging at (6.4, 3.3, -6.6) from the end box.
- Stories: a brass repair patch let into one stone, and a small comet sticker half scraped off the threshold.

### 2 `ceiling` · springs, jewels, beams (30,000 tris, 14 meshes)
- Fields of LACQUER at y 4.68 to 4.76, seamed into panels, slightly domed. `BEAMS` x -2.5, 0.5, 3.5, 6.5, z 0.1 to -7.35, 0.40 wide, underside y 4.52: four-step brass and dark wood molding, a warm jewel every 0.55 m. Spots: (.12,0) (.30,.35) for the first, (.50,.03), (.90,0) (.73,.25), (1,.20) (.76,.42).
- Springs: `COILS` and `ROWS` give the middles. Two arms per coil (`arm()`), 23 steps, 1.22 turns, raised 5 cm, SPIRAL with a rolled brass edge 1.2 cm, deep dark groove beside it. Neighbors in a row are joined by a strap so that they read as one mechanism. Spots of three middles: (.13,.17) (.34,.13) (.83,.23).
- Jewels: 14 per arm would be too many; 9 per arm, from 11 cm to 3 cm, `lamp` OPAL with 12 facets, ring in BRASS. Far coils (row z -6.2) may be simpler. At the west and east wall a brass angle closes the joint.
- Moves: the arbors in the middle of the coils of field 2 turn 20 degrees forth and back in 12 s. Smallest part only.
- Free: everything above y 4.45 except the crown (x -1.4 to 4.4, z -2.6 to -5.6), which hangs below y 4.62.

### 3 `case` · the cabinet (24,000 tris, 16 meshes)
- Outline: top y 1.70 (never higher: the sight line to the figures), x -1.6 to 4.6 at the top, -1.68 to 4.68 at the floor, front z -3.16 at the kick plate. Spots: (.255,.625) (.86,.63) (.225,.975) (.89,.93).
- From below: kick plate y 0.09 to 0.41 in OLD_BRASS with scuffs at shoe height; rails y 0.93 to 1.02 and 1.53 to 1.61; top board NIGHT with a rolled brass nose. End cheeks 0.14 thick, leaning out 0.03, with a cast shoulder cap at the top corner like in the picture, solid from outside and from behind.
- Windows: `cell(column, row)`, 0.36 x 0.5 x 0.24, dividers 4 cm, lining NIGHT, back at z -3.44. A light strip under each rail (thin `lamp`, k 0.7).
- Key medals (round, r 0.075, keyhole) on the rails: 7 above at x 1.5 + 0.823 n, 6 in the middle rail between them. Scratches around the holes.
- **Vault wheel** on the top: middle (1.6, 2.15, -3.55), rim r 0.38, eight turned handles to r 0.47, eight red spokes, dial ring with 32 strokes, brass boss with keyhole, on a low bearing block (axle along z, 0.25 long). Solid from behind. Spot (.59,.59). Turns 3 degrees and settles, once in 20 s.
- Stories: glove over the edge at (2.9, 1.70, -3.2), spot (.73,.66), hangs at most 0.2 into the rail and not over a face in a window; sticker of a comet on the kick plate at (3.0, 0.27, -3.15); tiny ladder at (4.15, 1.70, -3.6), 0.5 high, three steps with worn red pads, on casters; the tiny rope along z -3.35 from x -1.2 to 0.6.

### 4 `west` · green arcade with the bottle collection (22,000 tris, 18 meshes)
- `COLUMNS` z 0.15, -1.97, -4.1, -6.22 at x -3.9: half columns r 0.11 to 0.16, foot, fluting, brass capital y 2.66 to 2.85. In the picture only z < -3.4 shows; the front bays are for guests, simpler, and keep free of the stool.
- Three round arches between them, springing at y 2.8, top y 3.6, double brass edge. Above them a band of dark panes in slanted brass frames up to y 4.6 (spots .07,.13 and .15,.22).
- Counter y 1.2 to 1.26, 0.38 deep, WINE panels with brass stiles below, 0.24 deep. Behind the glass line a dark back at x -3.98 with a small round-topped cabinet and two shelves at y 1.75 and 2.2.
- Big flask: foot (-3.78, 1.24, -4.95), 0.8 wide, 1.25 high, flat from front to back (0.34). Green water to a third, the corkroot in it, brass stopper. Spots (.10,.70) (.11,.50). Globe with violet crystals at (-3.78, 1.24, -5.75), r 0.24, on a brass-and-steel box; spot (.15,.60). Six small bottles on the shelves, two of them faintly glowing (`crystal`, no lamp).
- Lanterns at the two places in `light.mjs`; the first hangs on a bracket of the column. Banner with the eye: turned toward the guest at (-3.66, 4.5, -6.4), 1.0 wide, 1.42 high, with a point, fringe, two tassels; spot (.19,.37). Rope swags at y 0.95 on hooks of the columns. Ribbon fern in a pot on the counter at (-3.8, 1.27, -3.58).
- Moves: bubbles or a slow turn of the corkroot, a breath in the banner.

### 5 `east` · the first moulds (20,000 tris, 14 meshes)
- `COLUMNS` z -3.12, -5.3, -7.45 at x 6.88, up to y 4.5, second ring at y 2.75; spot of the middle one (.86,.52). Back x 6.98, PLUM hangings in dark folds, arch over each bay.
- Plinth y 0.08 to 2.15, 0.25 deep at the floor, z -3.2 to -5.2: two drums cut flat by the wall, WINE with brass bands, ledge 0.5 deep on top. Spots (.90,.60) (.97,.60).
- Mould 1 at (6.75, 2.17, -4.72), 1.3 high, 0.95 wide; mould 2 at (6.75, 2.17, -3.75), 1.15 high. Seated, half in the wall, `stone` MOULD, second tone bluish for number 2. Large eyes and mouths that read in shadow. Expression: one roars, one is embarrassed about it.
- Bay two: plinth to y 1.5 with the ladle at (6.75, 1.5, -6.3), spot (.82,.55). Banner with three sparks at x 6.66, z -5.5 to -6.05, y 4.5 to 3.35, spot (.83,.42).
- Hanging violet lamp at (6.55, 3.75, -3.75) and three brass sparks on chains, none below y 3.3.

### 6 `crown` · the clockwork under the ceiling (built: 31,400 tris, 22 meshes)
As built: main plate 2.1 x 1.52 at y 4.45, side plates at y 4.49. The light grooves are crescents. Pipes r 0.082, knees at y 4.46, `mouth(i)` gives the mouths of the hoods: y 3.86, z -6.42, hero 4.26. Hoods r 0.25. The numbers below are the first plan.
- `MIDDLE` (1.5, -4.15). Three plates with undersides at y 4.46 to 4.5, cogged brass rims, NIGHT lacquer with engraved rings, recessed light grooves MINT as arcs of 100 to 140 degrees, not full rings. Large one 2.12 x 1.34, side ones at x 0 and 3. Spots (.33,.25) (.74,.28).
- Lamp: brass dish (r 0.66 to 0.36, y 4.18 to 4.48), below it twelve glass panes between brass ribs, a drop to y 3.72. Spots (.56,.30) (.56,.355).
- Seven pipes: `pipe(i)`, r 0.055, knees with bolted flanges, a jewel collar of thick colored glass (`JEWELS`) between two brass rings, steel sleeve, hood with a white-hot glass (r 0.15). Mouths at y 3.86, hero 4.26. Spots (.31,.42) (.37,.425) (.44,.43) (.61,.44) (.665,.445) (.72,.45). Each pipe with one valve wheel or gauge on it, all different.
- Moves: small cogs at the rims of the side plates, slowly. The dish is steady.

### 7 `sign` · the drum with the name (built: 17,400 tris, 11 meshes)
As built: the band runs from y 3.93 to 4.42 and the lower rim down to 3.75, because the drum of the picture is taller than the first plan. Its oval has the middle (1.6, -4.05), radii 2.22 and 1.78, and is turned by -0.12, so that both ends land on the picture. Emblem at a -0.09, FIGURE from -0.835 to -0.215, VAULT from 0.03 to 0.635. `drum()` gives every place. The numbers below are the first plan.
- `drum(a, y, out)` gives every place: an oval around the crown, open at the back from 85 degrees on, ends as cast scrolls. Band y 4.02 to 4.50, NAVY with fine sparks; two heavy rolled brass rims with rivets. Spots of the ends (.375,.20) (.745,.20), top of the middle (.56,.10).
- **FIGURE** between a -0.98 and -0.20, **VAULT** between 0.26 and 0.96. Letters 0.32 high, 3.5 cm deep, drawn as outlines with small wedge feet: brass body, cream enamel face set into it. Each letter turns with the drum. A spark at each end. Write the outlines yourself; the letters must be real shapes with cut edges, with the correct spelling.
- Emblem at a 0.03, 0.62 wide, 0.72 high, out 0.1: almond eye in cream enamel, amber iris, black pupil, seven-spike brass crown, keyhole escutcheon below. Reaches from y 3.93 to 4.62. The pupil moves a little to left and right, every 9 s.
- Its back can be seen from the rear aisle: close it with a plain ribbed inside.

### 8 `gallery` · where the seven stand (built: 22,000 tris, 7 meshes)
As built: the wine drums of the pedestals hang down over the edge of the deck to y 2.10, because only this part shows in the picture. Hoops: ovals 0.86 x 1.24, middle y 3.06, z -7.0. The sun has its middle at (1.5, 3.02, -7.02) and ends below the cornice at y 3.65. Keep figures in front of z -6.96.
- Deck x -2.78 to 5.78, y 2.12 to 2.28, z -6.55 to -7.28, brass nose, WINE fascia with a row of small brass frames. `stand(i)` gives feet and heights; do not change it, the figures stand on it.
- Pedestals: turned, three steps, r 0.52 (hero 0.8), flat from front to back (0.75), worn brass cap over a WINE drum with brass beads and a blank plaque. Feet at y 2.46, hero 2.36. Spots (.30,.58) (.365,.58) (.435,.585) (.525,.59) (.665,.59) (.72,.59).
- A brass hoop behind each figure as a tall oval arch, thin glass in it, behind the hero a sunburst of flat brass rays in two tones, r 0.75, middle (1.5, 3.5, -7.05). Spot (.525,.45).
- Free: x > 5.8 below y 3.2.

### 9 `hero` · Zippermaw (built: 15,900 tris, 8 meshes) · refs/zippermaw.webp
As built: 1.86 to the skull, because the hood hangs at 4.26. Throat and belly glow, he breathes. The eye does not move yet.
- Feet `stand(3)` = (1.5, 2.36, -6.6), 2.0 high to the eye's top, horns to y 4.62 at most, clear of the hood at (1.5, 4.26, -6.56): horns go left, right and behind. Hands to x 0.75 and 2.35. Spots: feet (.525,.60), hands (.465,.44) (.58,.44), eye (.525,.41), belly (.525,.52).
- Identity: one giant green eye, roaring mouth with 4 + 4 thick fangs and a tongue, five horns with cream and red bands, orange belly lamp in a 12-ray sun, ribbed rubber body, steel zipper down the back, three round cream claws on each foot and hand. As in the picture the head is vermilion and shiny, the body dark petrol and matte, with zigzag masks at wrists and ankles. Arms thrown up: he loves being looked at. The belly glows (`lamp`, furnace color, k 1).
- Moves: a breath (2 percent), the belly pulses, the eye looks at the guest.

### 10 `trio` · Chalkfiend, Honeyknuckle, Spiral Reef (built: 19,300 tris, 5 meshes) · refs of the same names
- Feet `stand(0)` (-2.25, 2.46, -6.75), `stand(1)` (-1.16), `stand(2)` (-0.07). 1.35, 1.35 and 1.45 high, at most 1.0 wide with arms. Spots: (.29,.50) (.365,.50) (.435,.50).
- Chalkfiend: chipped slate wedge, stub of white chalk on top, large and small chalk ring eyes, zigzag grin, doodles (rainbow, spark, spiral, cross) as raised chalk lines, blocky hands up.
- Honeyknuckle: amber body and head in two glossy domes, two teal goggles with a brass bridge, bone knuckle hands, dark legs, bone boots, the large brass key across the belly.
- Spiral Reef: pale blue, large black eyes, small smile, crown of 11 open lace loops from ice to lilac, chest spiral with a green stone, cobalt gloves; waves shyly.

### 11 `troupe` · Thumbsquish, Coralhammer, Twinhead Keybot (built: 23,300 tris, 9 meshes) · refs, and the picture for the last
- Feet `stand(4)` (3.07, 2.46, -6.75), `stand(5)` (4.16), `stand(6)` (5.25). 1.4, 1.35 and 1.2 high. The wheel covers part of Thumbsquish (x up to 2.75 at his depth), so his eyes must stand above y 3.2. Spots: (.61,.48) (.665,.50) (.735,.51).
- Thumbsquish: lime lump, three stalks of different height with violet lids, two square teeth, violet spots, curled banded tail, both hands wrung before the chest.
- Coralhammer: coral-red knobbly armor on gray joints, a broad overhanging hammer brow (in the picture it became a cap: no real cap, no uniform), dark visor slit with teal light, bone teeth, one arm a heavy hammer, claw toes.
- Twinhead Keybot: brass kettle on four legs with eye-and-keyhole hatch and a large wind-up ring on the right, two lavender heads with crooked grins, one small spike each; they look at each other. The ring turns slowly.

### 12 `editions` · thirty collector boxes (built: 69,000 tris, 13 meshes)
As built: `cell(column, 1)` is the upper row. Below, the true small figure stands between two tiny eggs of its series. The card behind each is paler than its paint, because no lamp is left for the strip over each window.
- One box in each `cell`: 0.34 wide, 0.47 high, 0.22 deep, front at z -3.215. Clear shell with cut corners (`glass` CLEAR, one mesh for all 30), foil edge of thin brass bars, brass foot with a blank plate, warm card behind. Column 7 has no figure above: only a lit velvet stand. Spots of the first and last upper box (.28,.71) (.835,.71).
- `WHO` says who is where. In each pair, one is a round "egg" version of the figure (face on a ball, tiny feet), the other the real one at 0.27 m. In the lower row the second is a group of three little ones. Lower column 7: Zippermaw from behind, with his zipper: **the one that turned its head**, and he looks over his shoulder.
- Simple shapes, but the face must read at 40 pixels. Same colors as the large ones (`CAST`), ten materials for all. Slightly different turn and pose for each, by a fixed table.
- Free: nothing in front of z -3.16.

### 13 `shelves` · the three stocked shelves (built: 18,000 tris)
- `rack()` draws one shelf from the tops of its boards: rear (0.179, 0.629, 1.739 and small steps at 1.079 and 1.429), back of the cabinet (0.229, 0.699, ledge with the fifteen reserved cards), east opening (0.179, 0.579, 0.979, 1.379 and one lower step at 1.279). These heights carry goods of the park: never change them.
- The old boards, lit backs, crests and the plant on the east shelf are taken away in `CLEAR` by `SHELF`. The goods have other names and stay.

## Order

1. `shell` `ceiling` `case` `west` `east` · 2. `crown` `sign` `gallery` · 3. `hero` `trio` `troupe` `editions`.
Not on the workbench and to be checked in the park later: the stock on the three shelves, the guests, the street behind the camera, the neighbor "Figure Nook" behind the way out, the view back from the rear aisle.
