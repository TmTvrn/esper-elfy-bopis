# Gutterwick (`gutterwick`) — Low-Poly OPAQUE Replacement Sculpt

- **Gallery Source:** `#183` — *Gutterwick* (`marionettes`, packed in `scenery/attic.glb`, `max_m: 0.653`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `gutterwick` (`extras: {"model": "gutterwick", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Material & Textures:** `1` OPAQUE PBR draw call (`M_Gutterwick`), `4 × 1024×1024` PNG maps (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`>= 14px` gutters, zero seam bleed, `0` UV overlaps), packed into `gutterwick.glb` and exported to `textures/`.

## Geometry & Optimization Metrics

| Metric | Original (`attic.glb`) | New Sculpt (`gutterwick.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `2,699` | **`1,746`** | **`-35.31%` (`-953` tris)** |
| Draw Calls / Materials | Faceted vertex-colored | **`1` OPAQUE PBR (`M_Gutterwick`)** | Single draw call |
| Transparent Shell (`_shell`) | None (`0`) | None (`0`, verified absent in `attic.glb`) | `alphaMode == OPAQUE` |
| File Size | — | **`1,125,744` bytes (`1.07 MB`)** | Packed 4×1K PNG |
| Normalized BBox (Blender XYZ) | `[0.6358, 0.6546, 1.0000]` | **`[0.5790, 0.5943, 1.0000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| Contact Components | — | **`1` (`expected_assemblies: 1`)** | Zero floating parts |

## Triple-Validator & Astra Cloud QA Checks (`100% PASS`)

- `node tools/check-sculpt.mjs`: **Exit `0`** (`1746` tris, `1892` positions/normals/UV0, `4` embedded `1024×1024` PNGs)
- `check-vendor-mesh.mjs`: **`PASS gutterwick 1746 triangles 30 outward shells`** (`0` inconsistent/same-direction cap or shell edges)
- `neon_preflight.py`: **`all_passed: true` (`12/12` PASS)**
  - `exact_root_node_name`: `true` (`gutterwick`)
  - `exact_extras_model`: `true`
  - `opaque_only`: `true` (`["OPAQUE"]`)
  - `clean_scene_graph`: `true` (`1` scene, `1` node, `1` mesh, `1` material)
  - `z_min_zero`: `true` (`0.000000`) & `max_extent_one`: `true` (`1.000000`)
  - `normals_zero_opposing`: `true` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.763338`, `min_dot_corner: 0.513660`, `degenerate_faces: 0` — flat forward leather boot sole explicitly wound outward `-Z`; all `30` closed shells have positive signed volume)
  - `watertight_manifold`: `true` (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - `zero_same_shell_crossings`: `true` (`same_shell_non_adj: 0`, `same_shell_shared1v: 0`)
  - `expected_assembly_count`: `true` (`contact_components: 1`)
  - `uv_clean`: `true` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`, `6px` dilation)

## Sculpt & Material Highlights

- **Faithful Eavesdropping Marionette Anatomy:** Preserves every quirky silhouette beat from `casting/refs/gutterwick.jpg` — the giant cupped parabolic listening ear on viewer-right (`+X`) with earthy dusty-umber recessed concha and raised striped fingerless-gloved hand fanning `4` splayed fingers right behind its outer rim, tiny stubby ear on viewer-left (`-X`), long corrugated ringed elephantine proboscis trunk with recessed dark nostril tip, heavy-lidded pale yellow-cream side-glancing eyes, wrinkled forehead, and tucked crooked toothy mouth.
- **Dickensian Patched Overalls & Dynamic Sneaking Stride:** Scrawny hunched ribby parchment torso, single diagonal dark canvas overall strap with gleaming metallic brass buckle, grimy charcoal-sepia tattered knee-overalls accented with small tilted stitched ochre-tan and rust-terracotta square patches, striped ribbed fingerless knit mitts, and worn pointed-toe leather boots with the forward foot grounded flat on `Z = 0.0` while the trailing leg bends mid-tiptoe stride.

## Deliverables

- `gutterwick.glb` — Final validated single-draw-call OPAQUE PBR GLB (`1.07 MB`)
- `build_gutterwick.py` — Reproducible Blender 5.3 procedural geometry, PBR painting, triple-validator QA, and proof-sheet script
- `proof_sheet.png` — Cycles CPU Khronos PBR Neutral `#808080` studio 2×5 proof sheet (Color + Rec.709 Grayscale, including BOPIS Cart `Z=0.95m, 75° vFOV, 2.0m` vs `2,699`-tri original)
- `preflight.json` — Full `12/12` preflight verification report
- `metrics.json` — Detailed geometry, shell-volume, UV, and original-comparison telemetry
- `textures/` — `gutterwick_albedo.png`, `gutterwick_orm.png`, `gutterwick_normal.png`, `gutterwick_emissive.png`
