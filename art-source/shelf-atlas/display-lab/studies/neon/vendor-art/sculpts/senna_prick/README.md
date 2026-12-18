# Senna Prick (`senna_prick`, Gallery `#581` — Charms)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`senna_prick`** (**Senna Prick**, Gallery Source `#581`, home: `charms`, `scenery/attic.glb`, `max_m: 0.631`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`senna_prick.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `6,994` | **`2,608`** | **`-62.71%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_SennaPrick`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,081,728` bytes (`1.03 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,485` | `3,141` / `1,422` (`60` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.812, 0.635, 1.000]` | `[0.942, 0.463, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Charming mischievous botanical charm creature resting on its pointed upside-down lotus flower-bud apex at `Z = 0.000`, facing `-Y` (`+Z` glTF), matching `scenery/attic.glb`'s shelf footprint (`max_m: 0.631`) with a **62.71% triangle reduction** (`6,994` → `2,608` tris).
- **Key Anatomy (`60` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Layered Upside-Down Lotus Bulb (`bulb_core`, `petal_0..5`, `calyx_0..5`):** Plump cream-green-to-raspberry-rose ombre inner flower-bud resting cleanly on `Z = 0.000`, wrapped by `6` overlapping sculpted curved lotus petals and crowned by `6` downward-pointing celadon-mint calyx sepals.
  - **Scalloped Dusty-Rose Capelet & Emerald Brooch (`waist_neck`, `cape_0..5`, `collar_r/l`, `brooch`):** Slender pale-mint botanical stem torso dressed in `6` overlapping scalloped dusty-rose velvet capelet petals and upturned collar lapels clasped prominently at center throat by a faceted square emerald-jade gemstone brooch.
  - **Mischievous Star-Eyed Head & Twin Ribbon-Tied Leaf-Ears (`head`, `tongue`, `ear_r/l`, `bow_r_*`, `bow_l_*`):** Smooth heart-cheeked celadon-mint head tilted playfully onto her left hand, featuring huge obsidian-plum winged almond eyes with blazing 4-pointed neon-magenta star pupils, olive brows, rosy cheek blush, sly curved smirk, and tiny 3D raspberry-pink cheeky tongue; twin silky-arched botanical leaf-tendril ears sweep from the heart-shaped crown part down past the waist, cinched by twin 5-part 3D dusty-rose ribbon bows above plump teardrop leaf tips.
  - **Asymmetric Posed Arms, Pearl Bracelet & 6-Needle Poison Fan (`uarm_r/l`, `farm_r/l`, `hand_r/l`, `bracelet_r`, `finger_r0..3`, `needle_0..5`, `drop_0..5`):** Delicate left hand cradling her tilted cheek; raised right arm encircled by an 8-lobe glossy translucent-look pink pearl wrist bracelet with `4` splayed fingertips radiating a dramatic sunburst fan of **`6` glowing hot-magenta poison needles** tipped with glossy hanging nectar teardrops.
- **Single OPAQUE PBR Material (`M_SennaPrick`, `4 × 1024×1024` PNGs):**
  - Silky pale celadon-mint botanical skin & veined leaves (`roughness 0.40–0.68`), cream-to-berry ombre lotus petals, velvet dusty-rose capelet (`roughness 0.66`), satin ribbon bows (`roughness 0.48`), glossy faceted emerald brooch & pink pearl bracelet (`roughness 0.12–0.36`), and luminous neon-magenta star pupils, poison needles, and nectar droplets (`emissive <= 0.90`).
  - Deterministic disjoint 60-tile UV atlas (`>= 15.4px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,608` triangles, `3,141` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS senna_prick 2608 triangles 60 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `60` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"senna_prick"`
   - `exact_extras_model`: `{"model": "senna_prick", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.662983`, `min_dot_corner = 0.176713`, `0` degenerate faces)
   - `watertight_manifold`: `60` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`senna_prick.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `6,994`-tri `attic.glb` asset.

## Deliverables

- `senna_prick.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_senna_prick.py` — Deterministic Blender 5.3 (`bpy`) build, 60-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/senna_prick_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
