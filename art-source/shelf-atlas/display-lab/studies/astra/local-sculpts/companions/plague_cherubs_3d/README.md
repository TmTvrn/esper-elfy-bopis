# The Plague Puffs

Eyes and wing faces · Midnight Market

![Original and revised models in the same pose](proof_sheet.png)

Restored pupils, catchlights, smile and the cracked faceplate. Recovered both surfaces of the four translucent wings, including their existing holes and edge-on pose. Both tiers retain both sides of each torn membrane. The close-up resolves more detail around the eyes and the cracked faceplate.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,190 | 3,397 | 61,712 |
| [Shelf](shelf.glb) | 4,947 | 5,159 | 93,424 |
| [In hand](plague_cherubs_3d.glb) | 5,559 | 5,820 | 105,032 |

## Handling

Keep the three faces and all four wings on one root. Draw the wing layer last. The worn holes are open and the wings nearly disappear edge-on.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces. Draw the solid node first, then its separate alpha shell with depth testing on and depth writes off.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs plague_cherubs_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
