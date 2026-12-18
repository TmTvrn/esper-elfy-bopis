# Pom-Pom Pyra

A smile across two shells · Orbit League · Flick court

![Original and revised models in the same pose](proof_sheet.png)

A single smile crosses the overlapping shells. Coral cheek spots and dark slit pupils sit under the raised lids. The shelf file traces the smile with four segments and shares cuts on the curved shells.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,672 | 5,761 | 104,320 |
| [Shelf](shelf.glb) | 6,314 | 6,333 | 115,028 |
| [In hand](pompom_pyra_3d.glb) | 6,493 | 6,463 | 117,664 |

## Handling

The hands remain raised in front of the cheeks. The paint follows both shells in their existing pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
