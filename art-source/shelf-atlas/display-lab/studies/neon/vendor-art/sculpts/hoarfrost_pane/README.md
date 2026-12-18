# Hoarfrost Pane (`hoarfrost_pane`, Gallery `#514` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`hoarfrost_pane`** (**Hoarfrost Pane**, Gallery Source `#514`, home: `relay`, `scenery/loop.glb`, `max_m: 0.51`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`hoarfrost_pane.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,684` | **`1,646`** | **`-55.32%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_HoarfrostPane`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,100,196` bytes (`2.96 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `3,434` / `909` (`43` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.942, 0.387, 1.000]` | `[0.955, 0.316, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Animated frosted wrought-iron windowpane swordsman facing straight `-Y` (`+Z` glTF), braced in a wide gothic warrior stance on twin 4-pointed iron star-tripod feet resting cleanly on `Z = 0.000`, trailing a billowing diamond-quilted cream-white winter curtain cape clipped over the top lintel bar, and sweeping a giant jagged hoarfrost ice broadsword diagonally across the front with a connected crystalline frost slash crescent — faithfully matching the `[0.942, 0.387, 1.000]` footprint and `max_m = 0.51` shelf presence of `scenery/loop.glb`.
- **Key Anatomy (`43` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Hourglass-Waisted Frosted Windowpane & Wrought-Iron Frame (`pane_glass`, `frame_top/bot/r/l`):** Slightly tilted gothic windowpane slab painted with deep glacial slate-blue glass and feathery branching white hoarfrost fern crystals, framed by four forged dark-iron rails with flared corner finials.
  - **Glowing 3D Frost-Star Eyes & Deadpan Mouth (`eye_star_r/l`, `mouth_bar`):** Twin faceted 6-pointed crystalline ice stars and a horizontal frost-bar mouth mounted in crisp 3D relief on the clear upper pane with soft cool-cyan emissive glow.
  - **Billowing Diamond-Quilted Winter Curtain Cape & Bone Clasps (`cape_roll`, `cape_drape`, `clasp_0..2`):** Padded quilted curtain rolled over the top bar, pinned by three forged iron bone-scroll clasps, and sweeping dramatically down-left behind the pane with deep diamond-stitch pillowing.
  - **Skeletal Wrought-Iron Limbs, Star Feet & Knee Pouch (`arm_r/l_up/low`, `hand_r`, `claw_l0..3`, `leg_r/l_up/low`, `foot_r/l_a/b`, `knee_pouch`, `pouch_strap_top/bot`):** Knuckle-jointed forged iron arms (right fist gripping the hilt, high arching left wrist fanning four sharp spider-claws down onto the blade spine), wide-stanced iron legs ending in crossed 4-spoke star feet at `Z = 0.000`, and a stitched cream-leather satchel buckled around the bent left shin.
  - **Giant Hoarfrost Ice Broadsword & Connected Frost Slash Arc (`sword_hilt`, `sword_guard`, `sword_blade`, `frost_spike_0..5`, `frost_arc`):** Forged iron pommel and flared crossguard carrying a broad beveled glacial-ice cleaver blade encrusted with feathery hoarfrost rime, six swept crystalline lower-edge shards, and a smooth 7-point luminous frost crescent curving up around the blade tip.
- **Single OPAQUE PBR Material (`M_HoarfrostPane`, `4 × 1024×1024` PNGs):**
  - Translucent-looking OPAQUE glacial glass (`roughness 0.08–0.20`) contrasting with sparkling white feathery hoarfrost ferns (`roughness 0.38–0.62`), patinated bronze-gunmetal wrought iron (`metallic 0.72–0.95`, `roughness 0.20–0.56`), matte pillowed diamond-quilted cream linen (`roughness 0.74–0.95`), stitched pale-cream leather (`roughness 0.56–0.88`), and controlled cool-cyan emissive accents (`Emission Strength 1.45`) on the star eyes, mouth bar, and crystalline frost edges.
  - Deterministic disjoint UV atlas across all 43 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"hoarfrost_pane"`, `extras: {"model": "hoarfrost_pane", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS hoarfrost_pane 1646 triangles 43 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 43 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.808558`, `min_dot_corner = 0.510235`, `0` degenerate faces).
   - `watertight_manifold`: `43` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`hoarfrost_pane.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.51`) side-by-side vs original `3,684`-tri `loop.glb` asset.

## Deliverables

- `hoarfrost_pane.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_hoarfrost_pane.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/hoarfrost_pane_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
