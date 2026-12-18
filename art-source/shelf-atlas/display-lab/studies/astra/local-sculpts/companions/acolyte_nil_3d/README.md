# Novice Nil

Two eyes under the cowl · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

Two pale eyes sit inside a continuous band of gold. The purple hood keeps its original facets around the opening. The shelf file simplifies the curves of the gold edging and eyes while keeping the original hood position.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,876 | 3,120 | 55,848 |
| [Shelf](shelf.glb) | 3,316 | 3,545 | 63,572 |
| [In hand](acolyte_nil_3d.glb) | 5,349 | 4,945 | 92,576 |

## Handling

The head faces sideways in this pose. Turn toward the raised hand to see both eyes while keeping the staff clear.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
