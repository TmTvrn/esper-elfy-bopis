# Kindlejaw (`kindlejaw`, Gallery `#462` — Forge)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`kindlejaw`** (**Kindlejaw**, Gallery Source `#462`, home: `forge`, `scenery/station.glb`, `max_m: 0.449`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`kindlejaw.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `7,410` | **`2,576`** | **`-65.24%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Kindlejaw`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,161,712` bytes (`3.02 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,539` | `6,449` / `1,398` (`57` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.996, 0.953]` | `[1.000, 0.940, 0.999]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hulking dark volcanic basalt forge-brawler kaiju in a wide boxing-guard stance facing `-Y` (`+Z` glTF), matching `scenery/station.glb`'s shelf footprint (`max_m: 0.449`, normalized XYZ `[1.000, 0.940, 0.999]` vs original `[1.000, 0.996, 0.953]`) with a **65.24% triangle reduction** (`7,410` → `2,576` tris).
- **Key Anatomy (`57` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Furnace-Grate Volcanic Head (`head`, `crest_0..2`, `headband`, `band_tail_0/1`, `eye_r/l`, `jaw_sill`, `jaw_fire`, `jaw_bar_0..4`):** Chiseled blocky volcanic charcoal skull topped by `3` parallel jagged rock mohawk crests, a dark charred braided hemp warrior rope headband with twin flowing tattered crimson tails, `2` fierce downward-slanted blazing red-orange eyes under a heavy brow, and Kindlejaw's signature U-shaped dark weathered-bronze furnace-grate lower jaw with `5` bold vertical bronze bars framing a roaring golden-amber furnace firebox.
  - **Cracked-Lava Torso, Bronze Harness & Tattered Loincloth (`torso`, `strap_r/l`, `belt`, `buckle`, `loincloth`, `spine_0..3`):** Broad hunched volcanic basalt chest split by sparse glowing crimson-orange magma fissures, twin curved riveted bronze shoulder harness straps, `4` jagged dorsal basalt back spines, a crimson-leather & bronze-trimmed waist belt with a slotted 3-bar bronze buckle, and a scorched tattered crimson loincloth.
  - **Boxing-Guard Boulder Arms & Riveted Knuckle-Duster Fists (`uarm_r/l`, `farm_r/l`, `wrap_arm_r/l`, `fist_r/l`, `knuckle_r0..2/l0..2`):** Pinch-free articulated muscular volcanic arms wrapped in overlapping deep-crimson battle-cloth bandages; massive right fist (`-X`) thrust low-forward in power guard and left fist (`+X`) cocked high in haymaker guard, each armed with `3` separated chunky beveled and riveted weathered-bronze knuckle-duster plates.
  - **Grounded Kaiju Legs, Bronze Thigh Band & Spiky Tail (`thigh_r/l`, `thigh_band_r`, `shin_r/l`, `foot_r/l`, `toe_r0..2/l0..2`, `tail`, `tspine_0..2`):** Wide stomping articulated volcanic legs with a chunky riveted weathered-bronze band around the right thigh/knee, broad flat-soled basalt feet resting strictly on `Z = 0.000` each armed with `3` beveled weathered-bronze toe-caps, and a sweeping segmented volcanic kaiju tail curling outward-upward to `-X` with `3` dorsal basalt tail spikes.
- **Single OPAQUE PBR Material (`M_Kindlejaw`, `4 × 1024×1024` PNGs):**
  - High-contrast matte porous charcoal basalt (`roughness 0.86–0.96`) with sparse glowing crimson-orange magma veins, dark soot-aged hammered wrought bronze (`metallic 0.80`, `roughness 0.26–0.76`) with dark-rimmed raised rivets, matte golden-amber furnace firebox & blazing red-orange eyes (`emissive <= 0.90`, `roughness 0.86–0.88` to prevent specular washout), dark charred braided rope, and deep crimson battle-wraps.
  - Deterministic disjoint 57-tile UV atlas (`>= 14px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,576` triangles, `6,449` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS kindlejaw 2576 triangles 57 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `57` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"kindlejaw"`
   - `exact_extras_model`: `{"model": "kindlejaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.858697`, `min_dot_corner = 0.575858`, `0` degenerate faces)
   - `watertight_manifold`: `57` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`kindlejaw.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `7,410`-tri `station.glb` asset.

## Deliverables

- `kindlejaw.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_kindlejaw.py` — Deterministic Blender 5.3 (`bpy`) build, 57-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/kindlejaw_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
