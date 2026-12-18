# Puffpet (`gem_grinner`) — Neon Vendor Sculpt

- **Gallery Source:** `#32` · **Department:** Prism Play · **Source Pack:** `scenery/collectibles.glb` (`4` pickable placements up to `1.074 m`)
- **Caption:** *"The floating puff repeats its pink gems on eyes and tail"*
- **Deliverable GLB:** [`gem_grinner.glb`](./gem_grinner.glb) (`2,484` tris, `2.42 MB`, `1` OPAQUE PBR material `M_GemGrinner`, `4 × 1024×1024` packed PNGs)

## Key Metrics & Comparison vs. Original

| Metric | Original (`collectibles.glb`) | New Neon Sculpt (`gem_grinner.glb`) |
| --- | --- | --- |
| Triangles | `2,789` | **`2,484`** (**`-10.94%`** raw reduction) |
| Materials / Alpha Mode | Vertex-color only (`0` UVs) | **`1` OPAQUE PBR (`M_GemGrinner`)**, `4 × 1024×1024` PNGs |
| Dimensions (Blender W×D×H) | `1.000 × 0.682 × 0.937` | **`1.000 × 0.651 × 0.970`** (`Z_min = 0.0`, `max_extent = 1.0`) |
| Normals / Topology | `907` non-manifold/boundary edges, `23.7%` inward normals | **`0` opposing normals, `0` non-manifold/boundary edges, `0` inverted shells** |
| Contact Assemblies | `23` components (`1` floating fragment) | **`1` connected contact assembly** (`29` watertight shells) |
| UV Integrity | `0` UV layers | **`0` 2D overlaps, `0` OOB UVs, `0` zero-area UV tris** |
| Preflight (`neon_preflight.py` + `check-sculpt.mjs`) | N/A | **`12 / 12` PASS** (`all_passed: true`, exit `0`) |

## Sculpt & Material Design

1. **Matte Fluffy Puffball Body & Starburst Mask:** Plump dusty lavender-mauve matte puffball (`roughness ~0.88–0.92`, soft organic brushed-fleece normals) featuring a bold 11-spike warm-cream starburst face mask wrapping across the front hemisphere and a wide upturned berry-plum-to-magenta smiling cavern.
2. **Glowing Faceted Crystal Eye Gems & Sawtooth Grin:** Two flat-shaded brilliant-cut octagonal hot-pink crystal eye gems (`roughness 0.06`, subtle `emissive` sparkle) set in beveled satin dark-plum octagonal bezels, paired with 7 sculpted 3D cream-ivory sawtooth fangs (4 upper, 3 lower) cleanly piercing the body shell.
3. **Jeweled Belly Collar & 6 Splayed Cream-Tipped Legs:** Banded satin-plum collar studded 360° with 8 flat-faceted glowing pink crystal gems, above 6 radially splayed mauve legs flaring into chunky faceted cream-ivory diamond-bud tips grounded cleanly on `Z = 0.0`.
4. **Striped Tail & Giant Crystal Orb:** Sweeping lavender-and-cream ringed tail curving up-left (`-X, +Z`), crowned with a large flat-shaded faceted hot-pink crystal orb cupped inside a jagged warm-cream starburst calyx.

## Files

- [`gem_grinner.glb`](./gem_grinner.glb) — Final OPAQUE PBR GLB (`root: "gem_grinner"`, `extras: {"model": "gem_grinner", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- [`build_gem_grinner.py`](./build_gem_grinner.py) — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner, and proof-sheet renderer
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m)
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, UV, and comparison metrics
- [`preflight.json`](./preflight.json) — `neon_preflight.py` 12/12 zero-defect validation report
- `textures/gem_grinner_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR maps packed into the GLB
