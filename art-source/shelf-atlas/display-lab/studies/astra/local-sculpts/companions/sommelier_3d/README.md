# The Decanter

A light in each socket · Tiny Batch · Glazed edition  /  Little Homes · Tea for two

![Original and revised models in the same pose](proof_sheet.png)

The stopper has two dark sockets, two crimson lights and a row of teeth. Its raised nose hides one socket at the original angle. Turn the model to see both. The pickup mesh adds samples along the stopper’s eye sockets, brows and teeth. The vessel stays at its original density.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 10,422 | 9,935 | 182,904 |
| [Shelf](shelf.glb) | 10,762 | 10,278 | 189,088 |
| [In hand](sommelier_3d.glb) | 10,820 | 10,332 | 190,084 |

## Handling

Keep the tiny stopper on the neck of the decanter. The two lit sockets and row of teeth belong to the stopper and should lift with it.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs sommelier_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
