# Captain Sump

A blue eye behind brass slats · Wreck Divers

![Original and revised models in the same pose](proof_sheet.png)

The iris, pupil and glass glints follow the existing porthole dome. Four brass slats follow the upper curve. The shelf mesh resolves the iris and all four slats with larger facets. It retains both glass glints.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,288 | 6,590 | 117,968 |
| [Shelf](shelf.glb) | 6,808 | 7,030 | 126,352 |
| [In hand](captain_sump_3d.glb) | 9,888 | 9,124 | 169,964 |

## Handling

The shutter stays at its idle height. The slats and eye share the curved surface and turn with the helmet.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
