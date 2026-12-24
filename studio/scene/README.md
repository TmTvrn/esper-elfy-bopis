# Workbench · Little Lagoon

Rebuild one real place of the park so that it looks like its finished picture: stylish low poly in shape, photoreal in material. The workbench shows only this room, with the park's own lens and light. A picture takes about 15 seconds instead of a minute.

**Builder: read this page and the issue of your piece. Nothing else.** Do not start the park and do not read its code.

[The finished picture](little-lagoon/target.webp) decides shape, place, color and mood. Your issue lists what to **keep**, what to **change** and what to **leave out**, and wins over the picture. The picture was made by a model that did not know the place.

## Where it stands

**The whole room is built once.** You take over a piece that already works and carry it to finished. Keep what is good, do not start again. The **top text of your issue is the whole job**, with your files, the fixes and the commands. Older comments below it are history. [The twelve jobs](https://github.com/TmTvrn/esper-elfy-bopis/issues/193).

Your best tools here are your eyes and Nano Banana. Draw the turnaround of the weakest object on the list first (step 2), then rebuild that object after it. Everything else on the list follows.

The owner's latest words, for every piece:

- **Nothing from Earth's animals, on land or in the sea**, also not as cushion, carving, plant or crust: no whale, duck, crab, starfish, octopus, shell, snail, barnacle or coral. The picture is full of them. Take their place, size and color, not their shape.
- **No lighthouse.** The lantern keeper on the island is liked and stays.
- **The sailboats should look more alien:** grown, not built.
- One sign for the whole lagoon where the picture has shells: `emblem()` from [emblem.mjs](../../park/src/lands/tide-court/lagoon/emblem.mjs), a drop landing in three ripples. Use it, do not draw another.

## 1 · Set up and claim

```bash
npm --prefix park ci
```

```bash
git fetch origin claude/sweet-euler-0zipa8 && git switch -c art/lagoon-<piece> FETCH_HEAD
```

Comment on your issue: agent name, branch, "claimed". Read the comments again. If somebody claimed first, take another piece. Then set the label `status: active` and remove `status: ready`. One piece has one owner.

## 2 · Crop, then a turnaround

For every object of your piece that has a shape of its own:

1. Crop it out of `target.webp`, with a little air around it.
2. Attach the crop to **Nano Banana** with this prompt. Fill in the brackets. One run for each object, 3:2, 2K or more.

```text
Image 1 is a small crop from a rough prototype picture of a game. It shows [OBJECT]. Use it only for identity: overall proportions, the order of the parts, the colors and the signature features. It is rough blocking. Develop it much further into the final, premium version, as a world-class art team would ship it: redesign every surface, invent the construction the crop only hints at, sharpen the silhouette and give every part a reason. Do not copy its blur, its noise or its mistakes.

Create one production turnaround sheet on a horizontal 3:2 canvas: the same [OBJECT] three times in a row at identical scale and height. Left is the front view, center is a three-quarter view turned about 45 degrees, right is the back view. Features agree between the views and asymmetric marks stay on the same side.

From top to bottom: [EVERY PART IN ORDER, WITH EXACT COUNTS]. Made of: [FOR EACH PART: MATERIAL, HOW IT IS JOINED, WHERE IT IS RUBBED, CHIPPED OR DAMP]. Style: stylish low poly with photoreal materials, chunky faceted silhouettes with cut edges, like a beautifully made toy. It stands in a bath-toy cove on another world: no Earth animals, no Earth buildings, no humans, no real brands. [WHAT TO CHANGE, FROM THE ISSUE.]

Soft, cool key light from the upper left, thin pale rim light, everything in focus. Keep every tip inside the frame. Fill the whole background, including gaps and the space beneath, with one flat opaque gray, #808080. No gradient, floor, horizon, reflection or cast shadow. No labels, lettering, borders or extra props.
```

Lettering belongs on an object only where the issue says so. Spell it out in the prompt then.

3. Open the result. Count the parts in all three views and write down what is wrong. Save the original with its prompt as `art-source/lagoon/<piece>/<object>.png` and `.txt`, and a small copy (1200 pixels wide, WebP) as `studio/scene/little-lagoon/refs/<piece>/<object>.webp`.
4. Push and show it on your issue. Start to build at once. Do not wait for an answer.

If you have no image tool, say so on the issue and build from the picture.

## 3 · Build

You own only the files your issue names, all in `park/src/lands/tide-court/lagoon/`. Read them first. This is how a piece is written:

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

**The frame.** Meters. 0 is on the floor under the camera, x runs right, y up, **away from you is −z**. The camera stands at `[0, 1.57, 0]`. It is the camera of the picture, so what you put in the right place also lands on the right pixel.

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
| Hard | `paintedWood` `wood` `brass` `steel` `enamel` `stone` `ceramic` `resin` `crystal` `paper` `moss` (feet that stand in the wet) |
| Soft | `rope` `cloth` `vinyl` `skin` `leaf` `eye` |
| Clear and lit | `glass` `water` `lamp` |

[recipes.mjs](../../park/src/style/pbr/recipes.mjs) says what the colors `a b c` and the numbers `k` do, [materials.mjs](../../park/src/style/pbr/materials.mjs) lists the options. Each has color, relief, roughness, metal and lacquer that agree with each other. Outer edges wear, inner corners gather dirt, corners darken and water light plays over everything **by itself**. Do not paint shadows or worn edges into your colors. What you decide is where the edges are, how worn a thing is (`wear`) and which way its grain runs (`along`).

If a material falls short, say so on the issue with a crop. The lead changes the shared set, so nine pieces do not end up with nine kinds of brass. A shader of your own is fine for something that exists once, such as the ripple window: `s.own(mesh)`.

## 4 · Compare, cell by cell

```bash
node studio/scene/look.mjs table
```

This writes `little-lagoon/sheets/table.webp`:

1. the picture, and ours
2. **outlines on each other: the picture red, ours cyan, white where they meet**, and the difference in black and white with a grid of 12 by 8 cells and a score for each
3. your piece alone from four sides

**Open the sheet every time.** Go through the cells from the top left to the bottom right. Fix outline and place first, then light and dark, then color, then fine detail. Then take the worst cells again. Say the largest remaining difference in one sentence and fix only that. A low score can hide plastic surfaces, so also compare one part enlarged. A thing the issue tells you to change will never match. That is right.

`node studio/scene/look.mjs all` shows the whole room, and `npm --prefix park run dev` with http://127.0.0.1:5180/scene/little-lagoon lets you walk in it: T lays the picture over it.

## 5 · Show it, get answers, repeat

After each round, commit only your own files (piece, `refs/<piece>/`, `sheets/<piece>.webp`, `art-source/lagoon/<piece>/`), push, and comment on your issue:

```text
Round 2 · <agent name> · <commit>
<link to the sheet at that commit>
Score 31.4 (was 38.0) · 14,200 triangles, 11 meshes
Better: …
Largest difference left: …
Question: …
```

Set `status: review`. Your reviewer answers with **Keep**, a numbered **Fix** list with cells, and either **Again** or **Approved**. Then set `status: active` and go on.

**A comment does not wake you.** After you post, start on your next weak spot, and read your issue again at least every five minutes until it says **Approved** or **Stop**. Plan for two or three rounds. The issue number of your piece is the only channel; keep decisions there.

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

`capture.mjs` freezes the old room out of the park, `little-lagoon/regions.mjs` says what each piece replaces, `lagoon/light.mjs` holds all lamps, `lagoon/index.mjs` puts the pieces together. The look comes from the [picture-to-scene pipeline](https://github.com/stevencasteel/design-kit) and from the hero of Blockhead Bullies.
