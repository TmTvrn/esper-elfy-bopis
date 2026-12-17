# Madame Devoura (`maw_maiden`) — Low-Poly OPAQUE Replacement Sculpt

- **Gallery Source:** `#80` — *Madame Devoura* (`cabinet`, packed in `scenery/loop.glb`, `max_m: 0.407`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `maw_maiden` (`extras: {"model": "maw_maiden", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Material & Textures:** `1` OPAQUE PBR draw call (`M_MawMaiden`), `4 × 1024×1024` PNG maps (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`>= 14px` gutters, zero seam bleed, `0` UV overlaps), packed into `maw_maiden.glb` and exported to `textures/`.

## Geometry & Optimization Metrics

| Metric | Original (`loop.glb`) | New Sculpt (`maw_maiden.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `15,983` | **`3,202`** | **`-79.97%` (`-12,781` tris)** |
| Draw Calls / Materials | Multi-part packed | **`1` OPAQUE PBR (`M_MawMaiden`)** | Single draw call |
| Transparent Shell (`_shell`) | None (`0`) | None (`0`, verified absent in `loop.glb`) | `alphaMode == OPAQUE` |
| File Size | — | **`1,049,828` bytes (`1.00 MB`)** | Packed 4×1K PNG |
| Normalized BBox (Blender XYZ) | `[0.9570, 0.9594, 1.0000]` | **`[0.8655, 0.8013, 1.0000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| Contact Components | — | **`1` (`expected_assemblies: 1`)** | Zero floating parts |

## Preflight & Astra Cloud QA Checks (`12/12 PASS`)

- `node tools/check-sculpt.mjs`: **Exit `0`** (`3202` tris, `3252` verts/normals/UV0, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py`: **`all_passed: true` (12/12 PASS)**
  - `exact_root_node_name`: `true` (`maw_maiden`)
  - `exact_extras_model`: `true`
  - `opaque_only`: `true` (`["OPAQUE"]`)
  - `clean_scene_graph`: `true` (`1` scene, `1` node, `1` mesh, `1` material)
  - `z_min_zero`: `true` (`0.000000`) & `max_extent_one`: `true` (`1.000000`)
  - `normals_zero_opposing`: `true` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.45714`, `min_dot_corner: 0.151317`, `degenerate_faces: 0` — flat sole cap wound outward `-Z` with positive signed volume on all `51` closed shells)
  - `watertight_manifold`: `true` (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - `zero_same_shell_crossings`: `true` (`same_shell_non_adj: 0`, `same_shell_shared1v: 0`)
  - `expected_assembly_count`: `true` (`contact_components: 1`)
  - `uv_clean`: `true` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`, `6px` dilation)

## Sculpt & Material Highlights

- **Victorian Crushed-Velvet Ballgown-Maw:** Flared deep oxblood-burgundy bell gown anchored flat on `Z=0.0` via a shared parametric `eval_skirt_surface()` wall, sculpted with pleated drape valleys, cavernous wet-throat Gothic arch recess, `18` curved bone-ivory fangs rooted cleanly inside the velvet lip wall, and a glossy wet-crimson curling J-hook tongue.
- **6 Emissive Molten-Amber Cat-Slit Eyes:** Symmetrically nestled inside darkened velvet eyelid sockets across the front skirt flanks, featuring razor-sharp vertical black cat-slit pupils, radial golden iris fibers, specular catchlights, and warm emissive glow.
- **Madame Devoura Upper Silhouette:** Corseted velvet bodice with antique cream Victorian lace sweetheart décolletage, pearl-studded velvet choker, puffed shoulder sleeves, sleek satin opera-gloved curtsy arms pinching the lifted skirt peaks, sculpted pale porcelain portrait (smoky winged golden eyes, dark arched brows, parted raven curtain bangs, sly crimson smirk), stacked raven updo, and twin carved ivory hair combs.

## Deliverables

- `maw_maiden.glb` — Final validated single-draw-call OPAQUE PBR GLB
- `build_maw_maiden.py` — Reproducible Blender 5.3 procedural geometry, PBR painting, validation, and proof-sheet script
- `proof_sheet.png` — Cycles CPU Khronos PBR Neutral `#808080` studio 2×5 proof sheet (Color + Rec.709 Grayscale, including BOPIS Cart `Z=0.95m, 75° vFOV, 2.0m` vs `15,983`-tri original)
- `preflight.json` — Full `12/12` preflight verification report
- `metrics.json` — Detailed geometry, shell-volume, UV, and original-comparison telemetry
- `textures/` — `maw_maiden_albedo.png`, `maw_maiden_orm.png`, `maw_maiden_normal.png`, `maw_maiden_emissive.png`
