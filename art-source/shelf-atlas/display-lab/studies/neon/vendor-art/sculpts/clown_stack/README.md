# Vault and Tumble (`clown_stack`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#46` (*Pocket Circus*)
- **Target Asset:** `clown_stack` (`scenery/collectibles.glb`, 3 pickable placements up to `1.243 m`)
- **Concept:** Playful two-acrobat circus balancing stack — stout grape-purple **Vault** lifting joyful golden-yellow **Tumble** one-handed while both brandish glossy cherry-red juggling clubs.

---

## Metrics & Preflight Summary

| Metric | Packed (`collectibles.glb`) | New Neon Sculpt (`clown_stack.glb`) |
| --- | --- | --- |
| **Triangles** | `5,348` (`5,358` inventory) | **`3,488`** (`-34.78%` vs packed / `-34.90%` vs inventory) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_ClownStack`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.865 × 0.264 × 1.000` | `0.832 × 0.223 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"clown_stack"` · `{"model": "clown_stack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `42` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.703`, `min_dot_corner = 0.323`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`42` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles |
| **File Size** | — | `~860 KB` |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Bottom Acrobat — Vault (Grape-Purple Base):** Wide power-stance purple legs and flat-bottomed chunky feet planted cleanly at `Z = 0.0`, pearlescent cream satin circus vest (`Roughness = 0.28`) with lower V-notch lapel and giant golden 4-hole button, pleated golden neck ruffle (`wave_freq = 10`), broad squashed head with glossy black dot eyes and comical clenched-teeth effort grimace, white athletic wrist tapes, broad cupped supporting left palm, and right fist gripping a glossy lacquered cherry-red juggling club (`Roughness = 0.14`).
2. **Top Acrobat — Tumble (Golden-Yellow Handstand Acrobat):** Plump splayed yellow balancing hand planted solidly inside Vault's cupped purple palm (`expected_assemblies == 1`), white taped balancing wrist, beaming golden face with tiny glossy black dot eyes and deep curved smile framed cleanly ahead of a pleated grape-purple neck ruffle, inverted pearlescent cream satin vest with giant purple 4-hole button, joyful upward-kicking yellow legs with chunky rounded feet, and extended upper-left fist holding the matching glossy cherry-red juggling club.

---

## Deliverable Files

- [clown_stack.glb](clown_stack.glb) — Production OPAQUE glTF 2.0 binary (`3,488` tris, `4×1K` packed PNGs).
- [build_clown_stack.py](build_clown_stack.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `collectibles.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `clown_stack_albedo.png`, `clown_stack_orm.png`, `clown_stack_normal.png`, `clown_stack_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clown_stack/build_clown_stack.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clown_stack/clown_stack.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clown_stack/clown_stack.glb \
  --model clown_stack --expected-assemblies 1
```
