# Galeherd Oss (`storm_imp`) — Neon Vendor-Art Sculpt

- **Model ID:** `storm_imp` (**Galeherd Oss**, Gallery Source `#47`, *Heroes*, `scenery/station.glb`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_StormImp`) with 4 × 1024×1024 embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`)

## Summary Metrics (Re-imported GLB)

| Metric | Original (`station.glb`) | New Sculpt (`storm_imp.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 27,134 | **3,602** | **-86.73% (-23,532 tris!)** |
| Raw glTF Vertices | 27,751 | **2,828** | -89.81% |
| Welded Vertices (`1e-5`) | — | **1,907** (55 manifold shells) | — |
| Contact Assemblies | — | **1** (100% solid contact) | Clean |
| Dimensions (Blender W×D×H) | `0.9998 × 0.3738 × 1.0000` | **`0.9882 × 0.2817 × 1.0000`** | Faithful silhouette |
| Materials / Alpha Mode | — | **1 / `OPAQUE`** | 100% OPAQUE PBR |
| File Size | — | **2,253,924 bytes (~2.15 MB)** | Compact |

## Preflight Validation (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs storm_imp.glb` — **exit 0**
- `neon_preflight.py --model storm_imp --expected-assemblies 1` — **`all_passed: true`**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`storm_imp`): PASS
  - `exact_extras_model` (`{"model": "storm_imp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (1 scene, 1 node, 1 mesh, 1 material, identity transform): PASS
  - `z_min_zero` (`0.0`): PASS
  - `max_extent_one` (`1.0`): PASS
  - `normals_zero_opposing` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.3559`, `degenerate_faces: 0`): PASS
  - `watertight_manifold` (`NM: 0`, `B: 0`, `inverted_shells: 0`): PASS
  - `zero_same_shell_crossings` (`non_adj: 0`, `shared1v: 0`): PASS
  - `expected_assembly_count` (`contact_components: 1`): PASS
  - `uv_clean` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`): PASS

## Key Sculptural & Material Highlights

1. **Horned Bone Mask & Swept Dark-Purple Quill Mane:** Sculpted curved bone-white horned mask with V-pointed chin, glowing electric-yellow slanted eyes, and a carved razor-sharp black zigzag grin, framed by 12 sweeping striated dark-indigo/purple quills streaming high and left (`-X`).
2. **Billowing Cream Sheepskin Cloak & Storm Flasks:** Lush wind-whipped cream wool shoulder mantle with a knotted black cord tie and 4 sculpted billowing wool lobes replacing the original's bloated bead-sphere spam, paired with a braided black rope belt carrying 3 glossy pearl-silver glass storm flasks (100% OPAQUE PBR with window reflections).
3. **Tuning-Fork Lightning Staff & Electric Arc:** Dark blued-steel diagonal staff gripped in the left bone-clawed hand (`-X`), splitting into twin curved fork prongs enclosing a gleaming brass resonator ring — connected to the raised right bone talons (`+X`) by a crackling emissive electric-yellow lightning arc anchored solidly into 1 single contact assembly.
4. **Tripod Spear-Leg Stance:** Three sinewy striated lavender-violet legs with coiled black rope ankle wrappings, grounded cleanly at `Z = 0.0`.

## Deliverables

- `storm_imp.glb` — Production OPAQUE glTF 2.0 binary
- `build_storm_imp.py` — Deterministic Blender 5.3 `bpy` sculpt, PBR texture painter, preflight runner & Cycles proof-sheet renderer
- `textures/storm_imp_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PNG PBR maps
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
