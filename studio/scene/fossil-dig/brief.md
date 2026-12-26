# Fossil Dig: the plan

A field lab under a circus-red tent, where the crew digs a giant out of an alien world and sells the kits for it. Warm sun through worn canvas, cool light from the works behind. Code: `park/src/lands/diggings/fossil-dig/`, one file for each piece. Draw with `node studio/scene/look.mjs fossil-dig/<piece>`.

**Done: all twelve pieces, and the room stands in the park** (`ROOMS` in `park/src/assembly/finished-rooms.mjs`). It was looked at there from the front, the sides and by night, with real products.

**Sculpting.** Bones, creatures and casts are bodies melted together with `park/src/style/pbr/sculpt.mjs` (`fuse`, `carve`, `hewn`, `bough` …) in the material `bone` (looks `OLD_BONE`, `RIB_BONE`, `TUSK`). `index.mjs` joins equal materials of all pieces into one mesh, so reuse the looks: a new look costs a mesh, an old one does not. `counter.mjs` exports nothing, but `skeleton.mjs` has `vertebra(n, cell)` and `skull.mjs` has `tooth(w, h, d)`.

**Look, after the first art direction.** Light comes from the upper left (`front`), shade stays cool, the air is clear: haze turns every yellow into pink. `ROCK` uses `k: [0, 3]` of the recipe `stone`: about 3 broken faces per meter with worn edges. The canopy has a torn hole (`torn()` in `canopy.mjs`) and its cloth glows round it (`k` of `cloth` above 1). A wall of boards with shelves stands over the way out and hides the neighbors' signs. The slide's sheets use the recipe `brass` in steel colors, because the hair lines of `steel` flicker on it. Ribs are beams with one twig: two tines look like legs.

**Frame.** Meters, 0 on the floor under the camera, x right, y up, -z ahead. World = room + [-9.6, 0.08, -60]. Camera [0, 1.6, 0.15] looks at [-1.27, 2.83, -5.6], 68 degrees. It is the park's own view, 15 cm further back.

**Room.** x -8.4 to 5.6, z -10 to 3, stone slab above at y 5.56 (a flat old lid hung at 5.32 under it; the canopy takes it away). West of x -8.4 runs a street with its own pavement (keep it), up to our west wall. North of z -10 lies Relay Works: open, only our gantry stands between. Behind the camera a great arch is a guest's friend: not ours (the workbench hides it). Helpers are in `looks.mjs`: `joint`, `onJoint`, `onSkull`, `onTray`, in `rocks.mjs`: `rock`, `boulder`, `bed` (a bed of rock), `shard` and `cluster` (crystals), `seal` (a seal bone), `touch` (where a wall is), and in `lamps.mjs`: `bell` (bell lamp). `node studio/scene/from.mjs fossil-dig <folder> "x,y,z>x,y,z>angle" …` shows the room at full size from any place.

## Words
**None.** No letters, no numbers, no logo. Tags and labels carry pictures: the giant's sign (three lobes round a ring), a crystal, a drop, a ring with three dots. The signature on the cast is one looping scribble that reads as no word. The products on the shelves keep their own print.

## What replaces what
| In the picture | Here |
| --- | --- |
| neck and skull of a dinosaur | **the Threefold Giant**: three-lobed vertebrae with a round window full of teal crystal marrow, ribs that fork like branches, a skull with **three ringed eye sockets** and a brow comb |
| large ammonite, left | **the Giant's ear bone**: three broad nested rings, not a spiral, slightly off center like growth rings, each cut by 9 notches, a crystal marrow ball in the middle |
| small ammonites and scallops in the rocks | **seal bones**: palm-large three-lobed discs with a ring in the middle; and a small **rib branch** on the outcrop (the split pod read as a clam) |
| fish bone or leaf at the left | **the rib branch**: one curved bone that forks again and again, crystal tips |
| ammonite in the sand | a **seal bone** the size of a plate, half freed |
| jaw skull in the tray with the green eye | skull of the Giant's child, seen from the front: three ringed sockets of one size in a row, a comb of forked crests, a jaw of three lobes with a window in each. One socket holds a green gem, one houses the sleeper. A long skull in profile always reads as a dinosaur |
| striped cat asleep in it | **the Snoozle**: a plum and orange striped bean without ears, tail or paws, two tiny feelers, one breath bubble |
| paw prints, three-toed prints | tracks of six kinds: round pad with three drops running around it like a wheel, two crescents, row of five dots, triangle with a slit, wheel-like comb, small ovals in pairs |
| bird track on the plaster cast | one palm-large print: a ring with three drops |
| dog bone, claws, shells on the boxes | giant's sign, crystal, seal bone, forked rib, drop |
| scallop knob on the shelf | brass giant's sign |
| tube slide | **the Forgotten** (below): it was always a slide-like wave, and stays a named friend |

## For every piece
Budget is triangles / meshes. The room may have 260,000 / 170 together. It stands at **270,000 / 171**, so it is about 10,000 triangles over. `chip` and `plaque` in `rocks.mjs` are cheap bars and floor slabs. `trim()` in `index.mjs` drops the sides that nobody can see (against a wall, on the floor, above the tent): add a line to `hidden` there when a piece moves. Each piece before that: shell 43,200, counter 39,400, canopy 33,000, westwall 32,900, skeleton 32,000, table 28,300, usher 22,600, tray 22,500, tools 19,200, skull 16,000, forgotten 11,400, eastrock 9,300. Cheapest places to save: the small brass of table, counter and shell. A bar many meters long and only millimeters thin can turn the whole room black (bad numbers in the reflections): cut it into short pieces. All stone things use `stone` with looks, `smooth` only on round ones. Lamps only at the places in `light.mjs`: all 16 are in use, one of them is the caged bulb inside the Forgotten.

### Lot 1: the building
**shell** · floor, gantry, posts · 22,000 / 14
- Floor: 8 by 8 slabs, 1.75 by 1.63 m, from [-8.4, 3] to [5.6, -10], top at y 0.012 at most. Burnished clay-metal `FLOOR`, a third in `FLOOR_B`; sunk brass seams, a flush rivet in each corner, scuffs. The polished path runs from [-3, 2] past both ends of the table to the slide at [2.8, -4.7]. All flush: carts drive here. The picture's floor is a clear step lighter and glossier than the rough one: long warm mirror streaks of the lamps lie on it.
- Track: `RAILS` in the file gives the middle of both tracks, gauge 0.38, top at y 0.02, iron strips with brass inner edge, flush wooden sleepers, a flush turntable r 0.56 at [-4.57, 2.2] and [1.77, 2.2].
- Muddy tracks, flat (3 mm), of six kinds, leading to the slide: [1.6, -4.3], [1.4, -5.2], [1.9, -4.6], [1.6, -6.4], [1.0, -7.4], and left [-5, -4.6], [-6, -5.4], [-6.3, -4.2].
- Gantry: beam y 4.78 to 5.16, z -9.95, x -8.3 to 5.5: H-beam with flanges, rivets each 0.9 m, three hazard stripes at x -6.6 to -5.9 and 2.75 to 3.45. Teal truss below, y 4.4 to 4.75, real zigzag. Posts at x -7.22, -5.35, 2.55, 3.84, 4.9, z -9.9, with feet and a brass cuff at y 2.3.
- Two hooded lamps hang from it at [-7.12, 3.38, -9.96] and [2.32, 3.38, -9.96]. Helmets on hooks: two `HAZARD` at [2.62, 3.82] and [3.18, 3.79], one bone-white at [4.09, 3.72], all z -9.8. They are made for three-lobed heads.
- Spot rail, thin and golden: y 5.0, z -5.25, x -5.6 to 2.4, four small cans at x -4.8, -3.1, -0.9, 0.8.

**canopy** · tent · 30,000 / 12
- Heavy canvas in swags between ropes, x -9.5 to 5.6, z -10 to 1.6. Hung at y 5.42, lowest point 4.86. Under it nothing: the bones reach y 4.97. `CANVAS`, `CANVAS_DEEP` at the back and right, `CANVAS_SUN` where it is worn thin: upper left, the picture's bright spot is [-3.2, 5.2, -2.9].
- Real folds (three sizes), a stitched seam along every swag edge (stitches as small golden thread bars), hem with eyelets, one purple `PATCH` 0.75 by 0.55 with crooked golden stitches at [-3.0, 5.0, -3.3].
- Ropes with knots and brass rings: knots at [-5.4, 4.9, -3.72] and [-3.55, 4.94, -3.62], rings on the west beam at [-9.43, 4.5, -4.6] and [-9.43, 4.5, -5.8], and a long sagging one from [-4.3, 4.8, -4.3] to [-1.8, 5.35, -4.4].
- Sun in the gap over the gantry: slits of `SUN` y 5.2 to 5.4, z -9.96, seen only between swags at x -6, -2, 1.8, with thin roof ribs before them. Every other hole is closed.
- West valance behind the beam: x -9.75, y 4.4 to 5.55, z -0.4 to -10, with a scalloped edge.

**westwall** · strata, ear bone, rib branch, bell lamps · 40,000 / 20
- Long wavy ledges, z -0.95 to -9.55. **Never bricks**: 7 to 9 beds that run the whole wall, 0.3 to 0.7 m high, broken into long pieces at slanted cracks, upper beds overhang. Bottom to top: violet, teal, plum, orange, red, orange, plum, violet (`ROCK`). Tool marks and one bed with glittering crystal seam.
- Depth: curb front at x -9.52. Rock may come to x -9.35 below y 2.2 and to -9.2 above. A street runs along it.
- Curb: beam y 0 to 0.5, `BLUE`, wooden cap y 0.55, hazard stripes each 1.85 m, rivets. Top beam y 4.07 to 4.43, x -9.6, with a brass pipe along it.
- Ear bone: middle [-9.42, 2.42, -4.95], outer radius 1.15. In the picture its right rim lies at [-9.4, 2.49, -5.75], its top at [-9.4, 3.53, -4.88], foot at [-9.4, 1.28, -4.9].
- Rib branch: from [-9.4, 1.4, -5.85] over [-9.4, 2.62, -8.2] to [-9.3, 2.4, -9.4], prongs upward 0.3 to 0.6, thinner to the tip.
- Seal bones at [-9.4, 3.56, -6.13] and [-9.4, 2.66, -6.21], r 0.13.
- Crystals on a boulder on the curb: middle [-9.3, 0.6, -5.7], five to seven, largest 0.85 high, `AMETHYST` with two `ICE_GEM`. Smaller ones at z -1.95 and -8.1.
- Four bell lamps under the beam at [-8.95, 3.82, z], z -2.6, -4.85, -6.6, -8.4: brass elbow, smoke-gray hood `IRON` r 0.3 with brass rim, wire cage, bulb. Hook between them. Lowest point y 3.6.

**eastrock** · outcrop and fallen rock · 32,000 / 14
- z -3.3 to -9.0, foot x 3.85 to 5.5, y 0 to 4.1. Picture points of its skyline: [4.3, 4.3, -7.9], [4.3, 3.8, -5.0]; plum bed through [4.0, 2.8, -5.2], ledge at [4.0, 2.3, -5.3], teal bed at [3.6, 1.6, -5.5], foot stones red and plum at [3.9, 0.9, -6.6].
- Big chunks, 0.8 to 2 m, slanting up toward the guest. Bottom to top: red, teal with a pale cap, orange, plum, violet, plum, orange. Above y 1.8 it may lean to x 3.5 so that it grows into the top of the Forgotten. **x 3.15 to 3.75, z -8.95 to -8.39 stays free** (waste bin), and x under 3.75 at the floor.
- No curb: the rock stands on the floor, as in the picture. Top beam x 4.42, y 4.22, z -3.3 to -9.85, hazard stripes at its far end, a knee block at [4.42, 4.2, -9.8].
- `ICE_GEM` and `AMETHYST` cluster in a crack at [4.2, 2.9, -5.2], 0.35 high. Seal bones at [4.1, 3.4, -5.5] (r 0.17); a rib branch from [1.84, -5.3] to [2.08, -4.22] (y, z).
- Its south end at z -3.3 is seen by everybody who comes out of Understone: finish it. Its beds run on over the bare side of Understone's wall as far as the foot of the arch at z -2.66.

### Lot 2: the Giant and the dig
**skeleton** · spine, forked ribs, rib baskets · 48,000 / 14
- 15 vertebrae along `joint(t)`, t from -0.4 (tail, left) to 12 (under the skull), closer together at the tail as in the picture. Three-lobed: a heavy belly and two unequal lobes on the crest, a wide window with a bed of marrow crystals, prongs that reach over the next one. No two are equal. Darker cartilage and a strap between them.
- One forked rib to each vertebra (not pairs: near ones would point into the picture as stubs), red-brown, both tines knuckled. Lowest point y 3.05: heads stay clear.
- Museum hardware: leather or steel bands with brass buckles between joints 2|3, 4|5, 6|7, 8|9, 10|11, clevis and cable up to the tent at joints 1, 4, 7, 10. Bone tags with picture signs on cords at [-3.53, 3.69, -4.6], [-1.17, 3.61, -3.9], [-0.34, 4.22, -4.4]; they swing 2 degrees.
- Caged bulb at [0.5, 3.6, -3.6], hung from joint 10.
- Three rib baskets at the top, x -6.27, -3.32, -0.39, z -1.1 to -2.1, y 3.84 to 4.82: thick pale half rings on two ropes with brass clamps. The first two are the picture's upper left corner.

**skull** · the head of the Giant · 26,000 / 12
- Work in the skull's own frame: `skullFrame()` (x to the right, y up, z out of the face). It looks down at the arriving guest. The picture shows its jaws at the upper right corner, guests see it whole: build both.
- Broad brow block 1.4 wide, three sockets with **double growth rings** at x -0.477, 0, 0.477 (the middle one higher), a green gem deep in each, comb of five forked crests, two breathing slits, a wide friendly jaw line from x -0.69 to 0.69 with 14 blunt square teeth above and below, y -0.22 to -0.42 in the middle, corners higher.
- Lower jaw with two curved prongs ending at [0.08, -0.69, 0.18]. Two sieve fins, 8 round holes each, from x 0.65 to 1.51. Brass hinge discs r 0.09 at [0.73, -0.07] and [0.61, -0.35].
- It nods by 1.5 degrees, and the gems glimmer one after the other. Lowest point y 3.4.

**tray** · sand, half-freed bones, the Snoozle · 38,000 / 18
- `onTray(u, v, w)`, tilt 0.6. Sand 2.6 by 1.12, frame 9 cm wide of `TIMBER` with brass corners. Front lip y 1.47 at z -3.06, back lip y 2.10 at z -3.99. Its lip may not come lower than y 1.44 or further forward than z -2.95: products stand below.
- Sand as a real relief: heaps, chisel grooves, brushed pits round the bones, pebbles.
- From left to right: forked rib cage, six pairs, u 0.35 to 1.05, v 0.3 to 0.95; seal bone u 1.25, v 0.5, r 0.2; child skull u 1.52 to 2.62, v 0.2 to 1.03, 0.16 high, green gem in the first socket, the Snoozle in the third (breathes, 1 percent, bubble grows and pops every 9 s).
- String grid on eight pegs, sagging a little; five pennants red and yellow: back rim u 0.1, 0.75, 1.72 (0.35 high) and two small ones in the sand. Big brush across the front lip from [-1.55, 1.56, -2.95] to [-0.75, 1.52, -2.95]: bristles, ferrule, red lacquer handle. Chisel at u 2.0, v 0.2. A wine-red cloth with golden stitches hangs over the lip at u 0.55, 0.3 wide, down to y 1.3 only.
- Back and both cheeks closed with boards. People walk behind it.

**counter** · back counter · 34,000 / 20
- x -5.5 to 5.0, z -9.65 to -9.04, height 2.10. Boards with products: tops at y 0.10, 0.55, 1.00, 1.45, front edge z -9.04, depth 0.55, back panel z -9.62. **Exactly these**, products stand on them (`goods` in the workbench).
- `FIXTURE` carcass, posts with brass shoes at x -5.5, -2.9, -0.7, 0.74, 2.24, 3.73, 5.0, plum plinth and cornice with a brass line, small arched braces. Two openings right of the middle (x 1.48 and 2.98, y 1.12, r 0.6) are framed by brass ring gates with bolts, in front of the boards at z -9.06, open in the middle, an opened geode behind them on all three boards, with sample drawers beside it. They hide 38 plain cartons that `shelf-fill.mjs` keeps at z -9.29 where no front product stands. The board at 1.45 starts at x -3.36: tall packs stand left of it.
- Behind it stands the **finds rack**: two dark boards at y 2.98 and 3.5, x -4.45 to 2.3, z -9.56, with specimen jars, sign boxes, the bone finder with three small screens, the three rose domes, two slates and two small lamps. It is what the picture shows over the tray, and hides the bare wall there.
- On top, y 2.1 to 3.1, from the left: the dial board [-5.2, 3.3] (large round window with three drops, small gauge beside it, on a brass pipe), geode eggs, the toy digging rover at [-1.2, 2.5] (keep it: orange and blue, cyan eyes), rib arches of a small giant x 0.5 to 2, round lantern [2.62, 2.32, -9.25], crystals at [2.9, 2.5], and the large plaster cast, 0.5 wide, on two brass stands at [4.2, 2.35].
- Nothing at x 3.15 to 3.75 in front (bin).

### Lot 3: things to touch
**forgotten** · the Forgotten, a slide in a curling wave of stone · 30,000 / 14
- It is a named friend (`art-source/landmarks/the-forgotten.jpg` shows who): a wave of buckled layers in plum, coral, gold, pink and cream with **square sockets of forgotten parcels**, one golden cube, and a crown of five crystals. The picture's rock tube with the steel chute is the same wave. Join them: outside faceted plum rock with a teal vein, the cut faces (x 2.14 and 3.46) show the layers and square sockets, one golden cube low in the left face, crystals on the back top at [2.8, 2.6, -7.0].
- Footprint x 2.14 to 3.46, z -7.53 to -4.87, height 2.8. Not a centimeter more. The outline of the curl is in the file.
- Inside polished `SLIDE` steel in rolled sheets with seams, long scratches, sides turned up 0.12 as lips; brass rim along the mouth, riveted plate ring at the top of the mouth, mouth points [2.04, 1.73, -6.2], [2.7, 2.3, -6.2], chute ends at [2.2, 0.05, -4.9] and [3.46, 0.05, -4.9].
- **Keep `greeter()`**: the park finds the friend by it.

**table** · the shelf unit under the tray · 30,000 / 16
- x -3.54 to 0.74, z -3.96 to -3.04, open on both sides, 1.48 high. Board tops y 0.10, 0.45, 0.80 (x -3.4 to 0.6), 1.15 (x -2.3 to 0.6), 0.94 (x -3.4 to -2.3); front edges z -3.04 and -3.96. **Exactly these.**
- Slanted end cheeks of `FIXTURE` that widen to the foot (0.13 more, not further than x -3.6 and 0.8), brass corner caps, shoes, edge bands worn bright; pale `BOARD` shelves with nosing and small brass label frames; apron y 0.8 to 0.95 with a brass line, nine rivets and the giant's sign in the middle at [-1.4, 0.875, -2.98]. The brass must not mirror one hard spot: rough 0.4.
- Two teal expedition crates stand as **open cradles** round the red products: x -3.34 to -2.83 and -2.82 to -2.31, y 0.94 to 1.67: lid with straps and buckles on top (y 1.5 up), corner posts, no front.
- On the apron ledge five flat specimen cases and a cast: middle x -1.59, -1.19, -0.79, -0.39, 0.01 and 0.425, 0.33 wide, y 0.955 to 1.155, z -2.92 to -3.04. The cases go no higher, the products behind stay visible. The cast is 0.4 high, because no product stands behind it. Colors red, teal, violet, ochre, wine; brass corners, clasp, handle, one sign each.
- Leather loop with chisel, brush and pouch on the right cheek at [0.8, 0.9, -3.1], at most 0.07 thick.

**tools** · jars, magnifier, brush pot · 16,000 / 14
- Magnifier: ring r 0.225 round [0.5, 1.86, -3.02], leaning on the tray corner, handle from [0.63, 1.64, -2.96] to [0.82, 1.36, -2.88]: brass bezel in three steps, thick clear lens, collar, dark red fluted wood, brass end. Behind the lens stands a tiny enlarged piece of sand and rib, so that it seems to enlarge.
- Four specimen tubes on a brass rack: x -3.18, -2.965, -2.75, -2.535, z -3.33, y 1.66 to 2.1: glass with glowing swirl pink, cyan, amber, violet (clear strong colors: the rough ones are too pale), brass cap and foot. The rack stands on the crates' lids.
- Brush pot, brass, r 0.09 at [-3.3, 1.67, -3.15] with three brushes and a loupe. A brass knob at [-3.45, 1.5, -3.1].

**usher** · the Grin usher · 22,000 / 14
- Place [-8.7, 0.02, -7.0], 1.5 m tall, faces +x (into the room), turned a little to the guest. Same person as `buildUsher` in `park/src/people/host-bodies.mjs`: violet skin, purple cap with brass badge, tail coat, dark trousers, **caged brass lantern in one hand**, inviting other hand as in the picture. One tooth, bright eyes, long feeler-like ears instead of elf or cat ears. Colors in `USHER`.
- The card "Say hello" stays by itself. In `tick` it breathes, looks about, blinks, the lantern swings. It stays on its spot, feet on the ground.

## Must stay free
Between table and slide x 0.8 to 2.1. West aisle x -8.4 to -3.7. Behind the table z -4.0 to -9.0. The mouth of Understone x 3.2 up, z -3.2 to 3. Staff stand at [0.1, -7.8] to pick from the counter. Below y 2.2 nothing hangs.

## Moves
Tags, skull, Snoozle, lantern, dust in the beams (already in `light.mjs`), a very slow billow of one swag. At tick 0 all stand as in the picture.
