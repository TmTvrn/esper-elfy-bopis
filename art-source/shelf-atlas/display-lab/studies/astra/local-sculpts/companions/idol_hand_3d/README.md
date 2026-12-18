# Grand Idol Thrum · Hand

Cuff ripples · Grand Idol Thrum

![Original and revised models in the same pose](proof_sheet.png)

A round socket replaces the square shadow around the gem. Both faces of the cuff carry three concentric ripple marks. The shelf file uses twelve sides for the socket and six for the small inner rings.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 956 | 1,270 | 22,124 |
| [Shelf](shelf.glb) | 1,348 | 1,661 | 29,160 |
| [In hand](idol_hand_3d.glb) | 1,492 | 1,801 | 31,704 |

## Handling

The hand remains a separate piece with its original pivot. Turn it over to see the second row of marks.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
