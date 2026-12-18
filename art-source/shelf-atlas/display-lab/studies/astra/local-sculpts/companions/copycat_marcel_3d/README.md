# Copycat Mirro

Reflections on a curved mask · Pocket Circus · Mirror act

![Original and revised models in the same pose](proof_sheet.png)

The two tall sockets follow the taper of the mask. Each has a cut-glass glint above the small crooked smile. The shelf mesh uses fewer facets to trace the tapered sockets and small mouth. Both retain the reflective marks.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,726 | 5,893 | 106,232 |
| [Shelf](shelf.glb) | 6,808 | 6,635 | 121,612 |
| [In hand](copycat_marcel_3d.glb) | 9,201 | 8,801 | 161,968 |

## Handling

The glints and smile are fixed to the curved mask. The pink lure, bent arm and legs keep their original pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
