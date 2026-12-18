# Quillon Hush (`quillon_hush`, Gallery `#587` — Curios)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`quillon_hush`** (**Quillon Hush**, Gallery Source `#587`, home: `curios`, `scenery/loop.glb`, `max_m: 0.589`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`quillon_hush.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,461` | **`1,812`** | **`-59.38%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_QuillonHush`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`694,784` bytes (`0.66 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `1,561` / `976` (`37` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | — | `[0.791, 0.271, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Lithe crimson seated mystic facing straight `-Y` (`+Z` glTF) with crossed angular lotus legs resting cleanly on `Z = 0.000`, charcoal wrapped torso sash and cowl collar, elongated neck and screaming oval cranium with lolling silver-grey tongue, bangle-ringed right forearm raised beside the face, hanging metal wrist tag, and splayed left hand framed by a luminous 9-diamond radiant halo ring united cleanly into a single connected assembly.
- **Single OPAQUE PBR Material (`M_QuillonHush`, `4 × 1024×1024` PNGs):**
  - Velvet crimson skin, matte soot-charcoal wrapped cloth cowl and loincloth, metallic iron arm rings and stamped wrist tag, pearlescent silver tongue, and bright emissive pale-ice halo diamonds.
  - Deterministic disjoint UV atlas across all 37 watertight shells with `6px` UV gutter dilation (`0` overlaps, `0` OOB).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"quillon_hush"`, `extras: {"model": "quillon_hush", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` `OPAQUE` material, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS quillon_hush 1812 triangles 37 outward shells`** (`0` inconsistent/open/non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):** Zero opposing normals, zero same-shell crossings, `contact_components = 1 / 1`, clean UVs.
4. **Visual QA (`proof_sheet.png`):** Verified in Color & Rec.709 Grayscale across Gallery Ref (`quillon_hush.jpg`), Matched 3/4, Front (`-Y`), Turned Side/Back 3/4, and BOPIS Cart side-by-side vs original `4,461`-tri `loop.glb` asset.

## Deliverables

- `quillon_hush.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_quillon_hush.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/quillon_hush_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
