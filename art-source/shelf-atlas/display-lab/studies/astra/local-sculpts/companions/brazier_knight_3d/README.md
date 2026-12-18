# The Brazier Knight

Ember diamonds · Sky Forge

![Original and revised models in the same pose](proof_sheet.png)

A split brass diamond surrounds a glowing center on each of the four iron faces of the maul. The shelf model uses three nested diamonds per face, sharing the four original corners.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,194 | 6,937 | 121,572 |
| [Shelf](shelf.glb) | 6,290 | 7,048 | 123,472 |
| [In hand](brazier_knight_3d.glb) | 6,436 | 7,190 | 126,052 |

## Handling

The inlays sit within the four original faces. Turn the figure to see the markings on the far side.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/lantern.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
