# The Bastion Jaw · Fortress Wall

Ember eyes in the gate · Rampart

![Original and revised models in the same pose](proof_sheet.png)

The game paints amber eyes over the wall after rendering it. The first idle frame supplies both irises and their narrow pupils. The shelf uses the short wall and faces left. The sprite is mirrored. The shelf file spends fewer facets on the iris edges. The pickup file keeps finer boundaries around the pupils.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 4,642 | 5,305 | 92,672 |
| [Shelf](shelf.glb) | 4,908 | 5,634 | 98,244 |
| [In hand](bastion_wall_3d.glb) | 4,962 | 5,676 | 99,072 |

## Handling

The idle irises stay in the two rampart sockets. The game sprite is mirrored. Leave the model facing its packed direction and handle eye tracking separately.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs bastion_wall_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
