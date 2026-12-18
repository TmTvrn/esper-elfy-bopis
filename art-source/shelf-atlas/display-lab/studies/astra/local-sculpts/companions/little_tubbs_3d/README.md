# Little Tubbs

Furnace grate · Replay Royale

![Original and revised models in the same pose](proof_sheet.png)

Recovered the furnace grate, brass border and ember cracks. The whiskers continue to cover most of the mouth. The shelf mesh simplifies the furnace cracks. The full file preserves the finer grate edges and glowing seams.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,496 | 2,423 | 45,212 |
| [Shelf](shelf.glb) | 3,375 | 3,405 | 62,296 |
| [In hand](little_tubbs_3d.glb) | 4,333 | 4,479 | 80,932 |

## Handling

Keep the ember seams inside the brass grate. The whiskers intentionally overlap the mouth and project beyond the face.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs little_tubbs_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
