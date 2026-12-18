# The Brimdish Brawler

A grin and a pleated belly · Orbit League · Flick court

![Original and revised models in the same pose](proof_sheet.png)

Crossed dot pupils and a narrow grin replace the broad dark patches. The two nostrils and the curved belly pleats use their original positions. The inspection tier uses tighter paint sampling on the face and pleats. Most of the cuts are shared at both distances.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,801 | 8,035 | 138,388 |
| [Shelf](shelf.glb) | 8,298 | 9,721 | 167,624 |
| [In hand](ozeki_kappa_3d.glb) | 8,315 | 9,687 | 167,320 |

## Handling

Use the wide grounded stance as packed. The pupils and nostrils move with the head. The pleated belly belongs to the torso.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs ozeki_kappa_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
