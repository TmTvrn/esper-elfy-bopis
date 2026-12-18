# Mudmaw (`mudmaw`, Gallery `#262` — Goo)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`mudmaw`** (**Mudmaw**, Gallery Source `#262`, home: `goo`, `scenery/station.glb`, `max_m: 0.623`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`mudmaw.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,856` | **`1,818`** | **`-52.85%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Mudmaw`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,906,996` bytes (`2.77 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `5,510` | `4,238` / `991` (`41` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.811, 0.905]` | `[1.000, 0.790, 0.916]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Chunky flat-faceted hand-painted toad-ogre figurine facing straight `-Y` (`+Z` glTF), planted wide on squat legs and eight flat crimson-tipped toes resting strictly on `Z = 0.000`, raising both four-fingered clawed hands (left arm raised triumphantly higher than the bent right arm), displaying a huge vivid hot-magenta swirled belly topped with oozing golden-ochre mud drips beneath a wide toothy crimson grin, twin crimson-swirl puffed cheeks, buttery yellow `X`-button eyes, and six blocky crimson-tipped dorsal crest spikes — closely matching the `[1.000, 0.811, 0.905]` shelf footprint of `scenery/station.glb`.
- **Key Anatomy (`41` Watertight Outward Faceted Shells, `1` Connected Contact Assembly):**
  - **Bulbous Toad-Ogre Body & Head (`body_core`):** Flat-faceted pear-shaped toad torso/head (`U = 0.50` dead-center `-Y`) featuring a huge vivid hot-magenta swirled belly, oozing golden-ochre mud drips cascading from beneath the lower lip, and earthy mottled olive-ochre flanks/back with brick-crimson spots.
  - **Puffed Swirl Cheeks, X-Button Eyes & Brows (`cheek_r/l`, `eye_r/l`, `brow_r/l`):** Twin bulbous golden-ochre cheeks painted with bold crimson Archimedean spirals, bulging buttery-yellow eyes marked with crisp dark mahogany `X` strokes, and arched olive-ochre brow ridges.
  - **Wide Toothy Grin (`mouth_cavity`, `lip_upper`, `lip_lower`, `teeth_row`):** Chunky sculpted crimson upper and lower lips curving into a joyful smirk over a dark recessed mouth backing and a protruding curved arch of six weathered blocky parchment-ivory teeth.
  - **6 Chunky Dorsal Crest Spikes (`crest_0..5`):** Broad faceted olive-to-crimson pyramid ridges crowning the head, flanking the shoulders, and stepping down the hunched rear spine.
  - **Squat Toad Legs, Flat Feet & 8 Splayed Toes (`leg_r/l`, `foot_r/l`, `toe_r_0..3`, `toe_l_0..3`):** Muscular wide-planted toad thighs/ankles anchored into flat foot pads and eight chunky flat-bottomed brick-crimson-tipped toes resting strictly on `Z = 0.000`.
  - **Asymmetrical Raised Arms & 8 Curved Clawed Fingers (`arm_r/l`, `hand_r/l`, `finger_r_0..3`, `finger_l_0..3`):** Bent right arm (`-X`) and higher-raised left arm (`+X`) ending in broad faceted palms and eight curled crimson-tipped fingers.
- **Single OPAQUE PBR Material (`M_Mudmaw`, `4 × 1024×1024` PNGs):**
  - Painterly matte carved-wood/clay ochre-olive mottled skin (`roughness 0.64–0.94`), bold brick-crimson spots/swirls/tips, slightly glossier wet hot-magenta swirled goo belly (`roughness 0.38–0.58`, subtle `0.05` magenta sheen in emissive map), fleshy crimson lips, buttery yellow X-eyes, and weathered ivory teeth.
  - Deterministic disjoint UV atlas across all 41 shells with **`15.6px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"mudmaw"`, `extras: {"model": "mudmaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS mudmaw 1818 triangles 41 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 41 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `41` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`mudmaw.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,856`-tri `station.glb` asset.

## Deliverables

- `mudmaw.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_mudmaw.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/mudmaw_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
