# Rogue Rewind

Hands and pins on the wing dials · Time Trial

![Original and revised models in the same pose](proof_sheet.png)

Each wing dial has two dark hands, a gold center pin and two shades of pink. A small glint lights each visible eye. The shelf model shares cuts across each wing and uses six sides for the pins and eye glints.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,739 | 5,909 | 112,500 |
| [Shelf](shelf.glb) | 7,594 | 6,287 | 122,156 |
| [In hand](ronin_rewind_3d.glb) | 8,575 | 6,731 | 133,372 |

## Handling

Both sides of each wing carry the same dial in the folded pose. The upper eyes remain hidden beneath the crest.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/workshop.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
