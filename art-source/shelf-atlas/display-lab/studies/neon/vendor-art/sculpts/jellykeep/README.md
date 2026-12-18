# Jellykeep (`jellykeep`)

- **Gallery Source:** `#88` (`casting/refs/jellykeep.jpg`)
- **Department:** Gloop Lab Island (`scenery/collectibles.glb`, 3 pickable placements up to `0.927 m`)
- **Replaces:** Both `jellykeep` (`2,361` tris) + transparent `jellykeep_shell` (`1,453` tris) = `3,814` combined packed tris
- **Study:** `neon-vendor-sculpts`
- **Builder:** `build_jellykeep.py` (deterministic Blender 5.3 `bpy` procedural sculpt + 4×1K PBR painter + Cycles proof sheet)

## Deliverables

| File | Description |
| :--- | :--- |
| `jellykeep.glb` | Final low-poly OPAQUE PBR glTF 2.0 binary (`3,084` tris, `1` material `M_Jellykeep`, `4×1024×1024` embedded PNGs) |
| `build_jellykeep.py` | Reproducible end-to-end build, texture painting, GLB export, preflight, and proof-sheet script |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Matched 3/4 \| Front \| Turned Side/Back \| BOPIS Cart 2.0m) |
| `metrics.json` | Reimported-GLB metrics, bounding-box comparison vs `collectibles.glb`, and per-shell summary |
| `preflight.json` | 12/12 zero-defect `neon_preflight.py` audit report (`all_passed: true`) |
| `textures/` | `jellykeep_albedo.png`, `jellykeep_orm.png`, `jellykeep_normal.png`, `jellykeep_emissive.png` (1024×1024 PNGs) |

## Technical Metrics & Comparison vs `collectibles.glb`

| Metric | Original `collectibles.glb` (`jellykeep` + `jellykeep_shell`) | New `jellykeep.glb` | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `3,814` (`2,361` + `1,453`) | `3,084` | **`-19.14%`** (target `2,000–3,400`) |
| Raw / Welded Vertices | — | `2,155` / `1,586` | Watertight manifold (`NM=0, B=0, inv=0`) |
| Dimensions (Blender XYZ) | `1.0000 × 1.0000 × 0.9680` | `1.0000 × 0.9535 × 0.9216` | Matches Jell-O mold footprint & height |
| Root Node & Extras | `jellykeep` + `jellykeep_shell` | `jellykeep` (`model: jellykeep`, `study: neon-vendor-sculpts`, `expected_assemblies: 1`) | Exact match (single OPAQUE mesh) |
| Materials & Alpha Mode | Vertex-color + separate glass shell | `1` OPAQUE PBR (`M_Jellykeep`) | `OPAQUE` only |
| Normals (Opposing / Degen) | — | `0 / 0 / 0` (`min_dot_mean = 0.840`, `min_dot_corner = 0.538`) | PASS |
| Same-Shell Crossings | — | `0 non-adj / 0 shared-1v` | PASS |
| Contact Assemblies | — | `1` (expected `1`, grounded flat at `Z_min == 0.0`) | PASS |
| UV Cleanliness | — | `0` overlaps, `0` OOB, `0` zero-area | PASS |

## Material & Visual Craft Notes

- **Simulated Translucent Lime Jell-O (OPAQUE PBR):** 10-fluted rounded Jell-O mold body with top crown dimple and flared scalloped base skirt (`Z_min == 0.0`), painted with subsurface-feel backlit chartreuse-yellow ridges vs translucent emerald-lime valleys, 72 painted suspended micro-bubbles + 8 physical shimmering air bubbles, wet gelatin gloss (`roughness 0.06–0.12`), and balanced backlit lime `emissive` (`0.68` strength) that keeps the dark-emerald recessed mouth cavity rich and deep.
- **Goofy Face & Suspended Dungeon Treasures:** Sculpted dark-emerald happy wobbly smiling mouth framed by glossy upper and lower jelly lip tubes, two asymmetric bulging bloodshot eyeballs (veined cream sclera, olive-green irises, crisp catchlights), weathered brown buckled leather boot (`roughness 0.46–0.72`) with golden square buckle on lower-left flank, ornate trefoil-bow gold dungeon key (`metallic 0.92`) on upper-right flank, and 3 gleaming embossed gold coins tumbled along the lower-front skirt — all firmly anchored into a single connected contact assembly.

## Validation Commands

```bash
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jellykeep/jellykeep.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jellykeep/jellykeep.glb \
  --model jellykeep --expected-assemblies 1
```
