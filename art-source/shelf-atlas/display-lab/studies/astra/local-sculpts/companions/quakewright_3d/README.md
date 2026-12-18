# The Quakewright

Two eyes behind cracked crystal · Bolt Crew · Crystal quarry  /  Build & Rescue · Robot lift

![Original and revised models in the same pose](proof_sheet.png)

The source pose has two violet eyes, a star crack and a thin glint over the visor. Paired rows of violet gill slits run down the shoulders, flanks and shins. The shelf version uses one bright tone in each narrow flank slit. The inspection file separates the original bright and dark violet bands.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,166 | 8,598 | 147,332 |
| [Shelf](shelf.glb) | 9,283 | 10,923 | 187,964 |
| [In hand](quakewright_3d.glb) | 9,915 | 11,606 | 199,952 |

## Handling

Keep the lens crack and glint fixed to the head. The drill and maul are posed with the body. For an articulated version, move each tool with its own forearm.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs quakewright_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
