# Matron Clutch · Gallery 701

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/matron_clutch.jpg) · [Model](matron_clutch.glb) · [Metrics](metrics.json)

Six slippers support a quilted rust skirt and a pair of looped bow tails. A knotted shawl crosses at the bone rosette under her tilted smile. The pearl cap, three rings per cheek and raised four-finger amber hand keep her recognizable from the Gallery plate.

**Glass handoff.** The original pack carries a second node named `matron_clutch_shell`. This display version puts the glass appearance in the eleven pod surfaces themselves. Each has a glossy amber rim, refracted dark interior, fine red veins, glints and a shaped pale eye with its own pupil. The split pod at her left hip (viewer’s right) carries the jointed hand. Do not layer the old transparent shell over this model. The one-material version simulates depth and has no actual transparency.

## Display

This is a separate study of the packed `scenery/loop.glb` figure. The original pack and shelf placement are unchanged. The GLB has one node named `matron_clutch`, one opaque draw, positive Y up, front along +Z, a centered footprint and a floor at Y = 0.

| Measure | Value |
| --- | --- |
| Full size at 475 mm maximum | 475 × 468.7 × 352.4 mm (W × H × D) |
| New / packed triangles | 11,046 / 11,212 |
| Indexed vertices | 10,521 |
| Closed outward shells | 226 |
| UV charts | 226 with four pixels of edge extension |
| Texture set | Albedo, tangent-space normal, combined occlusion/roughness/metalness and emission. Each embedded PNG is 1024 × 1024. |

The raw mesh check found 226 outward shells. The render import found a single connected assembly by surface contact, including the eyes, earrings and fringes.

## Rebuild the mesh and review page

Run from this directory with Python 3 and NumPy. The [shared sculpting functions](cabinet.py) build disjoint UV charts, paint the four maps and write glTF directly. The render step uses Blender 5.2 in background mode. The optional layout step uses Swift and AppKit on macOS with the original LFS portrait available. The proof shows actual GLB imports under studio lights. Floor fit belongs to the integration team.

```sh
python3 build_matron_clutch.py
node ../../../../tools/check-vendor-mesh.mjs matron_clutch.glb
blender -b --factory-startup -t 5 -P render_plates.py -- "matron_clutch.glb" "/tmp/matron_clutch-plates" 680
swift Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/matron_clutch-plates"
```
