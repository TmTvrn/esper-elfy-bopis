# The Harvester

Cutting edges · Time Trial

![Original and revised models in the same pose](proof_sheet.png)

Continuous white cutting edges, pale bevels and rust-colored spines follow the original curves of both scythes. The raised hologram and open scan lines remain intact. At a distance the thin spine accents merge. The pickup version separates the smaller bands on the backs of both scythes.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 9,975 | 9,053 | 169,640 |
| [Shelf](shelf.glb) | 11,631 | 9,799 | 188,552 |
| [In hand](harvester_3d.glb) | 12,183 | 9,993 | 194,192 |

## Handling

Preserve the open scan lines of the hologram and the gap between the blades. Turn both scythes with their original mounts.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs harvester_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
