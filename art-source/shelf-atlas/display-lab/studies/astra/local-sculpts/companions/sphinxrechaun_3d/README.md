# The Riddlehoard

Gold eyes and indigo rings · Puzzle Palace · Decoder tiles

![Original and revised models in the same pose](proof_sheet.png)

Golden slit eyes and a tilted smirk restore the expression. Blue-centered rings run along both flanks beneath the spine marks. The shelf file uses diamond-shaped blue centers and shorter contours on the smaller rings.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 9,722 | 10,354 | 183,744 |
| [Shelf](shelf.glb) | 11,709 | 12,074 | 216,296 |
| [In hand](sphinxrechaun_3d.glb) | 12,153 | 12,424 | 223,160 |

## Handling

The folded legs still obscure parts of the rear rings. Turn the figure to see the markings on the other flank.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
