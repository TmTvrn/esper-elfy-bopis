# Strutcrest (`strutcrest`, Gallery `#172` — Orbit League / Flick)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`strutcrest`** (**Strutcrest**, Gallery Source `#172`, Orbit League • Flick court, `scenery/loop.glb`, `max_m: 0.462`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`strutcrest.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `1,224` (vertex-colored, 0 UVs, 62 fragmented shells, `36.9%` inward normals) | **`2,016`** (100% watertight outward manifold, full PBR) | Within `1,400–2,200` hero budget |
| **Materials / Draw Calls** | `1` (`Material_0`, `COLOR_0`) | **`1` (`M_Strutcrest`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,513,540` bytes (`1.44 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `1,989` / `736` | `5,014` / `1,064` (`28` outward shells) | 100% manifold, 1 assembly |
| **Bounding Box (Blender XYZ)** | `[0.682, 0.705, 1.000]` (yawed ~45°) | `[0.764, 0.593, 1.000]` (facing straight `-Y`) | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette, Pose & Shelf Footprint:** Proud aristocratic stadium-mascot bird facing straight `-Y` Blender (`+Z` glTF) in its signature mid-parade strut pose from `casting/refs/strutcrest.jpg` — right foot firmly flat-soled on `Z = 0.000`, left leg bent sharply at the backward-facing avian hock and lifted boldly forward in mid-stride, scaled to match `flick` court's `0.462 m` shelf footprint.
- **Key Anatomy (`28` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **7-Lobe Scalloped Royal Peacock Fan Crest (`crest_fan`):** Thick, beveled transverse fan sweeping up and back behind the crown of the head, painted with a razor-sharp 7-pointed white starburst center, deep electric royal-cobalt field, 7 polar-corrected golden-outlined cobalt diamond eye-spots, chiseled stadium-gold outer bevel border, and bold golden radial ribs on the back face.
  - **Proud Chin-Up Head, Upturned Beak & Snooty Lavender Eyelids (`head`, `beak`, `eye_l`, `eye_r`):** Faceted pure-white avian face tilted upward with golden forehead crown cap, golden cheek wedges, royal-cobalt nape, seamless sharp upturned white beak with dark closed-mouth split & nostrils, and smooth half-closed rich-lavender almond eyelids with sleek curved jet-black lash arcs.
  - **Regal Neck & Puffed-Out Mascot Torso (`neck`, `torso`):** Slender cobalt neck with white front V-throat stripe atop a plump puffed-out white breast trimmed with a bold 3-point stadium-gold zigzag chevron collar and deep cobalt flanks/back.
  - **Jaunty Scalloped Wings & Broad Layered Tail Tuft (`wing_l`, `wing_r`, `tail_0..4`):** Short upturned 3-lobe scalloped royal-blue winglets with white-and-gold tips and bright diamond flecks, paired with a perky 5-feather fanned tail burst (crisp white vanes, royal-cobalt center chevrons, and golden tips).
  - **Strutting Bird Legs & Blue-Clawed 4-Toed Feet (`thigh_r/l`, `shin_r/l`, `foot_hub_r/l`, `toe_r0..3`, `toe_l0..3`):** Plump cobalt upper thigh cuffs, sturdy golden faceted shins with bold white zigzag sock bands, and splayed 4-toed (3 forward + 1 rear spur) golden feet tipped with sharp glossy royal-cobalt claws.
- **Single OPAQUE PBR Material (`M_Strutcrest`, `4 × 1024×1024` PNGs):**
  - Calibrated in both sRGB color and Rec.709 grayscale luma contrast against `strutcrest.jpg`: deep royal cobalt plumage (`roughness 0.48–0.52`), satin stadium-gold trim (`roughness 0.34`, `metallic 0.24`), crisp matte-satin ivory white (`roughness 0.56–0.60`), and smooth lilac eyelids (`roughness 0.30`).
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,016` triangles, `5,014` positions/normals/UV0, `4` embedded `1024×1024` PNGs: `baseColor`, `metallicRoughness` + `occlusion` ORM, `normal`, `emissive`).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS strutcrest 2016 triangles 28 outward shells`** (**0** inconsistent edges, **0** open/non-manifold edges, consistent outward winding on every shell).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"strutcrest"`, `extras: {"model": "strutcrest", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `clean_scene_graph` & `opaque_only`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform
   - `z_min_zero` & `max_extent_one`: `bbox_min_z = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.9649`, `min_dot_corner = 0.8311`, `0` degenerate faces)
   - `watertight_manifold`: `28` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`strutcrest.jpg`), Matched 3/4 Strut, Front (`-Y` Crest), Back/Side 3/4, and BOPIS Cart (`max_m=0.462m`, `Z=0.95m`, `75°` vFOV, `2.0m`) vs original `1,224`-tri `loop.glb` asset.

## Deliverables

- `strutcrest.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_strutcrest.py` — Deterministic Blender 5.3 (`bpy`) builder, PBR painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and validator telemetry
- `textures/strutcrest_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
