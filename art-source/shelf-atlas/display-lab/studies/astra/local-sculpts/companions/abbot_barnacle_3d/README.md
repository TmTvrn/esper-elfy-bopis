# Brinekeeper Barnacle

Spots on the mantle · Noise Parade · Pipe organ

![Original and revised models in the same pose](proof_sheet.png)

Pale rings on the violet mantle follow the artist’s staggered pattern. The game mirrors its final sprite horizontally. The shelf figure keeps the archive orientation. The pickup file keeps more contour samples around the small rings on both sides of the mantle.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 14,984 | 12,206 | 237,544 |
| [Shelf](shelf.glb) | 17,632 | 13,858 | 273,280 |
| [In hand](abbot_barnacle_3d.glb) | 17,828 | 13,867 | 274,564 |

## Handling

Turn the mantle to see both sets of rings. The drawing faces the other way by design. Keep the orientation used in the original pack.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs abbot_barnacle_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
