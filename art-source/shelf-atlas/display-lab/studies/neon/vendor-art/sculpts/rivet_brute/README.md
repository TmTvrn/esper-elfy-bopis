# Coverbreaker (`rivet_brute`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#12` (*Rampart*)
- **Target Asset:** `rivet_brute` (`scenery/loop.glb`, 2 placements up to `0.727 m`)
- **Concept:** Hulking hunched siege juggernaut — *"An orange visor peeks over two outsized riveted fists"* — combining weathered forged pewter-iron pauldrons, segmented chest/ab plates, knee shields, three-toed iron sabatons, and twin colossal riveted gauntlet fists against gritty desaturated umber muscular hide and a blazing fiery-orange visor above roaring underbite fangs.

---

## Metrics & Preflight Summary

| Metric | Packed (`loop.glb`) | New Neon Sculpt (`rivet_brute.glb`) |
| --- | --- | --- |
| **Triangles** | `11,708` | **`3,632`** (**`-68.98%` reduction**, `-8,076` tris saved!) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_RivetBrute`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — `6 px` UV gutter dilation, packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `1.000 × 0.617 × 0.744` | `1.000 × 0.600 × 0.733` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"rivet_brute"` · `{"model": "rivet_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `56` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.590`, `min_dot_corner = 0.124`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`56` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles · `>= 12 px` island spacing (`6 px` dilation) |
| **File Size** | — | `2,779,556 bytes` (`~2.65 MB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Outsized Riveted Iron Gauntlet Fists (`wrist_cuff_*`, `fist_core_*`, `gauntlet_shield_*`, `finger_*`, `thumb_*`):** Twin colossal forged-iron siege gauntlets anchored on bulging muscular biceps and forearms (`X = -0.50..+0.50`, thrust forward to `Y = -0.30`) featuring heavy dark-iron wrist cuffs, curved riveted back-hand armor shields, four staggered articulated iron knuckle-bars per hand, and stout clamping armored thumbs — all cleanly connected into `1` single contact assembly.
2. **Blazing Orange Visor & Roaring Underbite Head (`helm_dome`, `helm_brow`, `orange_visor`, `head_jaw`, `mouth_cavity`, `fang_0`–`3`):** Hunched armored head framed tightly between the rounded muscular trapezius dome and giant pauldrons, featuring a heavy overhanging iron brow with side ear-bolts, an incandescent orange-gold glowing horizontal visor slit (`Emissive = 1.0`), recessed roaring mouth cavity, and four chunky blunt ivory underbite fangs.
3. **Domed Riveted Shoulder Pauldrons & Chest Harness (`pauldron_l/r`, `pauldron_rim_l/r`, `chest_yoke`, `chest_ab_0/1`, `back_plate`):** Massive thick-walled domed forged pewter-steel shoulder shells (`Metallic = 0.88`, `Roughness = 0.26`) with crisp raised normal-mapped rivets, dark AO seam rings, and embossed double-chevrons on the viewer's left pauldron, paired with a curved pectoral iron yoke, stacked abdominal plates, and dorsal backplate.
4. **Grounded Stomper Sabatons & Knee Shields (`boot_base_*`, `boot_toe_*`, `shin_cuff_*`, `knee_guard_*`):** Thick muscular legs wrapped in angular faceted iron knee shields and massive flat-bottomed three-toed riveted iron sabaton boots planted squarely on `Z = 0.0`.
5. **Seam-Free 6px Gutter Dilation:** Every one of the `56` non-overlapping UV islands is padded by `>= 12 px` and dilated outward by `6 px` during texture painting to guarantee zero material seam bleed across mip levels.

---

## Deliverable Files

- [rivet_brute.glb](rivet_brute.glb) — Production OPAQUE glTF 2.0 binary (`3,632` tris, `4×1K` packed PNGs).
- [build_rivet_brute.py](build_rivet_brute.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `loop.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `rivet_brute_albedo.png`, `rivet_brute_orm.png`, `rivet_brute_normal.png`, `rivet_brute_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_brute/build_rivet_brute.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_brute/rivet_brute.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_brute/rivet_brute.glb \
  --model rivet_brute --expected-assemblies 1
```
