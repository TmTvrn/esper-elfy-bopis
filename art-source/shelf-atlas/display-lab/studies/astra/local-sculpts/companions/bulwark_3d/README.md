# The Bulwark

A continuous magenta visor · Robot Commander · Workshop

![Original and revised models in the same pose](proof_sheet.png)

The dark visor, fine magenta line, running lights, panel seams and vents have returned to the silver hull. The original pilot is a separate actor. This model preserves its unoccupied frame. The shelf uses wider cuts on the visor. The close-up resolves the smaller seams. The hull keeps the original outer vertices.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,040 | 3,185 | 57,608 |
| [Shelf](shelf.glb) | 3,669 | 4,067 | 71,996 |
| [In hand](bulwark_3d.glb) | 3,770 | 4,154 | 73,644 |

## Handling

The open frame houses one solid cast. The pilot and canopy are separate game effects. Leave the opening clear and preserve the visor lights on the hull.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs bulwark_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
