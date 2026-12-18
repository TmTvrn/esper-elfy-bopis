# The Ash Cartographer

Reflective harness · Sky Forge  /  Lift Crew & Sky Forge · Airlift kits

![Original and revised models in the same pose](proof_sheet.png)

Two straps cross the abdomen. Pale strips follow both flanks, and a brass clasp closes the chest tape. The shelf model cuts each strip across adjoining facets in a single pass.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,250 | 3,544 | 63,192 |
| [Shelf](shelf.glb) | 3,748 | 4,001 | 71,656 |
| [In hand](ash_cartographer_3d.glb) | 3,884 | 4,108 | 73,756 |

## Handling

The strips follow the existing curves on the abdomen and chest. The legs and mapping gear retain their pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/lantern.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
