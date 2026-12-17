# Nightgrin (`nightgrin`) — Neon Vendor Low-Poly Replacement Sculpt

- **Gallery Source:** `#118` — **Nightgrin** (`afterlight`, `scenery/loop.glb`, `glass_nodes: 0`, `max_m: 0.466`)
- **Asset ID / Root Node:** `nightgrin` (`extras: {"model": "nightgrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Draw Calls / Material:** `1` OPAQUE PBR material (`M_Nightgrin`), `4 × 1024×1024` embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`0` UV overlaps, `0` OOB UVs, `0` seam bleed).

## Geometry & Optimization Summary

| Metric | Original (`loop.glb`) | New Sculpt (`nightgrin.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `5,642` | **`2,768`** | **`-50.94%`** |
| **GLB File Size** | — | **`1,896,312` bytes (`1.81 MiB`)** | — |
| **Draw Calls / Materials** | Vertex-color (0 UVs) | **`1` OPAQUE PBR (`M_Nightgrin`)** | Full 4×1K PBR |
| **Normalized Dims (Blender X×Y×Z)** | `0.729 × 0.656 × 1.000` | **`0.698 × 0.553 × 1.000`** | Faithful footprint |
| **Connected Contact Assemblies** | — | **`1`** (`43` watertight outward shells) | `0` floating parts |
| **Transparent Shell Consolidation** | None (`glass_nodes: 0`) | N/A | Verified in `loop.glb` |

## Craft & Visual Fidelity Highlights

- **Phosphorescent Glow-Vinyl Silhouette:** Oversized forward-leaning bobble skull (`head_skull`) crowned by 3 swept mohawk horns, paired with deep hollow dark olive-black oval eye sockets, flush pinpoint glowing warm-white pupils, and a wide cheek-to-cheek dark smile cavity spanned by **7 sculpted 3D glow-vinyl grin stitch bars**.
- **Expressive Crouching Imp Anatomy:** Lean imp torso with a raised 3-bar stitched sternum rib motif, sweeping S-curved devil tail ending in a crisp sculpted arrow/spade tip, two wiry bent arms with large splayed 4-fingered bulbous-tip hands, and Z-bent crouching legs grounded cleanly onto `Z = 0.0` via flat-soled 4-toed feet.
- **Explicit Outward Winding & Flat-Sole Cap Verification:** Every lathed/capped shell (including all `10` flat-soled foot & toe shells clamped to `Z = 0.0`) enforces positive signed volume and outward winding (`0` inverted shells, `0` opposing normals, `min_dot_mean = 0.7192`, `min_dot_corner = 0.4721`).

## Validation Gates (100% PASS)

1. **`node tools/check-sculpt.mjs nightgrin.glb`** — **PASS (exit 0)**: `2,768` tris, `2,245` verts/normals/UV0, 4 embedded `1024×1024` PNG textures, `Z_min == 0.0`, `max_extent == 1.0`.
2. **`node check-vendor-mesh.mjs nightgrin.glb`** — **`PASS nightgrin 2768 triangles 43 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py nightgrin.glb --model nightgrin --expected-assemblies 1`** — **`12 / 12 PASS` (`all_passed: true`)**:
   - `check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`.

## Deliverables

- `nightgrin.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_nightgrin.py` — Deterministic Blender 5.3 procedural sculpt, PBR painter, exporter, preflight runner & Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral `#808080` Studio proof sheet (Top: Color, Bottom: Rec.709 Grayscale; Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original)
- `textures/nightgrin_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PNGs (6px gutter dilation)
- `preflight.json` & `metrics.json` — Full machine-verified geometry, UV, normal, and preflight telemetry
