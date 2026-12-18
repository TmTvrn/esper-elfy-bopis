# Tessel Morrow (`tessel_morrow`, Gallery #610 — Heroes)

Low-poly single-draw-call OPAQUE PBR replacement sculpt for **Tessel Morrow** (`tessel_morrow`, Gallery #610, home: `heroes`, packed in `scenery/loop.glb`).

## Silhouette & Visual Notes
- **Split-Aspect Diamond/Mantis Head & Crimson Oni Flame-Mask:** Angular diamond-sculpted head split vertically down the midline — weathered cracked ash-gray stone with a calm narrow ice-blue alien eye on his right half (`-X`), and a glossy sculpted crimson-scarlet oni demon mask erupting into 3 swept S-curved crimson flame-horns with a blazing incandescent red eye and snarling white-fanged half-grin on his left half (`+X`).
- **Wind-Swept Ash-Gray Neck Scarf:** Coiled woven ash-gray cloth collar with two tattered wind-blown trailing scarf ribbons sweeping gracefully out to `-X`.
- **Midnight-Indigo Asymmetric Kimono & Pleated Hakama:** Fitted hourglass midnight-indigo kimono tunic with crisp thin silver-white double-striped V-lapel trim, flared lower peplum with continuous diagonal silver double-hem border, round pale-silver waist disc clasp, flaring 3/4 bell sleeves, and voluminous 3D-pleated dark navy hakama trousers cinched with pale silver-gray ankle gaiter cuffs.
- **Clawed Ash-Gray Arms & Split-Toe High-Heeled Ninja Boots:** Slender veined ash-gray arms with spindly 3-clawed hands — right arm relaxed at his side (`-X`) and left arm raised cleanly to touch his crimson demon mask (`+X`), standing in an asymmetric martial stance on matte charcoal-black cloven/tabi split-toe stiletto-heeled boots with pale silver instep straps grounded flat at `Z_min == 0.0`.

## Metrics & Comparison vs Original (`scenery/loop.glb`)
| Metric | Original (`loop.glb`) | Replacement (`tessel_morrow.glb`) |
| --- | ---: | ---: |
| Triangles | `4,912` | **`1,734`** (**`-64.70%`**, `-3,178` tris) |
| Draw Calls / Materials | 1 | `1` (`M_TesselMorrow`, `OPAQUE`) |
| Packed Textures | 1 | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`, `6px` gutter dilation) |
| Connected Watertight Shells | — | `43` outward shells (`contact_components = 1`) |
| Dimensions (Blender XYZ) | `[0.603, 0.313, 1.000]` | `[0.590, 0.270, 1.000]` (`Z_min = 0.0`, `max_m = 0.547m`) |
| File Size | — | `2,111,316` bytes (`2.01 MiB`) |

## Validation Results (All 3 Mandatory Validators PASS)
1. **`tools/check-sculpt.mjs`**: `exit 0` (`1734 triangles, 2831 positions, 2831 normals, 2831 UV0`, `4 × 1024×1024` embedded PNGs).
2. **`check-vendor-mesh.mjs`**: `exit 0` — `PASS tessel_morrow 1734 triangles 43 outward shells` (`0` inconsistent/open/non-manifold edges, `0` opposing normals, `0` global UV overlaps).
3. **`neon_preflight.py`**: **`12/12 PASS`** (`all_passed: true`, saved to `preflight.json`).

## Deliverables
- `build_tessel_morrow.py` — deterministic Blender 5.3 Python builder & Cycles CPU proof-sheet renderer
- `tessel_morrow.glb` — single-draw-call OPAQUE PBR replacement GLB (`root: "tessel_morrow"`, `extras: {"model": "tessel_morrow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m at `max_m = 0.547m`)
- `preflight.json` — `neon_preflight.py` 12/12 PASS output
- `metrics.json` — full geometry, topology, UV, and comparison metrics
- `textures/tessel_morrow_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 packed PBR maps
