# Husklimit (`husklimit`, Gallery `#361` — Metal)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`husklimit`** (**Husklimit**, Gallery Source `#361`, home: `metal`, `scenery/loop.glb`, `max_m: 0.512`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`husklimit.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,884` | **`1,088`** | **`-42.25%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Husklimit`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,383,772` bytes (`2.27 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,069` | `3,064` / `638` (`47` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.710, 0.433, 1.000]` | `[0.711, 0.443, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Angular carved driftwood and oxidized-iron marionette automaton facing straight `-Y` (`+Z` glTF), standing in a wide menacing stance on splayed 3-toed claw feet resting cleanly on `Z = 0.000`, crowned by a faceted diamond-spool head reaching `Z = 1.000` with a true 3D recessed dark front visor slit containing twin glowing molten-orange eyes — matching the `[0.710, 0.433, 1.000]` shelf footprint of `scenery/loop.glb` to within ~1%.
- **Key Anatomy (`47` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Faceted Diamond-Spool Head & 3D Recessed Visor (`head_upper`, `head_lower`, `visor_core`, `eye_r/l`):** Sharp faceted timber brow tapering up to a flat-topped spool finial (`Z = 1.000`) and angular V-tapered jaw framing a recessed front-only charred dark visor slot housing twin blazing molten-orange ember eyes.
  - **10 Cracked Heavy Limiter Shackle Rings (`neck_ring_top/bot`, `wrist_r/l_top/bot`, `ankle_r/l_top/bot`):** Five twin-band weathered wood-iron shackle collars clamping the neck, both wrists, and both ankles, with razor-sharp glowing molten-orange lightning cracks searing across the front of the neck, right-wrist, and left-ankle shackles.
  - **Faceted Timber Torso & Tattered Rust-Burgundy Mantle Cape (`torso`, `pelvis`, `cape_mantle`, `cape_flap_0..5`):** Slender angular carved-wood hourglass torso and diamond pelvis draped in a weathered rust-burgundy shoulder mantle splitting into 6 jagged tattered cloak flaps fanning behind the back and flanks.
  - **Expressive Wooden Arms, Clenched Fist & Clutching Claw Hand (`arm_r/l_upper`, `arm_r/l_fore`, `fist_r_palm/curl`, `hand_l_palm/thumb`, `hand_l_f0..2`):** Raised right arm (`-X`) ending in a clenched angular wooden fist beside the head, paired with an outstretched left arm (`+X`) opening into a curved burgundy-tipped 4-fingered wooden claw gesturing forward.
  - **Wide-Stance Angular Legs & Splayed 3-Toed Claw Feet (`leg_r/l_thigh`, `leg_r/l_calf`, `foot_r/l_base`, `toe_r/l_0..2`):** Dynamic striding timber legs planted firmly on `Z = 0.000` via bold splayed 3-toed wooden claw feet with dark dried-burgundy tips.
- **Single OPAQUE PBR Material (`M_Husklimit`, `4 × 1024×1024` PNGs):**
  - Weathered vertical-grain carved timber (`roughness 0.58–0.90`) with thin dark rot splits and rusted burgundy claw-tip staining, oxidized wood-iron shackle collars (`metallic 0.16–0.36`, `roughness 0.48–0.84`), frayed mottled rust-burgundy cloak cloth (`roughness 0.70–0.94`), charred dark front visor core, and incandescent molten-orange ember eyes and shackle fissures (`Emission Strength 2.60`).
  - Deterministic disjoint UV atlas across all 47 shells with **`>=14px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"husklimit"`, `extras: {"model": "husklimit", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS husklimit 1088 triangles 47 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 47 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `47` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`husklimit.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `1,884`-tri `loop.glb` asset.

## Deliverables

- `husklimit.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_husklimit.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/husklimit_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
