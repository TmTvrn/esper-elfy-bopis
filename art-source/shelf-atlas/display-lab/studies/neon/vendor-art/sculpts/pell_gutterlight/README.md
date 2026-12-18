# Pell Gutterlight (`pell_gutterlight`, Gallery `#611`, Heroes)

Low-poly OPAQUE PBR replacement sculpt for **`pell_gutterlight`** (`scenery/loop.glb`, home: `heroes`, `max_m: 0.542`, `glass_nodes: 0`) under the **Save Sparky — Neon Vendor Sculpts** study.

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | New Sculpt (`pell_gutterlight.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `4,992` | **`1,784`** | **`-64.26%`** |
| Welded Vertices (`1e-5`) | — | `966` (`2,883` raw glTF verts) | — |
| Outward Manifold Shells | — | `38` (`1` connected assembly) | — |
| Draw Calls / Materials | — | `1` (`M_PellGutterlight`, `OPAQUE`) | — |
| Packed PBR Textures | — | `4 × 1024×1024` PNG (`6px` UV gutter) | — |
| File Size | — | `2,092,756` bytes (`2.00 MiB`) | — |
| Normalized Bounds (Blender XYZ) | `0.6402 × 0.4162 × 1.0000` | `0.6129 × 0.3081 × 1.0000` | `Z_min = 0.0`, `max = 1.0`, facing `-Y` |

## Anatomical & Artistic Fidelity (`casting/refs/pell_gutterlight.jpg`)

- **Oversized Foil-Lined Distressed Tweed Trench-Robe & Closed Hood (`hood`, `coat_back`, `coat_r`, `coat_l`, `sleeve_r`, `sleeve_l`):** Matte weathered salt-gray tweed exterior paired with crumpled metallic silver thermal-blanket/mylar foil lining inside the hood and open flared lapels (dedicated metallic/roughness PBR split on `foil_lined_cloth` tiles), with `coat_back` closing smoothly behind the hood crown.
- **Wide Alien-Sage Head & Gaunt Ribbed Torso (`head`, `torso`):** Hunched wide oval alien head with sleepy half-lidded eyes and subtle somber mouth slit over a bare, sinewy ribbed taupe-gray chest.
- **Conjuring Pose, Prayer-Bead Bracelet & Spindly 3-Fingered Hands (`farm_r`, `bracelet_r`, `hand_r`, `rfin_0..2`, `farm_l`, `hand_l`, `lfin_0..2`):** Raised right arm (`-X`) wearing a chunky 8-bead polished brown wooden wrist prayer bracelet with 3 spindly fingers igniting a blue gutterlight flame; long lanky left arm (`+X`) hanging down with 3 splayed fingers.
- **Slouchy Cuffed Indigo Denim & Grounded Open-Toed Canvas High-Tops (`pelvis_jeans`, `thigh_r/l`, `shin_r/l`, `cuff_r/l`, `shoe_r/l`, `toes_r/l`):** Faded indigo jeans with chunky turned-up gray cuffs resting over flat-grounded (`Z = 0.000`) off-white laced canvas sneakers revealing 4 bare gray alien toes per foot.
- **Trio of Void-Black-Cored Electric-Blue Gutterlight Flames (`flame_r`, `flame_top`, `flame_l`, licks & plasma wisps):** Three distinctive black-cored electric-blue flames with restrained emissive halos connected cleanly to the raised right fingertip, hood peak, and left shoulder for a single contact assembly (`expected_assemblies: 1`).

## Validator Results (3/3 PASS — Zero Defects)

1. **`node tools/check-sculpt.mjs .../pell_gutterlight.glb`**: **EXIT 0**
   - `1784 triangles, 2883 positions, 2883 normals, 2883 UV0`
   - `Mesh-local XYZ [-0.306464, 0, -0.154042] to [0.306464, 1, 0.154042], size [0.612928, 1, 0.308085]`
   - `4 embedded images` (`baseColor`, `metallicRoughness`/`occlusion`, `normal`, `emissive` — all `1024×1024` `image/png`)
2. **`node .../check-vendor-mesh.mjs .../pell_gutterlight.glb`**: **PASS**
   - `PASS pell_gutterlight 1784 triangles 38 outward shells` (`0` open/non-manifold/inconsistent edges)
3. **`neon_preflight.py .../pell_gutterlight.glb --model pell_gutterlight --expected-assemblies 1`**: **12/12 PASS (`all_passed: true`)**
   - Exact root node `"pell_gutterlight"`, `extras: {"model": "pell_gutterlight", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opposing_mean_vn: 0`, `opposing_any_corner: 0`, `non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`
   - `same_shell_non_adj: 0`, `same_shell_shared1v: 0`, `contact_components: 1`, `exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`

## Deliverables

- `build_pell_gutterlight.py` — Reproducible Blender 5.3 generator + procedural 1K PBR painter + Cycles proof-sheet renderer
- `pell_gutterlight.glb` — Final packed single-draw-call OPAQUE PBR glTF binary
- `proof_sheet.png` — Color & Rec.709 Grayscale studio turnarounds + 2.0m BOPIS Cart side-by-side comparison vs original `loop.glb`
- `preflight.json` — Full 12/12 `neon_preflight.py` validation report
- `metrics.json` — Detailed reimported GLB & per-shell metrics
- `textures/pell_gutterlight_{albedo,orm,normal,emissive}.png` — 4×1K source textures (`6px` UV gutter dilation)
