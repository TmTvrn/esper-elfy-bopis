# Lurklimb (`lantern_jackal`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#39` (*Rally / Adventure Club*)
- **Target Asset:** `lantern_jackal` (`scenery/station.glb`, 2 pickable placements up to `0.57 m`)
- **Concept:** Sleek crouching piebald slate-indigo & bone-sand scavenger jackal-cryptid — *"A long hooked tail carries its own lamp above the pointed snout"* — wearing a tattered desert-tan burlap tunic, dark saddle-leather belt and chest bandolier slung with three glazed stoneware flasks, grinning with sharp bone teeth underneath its dangling glowing amber-cream tail lantern.

---

## Metrics & Preflight Summary

| Metric | Packed (`station.glb` — single node, no `_shell`) | New Neon Sculpt (`lantern_jackal.glb`) |
| --- | --- | --- |
| **Triangles** | `3,178` (`3,250` inventory) | **`2,402`** (**`-24.42%`** vs packed / **`-26.09%`** vs inventory) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_LanternJackal`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — `6 px` UV gutter dilation, packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.885 × 0.588 × 1.000` | `0.793 × 0.536 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"lantern_jackal"` · `{"model": "lantern_jackal", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `61` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.884`, `min_dot_corner = 0.766`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`61` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles · `>= 12 px` spacing (`6 px` dilation) |
| **File Size** | — | `1,615,792 bytes` (`~1.54 MB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Hooked Arching Tail & Glowing Amber Lantern (`tail_arch`, `tail_collar`, `tail_lantern`):** High-sweeping piebald slate-indigo scorpion tail cresting cleanly at `Z = 1.00`, fitted with a banded bronze-iron collar (`Metallic = 0.68`, `Roughness = 0.38`) gripping the faceted teardrop lantern bulb whose dappled indigo upper calyx transitions organically into a luminous cream-amber glowing tip (`Emissive = 1.0`) hovering right over the snout.
2. **Pointed Jackal Snout, Swept-Back Ears & Toothy Grin (`head_snout`, `lower_jaw`, `mouth_inner`, `tooth_*`, `ear_l/r`):** Crisp angular wedge muzzle with dark charcoal nose tip, sly open jaw lined with six sharp pale bone-ivory teeth, and long angular jackal ears swept dramatically backward.
3. **Tattered Burlap Scavenger Tunic & 3 Glazed Stoneware Flasks (`tunic_drape`, `tatter_*`, `waist_belt`, `chest_strap`, `jug_0`–`2`):** Lean weathered desert-tan woven burlap vest with three hanging tattered hem flaps, dark saddle-leather waist belt and diagonal bandolier holding three bulbous cream-clay flasks dipped in glossy slate-indigo shoulder glaze (`Roughness = 0.30`).
4. **Grounded Four-Limb Prowling Stance (`arm_*`, `thigh_*`, `shin_*`, `hand_*`, `foot_*`):** Wide-planted lanky forelimbs and crouched digitigrade hind legs ending in four broad splayed 3-clawed paws with curved cream-bone talons planted squarely on `Z = 0.0` as `1` connected contact assembly (`expected_assemblies == 1`).
5. **Seam-Free 6px Gutter Dilation:** Every one of the `61` non-overlapping UV islands is padded by `>= 12 px` and dilated outward by `6 px` during texture painting for zero material seam bleed.

---

## Deliverable Files

- [lantern_jackal.glb](lantern_jackal.glb) — Production OPAQUE glTF 2.0 binary (`2,402` tris, `4×1K` packed PNGs).
- [build_lantern_jackal.py](build_lantern_jackal.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `station.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `lantern_jackal_albedo.png`, `lantern_jackal_orm.png`, `lantern_jackal_normal.png`, `lantern_jackal_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_jackal/build_lantern_jackal.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_jackal/lantern_jackal.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lantern_jackal/lantern_jackal.glb \
  --model lantern_jackal --expected-assemblies 1
```
