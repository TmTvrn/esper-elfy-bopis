# Vertex Bruiser (`vertex_bruiser`) — Low-Poly OPAQUE Replacement Sculpt

- **Gallery Source:** `#34` — *Vertex Bruiser* (`island-gamepad`, packed in `scenery/loop.glb`, `2` pickable placements, `max_m: 0.619`, `glass_nodes: 0`) — **Final item in `Gallery 1–120`!**
- **Asset ID / Root Node:** `vertex_bruiser` (`extras: {"model": "vertex_bruiser", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Material & Textures:** `1` OPAQUE PBR draw call (`M_VertexBruiser`), `4 × 1024×1024` PNG maps (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`>= 16px` gutters, zero seam bleed, `0` UV overlaps), packed into `vertex_bruiser.glb` and exported to `textures/`.

## Geometry & Hero Upgrade Metrics

| Metric | Original (`loop.glb`) | New Sculpt (`vertex_bruiser.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `122` (raw placeholder) | **`672`** (lean beveled retro-poly hero) | `+550` tris (well inside `600–1,800` hero budget, zero bloat!) |
| Draw Calls / Materials | Flat untextured placeholder | **`1` OPAQUE PBR (`M_VertexBruiser`)** | Single draw call |
| Transparent Shell (`_shell`) | None (`0`) | None (`0`, verified absent in `loop.glb`) | `alphaMode == OPAQUE` |
| File Size | — | **`523,680` bytes (`0.50 MB`)** | Ultra-compact packed 4×1K PNG |
| Normalized BBox (Blender XYZ) | `[1.0000, 0.7387, 0.7838]` | **`[1.0000, 0.6895, 0.7368]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| Contact Components | — | **`1` (`expected_assemblies: 1`)** | Zero floating parts |

## Triple-Validator & Astra Cloud QA Checks (`100% PASS`)

- `node tools/check-sculpt.mjs`: **Exit `0`** (`672` tris, `1461` positions/normals/UV0, `4` embedded `1024×1024` PNGs)
- `check-vendor-mesh.mjs`: **`PASS vertex_bruiser 672 triangles 10 outward shells`** (`0` inconsistent/same-direction cap or shell edges)
- `neon_preflight.py`: **`all_passed: true` (`12/12` PASS)**
  - `exact_root_node_name`: `true` (`vertex_bruiser`)
  - `exact_extras_model`: `true`
  - `opaque_only`: `true` (`["OPAQUE"]`)
  - `clean_scene_graph`: `true` (`1` scene, `1` node, `1` mesh, `1` material)
  - `z_min_zero`: `true` (`0.000000`) & `max_extent_one`: `true` (`1.000000`)
  - `normals_zero_opposing`: `true` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, **`min_dot_mean: 1.0`**, **`min_dot_corner: 1.0`**, `degenerate_faces: 0` — mathematically crisp flat-faceted outward normals on all `10` closed shells and flat `Z = 0.0` foot sole tips)
  - `watertight_manifold`: `true` (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - `zero_same_shell_crossings`: `true` (`same_shell_non_adj: 0`, `same_shell_shared1v: 0`)
  - `expected_assembly_count`: `true` (`contact_components: 1`)
  - `uv_clean`: `true` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`, `6px` dilation)

## Sculpt & Material Highlights

- **Honors Iconic Retro-Polygon Character:** Preserves the unmistakable sharp, flat-faceted primary-color geometric brawler silhouette of `vertex_bruiser.jpg` while upgrading every primitive with machined edge chamfers (`bevel`) so studio & shelf lighting crisply catches every polygon seam.
- **Shadowed Recessed Collar Well & Razor-Sharp 1K Face:** Replaces the broken single diagonal black triangle on the 122-tri placeholder with a crisp satin-canary beveled cube head nested solidly into the darkened collar recess of the inverted red pyramid torso, featuring dead-center angry slanted black triangular eyes and a 4-peak zigzag sawtooth grin.
- **Dynamic Brawler Stance:** Massive beveled cobalt-blue hexagonal-prism fists (`left` cocked high-back, `right` thrust boldly forward-down in a haymaker punch), red beveled bicep and thigh struts, and sharp 4-sided faceted yellow inverted-pyramid spike feet grounded cleanly on `Z = 0.0`.

## Deliverables

- `vertex_bruiser.glb` — Final validated single-draw-call OPAQUE PBR GLB (`0.50 MB`)
- `build_vertex_bruiser.py` — Reproducible Blender 5.3 procedural geometry, PBR painting, triple-validator QA, and proof-sheet script
- `proof_sheet.png` — Cycles CPU Khronos PBR Neutral `#808080` studio 2×5 proof sheet (Color + Rec.709 Grayscale, including BOPIS Cart `Z=0.95m, 75° vFOV, 2.0m` vs `122`-tri original)
- `preflight.json` — Full `12/12` preflight verification report
- `metrics.json` — Detailed geometry, shell-volume, UV, and original-comparison telemetry
- `textures/` — `vertex_bruiser_albedo.png`, `vertex_bruiser_orm.png`, `vertex_bruiser_normal.png`, `vertex_bruiser_emissive.png`
