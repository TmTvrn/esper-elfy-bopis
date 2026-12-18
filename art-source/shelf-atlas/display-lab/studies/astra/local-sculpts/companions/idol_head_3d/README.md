# Grand Idol Thrum · Head

Six tear channels · Grand Idol Thrum

![Original and revised models in the same pose](proof_sheet.png)

Three channels trail from each lamp socket. Rows of carved ripples on the crown and jaw echo the matching hand. The shelf file uses fewer corners inside the small ripples and shares their stone borders.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,876 | 2,758 | 51,504 |
| [Shelf](shelf.glb) | 4,277 | 4,115 | 76,184 |
| [In hand](idol_head_3d.glb) | 4,445 | 4,272 | 79,076 |

## Handling

The glowing lamps, teeth and raised central ridge retain their original positions.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
