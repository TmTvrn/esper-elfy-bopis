# Chitinarch (`chitinarch`) — Neon Vendor-Art Low-Poly Sculpt

- **Display Name:** Chitinarch
- **Engine Node ID:** `chitinarch`
- **Gallery Source:** `#84` (Abyss · `scenery/loop.glb`, up to `0.421 m`)
- **Triangle Optimization:** **`2,772` tris** vs `5,744` packed tris in `loop.glb` (**`-51.74%` reduction**)
- **Material & UV Hygiene:** **1 OPAQUE PBR material** (`M_Chitinarch`), `4 × 1024×1024` PNG textures with **`6 px` UV gutter dilation** and `>= 20 px` inter-material zone spacing (zero cross-material seam bleed). Note: `loop.glb` had no paired `_shell` glass node for `chitinarch`.

## Visual Fidelity & Abyssal Material Separation (`chitinarch.jpg`)
1. **10-Lobed Fluted & Scalloped Iridescent Carapace Bell:**
   - Sculpted 3D radial fluted dome gleaming with oil-slick violet-magenta, emerald-mint, and pearlescent rose-gold metallic sheen (`metallic 0.52–0.78`, `roughness 0.14–0.32`).
   - `5` overlapping stepped armored dorsal spine plates cascading down the front-right carapace ridge (`+22°` azimuth).
   - `10` mirror-gloss pitch-black obsidian orb eyes (`roughness 0.04`) with crisp white studio catchlights nestled boldly inside each scalloped rim arch around the entire `360°` perimeter.
2. **Dark Corrugated Gunmetal Underbelly, Conduit Loops & J-Hooked Proboscis:**
   - Mechanical dark gunmetal underside chassis (`metallic 0.65–0.72`), `8` hanging corrugated U-loop cables slung beneath the carapace rim, and a thick corrugated central siphon proboscis curving into a J-hook.
3. **3 Articulated Armored Tripod Blade-Legs (`Z = 0.0` Grounded):**
   - Exact `120°` tripod symmetry matching `chitinarch.jpg` and `loop.glb`: corrugated gunmetal inner limbs shielded by `3`-tiered angular faceted iridescent chitin pauldrons, knee guards, and razor-tapered lower blade greaves planted cleanly on `Z = 0.0`.

## Zero-Defect Validator & Preflight Summary (`3 / 3 Validators · 12 / 12 Preflight PASS`)

| Validator / Gate | Result | Metric |
| --- | --- | --- |
| `check-vendor-mesh.mjs` (Astra mesh check) | **PASS** | `PASS chitinarch 2772 triangles 38 outward shells` (`0` open/same-direction/non-manifold edges) |
| `check_sculpt` (`tools/check-sculpt.mjs`) | **PASS** | Exit `0`, `2,772` tris, `2,324` raw verts, 4 embedded `1024×1024` PNGs |
| `exact_root_node_name` | **PASS** | `"chitinarch"` |
| `exact_extras_model` | **PASS** | `{"model": "chitinarch", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| `opaque_only` | **PASS** | `["OPAQUE"]` (`M_Chitinarch`) |
| `clean_scene_graph` | **PASS** | `1` scene / `1` node / `1` mesh / `1` primitive / identity transform |
| `z_min_zero` | **PASS** | `Z_min = 0.0` (3 grounded tripod blade tips) |
| `max_extent_one` | **PASS** | Blender dims `[0.8377, 0.8545, 1.0000]` (vs original `[0.8122, 0.7910, 1.0000]`) |
| `normals_zero_opposing` | **PASS** | `0` opposing mean/corner normals (`min_dot_mean = 0.747`, `min_dot_corner = 0.449`), `0` degenerate faces |
| `watertight_manifold` | **PASS** | `38` closed outward shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells |
| `zero_same_shell_crossings` | **PASS** | `0` non-adjacent crossings, `0` shared-vertex crossings |
| `expected_assembly_count` | **PASS** | `1` connected grounded contact component (`expected = 1`) |
| `uv_clean` | **PASS** | `0` exact 2D overlaps, `0` OOB UVs, `0` zero-area UV tris |

## Deliverables
- `chitinarch.glb` (`1.30 MiB`) — Production low-poly OPAQUE PBR glTF 2.0 binary
- `build_chitinarch.py` — Reproducible headless Blender 5.3 (`bpy`) geometry, 1K PBR painter (`6 px` dilation), glTF exporter, preflight runner & proof-sheet builder
- `proof_sheet.png` — Mandatory 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart `2.0 m` (`Z=0.95m, 75° vFOV`) comparison sheet (`Khronos PBR Neutral`, `#808080` studio)
- `metrics.json` & `preflight.json` — Full re-imported GLB topology, UV, contact-assembly, and comparison metrics
- `textures/` — `chitinarch_albedo.png`, `chitinarch_orm.png`, `chitinarch_normal.png`, `chitinarch_emissive.png` (`4 × 1024×1024` PNG)
