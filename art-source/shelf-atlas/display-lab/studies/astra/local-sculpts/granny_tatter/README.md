# Granny Tatter · Gallery 711

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/granny_tatter.jpg) · [Model](granny_tatter.glb) · [Metrics](metrics.json)

A tilted head with huge lavender irises, tiny square pupils and a single tooth peers over the knitting. Five pins hold the floss hair in place. The moss leggings, patched felt, knotted mustard fringe and red jacket echo the Gallery plate. The open stitches and five loose strands are geometry so they also read from behind.

## Display

This is a separate study of the packed `scenery/loop.glb` figure. The original pack and shelf placement are unchanged. The GLB has one node named `granny_tatter`, one opaque draw, positive Y up, front along +Z, a centered footprint and a floor at Y = 0.

| Measure | Value |
| --- | --- |
| Full size at 475 mm maximum | 384.2 × 475 × 227.3 mm (W × H × D) |
| New / packed triangles | 5,782 / 5,959 |
| Indexed vertices | 5,984 |
| Closed outward shells | 126 |
| UV charts | 126 with four pixels of edge extension |
| Texture set | Albedo, tangent-space normal, combined occlusion/roughness/metalness and emission. Each embedded PNG is 1024 × 1024. |

The lowest stitch meets Y = 0. As in the original hovering pose, her two slippers hang above the floor. Keep the stitch line clear of the lower frame. The lens glaze is part of the same opaque finish. All 126 outward shells join one contact assembly.

## Rebuild the mesh and review page

Run from this directory with Python 3 and NumPy. The [shared sculpting functions](../matron_clutch/cabinet.py) build disjoint UV charts, paint the four maps and write glTF directly. Keep the sibling Matron Clutch directory alongside this one. The render step uses Blender 5.2 in background mode. The optional layout step uses Swift and AppKit on macOS with the original LFS portrait available. The proof shows actual GLB imports under studio lights. Floor fit belongs to the integration team.

```sh
python3 build_granny_tatter.py
node ../../../../tools/check-vendor-mesh.mjs granny_tatter.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "granny_tatter.glb" "/tmp/granny_tatter-plates" 680
swift ../matron_clutch/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/granny_tatter-plates"
```
