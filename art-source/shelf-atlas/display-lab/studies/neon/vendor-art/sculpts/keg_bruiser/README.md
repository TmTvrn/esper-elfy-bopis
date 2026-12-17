# Stave Rumble (`keg_bruiser`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `keg_bruiser`
- **Display Name:** Stave Rumble (Gallery Source `#62`, Orchestra Kits, `scenery/station.glb`, up to `0.79 m`)
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/keg_bruiser/`

## Deliverables

| File | Description |
| --- | --- |
| `keg_bruiser.glb` | Production low-poly glTF 2.0 binary (`3,484` tris, `1` OPAQUE PBR material `M_KegBruiser`, `4×1024×1024` embedded PNGs with 6px UV gutter dilation, `2,640,228` bytes) |
| `build_keg_bruiser.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K PBR texture painter (`pad_px=6`), preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `station.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`keg_bruiser_albedo.png`, `keg_bruiser_orm.png`, `keg_bruiser_normal.png`, `keg_bruiser_emissive.png`) |

## Key Metrics & Comparison vs Original (`station.glb`)

| Metric | Original (`station.glb`) | New Replacement (`keg_bruiser.glb`) |
| --- | ---: | ---: |
| **Triangles** | `11,673` | **`3,484`** (`-70.15%`) |
| **Raw Vertices** | `13,573` | **`3,210`** (`1,846` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `0.8481 × 0.5987 × 1.0000` | **`0.8972 × 0.5482 × 1.0000`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs, lightning lost) | **`1` OPAQUE PBR (`M_KegBruiser`)**, `4×1024×1024` packed PNGs (`6px` gutter dilation) |
| **Welded Non-Manifold / Boundary Edges** | Fragmented/z-fighting vest & hoops | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | — | **`0` / `0`** (`min_dot_mean = 0.7877`, `min_dot_corner = 0.4328`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | Multi-fragment | **`1` single watertight assembly** (`59` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Joyful Ogre Bruiser Silhouette & Grounded Stance:** Chunky mottled dusty-indigo ogre balancing cleanly on one flat-grounded 3-toed left foot (`Z = 0.0`) while kicking his 3-toed right leg out playfully (`-X`), banded around the belly with two hammered brushed-iron hoops (`metallic = 0.84`) and draped in a stitched warm ochre-tan leather vest (layered cleanly proud of the belly with zero z-fighting).
2. **Expressive Roaring Face & Overhead Lid-Lift:** Hunched wide-open roaring mouth framed by 9 chunky yellowing-ivory peg teeth (4 upper + 5 lower) and a dark maw/tongue, topped by a sculpted bone-tan unibrow ridge with central V-dip and glowing violet-white eyes. His massive cloth-wrapped right arm arches cleanly over his head (`arm_r_upper` + `arm_r_wrap` split at elbow for zero opposing corner normals) lifting the riveted circular wood-and-iron keg lid by its iron D-handle.
3. **Weathered Oak Stave Keg & Restored Crackling Lightning Bolts:** Bulging dark-oak stave barrel with vertical plank seams and 3 riveted iron hoops hugged against his left hip by his wrapped left arm & 3-fingered hand, topped by a bright glowing white-violet plasma core and 4 crisp zigzag electric lightning bolts (restoring the dramatic crackling lightning from `keg_bruiser.jpg` that was missing in `station.glb` while keeping `alphaMode == OPAQUE` and `contact_components == 1`).
4. **Zero-Seam-Bleed 6px UV Gutter Dilation:** Every UV island is laid out in a strict non-overlapping atlas with generous inter-material margins (`>= 15px`) and `6px` gutter dilation across all 4×1K maps (`albedo`, `orm`, `normal`, `emissive`).

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs keg_bruiser.glb` -> **exit `0`** (`3,484` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py keg_bruiser.glb --model keg_bruiser --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
