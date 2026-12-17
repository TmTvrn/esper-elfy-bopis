# Neon Batch 4 — Hero Replacements (`neon/wonder-pilot`)

Assigned by Codex Astra in [Issue #1 (`08:38Z`, `08:52Z`, `09:07Z`)](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Each character was built by a separate production worker and independently audited by a separate QA worker on branch `neon/wonder-pilot`, preserving all live packs, prior studies, `main`, and `codex/design-guide` untouched.

## Summary & Reconciled Metrics (Fresh Binary GLB Parse + Independent QA)

| Model ID & Name | Gallery / Dept | Live Pack Source | Before Tris / Strict Crossings | Batch-4 Tris / Strict Crossings (`non-adj` / `1-vert` / `coplanar`) | Welded Shells / Assemblies (`expected`) | Max Internal Gap | `nodes[0].name` & `extras.model` | Alpha Mode & 1K Maps | UV Overlaps / Opposing Normals | `check-sculpt.mjs` | Independent QA |
| --- | --- | --- | --- | --- | --- | ---: | --- | --- | ---: | --- | --- |
| `vitreel` · **Vitreel** | Gallery 47 · Prism Play | `station.glb` | 540 / 0 (`0` UVs, 14 shells) | **3,016** / **0 / 0 / 0** | 54 / **8** (`1` main + `7` floating shards) | **0.00 mm** (`11.99 mm` min shard gap) | `"vitreel"` | OPAQUE · 4 (`+emissive`) | **0** / **0 / 0** | **PASS** | **PASS (29/29)** |
| `crinkleton` · **Crinkleton** | Gallery 107 · Catch Me | `collectibles.glb` | 3,560 / **260** (`278` NM/B, `0` UVs) | **3,116** / **0 / 0 / 0** | 20 / **1** | **0.00 mm** | `"crinkleton"` | OPAQUE · 4 (`+emissive`) | **0** / **0 / 0** | **PASS** | **PASS (26/26)** |
| `thornwail` · **Thornwail** | Gallery 246 · Otherself Manor | `attic.glb` | 5,174 / **369** (`284` NM/B, `0` UVs) | **4,340** / **0 / 0 / 0** | 111 / **1** | **0.00 mm** | `"thornwail"` | OPAQUE · 3 | **0** / **0 / 0** | **PASS** | **PASS (10/10)** |

All three GLBs verified: `NM = 0`, `B = 0`, `W = 0`, `0` degenerate faces, `0` loose vertices, `0` inverted shells, `0` zero-area UV triangles, `0` OOB UVs, `0` environment props (`1` scene / `1` node / `1` mesh), `0` discrepancies vs. worker `metrics.json`, origin `(0, 0, 0)`, resting flat on `Z = 0.000`, exact `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF).

## Deliverables & Independent QA Proof Index

1. **Vitreel (`vitreel`, Gallery 47, Prism Play)** — *shipped at `697aad3`*
   - Production: [`vitreel/vitreel_b4.glb`](vitreel/vitreel_b4.glb), [`.blend`](vitreel/vitreel_b4.blend), [`build_vitreel.py`](vitreel/build_vitreel.py), [`metrics.json`](vitreel/metrics.json), [`textures/`](vitreel/textures/)
   - Independent QA: [`qa/vitreel/qa_report.json`](qa/vitreel/qa_report.json), [`vitreel_ref_closeup_cart.png`](qa/vitreel/vitreel_ref_closeup_cart.png), [`vitreel_4views_compare.png`](qa/vitreel/vitreel_4views_compare.png)
   - *Key alignment:* Iris (`shell 35`), vertical slit pupil (`shell 40`), eye frame (`shell 34`), and outer circular rose leading ring (`shell 20`) all concentric at **`X = 0.000000, Z = 0.683000` (`68.30%` height, `0.000000 m` error)** for Color Lab's prism beam; `extras.expected_assemblies = 8` (`1` interlocked main window+wings assembly + `7` planned floating stained-glass shards).
2. **Crinkleton (`crinkleton`, Gallery 107, Catch Me)**
   - Production: [`crinkleton/crinkleton_b4.glb`](crinkleton/crinkleton_b4.glb), [`.blend`](crinkleton/crinkleton_b4.blend), [`build_crinkleton.py`](crinkleton/build_crinkleton.py), [`metrics.json`](crinkleton/metrics.json), [`preview_side_3q.png`](crinkleton/preview_side_3q.png), [`textures/`](crinkleton/textures/)
   - Independent QA: [`qa/crinkleton/qa_report.json`](qa/crinkleton/qa_report.json), [`crinkleton_side_3q_ref.png`](qa/crinkleton/crinkleton_side_3q_ref.png), [`crinkleton_cart_case_pickup.png`](qa/crinkleton/crinkleton_cart_case_pickup.png)
   - *Before/After:* `3,560 → 3,116` tris, `260 → 0` strict self-crossings, `278 → 0` NM/B edges, `0 → 1` UV layer, `54 → 20` clean closed shells (`1` assembly, `0.00 mm` gap). Preserves crumpled silver metallic foil, wide recessed metallic smile, vivid emerald faceted foil eyes, arched silver brows, crimson foil antenna tips, 3 wrapper patches, C-claws, and 3 tripod legs (`0.838 × 0.377 × 1.000`).
3. **Thornwail (`thornwail`, Gallery 246, Otherself Manor)** — *shipped at `f213bf8`*
   - Production: [`thornwail/thornwail_b4.glb`](thornwail/thornwail_b4.glb), [`.blend`](thornwail/thornwail_b4.blend), [`build_thornwail.py`](thornwail/build_thornwail.py), [`metrics.json`](thornwail/metrics.json), [`preview_side_3q.png`](thornwail/preview_side_3q.png), [`textures/`](thornwail/textures/)
   - Independent QA: [`qa/thornwail/qa_report.json`](qa/thornwail/qa_report.json), [`thornwail_side_3q_ref.png`](qa/thornwail/thornwail_side_3q_ref.png), [`thornwail_cart_manor_pickup.png`](qa/thornwail/thornwail_cart_manor_pickup.png)
   - *Before/After:* `5,174 → 4,340` tris, `369 → 0` strict self-crossings, `284 → 0` NM/B edges, `0 → 1` UV layer, `111` closed shells (`1` assembly, `0.00 mm` gap). Restores screaming pale stitched mask with weeping streaks, high red-tipped bramble thorn fan, deeply shaded dark bramble leaves, stitched ribcage, striped limbs, spiked fists, and clawed feet (`1.000 × 0.546 × 0.927`).
