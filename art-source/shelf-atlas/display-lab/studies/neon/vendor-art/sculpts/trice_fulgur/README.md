# Trice Fulgur (`trice_fulgur`, Gallery `#560` — Island Clawbox)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`trice_fulgur`** (**Trice Fulgur**, Gallery Source `#560`, home: `island-clawbox`, `scenery/loop.glb`, `max_m: 0.724`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`trice_fulgur.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw)** | `11,046` (`10,766` + `280` shell) | **`3,508`** | **`-68.24%` (`-7,538` tris)** |
| **Materials / Draw Calls** | Packed multi-node + glass shell | **`1` (`M_TriceFulgur`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | Separate `trice_fulgur_shell` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,589,120` bytes (`2.47 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `4,500` / `1,836` (`56` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.699, 0.321, 1.000]` | **`[0.745, 0.167, 1.000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Sleek glossy obsidian-black 4-armed lightning acrobat balancing on one open ring-loop foot with its opposite leg cocked high, facing straight `-Y` (`+Z` glTF) with exact `max_m: 0.724` Island Clawbox proportions.
- **Key Anatomy (`56` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Tilted 3-Eye Obsidian Head (`head`):** Glossy dark lacquered obsidian ovoid tilted toward the overhead orbs, displaying **3 crisp circular vertical glowing neon-green eyes** down its `-Y` faceplate.
  - **Popped-Collar Open Tangerine-Orange Vest (`vest`):** Thick-walled watertight open-front vest shell flaring dramatically upward into a tall popped collar framing the head while exposing the sleek glossy obsidian chest strip.
  - **Twisted Golden Hemp Waist Rope & Two Frosted-Glass Alchemical Flasks (`waist_rope`, `rope_knot`, `flask_1/2`, `flask_n1/2`):** Braided golden rope belt knotted at the viewer's-left hip suspending two glossy pearl-crystal OPAQUE flasks.
  - **Four Sleek Obsidian Arms + 4 Vivid Orange Wrist Cuffs (`arm_u/l`, `cuff_u/l`):**
    - **Upper Pair:** Extend out and upward into **3-fingered ring-tipped hands (`upalm`, `ufing`, `uring`)** where each finger terminates in an iconic open circular eyelet loop (`6` fingertip rings total).
    - **Lower Pair:** Cradle **two true hollow conical speckled stoneware cups (`cup_l`, `cup_r`)** with thick rounded lips and recessed shadowed interior bowls.
  - **One-Legged Acrobat Stance, 6 Stacked Ankle Bangles & 2 Ring-Loop Feet (`leg_stand/bent`, `aring_s/b`, `foot_stand/bent`):** Standing leg descends through 3 stacked glossy obsidian ankle bangles onto a horizontal **open ring-loop foot resting flat on `Z = 0.000`**; raised cocked leg tucks sharply through 3 matching ankle bangles into a tilted open ring-loop foot.
  - **Three Radiant Electric-Green Plasma Orbs & 4 Crackling 3D Lightning Arcs (`orb_l/c/r`, `bolt_hl/lc/cr/hr`):** Three glowing plasma spheres painted with crackling white-hot electric filigree over rich emerald plasma, joined seamlessly to each other and down to both upper ring-tipped hands via jagged 3D lightning bolts — faithfully restoring the iconic electric arcs from `casting/refs/trice_fulgur.jpg` while uniting the entire sculpt into **1 single connected contact assembly (`expected_assemblies == 1`)**.
- **Single OPAQUE PBR Material (`M_TriceFulgur`, `4 × 1024×1024` PNGs):**
  - Glossy lacquered obsidian (`roughness 0.16–0.19`, `metallic 0.18–0.28`), woven matte-satin tangerine canvas vest & cuffs (`roughness 0.56–0.80`), braided hemp rope (`roughness 0.82`), smooth speckled cream stoneware (`roughness 0.48–0.74`), glossy frosted-crystal flasks (`roughness 0.06`, `metallic 0.32`), and radiant self-luminous electric-green plasma orbs, bolts & 3 eyes (`emissive`).
  - Deterministic 56-island disjoint UV atlas with **`>=14.3px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`3,508` triangles, `4,500` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS trice_fulgur 3508 triangles 56 outward shells`** (**ZERO** inconsistent, open, or non-manifold edges across all 56 shells including both hollow stoneware cups, open-front vest, 6 fingertip loops, 6 ankle bangles, 2 ring feet, and 4 jagged lightning arcs).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"trice_fulgur"`, `exact_extras_model`: `{"model": "trice_fulgur", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`.
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material.
   - `z_min_zero` & `max_extent_one`: `bbox_min = [-0.372384, -0.08348, 0.0]`, `dims = [0.744769, 0.16696, 1.0]`.
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.596487`, `min_dot_corner = 0.227914`, `0` degenerate faces).
   - `watertight_manifold`: `56` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `1 / 1` connected contact assembly.
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`trice_fulgur.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`max_m = 0.724m`, `Z = 0.95m`, `75° vFOV`, `2.0m`) vs original `11,046`-tri `loop.glb` asset.

## Deliverables

- `trice_fulgur.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_trice_fulgur.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/trice_fulgur_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
