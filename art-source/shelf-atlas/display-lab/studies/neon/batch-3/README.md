# Neon Batch 3 — Four Low-Poly Pilot Cleanups (`neon/wonder-pilot`)

Cleared in [Issue #1 (`07:57Z`)](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) from the full 481-mesh forensic triage at `f7d8f31`. All four pilots (plus the `cone-tusker-v2` revision requested by Astra and Claude) were built by separate production workers and independently audited by separate QA workers on branch `neon/wonder-pilot`, preserving all live packs, prior studies (`round-1`, `round-2`, `round-3`, `batch-2`), `main`, and `codex/design-guide` untouched.

## Summary & Reconciled Metrics (Fresh GLB Re-Import + Raw Binary Parse)

| Model ID & Name | Active Recommended Study | Live Pack Source | Orig Raw / Unique Tris | Batch-3 Tris (Δ vs Raw) | Welded Verts / Shells (`1e-5`) | Max Shell Gap (BVH) | Same-Shell Crossings (`non-adj` / `1-vert`) | `nodes[0].name` & `extras.model` | Exact 2D UV Overlaps | Opposing Normals (`mean` / `corner`) | `check-sculpt.mjs` | Independent QA |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- | --- |
| `cone_tusker` · **Lodecone v2** | `cone-tusker-v2/cone_tusker_b3_v2.glb` | `scenery/station.glb` | 14,020 / 6,813 | **2,846** (−79.7%) | 1,509 / 47 | **0.00 mm** | **0 / 0** | `"cone_tusker"` | **0** | **0 / 0** | **PASS** | **PASS (13/13)** |
| `ranger_gecko` · **Moplurk** | `ranger-gecko/ranger_gecko_b3.glb` | `scenery/attic.glb` | 16,276 / 8,138 | **3,316** (−79.6%) | 1,890 / 116 | **0.00 mm** | **0 / 0** | `"ranger_gecko"` | **0** | **0 / 0** | **PASS** | **PASS (17/17)** |
| `spout_tortoise` · **Galltank** | `spout-tortoise/spout_tortoise_b3.glb` | `scenery/station.glb` | 29,340 / 14,670 | **3,692** (−87.4%) | 1,894 / 24 | **0.00 mm** | **0 / 0** | `"spout_tortoise"` | **0** | **0 / 0** | **PASS** | **PASS (23/23)** |
| `stripe_grinner` · **Skewshade** | `stripe-grinner/stripe_grinner_b3.glb` | `scenery/loop.glb` | 15,874 / 7,937 | **2,020** (−87.3%) | 1,038 / 14 | **0.00 mm** | **0 / 0** | `"stripe_grinner"` | **0** | **0 / 0** | **PASS** | **PASS** |
| **Total (4 Recommended Pilots)** | 4 studies | 3 packs | **75,510** / 37,558 | **11,874 (−84.3%)** | 6,331 / 201 | **0.00 mm** | **0 / 0** | 4/4 exact | **0** | **0 / 0** | **4/4 PASS** | **4/4 PASS** |

All four recommended GLBs also verified: `glass: false` (no paired `_shell` mesh), `NM = 0`, `B = 0`, `W = 0`, `0` degenerate faces, `0` loose vertices, `0` inverted shells, `shell_contact_components = 1`, `0` zero-area UV triangles, `0` OOB UVs, `0` discrepancies vs. worker `metrics.json`, origin `(0, 0, 0)`, resting flat on `Z = 0.000`, exact `max_extent = 1.0` live-pack normalization, and expanded zero-Earth-animal visual audit (screening birds, cats, ears, paws, wings, animal faces, shells, sea life, insects/spiders, and big-cat manes).

## Scale & Normalization Verification (Blender XYZ)

| Model | Live Pack BBox Size (`m`) | Batch-3 Recommended BBox Size (`m`) | Normalization Axis | Floor Scale (`casting.mjs`) |
| --- | --- | --- | --- | --- |
| `cone_tusker` (v2) | `0.42726 × 1.00000 × 0.37843` | `0.59109 × 1.00000 × 0.77894` | Unit depth (`Y = 1.0`; tall portrait wedge restored) | `0.80 m` (Paper Works) |
| `ranger_gecko` | `1.00000 × 0.62258 × 0.96350` | `1.00000 × 0.66211 × 0.95430` | Unit width (`X = 1.0`) | `0.72 m` (Little Wild) |
| `spout_tortoise` | `0.88382 × 1.00000 × 0.92355` | `0.88932 × 1.00000 × 0.92038` | Unit depth (`Y = 1.0`) | `0.43 m` (Goo Crew) |
| `stripe_grinner` | `0.64992 × 0.54574 × 1.00000` | `0.65329 × 0.55343 × 1.00000` | Unit height (`Z = 1.0`) | `0.45 m` (Witching Hour) |

## Deliverables & Independent QA Proof Index

1. **Lodecone (`cone_tusker`) v2** *(supersedes v1 `cone-tusker/` at `b4a397d`, preserved untouched)*
   - Production: [`cone-tusker-v2/cone_tusker_b3_v2.glb`](cone-tusker-v2/cone_tusker_b3_v2.glb), [`.blend`](cone-tusker-v2/cone_tusker_b3_v2.blend), [`build_cone_tusker_v2.py`](cone-tusker-v2/build_cone_tusker_v2.py), [`metrics.json`](cone-tusker-v2/metrics.json), [`preview_side_3q.png`](cone-tusker-v2/preview_side_3q.png), [`textures/`](cone-tusker-v2/textures/)
   - Independent QA: [`qa/cone-tusker-v2/qa_report.json`](qa/cone-tusker-v2/qa_report.json), [`cone_tusker_v2_side_3q_match.png`](qa/cone-tusker-v2/cone_tusker_v2_side_3q_match.png), [`cone_tusker_v2_cart_pickup.png`](qa/cone-tusker-v2/cone_tusker_v2_cart_pickup.png)
   - *QA notes:* Restores the steep tall pointed bark wedge (`Z = 0.779 m` vs `0.378 m` low hump), carries rough mossy/rust wood grain onto the carved face, stump legs, and tusk shafts (zero smooth green skin), joins jagged front bark shards seamlessly into the cone's front scales (zero separate radial mane), and preserves both lowered blue-tipped tusks. Non-blocking observation: overall albedo value key (`mean luma 57.4`) is darker than `cone_tusker.jpg` (`105.9`) while silhouette, bark tiers, and blue eyes/tips stay crisp at 2.0 m cart height.
2. **Moplurk (`ranger_gecko`)** *(shipped at `6b536c8`; art-polish v2 in progress under `batch-3/polish/ranger-gecko/`)*
   - Production: [`ranger-gecko/ranger_gecko_b3.glb`](ranger-gecko/ranger_gecko_b3.glb), [`.blend`](ranger-gecko/ranger_gecko_b3.blend), [`build_ranger_gecko.py`](ranger-gecko/build_ranger_gecko.py), [`metrics.json`](ranger-gecko/metrics.json), [`textures/`](ranger-gecko/textures/)
   - Independent QA: [`qa/ranger-gecko/qa_report.json`](qa/ranger-gecko/qa_report.json), [`ranger_gecko_4views_compare.png`](qa/ranger-gecko/ranger_gecko_4views_compare.png), [`ranger_gecko_ref_closeup_cart.png`](qa/ranger-gecko/ranger_gecko_ref_closeup_cart.png)
3. **Galltank (`spout_tortoise`)** *(shipped at `6b536c8`; art-polish v2 in progress under `batch-3/polish/spout-tortoise/`)*
   - Production: [`spout-tortoise/spout_tortoise_b3.glb`](spout-tortoise/spout_tortoise_b3.glb), [`.blend`](spout-tortoise/spout_tortoise_b3.blend), [`build_spout_tortoise.py`](spout-tortoise/build_spout_tortoise.py), [`metrics.json`](spout-tortoise/metrics.json), [`textures/`](spout-tortoise/textures/)
   - Independent QA: [`qa/spout-tortoise/qa_report.json`](qa/spout-tortoise/qa_report.json), [`spout_tortoise_4views_compare.png`](qa/spout-tortoise/spout_tortoise_4views_compare.png), [`spout_tortoise_ref_closeup_cart.png`](qa/spout-tortoise/spout_tortoise_ref_closeup_cart.png)
4. **Skewshade (`stripe_grinner`)** *(shipped at `e858c46`, exact node name `stripe_grinner` at `63238c5`)*
   - Production: [`stripe-grinner/stripe_grinner_b3.glb`](stripe-grinner/stripe_grinner_b3.glb), [`.blend`](stripe-grinner/stripe_grinner_b3.blend), [`build_stripe_grinner.py`](stripe-grinner/build_stripe_grinner.py), [`metrics.json`](stripe-grinner/metrics.json), [`textures/`](stripe-grinner/textures/)
   - Independent QA: [`qa/stripe-grinner/qa_report.json`](qa/stripe-grinner/qa_report.json), [`stripe_grinner_4views_compare.png`](qa/stripe-grinner/stripe_grinner_4views_compare.png), [`stripe_grinner_ref_closeup_cart.png`](qa/stripe-grinner/stripe_grinner_ref_closeup_cart.png)
   - *QA notes:* `0 / 0` same-shell crossings (parallel-transport claws), `0.00 mm` shoulder contact gap (`1` assembly), zero mask forehead corner graze, strictly 4 broken-stick limbs, exact `nodes[0].name == "stripe_grinner"`.
