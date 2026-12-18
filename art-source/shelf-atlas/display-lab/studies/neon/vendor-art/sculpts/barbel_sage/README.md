# Elder Nub (`barbel_sage`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#41` (*Thimble*)
- **Target Asset:** `barbel_sage` (`scenery/attic.glb`, `max_m: 0.399`, `glass_nodes: 0`)
- **Concept:** Serene one-legged crane-pose amphibian monk sage with a broad crumpled mossy-sage catfish head, tiny wise dark-amber eyes, four cascading slender golden whisker barbels, ten chunky speckled lapis-indigo stone prayer beads, aged oatmeal-linen monk robes, gold-cloud-embroidered indigo obi sash, and gnarled hands clasped humbly behind his hunched back.

---

## Metrics & Preflight Summary

| Metric | Packed (`attic.glb` — single node, no `_shell`) | New Neon Sculpt (`barbel_sage.glb`) |
| --- | --- | --- |
| **Triangles** | `7,355` (`7,389` raw inventory) | **`2,838`** (**`-61.59%`** vs raw / **`-61.41%`** vs packed) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_BarbelSage`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — `6 px` UV gutter dilation, packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.749 × 0.771 × 1.000` | `0.638 × 0.664 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"barbel_sage"` · `{"model": "barbel_sage", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `45` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals & Cap Winding** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.581`, `min_dot_corner = 0.296`) · explicit outward bottom/top cap verification on flat sole, robe base & obi belt |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`45` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles · `>= 12 px` spacing (`6 px` dilation) |
| **File Size** | — | `2,877,524 bytes` (`~2.74 MB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Wide Crumpled Catfish-Sage Head & 4 Flowing Golden Barbels (`sage_head`, `eye_l/r`, `barbel_0`–`3`):** Flattened domed mushroom-cap head covered in organic multi-octave crumpled mossy-sage hide (`#6E794E`) with weathered crown lichen, warm dusky rose-taupe catfish mouth crease, tiny glossy dark-amber wise eyes nestled under furrowed brows, and four slender golden-ochre whisker barbels sweeping cleanly down toward `Z = 0.04`.
2. **10 Chunky Speckled Lapis-Indigo Prayer Beads (`bead_0`–`9`):** Heavy garland of polished mineral-flecked lapis-indigo stone beads (`Roughness = 0.26`) seated snugly across the chest and overlapping neighbors so `contact_components == 1`.
3. **Weathered Monastery Linen Robe & Gold-Cloud Indigo Obi (`robe_body`, `robe_sleeve_l/r`, `robe_knee_drape`, `obi_belt`, `obi_knot`, `obi_tail_l/r`):** Draped aged oatmeal-linen monk tunic with tattered hem waves, wrapped in a deep indigo-navy brocade obi sash embroidered with swirling antique-gold traditional cloud scrolls, front knot, and trailing sash tails.
4. **One-Legged Crane Meditation Stance & Clasped Back Hands (`stand_*`, `raise_*`, `arm_*`, `clasp_hands`):** Broad flat-bottomed 5-toed clawed amphibian foot grounded squarely on `Z = 0.0` (verified outward bottom cap winding), right leg raised into a serene crane stance with tucked clawed foot resting solidly on the standing shin, and wrinkled mossy arms clasped peacefully behind the hunched dorsal hump.
5. **Seam-Free 6px Gutter Dilation:** Every one of the `45` non-overlapping UV islands is spaced by `>= 12 px` and dilated outward by `6 px` during texture baking for zero cross-material seam bleed.

---

## Deliverable Files

- [barbel_sage.glb](barbel_sage.glb) — Production OPAQUE glTF 2.0 binary (`2,838` tris, `4×1K` packed PNGs).
- [build_barbel_sage.py](build_barbel_sage.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `attic.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `barbel_sage_albedo.png`, `barbel_sage_orm.png`, `barbel_sage_normal.png`, `barbel_sage_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/barbel_sage/build_barbel_sage.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/barbel_sage/barbel_sage.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/barbel_sage/barbel_sage.glb \
  --model barbel_sage --expected-assemblies 1
```
