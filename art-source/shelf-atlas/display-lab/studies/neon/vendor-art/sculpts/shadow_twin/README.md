# Antecedent (`shadow_twin`) — Neon Vendor-Art Low-Poly Sculpt

- **Display Name:** Antecedent
- **Engine Node ID:** `shadow_twin`
- **Gallery Source:** `#71` (Marionettes · `scenery/attic.glb`, up to `0.575 m`)
- **Triangle Optimization:** **`2,762` tris** vs `5,557` packed tris in `attic.glb` (**`-50.30%` reduction**)
- **Material & UV Hygiene:** **1 OPAQUE PBR material** (`M_ShadowTwin`), `4 × 1024×1024` PNG textures with **`6 px` UV gutter dilation** and `>= 16 px` inter-material zone spacing (zero cross-material seam bleed). Note: `attic.glb` had no paired `_shell` glass node for `shadow_twin`.

## Visual Fidelity & Tonal Contrast (`shadow_twin.jpg`)
1. **Foreground Marionette Figure (`-Y` front, slightly `-X`, `Z = 0.00..0.82`):**
   - Sculpted pale ash-stone head with a sleek swept crescent-flame cranium crest curving right (`+X`), aspect-corrected serene almond amber-hazel eyes with subtle dark upper eyelids & catchlights, and gentle upturned half-smile.
   - Brushed charcoal-grey velour tunic jacket (center placket seam, diagonal front hip pockets, soft plush sheen `roughness 0.50–0.76`) and tapered velour trousers, standing relaxed with both hands casually tucked into front hip pockets and a crisp white wristband on the viewer's right wrist (`+X`).
   - Sculpted split-toe Tabi stone-grey leather boots with crisp white sole trim along the bottom perimeter, grounded flat on `Z = 0.0`.
2. **Towering Pitch-Black Shadow Twin (`+Y` behind, slightly `+X`, `Z = 0.00..1.00`):**
   - Ultra-matte pitch-black obsidian silhouette (`albedo ≈ 0.012`, `roughness = 0.96`, deep AO `0.78`) towering a full head taller behind the foreground figure for razor-sharp tonal separation in both Color and Rec.709 Grayscale.
   - Matching swept crescent-flame shadow head featuring **two glowing pure-white pinpoint eyes (`emissive = [1.0, 1.0, 1.0]`)** that read unmistakably even at `2.0 m` BOPIS cart pickup distance.
   - Long slender shadowy arms reaching forward to rest both dark hands and sculpted fingers possessively on top of the foreground figure's left and right shoulders — seamlessly joining both figures into **`1` connected grounded contact assembly** on `Z = 0.0`.

## Zero-Defect Preflight & Contract Verification (`12 / 12 PASS`)

| Gate | Result | Metric |
| --- | --- | --- |
| `check_sculpt` (`tools/check-sculpt.mjs`) | **PASS** | Exit `0`, `2,762` tris, `2,082` raw verts, 4 embedded `1024×1024` PNGs |
| `exact_root_node_name` | **PASS** | `"shadow_twin"` |
| `exact_extras_model` | **PASS** | `{"model": "shadow_twin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| `opaque_only` | **PASS** | `["OPAQUE"]` (`M_ShadowTwin`) |
| `clean_scene_graph` | **PASS** | `1` scene / `1` node / `1` mesh / `1` primitive / identity transform |
| `z_min_zero` | **PASS** | `Z_min = 0.0` (grounded split-toe Tabi boots & shadow feet) |
| `max_extent_one` | **PASS** | Blender dims `[0.2994, 0.2671, 1.0000]` (vs original `[0.2892, 0.3138, 1.0000]`) |
| `normals_zero_opposing` | **PASS** | `0` opposing mean/corner normals (`min_dot_mean = 0.743`, `min_dot_corner = 0.297`), `0` degenerate faces |
| `watertight_manifold` | **PASS** | `37` closed shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells |
| `zero_same_shell_crossings` | **PASS** | `0` non-adjacent crossings, `0` shared-vertex crossings |
| `expected_assembly_count` | **PASS** | `1` connected grounded contact component (`expected = 1`) |
| `uv_clean` | **PASS** | `0` exact 2D overlaps, `0` OOB UVs, `0` zero-area UV tris |

## Deliverables
- `shadow_twin.glb` (`1.10 MiB`) — Production low-poly OPAQUE PBR glTF 2.0 binary
- `build_shadow_twin.py` — Reproducible headless Blender 5.3 (`bpy`) geometry, 1K PBR painter (`6 px` dilation), glTF exporter, preflight runner & proof-sheet builder
- `proof_sheet.png` — Mandatory 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart `2.0 m` (`Z=0.95m, 75° vFOV`) comparison sheet (`Khronos PBR Neutral`, `#808080` studio)
- `metrics.json` & `preflight.json` — Full re-imported GLB topology, UV, contact-assembly, and comparison metrics
- `textures/` — `shadow_twin_albedo.png`, `shadow_twin_orm.png`, `shadow_twin_normal.png`, `shadow_twin_emissive.png` (`4 × 1024×1024` PNG)
