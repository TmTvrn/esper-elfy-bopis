# Dune Riddle (`dune_riddle`, Gallery #532) — Neon Vendor-Art Sculpt

Low-poly, single-draw-call **OPAQUE PBR** replacement sculpt for **Dune Riddle** (`dune_riddle`, Gallery #532, home: `island-windup` / *Windwonder*, collection: *Wind-up Wonders*, source pack: `scenery/loop.glb`, shelf scale `max_m = 0.674m`).

> *"Two ribbons of gold sand rise from a hooded timekeeper with a sieve."*

---

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | Replacement (`dune_riddle.glb`) | Delta |
|---|---:|---:|---|
| **Triangles** | `7,502` | **`2,634`** | **`-64.89%`** |
| **Raw glTF Vertices** | `9,810` | **`2,419`** | **`-75.34%`** |
| **Welded (`1e-5`) Vertices** | `4,102` | **`1,431`** | **`-65.11%`** |
| **Connected Shells (Watertight)** | `78` (457 non-manifold edges) | **`60`** (`0` non-manifold, `0` boundary, `0` inverted) | 100% clean |
| **Contact Assemblies** | `1` | **`1 / 1`** | Exact |
| **Materials / Draw Calls** | `1` (vertex color, `0` UVs) | **`1` OPAQUE PBR (`M_DuneRiddle`)** | Single draw call |
| **Embedded Textures** | `0` | **`4 × 1024×1024` PNGs** (`albedo`, `orm`, `normal`, `emissive`) | `6px` gutter dilation |
| **GLB File Size** | — | **`2,492,388` bytes (`2.38 MiB`)** | — |
| **Blender Bounds (`X × Y × Z`)** | `0.9866 × 0.6297 × 1.0000` | **`0.9583 × 0.4906 × 1.0000`** | Exact `Z_min=0.0`, `max_extent=1.0` |

---

## Anatomical & Visual Fidelity (`casting/refs/dune_riddle.jpg`)

- **Orientation & Shelf Footprint:** Preserves the exact `scenery/loop.glb` shelf orientation where the hero strides toward `+X`, presenting the iconic profile silhouette across the `-Y` Blender (`+Z` glTF) shelf display face (`X = 0.958`, `Y = 0.491`, `Z = 1.000`, grounded flat on `Z = 0.000`).
- **Carapace Brow, Glowing Eyes & Beard Tendrils:** Broad curved terracotta-ochre horseshoe-crab carapace hood-bill jutting forward from a ridged sandstone neck, shading two radiant golden-white pinpoint eyes and a curtain of 7 drooping gnarled sandstone beard tendrils.
- **Domed Back Shell & Tattered Indigo Cloak:** Cracked terracotta dome shell protruding from the upper back beneath a pointed dusty-indigo cowl hood, sleek draped shoulder collar, multi-tailed billowing tattered indigo cape with sand-dusted frayed hems, and ragged loin tunic.
- **Waist Gear & Striding Desert-Walker Limbs:** Double-ridged braided hemp rope belt carrying 4 plump dusty-burlap tied sand pouches; gaunt cracked-clay ribcage torso and striding legs wrapped in spiraling indigo cloth shin puttees, planted firmly on two wide 4-toed splayed desert paddle feet.
- **Antique Iron Sieve & Twin Golden Sand Ribbons:** Bony 3-fingered hands gripping a dark weathered pewter-iron & golden-brass wire-mesh circular sieve cradling a glowing golden sand mound, erupting into two slender luminous molten-gold sand ribbons sweeping over the hood into a graceful 3D figure-8 / infinity loop behind the cape.

---

## Validation Results (Zero Defects)

1. **`tools/check-sculpt.mjs`**: **Exit `0`**
   - `2634 triangles, 2419 positions, 2419 normals, 2419 UV0`
   - `Mesh-local XYZ [-0.47913, 0, -0.245289] to [0.47913, 1, 0.245289], size [0.958261, 1, 0.490579]`
   - `4 embedded images`: `baseColor`, shared `metallicRoughness` + `occlusion` (`orm`), `normal`, `emissive` (`1024×1024` PNGs)
2. **`check-vendor-mesh.mjs`**: **Exit `0`**
   - `PASS dune_riddle 2634 triangles 60 outward shells` (`0` inconsistent/open/non-manifold edges, `0` UV overlaps, `0` opposing normals)
3. **`neon_preflight.py --model dune_riddle --expected-assemblies 1`**: **`12/12 PASS` (`all_passed: true`)**
   - Exact root node `"dune_riddle"`, extras `{"model": "dune_riddle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `degenerate_faces = 0`
   - `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
   - `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
   - `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

---

## Deliverables

- `build_dune_riddle.py` — Deterministic Blender 5.3 builder, procedural PBR painter, validator harness, and 2×5 Cycles proof-sheet renderer.
- `dune_riddle.glb` — Exported single-draw-call OPAQUE PBR glTF 2.0 binary asset.
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison (Gallery Ref, Hero Front `-Y`, Face & Sieve 3/4, Back & Ribbons 3/4, and BOPIS Cart 2.0m shelf pickup vs original `7,502`-tri `loop.glb`).
- `preflight.json` — Full 12/12 PASS output from `neon_preflight.py`.
- `metrics.json` — Complete geometry, topology, reduction, and per-shell telemetry.
- `textures/dune_riddle_{albedo,orm,normal,emissive}.png` — Unpacked 1K source PBR maps (`6px` UV gutter dilation, `>=14px` inter-island gutters).

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dune_riddle/build_dune_riddle.py
```
