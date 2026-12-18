# The Cutter Kites · Violet Eye

Pod seams and lens · Jet Kites

![Original and revised models in the same pose](proof_sheet.png)

The twin shares the wing and pod repairs and retains its violet lens. Two veins remain on the small blade at shelf scale. The pickup file adds the thinnest third vein. Both keep the two-sided trail.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 748 | 680 | 14,092 |
| [Shelf](shelf.glb) | 2,678 | 1,778 | 38,520 |
| [In hand](cutter_kites_twin_3d.glb) | 2,878 | 1,864 | 40,752 |

## Handling

The violet kite has its own slot and lens tint. Keep the separate trail under the wing as the toy rotates. View it from behind to check the blade.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces. Draw the solid node first, then its separate alpha shell with depth testing on and depth writes off.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs cutter_kites_twin_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
