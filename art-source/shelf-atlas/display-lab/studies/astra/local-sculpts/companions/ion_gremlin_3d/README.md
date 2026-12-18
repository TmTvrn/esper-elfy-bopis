# The Ion Gremlin

Coils on four legs · Signal Club  /  Signal Club · Split controller

![Original and revised models in the same pose](proof_sheet.png)

Pink and dark bands wrap both sections of every leg. The upper and lower coils follow the original two stripe spacings. The shelf mesh skips one intermediate ring inside a stripe on each leg section.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,066 | 5,456 | 97,028 |
| [Shelf](shelf.glb) | 5,794 | 6,632 | 115,500 |
| [In hand](ion_gremlin_3d.glb) | 5,906 | 6,728 | 117,324 |

## Handling

Each coil follows its own leg across the original bend. The gold joints and pale foot tips stay in place.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
