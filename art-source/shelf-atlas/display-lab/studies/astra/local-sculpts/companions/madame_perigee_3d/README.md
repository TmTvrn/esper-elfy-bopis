# Madame Perigee, the Astrolabe Witch

Eyes and moon crack · Starclock

![Original and revised models in the same pose](proof_sheet.png)

Recovered almond eyes, lid shadows, a magenta lip and a hairline crack in the moon face. The free orbits remain suspended. Finer sampling separates the eyelid shadows and the fine crack on pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,426 | 7,683 | 137,916 |
| [Shelf](shelf.glb) | 7,862 | 8,191 | 146,656 |
| [In hand](madame_perigee_3d.glb) | 8,121 | 8,508 | 152,016 |

## Handling

Keep the orbital pieces suspended at their original radii. The eyes and hairline crack should follow the moon face.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs madame_perigee_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
