# The Molten Minstrel

Four marks above the eyes · Noise Parade · Orchestra Kits

![Original and revised models in the same pose](proof_sheet.png)

Dark outlines separate the round eyes from the gold head. Four lit glyphs sit above the brows, and a small open curve suggests a hum. The shelf file uses shorter arcs for the eyes and pupils.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,572 | 6,788 | 116,040 |
| [Shelf](shelf.glb) | 6,378 | 7,508 | 129,508 |
| [In hand](el_dorado_3d.glb) | 6,519 | 7,626 | 131,772 |

## Handling

The brows keep their original relief. The symbols and humming mouth remain fixed on the face.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
