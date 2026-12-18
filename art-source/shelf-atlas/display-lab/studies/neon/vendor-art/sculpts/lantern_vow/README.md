# Lantern Vow (`lantern_vow`, Gallery #485) — Neon Vendor-Art Sculpt

Low-poly, single-draw-call **OPAQUE PBR** replacement sculpt for **Lantern Vow** (`lantern_vow`, Gallery #485, home: `bath` / *Bath Brigade*, collection: *Splashworks*, source pack: `scenery/station.glb`, shelf scale `max_m = 0.809m`).

> *"A yellow raincoat on three feet turns a green lighthouse lens into a harbor lookout."*

---

## Summary Metrics

| Metric | Original (`scenery/station.glb`) | Replacement (`lantern_vow.glb`) | Delta |
|---|---:|---:|---|
| **Triangles** | `5,358` | **`2,162`** | **`-59.65%`** |
| **Raw glTF Vertices** | — | **`2,868`** | — |
| **Welded (`1e-5`) Vertices** | — | **`1,149`** | — |
| **Connected Shells (Watertight)** | fragmented (`34.2%` inward normals) | **`42`** (`0` non-manifold, `0` boundary, `0` inverted) | 100% clean |
| **Contact Assemblies** | `1` | **`1 / 1`** | Exact |
| **Materials / Draw Calls** | `1` (vertex color, `0` UVs) | **`1` OPAQUE PBR (`M_LanternVow`)** | Single draw call |
| **Embedded Textures** | `0` | **`4 × 1024×1024` PNGs** (`albedo`, `orm`, `normal`, `emissive`) | `6px` gutter dilation |
| **GLB File Size** | — | **`2,529,116` bytes (`2.41 MiB`)** | — |
| **Blender Bounds (`X × Y × Z`)** | `0.8375 × 0.5115 × 1.0000` | **`0.8615 × 0.5614 × 1.0000`** | Exact `Z_min=0.0`, `max_extent=1.0` |

---

## Anatomical & Visual Fidelity (`casting/refs/lantern_vow.jpg`)

- **Three Stubby Stone Tripod Legs & Glossy Black Iron Cuffs:** Faithfully preserves the golem's iconic 3-legged tripod stance (front-right, front-left, center-back) in cracked weathered sea-salt limestone/plaster, each encircled by a chunky glossy-black forged-iron ankle shackle cuff grounded cleanly on `Z = 0.000`.
- **Glossy Mustard-Ochre Oilskin Slicker Raincoat:** Wet-look waterproof fisherman's raincoat with diagonal crinkle sheen, high upturned flared storm collar, inverted-V front opening showing the stone belly, and 3 horizontal curved ivory-bone toggle buttons bound with dark twine.
- **Emerald-Green Fresnel Lighthouse Lantern Head & Riveted Iron Cage:** Radiant sea-green Fresnel glass dome painted with blazing concentric bullseye Fresnel rings glowing out the front `-Y` face, encased in a weathered rusted-iron riveted cage (top cap plate, 2 horizontal riveted hoops, 6 curved vertical iron bars).
- **Heavy Coiled Nautical Shoulder Rope:** Three thick braided dark-brown tarred hemp rope coils slung prominently over the front-left shoulder and chest.
- **Wooden Boat-Hook Gaff Pole & Mariner's Horizon Salute:** Chunky right stone fist gripping a tall weathered walnut boat-hook pole (`Z = 0.000` to `1.000`) topped with a forged rusted-iron pike and sweeping harbor hook; raised left oilskin sleeve and stone hand resting flat above the glowing lantern brow in a classic mariner's lookout salute.

---

## Validation Results (Zero Defects)

1. **`tools/check-sculpt.mjs`**: **Exit `0`**
   - `2162 triangles, 2868 positions, 2868 normals, 2868 UV0`
   - `Mesh-local XYZ [-0.430764, 0, -0.28072] to [0.430764, 1, 0.28072], size [0.861527, 1, 0.56144]`
   - `4 embedded images`: `baseColor`, shared `metallicRoughness` + `occlusion` (`orm`), `normal`, `emissive` (`1024×1024` PNGs)
2. **`check-vendor-mesh.mjs`**: **Exit `0`**
   - `PASS lantern_vow 2162 triangles 42 outward shells` (`0` inconsistent/open/non-manifold edges, `0` UV overlaps, `0` opposing normals)
3. **`neon_preflight.py --model lantern_vow --expected-assemblies 1`**: **`12/12 PASS` (`all_passed: true`)**
   - Exact root node `"lantern_vow"`, extras `{"model": "lantern_vow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `min_dot_mean = 0.807633`, `min_dot_corner = 0.431793`, `degenerate_faces = 0`
   - `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
   - `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
   - `contact_components = 1 / 1`
   - `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

---

## Deliverables

- `build_lantern_vow.py` — Deterministic Blender 5.3 builder, procedural PBR painter, validator harness, and 2×5 Cycles proof-sheet renderer.
- `lantern_vow.glb` — Exported single-draw-call OPAQUE PBR glTF 2.0 binary asset.
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison (Gallery Ref, Matched 3/4, Front `-Y`, Back/Side 3/4, and BOPIS Cart 2.0m shelf pickup vs original `5,358`-tri `station.glb`).
- `preflight.json` — Full 12/12 PASS output from `neon_preflight.py`.
- `metrics.json` — Complete geometry, topology, reduction, and per-shell telemetry.
- `textures/lantern_vow_{albedo,orm,normal,emissive}.png` — Unpacked 1K source PBR maps (`6px` UV gutter dilation, `>=14px` inter-island gutters).

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_vow/build_lantern_vow.py
```
