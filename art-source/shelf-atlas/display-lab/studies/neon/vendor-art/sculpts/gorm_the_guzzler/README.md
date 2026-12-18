# Gorm the Guzzler (`gorm_the_guzzler`, Gallery `#476` — Ring)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`gorm_the_guzzler`** (**Gorm the Guzzler**, Gallery Source `#476`, home: `ring`, `scenery/loop.glb`, shelf footprint `max_m: 0.703`, `glass_nodes: 0`).

![Gorm the Guzzler Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`gorm_the_guzzler.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `6,417` | **`1,980`** | **`69.14%` reduction** (`1,800–2,600` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_GormTheGuzzler`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,095,928` bytes (`2.95 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,094` | `2,764` / `1,092` (`53` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.786, 0.864]` | `[1.000, 0.768, 0.832]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | `-Y` Blender | **`-Y` Blender (`+Z` glTF)** | Belly-maw, chevron buckle & tiny face face shopper |

## Identity & Craftsmanship

- **Globular Belly-Maw Behemoth Anatomy (`53` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Plump Globular Pale-Flesh Body & Recessed 3D Belly-Maw (`body_globe`, `mouth_cavity`, `belly_tongue`, `mouth_upper_lip`, `mouth_lower_lip`, `tooth_u_0..9`, `tooth_l_0..9`):** Bowling-ball globular mottled pale-flesh torso with subtle blue-violet veins and pinkish-red stitched surgical scars, sculpted with a genuine 3D recessed crescent front mouth cavern lined with soft fleshy pink lips, a dark glossy throat dome, a wet bumpy rosy tongue, and **`20` individual chunky beveled yellowed-ivory human teeth** (`10` upper, `10` lower).
  - **Tiny Derpy Thumb-Head & Double-Chin Collar (`head_nub`, `neck_roll`, `head_eye_r/l`):** Tiny rounded pale-flesh nubbin head nestled atop a fleshy collar roll with two tiny glossy dark-mahogany beady eyes and a painted horizontal `-` slit mouth.
  - **Pudgy Wrinkled Sausage Arms & Chubby 4-Fingered Hands (`arm_r/l`, `palm_r/l`, `finger_r_0..3`, `finger_l_0..3`):** Rounded plump arms curving snugly around his sides to rest `8` chubby dirty-nailed fingers affectionately across his belly right above his belt.
  - **Riveted Antique-Bronze Championship Belt & 3-Chevron Emblem Buckle (`belt_strap`, `belt_buckle`, `belt_loop_0..5`):** Heavy weathered metallic antique-bronze belt encircling his lower waist with `6` vertical riveted bronze keeper loops and an octagonal front buckle plaque crisply embossed with the iconic `3` downward brass chevrons.
  - **Four Short Stubby Conical Nubbin Legs (`leg_fr`, `leg_fl`, `leg_br`, `leg_bl`):** Four plump outward-splayed pale fleshy nubbin legs planted squarely with flat contact soles on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_GormTheGuzzler`, `4 × 1024×1024` Packed PNGs):**
  - Warm mottled pale-flesh skin with subtle veins and stitched pink scars, soft fleshy lip rim, glossy wet saliva-sheen tongue (`roughness 0.18`), yellowed-ivory enamel human teeth (`roughness 0.24`), and hammered metallic antique-bronze belt & 3-chevron buckle (`metallic 0.82`).
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../gorm_the_guzzler.glb`:** **Exit `0`** (`1980 triangles, 2764 positions, 2764 normals, 2764 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS gorm_the_guzzler 1980 triangles 53 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"gorm_the_guzzler"`, `exact_extras_model`: `"gorm_the_guzzler"` (`{"model": "gorm_the_guzzler", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.716938`, `min_dot_corner = 0.346102`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `53` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`gorm_the_guzzler.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `6,417`-tri `loop.glb` node.

## Deliverables

- `gorm_the_guzzler.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_gorm_the_guzzler.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/gorm_the_guzzler_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gorm_the_guzzler/build_gorm_the_guzzler.py
```
