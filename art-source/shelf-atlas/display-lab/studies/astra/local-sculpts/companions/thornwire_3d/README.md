# Thornwire

Focus rings and irises · Signal Club

![Original and revised models in the same pose](proof_sheet.png)

The seven irises and pupils follow the original glints. Three cyan focus rings wrap around the active lenses. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,676 | 8,670 | 151,252 |
| [Shelf](shelf.glb) | 8,372 | 9,239 | 162,280 |
| [In hand](thornwire_3d.glb) | 8,372 | 9,239 | 162,280 |

## Handling

Each eye keeps its own bright point in the original gaze direction. The three lit rings belong on the active lenses.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs thornwire_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
