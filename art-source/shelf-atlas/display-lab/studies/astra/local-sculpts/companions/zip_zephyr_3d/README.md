# Zip Zephyr

Gold eyes and a forked scarf · Jet Kites

![Original and revised models in the same pose](proof_sheet.png)

Slit pupils, a smirk and one fang restore the face. The red chest bolt is clear, and the scarf now has cloth on both sides. The shelf model uses shorter eye contours and fewer cuts through the paint.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,519 | 3,245 | 61,212 |
| [Shelf](shelf.glb) | 4,098 | 3,626 | 69,244 |
| [In hand](zip_zephyr_3d.glb) | 4,398 | 3,859 | 73,840 |

## Handling

Turn the figure to see the two scarf tails. Each tine of the longer tail meets its own edge, leaving the fork open.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
