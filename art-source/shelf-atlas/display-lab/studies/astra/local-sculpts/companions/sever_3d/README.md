# Sever

Scarf, fins and eyes · Wreck Divers

![Original and revised models in the same pose](proof_sheet.png)

Both sides of the scarf tails and chrome fins now show. The pink eyes have their original shape and bright inner marks. The fang, two fingers and six toe claws follow the game’s line art. The pickup file samples the eye shapes more finely. Both files include the fingers, fang, fins and scarf reverses.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,536 | 2,551 | 46,972 |
| [Shelf](shelf.glb) | 3,313 | 3,259 | 60,156 |
| [In hand](sever_3d.glb) | 3,628 | 3,548 | 65,512 |

## Handling

The original toe lines reach below the shelf. Only the strokes below their attachment have been shortened to keep the feet on the floor. Turn the fins with the body.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs sever_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
