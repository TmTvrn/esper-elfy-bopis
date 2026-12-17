# Miss Venin (`viper_diva`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `viper_diva`
- **Display Name:** Miss Venin (Gallery Source `#78`, Runway / Dress Circle, `scenery/attic.glb`, `2` placements up to `0.793 m`)
- **Roster Design Note:** *"A chartreuse frill and wide magenta trousers give a doll two bold shapes."*
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/viper_diva/`

## Deliverables

| File | Description |
| --- | --- |
| `viper_diva.glb` | Production low-poly glTF 2.0 binary (`3,424` tris, `1` OPAQUE PBR material `M_ViperDiva`, `4×1024×1024` embedded PNGs, `2,711,220` bytes) |
| `build_viper_diva.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K haute-couture PBR texture painter, preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `attic.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`viper_diva_albedo.png`, `viper_diva_orm.png`, `viper_diva_normal.png`, `viper_diva_emissive.png`) |

## Key Metrics & Comparison vs Original (`attic.glb`)

| Metric | Original (`attic.glb`) | New Replacement (`viper_diva.glb`) |
| --- | ---: | ---: |
| **Triangles** | `9,126` | **`3,424`** (`-62.48%`) |
| **Raw Vertices** | `9,211` | **`2,588`** (`1,790` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `0.7168 × 0.3184 × 1.0000` | **`0.6569 × 0.2067 × 1.0000`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs) | **`1` OPAQUE PBR (`M_ViperDiva`)**, `4×1024×1024` packed PNGs |
| **Welded Non-Manifold / Boundary Edges** | `298` (`8,760` raw) | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | `45.38%` inward normals | **`0` / `0`** (`min_dot_mean = 0.6715`, `min_dot_corner = 0.2568`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | `70` fragmented components | **`1` single watertight assembly** (`51` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Two Iconic Bold Shapes:** Wide billowing **deep burgundy-magenta silk satin palazzo trousers** (`roughness ≈ 0.14–0.38`, draped pleats and lush velvet-plum shadow creases matching `viper_diva.jpg` in both Color and Rec.709 Grayscale) paired with a dramatic asymmetric **8-pleat radiant chartreuse-lime cobra neck frill** fanning behind her head and peaking at `Z = 1.00`.
2. **Haute-Couture Metallic Gold & Scaled Emerald Details:** Snatched hourglass **antique-gold chainmail halter top** (`metallic = 0.90` with staggered diamond sequin normal map), 8 stacked metallic-gold wrist bangles across both arms, 5 flush-seated gold crown studs, and strappy metallic-gold stiletto heels grounded cleanly on `Z = 0.0` beneath deep jewel-emerald scaled limbs.
3. **Expressive Viper Face & Connected Blown-Kiss Stream:** Sculpted diamond-viper head with glowing amber-gold vertical-slit cat eyes, dark winged brow shadow, glossy burgundy-berry lips, and sleek curved ivory fangs tipped with ruby venom drops. Her raised left hand blows a continuous glossy ruby-magenta venom-kiss stream studded with 3 teardrop pearls — preserving the exact blown-kiss runway silhouette of `viper_diva.jpg` & `attic.glb` while keeping `contact_components == 1`.

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs viper_diva.glb` -> **exit `0`** (`3,424` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py viper_diva.glb --model viper_diva --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
