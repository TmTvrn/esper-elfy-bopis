# Pitch Glug (`tar_glutton`) — Neon Vendor Sculpt

- **Gallery Source:** `#53` · **Department:** Goo · **Source Pack:** `scenery/station.glb` (`max_m: 0.443`, `glass_nodes: 0`, no `tar_glutton_shell`)
- **Deliverable GLB:** [`tar_glutton.glb`](./tar_glutton.glb) (`3,536` tris, `3.16 MB`, `1` OPAQUE PBR material `M_TarGlutton`, `4 × 1024×1024` packed PNGs with `6px` UV gutter dilation)

## Key Metrics & Comparison vs. Original

| Metric | Original (`station.glb`) | New Neon Sculpt (`tar_glutton.glb`) |
| --- | --- | --- |
| Triangles | `15,700` | **`3,536`** (**`-77.48%`** raw reduction!) |
| Materials / Alpha Mode | Vertex-color only (`0` UVs, `glass_nodes: 0`) | **`1` OPAQUE PBR (`M_TarGlutton`)**, `4 × 1024×1024` PNGs (`6px` gutter dilation) |
| Dimensions (Blender W×D×H) | `0.932 × 0.640 × 1.000` | **`1.000 × 0.747 × 0.932`** (`Z_min = 0.0`, `max_extent = 1.0`) |
| Normals / Cap Winding | Unoptimized decimated soup | **`0` opposing normals (`min_dot_mean = 0.678`, `min_dot_corner = 0.346`), verified outward caps, `0` non-manifold/boundary edges** |
| Contact Assemblies | Fragmented decimated mesh | **`1` connected contact assembly** (`53` watertight shells, `0` self-intersections) |
| UV Integrity | `0` UV layers | **`0` 2D overlaps, `0` OOB UVs, `0` zero-area UV tris** |
| Preflight (`neon_preflight.py` + `check-sculpt.mjs`) | N/A | **`12 / 12` PASS** (`all_passed: true`, exit `0`) |

## Sculpt & Material Design

1. **Hulking Lumpy Ogre-Brute & 8 Glowing Amber Eyes:** Damp satin lavender-mauve ogre flesh (`roughness ~0.34`, wrinkled skin normals) with hunched broad shoulders, bulging right arm dripping 3 viscous tar icicles from a clenched fist, left arm ringed by a hammered cast-iron bicep cuff gripping the cauldron rim, two grounded flat-soled feet (`Z = 0.0`, verified outward bottom caps) with front toes, and 8 fiery amber-orange cat-slit eyes (`emissive`) above a gaping fanged maw with glossy tar tears.
2. **Weathered Leather Harness & Forged Iron O-Ring:** Rugged matte-worn brown leather shoulder straps (`roughness ~0.72`) looping cleanly 360° over the shoulders and down the back, meeting at a prominent forged iron O-ring buckle above a waist belt and hanging leather loincloth flap.
3. **Hammered 3-Legged Cast-Iron Cauldron & Unbroken Viscous Tar Pour:** Weathered hammered gunmetal-bronze cast-iron cauldron (`metallic ~0.72`) resting on 3 tripod feet (`Z = 0.0`), overflowing with a mirror-glossy pitch-black boiling tar pool (`roughness 0.06`), 5 glowing golden-amber boiling bubbles (`emissive`), 3 thick rim spill drips, and a continuous viscous tar torrent pouring straight from the gaping maw into the cauldron (`contact_components == 1`).
4. **Zero Seam Bleed:** Every UV island uses `>= 7px` atlas gutters and `6px` gutter dilation across all 4 PBR maps.

## Files

- [`tar_glutton.glb`](./tar_glutton.glb) — Final OPAQUE PBR GLB (`root: "tar_glutton"`, `extras: {"model": "tar_glutton", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- [`build_tar_glutton.py`](./build_tar_glutton.py) — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner, and proof-sheet renderer
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m)
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, UV, and comparison metrics
- [`preflight.json`](./preflight.json) — `neon_preflight.py` 12/12 zero-defect validation report
- `textures/tar_glutton_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR maps packed into the GLB
