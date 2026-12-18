# Plumb Deepwell (`plumb_deepwell`, Gallery `#517` — Guild)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`plumb_deepwell`** (**Plumb Deepwell**, Gallery Source `#517`, home: `guild`, `scenery/station.glb`, shelf footprint `max_m: 0.75`, `glass_nodes: 0`).

![Plumb Deepwell Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`plumb_deepwell.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `9,028` | **`2,054`** | **`77.25%` reduction** (`1,400–2,200` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_PlumbDeepwell`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,350,092` bytes (`3.19 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `10,582` | `2,948` / `1,105` (`43` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.442, 0.981]` | `[1.000, 0.429, 0.978]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | `-Y` Blender | **`-Y` Blender (`+Z` glTF)** | Visor, harness & cosmic orb face shopper |

## Identity & Craftsmanship

- **Stout Cratered-Stone Cosmic Weightlifter Anatomy (`43` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Pitted Basalt-Stone Torso, Hooded Brow & Shovel Underbite Jaw (`stone_torso`, `stone_brow`, `eye_slit`, `amber_eye_0..3`, `stone_jaw`):** Barrel-chested, granite-basalt stone golem with a heavy overhanging stone brow above a dark recessed horizontal visor slit holding **4 glowing amber-gold beady eyes**, counterbalanced by a massive protruding upturned shovel-like underbite jaw.
  - **Massive Raised Stone Arms & Gripping Hands (`arm_r/l`, `palm_r/l`, `finger_r_0..2`, `finger_l_0..2`):** Wide, powerful elbow-to-elbow silhouette (`X = 1.000`) lifting the overhead iron barbell frame with chunky stone hands and pale-tipped gripping fingers wrapped around the twin cast-iron spheres.
  - **Overhead Rusted-Iron U-Bar, Twin Cast-Iron Spheres & Saturn-Tilted Cosmic Orb (`iron_ubar`, `iron_sphere_r/l`, `violet_orb`, `orbital_ring`, `energy_tether`, `stone_moon_0..5`):** Heavy tubular rusted-iron U-arch uniting twin cast-iron spheres (`±X`) framing a glowing deep-violet cosmic orb encircled by a Saturn-tilted (`22° / -18° / 6°`) glowing electric-purple orbital ring studded with `6` weathered stone satellite moons and anchored via a sleek violet energy tether into a single contact assembly.
  - **Woven Rust-Orange X-Harness, Waist Belt, Brushed-Steel Buckles & Coiled Hose (`harness_strap_a/b`, `harness_belt`, `steel_buckle_0..1`, `hose_loop_0..1`, `hose_tail_0..1`):** Bold rust-orange canvas chest X-straps and waist belt accented with `2` proud brushed-steel rectangular buckles, paired with a coiled corrugated tan utility hose and `2` hanging metallic coupling ends slung over the right shoulder (`-X`).
  - **Squat Grounded Stone Legs & Rusted-Iron Knee Pads (`leg_r/l`, `knee_pad_r/l`):** Two wide, three-toed flat-soled cratered stone legs planted cleanly on `Z = 0.000` with dark rusted-iron knee pads.
- **Single OPAQUE PBR Material (`M_PlumbDeepwell`, `4 × 1024×1024` Packed PNGs):**
  - Weathered warm-grey pitted granite-basalt stone (`roughness 0.64–0.94`, crisp micro-craters and height-derived normals), hammered rusted cast iron (`metallic 0.50–0.65` with warm rust mottling), woven rust-orange canvas webbing, corrugated tan rubber hose with brushed-steel couplings, and calibrated amber-gold eye + electric-violet orb/ring `emissive` highlights.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../plumb_deepwell.glb`:** **Exit `0`** (`2054 triangles, 2948 positions, 2948 normals, 2948 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS plumb_deepwell 2054 triangles 43 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"plumb_deepwell"`, `exact_extras_model`: `"plumb_deepwell"` (`{"model": "plumb_deepwell", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.775479`, `min_dot_corner = 0.396823`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `43` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`plumb_deepwell.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `9,028`-tri `station.glb` node.

## Deliverables

- `plumb_deepwell.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_plumb_deepwell.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/plumb_deepwell_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/plumb_deepwell/build_plumb_deepwell.py
```
