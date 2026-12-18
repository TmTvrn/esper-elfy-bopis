# Proof (`proof`, Gallery `#505` — Bake)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`proof`** (**Proof**, Gallery Source `#505`, home: `bake`, `scenery/attic.glb`, `max_m: 0.918`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`proof.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,823` | **`1,884`** | **`-50.72%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Proof`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,121,236` bytes (`2.02 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,802` | `1,697` / `1,002` (`31` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.504, 0.968]` | `[1.000, 0.476, 0.983]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Buff, flour-dusted risen-sourdough baker golem facing straight `-Y` (`+Z` glTF), planted wide on plump dough feet resting cleanly on `Z = 0.000`, wearing a double-breasted off-white linen chef's coat with a cobalt-blue neckerchief and jaunty pleated baker's toque, flexing a massive left bicep with a proud thumbs-up while slinging a charred oak baker's pizza peel across his shoulders — faithfully matching the `[1.000, 0.504, 0.968]` shelf footprint of `scenery/attic.glb` (`max_m: 0.918`).
- **Key Anatomy (`31` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Plump Sourdough Feet & Lower Belly (`leg_r`, `leg_l`, `lower_belly`):** Wide-planted flat-soled dough feet anchored on `Z = 0.000` rising into a round flour-dusted under-belly peeking beneath the chef coat hem.
  - **Double-Breasted Woven Linen Chef's Coat (`chef_coat`, `sleeve_r`, `sleeve_l`, `btn_0..7`):** Barrel-chested unbleached linen jacket (`U = 0.50` dead-center `-Y`) featuring woven crosshatch texture, front overlap placket, folded collar lapels, soft cloth drape creases, rolled short cuffs, light flour dusting, and **8 sculpted round cloth-covered buttons** in two vertical rows.
  - **Cobalt-Blue Baker's Neckerchief (`neckerchief_collar`, `neckerchief_knot`, `neckerchief_tail_r`, `neckerchief_tail_l`):** Rich woven cobalt-blue cloth collar wrapping snugly around the neck with a chunky center knot and twin fluttering pointed ribbon tails.
  - **Risen Sourdough Boule Head (`head_dough`):** Plump golden-blonde baked dough dome dusted with soft powdery baker's flour, featuring sharp inward-angled bread-scored squinting eyes and a sleek caramelized amber crescent grin with dark scorched lip shadow.
  - **Jaunty 10-Pleat Baker's Toque (`chef_hat_band`, `chef_hat_puff`):** Sleek radial 10-pleat white linen chef cap tilted jauntily over the dough crown.
  - **Muscular Flexing Dough Arms (`upper_arm_r/l`, `forearm_r/l`, `fist_r/l`, `thumb_r/l`):** Rounded overlapping upper/forearm sourdough shells with soft elbow creases — right arm (`-X`) gripping the wooden paddle shaft and left arm (`+X`) flexing a huge flour-dusted bicep with a proud thumbs-up.
  - **Oven-Charred Wooden Pizza Peel (`peel_handle`, `peel_blade`):** Turned oak handle slung diagonally behind the neck flaring into a beveled wide paddle blade with seasoned oak wood grain transitioning to toasted mahogany and a heavy matte-black oven-charred tip.
- **Single OPAQUE PBR Material (`M_Proof`, `4 × 1024×1024` PNGs):**
  - Soft powdery flour-dusted sourdough crust (`roughness 0.52–0.95`), finely woven matte cotton-linen coat & toque (`roughness 0.64–0.95`), woven cobalt neckerchief, and longitudinal-grain seasoned oak transitioning to matte charred wood (`roughness 0.38–0.96`).
  - Deterministic disjoint UV atlas across all 31 shells with **`16.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"proof"`, `extras: {"model": "proof", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS proof 1884 triangles 31 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 31 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.839274`, `min_dot_corner = 0.519038`, `0` degenerate faces).
   - `watertight_manifold`: `31` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`proof.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,823`-tri `attic.glb` asset.

## Deliverables

- `proof.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_proof.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/proof_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
