# Stitchmirth (`stitchmirth`, Gallery `#198` — Front20)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`stitchmirth`** (**Stitchmirth**, Gallery Source `#198`, home: `front20` window toy, `scenery/loop.glb`, `max_m: 0.611`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`stitchmirth.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw)** | `2,057` | **`1,776`** | **`-13.66%` (`-281` tris)** |
| **Materials / Draw Calls** | Vertex-colored packed mesh | **`1` (`M_Stitchmirth`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,739,256` bytes (`2.61 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,950` | `4,644` / `936` (`27` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.471, 0.788, 1.000]` (un-rotated) | **`[0.536, 0.768, 1.000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hunched vintage stitched harlequin/clown doll leaning forward along `-Y` (`+Z` glTF) with huge 5-fingered hands poised mid-clap in front of its tilted split-stitched mask and massive forward-tilted accordion clown ruff, matching the exact hunched posture and `[0.471, 0.788, 1.000]` un-rotated shelf footprint (`max_m: 0.611`) of `scenery/loop.glb`.
- **Key Anatomy (`27` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Tilted Split-Stitched Mask Head & Asymmetric 3D Eyes (`head`, `eye_sleepy`, `eye_wide`):** Faceted vintage ragdoll head split vertically down `lu = 0.50` by 6 bold dark-outlined twine X-stitches — soiled antique-linen cream with a sculpted heavy-lidded sleepy droopy eye on viewer's left (`-X`), dried-blood vintage crimson with a sculpted glossy wide-open staring button eye and jagged toothy grin on viewer's right (`+X`), and a dark charcoal-brown skullcap wrapping the crown and back.
  - **12-Pleat Accordion Clown Neck Ruff (`neck_ruff`):** True watertight 3D corrugated 4-ring ruff collar tilted `+52°` forward around the neck so the huge pleated fan frames the grinning mask head from behind and drapes over the chest, edged with crisp vintage crimson piping.
  - **Hunched Patched Dark Vest (`torso`):** Hunched charcoal-brown burlap torso featuring a compact stitched crimson square back patch with pale twine perimeter stitches.
  - **Ballooning Crimson-and-Cream Striped Bloomers (`bloomer_l`, `bloomer_r`):** Twin puffed faceted harlequin thighs painted with 6 bold vertical alternating dried-crimson and soiled-cream circus stripes with gathered waist/ankle crease shading.
  - **Pleated Ankle Ruffs, Ankles & Curled-Toe Jester Boots (`ankle_ruff_l/r`, `ankle_l/r`, `shoe_l/r`):** Miniature 6-pleat crimson-piped ankle ruffles atop dark charcoal ankles and chunky flat-soled jester boots resting cleanly on `Z = 0.000` with sharp upturned pointed elf toes.
  - **Long Spindly Stitched Arms & Huge 5-Fingered Clapping Hands (`arm_l/r`, `palm_l/r`, `finger_l0..4`, `finger_r0..4`):** Slender V-bent puppet arms with crimson-stained stitched joint bands leading into broad flat paddle palms and 10 individually sculpted, spaced eerie doll fingers with crimson-stained tips poised mid-clap.
- **Single OPAQUE PBR Material (`M_Stitchmirth`, `4 × 1024×1024` PNGs):**
  - Matte woven burlap/linen cloth (`roughness 0.64–0.92`, `metallic 0.0`), scuffed leather/felt boots (`roughness 0.46–0.76`), and glossy glass-button staring eye (`roughness 0.16`, subtle `0.10` readability emissive lift on the wide eyeball only).
  - Deterministic 27-island disjoint UV atlas with **`>=15.5px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`1,776` triangles, `4,644` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS stitchmirth 1776 triangles 27 outward shells`** (**ZERO** inconsistent, open, or non-manifold edges across all 27 shells including the 3D pleated ruffs, flat-soled curled boots, and all 10 sculpted fingers).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"stitchmirth"`, `exact_extras_model`: `{"model": "stitchmirth", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`.
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material.
   - `z_min_zero` & `max_extent_one`: `bbox_min = [-0.267912, -0.384078, 0.0]`, `dims = [0.535823, 0.768156, 1.0]`.
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.957232`, `min_dot_corner = 0.792975`, `0` degenerate faces).
   - `watertight_manifold`: `27` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `1 / 1` connected contact assembly.
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`stitchmirth.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`max_m = 0.611m`, `Z = 0.95m`, `75° vFOV`, `2.0m`) vs original `2,057`-tri `loop.glb` asset.

## Deliverables

- `stitchmirth.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_stitchmirth.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/stitchmirth_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
