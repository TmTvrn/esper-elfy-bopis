# Madame Aspic (`jelly_diva`) — Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#73` (*Runway*)
- **Target Asset:** `jelly_diva` (`scenery/attic.glb`, 2 placements up to `0.841 m`)
- **Concept:** Theatrical ruby-raspberry gelatinous runway diva striking a contrapposto hip-sway pose in glossy black patent-leather capris, a white-piped black couture corset with silver diagonal zipper, chunky white platform boots with jelly-filled ankle windows, a billowing dripping ponytail, and a signature giant ruffled jellyfish megaphone bell sleeve lined with five graduated glossy pink jelly pearls.

---

## Metrics & Preflight Summary

| Metric | Packed (`attic.glb`: `jelly_diva` + `jelly_diva_shell`) | New Neon Sculpt (`jelly_diva.glb`) |
| --- | --- | --- |
| **Triangles** | `6,807` (`6,647` + `160`) | **`3,406`** (`-49.96%` reduction) |
| **Materials / Alpha** | — | `1` OPAQUE PBR (`M_JellyDiva`) |
| **Textures** | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive — packed in GLB & saved in `textures/`) |
| **Dimensions (Blender XYZ)** | `0.830 × 0.476 × 1.000` | `0.801 × 0.456 × 1.000` (`Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` / `+Z` glTF) |
| **Root Node & Extras** | — | `"jelly_diva"` · `{"model": "jelly_diva", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Scene Hygiene** | — | `1` scene · `1` node · `1` mesh · `1` material · identity transform |
| **Topology (welded `1e-5`)** | — | `44` watertight shells · `0` non-manifold · `0` boundary · `0` inverted · `0` degenerate |
| **Normals** | — | `0` opposing mean · `0` opposing corner (`min_dot_mean = 0.746`, `min_dot_corner = 0.427`) |
| **Self-Intersections & Contact** | — | `0` same-shell crossings · `1 / 1` connected grounded assembly on `Z = 0.0` |
| **UV Atlas (`44` islands)** | — | `0` exact 2D overlaps · `0` OOB · `0` zero-area triangles |
| **File Size** | — | `831,800 bytes` (`~813 KB`) |
| **Preflight Gates** | — | `tools/check-sculpt.mjs` exit `0` · **`12 / 12` `neon_preflight.py` PASS** |

---

## Key Sculpt & Material Details

1. **Giant Ruffled Megaphone Bell Sleeve & Inner Pearls (`bell_arm_sleeve`, `bell_bubble_0`–`4`):** Single continuous thick-walled watertight couture jellyfish bell (`24` angular segments × `6` rounded undulating lobes) sweeping left (`-X`) and forward (`-Y`) with a glowing hot-magenta scalloped lip, deep velvety wine inner cavity, and `5` graduated glossy pearly-pink bubbles anchored cleanly into the inner cavity wall (`expected_assemblies == 1`, zero floating shells).
2. **Runway Couture Bodice, Choker & Patent Pants (`corset_torso`, `pelvis_hips`, `thigh_*`, `calf_*`):** Matte-satin black hourglass corset (`Roughness = 0.36`) with crisp white curved princess-seam piping, sweetheart neckline and V-hem trim, gleaming metallic silver diagonal front zipper & pull tab, glowing ruby crystal heart mosaic on the décolletage, white leather choker with metallic silver O-ring, and ultra-glossy black patent-leather capris (`Roughness = 0.10`) in a playful crossed-knee contrapposto stance.
3. **Chunky White Platform Boots (`boot_sole_*`, `boot_upper_*`, `boot_shaft_*`, `boot_cuff_*`):** Thick sculpted white lug platform soles grounded cleanly on `Z = 0.0`, glossy white toe vamps and cuffs, and clear-window ankle shafts filled with sparkling ruby gelatin and a crisp liquid meniscus highlight.
4. **Glossy Ruby-Jelly Head, Cheek-Rest Hand & Dripping Ponytail (`jelly_head`, `pony_0`–`4`, `bang_0`–`1`):** Deep jewel-toned translucent-feel ruby gelatin (`Roughness = 0.07`, micro-bubble sparkle flecks) with luminous pastel-pink emissive oval eyes and beaming crescent smile, right hand resting delicately against the cheek, dark gunmetal hair tie, and five sweeping S-curved ponytail ribbons plus two bangs with integral teardrop drip tips (zero floating droplets).

---

## Deliverable Files

- [jelly_diva.glb](jelly_diva.glb) — Production OPAQUE glTF 2.0 binary (`3,406` tris, `4×1K` packed PNGs, `813 KB`).
- [build_jelly_diva.py](build_jelly_diva.py) — Reproducible headless Blender 5.3 (`bpy`) builder, PBR painter, glTF exporter, preflight runner, and proof-sheet renderer.
- [proof_sheet.png](proof_sheet.png) — Mandatory 2×5 Color + Rec.709 Grayscale proof sheet (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m Packed vs New`).
- [metrics.json](metrics.json) — Re-imported GLB metrics, shell summary, and reduction comparison vs packed `attic.glb`.
- [preflight.json](preflight.json) — Full `neon_preflight.py` audit report (`12/12 PASS`).
- `textures/` — `jelly_diva_albedo.png`, `jelly_diva_orm.png`, `jelly_diva_normal.png`, `jelly_diva_emissive.png` (`1024×1024` PNGs).

---

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_diva/build_jelly_diva.py

node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_diva/jelly_diva.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_diva/jelly_diva.glb \
  --model jelly_diva --expected-assemblies 1
```
