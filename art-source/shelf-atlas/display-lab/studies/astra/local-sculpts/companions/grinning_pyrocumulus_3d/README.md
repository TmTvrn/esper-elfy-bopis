# The Grinning Pyrocumulus

Ember eyes and staggered teeth · Sky & Water · Science bench

![Original and revised models in the same pose](proof_sheet.png)

Bright arcs trace both eyes. Two offset rows of small teeth meet a warm gradient inside the grin. The shelf version simplifies the outline of the grin on the original cloud surface.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 17,438 | 20,130 | 347,372 |
| [Shelf](shelf.glb) | 20,908 | 21,499 | 384,600 |
| [In hand](grinning_pyrocumulus_3d.glb) | 27,429 | 26,476 | 483,460 |

## Handling

The eyes and smile curve around the cloud, so the teeth follow the cheeks on a turn. The plume and base keep their original positions.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
