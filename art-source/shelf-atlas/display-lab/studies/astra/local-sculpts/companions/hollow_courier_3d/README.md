# The Hollow Courier

Split porcelain mask · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

Two tilted violet eyes frame the deliberate crack through the left socket. Sixteen brass studs follow the flare of the coat. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,026 | 3,172 | 57,380 |
| [Shelf](shelf.glb) | 4,058 | 4,074 | 74,388 |
| [In hand](hollow_courier_3d.glb) | 4,058 | 4,074 | 74,388 |

## Handling

The crack remains a painted detail. The satchel strap still crosses part of the upper row of studs.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/lantern.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
