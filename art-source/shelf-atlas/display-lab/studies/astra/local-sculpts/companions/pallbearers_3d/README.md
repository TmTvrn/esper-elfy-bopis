# The Pallbearers

Sockets and teeth · Midnight Market

![Original and revised models in the same pose](proof_sheet.png)

Recovered sockets, violet glints and teeth on all four skulls. Split the gold casket straps at their painted edges and restored the eye on the lid. A lower sampling density on four small skulls limits the cost of the display version. The gold strap edges follow the casket in both.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 9,800 | 9,815 | 177,740 |
| [Shelf](shelf.glb) | 12,540 | 12,788 | 229,884 |
| [In hand](pallbearers_3d.glb) | 13,204 | 13,556 | 243,084 |

## Handling

Move the four bearers and the casket together. If articulated later, keep each pair of socket glints on its own skull and the central eye on the lid.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs pallbearers_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
