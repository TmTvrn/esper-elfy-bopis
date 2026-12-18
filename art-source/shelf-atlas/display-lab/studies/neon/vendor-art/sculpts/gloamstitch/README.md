# Gloamstitch (`gloamstitch`, Gallery `#516` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`gloamstitch`** (**Gloamstitch**, Gallery Source `#516`, home: `relay`, `scenery/loop.glb`, shelf footprint `max_m: 0.654`, `glass_nodes: 0`).

![Gloamstitch Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`gloamstitch.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `6,596` | **`1,938`** | **`70.62%` reduction** (`1,800–2,600` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_Gloamstitch`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,085,660` bytes (`2.94 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,604` | `3,084` / `1,077` (`57` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.968, 0.453, 1.000]` | `[0.924, 0.259, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | `-Y` Blender | **`-Y` Blender (`+Z` glTF)** | 4-eyed mask, needle & thread face shopper |

## Identity & Craftsmanship

- **Four-Armed Porcelain-Bone Seamstress Wraith Anatomy (`57` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Crescent-Horned Ivory Bone Mask & 4 Vertically Stacked Glowing Violet Eyes (`head_mask`, `crest_r/l`, `eye_0..3`):** Elongated angular bone-porcelain mask tapering to a sharp chin and crowned by twin swept crescent bone horns, inlaid down the front center with `4` horizontally-slanted almond glowing violet-amethyst eyes descending in size toward the chin.
  - **Sinewy Bone Torso, Swept Collarbone Fins & Obsidian Bead Necklace (`torso_bone`, `collar_fin_r/l`, `bead_cord`, `bead_0..4`):** Gaunt alabaster-ivory ribcage framed by swept crescent bone shoulder fins and a dark obsidian `5`-bead knotted-cord necklace resting across the collarbone.
  - **Four Slender Skeletal Arms, 12 Long Clawed Fingers & Forearm Pincushion (`arm_ur/lr/ul/ll`, `hand_*`, `finger_*`, `pincushion`, `strap_pc_0..1`, `pin_shaft_0..4`, `pin_head_0..4`):** Upper-right hand raised delicately holding the giant iron sewing needle; lower-right hand poised above the sweeping thread; upper-left arm extended horizontally wearing the strapped mulberry-plum velvet forearm pincushion bristling with `5` gleaming black-headed steel sewing pins; lower-left clawed hand reaching down to pluck the sweeping black thread ribbon across her thighs.
  - **Giant Forged Black-Iron Sewing Needle & Continuous Sweeping Shadow-Thread Ribbon (`sewing_needle`, `needle_eye`, `thread_ribbon`):** Metallic dark-iron needle with an open eye torus trailing a bold continuous jet-black fibrous thread ribbon arcing wide around her left shoulder, behind her waist, wide out right, and across the front of her thighs (`0` self-intersections, solidly connected into 1 assembly).
  - **Triple-Coiled Mulberry-Plum Waist Sash, Tattered Skirt Drapes & Pointed Stilt Legs (`waist_sash`, `skirt_main`, `skirt_tail_b`, `leg_r/l`):** Deep mulberry-plum woven waist sash with two billowing tattered diagonal cloth drapes sweeping down-left above sculpted pale-bone thighs tapering to razor-pointed stilt legs grounded cleanly at `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Gloamstitch`, `4 × 1024×1024` Packed PNGs):**
  - Sculpted warm alabaster-ivory bone with subtle sinew normals, deep mulberry-plum woven velvet cloth (`roughness 0.68–0.94`), fibrous jet-black shadow thread, metallic forged black-iron needle & gleaming steel sewing pins (`metallic 0.92`), glossy dark obsidian beads, and luminous violet-amethyst `emissive` almond eyes.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../gloamstitch.glb`:** **Exit `0`** (`1938 triangles, 3084 positions, 3084 normals, 3084 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS gloamstitch 1938 triangles 57 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"gloamstitch"`, `exact_extras_model`: `"gloamstitch"` (`{"model": "gloamstitch", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.716242`, `min_dot_corner = 0.308195`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `57` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`gloamstitch.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `6,596`-tri `loop.glb` node.

## Deliverables

- `gloamstitch.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_gloamstitch.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/gloamstitch_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gloamstitch/build_gloamstitch.py
```
