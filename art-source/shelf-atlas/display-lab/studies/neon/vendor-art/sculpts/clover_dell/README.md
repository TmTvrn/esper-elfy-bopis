# Clover Dell (`clover_dell`, Gallery `#671` — Charms)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`clover_dell`** (**Clover Dell**, Gallery Source `#671`, home: `charms`, `scenery/attic.glb`, shelf footprint `max_m: 0.695`, `glass_nodes: 0`).

![Clover Dell Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`clover_dell.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `7,728` | **`2,232`** | **`71.12%` reduction** (`1,800–2,800` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_CloverDell`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,304,460` bytes (`2.20 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `7,877` | `3,392` / `1,224` (`54` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.908, 0.355, 1.000]` | `[0.964, 0.285, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | `-Y` Blender | **`-Y` Blender (`+Z` glTF)** | Face, flower wand & pose match `clover_dell.jpg` |

## Identity & Craftsmanship

- **Botanical Garden-Elf Heroine Anatomy (`54` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Expressive Freckled Lime-Green Head, Pointed Elf Ears, Layered Pink Pigtails & 2 White Daisies (`head`, `ear_r/l`, `hair_cap`, `bang_r/l`, `pigtail_r_0..2`, `pigtail_l_0..2`, `hair_flower_r/l`):** Cheerfully tilted heart-shaped head painted with almond winged sky-blue starry eyes, olive eyebrows, golden-green freckles, rosy cheek blush, and a cheeky upturned toothy grin; flanked by long pointed elf ears, wild layered magenta-to-pastel-pink twin pigtails, and two prominent 5-petal white hair daisies with sunny yellow centers.
  - **Ruffled Cream Puffed-Sleeve Peasant Blouse, Terracotta Shortalls & Woven Straw Sunhat (`torso_upper`, `puff_sleeve_r/l`, `shorts_hips`, `overall_bib`, `strap_r`, `strap_loose_l`, `straw_hat`):** Soft billowy cream-ivory blouse with puffed sleeves and brown leather hat cord over rusty terracotta shortalls — featuring a leaf-stitched front bib, buttoned right strap (`-X`), jauntily unhooked left strap dangling down her left thigh (`+X`), and a wide-brimmed golden woven straw sunhat slung diagonally behind her left shoulder/back.
  - **Gradient Botanical Limbs, Ribbed Cream Knee Socks & Lace-Up Gardening Boots (`arm_r/l`, `hand_r/l`, `leg_r/l`, `boot_shaft_r/l`, `boot_toe_r/l`):** Lime-chartreuse upper arms fading into deep forest-green forearms and hands (right fist raised holding the flower wand, left hand resting sassily on her hip); freckled lime upper thighs peeking cleanly above ribbed cream knit knee socks that fade organically into deep forest-green ankles tucked into chunky dark-chocolate leather lace-up boots with golden criss-cross laces planted flat on `Z = 0.000`.
  - **Three Thorny Botanical Vines, 5 Pink Wild-Rose Blossoms, 6 Sculpted Leaves & 8 Crimson Thorns (`flower_vine_wand`, `blossom_0..4`, `vine_left`, `vine_right`, `leaf_l_0..2`, `leaf_r_0..2`, `thorn_0..7`):** Corkscrew green thorny vine wand rising out of her raised right fist (`-X`) crowned with `5` sculpted 5-petal pink wild-rose blossoms, balanced by a low sweeping left thorny vine (`-X`) and tall arching right thorny vine (`+X`) tipped with trios of veined green leaves and crimson rose thorns.
- **Single OPAQUE PBR Material (`M_CloverDell`, `4 × 1024×1024` Packed PNGs):**
  - Rich botanical palette calibrated directly to `casting/refs/clover_dell.jpg` with dedicated high-res face & woven-hat UV islands, soft billowy blouse normals, brass hardware metallic accents, glossy botanical vines, and subtle `emissive` sparkle in her starry blue eyes and flower pollen centers.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../clover_dell.glb`:** **Exit `0`** (`2232 triangles, 3392 positions, 3392 normals, 3392 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS clover_dell 2232 triangles 54 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"clover_dell"`, `exact_extras_model`: `"clover_dell"` (`{"model": "clover_dell", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.699123`, `min_dot_corner = 0.337307`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `54` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`clover_dell.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `7,728`-tri `attic.glb` node.

## Deliverables

- `clover_dell.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_clover_dell.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/clover_dell_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clover_dell/build_clover_dell.py
```
