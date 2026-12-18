# Lord Gullet (`lord_gullet`, Gallery `#592` — Ring)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`lord_gullet`** (**Lord Gullet**, Gallery Source `#592`, home: `ring`, `scenery/loop.glb`, shelf footprint `max_m: 0.883`, `glass_nodes: 0`).

![Lord Gullet Proof Sheet](proof_sheet.png)

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`lord_gullet.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles** | `7,254` | **`2,008`** | **`72.32%` reduction** (`1,800–2,800` budget) |
| **Materials / Draw Calls** | Packed vertex-color proxy | **`1` (`M_LordGullet`, `OPAQUE`)** | Single draw call, 4×1K PBR |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`4,744,508` bytes (`4.52 MiB`)** | Packed 4×1024×1024 PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `7,798` | `3,356` / `1,104` (`50` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.603, 0.943]` | `[1.000, 0.537, 0.983]` | `Z_min = 0.0`, `max_extent = 1.0` |
| **Facing** | `-Y` Blender | **`-Y` Blender (`+Z` glTF)** | Gaping gullet, belly plate & fangs face shopper |

## Identity & Craftsmanship

- **Glutton-Ogre & Spectral Energy-Jaw Anatomy (`50` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Giant Luminous Electric-Magenta Spectral Jaws & 18 Crystalline Fangs (`upper_jaw`, `lower_jaw`, `upper_fang_0..8`, `lower_fang_0..8`):** Two dramatic horseshoe spectral energy arcs framing Lord Gullet from above (`z ≈ 0.98`) and below (grounded cleanly on `Z = 0.000`), bristling with `18` bold tapered crystalline plasma fangs (`9` upper pointing down, `9` lower pointing up) painted with deep royal-magenta plasma cores, razor-sharp white-pink electric crackle veins, and calibrated `emissive` energy highlights; both rear jaw horns anchor seamlessly behind his shoulders and legs into a single connected contact assembly.
  - **Corpulent Wrinkled Plum-Purple Body & Hammered Brass Belly Plate (`body_belly`, `belly_plate`, `strap_r/l`, `belt_back`, `buckle_r/l`):** Hunched, fat-folded aubergine-purple ogre body wearing an enormous domed antique-brass cauldron belly plate complete with hammered patina, underside soot, and an iconic diagonal battle-gash scratch — suspended by wide weathered dark-leather shoulder straps, a rear leather waistband, and twin chunky square brass buckles.
  - **Pinched Toad-Ogre Head, Blazing White Eyes, Gaping Gullet & Slimy Lolling Tongue (`head_snout`, `maw_cavity`, `eye_r/l`, `tongue`, `drool_0..1`):** Squat wrinkled head perched high on his shoulders with two blazing-white pinpoint eyes above a cavernous dark-crimson gaping maw, a thick wet grey-purple lolling tongue, and two glossy opaque saliva drool strands.
  - **Thick Grasping Arms, Triple-Banded Brass Wrist Bracers & Squat 3-Toed Legs (`arm_r/l`, `bracer_r/l`, `palm_r/l`, `finger_r_0..3`, `finger_l_0..3`, `leg_r/l`):** Massive reaching right hand (`-X`) and raised clutching left hand (`+X`, wearing an iron finger ring on his index finger) fitted with chunky grooved triple-banded antique-brass wrist bracers, grounded above two short 3-toed purple legs tucked right behind the lower glowing fangs.
- **Single OPAQUE PBR Material (`M_LordGullet`, `4 × 1024×1024` Packed PNGs):**
  - Mottled bruised plum-purple skin with horizontal fat-fold normals, hammered metallic antique-brass belly plate and wrist bracers (`metallic 0.76–0.84`), weathered dark leather straps, wet glossy tongue (`roughness 0.22`), and deep royal-magenta crystalline plasma with crisp white-pink lightning `emissive` veins.
  - Mathematically verified disjoint UV atlas with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## Triple-Validator Verification (100% PASS)

1. **`node tools/check-sculpt.mjs .../lord_gullet.glb`:** **Exit `0`** (`2008 triangles, 3356 positions, 3356 normals, 3356 UV0`, 4 embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS lord_gullet 2008 triangles 50 outward shells`** (`0` inconsistent, open, or non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"lord_gullet"`, `exact_extras_model`: `"lord_gullet"` (`{"model": "lord_gullet", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 0.790881`, `min_dot_corner = 0.337274`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `50` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Ref (`lord_gullet.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `7,254`-tri `loop.glb` node.

## Deliverables

- `lord_gullet.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_lord_gullet.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR texture painter, validator runner, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Geometry, UV, topology, and comparison telemetry
- `textures/lord_gullet_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lord_gullet/build_lord_gullet.py
```
