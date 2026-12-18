# Wardenmoss (`wardenmoss`) — Neon Vendor Art Replacement Sculpt

- **Gallery Source:** `#195` (**Wardenmoss**, home: `island-fort`, packed in `scenery/loop.glb`, `max_m: 0.507`, `glass_nodes: 0`)
- **Asset ID / Root Node:** `wardenmoss`
- **Material:** Single OPAQUE PBR material (`M_Wardenmoss`, `alphaMode: OPAQUE`)
- **Textures:** `4 × 1024×1024` PNGs packed into GLB (`albedo`, `orm`, `normal`, `emissive`) with **6px UV gutter dilation** and mathematically verified non-overlapping UV islands

## Geometry & Optimization Summary

| Metric | Original (`loop.glb`) | Replacement (`wardenmoss.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `4,466` | **`3,060`** | **`-31.48%`** |
| Draw Calls / Materials | Multi / VC | **`1` OPAQUE PBR** | Single draw call |
| Normalized Dims (`W × D × H`) | `0.9370 × 0.6712 × 1.0000` | **`0.9501 × 0.5903 × 1.0000`** | Footprint matched |
| Connected Contact Assemblies | — | **`1` connected assembly** | Grounded at `Z = 0` |
| GLB Size | — | **`2,790,772` bytes (`~2.66 MiB`)** | Packed 4×1K PNGs |

## Sculpt Highlights
1. **Hunched Moss-Cowl & Cracked Iron-Stone Cuirass:**
   - Thick overhanging olive-khaki moss hood (`Z → 1.0`) shrouding a pitch-dark void cavity with two blazing amber-gold glowing eyes (`emissive`).
   - Weathered cracked iron-stone breastplate with riveted border trim, central jagged fissure crack, leather shoulder harness strap, cracked iron right shoulder pauldron, and cascading mossy cape & sleeve tatters.
2. **Expressive "HALT!" Guardian Arms:**
   - Raised left bark-wood arm with stone wrist cuff and a wide-open 5-fingered palm facing forward (`-Y`).
   - Drooping right bark-wood arm with heavy gauntlet cuff, moss wrist fringe, and a curled 4-fingered claw hand.
3. **Jailer's Belt, Huge Iron Keyring & 3 Brass Skeleton Keys:**
   - Studded leather waist belt with prominent square antique-brass buckle, wrought-iron keyring, and three distinct brass skeleton keys (bows, shafts, and notched bits) dangling above tattered 3D watertight mossy loincloth panels.
4. **Armored Stride Legs & Grounded Boots:**
   - Gnarled bark-wood stride legs fitted with a pointed iron-stone left knee guard, shin greave, ankle cuffs, and chunky flat-soled iron-stone boots resting squarely on `Z = 0.0`.

## Verification (All 3 Validators PASS)
- `node tools/check-sculpt.mjs .../wardenmoss.glb` — **Exit `0`** (`3060 triangles, 4484 positions, 4484 normals, 4484 UV0`, 4 embedded `1024×1024` PNGs)
- `node .../check-vendor-mesh.mjs .../wardenmoss.glb` — **`PASS wardenmoss 3060 triangles 67 outward shells`** (`0` inconsistent cap/shell edges, `0` UV overlaps)
- `neon_preflight.py .../wardenmoss.glb --model wardenmoss --expected-assemblies 1` — **`12 / 12 PASS`** (`all_passed: true`, `0` opposing normals, `0` non-manifold/boundary edges, `0` inverted shells, `0` same-shell crossings, `contact_components: 1`, `0` UV overlaps/OOB/zero-area tris)

## Files
- `wardenmoss.glb` — Final single-draw-call OPAQUE PBR glTF Binary
- `build_wardenmoss.py` — Deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale proof sheet (including BOPIS Cart `2.0m` side-by-side at `0.507 m`)
- `metrics.json` — Complete reimported GLB metrics & shell inventory
- `preflight.json` — 12-gate `neon_preflight.py` report
- `textures/` — Source `1024×1024` `albedo`, `orm`, `normal`, and `emissive` PNGs
