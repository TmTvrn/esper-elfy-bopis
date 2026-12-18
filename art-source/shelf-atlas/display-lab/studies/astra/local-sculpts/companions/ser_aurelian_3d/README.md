# Ser Aurelian, the Half-Gilt Duelist

Lit visor and needle · Rampart

![Original and revised models in the same pose](proof_sheet.png)

A continuous dark visor frames the pink glare. A fine seam runs down the chin, and five pink bands cross the needle. The five bands share the needle’s six side panels on the shelf model.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 4,112 | 4,080 | 74,792 |
| [Shelf](shelf.glb) | 4,384 | 4,382 | 80,036 |
| [In hand](ser_aurelian_3d.glb) | 4,504 | 4,502 | 82,196 |

## Handling

The helmet stays turned in the duel pose. The tip, guard and hilt keep their original positions.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
