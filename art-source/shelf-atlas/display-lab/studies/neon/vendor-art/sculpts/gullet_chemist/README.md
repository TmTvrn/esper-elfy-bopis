# Vintner Sour (`gullet_chemist`) — Neon Vendor-Art Low-Poly Sculpt

- **Display Name:** Vintner Sour
- **Engine Node ID:** `gullet_chemist`
- **Gallery Source:** `#50` (Gloop Lab Island · `scenery/station.glb`, up to `0.779 m`)
- **Shell Consolidation:** Replaces BOTH `gullet_chemist` (`14,167` tris) AND the separate transparent glass shell `gullet_chemist_shell` (`664` tris) with **1 single OPAQUE PBR mesh** (`M_GulletChemist`, `1` draw call)!
- **Triangle Optimization:** **`3,512` tris** vs `14,831` combined packed tris in `station.glb` (**`-76.32%` reduction**)
- **UV Seam Hygiene:** Clean **`6 px` UV gutter dilation** on all `67` non-overlapping UV islands with `>= 14 px` inter-material zone separation (zero cross-material seam bleed).

## Visual Fidelity & Material Separation (`gullet_chemist.jpg`)
1. **Consolidated OPAQUE Glass Alchemical Decanter (`replaces_shell_id: "gullet_chemist_shell"`):**
   - Bulbous twin-spouted laboratory flask held in the viewer's left hand (`-X`), achieving transparent-glass depth strictly inside `alphaMode == OPAQUE`: glossy smoked dark-crystal upper dome (`roughness 0.045`) with crisp Fresnel rims and studio window catchlights over a luminous bubbling neon acid-lime lower liquid hemisphere, bright meniscus ring, and twin curved glass overflow spouts pouring connected neon lime drips.
2. **Glossy Wet-Burgundy Amphibian-Alchemist Body & Gaping Toothy Snout:**
   - Plump pear-shaped wet-burgundy belly (`roughness 0.14–0.32`), short sturdy webbed legs/toes grounded cleanly on `Z = 0.0`, and thick curled tail sweeping behind-left (`-X`).
   - Long sinuous arching gooseneck leading into an elongated gaping jaw armed with twin close-set pale pearly pin-eyes, `16` sculpted watertight ivory needle fangs (`9` upper, `7` lower), and a glowing neon acid-lime gullet stream pouring directly into the decanter neck.
3. **Sommelier Linen Bib, Folded Towel & Potion Belt:**
   - Matte woven cream-parchment bib (`roughness 0.88`) draped cleanly outside the chest contour with zero belly clipping, anchored by a tied neck bow and splattered with `3` vibrant acid-lime chemistry stains.
   - Twisted hemp rope belt slung across the belly carrying `5` speckled tan corked stoneware/gourd potion flasks (`roughness 0.62–0.92`).
   - Viewer's right arm (`+X`) supporting a pleated cream-linen sommelier towel over the forearm and raising `3` long splayed fingers tipped with wide circular glossy rosy-pink concave suction-cup pads (`3` matching pads also cradle the glass flask).

## Zero-Defect Preflight & Contract Verification (`12 / 12 PASS`)

| Gate | Result | Metric |
| --- | --- | --- |
| `check_sculpt` (`tools/check-sculpt.mjs`) | **PASS** | Exit `0`, `3,512` tris, `2,941` raw verts, 4 embedded `1024×1024` PNGs |
| `exact_root_node_name` | **PASS** | `"gullet_chemist"` |
| `exact_extras_model` | **PASS** | `{"model": "gullet_chemist", "study": "neon-vendor-sculpts", "expected_assemblies": 1, "replaces_transparent_shell": true, "replaces_shell_id": "gullet_chemist_shell"}` |
| `opaque_only` | **PASS** | `["OPAQUE"]` (`M_GulletChemist`) |
| `clean_scene_graph` | **PASS** | `1` scene / `1` node / `1` mesh / `1` primitive / identity transform |
| `z_min_zero` | **PASS** | `Z_min = 0.0` (grounded wide webbed feet) |
| `max_extent_one` | **PASS** | Blender dims `[0.8509, 0.3940, 1.0000]` (vs original `[0.8731, 0.5176, 1.0000]`) |
| `normals_zero_opposing` | **PASS** | `0` opposing mean/corner normals (`min_dot_mean = 0.774`, `min_dot_corner = 0.318`), `0` degenerate faces |
| `watertight_manifold` | **PASS** | `65` closed shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells |
| `zero_same_shell_crossings` | **PASS** | `0` non-adjacent crossings, `0` shared-vertex crossings |
| `expected_assembly_count` | **PASS** | `1` connected grounded contact component (`expected = 1`) |
| `uv_clean` | **PASS** | `0` exact 2D overlaps, `0` OOB UVs, `0` zero-area UV tris |

## Deliverables
- `gullet_chemist.glb` (`2.54 MiB`) — Production low-poly OPAQUE PBR glTF 2.0 binary
- `build_gullet_chemist.py` — Reproducible headless Blender 5.3 (`bpy`) geometry, 1K PBR painter (`6 px` dilation), glTF exporter, preflight runner & proof-sheet builder
- `proof_sheet.png` — Mandatory 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart `2.0 m` (`Z=0.95m, 75° vFOV`) comparison sheet (`Khronos PBR Neutral`, `#808080` studio)
- `metrics.json` & `preflight.json` — Full re-imported GLB topology, UV, contact-assembly, and comparison metrics
- `textures/` — `gullet_chemist_albedo.png`, `gullet_chemist_orm.png`, `gullet_chemist_normal.png`, `gullet_chemist_emissive.png` (`4 × 1024×1024` PNG)
