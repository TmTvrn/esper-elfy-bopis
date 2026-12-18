# Perfumoan (`perfumoan`, Gallery `#267` — Runway)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`perfumoan`** (**Perfumoan**, Gallery Source `#267`, home: `runway`, `scenery/attic.glb`, `max_m: 0.607`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`perfumoan.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw / Packed)** | `3,568` / `3,562` | **`1,560`** | **`-56.28%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Perfumoan`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,107,232` bytes (`2.01 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `4,561` | `4,428` / `828` (`24` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.833, 0.762, 1.000]` | `[0.711, 0.603, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Whimsical faceted-storybook rose-plum perfume-atomizer jester diva facing `-Y` (`+Z` glTF) on a wide 6-lobed scalloped gown hem grounded cleanly on `Z = 0.000`, right arm akimbo with splayed spindly fingers, head tilted upward in smug rapture toward her raised left hand pinching a plump chartreuse atomizer squeeze-bulb on the tip of her long striped nose (pinky cocked!), crowned by three sweeping spiral plum-and-chartreuse jester tendrils — matching the expressive pose and shelf scale (`max_m = 0.607`) of `scenery/attic.glb`.
- **Key Anatomy (`24` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Expressive Tilted Head, Striped Atomizer Nose & Chartreuse Bulb (`head`, `nose_stem`, `perfume_bulb`):** Faceted porcelain-rose head tilted upward toward her raised left hand with closed lavender-purple heavy eyelids, thick curved dark lashes, arched brows, rosy spiral cheek swirls, and a blissful wine-plum smile; long rose-and-cream striped curved nose tipped with a glossy mottled chartreuse-yellow squeeze-bulb.
  - **3 Curling Spiral Jester Tendrils (`horn_0..2`):** Three graceful spiral-tipped plum-burgundy horns with chartreuse-olive inner spiral highlights arching above her crown and behind her head.
  - **Double Elizabethan Ruffs, Waist Peplum & Hourglass Bodice (`upper_ruff`, `lower_ruff`, `waist_peplum`, `bodice`, `neck`):** Slender hourglass plum bodice framed by fluted dusty-rose polka-dotted neck, shoulder, and hip ruffs.
  - **Theatrical Spindly Arms, Polka-Dotted Cuffs & Expressive Hands (`arm_r/l`, `cuff_r/l`, `hand_r/l`, `fin_r0..2`, `fin_l0..2`):** Right arm bent akimbo with polka-dotted ruffled wrist cuff and three splayed fingers; raised left arm with matching ruffled cuff, thumb and index pinching the chartreuse bulb, and jaunty upturned pinky.
  - **Scalloped Swirling Gown Skirt (`skirt_gown`):** Wide 6-lobed scalloped rose-plum petal skirt grounded cleanly on `Z = 0.000`, adorned with painterly open olive-chartreuse fleur-de-lis scroll motifs.
- **Single OPAQUE PBR Material (`M_Perfumoan`, `4 × 1024×1024` PNGs):**
  - Hand-painted antique dusty-rose, deep plum-burgundy, muted lilac, and earthy olive-chartreuse matte-velvet storybook surfaces (`roughness 0.68–0.80`), contrasted with a glossy mottled chartreuse atomizer bulb (`roughness 0.30–0.46`, `metallic 0.08`, gentle emissive sheen — 100% `OPAQUE`).
  - Deterministic disjoint UV atlas across all 24 shells with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"perfumoan"`, `extras: {"model": "perfumoan", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS perfumoan 1560 triangles 24 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 24 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `24` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`perfumoan.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,568`-tri `attic.glb` asset.

## Deliverables

- `perfumoan.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_perfumoan.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/perfumoan_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
