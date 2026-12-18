# The Lucky Bull

A single gold tooth · Replay Royale

![Original and revised models in the same pose](proof_sheet.png)

Dark pupils and white glints restore the gaze. The muzzle has distinct nostrils, a curved grin and one gold tooth. The shelf file uses twelve sides per pupil and shares cuts across matching muzzle facets.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,413 | 5,848 | 103,808 |
| [Shelf](shelf.glb) | 5,927 | 6,287 | 112,152 |
| [In hand](lucky_bull_3d.glb) | 6,022 | 6,359 | 113,584 |

## Handling

The ring keeps its original angle and passes in front of the smile.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
