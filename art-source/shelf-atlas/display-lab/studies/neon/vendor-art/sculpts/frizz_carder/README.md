# Frizz Carder (`frizz_carder`, Gallery `#522` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`frizz_carder`** (**Frizz Carder**, Gallery Source `#522`, home: `relay`, `scenery/loop.glb`, `max_m: 0.636`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`frizz_carder.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `9,266` | **`3,108`** | **`-66.46%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_FrizzCarder`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,526,436` bytes (`2.41 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `9,901` | `4,424` / `1,732` (`93` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.852, 0.582, 1.000]` | `[0.869, 0.462, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Static-charged spiky lavender imp leaping joyfully forward (`-Y` Blender / `+Z` glTF) brandishing twin copper wool-carding combs, matching `scenery/loop.glb`'s `[0.852, 0.582, 1.000]` shelf footprint (`max_m: 0.636`) with a **66.46% triangle reduction**.
- **Key Anatomy (`93` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Wide Expressive Lavender Imp Head, Huge Glowing Cyan Eyes & Zig-Zag Grin (`head`, `eye_r`, `eye_l`):** Playfully tilted rounded imp head featuring two oversized luminous electric-cyan oval eyes framed in dark-violet sockets and a bold cheek-to-cheek dark-plum electric zig-zag grin (`\/\/\/\/`).
  - **48 Radial Static-Charged Quills (`quill_0..47`):** `32` starburst crown, cheek, and nape quills forming a dramatic hedgehog-static halo (defining `Z = 1.000`), plus `16` dorsal back quills bursting outward behind the vest — all transitioning from lavender roots to bright snow-white shafts with subtle electric-cyan static tips.
  - **Ribbed Tangerine Corduroy Vest & Accents (`vest`, `collar_r/l`, `toggle_bar`, `pendant`):** Flared sleeveless corduroy vest with wide popped upturned collar lapels, tailored open V-neck front split, horizontal antique-brass/wood toggle clasp, and shiny metallic copper bead pendant.
  - **Outstretched Arms, Articulated Hopping Legs, 4 Glossy Orange Bangles & Bulbous 2-Toed Feet (`arm_r/l`, `hand_r/l`, `thigh_r/l`, `shin_r/l`, `cuff_wr/wl/ar/al`, `foot_r/l`, `toe_r0/r1/l0/l1`):** Slender lavender limbs with warm magenta-pink shoulder/hip blush, four chunky double-grooved glossy tangerine bangles, articulated pinch-free frog-hop knees, and faithfully preserved plump split 2-toed bulbous mitten feet grounded cleanly at `Z = 0.000`.
  - **Twin Burnished Copper Wool-Carding Combs (`comb_r/l_handle`, `comb_r/l_bar`, `tine_r0..6`, `tine_l0..6`):** Turned copper handles with rounded pommels, beveled cross-bars, and `14` sharp metallic copper prongs tipped with crackling electric-cyan static glow.
- **Single OPAQUE PBR Material (`M_FrizzCarder`, `4 × 1024×1024` PNGs):**
  - Deterministic disjoint 93-tile UV atlas (`>= 14px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`3,108` triangles, `4,424` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS frizz_carder 3108 triangles 93 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `93` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"frizz_carder"`
   - `exact_extras_model`: `{"model": "frizz_carder", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.753159`, `min_dot_corner = 0.035133`, `0` degenerate faces)
   - `watertight_manifold`: `93` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`frizz_carder.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `9,266`-tri `loop.glb` asset.

## Deliverables

- `frizz_carder.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_frizz_carder.py` — Deterministic Blender 5.3 (`bpy`) build, 93-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/frizz_carder_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
