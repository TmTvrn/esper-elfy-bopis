# The Gale Warden

Sail veins and vents · Skypost

![Original and revised models in the same pose](proof_sheet.png)

The four sail membranes now show their veins. Six dark chest vents replace the angular patches below the rotor. At shelf distance the sail veins follow three of the five main ribs. All six vents remain on the chest. The pickup mesh restores the five ribs and the narrow seam beside each vent bank.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 8,270 | 8,226 | 149,488 |
| [Shelf](shelf.glb) | 9,374 | 8,944 | 164,752 |
| [In hand](gale_warden_3d.glb) | 9,918 | 9,227 | 171,412 |

## Handling

Lift the sails with the original hub. The six vent openings belong to the breastplate. A future rotor animation should carry all four membranes around one axis.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs gale_warden_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
