# Dame Clarion

A glint beneath each lash · Noise Parade · Orchestra Kits

![Original and revised models in the same pose](proof_sheet.png)

Both eyes have continuous dark pupils, bright catchlights and an upper lash that follows the rounded surface. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 4,772 | 4,688 | 86,040 |
| [Shelf](shelf.glb) | 5,172 | 5,026 | 92,484 |
| [In hand](brunhilde_3d.glb) | 5,172 | 5,026 | 92,484 |

## Handling

The raised brows and projecting bell stay in their original pose. A turn reveals both eyes.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
