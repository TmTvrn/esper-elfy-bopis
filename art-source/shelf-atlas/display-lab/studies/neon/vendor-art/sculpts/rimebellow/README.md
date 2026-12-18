# Rimebellow (`rimebellow`, Gallery `#212` — Front39)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`rimebellow`** (**Rimebellow**, Gallery Source `#212`, home: `front39`, `scenery/loop.glb`, shelf footprint `max_m: 0.602`, `glass_nodes: 0`).

![Rimebellow Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`rimebellow.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `1,528` | **`1,680`** | Crisp low-poly target (`1,400–2,200` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_Rimebellow`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,965,032` bytes (`3.78 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,498` | `4,592` / `892` (`26` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.714, 0.871]` | `[0.889, 1.000, 0.864]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | Off-axis proxy | **`-Y` Blender (`+Z` glTF)** | Hollow frosty bell faces shopper |

## Identity & Craftsmanship

- **Frostbitten Hand-Walking Bellows Anatomy (`26` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Swollen Frost-Cracked Bellows Sac (`bellows_sac` + `shoulder_ridge_0..3`):** Heavy, suspended, faceted flesh-bladder torso mottled in weathered cold slate-grey dead skin and dark maroon capillary veins, fractured across its lower-front belly with razor-sharp glowing electric-cyan cryo-fissure cracks.
  - **Hollow Ringed Bellows Trumpet Nozzle (`trumpet_nozzle` + `rime_shard_0..7`):** Single watertight folded hollow-vessel ring stack extending straight forward (`-Y`) and gently downward from the bellows collar — organic accordion-ringed outer trunk flaring into a thick craggy white rime-crust mouth rim (accented with `8` stubby crystalline rime crust chunks) and diving deep inside a genuine 3D hollow crimson-ribbed throat cavity.
  - **Asymmetrical Bony Hand-Walking Limbs (`arm_r/l`, `palm_r/l`, `finger_r_0..3`, `finger_l_0..3`):** Preserves the exact asymmetrical stride stance from `casting/refs/rimebellow.jpg` — right arm (`-X`) bent sharply at the bony elbow onto `4` arched clawed fingers grounded on `Z = 0.000`, and left arm (`+X`) reaching long and forward onto a broad splayed `4`-fingered hand with pale bone-ivory frostbitten fingertips planted squarely on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Rimebellow`, `4 × 1024×1024` Packed PNGs):**
  - Moody frostbitten slate-grey skin (`roughness 0.44–0.86`), dark bruised maroon capillary veins, damp crimson-ribbed inner throat (`roughness 0.28–0.44`), granular white rime crust (`roughness 0.38–0.78`), and fine electric-cyan cryo-crack `emissive` highlights calibrated for Khronos PBR Neutral studio and BOPIS window-shelf readability.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../rimebellow.glb`:** **Exit `0`** (`1680 triangles, 4592 positions, 4592 normals, 4592 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS rimebellow 1680 triangles 26 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"rimebellow"`, `exact_extras_model`: `"rimebellow"` (`{"model": "rimebellow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `26` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`rimebellow.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `1,528`-tri `loop.glb` node.

## Deliverables

- `rimebellow.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_rimebellow.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/rimebellow_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rimebellow/build_rimebellow.py
```
