# The Tide Countess

Almond eyes and coral smile · Palace Charms · Heart mirror

![Original and revised models in the same pose](proof_sheet.png)

The original face paint separates the two eyes, arches the brows and gives each eye a white glint. The lashes and coral lips follow the first idle pose. The pickup mesh gives the two eyes finer edges. Both versions preserve the original pose.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 8,430 | 8,060 | 148,460 |
| [Shelf](shelf.glb) | 8,683 | 8,349 | 153,476 |
| [In hand](tide_contessa_3d.glb) | 8,740 | 8,392 | 154,332 |

## Handling

The eye glints, brows and lips stay on the turned head. Keep her original placement beside the vanity mirror.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs tide_contessa_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
