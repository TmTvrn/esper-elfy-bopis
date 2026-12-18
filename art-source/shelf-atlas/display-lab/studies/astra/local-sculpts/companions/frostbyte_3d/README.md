# Frostbyte

A six-armed frost emblem · Icebox

![Original and revised models in the same pose](proof_sheet.png)

Blue half-lidded eyes and an off-center smirk restore the expression. Two blue barbs branch from each pale arm of the chest emblem. The shelf model uses shorter eye contours and fewer cuts inside the emblem.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 4,239 | 4,689 | 82,856 |
| [Shelf](shelf.glb) | 5,019 | 5,432 | 96,440 |
| [In hand](frostbyte_3d.glb) | 5,590 | 5,849 | 104,872 |

## Handling

The original mane still overlaps the far eye. The colored details follow the muzzle and chest as the figure turns.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
