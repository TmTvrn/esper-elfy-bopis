# Tally Bloom (`petal_piper`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#56` (*Thimble*)
- **Target Asset:** `petal_piper` (`scenery/attic.glb`, 2 placements up to `0.907 m`)
- **Concept:** Whimsical olive-green gourd-bodied botanical tally keeper in a plum felt capelet and linen peg bandolier, wearing mismatched burnished-brass lens goggles on a wide saucer head while conducting a swirling ribbon of pink blossom petals with a notched wooden tally wand.

---

## Metrics & Preflight Summary

| Metric | Packed (`attic.glb`) | New Neon Sculpt (`petal_piper.glb`) |
| --- | --- | --- |
| **Triangles** | `6,467` | **`3,452`** (`-46.62%` reduction) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_PetalPiper`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.763 × 0.476 × 1.000` | `0.699 × 0.457 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"petal_piper"` · `{"model": "petal_piper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `50` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.728`, `min_dot_corner = 0.210`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`50` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles |
| **File Size** | — | `1,342,876 bytes` (`~1.28 MB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Botanical Gourd Body & Peg Bandolier:** Smooth satin-organic olive-green gourd belly (`bulb_body`) with pale mottled highlight gradient and four tapered dark-tipped tripod/quadruped legs grounded cleanly at `Z = 0.0`. Wrapped with a woven cream linen diagonal sash (`linen_sash`) holding six carved wooden tally pegs (`peg_0`–`peg_5`) with dark walnut tips.
2. **Plum Felt Capelet & Brass Clasp:** Rich matte plum-burgundy felt shoulder capelet (`plum_cape`), raised folded stand collar (`plum_collar`), matching wrist cuffs (`cuff_left`/`cuff_right`), and a bright burnished-brass chest button clasp (`brass_clasp`, `Metallic = 0.90`, `Roughness = 0.26`).
3. **Saucer Head & Asymmetric Brass Lens Eyes:** Long slender olive neck (`olive_neck`) supporting a wide tilted saucer head (`saucer_head`) with painted worried upturned frown and mismatched large-left / small-right brass-bezel optical lens goggles (`brass_bezel_l/r`, `glass_lens_l/r` with specular sky reflection gradient).
4. **Notched Tally Wand & Single-Assembly Petal Spiral:** Left three-fingered hand grips the slender carved wooden tally wand (`tally_wand`) with crisp dark-ink count notches; right palm gestures outward to catch a continuous slender rose-blush musical breeze filament (`breeze_ribbon`, anchored solidly inside both `palm_right` and the top of `tally_wand`) carrying `15` cupped broadside sakura-pink petals (`petal_0`–`petal_14`) — guaranteeing `expected_assemblies == 1` with zero floating shells.

---

## Deliverable Files

- [petal_piper.glb](petal_piper.glb) — Production OPAQUE glTF 2.0 binary (`3,452` tris, `4×1K` packed PNGs).
- [build_petal_piper.py](build_petal_piper.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `attic.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `petal_piper_albedo.png`, `petal_piper_orm.png`, `petal_piper_normal.png`, `petal_piper_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/petal_piper/build_petal_piper.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/petal_piper/petal_piper.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/petal_piper/petal_piper.glb \
  --model petal_piper --expected-assemblies 1
```
