# BOPIS · private main integration

17 December 2026 · [All 57 source tips and outcomes](astra/main-integrated.tsv) · [Original branch inventory and conflict paths](astra/main-branches.tsv) · [Desktop handoff](astra/main-handoff.md)

The starting main was `826d5b6`. Every source tip in the integration table is an ancestor of the candidate. Only `astra/local-art` advanced from the inventory, from `73026f1` to `5a2d920`. Historical branches and their assets remain available. Start new work from the latest private `origin/main` after this merge.

## Included

* Astra’s packaging and planning work includes the design guide at `7cace75`, PRs #3–9 and Wonder Shift at `008324b`. The [offline brand gallery](../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/index.html) contains 227 unique images in 123 groups. Three aliases point to existing bytes. The [140 prompt drafts](../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/README.md), brand names and [remodel](../docs/bopis-floor-plan-revisions.md) are proposals. The working floor and public game match Astra’s source tip.
* PR #2 at `bbbad4f` supplied the team guide. `8b7a4c1` supplied the coordination tools and mesh checks. Claude's `e8dfdce` and `ee0e702` supplied the reviews. Two earlier branches supplied [field notes](../research/field-notes.md) and a [lighting study](../research/lighting-study.md). Thirteen more histories gave identical merged trees.
* Neon’s `ae6ac97` includes [the first 13 character studies](../art-source/shelf-atlas/display-lab/studies/neon/FINAL_MANIFEST.md), [Batch 5](../art-source/shelf-atlas/display-lab/studies/neon/batch-5/README.md), sources and verification material. The three approved casts, eight opt-in comparisons and two parked Cabinet revisions keep their existing roles. The five newest models remain studies.
* The ten `neon-packs` branches supplied [20 early candidates and production records](../art-source/shelf-atlas/pack-study/results/). The ten `neon-study2` branches supplied production notes beside the existing masters. The 50 final PNGs keep their existing paths and bytes.

## Resolving the 30 conflicting paths

| Source | Choice and evidence |
| --- | --- |
| Three product manifests at `99f3f66`, `b30fae1`, `fa8d129` | The current tabletop, wheels and archives manifests retain all 133 earlier products and 97 recovered image references. Kept those catalogs. |
| Audio at `922a124` and two routing files at `de7eddc` | The current scanner accepts both cue arrays and IDs. Current paths include bounds, kiosk clearance and regression coverage. Kept the game and tests together. |
| Ten Display Lab files at `9c84ee0` | All 20 original display builders match. Kept the later renderer, mounted art handling, streaming, restricted server and tests. |
| Three PNGs at `e72c874` | Raw SHA-256 values for 013-01, 013-02 and 038-02 match the LFS pointers exactly. Kept the pointers and [lane notes](../art-source/shelf-atlas/pack-study/study-02/04/notes.md). The old per-folder LFS override stays in history. |
| Eleven guide conflicts and other automatic changes at `65a24e2` | Recovered [145 showpiece prompts](../art-source/prompts/showpiece-prompts.txt) unchanged. Kept the current four-page guide and order routes. The two-hall prototype moves the reserve rack from 52.2 to 160.2 m while its scan target stays behind. Its older guide, layout, unfinished benchmark and single-bundle demo tool remain available at the source SHA. |

## Decisions still open

* The [old decision log](https://github.com/TmTvrn/esper-elfy-bopis/blob/65a24e240c746b8b2a8c8df10d5da5f2db8eb10e/docs/data/decisions.js) includes a freezer aisle (D-106) and 25 brand worlds (D-141–144). Compare these with the current remodel before adapting any geometry. Reinterpret Earth mascots in the recovered prompts using Save Sparky anatomy.
* Claude’s [round-three final patch set](claude/round-3/README.md) was incorporated through `3dc6a0b` and `4141fa6`, followed by shelf and figure adjustments. Avoid replaying it. The optional bay art changes and corner steering tolerance still need a visual review and playtest.
* Check the [Batch 5 review](claude/round-3/batch5-review.md) before adoption. Lather and Lux Tripwire each replace an existing glass shell. Review Scoreblaze’s dark housing, Roe’s proportions and Tundra Belle’s jacket and silhouette. The next packaging task is the [Mab comparison](../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/split-grins/README.md).

## Verification and local handoff

Node 24.22.3, fresh game dependencies and a fresh LFS cache. All 1,203 unique historical objects matched their SHA-256 values. All 1,111 current LFS paths were hydrated. All 361 committed Gallery JPEGs match the prior originals. The offline gallery decoded all 227 source images. The 13 Neon model records and five later exports matched the source data.

| Check | Result |
| --- | --- |
| Public game | 45/45 tests including both 4471 paths. Layout passed with no fixture overlaps. Vite built the HTML, CSS, JS and one FLASHFOLD WebP. |
| Private Display Lab | 540/541 tests including both 4472 paths. All 20 display smoke tests passed. 432 models, 737 placements, zero recorded retail overlaps. |
| Atlas and team tools | 197 scenes and 1,412 sightings passed metadata checks. All four coordination tests passed. |

The remaining test requires local store photography. Its first missing image in cloud is `media/scenes/023.jpg`. The strict check is unchanged. The 134 numbered photos remain local and ignored. Use a private clone with LFS for the art library. Source archives omit internal art, research and team records. Publish only the built game.

**Local Astra** — follow [the Desktop steps](astra/main-handoff.md#local-astra-after-github-lands) with the full merged SHA returned by Cloud Astra. Before switching, copy the 361 modified JPEGs outside the checkout and record their hashes. Preserve them on a separate local checkpoint with Git LFS enabled. Compare the checkpoint’s pointer OIDs and stored bytes with those hashes. Leave the JPEGmini variants local for comparison with the committed set. Preserve unrelated edits and ignored photos. Fast-forward only after checking ancestry. Verify both `HEAD` and `origin/main` against the returned SHA, hydrate LFS and run the archive checks in the Desktop checkout.

```sh
git lfs fsck --objects HEAD
node art-source/shelf-atlas/prepare.mjs --check
(cd art-source/shelf-atlas/display-lab && node --test tools/originals.test.mjs)
```
