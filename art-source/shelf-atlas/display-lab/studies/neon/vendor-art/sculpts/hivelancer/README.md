# Hivelancer (`hivelancer`) — Neon Vendor Low-Poly Replacement Sculpt

- **Display Name:** Hivelancer
- **Gallery Source:** `#85` (`casting/refs/hivelancer.jpg`)
- **Home / Category:** `vaultgame` (`scenery/attic.glb`, `max_m: 0.31`, `glass_nodes: 0`)
- **Study:** `neon-vendor-sculpts`
- **Root Node / Extras:** `hivelancer` (`{"model": "hivelancer", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)

## Geometry & Optimization Metrics (Re-Imported GLB)

| Metric | Original (`attic.glb` / Raw) | New Replacement (`hivelancer.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `2,114` raw | **`1,916`** | **`-9.37%`** (`-198` tris) |
| Draw Calls / Materials | Vertex-colored packed | **`1` OPAQUE PBR (`M_Hivelancer`)** | Full 4×1K PBR upgrade |
| Connected Contact Assemblies | `1` | **`1`** | Matches |
| Welded Watertight Shells (`1e-5`) | — | **`27` outward shells** (`0` inverted, `0` non-manifold, `0` boundary) | 100% manifold |
| Normals (`min_dot_corner` / `min_dot_mean`) | — | **`0.512708` / `0.860785`** (`0` opposing, `0` degenerate) | Clean outward |
| Self-Intersections (`non_adj` / `shared1v`) | — | **`0 / 0`** | Zero crossings |
| UVs (`overlaps` / `oob` / `zero_area`) | — | **`0 / 0 / 0`** (`6px` verified gutter dilation) | Zero seam bleed |
| Normalized Bounds (Blender XYZ) | `0.9832 × 1.0000 × 0.7075` | **`0.99728 × 1.00000 × 0.70324`** (`Z_min = 0.0`) | Matches `+45°` shelf yaw |
| GLB File Size | — | **`1,766,368` bytes (`1.68 MB`)** | `4×1024×1024` packed PNGs |

## Material & Silhouette Notes

- **Layered Bone-Chitin Carapace:** Three overlapping serrated dorsal armor plates (`plate_front`, `plate_mid`, `plate_rear`) anchored onto the contoured chitin thorax-abdomen core, painted with deeply striated sepia-to-ivory fibrous bone grain, dark plate-overlap AO crevices, and two bold royal cobalt-blue war-paint stripes.
- **Siege Lance, Iron Collars, Eyes & Mandible Tusks:** Forward-downward tapered striated bone drill horn banded with a cobalt war-stripe and two forged dark-iron riveted collars with metallic sheen and raised silver rivet studs; fierce glowing golden-yellow emissive eyes peek cleanly from beneath the front brow overhang above twin curved ivory mandible tusks.
- **Twin Hive Bio-Pods & Harnesses:** Two bulbous organically veined terracotta-salmon dorsal hive sacs with stitched upper-rear seams, diagonal cobalt-blue bands, and sculpted 3D brown leather harness straps with iron buckles.
- **Six Articulated Armored Legs:** Three pairs (front, mid, rear) of two-segment chitin legs with elevated knees, cobalt-banded lower shins, and dark charcoal-brown flared chitin hooves grounded squarely on `Z = 0.0` as one connected assembly, baked with `attic.glb`'s exact `+45.0°` Z shelf yaw.
- **No Transparent Shell:** Verified `0` `hivelancer_shell` nodes in `scenery/attic.glb`.

## Validation Suite (100% PASS)

1. **`node tools/check-sculpt.mjs`**: **Exit `0`** — `1916 triangles, 3967 positions, 3967 normals, 3967 UV0`, `4 embedded images 1024×1024`.
2. **Astra `check-vendor-mesh.mjs`**: **`PASS hivelancer 1916 triangles 27 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py`**: **`12/12` PASS** (`all_passed: true`) — recorded in `preflight.json`.

## Deliverables

- `build_hivelancer.py` — Reproducible Blender 5.3 (`bpy`) + NumPy/PIL generator & Cycles CPU proof-sheet renderer
- `hivelancer.glb` — Final single-draw-call OPAQUE PBR glTF Binary
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison sheet (Gallery Ref | Matched 3/4 | Lance Front | Turned Rear/Side 3/4 | BOPIS Cart 2.0m vs Original)
- `metrics.json` — Re-imported GLB geometry, UV, topology, and per-shell summary metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` report
- `textures/hivelancer_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR texture maps (`6px` gutter dilation)
