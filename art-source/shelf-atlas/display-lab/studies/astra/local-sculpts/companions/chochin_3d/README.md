# The Lanternbloom

A lantern with a downward gaze · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

The rounded green eye has two glints beneath a curved upper lid. The new eye follows the original three radii. The shelf file follows the three radii with fewer facets. The pickup model rounds out the pupil and curved lid.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,478 | 3,805 | 67,676 |
| [Shelf](shelf.glb) | 3,874 | 4,156 | 74,244 |
| [In hand](chochin_3d.glb) | 8,376 | 6,866 | 133,784 |

## Handling

The eye sits in the existing lantern opening with its gaze tipped down eight degrees. The hook, light and feet stay in place.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
