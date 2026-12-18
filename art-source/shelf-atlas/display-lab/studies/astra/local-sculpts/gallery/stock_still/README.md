# Stock Still · Gallery 561

Twin lenses and a petrifying seed

![Portrait, packed source and study in both materials](proof_sheet.png)

Two mint beams land on the stone and red halves of a crowned seed. Six brass buttons run down the stiff coat. One hand raises a finger while the other curls around the tray handle.

## Placement

The new sculpt uses the original local pivot and combined bounds. The binoculars sit farther back and the tray farther forward to give the beams a clear path. The light is translucent vertex color in a static pose.

[The complete model](stock_still.glb) replaces both draws. Keep the original mount and use an identity local transform. Both nodes share the original +Y up and +Z front space. The vertical minimum is zero. Fit the two together. Drawing the old shell as well would double the glass.

| Geometry | Vertices | Opaque triangles | Glass triangles | Total |
|:--|--:|--:|--:|--:|
| station.glb | 4,087 | 3,786 | 48 | 3,834 |
| Study | 8,013 | 4,394 | 96 | 4,490 |

Combined width, height and depth are **0.675985 × 1.000000 × 0.379101** in both editions. At the 0.785 m mount this is 530.6 × 785.0 × 297.6 mm. The [metrics](metrics.json) include the integer bounds of both layers, color alpha range, node metadata and SHA-256 hashes.

The source square is [Gallery 561](../../../../../casting/refs/stock_still.jpg). The comparison uses the original art and unlit local draws of the GLBs. See [build and material notes](../README.md).
