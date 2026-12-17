# Drizzle Bead (`drip_harpist`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#55` (*Splashworks*)
- **Target Asset:** `drip_harpist` (`scenery/collectibles.glb`, 3 inspectable placements up to `1.563 m`)
- **Concept:** *"Water beads hang like strings above a shallow walking bowl"* — faithful low-poly OPAQUE PBR replacement for the `6,848`-tri packed sculpt.

---

## Metrics & Preflight Summary

| Metric | Packed (`collectibles.glb`) | New Neon Sculpt (`drip_harpist.glb`) |
| --- | --- | --- |
| **Triangles** | `6,848` | **`3,132`** (`-54.26%`) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_DripHarpist`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.885 × 0.749 × 1.000` | `0.867 × 0.596 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"drip_harpist"` · `{"model": "drip_harpist", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `65` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.747`, `min_dot_corner = 0.248`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected contact assembly (zero floating shells!) |
| **UV Atlas (`65` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles |
| **File Size** | — | `1,201,712 bytes` (`~1.15 MB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Shallow Glazed Stoneware Walking Bowl & Face (`-Y` front):** Broad rounded dark-slate ceramic basin (`#3B424D`–`#5A6370`) with damp mineral speckling, subtle carved horizontal smile groove, and **6 glossy jet-obsidian bead eyes** (`Roughness = 0.05`) arrayed under the rim.
2. **Coiled-Reed Lid, Hemp Harness & Tassel Skirt:** Concentric spiral woven hemp lid mat bound by twin over-lid braided straps, a drooping equatorial waist rope, and **12 knotted hemp tassels** (`Roughness = 0.86`, normal-mapped fiber weave).
3. **Six Splayed Slate Walking Legs & Upraised Arms:** Six tapered glazed-slate legs planted cleanly at `Z = 0.0`, left arm and 3-fingered grip holding the **curved ivory/bone harp bow** across the crown (`Z = 1.0`), and right arm with a dangling **bone-flanged wound-cord bobbin** and pinching fingertips plucking the rightmost water bead.
4. **Six Glossy Aqua Water-Bead Harp Strings (Zero Floating Shells):** Six continuous gossamer aqua water filaments anchored directly into the top ivory bow, threaded with **13 graduating glossy aqua beads** (including the plucked bead touching the right fingertips) and **6 plump bottom teardrops** suspended airily above the woven lid (`Roughness = 0.06`, painted caustic belly + top specular crescent + gentle aqua emissive shimmer).

---

## Deliverable Files

- [drip_harpist.glb](drip_harpist.glb) — Production OPAQUE glTF 2.0 binary (`3,132` tris, `4×1K` packed PNGs).
- [build_drip_harpist.py](build_drip_harpist.py) — Reproducible headless Blender 5.3 (`bpy`) build, PBR texture painter, GLB exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `collectibles.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` JSON report (`12/12 PASS`).
- `textures/` — `drip_harpist_albedo.png`, `drip_harpist_orm.png`, `drip_harpist_normal.png`, `drip_harpist_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/drip_harpist/build_drip_harpist.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/drip_harpist/drip_harpist.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/drip_harpist/drip_harpist.glb \
  --model drip_harpist --expected-assemblies 1
```
