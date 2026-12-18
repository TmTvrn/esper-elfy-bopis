# Brother Null (`brother_null`, Gallery `#463` — Guild)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`brother_null`** (**Brother Null**, Gallery Source `#463`, home: `guild`, `scenery/station.glb`, `max_m: 0.414`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`brother_null.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,776` | **`1,996`** | **`-58.21%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_BrotherNull`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,717,692` bytes (`1.64 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,452` / `1,074` (`42` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.950, 0.581, 1.000]` | `[0.893, 0.489, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Meditating weathered dark-slate granite stone-golem monk seated in crossed lotus pose (`Padmasana`) facing straight `-Y` (`+Z` glTF), featuring a true hollow circular chest through-void housing a suspended midnight-indigo lapis cosmic orb, raised Abhaya Mudra blessing right hand (`-X`), cupped Dhyana Mudra meditation left palm (`+X`), heavy studded antique-bronze gauntlet bracers, diagonal saffron monastic shawl, ornate bronze medallion waist belt with twin hanging rings, and chevron-tipped center tabard resting cleanly on `Z = 0.000`.
- **Key Anatomy (`42` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Faceless Cleft Stone Head & Neck (`head`, `neck`):** Smooth ovoid dark-slate granite head crowned by the signature deep vertical forehead cleft and narrow horizontal mouth slit.
  - **Hollow Circular Torus Torso & Suspended Lapis Void Orb (`chest_torus`, `void_orb`, `orb_spindle`):** True 3D circular through-void framed with aged antique-bronze rim & collar filigree, housing a deep cobalt-indigo lapis-lazuli sphere locked centrally on a slender vertical bronze spindle (`contact_components = 1`).
  - **Stone Shoulders, Arms, Studded Bronze Gauntlets & Mudra Hands (`shoulder_r/l`, `upper_arm_r/l`, `forearm_r/l`, `bracer_r/l`, `stud_r0..4`, `stud_l0..4`, `hand_r/l_{palm,fingers,thumb}`):** Bronze-inlaid granite shoulders and arms wrapped in heavy bronze bracers studded with 10 hemispherical cast-bronze bosses, framing the upright Abhaya Mudra palm (`-X`) and cupped Dhyana Mudra palm (`+X`).
  - **Crossed Lotus Granite Legs (`leg_r/l_{thigh,shin}`):** Broad bronze-inlaid granite thighs and overlapping shins cradled cleanly above the lower saffron robe.
  - **Bronze Waist Girdle, Rings, Saffron Shawl & Chevron Center Tabard (`waist_belt`, `belt_ring_r/l`, `center_tabard`, `robe_shawl_f/b`, `robe_drape_l`, `robe_hip_l`, `lotus_robe_base`):** Medallion-embossed bronze belt with two hanging bronze hoops, richly pleated saffron-ochre monastic robes draped over the right shoulder, left elbow, and lower lotus base, and a prominent V-chevron center tabard trimmed in antique bronze with twin golden crescent moons.
- **Single OPAQUE PBR Material (`M_BrotherNull`, `4 × 1024×1024` PNGs):**
  - Weathered dark-slate granite (`roughness 0.42–0.80`), aged antique cast bronze (`metallic 0.76–0.80`, `roughness 0.22–0.56`), richly pleated woven saffron-ochre cloth (`roughness 0.64–0.94`), and deep midnight-indigo lapis orb with subtle cosmic self-glow (`Emission Strength 1.40`).
  - Deterministic disjoint UV atlas across all 42 shells with `>=14px` inter-island gutters and `6px` UV gutter dilation (`0` overlaps, `0` OOB, `0` zero-area UV triangles).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"brother_null"`, `extras: {"model": "brother_null", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS brother_null 1996 triangles 42 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell winding across all 42 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.850082`, `min_dot_corner = 0.551838`, `0` degenerate faces).
   - `watertight_manifold`: `42` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`brother_null.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4 (Hollow Void), and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,776`-tri `station.glb` asset.

## Deliverables

- `brother_null.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_brother_null.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/brother_null_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
