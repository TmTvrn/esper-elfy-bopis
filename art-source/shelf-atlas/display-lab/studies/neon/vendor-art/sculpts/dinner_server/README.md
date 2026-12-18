# Dinner Server (`dinner_server`, Gallery `#323` — Bake)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`dinner_server`** (**Dinner Server**, Gallery Source `#323`, home: `bake`, `scenery/attic.glb`, `max_m: 0.881`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`dinner_server.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,490` | **`1,332`** | **`-46.51%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_DinnerServer`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,863,308` bytes (`1.78 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,474` | `2,548` / `742` (`39` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.618, 0.460, 1.000]` | `[0.755, 0.386, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Gracious bowing porcelain-and-copper chafing-dish automaton butler facing canonical `-Y` (`+Z` glTF), crowned by a faceted cloche serving dome and hexagonal copper pull-ring handle, stacked across four incandescent amber-orange dish-warmer tiers, and balanced over a four-plate articulated lotus-painted apron tapering to a crisp shield point resting on `Z = 0.000` — fixing the original `attic.glb` asset's floating head into a single unified mechanical contact assembly at exact `max_m = 0.881m` shelf scale.
- **Key Anatomy (`39` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Bowing Porcelain Cloche Head & Pull-Ring (`cloche_dome`, `ring_stem`, `cloche_ring`):** 10-sided faceted aged parchment-porcelain bell dome tilted forward (`26°` bow, `-4.5°` polite head tilt) with a dark recessed curved horizontal visor eye-slit, symmetrical terracotta heraldic lotus crests, muted sage border bands, oxidized copper rim collar, and a chunky open-hole hexagonal copper serving-lid pull-ring reaching `Z = 1.000`.
  - **Four Stacked Glowing Chafing-Dish Torso Tiers & Orbs (`tier_0..3`, `orb_0..3`):** Four progressively broadening faceted saucer tiers with flared lotus-painted cream porcelain skirts, raised oxidized copper lips, recessed glowing amber-orange hearth interiors, and four centered glowing peach-gold front dish-orbs set in dark copper bezel rings.
  - **Internal Copper Spine Core & Porcelain Shoulder Yoke (`torso_core`, `shoulder_yoke`):** Continuous dark oxidized-copper mechanical spine column and faceted cream-porcelain upper-back shoulder housing anchoring the apron, all four dish tiers, the cloche dome, and both arms into 1 rigid assembly.
  - **Articulated 4-Plate Hanging Apron, Copper Clasps & Terracotta Hip Tassets (`apron_main`, `clasp_r0..3/l0..3`, `tasset_r/l_up/lo`):** Terraced 6-sided hanging shield apron with four stepped overlapping cream porcelain lames, sage margin stripes, four stacked terracotta lotus crests, dark burnished copper-brown paneled back, eight chunky copper side-hinge clasps, and four layered pointed terracotta-and-sage hip tasset blades.
  - **Articulated Mechanical Butler Arms (`shoulder_r/l`, `upper_arm_r/l`, `elbow_r/l`, `forearm_r/l`, `hand_r`, `wrist_l`, `palm_l`, `thumb_l`, `fingers_l`):** Riveted hexagonal copper shoulder and elbow drums joining tapered cream-porcelain limbs with copper cuffs and terracotta forearm chevrons; right arm folded politely across the waist with sculpted finger grooves, left arm extended outward in an inviting open-palm presenting gesture with distinct upturned thumb and gently cupped fingers.
- **Single OPAQUE PBR Material (`M_DinnerServer`, `4 × 1024×1024` PNGs):**
  - Warm antique parchment-ivory porcelain enamel with sepia crazing patina (`roughness 0.44–0.78`), muted sage-olive trim, bold terracotta-vermilion folk lotus motifs, hammered oxidized copper hardware (`metallic 0.70–0.94`, `roughness 0.18–0.58`) with riveted joint caps, and warm incandescent amber/peach hearth bowls & orbs (`Emission Strength 1.8`).
  - Deterministic disjoint UV atlas across all 39 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"dinner_server"`, `extras: {"model": "dinner_server", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS dinner_server 1332 triangles 39 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 39 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.831105`, `min_dot_corner = 0.291583`, `0` degenerate faces).
   - `watertight_manifold`: `39` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`dinner_server.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`max_m=0.881m`, `Z=0.95m`, `75° vFOV`, `2.0m`) side-by-side vs original `2,490`-tri `attic.glb` asset.

## Deliverables

- `dinner_server.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_dinner_server.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/dinner_server_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
