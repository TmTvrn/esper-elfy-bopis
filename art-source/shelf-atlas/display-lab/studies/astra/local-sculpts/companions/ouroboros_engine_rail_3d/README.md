# The Tailbiter Engine · Ring Rail

Six brass spokes · Rail Rally

![Original and revised models in the same pose](proof_sheet.png)

Six fine spokes run from the faceted hub to the back rail. The spaces between them remain open. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,604 | 2,766 | 49,992 |
| [Shelf](shelf.glb) | 2,664 | 2,870 | 51,592 |
| [In hand](ouroboros_engine_rail_3d.glb) | 2,664 | 2,870 | 51,592 |

## Handling

The rail keeps its own pivot and stays separate from the engine. A slight turn reveals the depth of the spoke connections.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
