# Dame Pitch · Gallery 705

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/dame_pitch.jpg) · [Model](dame_pitch.glb) · [Metrics](metrics.json)

Two square-holed coin eyes, a bubble, a crescent grin strung with black thread and a running veil distinguish the figure from the front and sides. The raised hand carries four separate hanging hands, each with its own gold fingertips. The angled hand on the corset stays free of the sleeve. A broken frame, bell and three bone pins echo the small objects swallowed by the tar in the Gallery drawing. The high leg crosses in front of the other.

## Display

This is a separate study of the packed `scenery/loop.glb` figure. The original pack and shelf placement are unchanged. The GLB has one node named `dame_pitch`, one opaque draw, positive Y up, front along +Z, a centered footprint and a floor at Y = 0.

| Measure | Value |
| --- | --- |
| Full size at 481 mm maximum | 437.5 × 481 × 139.7 mm (W × H × D) |
| New / packed triangles | 10,370 / 10,488 |
| Indexed vertices | 12,623 |
| Closed outward shells | 207 |
| UV charts | 207 with four pixels of edge extension |
| Texture set | Albedo, tangent-space normal, combined occlusion/roughness/metalness and emission. Each embedded PNG is 1024 × 1024. |

The white wraps use an embossed plume weave and hanging tapered tufts. The lacquer has narrow cool reflections in the paint as well as actual PBR specular response. The single mesh has 207 outward shells in one connected assembly. There is no extra glass node to remove.

## Rebuild the mesh and review page

Run from this directory with Python 3 and NumPy. The [shared sculpting functions](../matron_clutch/cabinet.py) build disjoint UV charts, paint the four maps and write glTF directly. Keep the sibling Matron Clutch directory alongside this one. The render step uses Blender 5.2 in background mode. The optional layout step uses Swift and AppKit on macOS with the original LFS portrait available. The proof shows actual GLB imports under studio lights. Floor fit belongs to the integration team.

```sh
python3 build_dame_pitch.py
node ../../../../tools/check-vendor-mesh.mjs dame_pitch.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "dame_pitch.glb" "/tmp/dame_pitch-plates" 680
swift ../matron_clutch/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/dame_pitch-plates"
```
