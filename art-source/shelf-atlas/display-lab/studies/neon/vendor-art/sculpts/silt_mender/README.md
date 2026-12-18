# Silt Mender (`silt_mender`, Gallery `#551` — Front27)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`silt_mender`** (**Silt Mender**, Gallery Source `#551`, home: `front27`, `scenery/station.glb`, `max_m: 0.824`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`silt_mender.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,238` | **`2,038`** | **`-51.91%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_SiltMender`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,813,620` bytes (`2.68 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,084` / `1,091` (`37` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.531, 0.763]` | `[1.000, 0.606, 0.806]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Squat quadruped river-clay artisan facing straight `-Y` (`+Z` glTF), standing solidly on four stumpy rope-bound legs at `Z = 0.000`, crowned with a tilted conical woven bamboo/straw rain hat (`sugegasa`), wearing a draped frayed burlap apron with a sewn square patch, waving a plump two-lobed clay mitten hand skyward (`+X`), and pouring a glossy parabolic ribbon of golden-ochre wet silt off a dark weathered wood trowel onto a hand-molded three-brick silt stack resting cleanly on `Z = 0.000` — faithfully matching the wide shelf presence and `max_m = 0.824` footprint of `scenery/station.glb`.
- **Key Anatomy (`37` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Wet-Clay Body & Expressive Face (`body_orb`, `eye_r/l`):** Plump damp river-clay head-torso dome (`U = 0.50` dead-center `-Y`) with sculpted chin/brow contours, deep wide solemn downturned frown mouth, and two protruding glossy off-white pearl bead eyes.
  - **Tilted Conical Woven Straw Hat (`hat_cone`, `hat_rim`, `hat_knot_band`, `hat_topknot`):** Wide-angled concentric bamboo/reed rain hat perched back at a `-11°` X / `-16°` Y tilt so the entire face and eyes read cleanly, encircled by a braided straw rim roll and topped with a tied bundled straw stalk.
  - **Frayed Burlap Apron & Braided Neck Cords (`apron_cloth`, `apron_patch`, `strap_r/l`):** Watertight curved oatmeal sackcloth apron draped cleanly outside the belly with frayed bottom hem streaks, golden silt smudges, twin braided hemp shoulder cords, and a raised darker-tan whip-stitched square patch.
  - **Four Rope-Bound Legs (`leg_fr/fl/br/bl`, `wrap_fr/fl/br/bl`):** Four splayed stumpy wet-clay legs planted flat on `Z = 0.000` with cloven toe creases and thick coiled hemp rope ankle wraps.
  - **Silt-Splattered Right Arm & Weathered Wood Trowel (`arm_r`, `hand_r`, `finger_r0..2`, `trowel_handle`, `trowel_blade`):** Heavy muscular clay right arm dusted with wet golden silt, curling three chunky clay fingers around the handle of a dark wet-stained wooden mortar paddle slathered with fresh silt at its pouring lip.
  - **Raised Waving Left Arm & Split Clay Mitten (`arm_l`, `mitten_l_palm`, `mitten_l_inner`, `mitten_l_outer`):** Sweeping raised clay arm terminating in Silt Mender's signature plump two-lobed cleft clay mitten hand.
  - **Connected Pouring Silt Stream, Splash Crests & 3-Brick Stack (`silt_blob_blade`, `silt_stream`, `silt_splash_a/b`, `brick_bot/mid/top`):** Viscous golden-ochre silt pooling on the trowel lip, arcing cleanly into the top brick with two physically rooted liquid splash crests (zero floating droplets) atop three hand-patted pillowy silt bricks resting flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_SiltMender`, `4 × 1024×1024` PNGs):**
  - Damp sculpted umber river clay (`roughness 0.18–0.60`), glossy ivory bead eyes (`roughness 0.10–0.24`), matte concentric woven bamboo straw & coiled hemp (`roughness 0.62–0.94`), coarse woven burlap (`roughness 0.48–0.96`), weathered wet timber (`roughness 0.42–0.78`), and glossy caramelized golden-ochre wet silt (`roughness 0.10–0.30`).
  - Deterministic disjoint UV atlas across all 37 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"silt_mender"`, `extras: {"model": "silt_mender", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS silt_mender 2038 triangles 37 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 37 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.793180`, `min_dot_corner = 0.505572`, `0` degenerate faces).
   - `watertight_manifold`: `37` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`silt_mender.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.824`) side-by-side vs original `4,238`-tri `station.glb` asset.

## Deliverables

- `silt_mender.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_silt_mender.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/silt_mender_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
