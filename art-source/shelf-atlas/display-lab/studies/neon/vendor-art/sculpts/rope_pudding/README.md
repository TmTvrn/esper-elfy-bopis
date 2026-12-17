# Swellcap (`rope_pudding`) — Low-Poly OPAQUE Replacement Sculpt

- **Gallery Source:** `#36` — *Swellcap* (`stitches`, packed in `scenery/attic.glb`, `max_m: 0.449`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `rope_pudding` (`extras: {"model": "rope_pudding", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Material & Textures:** `1` OPAQUE PBR draw call (`M_RopePudding`), `4 × 1024×1024` PNG maps (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`>= 14px` gutters, zero seam bleed, `0` UV overlaps), packed into `rope_pudding.glb` and exported to `textures/`.

## Geometry & Optimization Metrics

| Metric | Original (`attic.glb`) | New Sculpt (`rope_pudding.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `2,114` | **`1,660`** | **`-21.48%` (`-454` tris)** |
| Draw Calls / Materials | Flat vertex-colored | **`1` OPAQUE PBR (`M_RopePudding`)** | Single draw call |
| Transparent Shell (`_shell`) | None (`0`) | None (`0`, verified absent in `attic.glb`) | `alphaMode == OPAQUE` |
| File Size | — | **`1,071,124` bytes (`1.02 MB`)** | Packed 4×1K PNG |
| Normalized BBox (Blender XYZ) | `[1.0000, 0.7962, 0.9304]` | **`[1.0000, 0.8089, 0.9174]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| Contact Components | — | **`1` (`expected_assemblies: 1`)** | Zero floating parts |

## Triple-Validator & Astra Cloud QA Checks (`100% PASS`)

- `node tools/check-sculpt.mjs`: **Exit `0`** (`1660` tris, `1841` positions/normals/UV0, `4` embedded `1024×1024` PNGs)
- `check-vendor-mesh.mjs`: **`PASS rope_pudding 1660 triangles 15 outward shells`** (`0` inconsistent/same-direction cap or shell edges)
- `neon_preflight.py`: **`all_passed: true` (`12/12` PASS)**
  - `exact_root_node_name`: `true` (`rope_pudding`)
  - `exact_extras_model`: `true`
  - `opaque_only`: `true` (`["OPAQUE"]`)
  - `clean_scene_graph`: `true` (`1` scene, `1` node, `1` mesh, `1` material)
  - `z_min_zero`: `true` (`0.000000`) & `max_extent_one`: `true` (`1.000000`)
  - `normals_zero_opposing`: `true` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.812962`, `min_dot_corner: 0.607620`, `degenerate_faces: 0` — flat resting base cap explicitly wound outward `-Z`; all `15` closed shells have positive signed volume)
  - `watertight_manifold`: `true` (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - `zero_same_shell_crossings`: `true` (`same_shell_non_adj: 0`, `same_shell_shared1v: 0`)
  - `expected_assembly_count`: `true` (`contact_components: 1`)
  - `uv_clean`: `true` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`, `6px` dilation)

## Sculpt & Material Highlights

- **Cinched Fungal Pudding-Balloon Body:** Plump 8-lobed rosy-berry & pale cream-parchment body grounded cleanly on a flat `Z = 0.0` resting pad, squeezed tight around the equator with `8` recessed electric-cyan bioluminescent vertical seams (`emissive`), carved joyful wide-open burgundy grin, and twin glowing warm golden-amber slanted eyes.
- **Twisted Hemp Rope Belt & Knot Tails:** Braided rustic-brown hemp rope cinched right into the waist groove, tied into a chunky front-left knot with two splayed ribbon-tapered dangling rope tails.
- **Spotted Toadstool Cap & Joyful 3-Fingered Arms:** Ribbed ochre mushroom stalk crowned by a slightly tilted spotted berry-burgundy toadstool cap (with radial tan gills underneath), flanked by two joyfully raised rosy-to-cream stubby arms with `3` splayed starfish fingers per hand.

## Deliverables

- `rope_pudding.glb` — Final validated single-draw-call OPAQUE PBR GLB
- `build_rope_pudding.py` — Reproducible Blender 5.3 procedural geometry, PBR painting, triple-validator QA, and proof-sheet script
- `proof_sheet.png` — Cycles CPU Khronos PBR Neutral `#808080` studio 2×5 proof sheet (Color + Rec.709 Grayscale, including BOPIS Cart `Z=0.95m, 75° vFOV, 2.0m` vs `2,114`-tri original)
- `preflight.json` — Full `12/12` preflight verification report
- `metrics.json` — Detailed geometry, shell-volume, UV, and original-comparison telemetry
- `textures/` — `rope_pudding_albedo.png`, `rope_pudding_orm.png`, `rope_pudding_normal.png`, `rope_pudding_emissive.png`
