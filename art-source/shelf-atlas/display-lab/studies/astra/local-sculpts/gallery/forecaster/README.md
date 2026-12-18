# Forecaster · Gallery 312

Lightning grin under a cut-glass bulb

![Portrait, packed source and study in both materials](proof_sheet.png)

Hexagonal eyes and a bright zigzag smile sit on a dark storm lit from below. One glove grips a four-pane weather book while the other opens beneath the forecast, opposite a brass ring vane.

## Placement

The static sculpt follows the portrait’s raised palm and kicked heel. The drawing’s vertical axis is flipped to +Y up, then both layers are fitted together to the original bounds and pivot with +Z forward.

[The complete model](forecaster.glb) replaces both draws. Keep the original mount and use an identity local transform. Both nodes share the original +Y up and +Z front space. The vertical minimum is zero. Fit the two together. Drawing the old shell as well would double the glass.

| Geometry | Vertices | Opaque triangles | Glass triangles | Total |
|:--|--:|--:|--:|--:|
| attic.glb | 1,597 | 1,182 | 148 | 1,330 |
| Study | 4,465 | 2,653 | 248 | 2,901 |

Combined width, height and depth are **0.812525 × 1.000000 × 0.357250** in both editions. At the 0.523 m mount this is 425.0 × 523.0 × 186.8 mm. The [metrics](metrics.json) include the integer bounds of both layers, color alpha range, node metadata and SHA-256 hashes.

The source square is [Gallery 312](../../../../../casting/refs/forecaster.jpg). The comparison uses the original art and unlit local draws of the GLBs. See [build and material notes](../README.md).
