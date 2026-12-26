# Star Post, the checkouts

The picture is `target.webp`. The room is `park/src/lands/star-post/checkouts/`, one file for each piece. How to draw and compare is in `studio/scene/README.md`. The rough blocks in the piece files already stand in the right places: keep their numbers and make them beautiful. `floor`, `walls` and `ceiling` are switched on. Set `ready = true` in your own piece when you start.

## Where things are
- Meters. Origin is world `[-29.6, 0.08, -10.18]`, no rotation. The camera stands at `[0, 1.53, 0]` and looks toward **+x and +z**. So depth is a **positive z** here: `node studio/scene/at.mjs star-post .5,.3@7.5` gives the point at z 7.5. Picture places below are `(from left, from top)`, 0 to 1.
- +z is the window front (inner face z 9.9). −x lies to the right of the camera. The front of a desk faces −z.
- The hall: x −5.55 to 22.5, z −2.25 to 9.9, underside of the ceiling y 4.55.
- Light and shared colors are fixed in `light.mjs` and `looks.mjs`. Take colors from `looks.mjs` by name (GOLD, LACQUER, GREEN …). Report a wish, change nothing there. `letters.mjs` draws words and numbers: `word(text, {size, depth})` gives the shape and the places of the bulbs, `bend(shape, radius)` lays it round a cylinder.

## Words
Allowed: `STAR POST`, `EXIT`, and the lane numbers `1` to `6`. Nothing else: notes, labels, screens and dials carry only strokes, dots and stars. The park's own signs (Way out, PAY HERE) stay as they are and are not ours.

## What changes from the picture, and why
Nothing may come from Earth: no animal, no sea, no fossil, no building, no known flower, no zodiac, no brand, no human.

| in the picture | here |
| --- | --- |
| clerks with the gills of an axolotl (3 and 5) | **Quillows**: round heads with a pleated **paper rosette** on each side: cream heart, colored band, broad gold zigzag rim, gold seal, two ends of ribbon. Three fans on each side still read as gills, so nothing may stand out from the head like a stalk |
| clerk 4 with ram's horns and a braid | **Curlo**: two hollow brass-colored **spiral tubes** that glow a little inside, and a rope of five soft beads over one shoulder |
| clerk 6 with cat ears | **Tealo**: a small closed **letter** with a red seal on each side of the head, and one curled feeler. Anything pointed there reads as an ear |
| castle and lamps outside the windows | an evening in the park: round **lantern pods on stalks**, broad bell roofs, two moons, violet hills. No towers with battlements, no spires |
| teal globe that looks like the Earth | **Post Moon**: teal glass in panels with brass ribs, no continents |
| round window with a figure, plush animals on the shelves | shelves and capsule wall are products of the park and stay old |
| guests, the pets in their bags | the park's real guests walk here. **Nobody builds guests** |
| cart with presents at lower right | it would stand on the walkway. Its presents move onto the desks |
| `z` over the cup | left out |
| snowflake on the mitten | an eight-pointed post star |
| clock face on the scale | a dial with twelve strokes and one hand |
| feathered wings on the signs | three stacked brass **letter fins**, cut like the flap of an envelope |

## What must stay free
- Where a guest or a cart walks: nothing may stand higher than y 0.03 on the floor, except inside the feet of desks (x of desk ± 0.37, z 4.16 to 7.2), kiosk (r 1.06 round x 12.3, z 3.98) and helper's post (x 9.45 ± 0.3, z 4.58 ± 0.3). Below y 2.2 nothing may reach into a way. Queue ropes, bins, clock, safety stand and doors (x 10.35 to 14.3, z 9.4 to 10.5, y to 2.7) are the park's.
- Desk tops keep y 1.118. The small orange customer at desk 6 (x 5.9 to 6.47, y 0.4 to 1.65, z 4.0 to 5.05) belongs to the old room and stays.
- The park's moving star ring runs at y 3.3 to 3.8, radius 1.5 to 1.9 round x 9.88, z 2.56. Its parcels run inside the three glass tubes. Both stay.
- What a piece takes away from the old room is in `clear.mjs`. Report it if something old is left over or missing.

## Changed by the art director, round 1
- **Light**: `expose` 1.18 instead of 1.5 and stronger lamps of our own, so the park's unlit things no longer burn out. `behind` lets the brass mirror dusk instead of a day sky. `KEY` 36. `INSIDE` reaches to x 22.4, so the capsule wall is seen with the same lens.
- **Floor**: `calm: true` on `resin` (materials.mjs) draws lamps as broad quiet streaks. The second number `k` of `resin` gives stone clouds and cracks. Both are off elsewhere. Plates in the floor are dull, or the sun bleaches them.
- **Queue posts**: brass with red velvet ropes, in `kiosk.mjs`, in the spots of the park's `queue_star`. Every rope now ends at a post.
- **Capsule wall** (`capsule-wall.mjs`): its back wall is warm wood instead of glowing white. The frozen room of the workbench has the same colors.
- **Sign 4** hangs closest to the sun and has a darker brass of its own.
- **Night**: towers with round lights stand under the bell roofs. No arched windows.
- Seen in the running park with the room set in for a trial: it looks as in the workbench. It is in `finished-rooms.mjs` since round 3.

## Rules for all pieces
At most 260,000 triangles and 170 meshes in the whole room. Every new set of options is one more mesh, so vary 3 or 4 tones, not twenty. Round things `smooth: 40` to `80`. Gems use EMERALD's `k`, `smooth: 0`, `wear: 0`. `lamp` has its halo by itself, never use it for thin edges. Faces that lie on each other flicker, so leave 3 mm. Everything is solid from every side a guest can reach, desks and signs from all around. Edges are beveled and a little uneven, brass is worn, nothing is flat plastic. Moving parts: `s.part(name, at)` and `tick(t)`, slow and small, and `tick(0)` is the picture.

---

# Lot 1: the hall

## floor (18,000 triangles, 12 meshes)
- **Tiles** over x −5.9 to 22.4, z −2.35 to 9.75, top y 0.01. Large irregular slabs of 0.9 to 1.6 m, SLAB in 4 tones, joints 8 mm dark and 4 mm deep, some corners chipped. `resin` mirrors the lamps, keep that shine. Brass strip 4 cm wide along z −2.3.
- **Rugs**: middle x −4.125, −1.725, 0.675, 3.075, 5.475, 7.875, z 1.63 to 4.13, 1.3 wide, top y ≤ 0.03. MUSTARD in a woven pattern of small blocks, a double border line in brown, knotted fringe on both short ends (FRINGE, about 26 knots). Material `rug` (own recipe, weaves the border by itself). A folded brass and copper star with 4 points, radius 0.42, as in the picture, in the middle at (x, 2.88). Rug 3 in the picture: corners (.83,.87) (.66,.80), star (.70,.94).
- **Plates** at z 1.23, 1.25 × 0.7, INK with a thin gold rim, four screws, two chevrons in GOLD pointing to +z.
- **Discs** at z 0.42, radius 0.455 (0.5 would run under the plate), INK with a double cream ring and the lane number in cream, readable from −z (guest comes from there).
- **Star inlays**, flush, cream and brass lines of 1.5 cm: (3.72, 1.65) radius 0.5 at (.27,.84); (0.61, 5.34) radius 0.5 at (.76,.76); (9.72, 1.55) radius 0.6; (12.2, −1.2) radius 0.98, because the stone ends at z −2.28. Two more at (−3, 5.6) and (16.6, 3.6).
- **Pay bars** behind the desks at x −4.525, −2.125, 0.275, 2.675, 5.075, 7.475, z 7.85, 1.7 × 0.62: two mint lines and a gold ring. Two mint chevrons at x 12.6, z 8.4 and 9.3, pointing to +z.

## walls (22,000 triangles, 16 meshes)
- Inner face of the glass z 9.95, piers at x −3.4, 1.1, 5.6, 10, 14.65, 19.05, 0.72 wide, face z 9.58, y 0 to 4.4. Pier 1.1 in the picture: foot (.76,.65), head (.76,.25). Pier 5.6: foot (.556,.62), head (.556,.31).
- Piers are PLUM plaster with shallow long panels, a foot 0.3 high and a small capital. Under the windows (y 0 to 0.86) panels framed in dark GREEN, a sill 0.22 deep at y 0.88.
- **Windows** as in BAYS: dark GREEN frames 7 cm, three lights across, a bar at y 2.9, upper corners rounded with radius 0.35, top y 3.94. Behind them the **night**: one plane with its own shader. Sky from orange-rose at y 1.6 through violet to deep blue at y 4, long clouds, two moons, hills, bell roofs, lantern pods on stalks with warm dots, soft leaves in front. Depth in two or three layers that shift with the camera a little. Back face: dark violet glass with a lattice of gold stars. Lamps outside at (.985,.40) and (.93,.45).
- Over the doors (x 10.36 to 14.29, y 2.72 to 4.6) a PLUM field with a brass sunburst, 1.6 wide, nothing below y 2.75.
- Beam under the ceiling at z 9.72, y 4.5, TIMBER, with a brass line and small brackets over each pier.
- The evening is `night.mjs`. **All lanterns** of the hall come from `lanterns.mjs`: `lantern(s, [x, y, z of the light], height)`. Brass near a flame shines white, so its brass is darker there and lamps have `size` 0.3 or more.
- **Wall lanterns** on all piers, middle y 3.45, y 3.05 to 4.0, z 9.42: brass arm, hood, six panes, bulb (`BULB`). The one on pier 1.1 stands at (.756,.33) in the picture. Bulb at y 3.1 to 3.5, light.mjs has its lamp there.

## ceiling (18,000 triangles, 11 meshes)
- Lid y 4.585, NIGHT. Nothing below y 4.33. Keep the grid: main beams at x −5.5 + 3·i, pairs at −4 + 3·i ± 0.17, cross beams at z −0.6 and 8.46, green rails at z 1.15, 4.15, 7.15.
- Beams TIMBER with beveled edges, brass shoes where they cross, bolts. Between the beams fields of deep violet boards with thin gold lines, some fields as **skylights** with milky panes and small warm dots (`lamp`, tiny squares, few), as at (.03,.03) and (.85,.1).
- **Folded stars**, brass, 8 points with a ridge on every ray so they look folded, long and short rays, radius 0.48, middle y 4.5. One stands in the picture at (.76,.18), one at (.52,.28). Vary the size by 20 percent.

## hanging (30,000 triangles, 16 meshes)
- **Leaf lamps** at TREES. In the picture green (.10,.10 to .30), orange (.22,.15 to .34), violet (.30,.17 to .37), dark green (.36,.2 to .36). Brass cap y 3.5 to 3.7, crown y 2.8 to 3.52, radius 0.42: three rows of 9, 8 and 6 broad pointed leaves that overlap like roof tiles, each folded along its middle with a pale vein (LEAVES, `leaf`), a few branches below, trunk TIMBER to y 2.62. The words STAR POST must stay readable from the camera.
- **Lanterns** at LANTERNS: hexagonal, brass foot and hood, six milky panes, hook. The large one is at (.125,.09). Bulb is `lamp`.
- **Cable** along CABLE: two steel wires 5 cm apart, carried by brass hangers with small wheels from the ceiling at x −2, 0.14, 5.76.
- Crowns use the shared `leaf` with `k: [0.85]`, which darkens a leaf where the next row covers it.
- **Parcels** on the cable at x 5.2 (.405,.36), 3.9 (.467,.34), 2.4 (.564,.31): GIFTS with ribbon and bow, 0.31 to 0.42 wide, y 2.7 to 3.05, on a hook and wheel. They swing 2 degrees and travel at most 8 cm to and fro. Free: signs at z 4.6 to 4.85.
- **Glass tubes** (`glass`, very clear, brass collar every 0.9 m) along exactly these lines, because the park's parcels fly inside. Plan points `[x, y, north]`, room x = x + 29.6, y = y − 0.08, z = 10.18 − north:
  - radius 0.2: `[-19.72,4.12,7.62] [-18.4,4.08,7.75] [-16.6,4,8.5] [-14.6,4.02,8.15] [-12.6,4.08,7.1] [-11.2,4.2,7] [-10.2,4.4,7.3] [-10.1,4.6,7.4]`
  - radius 0.17: `[-20.84,4.1,6.78] [-21.55,3.914,6.63] [-22.16,3.81,6.98] [-22.76,4.077,7.19] [-23.38,4.16,7.21]`
  - radius 0.22: `[-19.72,4.12,7.62] [-19.42,4.09,9] [-19.37,4.2,10.21] [-19.38,4.05,11.36] [-19.12,3.94,11.98] [-18.43,3.84,12.12] [-15.4,3.8,12.06] [-13.45,3.6,11.9] [-11.44,3.54,11.71] [-10.83,3.83,11.6] [-10.78,4.6,11.6]`

---

# Lot 2: the machines and signs

## rings (22,000 triangles, 10 meshes)
- As built: the tracks run at 1, 0.84, 0.62 and 0.42 of the outer one, the dial lies at y 4.322 and `ceiling.mjs` leaves out the trays above it. `clear.mjs` has a second box for `rings` that takes away the old paper rocket.
- Middle x 2.95, z 2.97. `track(i, a)` gives the four lines, `band` a flat band along one: keep both functions, `sun.mjs` uses them. Outer band in the picture: left (.15,.03), lowest (.45,.25), right (.75,.05). Nothing below y 3.55 or above 4.53.
- Outer ring 0.3 wide: rims 2 cm high, between them a sunk field with engraved strokes, small stars, half moons made of dots and one rivet every 15 degrees. Inner rings plainer, with rivets and joints. GOLD in front, DARK_GOLD behind.
- **Gears** with real teeth lying flat: (4.22, 3.72, 1.88) radius 0.23 at (.27,.08), with a turned shaft up to the ceiling and a drop below; (4.94, 3.75, 3.56) radius 0.2; two small ones near the hub. They turn slowly.
- Dial of the night at y 4.4, NIGHT with gold lines and star dots (invented patterns, no real constellation), six arms from the hub, rods to the ceiling at the outer ring.

## sun (12,000 triangles, 11 meshes)
- **Sun** at SUN (2.95, 3.66, 2.97), radius 0.48, picture middle (.45,.12), lowest point (.45,.215). Panes of amber glass, five- and six-sided, each a little different and brighter toward the middle, brass seams 1.5 cm between them, small brass knob below. Material `lamp` for the panes, but at least 3 tones so the panes can be read and it does not burn out to white.
- Twelve **rays**, long and short, four-sided with a ridge, gold, warm and bright at the foot, tips to y 4.1 and radius 1.0. Largest tips at (.35,.02), (.56,.05).
- **Post Moon** at TEAL (1.26, 3.7, 4.22), radius 0.42, picture (.66,.11): teal glass panels in 3 tones, thin brass ribs, light inside. Flat brass ring 0.57 to 0.76 round it, tilted, with rivets and engraved strokes, picture from (.585,.12) to (.735,.05).
- **Moons** from MOONS: rose (.195,.045), pearl (.333,.145), blush (.553,.14). Faceted glass with fine brass ribs and a rod up to their track. They swing to and fro by at most 0.35 radians along the track. The old moons (`post orrery`) are gone from `star-post-machines.mjs`.

## drum (18,000 triangles, 12 meshes)
- Middle x 9.88, z 2.56. Upper drum: ring radius 1.66 to 1.95, y 3.86 to 4.35, GREEN fields between eight broad brass straps with bolts, brass rims, lower rim radius 2.08 at y 3.78 to 3.9. Picture: left edge (.03,.25), lowest rim (.15,.26), right edge (.29,.23). Four lanterns on brackets at its outside, bulbs above y 3.9.
- **Sign ring**: radius 1.46, y 2.46 to 3.06, picture (.06 to .26, .33 to .44). Dark plate INK in front (110 degrees), GREEN round behind, top rim rounded, brass lines. `STAR POST` 0.29 high, warm cream-gold, raised 4 cm, facing the camera (turn FACE) and again on the back. Brass letter fins left and right of the plate, 0.35 long. A star of 6 points, radius 0.26, over the middle (.165,.32) and one below (.17,.43). Under the ring a **ring of light** radius 1.2 to 1.35 (`lamp`, y 2.45). It hangs from four brass rods at radius 1.2 that end inside the upper drum.
- Free: y 3.3 to 3.8 at radius 1.5 to 1.9. The canopy of the kiosk (radius 1.14 round x 12.3, z 3.98, y 2.7 to 3.0) must not be touched.

## kiosk (16,000 triangles, 12 meshes)
- Middle x 12.3, z 3.98. Picture foot (.21,.62), canopy (.21,.42). Base ring radius 1.06, y to 0.1, GOLD. Eight-sided body GREEN with brass corners, y 0.1 to 0.98, radius 0.62 and four **pay points** north, east, south, west at radius 0.62: counter y 0.98, tilted screen in a brown and brass housing at y 1.4 (glow SCREEN with cream strokes), one small slot, one brass star on the door below. Two of them low (counter y 0.76) as now on one side. Compare the old kiosk with `?old`.
- Column GREEN radius 0.34, y 1 to 2.7, with flutes, brass lines and a large 8-pointed star at y 2.15 toward the camera (.195,.46). Canopy radius 1.14 at y 2.7 to 3.0, underside with a warm lamp ring, brass globe at y 3.17. PAY HERE plates of the park sit at (12.3, 2.78, 5.16), (12.3, 2.78, 2.8), (11.12, 2.78, 3.98), (13.48, 2.78, 3.98): keep the canopy edge clear for them.
- **Helper's post** at (9.45, 4.58): GREEN stand 0.42 wide, y to 1.0, brass top with a bell, a small lamp and a rack of folded cards.

## signs (20,000 triangles, 10 meshes)
- Middle (desk x, 2.49, 4.724), both sides alike. Sign 3 at (.90,.30), 4 at (.61,.38), 5 at (.455,.40), 6 at (.365,.42). Plate INK 0.66 × 0.56, upper edge a little wider than the lower, heavy GOLD frame 8 cm with round corner bosses and screws. Mast to the counter 4 cm, slim, with a collar.
- **Number** 0.44 high: raised amber channel (enamel or brass, warm) with a row of separate round **bulbs** (`lamp`, radius 1.8 cm) at the places `word().bulbs` gives. The number must be readable, so the channel does not glow itself.
- Letter fins: three on each side, 0.47, 0.39 and 0.31 long, stacked, swept upward, thick, with a blunt tip. **Emerald** 0.24 high in a six-sided brass setting, middle y 2.98, top 3.12.
- **EXIT**: middle (8.7, 2.82, 7.48), picture (.41,.42), so that it stands free between signs 5 and 6, 1.9 × 0.5, faces −z and +z, GREEN with cut-in corners, gold line, brass scroll above and below, `EXIT` 0.26 high in cream between two arrows that point toward +x, rods to the ceiling. None over the doors: the park's own band says it there, and the sunburst stays free.

---

# Lot 3: the desks and their people

All three pieces stand. The whole room has about 292,000 triangles and 156 meshes, so it is over the triangles of its plan (the clerks have 30,000, the desks 28,000, the stories 23,000, `hanging` still has the most, 35,000).

- **One mesh for many colors**: `tint` in the kit lays a color, or a function of the place, over a pale material. `PAPER` with a tint is every letter, gift and roll; `eye` with a tint is every eye, mouth, stamp handle and glaze.
- **Figures** move by `s.bones([…])` and `{bone: n}`: all five clerks are five meshes together. `gift()`, `printed()`, `bare()`, `ridge()` and `bar()` in `works.mjs` make presents, printed paper, plain paper, gold lines and bars on a wall.
- As built: the clerks stand at z 4.48, not 4.43, so that parcels fit before them, and each rises out of a brass rim in the counter. The cup stands at (−0.18, 4.285), because the brief's spot lay beside the desk. The scale stands at (1.8, 6.8), the cabinet at (1.97, 6.12). The board is 0.66 wide. The presents on desk 5 are at x 4.575 and 4.11.

`works.mjs` has helpers of lot 2: `screens` (screens with strokes, one mesh for all), `bulbs` (round lights without a halo), `star`, `stud`, `bolt`, `fin`, `strokes`, `glassAlight` and `smoothly` (one `smooth` for a whole set, which saves meshes). `GILT` in `looks.mjs` is the warm yellow of stars and letters. The sun of the planet machine mirrors in brass that faces the camera, so brass on the desks wants `rough` 0.3 or more.

## desks (30,000 triangles, 15 meshes)
- DESKS x −5.25, −2.85, −0.45, 1.95, 4.35, 6.75, z 4.16 to 7.2, half width 0.36, top y 1.118 exactly. Desk 3: top corners (.99,.62), (.845,.607), (.838,.566). Desk 4: (.629,.584), (.565,.577), (.655,.554).
- Top 9 cm, TOPWOOD boards, worn edge, brass strip below. Eight heavy brass **corner shoes** (top and bottom, 0.14 × 0.24, stepped, two screws each) joined by slim brass corner posts. Plinth 0.1 high set back 2 cm.
- **Front and back panel** (z 4.16 and 7.2): LACQUER, thin gold frame, gold oval of two lines with four pointed sparks, a 6-pointed star above, a drop below, small stars in the corners, in the middle a cream **envelope** 0.2 × 0.13 with a red star seal (picture desk 3 (.91,.70)). Lines are raised brass of 6 mm.
- **Long sides**: five bays between brass posts, z middles 5.68 + 0.51·k, y 0.37 to 0.88. In them two or three **rolls of wrapping paper** each (GIFTS, spiral bands of small stars and dots, brass end caps), drawers with star knobs below. These bays hold the park's goods for sale in the old room, so the bays stay equally full.
- Desk 6 keeps clear of the customer (see above).

## clerks (28,000 triangles, 22 meshes)
Five, half figures from the counter up, at (desk x, 1.13, 4.43), looking toward −z. Big round heads 0.42 wide, middle y 1.72, hats to y 2.1. Heads in the picture: 3 (.90,.46), 4 (.61,.47), 5 (.45,.48), 6 (.39,.49).
- Uniform NAVY with gold piping, wide lapels, gold buttons, shoulder pieces, cap with a dark peak, gold cord and star. Eyes: large, glossy, dark with two lights (`eye`). Cheeks of a warmer tone. Soft continuous shapes (hull with `smooth: 70`), no visible balls stuck together.
- Desk 2 **Tealo**, mint, holds a stamp pad. Desk 3 **Quillow**, lemon with violet rosettes, happy open mouth with two small teeth, turned a little toward −x, holds a violet present 0.25 wide with a gold bow at (.95,.53). Desk 4 **Curlo**, lilac, spiral tubes, bead rope, writes with a pen. Desk 5 **Quillow**, coral with sea-green rosettes (no pink on coral), laughs with closed eyes, one arm up with a red stamp at (.47,.44). Desk 6 the postmaster **Tealo**, mint, at (6.73, 1.155, 5.18), turned toward −x to the customer, a present at (6.555, 1.2, 4.87).
- They move: breathe, blink every few seconds, tilt the head, the stamp on desk 5 goes down and up. Each sits inside x ± 0.62, z 3.75 to 5.0 and above y 1.12. The sign masts at z 4.724 pass behind them.

## stories (22,000 triangles, 20 meshes)
- **Screens** on every desk at (x, 1.53, 5.68), 0.52 × 0.40, tilted, brown and brass housing, SCREEN with a winged star in strokes, on both z sides. On desk 4 it lands at (.645,.51), so there turn it 25 degrees toward the camera.
- Desk 3, front edge from left to right in the picture: **sleepy cup** at (−0.04, 1.12, 4.66), cream with a gold star, 0.15 high, above it a small **steam sprite** of milky glass with closed eyes at y 1.42, picture (.838,.53), which rises and falls 3 cm; red stamp on its pad (−0.24, 4.48); ball of twine (−0.35, 4.57); a few cards; two flat parcels at (−0.72, 4.35).
- Desk 4: brown wrapped parcel with twine (1.69, 1.12, 4.3); small glass cabinet with brass frame (2.2, 5.9), 0.3 high; **letter scale** with bowl and dial at (2.18, 6.6), 0.42 high. It lands at (.65,.54). The picture shows it at (.715,.54), but its desk is longer than the real one; two card boxes.
- Desk 5: two presents at (4.62, 4.35) and (4.12, 4.35), red and gold, 0.24 wide. Desk 6: ink pots and a tied bundle at (6.7, 6.2). Desk 2 and 1: rolls, stamps, one quiet closed ledger; desk 1 has a **bell and a small lamp instead of a clerk**. Not on desk 2 where the park's `Green` plant stands.
- **Board of lost things** on the pier at x 1.1, z 9.55: x 0.72 to 1.4, y 1.3 to 2.5, star on top to 2.75, picture (.74 to .79, .41 to .55). GOLD frame, brown felt, four notes with strokes only, a round pin, one **red knitted mitten** with a pale post star, hung a little askew.
- **Sills** (y 0.9, z 9.72 to 9.86): some pots with invented leaves, two bundles of letters, a small lantern without its own light. Few, with air between them.

## Changed by the art director, round 2

- The wall beside desk 1 (`west.mjs`, part of `walls`) replaces the old flat one: piers with lanterns, two letter racks, a sun and a dial behind the park's mended star. The clock, star, bin and stool there are the park's.
- Guests wear woven cloth with stitched seams. `LENS.dress` in `light.mjs` turns it on; other rooms stay as they were.
- The windows always show evening. Rugs are darker and the brass is older than in round 1, so that the lamps and the sun stay the brightest things.
- Still open: more than 260,000 triangles, no cart of presents (nothing new may stand on the floor), and guests without bags.

## Moved into the park, round 3

- The room is in `finished-rooms.mjs`. Seen by day and at night from its own view, the far end, both sides, Pipe Row, the street, the floor above and close to the shelves: nothing old shows through.
- Two **post clocks** (`clocks.mjs`, part of `walls`) replace the park's plain ones in the same spots. Two large lanterns hang where the park had its bells.
- Sign 1 stands 0.18 m farther into the hall and has fins on one side only, because the wall is right beside it.
- Now 317,000 triangles and 169 meshes, still over the plan. They are spread over many small parts, so there is no single piece to blame.

## Repaired after the check in the park, round 4

- Clerks without gills and ears (see the table above). The scale on desk 4 has a finished back, the mitten a solid eight-pointed star, the sun has rays on every side.
- Signs 4 and 5 share the darker brass, because both hang close to the sun. Brass on desks and signs is rougher, so lamps no longer burn out on corners.
- Left on purpose: windows show evening at every hour, as in the picture. The safety cabinet, the bins and the wall of Pipe Row across the aisle belong to the park and its neighbor.
