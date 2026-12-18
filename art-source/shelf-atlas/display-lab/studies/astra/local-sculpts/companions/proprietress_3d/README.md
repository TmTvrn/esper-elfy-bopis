# The Proprietress

Smile and blush · Bath Brigade

![Original and revised models in the same pose](proof_sheet.png)

Recovered the happy eyelids, blush, beauty mark, lips and front pool ripples. The pickup file resolves the concentric mint ripples and the painted smile more finely than the shelf tier.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 15,982 | 11,359 | 233,364 |
| [Shelf](shelf.glb) | 17,654 | 12,750 | 260,116 |
| [In hand](proprietress_3d.glb) | 19,294 | 13,850 | 283,156 |

## Handling

Keep the pool and figure on a shared pivot. The waves are a single frozen frame on the robe. The cheek marks and eyelids follow the face.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs proprietress_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
