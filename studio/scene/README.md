# Workbench for finished rooms

Rebuild one real place of the park so that it looks like its finished picture: stylish low poly in shape, photoreal in material. The workbench shows only this room, with the park's own lens and light. A picture takes about 15 seconds instead of a minute.

**Builder: read this page and the issue of your piece. Nothing else.** Do not start the park and do not read its code.

The finished picture (`<room>/target.webp`: [Little Lagoon](little-lagoon/target.webp), [Grin Theatre](grin-theatre/target.webp)) decides shape, place, color and mood. Your issue lists what to **keep**, what to **change** and what to **leave out**, and wins over the picture. The picture was made by a model that did not know the place.

## The rooms

| Room | Jobs | Code | Commands |
| --- | --- | --- | --- |
| Little Lagoon | [last jobs](https://github.com/TmTvrn/esper-elfy-bopis/issues/193) | `park/src/lands/tide-court/lagoon/` | `look.mjs table` · `at.mjs .5,.3@-4.2` |
| Grin Theatre | finished, [twelve jobs](https://github.com/TmTvrn/esper-elfy-bopis/issues/207) | `park/src/lands/grin/theatre-room/` | `look.mjs grin-theatre/arch` · `at.mjs grin-theatre .5,.3@-10` |
| Midway Band | finished | `park/src/lands/midway/band-room/` | `look.mjs midway-band/horn` |
| Crystal Choir | finished | `park/src/lands/cloud-garden/choir-room/` | `look.mjs crystal-choir/gate` |
| Star Post checkouts | finished | `park/src/lands/star-post/checkouts/` | `look.mjs star-post/drum` · `at.mjs star-post .5,.3@7.5` |
| Pellune's Den | finished | `park/src/lands/cloud-garden/den-room/` | `look.mjs pellune-den/throne` |
| Fossil Dig | finished | `park/src/lands/diggings/fossil-dig/` | `look.mjs fossil-dig/skull` |
| Front entrance | finished | `park/src/outdoors/arrival-room/` | `look.mjs arrival/coaches` |
| Canopy Dining | finished | `park/src/lands/canopy-market/dining-room/` | `look.mjs canopy-dining/blossom` |
| Figure Vault | finished | `park/src/lands/collectors-quarter/vault-room/` | `look.mjs figure-vault/case` |
| Goo Falls | finished | `park/src/lands/pipe-row/falls-room/` | `look.mjs goo-falls/monster` · `peek.mjs goo-falls <folder> 0,0,1,1` |

A view in the park is `[x, up, north]`, and north is **minus** z. So `origin` in `room.json` and `ORIGIN` in the room have z = −north, for the camera and for what it looks at. Attic lamps, Sky Canteen, Opal Atelier, Quiet garden and Tumble Yard have it the other way round and are not in the park until they are captured and fitted again.

Parts that come back in every room (gears, stars, gems, cloth, fringe) are in `park/src/style/pbr/parts.mjs`, cut capitals for signs in `park/src/style/pbr/lettering.mjs`.

The **top text of your issue is the whole job**: your files, the places, the list and the commands. Older comments below it are history. The examples on this page come from the lagoon.

The owner's words, for every room:

- **Nothing from Earth's animals, on land or in the sea**, also not as cushion, carving, plant or crust. The pictures are full of them. Take their place, size and color, not their shape.
- **Alien, charming, lived in, premium.** Things look grown or made by hand, never like an ordinary Earth toy or building.
- In the lagoon, one sign replaces all shells: `emblem()` from [emblem.mjs](../../park/src/lands/tide-court/lagoon/emblem.mjs), a drop landing in three ripples.

To see a room from places of your own, add cameras behind the piece: `look.mjs midway-band/all "0,1.7,3>0,2,-4>60"` (where it stands > what it looks at > angle, in the room's frame). The pictures land in `sheets/views.webp`.

## 1 · Set up and claim

```bash
npm --prefix park ci
```

```bash
git fetch origin claude/sweet-euler-0zipa8 && git switch -c art/<room>-<piece> FETCH_HEAD
```

Comment on your issue: agent name, branch, "claimed". Read the comments again. If somebody claimed first, take another piece. Then set the label `status: active` and remove `status: ready`. One piece has one owner.

## 2 · Crop, then a turnaround

For every object of your piece that has a shape of its own:

1. Crop it out of `target.webp`, with a little air around it.
2. Attach the crop to **Nano Banana** with this prompt. Fill in the brackets. One run for each object, 3:2, 2K or more.

```text
Image 1 is a small crop from a rough prototype picture of a game. It shows [OBJECT]. Use it only for identity: overall proportions, the order of the parts, the colors and the signature features. It is rough blocking. Develop it much further into the final, premium version, as a world-class art team would ship it: redesign every surface, invent the construction the crop only hints at, sharpen the silhouette and give every part a reason. Do not copy its blur, its noise or its mistakes.

Create one production turnaround sheet on a horizontal 3:2 canvas: the same [OBJECT] three times in a row at identical scale and height. Left is the front view, center is a three-quarter view turned about 45 degrees, right is the back view. Features agree between the views and asymmetric marks stay on the same side.

From top to bottom: [EVERY PART IN ORDER, WITH EXACT COUNTS]. Made of: [FOR EACH PART: MATERIAL, HOW IT IS JOINED, WHERE IT IS RUBBED, CHIPPED OR DAMP]. Style: stylish low poly with photoreal materials, chunky faceted silhouettes with cut edges, like a beautifully made toy. It stands in [THE PLACE, for example a bath-toy cove] on another world: no Earth animals, no Earth buildings, no humans, no real brands. [WHAT TO CHANGE, FROM THE ISSUE.]

Soft, cool key light from the upper left, thin pale rim light, everything in focus. Keep every tip inside the frame. Fill the whole background, including gaps and the space beneath, with one flat opaque gray, #808080. No gradient, floor, horizon, reflection or cast shadow. No labels, lettering, borders or extra props.
```

Lettering belongs on an object only where the issue says so. Spell it out in the prompt then.

3. Open the result. Count the parts in all three views and write down what is wrong. Save the original with its prompt as `art-source/<room>/<piece>/<object>.png` and `.txt`, and a small copy (1200 pixels wide, WebP) as `studio/scene/<room>/refs/<piece>/<object>.webp`.
4. Push and show it on your issue. Start to build at once. Do not wait for an answer.

If you have no image tool, say so on the issue and build from the picture.

## 3 · Build

You own only the files your issue names. Read them first. This is how a piece is written:

```js
import {Set3, block, turned, rope} from '../../../style/pbr/kit.mjs'
export const ready = true // now the old thing disappears and yours stands there
export function build() {
  const s = new Set3('table')
  s.add('paintedWood', block(3, 0.6, 1.6, 0.02), {at: [0.2, 0.35, -4.3], a: '#2b7f7c', along: 'x', k: [0.14]})
  s.add('brass', turned([[0.05, 0], [0.05, 0.02], [0, 0.03]], 12), {at: [-1.1, 0.5, -3.48], turn: [Math.PI / 2, 0, 0]})
  return {group: s.finish(), tick: t => {}} // tick is for what moves; at 0 it stands as in the picture
}
```

**The frame.** Meters. 0 is on the floor under the camera, x runs right, y up, **away from you is −z**. The camera stands at `[0, 1.57, 0]` in the lagoon and `[0, 1.48, 0]` in the theatre. It is the camera of the picture, so what you put in the right place also lands on the right pixel.

**Where is that?** Spots of the picture count from the left and from the top, 0 to 1. The first form gives the point behind a spot at a depth z you choose, the second gives the spot where a point of the room lands:

```bash
node studio/scene/at.mjs .5,.3@-4.2 0.2,0.85,-3.2
```

A spot without `@` prints what stands there **today**. The old room is not where the picture has it, so do not copy those numbers. Measured places are on your issue.

**Work from large to small.** First rough boxes for the whole piece until their outlines lie on the picture. If the boxes miss, nothing after them will fit. Then the real shapes with cut edges. Then materials. Then the small things that tell a story.

**Shapes** come from [kit.mjs](../../park/src/style/pbr/kit.mjs): `block`, `hull` (gems, stones), `turned`, `slab` (flat outline with thickness), `tube`, `rope`, `ring`, `ball`, `leaf`, `warp`, `join`. three.js is there as `T`. Parts that move: `s.part('sail', [x, y, z])`, then `{into: 'sail'}`.

**Materials are all made by code.** No picture files, no textures from Nano Banana. Use `s.add('<material>', …)` with colors of your own:

```bash
node studio/scene/look.mjs materials
```

| | |
| --- | --- |
| Hard | `paintedWood` `wood` `brass` `steel` `enamel` `stone` `ceramic` `resin` `crystal` `ivory` `paper` `moss` (feet that stand in the wet) |
| Soft | `rope` `rug` `cloth` `velvet` `vinyl` `skin` `leaf` `eye` |
| Clear and lit | `glass` `water` `lamp` |

[recipes.mjs](../../park/src/style/pbr/recipes.mjs) says what the colors `a b c` and the numbers `k` do, [materials.mjs](../../park/src/style/pbr/materials.mjs) lists the options. Each has color, relief, roughness, metal and lacquer that agree with each other. Outer edges wear, inner corners gather dirt, corners darken and water light plays over everything **by itself**. Do not paint shadows or worn edges into your colors. What you decide is where the edges are, how worn a thing is (`wear`) and which way its grain runs (`along`).

If a material falls short, say so on the issue with a crop. The lead changes the shared set, so nine pieces do not end up with nine kinds of brass. A shader of your own is fine for something that exists once, such as the ripple window: `s.own(mesh)`.

## 4 · Compare, cell by cell

```bash
node studio/scene/look.mjs table
```

This writes `<room>/sheets/<piece>.webp`:

1. the picture, and ours
2. **outlines on each other: the picture red, ours cyan, white where they meet**, and the difference in black and white with a grid of 12 by 8 cells and a score for each
3. your piece alone from four sides

**Open the sheet every time.** Go through the cells from the top left to the bottom right. Fix outline and place first, then light and dark, then color, then fine detail. Then take the worst cells again. Say the largest remaining difference in one sentence and fix only that. A low score can hide plastic surfaces, so also compare one part enlarged. A thing the issue tells you to change will never match. That is right.

`node studio/scene/look.mjs all` shows the whole room, and `npm --prefix park run dev` with http://127.0.0.1:5180/scene/little-lagoon or `/scene/grin-theatre` lets you walk in it: T lays the picture over it.

## 5 · Show it, get answers, repeat

After each round, commit only your own files (piece, `refs/<piece>/`, `sheets/<piece>.webp`, `art-source/<room>/<piece>/`), push, and comment on your issue:

```text
Round 2 · <agent name> · <commit>
<link to the sheet at that commit>
Score 31.4 (was 38.0) · 14,200 triangles, 11 meshes
Better: …
Largest difference left: …
Question: …
```

Set `status: review`. The lead answers with **Approved** or a short numbered **Fix** list. Then set `status: active` and go on.

**A comment does not wake you.** After you post, read your issue again every few minutes until it says **Approved**. The issue of your piece is the only channel; keep decisions there.

The lead reviews this round and merges approved pieces into `claude/sweet-euler-0zipa8`. When you are told that the base moved, run `git fetch origin claude/sweet-euler-0zipa8 && git merge --no-edit FETCH_HEAD`. Then you see your neighbors' finished pieces around yours. Never force-push, and never change `style/pbr/`, `light.mjs`, `index.mjs`, `regions.mjs` or another piece.

## Good enough

- **It lands on the picture.** Main outlines are white in the sheet, except what the issue changes.
- **You would want to own it.** A clear silhouette, three sizes of shape, one idea nobody expected.
- **Every edge that shows has a cut that catches light.** Nothing is razor sharp, no large facet is empty.
- **Used, not ruined.** About a tenth is worn, where hands, feet and water really go.
- **Solid from every side a guest can reach.** Nothing floats, flickers or passes through something else.
- **The way stays free.** Stay inside the footprint in your issue. Nothing new on the floor outside it that a cart could hit.
- **Alien.** No Earth animals, sea creatures, shells, corals, buildings, signs or people. Bath toys are little creatures of this world.
- **Inside the budget** of triangles and meshes in your issue. Every different material or color set is one mesh, so reuse them.

## For the lead

A room is a folder here with `room.json` (view, origin, box, camera, module), `target.webp` and `regions.mjs` (what each piece replaces), and a folder in the park with `index.mjs`, `light.mjs` and one file for each piece. `capture.mjs <room>` freezes the old room out of the park. [finished-room.mjs](../../park/src/style/pbr/finished-room.mjs) puts the pieces together. When all pieces are approved, the room goes into the park with one entry in [finished-rooms.mjs](../../park/src/assembly/finished-rooms.mjs). For that its `index.mjs` also exports `CLEAR` (the spots where the old things go), `STAYS` (names of the things that stay there) and `INSIDE` (where the lens looks the way `LENS` says). `KEY` is how light the park keeps the room. Look at it from behind and from the neighbors too. The look comes from the [picture-to-scene pipeline](https://github.com/stevencasteel/design-kit) and from the hero of Blockhead Bullies.
