# Chandelurk (`chandelurk`, Gallery `#268` — Dollhouse)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`chandelurk`** (**Chandelurk**, Gallery Source `#268`, home: `dollhouse`, `scenery/attic.glb`, `max_m: 0.854`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`chandelurk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,888` | **`1,096`** | **`-41.95%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Chandelurk`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,200,172` bytes (`2.10 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,148` / `592` (`23` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.412, 0.953]` | `[1.000, 0.365, 0.937]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Spider-like faceted haunted Victorian chandelier creature facing straight `-Y` (`+Z` glTF), grounded cleanly on `Z = 0.000` by its two lowest foreground hanging sapphire-cyan crystal tips, flanked by six curved scrolled antique-brass arms bearing chiseled glowing crystals, crowned by a flared gothic-scalloped brass bell cap and hexagonal hanging ring — faithfully matching the `[1.000, 0.412, 0.953]` shelf footprint and tall `max_m = 0.854` presence of `scenery/attic.glb`.
- **Key Anatomy (`23` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **7-Eyed Grinning Porcelain Bulb (`body_orb`):** Rotund subtly ribbed distressed ivory-parchment orb (`U = 0.50` dead-center `-Y`) painted with **7 glowing electric-cyan vertical-slit eyes** set in a kohl filigree band, curly Victorian scroll brows and cheek curls, a bold mischievous jagged sawtooth grin, upper/lower dark scalloped diamond collars, and clean vertical lamp-shade ribs around the rear.
  - **Ornate Victorian Brass Crown & Finials (`crown_cap`, `top_ring`, `top_spike`, `bot_finial`):** Flared faceted antique-brass bell cap painted with dark gothic arches, crowned by a chunky periodic octagonal hanging loop ring, inner brass pyramid finial spike, and stepped pointed bottom finial.
  - **6 Spider-Like Scrolled Brass Arms (`arm_0..5`):** Three symmetrical pairs (upper-back arched, wide middle sweeping to `X = ±0.500`, and lower foreground reaching forward) in hammered patinated brass with dark wrought-iron scroll bands.
  - **6 Scalloped Tulip-Crown Brass Cups (`cup_0..5`):** Strictly convex alternating-petal scalloped brass sockets painted with dark gothic rim arches embracing each hanging crystal.
  - **6 Chiseled Glowing Sapphire-Cyan Crystals (`crys_0..5`):** Faceted hexagonal diamond-teardrop crystal pendants with alternating prism plane shading, deep sapphire upper necks, and radiant internal turquoise-cyan belly cores.
- **Single OPAQUE PBR Material (`M_Chandelurk`, `4 × 1024×1024` PNGs):**
  - Aged ribbed parchment porcelain (`roughness 0.52–0.88`), hammered antique brass & dark painted gothic filigree (`metallic 0.08–0.94`, `roughness 0.18–0.84`), glossy chiseled sapphire-cyan crystal facets (`roughness 0.10–0.38`), and vivid emissive cyan slit-eyes & internal crystal luminescence (`Emission Strength 1.65`).
  - Deterministic disjoint UV atlas across all 23 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"chandelurk"`, `extras: {"model": "chandelurk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS chandelurk 1096 triangles 23 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 23 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.976880`, `min_dot_corner = 0.897500`, `0` degenerate faces).
   - `watertight_manifold`: `23` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`chandelurk.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.854`) side-by-side vs original `1,888`-tri `attic.glb` asset.

## Deliverables

- `chandelurk.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_chandelurk.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/chandelurk_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
