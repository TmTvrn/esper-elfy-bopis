# Orbitot (`orbitot`) — Neon Vendor-Art Sculpt

- **Model ID:** `orbitot` (**Orbitot**, Gallery Source `#116`, *Moon Buddies*, `scenery/collectibles.glb`)
- **Tagline:** *"Orange eyes flank a clear dome on a white pedestal robot"*
- **Study:** `neon-vendor-sculpts`
- **Replaces:** `orbitot` (5,236 tris) + `orbitot_shell` (560 tris) = **5,796 combined tris** -> collapsed into **1 single OPAQUE PBR mesh**
- **Material:** 1 OPAQUE PBR material (`M_Orbitot`) with 4 × 1024×1024 embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`)

## Summary Metrics (Re-imported GLB)

| Metric | Original (`collectibles.glb`) | New Sculpt (`orbitot.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 5,796 (5,236 + 560 shell) | **3,360** | **-42.03%** |
| Raw glTF Vertices | 6,051 (5,646 + 405) | **2,343** | -61.28% |
| Welded Vertices (`1e-5`) | — | **1,726** (32 manifold shells) | — |
| Contact Assemblies | 2 nodes (body + shell) | **1** (single OPAQUE node) | Consolidated |
| Dimensions (Blender W×D×H) | `0.7455 × 0.7300 × 1.0000` | **`0.7713 × 0.7004 × 1.0000`** | Faithful footprint |
| Materials / Alpha Mode | Includes transparent shell | **1 / `OPAQUE`** | 100% OPAQUE PBR |
| File Size | — | **792,688 bytes (~774 KB)** | Compact |

## Preflight Validation (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs orbitot.glb` — **exit 0**
- `neon_preflight.py --model orbitot --expected-assemblies 1` — **`all_passed: true`**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`orbitot`): PASS
  - `exact_extras_model` (`{"model": "orbitot", "study": "neon-vendor-sculpts", "expected_assemblies": 1, "replaces_transparent_shell": true, "replaces_shell_id": "orbitot_shell"}`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (1 scene, 1 node, 1 mesh, 1 material, identity transform): PASS
  - `z_min_zero` (`0.0`): PASS
  - `max_extent_one` (`1.0`): PASS
  - `normals_zero_opposing` (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.3873`, `degenerate_faces: 0`): PASS
  - `watertight_manifold` (`NM: 0`, `B: 0`, `inverted_shells: 0`): PASS
  - `zero_same_shell_crossings` (`non_adj: 0`, `shared1v: 0`): PASS
  - `expected_assembly_count` (`contact_components: 1`): PASS
  - `uv_clean` (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`): PASS

## Key Sculptural & Material Highlights

1. **Stylized OPAQUE Clear Smoked-Glass Space Dome:** Smooth parabolic-hemisphere dome framed by a mirror-chrome bezel ring, painted in 100% OPAQUE PBR with translucent-illusion smoked glass depth, crisp curved white studio-window specular reflections, and a centered luminous golden-orange helical filament coil topped by a chrome interior bell cap finial and base cylinder.
2. **Mid-Century Atomic Enamel Body & Pedestal:** Silky smooth revolved cream-white gloss enamel egg body decorated with six tall alternating tangerine-orange and avocado-olive scalloped teardrop petals, a sweeping tangerine upper brow yoke, and two crisp avocado-olive 8-ray atomic starburst cheek decals — perched on a sleek chrome hourglass stem and concentric cream/orange/olive retro pedestal base.
3. **Flanking Orange Star-Pupil Eyes & Chrome Toothy Grin:** Twin angled chrome eye stalks emerging from chrome brow sockets, topped with glossy glowing orange eyeball spheres, chrome equatorial collars, and razor-sharp 4-pointed black atomic-star pupils above a wide chrome-bezeled crescent grin with 6 gleaming metallic fang teeth.
4. **Articulated Chrome Pincer Arms:** Bent chrome tubular arms emerging from glossy tangerine shoulder socket rings, terminating in chrome wrist collars and wide C-shaped chrome pincer claws.

## Deliverables

- `orbitot.glb` — Production OPAQUE glTF 2.0 binary
- `build_orbitot.py` — Deterministic Blender 5.3 `bpy` sculpt, PBR texture painter, preflight runner & Cycles proof-sheet renderer
- `textures/orbitot_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PNG PBR maps
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
