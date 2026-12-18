# Anchor Annie

Three slit pupils · Wreck Divers

![Original and revised models in the same pose](proof_sheet.png)

The crossed expression, blush, little pout and nostrils return to the original snout. Pale shell bands and pressure pits continue around her back. The close-up resolves the tiny blush marks, shell pits and mouth contours more finely.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,622 | 7,921 | 141,944 |
| [Shelf](shelf.glb) | 8,907 | 9,408 | 167,528 |
| [In hand](anchor_annie_3d.glb) | 9,025 | 9,517 | 169,544 |

## Handling

Use the open figure in the diver slot. The curled shell has a separate model ID and pivot. Keep the three eyes fixed when turning the toy.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs anchor_annie_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
