# Kuro One-Stroke (`kuro_one_stroke`, Gallery `#500` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`kuro_one_stroke`** (**Kuro One-Stroke**, Gallery Source `#500`, home: `relay`, `scenery/loop.glb`, `max_m: 0.559`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`kuro_one_stroke.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,966` | **`1,544`** | **`-47.94%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_KuroOneStroke`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,383,592` bytes (`2.27 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `1,681` / `816` (`25` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.564, 0.315, 1.000]` | `[0.728, 0.279, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Floating sumi-e calligraphy spirit facing straight `-Y` (`+Z` glTF), wielding a giant diagonal pale-bamboo `fude` calligraphy brush sweeping from upper-left (`-X, Z = 1.000`) down to lower-right (`+X, Z = 0.000`), echoed by a curving glossy black sumi-ink spirit brush-tail emerging from beneath a billowing ash-grey linen kimono skirt and crowned by an iconic bone-white oval porcelain mask slashed diagonally in black ink — faithfully matching the facing, poise, and `max_m = 0.559` shelf presence of `scenery/loop.glb`.
- **Key Anatomy (`25` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Slashed White Porcelain Mask & Glossy Ink Head (`mask_plate`, `head_skull`, `neck`):** Smooth convex bone-white oval mask (`U = 0.50` dead-center `-Y`) boldly slashed at ~44° from lower-left to upper-right with a feathered dry-brush sumi-ink stroke, framed cleanly over a glossy black sumi-ink cranium and slender neck with clear negative space beside the bamboo brush shaft.
  - **Wrapped Ash-Grey Kimono Torso & Billowing Skirt (`torso_kimono`, `skirt_kimono`):** Woven linen kimono with a deep glossy black-ink V-neck opening, overlapping diagonal collar lapels, and an asymmetrical windswept pleated skirt parting gracefully over the lower ink tail.
  - **Sweeping Glossy Sumi-Ink Spirit Tail (`ink_tail`):** Curved liquid-black brush-tail emerging thick from beneath the kimono hem and tapering gracefully rightward (`+X`) into a sleek calligraphic tip echoing the giant brush bristles.
  - **White Obi Cord, Knot & Black Lacquer Inkstone Pouch (`obi_cord`, `obi_knot`, `inkstone_pouch`, `pouch_strap`):** Crisp twisted off-white waist sash tied at the front-right hip (`-X`), strapping a beveled glossy-satin black urushi-lacquer `suzuri` inkstone case prominently in front of the skirt.
  - **Tied-Back Billowing Right Sleeve, White Tasuki Ribbon & Raised Arm (`sleeve_right_up`, `sleeve_right`, `tasuki_band`, `tasuki_tail_a/b`, `arm_right`, `hand_right_palm/fingers`):** Upper sleeve cinched by a crisp white tasuki band with fluttering ribbon tails, dramatic folded-fabric kimono sleeve wing hanging down to `-X`, and sleek glossy black right arm arching up to clasp the top of the bamboo shaft.
  - **Flowing Left Sleeve & Lower Gripping Arm (`sleeve_left`, `arm_left`, `hand_left_palm/fingers`):** Folded trapezoidal ash-grey left kimono sleeve draping behind the brush while the glossy black left forearm and curled hand grip the mid-shaft.
  - **Giant Segmented Bamboo Calligraphy Brush (`brush_shaft`, `brush_ferrule`, `brush_bristles`):** Pale bleached bamboo handle with darkened joint rings and subtle node flares, flared bamboo ferrule collar, and lush teardrop goat-hair bristles dipped halfway in glossy jet-black wet sumi ink with jagged hair-strand wicking curving to a fine calligraphic tip resting on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_KuroOneStroke`, `4 × 1024×1024` PNGs):**
  - Matte-satin bone-white porcelain (`roughness 0.42–0.58`), lustrous wet sumi-ink (`roughness 0.14–0.38`), woven ash-grey linen cloth (`roughness 0.68–0.92`), warm bleached bamboo (`roughness 0.36–0.72`), glossy urushi lacquer (`roughness 0.20–0.40`), and dual-roughness goat-hair/wet-ink bristles (`roughness 0.64` dry cream to `0.18` wet black tip).
  - Deterministic disjoint UV atlas across all 25 shells with **`16.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"kuro_one_stroke"`, `extras: {"model": "kuro_one_stroke", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS kuro_one_stroke 1544 triangles 25 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 25 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.732858`, `min_dot_corner = 0.203352`, `0` degenerate faces).
   - `watertight_manifold`: `25` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`kuro_one_stroke.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `2,966`-tri `loop.glb` asset.

## Deliverables

- `kuro_one_stroke.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_kuro_one_stroke.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/kuro_one_stroke_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
