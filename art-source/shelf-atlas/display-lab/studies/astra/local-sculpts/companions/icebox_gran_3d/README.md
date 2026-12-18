# Grandma Freezerburn

Gold wire rims and icy hands · Icebox

![Original and revised models in the same pose](proof_sheet.png)

Gold frames surround two slanting ice cracks. The crooked smile, lit needles and mitten thumbs remain visible at shelf size. The two files share the same transparent arms and tail. The shelf model uses fewer sides around the opaque gold rims.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,402 | 2,372 | 44,664 |
| [Shelf](shelf.glb) | 3,330 | 3,140 | 59,428 |
| [In hand](icebox_gran_3d.glb) | 5,663 | 5,011 | 95,888 |

## Handling

The frames and needles stay on the solid figure. The arms, hands and tail share the original separate transparent layer.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces. Draw the solid node first, then its separate alpha shell with depth testing on and depth writes off.

## Source and rebuild

[Source patch](../tools/inlays/face.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
