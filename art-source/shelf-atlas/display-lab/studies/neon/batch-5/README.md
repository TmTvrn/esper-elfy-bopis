# Neon Batch 5 — Five Fresh Low-Poly Characters (`neon/wonder-pilot`)

Built in parallel per Steven & Astra's priority directive in [Issue #1 (`14:14Z`, `14:26Z`)](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Each character was modeled by a dedicated Neon worker under `studies/neon/batch-5/`, verified with `studies/neon/tools/neon_preflight.py` (`12/12` hard gates) and `tools/check-sculpt.mjs`, calibrated for ordinary flat shop lighting, and pushed individually via Git LFS to `origin/neon/wonder-pilot`.

## Summary & Reconciled Preflight Metrics (5 / 5 PASS)

| # | Model (`nodes[0].name`) | Name (Gallery) | Live Pack Baseline (Combined Tris) | Batch-5 Tris (Δ vs Raw) | Welded Shells / Assemblies (`expected`) | Replaces `_shell`? | Same-Shell Crossings / UV Overlaps / Opposing Normals | Git LFS SHA-256 (`12` hex) | `neon_preflight.py` |
| ---: | --- | --- | --- | ---: | --- | --- | --- | --- | --- |
| 1 | `lather` | **Lather** (G727) | `station.glb` (`16,020` + `4,404` `_shell` = `20,424`) | **3,984** (−80.5%) | 76 / **1** | **Yes** (`lather_shell`) | **0/0** · **0** · **0/0** | `d6eb710d45c5` | **12/12 PASS** |
| 2 | `scoreblaze` | **Scoreblaze** (G132) | `collectibles.glb` (`2,880`) | **2,536** (−11.9%) | 32 / **1** | No | **0/0** · **0** · **0/0** | `f840ac03c35a` | **12/12 PASS** |
| 3 | `orbit_raver` | **Lux Tripwire** (G72) | `collectibles.glb` (`4,294` + `232` `_shell` = `4,526`) | **4,212** (−6.9%) | 52 / **2** (`1` main+outer triangle + `1` inner floating triangle) | **Yes** (`orbit_raver_shell`) | **0/0** · **0** · **0/0** | `169250ef138f` | **12/12 PASS** |
| 4 | `roe` | **Roe** (G769) | `station.glb` (`42,009`) | **4,210** (**−90.0%**) | 84 / **8** (`1` main + `7` floating orange jelly marbles) | No | **0/0** · **0** · **0/0** | `9cad52a2714b` | **12/12 PASS** |
| 5 | `tundra_belle` | **Tundra Belle** (G689) | `attic.glb` (`5,442`) | **4,390** (−19.3%) | 91 / **5** (`1` main + `4` floating crystal snowflakes) | No | **0/0** · **0** · **0/0** | `56273e069ebd` | **12/12 PASS** |
| **Total** | **5 Models** | **Batch 5** | **75,281 combined raw tris** | **19,332 (−74.3%)** | **335 shells / 17 assemblies** | **2 `_shell`s replaced** | **0 / 0 / 0** | **5/5 LFS** | **5/5 PASS** |

All 5 GLBs also verified: `alphaMode = OPAQUE`, `1` scene / `1` node / `1` mesh / `1` PBR material (`4×1024×1024` embedded PNGs incl. emissive), `NM = 0`, `B = 0`, `W = 0`, `0` degenerate faces, `0` loose vertices, `0` inverted shells, `origin = (0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender, `check-sculpt.mjs` exit `0`, zero Earth-animal decorations.

## Deliverables & Proof Index
1. **Lather (`lather`, G727)** — `5d37374`: [`lather/lather_b5.glb`](lather/lather_b5.glb), [`proof_sheet.png`](lather/proof_sheet.png), [`preflight.json`](lather/preflight.json), [`metrics.json`](lather/metrics.json)
2. **Scoreblaze (`scoreblaze`, G132)** — `137e265`: [`scoreblaze/scoreblaze_b5.glb`](scoreblaze/scoreblaze_b5.glb), [`proof_sheet.png`](scoreblaze/proof_sheet.png), [`preflight.json`](scoreblaze/preflight.json), [`metrics.json`](scoreblaze/metrics.json)
3. **Lux Tripwire (`orbit_raver`, G72)** — `709e15b`: [`orbit-raver/orbit_raver_b5.glb`](orbit-raver/orbit_raver_b5.glb), [`proof_sheet.png`](orbit-raver/proof_sheet.png), [`preflight.json`](orbit-raver/preflight.json), [`metrics.json`](orbit-raver/metrics.json)
4. **Roe (`roe`, G769)** — `d5813e7`: [`roe/roe_b5.glb`](roe/roe_b5.glb), [`proof_sheet.png`](roe/proof_sheet.png), [`preflight.json`](roe/preflight.json), [`metrics.json`](roe/metrics.json)
5. **Tundra Belle (`tundra_belle`, G689)**: [`tundra-belle/tundra_belle_b5.glb`](tundra-belle/tundra_belle_b5.glb), [`proof_sheet.png`](tundra-belle/proof_sheet.png), [`preflight.json`](tundra-belle/preflight.json), [`metrics.json`](tundra-belle/metrics.json)
