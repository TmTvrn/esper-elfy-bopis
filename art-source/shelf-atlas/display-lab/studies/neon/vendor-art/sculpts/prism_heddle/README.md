# Prism Heddle (`prism_heddle`, Gallery `#530` — Charms)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`prism_heddle`** (**Prism Heddle**, Gallery Source `#530`, home: `charms`, `scenery/attic.glb`, `max_m: 0.774`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`prism_heddle.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `8,385` | **`2,440`** | **`-70.90%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_PrismHeddle`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,871,264` bytes (`1.78 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `9,040` | `2,837` / `1,310` (`53` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.770, 0.591, 1.000]` | `[0.765, 0.621, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Six-armed prismatic loom-weaver figurine facing straight `-Y` (`+Z` glTF), rising from a sleek flared obsidian-charcoal trumpet pedestal (`Z = 0.000`) to her tall pleated cream-linen crown headdress (`Z = 1.000`), cradling a tilted pale-birch wooden peg loom while weaving glowing rainbow light-threads with all four upper hands — faithfully matching the `[0.770, 0.591, 1.000]` shelf footprint of `scenery/attic.glb` while restoring the iconic rainbow threads missing from the legacy packed mesh.
- **Key Anatomy (`53` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Obsidian Sculptural Column & Flared Trumpet Base (`body_column`):** Smooth dark charcoal-plum porcelain figure with grounded flat pedestal sole on `Z = 0.000`, slender pedestal stem, sculpted hips/shoulders, and swan neck.
  - **Asymmetric Pleated Cream-Linen Draped Gown (`drape_wrap`):** Sculpted diagonal cloth sash wrapping from the right (`+X`) shoulder across the torso and cinched waist, exposing the dark `-X` shoulder and lower obsidian pedestal stem.
  - **Obsidian Head with Glowing 5-Dot Visor (`head_shell`), Flared Linen Crown (`headdress_crown`), Braided Black Cord (`headdress_cord`) & Open-Front Veil (`veil_drape`):** Seamlessly UV-mapped head (`U = 0.50` centered `-Y`) featuring a bronzed visor band lit by 5 crisp luminous golden-white orb lights, topped by a wide pleated linen crown cinched with a twisted jet-black cord and framed by an open-front draping linen headscarf.
  - **6 Slender Obsidian Arms & 6 Ivory Wrist Bangles (`arm_u_l/r`, `arm_m_l/r`, `arm_l_l/r`, `bangle_0..5`):** Upper and mid arm pairs sweep wide in delicate pinching gestures wearing smooth cream-ivory wrist bangles, while the lower arm pair firmly cradles the wooden peg loom rails.
  - **Tilted Pale-Birch Wooden Peg Loom (`loom_frame`, `peg_0..15`):** Watertight rectangular birch loom frame angled toward the viewer and studded with 16 upright wooden pegs (4 per rail).
  - **18 Luminous 3D Rainbow Light-Threads (`thread_0..11`, `loom_strand_0..5`):** 12 sleek iridescent prism filaments fanning from all 4 raised pinching fingertips down onto the loom rails (magenta, violet, cyan, emerald, lime, gold, orange, crimson, indigo) plus 6 woven crisscross rainbow warp & weft strands stretched tightly across the open loom interior.
- **Single OPAQUE PBR Material (`M_PrismHeddle`, `4 × 1024×1024` PNGs):**
  - Satin charcoal-plum obsidian (`roughness 0.24–0.56`, subtle `0.12` metallic sheen), matte warm cream pleated linen (`roughness 0.70–0.94`), twisted jet-black cord, lustrous ivory bangles (`roughness 0.18–0.42`), warm pale birch wood grain (`roughness 0.42–0.78`), and glowing iridescent rainbow light-threads + 5-dot visor orbs (`Emission Strength 1.50`).
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"prism_heddle"`, `extras: {"model": "prism_heddle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS prism_heddle 2440 triangles 53 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 53 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.703749`, `min_dot_corner = 0.196551`, `0` degenerate faces).
   - `watertight_manifold`: `53` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`prism_heddle.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `8,385`-tri `attic.glb` asset.

## Deliverables

- `prism_heddle.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_prism_heddle.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/prism_heddle_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
