# Dame Clast (`dame_clast`, Gallery `#538` — Geode)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`dame_clast`** (**Dame Clast**, Gallery Source `#538`, home: `geode`, `scenery/loop.glb`, `max_m: 0.509`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`dame_clast.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,126` | **`1,616`** | **`-48.30%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_DameClast`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,272,700` bytes (`2.17 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `3,812` / `894` (`44` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.992, 0.624, 1.000]` | `[0.923, 0.466, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Regal faceted alabaster-limestone geode sorceress facing straight `-Y` (`+Z` glTF), balancing on a razor-sharp inverted hexagonal limestone spindle resting cleanly on `Z = 0.000`, crowned by a deeply V-cleft cleaved split-geode head lined with jagged dark-magenta crystal teeth and twin blazing pink diamond eyes, draped in a sweeping high-collared ruby-crimson velvet cloak lined in pale stone-grey, and cradling a radiant six-spire pink quartz bouquet in her raised right hand (`-X`) while her slender left hand (`+X`) rests gracefully over her faceted chest.
- **Key Anatomy (`44` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Faceted Alabaster-Limestone Body & Spindle (`body_spindle`, `body_torso`, `neck_stalk`):** Angular inverted hexagonal obelisk base tapering to a crisp point on `Z = 0.000`, flaring into an hourglass waist, bold pointed stone shoulders, and a slender faceted neck stalk rising from the high velvet collar.
  - **Cleaved Split-Geode Head, Crystalline Teeth & Twin Blazing Eyes (`head_geode_ring`, `head_geode_back`, `geode_tooth_0..9`, `eye_crystal_r/l`):** Craggy weathered limestone boulder split open in a dramatic heart/V-cleft silhouette (deep top V-notch and sharp lower V-chin flowing into the neck), rimmed by a jagged magenta fracture lip and lined with **10 3D faceted dark-magenta quartz crystal teeth** jutting inward around **twin vertical incandescent white-pink diamond crystal eyes** inside a glittering dark berry-plum druzy cavern.
  - **High-Collared Ruby-Crimson Velvet Cloak & Brooch (`cape_collar`, `cape_main`, `cape_billow_r`, `cape_brooch`):** Flared standing crimson velvet sorceress collar, faceted circular limestone clasp brooch, sweeping asymmetric ruby velvet cloak with pale stone-grey inner lining, and a lush billowing front-left velvet fold.
  - **Faceted Arms, Velvet Wrist Cuffs & Delicate Hands (`arm_r/l_upper`, `arm_r/l_fore`, `cuff_r/l`, `cuff_btn_r/l`, `hand_r/l_palm`, `hand_r/l_f0..2`):** Angular sculpted alabaster arms ringed with plush ruby-crimson velvet cuffs fastened by pale faceted stone studs, terminating in slender articulated fingers.
  - **Glowing Magenta Quartz Bouquet (`crystal_rock_base`, `crystal_0..5`):** Rugged dark volcanic rock matrix resting in her upturned right palm (`-X`) with warm pink bounce glow and **6 crisp faceted hexagonal glowing rose-magenta quartz spires** reaching `Z = 1.000`.
- **Single OPAQUE PBR Material (`M_DameClast`, `4 × 1024×1024` PNGs):**
  - Weathered hairline-fractured pale alabaster-limestone (`roughness 0.46–0.80`), plush ruby-crimson velvet (`roughness 0.68–0.94`) with pale stone-grey cloak lining, dark volcanic rock matrix (`roughness 0.66–0.94`), jewel-like ruby-magenta druzy quartz teeth (`roughness 0.10–0.34`), and incandescent glowing pink quartz spires and diamond crystal eyes (`Emission Strength 2.60`).
  - Deterministic disjoint UV atlas across all 44 shells with **`>=14px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"dame_clast"`, `extras: {"model": "dame_clast", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS dame_clast 1616 triangles 44 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 44 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.905778`, `min_dot_corner = 0.728469`, `0` degenerate faces).
   - `watertight_manifold`: `44` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`dame_clast.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,126`-tri `loop.glb` asset.

## Deliverables

- `dame_clast.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_dame_clast.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/dame_clast_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
