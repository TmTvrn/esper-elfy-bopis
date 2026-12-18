# Pledge Link (`pledge_link`) — Neon Vendor-Art Production Sculpt

- **Gallery ID:** `#555`
- **Collection / Home:** `Rampart` (`scenery/loop.glb`)
- **Shelf Scale (`max_m`):** `0.763 m`
- **Root Node Name:** `pledge_link`
- **glTF Extras:** `{"model": "pledge_link", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`

## Summary Metrics (Re-imported GLB)

| Metric | Original (`scenery/loop.glb`) | New Replacement (`pledge_link.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `7,570` | **`2,484`** | **`-5,086` (`-67.19%`)** |
| **Raw glTF Vertices** | `8,562` | `2,681` | `-68.69%` |
| **Welded (`1e-5`) Vertices** | — | `1,298` (`43` watertight outward shells) | 0 open / non-manifold |
| **Draw Calls / Materials** | `1` (`Material_0`) | `1` OPAQUE PBR (`M_PledgeLink`) | 1 draw call |
| **Embedded Textures** | — | `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) | `6 px` UV gutter dilation |
| **Normalized Dims (Blender XYZ)** | `[0.8936, 0.6519, 1.0000]` | `[0.9190, 0.5727, 1.0000]` | `Z_min == 0.0`, `max_extent == 1.0` |
| **File Size** | — | `3,186,944` bytes (`3.04 MiB`) | — |

## Silhouette, Anatomy & Material Fidelity

Built procedurally in Blender 5.3 (`build_pledge_link.py`) matching `casting/refs/pledge_link.jpg` and the exact packed pose/orientation of `pledge_link` in `scenery/loop.glb` (facing `-Y` Blender / `+Z` glTF):

- **Pitted Cast-Iron Furnace Golem:** Broad hunched gunmetal-charcoal cast-iron torso and pauldrons with dusty burnt-ochre rust blooms, wide power-stance flared bell-bottom shins, and domed iron boots grounded flat on `Z = 0.0`.
- **Dome Helmet & Blazing Visor Slit:** Deep-set cast-iron dome helmet framed by a heavy gorget collar and split cleanly down the front midline by a recessed incandescent golden-orange vertical visor slit.
- **Raised Right Arm (`-X`) & Diagonal Ringed Oath-Rod:** Riveted cast-iron wrist bracer and armored fist gripping a diagonal forged iron rod crowned by a bold circular eyelet ring reaching `Z = 1.0`.
- **Outstretched Left Arm (`+X`) & 3-Clawed Pincer Hand:** Thick cast-iron forearm splayed aggressively forward-right into a three-fingered C-clamp forged pincer hand.
- **Incandescent Molten-Orange Chain:** Seven alternating, interlocking forged oval links arcing high over the helmet from the oath-rod eyelet ring down into two glowing forearm coils wrapped tightly around the outstretched arm (every link physically interlocked/touching so `contact_components == 1`).
- **Coarse Woven Burlap Tabard, Cape & Rope Belt:** Double-sided watertight oatmeal-khaki burlap front tabard and billowing back cape with basket-weave normal texture, hem soot weathering, a twisted hemp rope waist belt, and three chunky rusted iron rings suspended by individual rope hitches.

## Mandatory Triple-Validator Verification (ALL PASS — ZERO DEFECTS)

1. **`node tools/check-sculpt.mjs .../pledge_link.glb`** — **Exit `0`**
   - `2484 triangles, 2681 positions, 2681 normals, 2681 UV0`
   - `Mesh-local XYZ [-0.459504, 0, -0.286355] to [0.459504, 1, 0.286355], size [0.919009, 1, 0.572709]`
   - `4 embedded images ... 1024×1024`
2. **`node .../check-vendor-mesh.mjs .../pledge_link.glb`** — **Exit `0`**
   - `PASS pledge_link 2484 triangles 43 outward shells` (`0` inconsistent, open, or non-manifold edges)
3. **`neon_preflight.py .../pledge_link.glb --model pledge_link --expected-assemblies 1`** — **12/12 PASS (`all_passed: true`)**
   - `normals`: `0` opposing mean/corner (`min_dot_mean = 0.850076`, `min_dot_corner = 0.551814`, `0` degenerate)
   - `welded_topology`: `43` shells, `0` non-manifold, `0` boundary, `0` inverted
   - `self_intersections`: `0` non-adjacent, `0` shared-1v
   - `assemblies`: `1 / 1`
   - `uvs`: `0` overlaps, `0` OOB, `0` zero-area

## Deliverables

- `build_pledge_link.py` — deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator harness, and proof-sheet renderer
- `pledge_link.glb` — production single-draw-call OPAQUE PBR GLB
- `proof_sheet.png` — 2×5 Cycles CPU (Khronos PBR Neutral) Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison (`max_m = 0.763 m`)
- `preflight.json` — full `neon_preflight.py` 12/12 PASS report
- `metrics.json` — detailed mesh, topology, UV, and shell breakdown
- `textures/pledge_link_{albedo,orm,normal,emissive}.png` — 4×1K PBR texture maps (`6 px` UV gutter dilation)
