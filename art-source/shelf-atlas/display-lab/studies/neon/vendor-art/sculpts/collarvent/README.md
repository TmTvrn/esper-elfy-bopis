# Collarvent (`collarvent`, Gallery `#333` — Metal)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`collarvent`** (**Collarvent**, Gallery Source `#333`, home: `metal`, `scenery/loop.glb`, `max_m: 0.575`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`collarvent.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,908` | **`1,056`** | **`-44.65%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Collarvent`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,536,484` bytes (`1.47 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,414` / `592` (`33` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.950, 0.589, 1.000]` | `[0.970, 0.600, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Swaggering faceted industrial automaton facing straight `-Y` (`+Z` glTF) in a wide-legged riveted trench-coat stance, wearing a massive forward-tilted octagonal louvered vent collar under a battle-dented verdigris-copper helmet with a glowing stepped acid-green visor bar, right fist tucked nonchalantly into its coat pocket and left hand extended in a bold chunky two-finger peace sign — matching the `[0.950, 0.589, 1.000]` shelf footprint and `max_m = 0.575` scale of `scenery/loop.glb`.
- **Key Anatomy (`33` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Dented Verdigris-Copper Dome Helmet (`head`):** Flat-faceted oxidized copper dome with an authentic 3D upper-left forehead dent, overhanging brow ridge, and deep recessed black visor slit housing a glowing acid-neon-green stepped horizontal visor bar.
  - **Forward-Tilted Octagonal Riveted Vent Collar (`collar`, `collar_post_0..7`):** Hollow 8-sided dark cast-iron high collar pitched forward-down `+17°` to frame the visor, reinforced by eight proud beveled corner buttress pillars studded with burnished steel rivets framing recessed electric-green vertical louvered vent bays around all 8 sides.
  - **Flared Open Riveted Trench Coat (`torso_core`, `shoulder_yoke`, `coat_back`, `coat_r/l`, `placket_r/l`, `pocket_r`):** Dark charcoal forged-iron inner tunic and wide A-line coat panels trimmed with oxidized verdigris lapels, heavy bottom hem bands, dual raised riveted front plackets, and a boxy right hip pocket.
  - **Asymmetric Swaggering Arms & Peace-Sign Hand (`arm_r_upper/fore`, `cuff_r`, `hand_r`, `arm_l_upper`, `sleeve_l`, `palm_l`, `finger_v1/v2`, `finger_curled`, `thumb_l`):** Angular bent right arm with verdigris riveted cuff tucking its dark iron fist into the right pocket; flared left coat sleeve extending a chunky verdigris hand throwing a clear open-V two-finger peace sign.
  - **Wide-Stance Trousers & Beveled Boots (`leg_r/l`, `boot_r/l`):** Faceted dark charcoal trousers anchored onto chunky beveled verdigris-iron boots with thick iron soles resting dead-flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Collarvent`, `4 × 1024×1024` PNGs):**
  - Painterly pixelated oxidized verdigris-copper with warm brown iron-oxide rust patches (`metallic 0.12–0.70`, `roughness 0.36–0.86`), weathered dark charcoal cast-iron (`metallic 0.45–0.88`, `roughness 0.34–0.80`), raised burnished steel rivets (`metallic 0.92`, `roughness 0.18–0.28`), and saturated radioactive acid-green emissive visor & louvered collar vents (`Emission Strength 1.35`).
  - Deterministic disjoint UV atlas across all 33 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"collarvent"`, `extras: {"model": "collarvent", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS collarvent 1056 triangles 33 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 33 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `33` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`collarvent.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.575`) side-by-side vs original `1,908`-tri `loop.glb` asset.

## Deliverables

- `collarvent.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_collarvent.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/collarvent_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
