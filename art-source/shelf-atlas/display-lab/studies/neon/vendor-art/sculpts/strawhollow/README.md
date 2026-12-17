# Strawhollow (`strawhollow`) — Low-Poly OPAQUE Replacement Sculpt

- **Gallery Source:** `#90` — *Strawhollow* (`stitches`, packed in `scenery/attic.glb`, `max_m: 0.532`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `strawhollow` (`extras: {"model": "strawhollow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Material & Textures:** `1` OPAQUE PBR draw call (`M_Strawhollow`), `4 × 1024×1024` PNG maps (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`>= 14px` gutters, zero seam bleed, `0` UV overlaps), packed into `strawhollow.glb` and exported to `textures/`.

## Geometry & Optimization Metrics

| Metric | Original (`attic.glb`) | New Sculpt (`strawhollow.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `5,083` | **`2,808`** | **`-44.76%` (`-2,275` tris)** |
| Draw Calls / Materials | Multi-faceted vertex-colored | **`1` OPAQUE PBR (`M_Strawhollow`)** | Single draw call |
| Transparent Shell (`_shell`) | None (`0`) | None (`0`, verified absent in `attic.glb`) | `alphaMode == OPAQUE` |
| File Size | — | **`1,869,044` bytes (`1.78 MB`)** | Packed 4×1K PNG |
| Normalized BBox (Blender XYZ) | `[1.0000, 0.4395, 0.8475]` | **`[1.0000, 0.4447, 0.9214]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| Contact Components | — | **`1` (`expected_assemblies: 1`)** | Zero floating parts |

## Preflight & Astra Cloud QA Checks (`100% PASS`)

- `node tools/check-sculpt.mjs`: **Exit `0`** (`2808` tris, `4428` positions/normals/UV0, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py`: **`all_passed: true` (`12/12` PASS)**
  - `exact_root_node_name`: `true` (`strawhollow`)
  - `exact_extras_model`: `true`
  - `opaque_only`: `true` (`["OPAQUE"]`)
  - `clean_scene_graph`: `true` (`1` scene, `1` node, `1` mesh, `1` material)
  - `z_min_zero`: `true` (`0.000000`) & `max_extent_one`: `true` (`1.000000`)
  - `normals_zero_opposing`: `true` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.700101`, `min_dot_corner: 0.307457`, `degenerate_faces: 0` — flat stick-leg soles wound outward `-Z`; all `43` closed shells have positive signed volume)
  - `watertight_manifold`: `true` (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - `zero_same_shell_crossings`: `true` (`same_shell_non_adj: 0`, `same_shell_shared1v: 0`)
  - `expected_assembly_count`: `true` (`contact_components: 1`)
  - `uv_clean`: `true` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`, `6px` dilation)
- `check-vendor-mesh.mjs`: **`PASS strawhollow 2808 triangles 43 outward shells`** (`0` inconsistent/same-direction cap or shell edges)

## Sculpt & Material Highlights

- **Cinched Woven Burlap Sack:** Sunlit oat-tan crosshatch burlap body with pleated top ruffle, twin twisted hemp neck ropes, tilted rust-red & faded denim-blue stitched cloth patches, coarse curving brown seam stitches, frayed lower hem, carved crescent grin cavity with jagged burlap lip teeth & recessed golden straw stuffing stalks, big stitched rust-red button eye with raised tan rope X-stitch (viewer-left), and ragged hollow dark eye socket (viewer-right).
- **Fanning Scarecrow Straw Crown & Whisk-Broom Arms:** `12` smoothly arching golden wheat-straw fountain blades rooted inside the top sack cup, twin straw-bundle scarecrow arms cinched by twin twisted wrist ropes into flared broom hands with `8` splayed outer straw spikes.
- **Gnarled Oak Peg Legs:** Two slightly splayed bark-textured wooden stick legs wrapped with hemp ankle ropes and grounded flat on `Z = 0.0` with clean outward `-Z` sole caps.

## Deliverables

- `strawhollow.glb` — Final validated single-draw-call OPAQUE PBR GLB
- `build_strawhollow.py` — Reproducible Blender 5.3 procedural geometry, PBR painting, validation, and proof-sheet script
- `proof_sheet.png` — Cycles CPU Khronos PBR Neutral `#808080` studio 2×5 proof sheet (Color + Rec.709 Grayscale, including BOPIS Cart `Z=0.95m, 75° vFOV, 2.0m` vs `5,083`-tri original)
- `preflight.json` — Full `12/12` preflight verification report
- `metrics.json` — Detailed geometry, shell-volume, UV, and original-comparison telemetry
- `textures/` — `strawhollow_albedo.png`, `strawhollow_orm.png`, `strawhollow_normal.png`, `strawhollow_emissive.png`
