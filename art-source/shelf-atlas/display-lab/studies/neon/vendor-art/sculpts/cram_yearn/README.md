# Cram Yearn (`cram_yearn`, Gallery #553) — Neon Vendor-Art Sculpt

Low-poly, single-draw-call **OPAQUE PBR** replacement sculpt for **Cram Yearn** (`cram_yearn`, Gallery #553, home: `island-gamepad` / *Two Player*, collection: *Tiny Titans*, source pack: `scenery/loop.glb`, shelf scale `max_m = 0.537m`).

> *"Four maroon arms squeeze a turquoise orb beneath a matching T-shaped visor."*

---

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | Replacement (`cram_yearn.glb`) | Delta |
|---|---:|---:|---|
| **Triangles** | `6,804` | **`2,426`** | **`-64.34%`** |
| **Raw glTF Vertices** | `6,270` | **`3,052`** | **`-51.32%`** |
| **Welded (`1e-5`) Vertices** | `3,732` | **`1,321`** | **`-64.60%`** |
| **Connected Shells (Watertight)** | `55` (540 non-manifold edges, 1 floating fragment) | **`56`** (`0` non-manifold, `0` boundary, `0` inverted) | 100% clean |
| **Contact Assemblies** | `2` (detached floating orb) | **`1 / 1`** (6 lightning arcs bridge both fists to orb!) | Exact |
| **Materials / Draw Calls** | `1` (vertex color, `0` UVs) | **`1` OPAQUE PBR (`M_CramYearn`)** | Single draw call |
| **Embedded Textures** | `0` | **`4 × 1024×1024` PNGs** (`albedo`, `orm`, `normal`, `emissive`) | `6px` gutter dilation |
| **GLB File Size** | — | **`2,107,192` bytes (`2.01 MiB`)** | — |
| **Blender Bounds (`X × Y × Z`)** | `1.0000 × 0.6571 × 0.8293` | **`1.0000 × 0.5958 × 0.8011`** | Exact `Z_min=0.0`, `max_extent=1.0` |

---

## Anatomical & Visual Fidelity (`casting/refs/cram_yearn.jpg`)

- **Hulking Wine-Oxblood Physique & Back Musculature:** Squat muscular barrel torso crowned by towering sculpted trapezius, outer deltoid, elbow, and upper-back lat boulders in rich glossy-leathery wine-oxblood crimson, accented by a broad fluttering pale-linen shoulder capelet.
- **Flat-Topped Helm & Cyan "T"-Visor:** Compact cylindrical beveled helm nestled between the shoulder mounds with a recessed dark visor bezel housing a blazing electric-cyan "T"-shaped visor slit.
- **Giant Bandaged Upper Arms, Flat Anvil Fists & Crackling Cyan Plasma Orb:** Layered diagonal off-white weathered linen forearm bandages terminating in massive flat-faced mallet clap-fists catching turquoise bounce light, squeezing a radiant cyan-turquoise plasma orb bridged physically to both fists by 6 sharp jagged electric-cyan lightning arcs (eliminating the original's detached floating fragment!).
- **Tiny Lower Assist Arms & Open Hinged Cast-Iron Locket:** Two comically delicate lower crimson arms with 3-fingered hands carefully holding an open hinged dark cast-iron spherical orb-locket directly underneath the compressed cyan orb.
- **Waist Sash, Loincloth, 5 Bandolier Spare Orbs & Sumo Stance:** Wrapped off-white cloth waist sash, hanging front loincloth flap, and 5 glossy holstered turquoise-cyan spare energy orbs tucked into vertical cloth bandolier loops along his right hip, planted on bowed muscular legs and broad flat-soled 3-lobed feet (`Z = 0.000`).

---

## Validation Results (Zero Defects)

1. **`tools/check-sculpt.mjs`**: **Exit `0`**
   - `2426 triangles, 3052 positions, 3052 normals, 3052 UV0`
   - `Mesh-local XYZ [-0.5, 0, -0.297915] to [0.5, 0.801092, 0.297915], size [1, 0.801092, 0.595831]`
   - `4 embedded images`: `baseColor`, shared `metallicRoughness` + `occlusion` (`orm`), `normal`, `emissive` (`1024×1024` PNGs)
2. **`check-vendor-mesh.mjs`**: **Exit `0`**
   - `PASS cram_yearn 2426 triangles 56 outward shells` (`0` inconsistent/open/non-manifold edges, `0` UV overlaps, `0` opposing normals)
3. **`neon_preflight.py --model cram_yearn --expected-assemblies 1`**: **`12/12 PASS` (`all_passed: true`)**
   - Exact root node `"cram_yearn"`, extras `{"model": "cram_yearn", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `min_dot_mean = 0.602709`, `min_dot_corner = 0.242763`, `degenerate_faces = 0`
   - `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
   - `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
   - `contact_components = 1 / 1`
   - `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

---

## Deliverables

- `build_cram_yearn.py` — Deterministic Blender 5.3 builder, procedural PBR painter, validator harness, and 2×5 Cycles proof-sheet renderer.
- `cram_yearn.glb` — Exported single-draw-call OPAQUE PBR glTF 2.0 binary asset.
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison (Gallery Ref, Matched 3/4, Front `-Y`, Back/Side 3/4, and BOPIS Cart 2.0m shelf pickup vs original `6,804`-tri `loop.glb`).
- `preflight.json` — Full 12/12 PASS output from `neon_preflight.py`.
- `metrics.json` — Complete geometry, topology, reduction, and per-shell telemetry.
- `textures/cram_yearn_{albedo,orm,normal,emissive}.png` — Unpacked 1K source PBR maps (`6px` UV gutter dilation, `>=14px` inter-island gutters).

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cram_yearn/build_cram_yearn.py
```
