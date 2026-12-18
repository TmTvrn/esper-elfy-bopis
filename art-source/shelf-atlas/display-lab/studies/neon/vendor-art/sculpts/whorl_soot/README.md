# Whorl Soot (`whorl_soot`, Gallery #547) — Neon Vendor-Art Sculpt

Low-poly, single-draw-call **OPAQUE PBR** replacement sculpt for **Whorl Soot** (`whorl_soot`, Gallery #547, home: `prize-acts` / *Catch Me • The second act*, collection: *Pocket Circus*, source pack: `scenery/loop.glb`, shelf scale `max_m = 0.698m`).

> *"The red chimney tumbles backward under a chain of five smoke rings."*

---

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | Replacement (`whorl_soot.glb`) | Delta |
|---|---:|---:|---|
| **Triangles** | `6,174` | **`2,336`** | **`-62.16%`** |
| **Raw glTF Vertices** | `6,203` | **`1,815`** | **`-70.74%`** |
| **Welded (`1e-5`) Vertices** | `3,195` | **`1,216`** | **`-61.94%`** |
| **Connected Shells (Watertight)** | `34` (134 non-manifold edges, 38.4% inward normals) | **`34`** (`0` non-manifold, `0` boundary, `0` inverted) | 100% clean |
| **Contact Assemblies** | `1` | **`1 / 1`** | Exact |
| **Materials / Draw Calls** | `1` (vertex color, `0` UVs) | **`1` OPAQUE PBR (`M_WhorlSoot`)** | Single draw call |
| **Embedded Textures** | `0` | **`4 × 1024×1024` PNGs** (`albedo`, `orm`, `normal`, `emissive`) | `6px` gutter dilation |
| **GLB File Size** | — | **`1,716,996` bytes (`1.64 MiB`)** | — |
| **Blender Bounds (`X × Y × Z`)** | `0.9287 × 0.5826 × 1.0000` | **`0.9232 × 0.5745 × 1.0000`** | Exact `Z_min=0.0`, `max_extent=1.0` |

---

## Anatomical & Visual Fidelity (`casting/refs/whorl_soot.jpg`)

- **Glazed Terracotta Amphora Body & Mischievous Ember Eyes:** Jauntily backward-tilted burnished terracotta-sienna kiln pot with subtle ceramic craquelure glaze, flared concave soot-lined mouth, and mischievous V-slanted narrow ember-orange glowing eyes recessed into dark charcoal slots.
- **Charcoal Belly Cummerbund & Pleated Magician's Cape:** Matte charcoal-black wrapped belly sash and billowing pleated magician's cape pinned to the upper pot shoulders with twin gleaming polished antique-brass dome clasps.
- **Brass-Bangle Flourish Arm & Bubble-Blower Wand:** Expressive right arm wearing 4 snugly fitted chunky antique-brass bangles ending in a splayed 3-fingered magician flourish hand; raised left arm gripping a slender dark ebony/iron wand topped with a gleaming polished brass ring hoop.
- **Five Interlocked Puffy Ember-Lined Smoke Rings:** Ascending chain of 5 billowy charcoal-soot smoke toruses with blazing molten ember-orange inner rims rising from deep inside the pot mouth straight to kiss the brass wand hoop (double-anchored single connected assembly).
- **Jaunty Prancing Clay Feet:** Right triangular clay slipper-foot planted flat on `Z = 0.000`, left foot kicked playfully upward into the air.

---

## Validation Results (Zero Defects)

1. **`tools/check-sculpt.mjs`**: **Exit `0`**
   - `2336 triangles, 1815 positions, 1815 normals, 1815 UV0`
   - `Mesh-local XYZ [-0.46162, 0, -0.287254] to [0.46162, 1, 0.287254], size [0.92324, 1, 0.574507]`
   - `4 embedded images`: `baseColor`, shared `metallicRoughness` + `occlusion` (`orm`), `normal`, `emissive` (`1024×1024` PNGs)
2. **`check-vendor-mesh.mjs`**: **Exit `0`**
   - `PASS whorl_soot 2336 triangles 34 outward shells` (`0` inconsistent/open/non-manifold edges, `0` UV overlaps, `0` opposing normals)
3. **`neon_preflight.py --model whorl_soot --expected-assemblies 1`**: **`12/12 PASS` (`all_passed: true`)**
   - Exact root node `"whorl_soot"`, extras `{"model": "whorl_soot", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `degenerate_faces = 0`
   - `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
   - `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
   - `contact_components = 1 / 1`
   - `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

---

## Deliverables

- `build_whorl_soot.py` — Deterministic Blender 5.3 builder, procedural PBR painter, validator harness, and 2×5 Cycles proof-sheet renderer.
- `whorl_soot.glb` — Exported single-draw-call OPAQUE PBR glTF 2.0 binary asset.
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison (Gallery Ref, Matched 3/4, Front `-Y`, Back/Side 3/4, and BOPIS Cart 2.0m shelf pickup vs original `6,174`-tri `loop.glb`).
- `preflight.json` — Full 12/12 PASS output from `neon_preflight.py`.
- `metrics.json` — Complete geometry, topology, reduction, and per-shell telemetry.
- `textures/whorl_soot_{albedo,orm,normal,emissive}.png` — Unpacked 1K source PBR maps (`6px` UV gutter dilation, `>=14px` inter-island gutters).

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/whorl_soot/build_whorl_soot.py
```
