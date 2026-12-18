# Antennarch (`antennarch`, Gallery `#337` — Marionettes)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`antennarch`** (**Antennarch**, Gallery Source `#337`, home: `marionettes`, `scenery/attic.glb`, `max_m: 0.577`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`antennarch.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,198` | **`1,380`** | **`-56.85%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Antennarch`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,635,740` bytes (`1.56 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,937` | `3,521` / `782` (`46` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.841, 0.405, 1.000]` | `[0.853, 0.257, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Regal origami-faceted marionette monarch facing straight `-Y` (`+Z` glTF), poised delicately on crossed pointed needle-legs resting on `Z = 0.000`, crowned by a wide parchment saucer dome radiating nine glowing violet crystal-tipped antennas, framing a dark plum visor with seven graduated glowing violet eyes, tiered burgundy-and-parchment cloak wings, royal purple front tabard, and huge splayed puppeteer claw hands — closely matching the `[0.841, 0.405, 1.000]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`46` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Parabolic Saucer Dome, Dark Plum Visor & 7 Glowing Eyes (`head_dome`, `head_face`, `eye_0..6`):** Flat-shaded aged ivory-parchment dome with radiating dark ink origami seams over a tapered deep-plum visor embedded with seven graduated glossy violet-magenta glowing orbs in a crisp V-arc.
  - **9 Radiating Crystal-Tipped Crown Antennas (`ant_0..8`):** Nine slender weathered plum-and-parchment spires fanning symmetrically from `-64°` to `+64°`, each integrated cleanly with a faceted glowing violet-magenta diamond crystal orb at the tip.
  - **Layered Origami Torso, Pauldrons, Faulds & Royal Tabard (`neck`, `torso`, `collar_r/l`, `pauldron_r/l`, `fauld_r/l`, `tabard`):** Pinched angular plum cuirass with aged-ivory V-chevron collar trim, upturned winged neck collars, flared origami pauldrons and hip faulds, and a vibrant royal violet front tabard framed by weathered parchment borders.
  - **Billowing Tiered Origami Cloak (`cloak_r`, `cloak_l`, `cloak_back`):** Three convex flat-shaded burgundy-plum wing panels flaring left, right, and rear, accented by twin bold horizontal aged-parchment hem and mid-tier trim bands.
  - **Theatrical Puppeteer Arms & 8 Ivory-Cuffed Claw Fingers (`arm_r/l`, `hand_r/l`, `fin_r0..3`, `fin_l0..3`):** Slender cuffed marionette arms opening into giant angular palms with eight articulated multi-segment claw fingers ringed with aged ivory knuckle cuffs (right hand raised high in a curled grasp, left hand fanned wide downward).
  - **Crossed Pointed Marionette Needle-Legs & Cuffs (`leg_r/l`, `cuff_r/l`):** Slender tapered plum stilt-legs wrapped with bold angular parchment knee cuffs and parchment boot tips resting cleanly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Antennarch`, `4 × 1024×1024` PNGs):**
  - Distressed aged ivory-parchment cardstock/wood (`roughness 0.68–0.94`), antique dusty burgundy-plum matte wood (`roughness 0.62–0.90`), regal amethyst-violet tabard cloth with weathered patina flecks, and glossy luminous violet-magenta emissive eyes and crown crystal orbs (`roughness 0.08–0.12`, `Emission Strength 1.9`).
  - Deterministic disjoint UV atlas across all 46 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"antennarch"`, `extras: {"model": "antennarch", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS antennarch 1380 triangles 46 outward shells`** (`0` opposing corner normals, `0` open/non-manifold edges, consistent outward shell and cap winding across all 46 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.934099`, `min_dot_corner = 0.67254`, `0` degenerate faces).
   - `watertight_manifold`: `46` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`antennarch.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,198`-tri `attic.glb` asset.

## Deliverables

- `antennarch.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_antennarch.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/antennarch_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
