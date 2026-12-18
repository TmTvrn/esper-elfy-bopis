# The Vesper Maw

Gold constellations · Starclock

![Original and revised models in the same pose](proof_sheet.png)

Resampled the gold constellations on the bulb. The source’s five eye positions and gaps between orbit grains remain intact. The shelf mesh uses wider samples for the gold stars. The pickup mesh restores the finer points of the constellations.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,170 | 6,820 | 120,016 |
| [Shelf](shelf.glb) | 7,369 | 8,437 | 146,644 |
| [In hand](vesper_maw_3d.glb) | 8,167 | 9,309 | 161,896 |

## Handling

The orbit grains remain separated. Keep all five eyes and the constellation pattern on the bulb while the orbit turns.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs vesper_maw_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
