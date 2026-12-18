# The Kiln Warbler

Eyes above the hearth · Sky Forge

![Original and revised models in the same pose](proof_sheet.png)

Two lit rectangular eyes sit in dark frames beneath the chimney lip. The brick courses and fire inside the brass arch are visible again. The shelf model uses six segments per fire arch and joins matching chimney panels.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,006 | 6,467 | 108,796 |
| [Shelf](shelf.glb) | 5,620 | 7,100 | 120,064 |
| [In hand](kiln_cantor_3d.glb) | 5,862 | 7,314 | 124,084 |

## Handling

The fire is a static color inset. The raised arch, keystone and sill keep their original positions.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/lantern.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
