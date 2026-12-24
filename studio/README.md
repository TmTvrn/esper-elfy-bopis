# Studio · the gray work area

Make one model look great, next to the one it replaces. There is no park here. A reviewer puts the finished model into the park later.

**Agent: read this page, the [shared brief](../docs/plans/park/final-models/README.md), and the plan and issue of the set you claimed. Nothing else.** Do not read park code, do not start the park, do not test the scene.

## Loop

```bash
npm --prefix park ci
```

```bash
node studio/look.mjs scarfling
```

1. Open `studio/models/scarfling/sheet.webp`. It shows the reference if there is one, then the old model, then yours.
2. Write `studio/models/scarfling/model.mjs`, or save `studio/models/scarfling/model.glb`.
3. Run `look` again. It takes about two seconds, prints sizes and anything to `FIX`, and draws the sheet again. **Look at the sheet every time.** Say what is weak, fix it, repeat. Three rounds at least: outline, then face and hands, then color and back.
4. Publish. This checks the model, commits only its folder and pushes your branch. Several names are fine.

```bash
node studio/publish.mjs scarfling
```

To turn the models by hand, run `node studio/server.mjs` and open http://127.0.0.1:5190/?model=scarfling. The page reloads the model when you save.

## A model folder

| File | What it is |
| --- | --- |
| `info.json` | name, triangle `limit`, and `parts` the game moves. Do not change it. |
| `before.bin` | the old model. Do not change it. |
| `ref.webp` | the reference, where there is one. It wins over the old model. |
| `model.mjs` or `model.glb` | **yours** |
| `sheet.webp` | the picture `look` draws |

## In code

```js
import {loft, limb, eye, hand, shoe} from 'parts'
import {mix, sunlit, shaded} from 'kit'

const SKIN = '#7fd6c4', COAT = '#3b57c9'

export default b => {
  loft(b, [[0.18, 0.2, 0.15], [0.35, 0.26, 0.2], [0.7, 0.2, 0.14], [0.88, 0.1, 0.1]], {c: COAT})
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.2, 0.8, 0], [s * 0.32, 0.62, 0], [s * 0.34, 0.48, -0.06]], [0.055, 0.042, 0.034], {c: [COAT, SKIN]})
    hand(b, s * 0.34, 0.48, -0.06, s, {c: SKIN, curl: 0.4})
    shoe(b, s * 0.11, 0, 0, {turn: -s * 0.2})
  }
}
```

Meters. y is up, the floor is y 0, **the front looks along −z**, +x is on your right when you look at the front. Left parts have negative x. Turns are in radians.

If `info.json` lists `parts`, export them by name. Points are measured in the whole model, not from the pivot. Close every part where it meets another, because it turns there. What does not move goes into a part of its own, such as `body`.

```js
export const parts = {
  body: {pivot: [0, 0, 0], build(b) { /* ... */ }},
  head: {pivot: [0, 0.98, 0], build(b) { /* ... */ }},
  arm_left: {pivot: [-0.2, 0.8, 0], build(b) { /* ... */ }},
  fore_left: {pivot: [-0.32, 0.62, 0], on: 'arm_left', build(b) { /* ... */ }},
}
```

**Ready-made parts**, `from 'parts'` ([model-parts.mjs](../park/src/core/model-parts.mjs) explains each option):

| Call | Makes |
| --- | --- |
| `loft(b, [[y, halfWidth, halfDepth, zShift, xShift], …], {n, c, square})` | body, coat, head, boot or pot from stacked ovals. **Start here.** |
| `limb(b, [[x,y,z], …], [radius, …], {n, c, flat})` | arm, leg, neck, tail, horn, finger |
| `eye(b, x, y, z, r, {iris, white, look, turn, lid, shut})` | the park's eye with rim, pupil and glint |
| `hand(b, x, y, z, side, {s, c, tip, curl, rx, rz})` | mitten hand that hangs from the wrist |
| `shoe(b, x, y, z, {s, c, sole, cuff, turn})` | shoe |
| `cuff(b, x, y, z, r, h, {t, c})` | cuff, collar or hem with thickness |
| `wheel(b, x, y, z, r, w, {tire, hub})`, `caster(b, x, y, z, h)` | wheels |
| `carton(b, x, y, z, w, h, d, {c, tape, label, turn})` | taped carton |
| `leaf(b, root, tip, wide, {c, sag})`, `tuft(b, x, y, z, {count, long, wide, lean, c})` | leaves, moss, grass, wool |

Use them so you do not make the same thing twice, and change size, shape and color to suit. **Never share a head, a body or an outline.** Each model needs its own.

**Basic shapes**, methods of `b` ([model-builder.mjs](../park/src/core/model-builder.mjs)). `(x, y, z)` is the middle, except for `lathe`, `bar` and `tri`:

| Call | Makes |
| --- | --- |
| `b.tri(p, q, r, {c})` | one face. Seen from outside, go round **counterclockwise**. If it is missing in the picture, swap two corners. |
| `b.slab([[x, y], …], depth, x, y, z, {c})` | flat outline with thickness |
| `b.lathe([[radius, height], …], x, y, z, {n, c})` | turned shape, foot first |
| `b.chamfer(w, h, d, x, y, z, {r, c, top})` | box with cut edges |
| `b.box(w, h, d, x, y, z, {c, bevel})`, `b.ball(r, x, y, z, {c, s, detail})` | box, ball |
| `b.cyl(r, h, x, y, z, {r2, n, c})`, `b.ring(R, r, x, y, z, {n, m, arc, c})` | cylinder, ring |
| `b.bar([[x,y,z], …], r, {n, seg, c})` | round bar |
| `b.at(x, y, z, turn, () => { … }, scale)`, `b.around(n, fn)` | moves or repeats what is drawn inside |

Options: `c` one color or `[bottom, top]`, `glow: true` for light, `glass: true` for clear, `rx ry rz` turns, `s` scale.

## In Blender

Save `model.glb`: meters, y up, **front to +Z** (front to −Y in Blender with the usual export), one flat color a face from material or vertex color, no textures. An emissive color glows and an alpha below 1 is clear. If `info.json` lists `parts`, give an object each of those names and put its origin on the pivot. Add the `.blend` file or script to the folder.

## Good enough to publish

- **Outline.** In black you still know who or what it is, from front, side and back.
- **Edges follow the form.** Loops at joints, brows, lips and hems. No even mesh laid over everything.
- **Color stops on edges.** One flat color a face, no speckle. Main parts also differ in the gray row.
- **Three sizes of shape.** One big mass, a few middle ones, small detail only at face, hands and one keepsake.
- **The face reads small.** Two clear eyes or their like, a mouth, a mood.
- **The back is designed**, not left plain.
- **Solid.** Nothing floats, flickers, or shows a hole. Cloth has thickness.
- **Alien.** It must not read as a rabbit, owl, cat, bear, dragon, human or another maker's toy.
- Its size, floor contact and facing stay those of the old model. `look` checks that.

Fewer models that are finished beat many that are not.

## For the reviewer

`studio/tools/capture.mjs` freezes an old model out of the park from the `from` entry in `info.json`. Publishing changes nothing in the park. Take a model over by moving its functions into `park/src/`, where `'kit'` is `core/model-builder.mjs` and `'parts'` is `core/model-parts.mjs`, or by handing its GLB to the figure bake.

Flat work, such as a label, a box or a marquee, is drawn in the [print shop](print-shop/README.md).
