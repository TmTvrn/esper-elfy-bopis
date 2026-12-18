# Triplicant (`triplicant`, Gallery `#311` — Afterlight)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`triplicant`** (**Triplicant**, Gallery Source `#311`, Category: `Afterlight`, home: `marionettes`, `scenery/attic.glb`, `max_m: 0.668`, `glass_nodes: 0`).

> *"Three bickering red, blue and yellow light faces stage a puppet show on one collar."*

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`triplicant.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,926` | **`1,106`** | **`-42.58%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Triplicant`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,091,000` bytes (`1.04 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,579` / `603` (`25` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.774, 0.536, 1.000]` | `[0.828, 0.504, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Theatrical three-headed court-mage marionette facing straight `-Y` (`+Z` glTF), grounded cleanly on a wide flared burgundy-and-pewter bell-robe skirt resting on `Z = 0.000`, crowned by three expressive faceted RGB light-faced puppet globes rising on stout serpentine striped necks to `Z = 1.000`, with a clenched pewter fist tucked on `-X` and a raised three-fingered theatrical gesturing pewter hand on `+X` — faithfully matching the `[0.774, 0.536, 1.000]` shelf footprint of `scenery/attic.glb` (`max_m = 0.668`).
- **Key Anatomy (`25` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Ornate Flared Court-Mage Bell-Robe & Coat-Tail Hem Tabs (`robe_body`, `hem_tab_r/l`, `collar_ring`):** 12-sided faceted royal-burgundy bell-skirt grounded on `Z = 0.000` with weathered stone-pewter chevron apron trim, central golden-yellow chest diamond, flanking cyan-blue hip trapezoids, lower ruby-red skirt panels, twin pointed front hem tabs, and a sculpted circular pewter neck collar rim.
  - **8-Pointed Scalloped Jester Collar (`collar_tab_0..7`):** Eight faceted stone-pewter collar tabs wrapping 360° around the shoulders, inlaid with bold beveled Red, Cyan-Blue, and Golden-Yellow enamel gems matching `triplicant.jpg`.
  - **Three Serpentine Striped Marionette Necks (`neck_r`, `neck_c`, `neck_l`):** Stout curved 5-sided puppet stalks striped in royal burgundy and brushed pewter rising cleanly from `collar_ring`.
  - **Three Iconic Faceted Glowing RGB Light Heads (`head_red`, `head_blue`, `head_yellow`):**
    - **`head_red` (`-X`):** Angry shouting face with furious inward-slanted glowing neon-red wedge eyes and a wide roaring triangular red-rimmed mouth over a deep crimson throat.
    - **`head_blue` (center, `Z = 1.000`):** Grumpy scowling face with furrowed glowing ice-cyan slanted eyes and an inverted-arc cyan frown on a cool dark slate visor.
    - **`head_yellow` (`+X`):** Happy grinning face with angled glowing golden-yellow squinting eyes and a wide beaming crescent smile.
  - **Wide Flared Bell-Sleeves & Expressive Pewter Puppet Hands (`sleeve_r/l`, `fist_r`, `palm_l`, `finger_l_0..2`):** Burgundy bell-sleeves trimmed with weathered pewter and golden-yellow cuffs, ending in a chunky clenched right pewter fist (`-X`) and a raised theatrical gesturing left palm with three blocky splayed fingers (`+X`).
- **Single OPAQUE PBR Material (`M_Triplicant`, `4 × 1024×1024` PNGs):**
  - Rich royal-burgundy velvet-wood (`roughness 0.64–0.86`), weathered matte-satin stone-pewter trim & hands (`metallic 0.16–0.32`, `roughness 0.44–0.72`), glossy beveled primary-color enamel gems (`roughness 0.18–0.28`), and crisp hyper-saturated emissive RGB puppet light faces (`Emission Strength 1.70`).
  - Deterministic disjoint UV atlas across all 25 shells with **`16.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"triplicant"`, `extras: {"model": "triplicant", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS triplicant 1106 triangles 25 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 25 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `25` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`triplicant.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=1.12m, 75° vFOV, max_m=0.668`) side-by-side vs original `1,926`-tri `attic.glb` asset.

## Deliverables

- `triplicant.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_triplicant.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/triplicant_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
