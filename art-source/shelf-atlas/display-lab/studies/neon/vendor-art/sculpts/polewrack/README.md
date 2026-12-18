# Polewrack (`polewrack`, Gallery `#238` — Signal)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`polewrack`** (**Polewrack**, Gallery Source `#238`, home: `signal`, `scenery/loop.glb`, shelf footprint `max_m: 0.469`, `glass_nodes: 0`).

![Polewrack Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`polewrack.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `1,526` | **`2,092`** | Crisp low-poly target (`1,400–2,200` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_Polewrack`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`4,123,368` bytes (`3.93 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,588` | `4,085` / `1,170` (`62` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.897, 0.894]` | `[1.000, 0.885, 0.948]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | Off-axis proxy | **`-Y` Blender (`+Z` glTF)** | Twin glowing poles face shopper |

## Identity & Craftsmanship

- **Bipolar Magnetic Arch-Beast Anatomy (`62` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Horseshoe Sinewy Flesh Arch Core (`arch_flesh` + `tendon_0..3`):** Steep arched horseshoe slab of raw stretched crimson muscle and taut underbelly tendon cords, webbed with glowing cobalt-blue branching veins creeping back from the left (`-X`) pole and fiery crimson-red veins creeping back from the right (`+X`) pole.
  - **Twin Glowing Magnetic Pole End-Caps (`pole_cap_blue`, `pole_cap_red`):** Bold chamfered octagonal pole snouts framed in dark weathered rusted-iron bezels, with dedicated high-res UV islands rendering electric cobalt-blue lightning fissures on the left (`-X`) and blood-red X-patterned arterial fissures on the right (`+X`).
  - **9 Segmented Riveted Dorsal Armor Plates (`armor_plate_0..8`) & 14 Hero Bolt Rivets (`rivet_0..13`):** Overlapping convex beveled gunmetal-steel plates spanning the upper dorsal ridge from collar to crown, studded with raised rusted-bronze bolt heads and painted perimeter seam corrosion.
  - **20 Forged-Iron Pyramidal Dorsal Spikes (`spike_0..19`):** Twin staggered crest rows plus outer shoulder spurs providing Polewrack's unmistakable jagged silhouette across front, 3/4, side, and shelf views.
  - **4 Splayed Angular Quadruped Legs (`leg_0..3`), Knee Cuffs (`knee_cuff_0..3`), & Flared Iron Hooves (`hoof_0..3`):** Braced angular armored-and-flesh limbs with riveted knee cuffs terminating in dark rusty truncated-pyramid iron hooves grounded strictly flat on `Z = 0.000` (outward `-Z` sole winding verified).
- **Single OPAQUE PBR Material (`M_Polewrack`, `4 × 1024×1024` Packed PNGs):**
  - Weathered gunmetal steel (`roughness 0.32–0.86`, `metallic 0.12–0.60`), burnt-orange rust streaks, damp crimson sinew (`roughness 0.28–0.56`), and rich saturated blue/red emissive maps calibrated for Khronos PBR Neutral studio and BOPIS shelf readability.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../polewrack.glb`:** **Exit `0`** (`2092 triangles, 4085 positions, 4085 normals, 4085 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS polewrack 2092 triangles 62 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"polewrack"`, `exact_extras_model`: `"polewrack"` (`{"model": "polewrack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.879458`, `min_dot_corner = 0.688712`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `62` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`polewrack.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `1,526`-tri `loop.glb` node.

## Deliverables

- `polewrack.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_polewrack.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/polewrack_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/polewrack/build_polewrack.py
```
