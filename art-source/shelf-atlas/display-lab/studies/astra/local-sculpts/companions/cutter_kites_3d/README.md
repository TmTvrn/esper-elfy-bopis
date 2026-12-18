# The Cutter Kites · Cyan Eye

Reverse blade faces · Skypost

![Original and revised models in the same pose](proof_sheet.png)

The blade and its translucent trail now remain visible when turned. The wing has a white cutting edge and three veins, and the pod has six cyan seams, a waist groove and a lit lens. The pickup mesh restores the third, finest blade vein. The trail remains double-sided at both distances.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 748 | 680 | 14,072 |
| [Shelf](shelf.glb) | 2,678 | 1,778 | 38,500 |
| [In hand](cutter_kites_3d.glb) | 2,878 | 1,864 | 40,732 |

## Handling

The cyan kite has its own slot and lens tint. Move the translucent trail and the solid blade together. Both sides of the blade remain visible.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces. Draw the solid node first, then its separate alpha shell with depth testing on and depth writes off.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs cutter_kites_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
