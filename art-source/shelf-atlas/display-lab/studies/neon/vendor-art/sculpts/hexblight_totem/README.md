# Hexblight Totem (`hexblight_totem`) — Neon Vendor Art Replacement Sculpt

- **Gallery Source:** `#52` (**Hexblight Totem**, home: `vaultgame`, packed in `scenery/attic.glb`, `max_m: 0.43`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `hexblight_totem`
- **Material:** Single OPAQUE PBR material (`M_HexblightTotem`, `alphaMode: OPAQUE`)
- **Textures:** `4 × 1024×1024` PNGs packed into GLB (`albedo`, `orm`, `normal`, `emissive`) with **6px UV gutter dilation** and mathematically verified non-overlapping UV islands

## Geometry & Optimization Summary

| Metric | Original (`attic.glb`) | Replacement (`hexblight_totem.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `2,908` | **`2,032`** | **`-30.12%`** |
| Draw Calls / Materials | Multi / VC | **`1` OPAQUE PBR** | Single draw call |
| Normalized Dims (`W × D × H`) | `0.7256 × 0.3279 × 1.0000` | **`0.7255 × 0.2936 × 1.0000`** | Footprint matched |
| Connected Contact Assemblies | Detached bottom head | **`1` connected assembly** | Grounded & fused |
| GLB Size | — | **`2,083,548` bytes (`~1.99 MiB`)** | Packed 4×1K PNGs |

## Sculpt Highlights
1. **Three Stacked Carved Cedar Masks (Fused Single Assembly):**
   - **Top Mask (Roaring Rage):** Chunky beveled asymmetric inward-curving horns reaching `Z = 1.0`, peaked crown gable, heavy angled V-brows, blazing toxic-green glowing eyes, wide-open shouting mouth with 3 upper teeth & 2 lower canine fangs, and a glowing square-spiral hex rune carved into the forehead.
   - **Middle Mask (Sly Smirk):** Glowing nested-diamond forehead hex rune, emerald slit eyes under angled V-brows, asymmetric tilted toothy smirk, and rear dark-timber horizontal brace cleat.
   - **Bottom Mask (Manic Laugh):** Glowing 4-diamond cluster forehead hex rune, happy curved crescent glowing eyes (`^ ^`), wide U-shaped laughing mouth framed by cheek pillars & V-chin rim with a sculpted 3D wooden tongue, tapering via a stepped collar into a chiseled 4-sided stake tip grounded at `Z = 0.0`.
2. **Crossbar Arms & Watertight Tattered Cloth Banners:**
   - Continuous dark-timber crossbar pole with chiseled octagonal wooden end-caps, 4 rope binding rings, and 2 crimson cloth loops.
   - Two sculpted 3D watertight tattered crimson-burgundy cloth banners with gentle wave drape, jagged 3-spike ragged hems, and painted ochre-gold square-spiral tribal glyphs + golden zigzag chevron stripes on both front and back faces.

## Verification (All 3 Validators PASS)
- `node tools/check-sculpt.mjs .../hexblight_totem.glb` — **Exit `0`** (`2032 triangles, 3318 positions, 3318 normals, 3318 UV0`, 4 embedded `1024×1024` PNGs)
- `node .../check-vendor-mesh.mjs .../hexblight_totem.glb` — **`PASS hexblight_totem 2032 triangles 64 outward shells`** (`0` inconsistent cap/shell edges, `0` UV overlaps)
- `neon_preflight.py .../hexblight_totem.glb --model hexblight_totem --expected-assemblies 1` — **`12 / 12 PASS`** (`all_passed: true`, `0` opposing normals, `0` non-manifold/boundary edges, `0` inverted shells, `0` same-shell crossings, `contact_components: 1`, `0` UV overlaps/OOB/zero-area tris)

## Files
- `hexblight_totem.glb` — Final single-draw-call OPAQUE PBR glTF Binary
- `build_hexblight_totem.py` — Deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale proof sheet (including BOPIS Cart `2.0m` side-by-side at `0.43 m`)
- `metrics.json` — Complete reimported GLB metrics & shell inventory
- `preflight.json` — 12-gate `neon_preflight.py` report
- `textures/` — Source `1024×1024` `albedo`, `orm`, `normal`, and `emissive` PNGs
