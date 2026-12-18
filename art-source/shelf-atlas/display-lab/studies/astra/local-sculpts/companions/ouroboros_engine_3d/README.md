# The Tailbiter Engine

Three vents on each side · Rail Rally

![Original and revised models in the same pose](proof_sheet.png)

Three dark vents with pale edges replace the triangular mark on each side of the cab. A narrow band wraps all the way around the stack. The shelf model removes excess corners along the straight paint edges.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 1,690 | 1,504 | 29,352 |
| [Shelf](shelf.glb) | 1,918 | 1,730 | 33,424 |
| [In hand](ouroboros_engine_3d.glb) | 2,008 | 1,811 | 34,936 |

## Handling

Turn the engine to see the second row of vents. The cab, wheels and coupler keep their original positions.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
