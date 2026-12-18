# The Sclera Seer

A slit pupil and belt eye · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

The large iris keeps the direction of the drawn gaze and the narrow black pupil. The belt has a smaller lidded eye at its original opening. The near model resolves smaller corners of the tapered pupil and the eye on the belt.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,113 | 6,792 | 119,340 |
| [Shelf](shelf.glb) | 6,752 | 7,492 | 131,600 |
| [In hand](sclera_magus_3d.glb) | 7,048 | 7,805 | 137,132 |

## Handling

Keep the red iris in the upper socket and the small second eye fixed to the belt. The gaze is locked to this display pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs sclera_magus_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
