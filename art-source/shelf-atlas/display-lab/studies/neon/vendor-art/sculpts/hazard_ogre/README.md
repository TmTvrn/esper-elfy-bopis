# Snorkmaw (`hazard_ogre`) — Neon Vendor-Art Sculpt

- **Model ID:** `hazard_ogre` (**Snorkmaw**, Gallery Source `#18`, figure, *Build & Rescue*)
- **Tagline:** *"Twin curved vents and yellow caution bands echo a work crew"*
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_HazardOgre`) with 4 × 1024×1024 embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`)

## Summary Metrics (Re-imported GLB)

| Metric | Original (`station.glb`) | New Sculpt (`hazard_ogre.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 13,281 | **3,204** | **-75.88%** |
| Raw glTF Vertices | 14,390 | **2,770** | -80.75% |
| Welded Vertices (`1e-5`) | — | **1,696** (49 manifold shells) | — |
| Contact Assemblies | Disconnected (floating smoke puffs) | **1** (100% solid contact) | Fixed |
| Dimensions (Blender W×D×H) | `0.8681 × 0.6099 × 1.0000` | **`0.8903 × 0.6169 × 1.0000`** | Faithful footprint |
| Materials / Alpha Mode | — | **1 / `OPAQUE`** | Clean |
| File Size | — | **2,462,908 bytes (~2.35 MB)** | Compact |

## Preflight Validation (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs hazard_ogre.glb` — **exit 0**
- `neon_preflight.py --model hazard_ogre --expected-assemblies 1` — **`all_passed: true`**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`hazard_ogre`): PASS
  - `exact_extras_model` (`{"model": "hazard_ogre", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (1 scene, 1 node, 1 mesh, 1 material, identity transform): PASS
  - `z_min_zero` (`0.0`): PASS
  - `max_extent_one` (`1.0`): PASS
  - `normals_zero_opposing` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.2566`, `degenerate_faces: 0`): PASS
  - `watertight_manifold` (`NM: 0`, `B: 0`, `inverted_shells: 0`): PASS
  - `zero_same_shell_crossings` (`non_adj: 0`, `shared1v: 0`): PASS
  - `expected_assembly_count` (`contact_components: 1`): PASS
  - `uv_clean` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`): PASS

## Key Sculptural & Material Highlights

1. **Twin Curved Industrial Exhaust/Snorkel Vents:** Conical yellow/black caution-block riveted base collars anchored into the upper back, curved corrugated olive-gunmetal pipes, chunky bright safety-yellow flared nozzle collars, and recessed dark louvered metallic intake grilles.
2. **Caution-Striped Pauldrons & Riveted Harness:** Broad curved shoulder armor plates featuring crisp diagonal safety-yellow and charcoal-black caution bands with brushed gunmetal riveted borders, paired with twin vertical riveted gunmetal shoulder straps and an upper-back mounting plate.
3. **Snorkmaw Silhouette & Face:** Broad hunched mottled chartreuse-olive torso, heavy overhanging rocky-brown scowling brow ridge, glowing amber-yellow slit eyes, deep crimson open maw, massive khaki-tan protruding underbite chin/jaw, and four sharp ivory conical tusks.
4. **Work-Crew Stance:** Raised beckoning weathered grey-brown left claw (`-X`), beefy grounded gorilla-knuckle right support arm (`+X`), and wide crouched 4-toe feet matching `hazard_ogre.jpg` and the `station.glb` shelf pose.

## Deliverables

- `hazard_ogre.glb` — Production OPAQUE glTF 2.0 binary
- `build_hazard_ogre.py` — Deterministic Blender 5.3 `bpy` sculpt, PBR texture painter, preflight runner & Cycles proof-sheet renderer
- `textures/hazard_ogre_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PNG PBR maps
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
