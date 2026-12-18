# Hexbloom (`hexbloom`, Gallery `#377` — Moss & Moon)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`hexbloom`** (**Hexbloom**, Gallery Source `#377`, Category: `Moss & Moon`, home: `metal`, `scenery/loop.glb`, `max_m: 0.575`, `glass_nodes: 0`).

> *"One eye peers from a hood of black petals edged with deep pink."*

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`hexbloom.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,938` | **`1,440`** | **`-50.99%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Hexbloom`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,186,960` bytes (`2.09 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `3,512` / `812` (`46` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.855, 0.389, 1.000]` | `[0.851, 0.392, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Gothic botanical puppet-witch facing straight `-Y` (`+Z` glTF), standing in a wide contrapposto stance on broad 3-petaled dark-leaf feet resting cleanly on `Z = 0.000`, crowned by a crooked arching woody flower-stalk loop reaching `Z = 1.000`, pointing dramatically to `+X` with an elongated magenta-tipped hex-finger while fanning a wide stepped black-petal wing-cape behind its slender bark-bone frame — faithfully matching the `[0.855, 0.389, 1.000]` shelf footprint of `scenery/loop.glb` (`max_m = 0.575`).
- **Key Anatomy (`46` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Shadowed Blossom Head Core & Single Glowing Magenta Eye (`head_core`, `eye_orb`):** Recessed dark-velvet inner calyx cradling one fierce, slanted glowing hot-magenta almond cyclops eye with a razor-sharp black vertical slit pupil peering out from beneath the petal hood.
  - **Arching Top Flower-Stalk Stem (`top_stem`):** Crooked faceted pale bark-bone stem rising from the crown of the hood to `Z = 1.000` and looping cleanly into the upper rear crown.
  - **Drooping Black-Petal Bell-Flower Hood (`hood_petal_0..8`):** Nine overlapping wide diamond-faceted dark charcoal-plum petals arching from the crown and cascading asymmetrically around the face, with dry golden-ochre midrib veins and retro-pixelated deep-pink tips.
  - **Gnarled Bark-Bone Torso, Shoulder Collars & 5-Petal Waist Skirt (`torso`, `collar_r/l`, `skirt_0..4`):** Slender faceted hourglass trunk with sharp sternum ridge, twin pointed dark-petal shoulder mantles, and a flared 5-petal hip tunic combining weathered bark-leaf front petals and dark magenta-tipped side/center petals.
  - **Sweeping Stepped Wing-Like Cape (`cape_0..8`):** Nine tiered overlapping dark charcoal-plum cape blades fanning wide behind the torso and legs in three serrated wing tiers visible from both front and back.
  - **Dramatic Pointing Left Arm & Bent Clawed Right Arm (`arm_l`, `hand_l_index`, `hand_l_thumb/mid/ring`, `arm_r`, `hand_r_claw_0..2`):** Extended bony left arm (`+X`) ending in an elongated vibrant magenta-tipped pointing index claw and three bold curled lower claws; angular bent right arm (`-X`) ending in three splayed crooked witch claws.
  - **Wide-Stance Bark-Bone Legs & 3-Petaled Dark-Leaf Feet (`leg_r/l`, `foot_r_0..2`, `foot_l_0..2`):** Slender gnarled thighs, knobby angular knees, and shins anchored into splayed 3-petal leaf feet flat on `Z = 0.000` with pale bark dorsal tendons and magenta tips.
- **Single OPAQUE PBR Material (`M_Hexbloom`, `4 × 1024×1024` PNGs):**
  - Deep matte-velvet charcoal-plum petals (`roughness 0.42–0.92`) with golden-ochre dry leaf cracks and pixelated deep-pink/magenta borders, weathered pale driftwood-bone bark (`roughness 0.52–0.90`), satin-magenta hex claw tips, and incandescent emissive neon-magenta cyclops eye (`Emission Strength 2.2`).
  - Deterministic disjoint UV atlas across all 46 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"hexbloom"`, `extras: {"model": "hexbloom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS hexbloom 1440 triangles 46 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 46 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.894119`, `min_dot_corner = 0.639556`, `0` degenerate faces).
   - `watertight_manifold`: `46` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`hexbloom.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=1.05m, 75° vFOV, max_m=0.575`) side-by-side vs original `2,938`-tri `loop.glb` asset.

## Deliverables

- `hexbloom.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_hexbloom.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/hexbloom_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
