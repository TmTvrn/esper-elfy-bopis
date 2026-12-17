# Quiver Glop (`jelly_gardener`) — Neon Vendor-Art Low-Poly Sculpt

- **Display Name:** Quiver Glop
- **Engine Node ID:** `jelly_gardener`
- **Gallery Source:** `#63` (Gloop Lab Island · `scenery/station.glb`, up to `0.836 m`)
- **Pairs With:** `jellykeep` (Slime Division / Gloop Lab)
- **Shell Consolidation:** Replaces BOTH `jelly_gardener` (`5,985` tris) AND the separate transparent glass shell `jelly_gardener_shell` (`672` tris) with **1 single OPAQUE PBR mesh** (`M_JellyGardener`, `1` draw call)!
- **Triangle Optimization:** **`3,414` tris** vs `6,657` combined packed tris in `station.glb` (**`-48.72%` reduction**)

## Visual Fidelity & Material Separation (`jelly_gardener.jpg`)
1. **Towering Question-Mark (`?`) Cranberry-Ruby Jelly Creature (OPAQUE Translucent-Glass PBR):**
   - Sweeps smoothly out of the wooden tub's swirling jelly pool through a slender S-waist up into a lush, plump hovering `?` dome peering down at the gardener.
   - Achieves a jewel-like translucent blown-glass jelly look strictly within `alphaMode == OPAQUE` using a deep ruby core (`#33020B`) fading to luminous cherry-raspberry subsurface rims (`#EB2452`), mirror-wet roughness (`0.035–0.09`), subtle internal micro-bubbles, crisp curved white studio-window specular catchlights, and **two glistening flush-embedded bubble-eyes** nestled in the upper-left front dome.
2. **Lanky Butter-Yellow Puppet Gardener (`-X` to center):**
   - Elongated flat butter-yellow pill head pointing `+X` toward the jelly, featuring two glossy dark espresso bead eyes perched along the upper-front ridge, a crisp dark deadpan horizontal mouth line across the `-Y` front face, and a knotted smoky olive-moss woven bandana with two fluttering tails trailing left (`-X`).
   - Skinny knobbly twig neck (with Adam's apple bulge), slender leaning torso, and knobbly stick arms.
3. **Glossy Smoky Olive-Moss Rubber Waders, Suspenders & Flared Gloves:**
   - Distinct wet-rubber sheen (`roughness = 0.16–0.30`) contrasting sharply against the matte woven bandana (`0.68`) and matte natural oak wood (`0.62–0.90`).
   - Wide braced rubber boots grounded cleanly on `Z = 0.0`, baggy knee-puffed trousers, slim shoulder suspender straps with two gleaming brass waist rivets (`metallic = 0.90`), raised left flared gauntlet gripping a gnarled forked Y-shaped wooden dowsing branch, and right flared glove cradling the wooden tub.
4. **Warm Oak Vertical-Stave Garden Tub:**
   - Tapered circular barrel with 16 vertical plank stave seams, recessed woodgrain normal map, and two slim cooper hoop bands holding the glossy cranberry jelly pool.

## Zero-Defect Preflight & Contract Verification (`12 / 12 PASS`)

| Gate | Result | Metric |
| --- | --- | --- |
| `check_sculpt` (`tools/check-sculpt.mjs`) | **PASS** | Exit `0`, `3,414` tris, `2,514` raw verts, 4 embedded `1024×1024` PNGs |
| `exact_root_node_name` | **PASS** | `"jelly_gardener"` |
| `exact_extras_model` | **PASS** | `{"model": "jelly_gardener", "study": "neon-vendor-sculpts", "expected_assemblies": 1, "replaces_transparent_shell": true, "replaces_shell_id": "jelly_gardener_shell"}` |
| `opaque_only` | **PASS** | `["OPAQUE"]` (`M_JellyGardener`) |
| `clean_scene_graph` | **PASS** | `1` scene / `1` node / `1` mesh / `1` primitive / identity transform |
| `z_min_zero` | **PASS** | `Z_min = 0.0` (grounded wide boots) |
| `max_extent_one` | **PASS** | Blender dims `[0.5633, 0.1943, 1.0000]` (vs original `[0.5989, 0.2427, 1.0000]`) |
| `normals_zero_opposing` | **PASS** | `0` opposing mean/corner normals (`min_dot_mean = 0.388`, `min_dot_corner = 0.107`), `0` degenerate faces |
| `watertight_manifold` | **PASS** | `40` closed shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells |
| `zero_same_shell_crossings` | **PASS** | `0` non-adjacent crossings, `0` shared-vertex crossings |
| `expected_assembly_count` | **PASS** | `1` connected grounded contact component (`expected = 1`) |
| `uv_clean` | **PASS** | `0` exact 2D overlaps, `0` OOB UVs, `0` zero-area UV tris |

## Deliverables
- `jelly_gardener.glb` (`2.19 MiB`) — Production low-poly OPAQUE PBR glTF 2.0 binary
- `build_jelly_gardener.py` — Reproducible headless Blender 5.3 (`bpy`) geometry, 1K PBR painter, glTF exporter, preflight runner & proof-sheet builder
- `proof_sheet.png` — Mandatory 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart `2.0 m` (`Z=0.95m, 75° vFOV`) comparison sheet (`Khronos PBR Neutral`, `#808080` studio)
- `metrics.json` & `preflight.json` — Full re-imported GLB topology, UV, contact-assembly, and comparison metrics
- `textures/` — `jelly_gardener_albedo.png`, `jelly_gardener_orm.png`, `jelly_gardener_normal.png`, `jelly_gardener_emissive.png` (`4 × 1024×1024` PNG)
