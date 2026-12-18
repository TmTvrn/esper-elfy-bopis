# Lurkgrin (`lurkgrin`, Gallery `#178` — Front20)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`lurkgrin`** (**Lurkgrin**, Gallery Source `#178`, home: `front20`, `scenery/loop.glb`, `max_m: 0.526`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`lurkgrin.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,986` | **`1,628`** | **`-18.03%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Lurkgrin`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,334,624` bytes (`2.23 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,717` | `3,992` / `866` (`27` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.767, 0.827]` | `[1.000, 0.760, 0.847]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hunched, knuckle-walking hooded imp-beast facing straight `-Y` (`+Z` glTF) on wide-splayed crimson-dipped clawed hands and crouched hind feet, matching the `[1.000, 0.767, 0.827]` shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`27` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Angular Peaked Linen Hood & Rim (`hood_dome`, `hood_rim`, `cowl_tail_l/r`):** Crisp faceted gothic-peaked cowl arching over a hunched back, framed by a watertight overhanging diamond-arch opening rim and two ragged crimson-stained pointed flaps hanging beneath the chin.
  - **Shadowed Face Void, Staring Eyes & Clenched Grin (`face_core`, `eye_l/r`, `teeth_block`, `upper_lip`, `lower_lip`):** Pitch-dark inner hood recess showcasing two bulging aged-ivory staring eyes with vertical black slit pupils and a massive cheek-to-cheek clenched piano-key tooth grin bordered by thick dark-crimson lips tapering to a sharp V-chin.
  - **Long Knuckle-Walking Arms & 8 Arched Clawed Fingers (`arm_l/r`, `palm_l/r`, `finger_l0..3`, `finger_r0..3`):** Faceted angular arms with sharp outward elbows, flaring forearms, broad blood-drenched palms, and 4 chunky arched crimson-dipped claws per hand with flat fingertip pads grounded cleanly on `Z = 0.000`.
  - **Hunched Torso & Crouched Hind Legs (`torso`, `leg_l/r`, `foot_l/r`):** Lean shadowed torso anchored into crouched angular legs and flat-soled crimson-dipped wedge feet planted firmly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Lurkgrin`, `4 × 1024×1024` PNGs):**
  - Weathered bone-parchment woven linen (`roughness 0.58–0.96`) painted with bold dried-blood crimson flank spirals, dorsal spine stripe, arm chevron bands, and dipped hands/feet; matte charcoal-maroon hood cavity (`roughness 0.95`); aged enamel teeth & damp sclera (`roughness 0.18–0.32`, subtle readability emissive strictly on eyes & teeth inside the shadowed hood).
  - Deterministic disjoint UV atlas with **`>=18px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"lurkgrin"`, `extras: {"model": "lurkgrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS lurkgrin 1628 triangles 27 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 27 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.957866`, `min_dot_corner = 0.821437`, `0` degenerate faces).
   - `watertight_manifold`: `27` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`lurkgrin.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `1,986`-tri `loop.glb` asset.

## Deliverables

- `lurkgrin.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_lurkgrin.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/lurkgrin_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
