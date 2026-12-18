# Bijou Elytra (`bijou_elytra`, Gallery `#665` — Charms)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`bijou_elytra`** (**Bijou Elytra**, Gallery Source `#665`, home: `charms`, `scenery/attic.glb`, `max_m: 0.688`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`bijou_elytra.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw)** | `8,579` | **`2,760`** | **`-67.83%` (`-5,819` tris)** |
| **Materials / Draw Calls** | Packed multi-region mesh | **`1` (`M_BijouElytra`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,876,020` bytes (`1.79 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,622` | `3,284` / `1,458` (`41` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.666, 0.340, 1.000]` | **`[0.635, 0.272, 1.000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Playful, sassy 4-armed iridescent beetle-fairy fashionista facing straight `-Y` (`+Z` glTF) standing on one chunky white platform lug-sole combat boot with her opposite magenta-tights leg kicked playfully back, matching the exact `[0.666, 0.340, 1.000]` silhouette and `max_m: 0.688` Charms shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`41` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Sassy Orchid-Purple Head & Iridescent Beetle-Elytra Bob (`head`, `hair_l/r/back`, `ant_l/r`, `ant_orb_l/r`):** Expressive stylized anime doll head with bright glowing aqua-cyan eyes, thick winged black lashes, rosy blush, and cheeky open fang-and-pink-tongue grin, framed unobstructed by glossy metallic gold-to-emerald segmented beetle-elytra bob hair and twin curving purple antennae tipped with glowing honey-amber orbs.
  - **Black Ribbon Choker & Amber Brooch (`choker`, `choker_gem`):** Sleek black throat collar accented with a glowing golden-amber gem.
  - **Chunky Off-Shoulder Cream Cable-Knit Cropped Sweater & 4 Puffy Sleeves (`sweater_body`, `sweater_collar`, `sleeve_ul/ur/ll/lr`, `hand_cheek/kiss/hip_l/hip_r`):** Exposes her orchid-purple shoulders and bust above a rolled off-shoulder cable-knit collar with **4 chunky balloon sleeves & 4 purple arms** — upper-right hand resting playfully on cheek, upper-left hand blowing a kiss, and both lower hands resting sassily on her hips.
  - **4 Pearlescent Veined Fairy Wings & Amber-Orb Tail (`wing_ul/ur/ll/lr`, `tail`, `tail_orb`):** Two pairs of shimmering OPAQUE veined insect wings fanning out behind her back and a curving purple tail tipped with a large glowing amber orb on viewer's left.
  - **Glossy Black Leather Shorts, Satin Magenta Tights & Chunky White Platform Boots (`shorts`, `leg_stand`, `thigh_kick`, `calf_kick`, `boot_shaft_s/k`, `boot_foot_s/k`):** Fitted black leather high-waisted shorts with silver front button, vibrant glossy magenta-fuchsia tights with playfully kicked-up bent knee, and chunky white lace-up platform lug-sole combat boots (standing boot flat on `Z = 0.000`).
  - **Diagonal Stream of 5 Graduated Glossy Hot-Pink Hearts (`heart_0..4`, `heart_trail`):** Five plump 3D parametric Valentine hearts graduating in size up-right from her upturned blowing-kiss palm, linked cleanly by a delicate shimmering pink magic kiss-thread so the entire sculpt forms **1 single connected contact assembly (`expected_assemblies == 1`)**.
- **Single OPAQUE PBR Material (`M_BijouElytra`, `4 × 1024×1024` PNGs):**
  - Metallic iridescent beetle-chitin bob (`metallic 0.80`, `roughness 0.12–0.28`), soft matte ribbed cable-knit wool (`roughness 0.88`), glossy black leather shorts (`roughness 0.24`), satin magenta tights (`roughness 0.30`), crisp white laced combat boots (`roughness 0.44`), shimmering pearlescent veined wings (`roughness 0.14`, `metallic 0.38`), and glowing honey-amber orbs, cyan eyes & glossy hot-pink hearts (`emissive`).
  - Deterministic 41-island disjoint UV atlas with **`>=14.3px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,760` triangles, `3,284` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS bijou_elytra 2760 triangles 41 outward shells`** (**ZERO** inconsistent, open, or non-manifold edges across all 41 shells including all 5 sculpted 3D hearts, 4 fairy wings, 4 balloon sleeves, and chunky platform boots).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"bijou_elytra"`, `exact_extras_model`: `{"model": "bijou_elytra", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`.
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material.
   - `z_min_zero` & `max_extent_one`: `bbox_min = [-0.317431, -0.136154, 0.0]`, `dims = [0.634862, 0.272307, 1.0]`.
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.610228`, `min_dot_corner = 0.351397`, `0` degenerate faces).
   - `watertight_manifold`: `41` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `1 / 1` connected contact assembly.
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`bijou_elytra.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`max_m = 0.688m`, `Z = 0.95m`, `75° vFOV`, `2.0m`) vs original `8,579`-tri `attic.glb` asset.

## Deliverables

- `bijou_elytra.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_bijou_elytra.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/bijou_elytra_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
