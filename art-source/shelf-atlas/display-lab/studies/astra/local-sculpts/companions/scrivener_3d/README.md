# The Scrivener

Ink on both sides · Paper Works

![Original and revised models in the same pose](proof_sheet.png)

Short clusters of dark strokes and a narrow wine-colored margin run down both faces of the scroll. The shelf file varies stroke heights in place of tiny notches in the ink.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Packed source | 7,312 | 5,948 | — |
| Isolated archive | 7,278 | 5,945 | 116,160 |
| [Shelf](shelf.glb) | 8,142 | 6,299 | 125,584 |
| [In hand](scrivener_3d.glb) | 8,408 | 6,420 | 128,632 |

The raw `station.glb` draw uses 21,936 indices. Isolation removed 34 collapsed triangles and retained all 1,902 reverse-wound pairs. The `original` metrics and the archive image refer to the cleaned, isolated model. Packed bytes are shared by the entire scenery file.

## Handling

The paper follows the original folds. The open gap between the head and collar is intentional.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/inlays/parade.py) · [Rebuild instructions](../tools/inlays/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

The patch reads the pinned original scenery pack directly. The packed node names and alpha materials stay attached to their original parts. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
