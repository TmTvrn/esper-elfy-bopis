# Wickwarden Tallow (`wickwarden_tallow`, Gallery `#495` — Afterlight)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`wickwarden_tallow`** (**Wickwarden Tallow**, Gallery Source `#495`, home: `afterlight`, `scenery/attic.glb`, `max_m: 0.466`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`wickwarden_tallow.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `9,513` | **`2,876`** | **`-69.77%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_WickwardenTallow`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,134,312` bytes (`2.04 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `9,153` | `2,952` / `1,504` (`35` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.825, 0.567, 1.000]` | `[0.852, 0.545, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Cheerfully tilted plump beeswax candle guardian facing straight `-Y` (`+Z` glTF), raising a burnished antique-brass candle snuffer in his right hand (`-X`) and extending a welcoming thumb-up mitten in his left (`+X`), matching the `[0.825, 0.567, 1.000]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`35` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Plump Melted Beeswax Body & Carved Smiling Face (`body_wax`, `drip_0..9`):** Softly tapered honey-cream wax torso & rounded dome head with a seamlessly mapped front face (`U = 0.50` centered `-Y`) featuring warm caramel-shaded round eye dimples and a cheerful crescent smile, accented by 10 sculpted 3D teardrop wax drips along the crown, temples, arms, and belly.
  - **3 Braided Smoldering Crown Wicks (`wick_0..2`):** Staggered twisted cotton wicks emerging from the melted dome with charred upper shafts and glowing orange-red smoldering ember tips.
  - **Chestnut Felted-Wool Shoulder Capelet (`cape_mantle`, `cape_collar`, `cape_lapel_l/r`):** Cozy draped shoulder cloak, thick rolled hood-collar, and crossed triangular front chest lapels pinched neatly under the smiling chin.
  - **Braided Hemp Rope Belt & 4 Spare Candle Stubs (`rope_belt`, `stub_0..3`):** Twisted straw-hemp waist cord suspending 4 bright cream-tallow spare candle stubs cleanly across the front belly.
  - **Antique Brass Candle Snuffer (`snuffer_rod`, `snuffer_pommel`, `snuffer_collar`, `snuffer_hinge`, `snuffer_bell`):** Diagonal turned brass shaft passing cleanly through the raised `-X` wax fist up to the swivel hinge (`Z = 1.000`), suspending a genuine 3D hollow flared brass snuffer bell with soot-darkened interior hovering clear beside the 3 wicks.
  - **Plump Wax Arms & Carved Warm-Oak Wooden Clogs (`arm_r`, `arm_l`, `thumb_l`, `leg_r`, `leg_l`, `clog_r`, `clog_l`):** Rounded wax mittens and stubby ankles seated snugly inside chunky carved caramel-oak clogs resting strictly flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_WickwardenTallow`, `4 × 1024×1024` PNGs):**
  - Warm honey-cream beeswax (`roughness 0.24–0.54`, caramel carved-face AO/normal depth), matte felted cinnamon-chestnut wool (`roughness 0.82–0.98`), metallic burnished antique brass (`metallic 0.90`, `roughness 0.20–0.46`, soot-blackened hollow interior), braided hemp rope, satin carved oak clogs (`roughness 0.38–0.72`), and emissive smoldering wick tips (`Emission Strength 1.35`).
  - Deterministic disjoint UV atlas with **`>=15px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"wickwarden_tallow"`, `extras: {"model": "wickwarden_tallow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS wickwarden_tallow 2876 triangles 35 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 35 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.816586`, `min_dot_corner = 0.561474`, `0` degenerate faces).
   - `watertight_manifold`: `35` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`wickwarden_tallow.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `9,513`-tri `attic.glb` asset.

## Deliverables

- `wickwarden_tallow.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_wickwarden_tallow.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/wickwarden_tallow_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
