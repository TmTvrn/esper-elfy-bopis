# Palmseer (`palmseer`) — Neon Vendor Low-Poly Replacement Sculpt

- **Gallery Source:** `#248` — **Palmseer** (`puzzle`, `scenery/attic.glb`, `glass_nodes: 0`, `max_m: 0.844`)
- **Asset ID / Root Node:** `palmseer` (`extras: {"model": "palmseer", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Draw Calls / Material:** `1` OPAQUE PBR material (`M_Palmseer`), `4 × 1024×1024` embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`0` UV overlaps, `0` OOB UVs, `0` seam bleed).

## Geometry & Optimization Summary

| Metric | Original (`attic.glb`) | New Sculpt (`palmseer.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `2,504` | **`1,864`** | **`-25.56%`** |
| **GLB File Size** | — | **`2,606,836` bytes (`2.49 MiB`)** | — |
| **Draw Calls / Materials** | Vertex-color (0 UVs) | **`1` OPAQUE PBR (`M_Palmseer`)** | Full 4×1K PBR |
| **Normalized Dims (Blender X×Y×Z)** | `1.000 × 0.608 × 0.838` | **`1.000 × 0.604 × 0.855`** | Exact footprint |
| **Connected Contact Assemblies** | — | **`1`** (`29` watertight outward shells) | `0` floating parts |
| **Transparent Shell Consolidation** | None (`glass_nodes: 0`) | N/A | Verified in `attic.glb` |

## Craft & Visual Fidelity Highlights

- **Faithful Unfamiliar Anatomy Preserved:** Smooth eyeless pale bone-ash face mask (`head_mask`) tapering to a pointed chin with a sly curved burgundy smirk, swept-back fibrous crimson-sinew & pale-tendon horn cowl (`head_cowl`), slender dark-crimson torso framed by pale skeletal bone shoulder pauldrons & hip flanges, sculpted pleated upper-chest orifice torus (`chest_orifice_ring`) + 2 stacked belly orifices, and 5 jagged tattered crimson-and-ash ghostly skirt tendrils (no legs; grounded cleanly onto `Z = 0.0`).
- **Massive Splayed 5-Fingered Open Palms & Blazing Violet Slit Eyes:** Two forward-thrust arms presenting oversized open palms (`palm_r`, `palm_l`) ringed with radially pleated crimson eyelids around glossy glowing neon-violet almond eyes (`eye_r`, `eye_l`, `emissive` radial iris fibers + dark vertical slit pupils) and 10 splayed bone-ash fingers with deep wine-crimson dipped fingertips.
- **Verified Outward Winding & Clean Normals:** All 29 watertight shells (including the torus chest orifice, palms, eyes, fingers, harness straps, and tattered skirt tendrils) pass strict opposite-edge manifold & outward normal checks (`0` repeated edge directions, `0` inverted shells, `0` opposing normals, `min_dot_mean = 0.7451`, `min_dot_corner = 0.2035`).

## Validation Gates (100% PASS)

1. **`node tools/check-sculpt.mjs palmseer.glb`** — **PASS (exit 0)**: `1,864` tris, `1,834` verts/normals/UV0, 4 embedded `1024×1024` PNGs, `Z_min == 0.0`, `max_extent == 1.0`.
2. **`node check-vendor-mesh.mjs palmseer.glb`** — **`PASS palmseer 1864 triangles 29 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py palmseer.glb --model palmseer --expected-assemblies 1`** — **`12 / 12 PASS` (`all_passed: true`)**:
   - `check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`.

## Deliverables

- `palmseer.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_palmseer.py` — Deterministic Blender 5.3 procedural sculpt, PBR painter, 3-validator runner & Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral `#808080` Studio proof sheet (Top: Color, Bottom: Rec.709 Grayscale; Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original)
- `textures/palmseer_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PNGs (6px gutter dilation)
- `preflight.json` & `metrics.json` — Full machine-verified geometry, UV, normal, and preflight telemetry
