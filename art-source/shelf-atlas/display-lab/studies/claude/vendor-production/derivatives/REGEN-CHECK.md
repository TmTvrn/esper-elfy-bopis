# Regenerate check

Generated from a scratch worktree at `d7b2b19` (since removed). Each sampled `regenerate` command from `DELIVERABLES.tsv` was run from the worktree root with `VP_MASTERS` set to a `codex/vendor-production` checkout at `3fc7db0` (LFS pulled) and `VP_QUEUE` set to the queue JSON, using the vendor-production Python venv. Each output was removed first, then rebuilt and compared with the committed file at HEAD (LFS smudged) after decoding to RGBA 8-bit. A row passes when the size is the same and the maximum absolute channel difference is 2 or less.

**Result: 17 of 17 sampled rows pass, all with a maximum difference of 0.** 9 of them did not run as first listed and were fixed at the source (see the notes). The final run takes every command verbatim from the regenerated `DELIVERABLES.tsv`.

| Row | Job | Texture | Command (final) | Outcome | Diff |
|---|---|---|---|---|---|
| faces W* (W1) game face.webp | `gear/abes-habitat-tiles` | face.webp | `python tools/game_derivative.py derivatives/faces/gear__abes-habitat-tiles/face.png --kind face --out derivatives/game/faces/gear__abes-habitat-tiles --name face --sizes 1024,512 --quality 92 --key none --alpha-floor 4 --status ready --title ARCHWAYS` | pass | face.webp: ok (max 0, 1024×1024); face-512.webp: ok (max 0, 512×512) |
| faces review-soft mark-small | `toys/loopie-charm-stand` | mark-small.png | `python tools/workers/review-soft/fix_marks.py toys/loopie-charm-stand` | pass | mark-small.png: ok (max 0, 512×205) |
| F1 flat | `studies/matts-latch-hideout` | jobs atlas.png | `python tools/back_copy.py derivatives/flats/jobs/studies__matts-latch-hideout --deck derivatives/flats/jobs/_copy.tsv --render` | pass | atlas.png: ok (max 0, 2048×2048) |
| F2 flat | `gear/blue-basin-tide-puzzle` | jobs atlas.png | `python tools/back_copy.py derivatives/flats/jobs/gear__blue-basin-tide-puzzle --deck derivatives/flats/jobs/_copy.tsv --render` | pass | atlas.png: ok (max 0, 2048×2048) |
| F3 flat | `retail/stem-soil-canopy` | jobs atlas.png | `python tools/back_copy.py derivatives/flats/jobs/retail__stem-soil-canopy --deck derivatives/flats/jobs/_copy.tsv --render` | pass | atlas.png: ok (max 0, 2048×2048) |
| F4 flat | `gear/patchbay-mini-synth` | jobs atlas.png | `python tools/back_copy.py derivatives/flats/jobs/gear__patchbay-mini-synth --deck derivatives/flats/jobs/_copy.tsv --render` | pass | atlas.png: ok (max 0, 2048×2048) |
| F5 flat | `gear/abes-habitat-tiles` | jobs atlas.png | `python tools/back_copy.py derivatives/flats/jobs/gear__abes-habitat-tiles --deck derivatives/flats/jobs/_copy.tsv --render` | pass | atlas.png: ok (max 0, 2048×2048) |
| hang carrier | `gear/basement-ufo-star-jacket` | hang atlas.png | `python tools/workers/hang/hang.py gear/basement-ufo-star-jacket` | pass | atlas.png: ok (max 0, 1024×1024) |
| fits split-grins v2 | `fit/split-grins/v2` | mab/carton-atlas.png | `python tools/workers/fits/render_art.py derivatives/flats/fits/split-grins/v2/mab/carton-dressed.svg derivatives/flats/fits/split-grins/v2/mab/carton-dieline.json --px-per-mm 3 -o derivatives/flats/fits/split-grins/v2/mab/carton-atlas.png` | pass | carton-atlas.png: ok (max 0, 2048×2048) |
| N7-C flat | `retail/petalfast-kiosk` | n7 atlas.png | `python tools/workers/n7-c/jobs_n7c.py retail/petalfast-kiosk` | pass | atlas.png: ok (max 0, 2048×2048) |
| N7-D flat | `retail/bloom-tonic-kiosk` | n7 atlas.png | `python tools/workers/n7-d/jobs.py retail/bloom-tonic-kiosk` | pass | atlas.png: ok (max 0, 2048×2048) |
| n7-B mark-small (finish.py) | `retail/solthread-sunbraid` | mark-small.png | `(cd tools/workers/n7-B && python small.py retail/solthread-sunbraid 0.75)` | pass | mark-small.png: ok (max 0, 693×530) |
| n7-B mark-small (c_curlcrop.py) | `retail/forest-curlcrop` | mark-small.png | `(cd tools/workers/n7-B && python small.py retail/forest-curlcrop 0.3 '#35432a')` | pass | mark-small.png: ok (max 0, 441×289) |
| n7-a flat (pouch) | `retail/licoria-kiosk` | n7 atlas.png | `N7_FLOOD='#1d1c1f' N7_D=30 python tools/workers/n7-a/pouch.py retail/licoria-kiosk flat face 130 200 pouch 'Pull the ribbon from the teardrop window and follow the coil. One long chew, curled up inside.'` | pass | atlas.png: ok (max 0, 1024×1024) |
| n7-a flat (jar) | `retail/rare-candy-nectar` | n7 atlas.png | `N7_FLOOD='#e97a38' python tools/workers/n7-a/flat.py retail/rare-candy-nectar flat face 100 120 jar 'Turn the lid until the flame meets the sweet. Every twist hides a tart red center.' 73.2` | pass | atlas.png: ok (max 0, 1024×1024) |
| n7-a flat (can) | `retail/sporesip-nectar` | n7 atlas.png | `N7_FLOOD='#8fd0ea' python tools/workers/n7-a/flat.py retail/sporesip-nectar flat face 113 208 can 'A cloud of fizz in every can. Find the little cup'"'"'s other moods on the five bottles.' 175.1` | pass | atlas.png: ok (max 0, 1024×1024) |
| n7-a flat (3 cans) | `retail/sunpogo-cooler-cans` | n7 atlas.png | `N7_FLOOD='#055546' python tools/workers/n7-a/flat.py retail/sunpogo-cooler-cans flat face 113 208 can 'Three cold SUNPOGO cans: golden coil, floating discs and blue prism. Pick your colour at the checkout cooler.' 174.3` | pass | atlas.png: ok (max 0, 1024×1024) |

Commands are shown with the vendor-production prefix `art-source/shelf-atlas/display-lab/studies/claude/vendor-production/` removed; the TSV keeps full repo-relative paths.

## What was wrong and what changed

- **faces review-soft mark-small.** Ran, but `fix_marks.py` had the repo path hard-coded, so it wrote into the main checkout instead of the worktree. Fixed: `REPO` now resolves from the script location (also in `review.py`).
- **N7-C flat.** `kit.py <job>` ran and did nothing: kit.py is the library and has no entry point. Fixed: `jobs_n7c.py <job>`. The kit.py docstring, the five N7-C atlas.json `regenerate` fields and `tools/deliverables.py` are corrected.
- **N7-D flat.** Correct command, but `n7-d/fx.py` hard-coded the repo path, so the run rebuilt files in the main checkout (the PNGs came out byte-identical; the JSON timestamp changes were reverted). Fixed: `REPO` resolves from the script location (or `VP_REPO`).
- **n7-B mark-small (finish.py).** `finish.py` builds the proof and game WebPs, not mark-small. The builder is `small.py <job> <mark fraction> [backing]`, and its arguments were never recorded. Searching the fraction recovered 0.75 (max diff 0). It is now in the mark-small.json `regenerate` field, and small.py records its own command from now on.
- **n7-B mark-small (c_curlcrop.py).** `c_curlcrop.py` builds the carrier flat, not mark-small. Recovered `small.py retail/forest-curlcrop 0.3 '#35432a'` (max diff 0); Tideglass was recovered the same way (`0.8 '#e3e9ea'`, max diff 0).
- **n7-a flat (pouch).** Was `flat.py (see dimensions.md)`, which is not a command; the Licoria pouch is actually built by `pouch.py`. The arguments were rebuilt from flat.json (size, format, dominant colour, dieline args) and copy.tsv. `flat.py` and `pouch.py` now default VP_SCRATCH, use the running Python instead of a scratch venv, and write the exact command into atlas.json.
- **n7-a flat (jar).** Same as the pouch row, rebuilt for `flat.py`; the label height comes from the recorded dieline args.
- **n7-a flat (can).** Same, rebuilt for `flat.py`.
- **n7-a flat (3 cans).** Same, rebuilt for `flat.py`. Only atlas.png (the turquoise can) is checked here; the indigo and orange atlases are built the same way with stems flat-indigo and flat-orange.

## Not covered by this sample

- The n7-B carrier atlases (`c_<job>.py`, Sunbraid `flatbuild.py`) and other N7-C, N7-D and n7-a jobs use the same entry points as the sampled rows but were not each re-run.
- Face extraction (face.png, mark.png) is a worker extraction from the masters. Its JSON records the method, but it is not one command, and it is not in the `regenerate` column.

Re-run: create a worktree, then run the sampled commands with `tools/workers/regen-check/harness.py` (it reads the TSV and writes `results.json`).
