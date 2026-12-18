# Murk Peddle (`murk_peddle`, Gallery `#533` — Market)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`murk_peddle`** (**Murk Peddle**, Gallery Source `#533`, home: `market`, `scenery/attic.glb`, `max_m: 0.639`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`murk_peddle.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `7,281` | **`2,448`** | **`-66.38%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_MurkPeddle`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,596,192` bytes (`2.48 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,673` | `2,545` / `1,284` (`31` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.898, 0.909]` | `[1.000, 0.869, 0.907]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hunched swamp-mist peddler facing straight `-Y` (`+Z` glTF), clad in a heavy flared moss-green wool greatcoat with a tall open V-collar gleaming with four pale-yellow eyes, strapped with an overflowing woven wicker back-basket, pouring billowing seafoam mist from a weathered pewter grain scoop in his right hand (`-X`) while beckoning with gaunt splayed plum-purple claws on his left (`+X`) — matching the `[1.000, 0.898, 0.909]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`31` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Heavy Flared Moss-Green Wool Greatcoat & Bell Sleeves (`coat_body`, `sleeve_r`, `sleeve_l`):** Broad pleated conical wool coat with vertical cloth folds, darkened center opening placket, wide bell-flared hanging sleeves with recessed dark cuffs, and weathered chartreuse-moss edge wear.
  - **Hollow Upturned Funnel-Collar & 4 Glowing Eyes (`collar_hood`, `eye_head`):** Double-walled watertight hood-collar dipping into a deep front V-mouth lined in pitch-black shadow, revealing the shadowed face (`U = 0.50` centered `-Y`) shining with the iconic asymmetric 4-eye cluster (one large left eye with dark pinpoint pupil + three smaller pale-yellow orbs to the right).
  - **4 Carved Ivory Bone Toggle Clasps (`bone_0..3`):** Sculpted femur-bone clasps with center brown twine bindings lined cleanly down the front coat placket.
  - **Woven Wicker Back-Basket, Popped Lid & Braided Straps (`basket_body`, `basket_lid`, `lid_handle`, `strap_r`, `strap_l`):** Large tapered chestnut-brown cross-hatched reed wicker basket tilted diagonally behind the `-X` shoulder with an ajar domed wicker lid, top woven handle loop, and twin braided backpack straps looping snugly over both shoulders.
  - **Weathered Pewter Grain Scoop & 3 Hanging Measuring Cups (`scoop_handle`, `scoop_bowl`, `cup_cord`, `cup_0..2`):** Genuine double-walled hollow U-shaped antique pewter scoop gripped in the right hand (`-X`), paired with 3 tilted pewter measuring buckets dangling from a tan cord draped across the lower-right (`+X`) hip skirt.
  - **Gaunt Plum-Purple Clawed Arms & Webbed Feet (`arm_r`, `arm_l`, `claw_0..3`, `foot_r`, `foot_l`):** Bony violet forearms with 4 dramatic crooked beckoning fingers/thumb on `+X`, plus two wide flat dark plum-brown webbed feet grounded strictly on `Z = 0.000`.
  - **3 Stylized Billowing Seafoam-White Murk Plumes (`murk_back`, `murk_side`, `murk_scoop`):** Sculpted swirling vapor ribbons surging out under the popped wicker basket lid, coiling in a sweeping curve around the beckoning `+X` clawed hand, and pouring directly out of the hollow pewter scoop across the front coat hem.
- **Single OPAQUE PBR Material (`M_MurkPeddle`, `4 × 1024×1024` PNGs):**
  - Coarse mossy forest-green wool (`roughness 0.74–0.98`), velvety pitch-black hood void with emissive glowing yellow eyes (`Emission Strength 1.50`), staggered cross-hatched chestnut wicker basketry, hammered antique metallic pewter (`metallic 0.58–0.92`, `roughness 0.20–0.64`), carved aged ivory bone toggles, dusty violet skin, and softly glowing sculpted seafoam-sage mist plumes.
  - Deterministic disjoint UV atlas with **`>=15px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"murk_peddle"`, `extras: {"model": "murk_peddle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS murk_peddle 2448 triangles 31 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 31 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.584058`, `min_dot_corner = 0.006209`, `0` degenerate faces).
   - `watertight_manifold`: `31` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`murk_peddle.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `7,281`-tri `attic.glb` asset.

## Deliverables

- `murk_peddle.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_murk_peddle.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/murk_peddle_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
