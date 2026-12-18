# Smogtusk (`smogtusk`, Gallery `#227` — Forge)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`smogtusk`** (**Smogtusk**, Gallery Source `#227`, home: `forge`, `scenery/station.glb`, `max_m: 0.449`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`smogtusk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,493` | **`1,716`** | **`+14.9%`** (within `1,400–2,200` budget) |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Smogtusk`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,243,664` bytes (`3.09 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,577` | `4,282` / `908` (`26` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.977, 0.714, 1.000]` | `[0.992, 0.752, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Chunky, faceted forged cast-iron furnace brute charging dynamically forward (`-Y` Blender / `+Z` glTF) with twin broad shoulder smokestacks topping out at `Z = 1.000`, closely matching `scenery/station.glb`'s `[0.977, 0.714, 1.000]` shelf footprint (`max_m: 0.449`).
- **Key Anatomy (`26` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Hunched V-Tapered Cast-Iron Torso & Dorsal Boiler Carapace (`torso`, `back_plate`):** Broad trapezoid shoulders tapering to a dark soot-charred armored pelvis with a sculpted upper-back boiler plate (preserving the headless furnace-chest anatomy faithfully from `smogtusk.jpg`).
  - **Twin Hollow-Rimmed Shoulder Smokestacks (`stack_l`, `stack_r`):** Chunky tapered flue pipes rising directly from the sloped shoulders with crisp dark charred-iron top rims opening into recessed molten orange-amber glowing flue interiors.
  - **Hero Arched Chest Furnace Grate (`furnace_hood`, `furnace_brow`, `furnace_core`, `grate_bar_0..6`):** Protruding beveled cast-iron oven-arch housing topped by a vertical-ribbed brow, framing `7` bold vertical dark forged-iron grate bars silhouetted in front of a recessed blazing orange-amber furnace core.
  - **Massive Pauldron Arms & Hooked C-Pincer Claw Gauntlets (`arm_l/r`, `claw_l/r`, `thumb_l/r`):** Contralateral charging pose (left arm swung forward into the foreground, right arm pulled back at the elbow), each terminating in a heavy curved outer knuckle claw and opposing inner thumb hook.
  - **Striding Armored Legs & Cloven 2-Toed Forged-Iron Hooves (`leg_r/l`, `hoof_r0/r1`, `hoof_l0/l1`):** Right leg striding forward with a broad split 2-toed iron hoof resting flat on `Z = 0.000`; left leg pushing off dynamically behind with matching cloven toes.
- **Single OPAQUE PBR Material (`M_Smogtusk`, `4 × 1024×1024` PNGs):**
  - Gritty hammered dark soot-black cast iron mottled with weathered brick-rust terracotta bands, vertical soot streaks, matte charred iron grate bars, and saturated molten orange-amber emissive heat inside the chest firebox and twin smokestack flues.
  - Deterministic disjoint UV atlas with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`1,716` triangles, `4,282` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS smogtusk 1716 triangles 26 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `26` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"smogtusk"`
   - `exact_extras_model`: `{"model": "smogtusk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals, `0` degenerate faces
   - `watertight_manifold`: `26` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`smogtusk.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `station.glb`.

## Deliverables

- `smogtusk.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_smogtusk.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and dimension telemetry
- `textures/smogtusk_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
