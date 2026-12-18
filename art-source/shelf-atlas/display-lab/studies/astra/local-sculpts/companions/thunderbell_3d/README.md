# The Thunderbell

Tilted lids and a crooked smile · Noise Parade · Orchestra Kits

![Original and revised models in the same pose](proof_sheet.png)

Two blue irises, bright glints and slanting lids restore the downcast gaze. The smile sweeps up at one end. The shelf eyes use fourteen sectors each, and the smile follows fourteen short segments.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,018 | 7,926 | 138,376 |
| [Shelf](shelf.glb) | 7,402 | 8,128 | 143,096 |
| [In hand](thunderbell_3d.glb) | 7,612 | 8,294 | 146,348 |

## Handling

The eyes keep their original centers and radii. The smile follows the bell above the gold trim.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
