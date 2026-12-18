# Dahl Ironbloom (`jet_knuckle`) — Neon Vendor-Art Sculpt

- **Model ID:** `jet_knuckle` (**Dahl Ironbloom**, Gallery Source `#76`, *Heroes*, `scenery/loop.glb`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_JetKnuckle`) with 4 × 1024×1024 embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`)

## Summary Metrics (Re-imported GLB)

| Metric | Original (`loop.glb`) | New Sculpt (`jet_knuckle.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 9,159 | **3,322** | **-63.73%** |
| Raw glTF Vertices | 9,431 | **2,648** | -71.92% |
| Welded Vertices (`1e-5`) | — | **1,765** (54 manifold shells) | — |
| Contact Assemblies | — | **1** (100% solid contact) | Clean |
| Dimensions (Blender W×D×H) | `0.8773 × 0.3897 × 1.0000` | **`0.8828 × 0.3280 × 1.0000`** | Faithful height & stance |
| Materials / Alpha Mode | — | **1 / `OPAQUE`** | 100% OPAQUE PBR |
| File Size | — | **2,158,960 bytes (~2.06 MB)** | Compact |

## Preflight Validation (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs jet_knuckle.glb` — **exit 0**
- `neon_preflight.py --model jet_knuckle --expected-assemblies 1` — **`all_passed: true`**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`jet_knuckle`): PASS
  - `exact_extras_model` (`{"model": "jet_knuckle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (1 scene, 1 node, 1 mesh, 1 material, identity transform): PASS
  - `z_min_zero` (`0.0`): PASS
  - `max_extent_one` (`1.0`): PASS
  - `normals_zero_opposing` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.2180`, `degenerate_faces: 0`): PASS
  - `watertight_manifold` (`NM: 0`, `B: 0`, `inverted_shells: 0`): PASS
  - `zero_same_shell_crossings` (`non_adj: 0`, `shared1v: 0`): PASS
  - `expected_assembly_count` (`contact_components: 1`): PASS
  - `uv_clean` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`): PASS

## Key Sculptural & Material Highlights

1. **Jet-Knuckle Power Gauntlet (`-X`):** Heavy gunmetal and bronze-piston hydraulic gauntlet housing an armored cobalt fist, equipped with 3 rear cylindrical rocket thrusters, 3 emissive cyan-white plasma exhaust plumes, and 2 glowing electric-blue shockwave energy rings anchored cleanly into 1 solid contact assembly.
2. **Expressive Alien Brawler Head:** Deep cobalt-blue face painted with glowing fiery-orange slanted eyes, sharp white cheek war-paint stripes, and a toothy grin, framed by curved dark navy horns and a tall swept-back snow-white spiky mohawk crest.
3. **Bomber Jacket & Athletic Silhouette:** Cropped vibrant safety-orange puffer bomber jacket with chest flap pocket, plush cream shearling collar, and white-striped cobalt shoulders over a cinched matte-black bodysuit, paired with a hydraulic right forearm gauntlet and beckoning cobalt taunt hand (`+X`).
4. **Tactical Legs & Claw Boots:** Wide athletic power-stance charcoal cargo pants with outer thigh pockets, safety-orange armored kneepads, and grounded combat boots with fitted safety-orange lugged soles and 3 armored orange toe claws per boot.

## Deliverables

- `jet_knuckle.glb` — Production OPAQUE glTF 2.0 binary
- `build_jet_knuckle.py` — Deterministic Blender 5.3 `bpy` sculpt, PBR texture painter, preflight runner & Cycles proof-sheet renderer
- `textures/jet_knuckle_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PNG PBR maps
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
