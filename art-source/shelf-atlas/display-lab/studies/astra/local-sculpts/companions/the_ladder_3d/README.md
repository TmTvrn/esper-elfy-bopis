# The Ladder

Seven aperture blades · Bolt Crew · Crane kits

![Original and revised models in the same pose](proof_sheet.png)

Seven dark lines divide the amber iris into blades around a round pupil. The eye remains behind the original sight gate. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 9,294 | 9,705 | 173,384 |
| [Shelf](shelf.glb) | 10,105 | 10,376 | 186,296 |
| [In hand](the_ladder_3d.glb) | 10,105 | 10,376 | 186,296 |

## Handling

The gate bars still cross the eye. The blade markings are fixed to the original lens.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/lantern.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
