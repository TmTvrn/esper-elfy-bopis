# Kilnmouth (`kilnmouth`, Gallery `#211` — Forge)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`kilnmouth`** (**Kilnmouth**, Gallery Source `#211`, home: `forge`, `scenery/station.glb`, `max_m: 0.449`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`kilnmouth.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw / Packed)** | `1,578` raw (`1,554` packed) | **`1,504`** | **`-4.69%`** vs raw |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Kilnmouth`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,787,436` bytes (`2.66 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,419` | `3,554` / `788` (`19` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.827, 1.000, 0.931]` | `[0.819, 1.000, 0.928]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Squat, faceted barrel-bodied living kiln/forge creature facing straight `-Y` (`+Z` glTF) on 4 stout blocky angular bent legs, matching the exact `[0.827, 1.000, 0.931]` shelf footprint of `scenery/station.glb`.
- **Key Anatomy (`19` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Faceted Kiln Barrel Torso (`body`):** 12-sided elongated masonry-and-clay barrel arched along the spine with dense branching arterial crimson veins wrapping down the flanks and glowing molten fissures feeding into the dorsal chimney bases.
  - **Protruding Octagonal Furnace Collar (`maw_collar`):** Watertight closed 8-sided chamfered stone collar framing the recessed firebox mouth with a dark soot-charred front lip and warm deep ember bounce along the inner throat.
  - **Recessed Blazing Hearth (`furnace_core`) & 5 Vertical Iron Grate Bars (`bar_0..4`):** Domed roaring furnace fire (deep ember-red perimeter -> vivid forge-orange flames -> focused lower-center golden hotspot) set cleanly behind 5 bold dark forged-iron vertical grate bars anchored top and bottom into the collar.
  - **5 Stepped Hollow-Top Dorsal Chimneys (`chimney_0..4`):** Tapered polygonal kiln smokestacks arrayed along the dorsal ridge in a stepped arch peaking at `Z = 0.928`, each modeled with a genuine 3D recessed glowing molten crater opening and rising fiery vein streaks along its flared base.
  - **4 Stout Angular Bent Legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`):** Chunky chamfered-box quadruped limbs with outward-jutting knees and flat coplanar soles planted strictly on `Z = 0.000`.
  - **Rear Ash-Door Hatch (`rear_hatch_frame`, `rear_hatch_door`):** Beveled stone frame and soot-darkened cast-iron rear firebox hatch plate faithfully matching `scenery/station.glb`'s rear silhouette.
- **Single OPAQUE PBR Material (`M_Kilnmouth`, `4 × 1024×1024` PNGs):**
  - Weathered terracotta/sandstone kiln clay (`roughness 0.78–0.96`), deep recessed arterial dried-blood crimson veins (`roughness 0.42–0.68`, normal-carved grooves), matte weathered masonry collar, hammered soot-darkened forged iron grate bars & rear hatch (`metallic 0.62–0.80`), and controlled emissive hearth/chimney-crater glow (`Emission Strength 1.35`).
  - Deterministic disjoint UV atlas with **`>=18px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"kilnmouth"`, `extras: {"model": "kilnmouth", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS kilnmouth 1504 triangles 19 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 19 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.852017`, `min_dot_corner = 0.645743`, `0` degenerate faces).
   - `watertight_manifold`: `19` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`kilnmouth.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `station.glb` asset.

## Deliverables

- `kilnmouth.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_kilnmouth.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/kilnmouth_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
