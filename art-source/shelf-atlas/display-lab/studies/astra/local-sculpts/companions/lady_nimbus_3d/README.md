# Lady Nimbus

Six lightning paths · Skypost

![Original and revised models in the same pose](proof_sheet.png)

Six pale filaments follow the original lightning pattern across the globe. Two reflections sit above the bright white core. The shelf model uses shorter curves for the core and reflections and fewer cuts along the rays.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Packed source | 6,356 | 6,695 | — |
| Isolated archive | 6,340 | 6,695 | 119,536 |
| [Shelf](shelf.glb) | 7,259 | 7,543 | 135,220 |
| [In hand](lady_nimbus_3d.glb) | 8,105 | 8,147 | 147,544 |

The raw `station.glb` draw uses 19,068 indices. Isolation removed 16 collapsed triangles and retained all 650 reverse-wound pairs. The `original` metrics and the archive image refer to the cleaned, isolated model. Packed bytes are shared by the entire scenery file.

## Handling

The lightning stays fixed on the globe as the figure turns. The wings and cloud base keep their original pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
