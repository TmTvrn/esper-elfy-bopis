# Rimefang (`ice_maw`) — Neon Vendor Replacement Sculpt

- **Model ID:** `ice_maw`
- **Display Name:** Rimefang
- **Gallery Source:** `#7` (`figure`, **Frostbound**)
- **Concept:** *"A single ski carries a snowbank with a long icicle beard"*
- **Study:** `neon-vendor-sculpts`
- **Builder Script:** [`build_ice_maw.py`](./build_ice_maw.py)

## Deliverables

| File | Description |
|---|---|
| `ice_maw.glb` | Clean, low-poly, watertight, OPAQUE glTF 2.0 sculpt (`3,242` tris, 1 material `M_IceMaw`, 4×1024×1024 embedded PNGs) |
| `textures/` | Standalone 1024×1024 PBR PNGs (`ice_maw_albedo.png`, `ice_maw_orm.png`, `ice_maw_normal.png`, `ice_maw_emissive.png`) |
| `build_ice_maw.py` | Reproducible Blender 5.3 `bpy` geometry builder, procedural PBR painter, preflight runner, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale QA sheet (`Gallery Ref \| Matched 3/4 \| Front \| Side/Back 3/4 \| BOPIS Cart 2.0m`) |
| `metrics.json` | Re-imported GLB metrics, shell summary, and comparison against the original `station.glb` `ice_maw` node |
| `preflight.json` | Full 12-gate `neon_preflight.py` zero-defect audit output (`all_passed: true`) |

## Sculpt & Material Summary

- **Silhouette & Footprint Match:** Normalized to `origin (0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF). Dimensions `[0.5891 × 0.9098 × 1.0000]` match the original `station.glb` shelf footprint `[0.5969 × 0.9002 × 1.0000]` within ~1% on all axes.
- **Key Features:**
  - Single beveled glacier-ice ski with flat shelf-grounded base, chiseled prow, frosted steel-edge runner accents, and cozy matte snowbank drift on deck.
  - Craggy faceted ice pedestal leg creating the signature dramatic C-curve negative-space gap beneath the overhanging beard.
  - Hunched faceted glacial boulder torso crowned with 3 dorsal crystal fin peaks, swept lateral/rear ice crystal shards, and a continuous billowing matte-white snowbank blanket.
  - Fierce furrowed V-brow overshadowing recessed dark orbital sockets and emissive glowing electric-cyan eyes.
  - Protruding U-shaped sawtooth underbite jaw with 7 bright frosty upward fangs and a rhythmic 13-icicle glacial beard plunging toward the ski prow.
- **PBR Contrast (`M_IceMaw`, `OPAQUE`):** High-roughness powdery snowbank (`0.80–0.96`, metallic `0.0`) contrasted against glossy faceted glacier ice (`0.12–0.32`), ultra-glossy icicle beard & fangs (`0.10–0.26`), frosted steel ski runner edge (`metallic ~0.50`), and self-illuminated cyan eyes.

## Validation & Metrics

| Metric | Value | Status |
|---|---|---|
| Triangles | `3,242` (budget `2,200–3,800`; vs `1,706` raw / `853` unique broken double-sided `station.glb` mesh, `+90.04%` raw / `-90.04%` reduction) | PASS |
| Root Node & Extras | `name == "ice_maw"`, `extras == {"model": "ice_maw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | PASS |
| Scene Graph & Alpha | `1 scene`, `1 node`, `1 mesh`, `1 material`, `alphaMode == OPAQUE`, identity transform | PASS |
| Normals | `0` opposing mean, `0` opposing corner (`min_dot_corner = 0.4771`), `0` degenerate faces | PASS |
| Welded Topology (`1e-5`) | `0` non-manifold edges, `0` boundary edges, `0` inverted shells (`79` watertight shells) | PASS |
| Self-Intersections | `0` non-adjacent, `0` shared-vertex same-shell crossings | PASS |
| Contact Assemblies | `1` (`expected_assemblies: 1`) | PASS |
| UVs | `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles | PASS |
| `tools/check-sculpt.mjs` | Exit `0` | PASS |
| `neon_preflight.py` | **12 / 12 PASS** (`all_passed: true`) | PASS |

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ice_maw/build_ice_maw.py
```
