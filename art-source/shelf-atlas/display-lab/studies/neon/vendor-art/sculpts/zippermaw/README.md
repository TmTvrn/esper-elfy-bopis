# Zippermaw (`zippermaw`, Gallery #115, Vinyl)

Clean, faithful, low-poly **OPAQUE PBR** GLB replacement sculpt for **`zippermaw`** (**Zippermaw**, Gallery Source `#115`, Vinyl, `scenery/loop.glb`, 2 placements up to `0.79 m`). Confirmed via read-only inspection of `loop.glb` that no separate `zippermaw_shell` transparent node exists.

## Summary Metrics

| Metric | Original (`loop.glb`) | Neon Sculpt Replacement | Delta / Status |
|---|---:|---:|---|
| **Triangles** | `4,199` | **`3,064`** | **`-27.03%`** (within `2,200–3,600` budget) |
| **Vertices (raw glTF / welded)** | `4,865` | `2,748` / `1,614` | Clean low-poly (`44` watertight shells) |
| **Materials / Alpha Mode** | `1` (`HASHED`) | `1` (`M_Zippermaw`) · `OPAQUE` | Engine contract compliant |
| **Textures** | — | `4 × 1024×1024` PNG (albedo, orm, normal, emissive) | 6px UV gutter dilation, `>=16px` island spacing |
| **Blender World BBox (`W × D × H`)** | `0.673 × 0.527 × 1.000` | `0.726 × 0.591 × 1.000` | `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` |
| **Contact Assemblies** | — | `1` (`expected_assemblies: 1`) | Single connected grounded assembly |
| **`tools/check-sculpt.mjs`** | — | Exit `0` | **PASS** |
| **`neon_preflight.py` (12 gates)** | — | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Material Highlights

- **Retro Japanese Sofubi Kaiju Silhouette & Patina:** Chunky pear-shaped weathered dusty-teal vinyl body (`roughness ~0.46–0.72`, organic horizontal ribbing & vintage tan dry-brush scuffing) with bold cream-bordered vermilion-coral zigzag starburst paint masks framing the face, glowing belly core, wrists, and ankles.
- **5 Chunky Striped Crown Horns:** Arched 5-horn fan crowning the head, painted in alternating vintage cream and brick-vermilion horizontal stripes with weathered edge wear.
- **Giant Glossy Bloodshot Cyclops Eye & Roaring Fanged Maw:** Ultra-glossy acrylic-style cyclops eye (`roughness 0.09`) featuring a crisp circular radial emerald-teal & gold-ringed iris, black pupil, studio catchlights, and bloodshot cream sclera inside a sculpted vermilion eyelid rim; below sits a thick-lipped roaring maw with dark crimson cavity, plump coral tongue, and 8 chunky conical ivory fangs (4 upper, 4 lower).
- **Glowing Fiery-Amber Belly Core Orb:** Smooth glossy molten-amber dome (`emissive` glowing golden-orange core) framed by a raised vermilion bezel ring and 12-point cream/vermilion starburst.
- **Signature Brushed-Steel Dorsal Zipper (`metallic 0.92`, `roughness 0.24`):** Interlocking metallic steel zipper teeth on dark fabric tape running cleanly down the curved back spine (`+Y`), topped by a chamfered brushed-steel slider carriage and hanging pull tab — providing crisp vinyl-vs-metal PBR contrast.
- **Wide-Stance Ribbed Limbs & Grounded Flat 3-Toed Feet:** Forward-reaching ribbed teal arms with 3-clawed hands and stocky bent legs planted completely flat on `Z_min == 0.0` with 3 plump rounded ivory toe claws per foot.
- **Zero Seam Bleed UV Atlas:** Every UV island is separated by `>=16px` gutters with deterministic `6px` texture dilation across all 4 maps (`0` overlaps, `0` OOB, `0` zero-area UV tris).

## Preflight Verification (`12 / 12 PASS`)

- `check_sculpt`: **PASS** (exit `0`, 4 embedded `1024×1024` PNGs)
- `exact_root_node_name`: **PASS** (`"zippermaw"`)
- `exact_extras_model`: **PASS** (`{"model": "zippermaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- `opaque_only`: **PASS** (`["OPAQUE"]`)
- `clean_scene_graph`: **PASS** (`1` scene, `1` node, `1` mesh, `1` material)
- `z_min_zero`: **PASS** (`0.0`)
- `max_extent_one`: **PASS** (`1.0`)
- `normals_zero_opposing`: **PASS** (`0` opposing mean, `0` opposing corners, `min_dot_mean: 0.908`, `min_dot_corner: 0.703`, `0` degenerate)
- `watertight_manifold`: **PASS** (`0` non-manifold edges, `0` boundary edges, `0` inverted shells)
- `zero_same_shell_crossings`: **PASS** (`0` non-adjacent, `0` shared-1v)
- `expected_assembly_count`: **PASS** (`1 / 1`)
- `uv_clean`: **PASS** (`0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris)

## Deliverables

- `zippermaw.glb` — Production OPAQUE PBR replacement GLB (`2.41 MB`)
- `build_zippermaw.py` — Deterministic Blender 5.3 `bpy` build, 6px-dilated PBR texture painter, preflight runner & proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 Zipper | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB metrics & per-shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `textures/zippermaw_{albedo,orm,normal,emissive}.png` — 4 × `1024×1024` PBR maps
