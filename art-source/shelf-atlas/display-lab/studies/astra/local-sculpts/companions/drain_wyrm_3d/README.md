# The Drain Wyrm · Head

A grate across the crown · Tumble Yard · In the pipe

![Original and revised models in the same pose](proof_sheet.png)

The staggered holes and twin nostrils now follow the source paint. A continuous rust lip meets the pale chin. Only the separate head belongs to this file. The perforations are painted on the original crown. Both tiers keep the original silhouette, with denser sampling around the holes in the pickup mesh.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,108 | 2,006 | 37,876 |
| [Shelf](shelf.glb) | 2,848 | 2,785 | 51,688 |
| [In hand](drain_wyrm_3d.glb) | 2,919 | 2,846 | 52,848 |

## Handling

Seat this head on the original Wyrm transform. Keep the grate and nose aligned with the lower jaw in the static display. The body and tunnel are outside this model.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs drain_wyrm_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
