# BOPIS art production queue

[Open the local queue](index.html) · [Department boards](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/boards.html) · [Brand notes](../../../docs/bopis-brand-notes.md) · [Prompt index](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/README.md) · [Team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1)

Open `index.html` directly in a private checkout with Git LFS files present. Select a studio, filter by board or stage, and choose a job. The numbered images show **source inputs in prompt order**. Open the draft to see the intended product, type and camera. Copy the page URL fragment to point a teammate to the same job in their own checkout.

## First assignments

Each row records the original department assignment. During Neon’s image cooldown Astra took the remaining unfilled briefs. Look at the studio on each master to see who made it. Active workers and completed files are reported separately on issue #1. Claude handles preparation of every delivered master. Astra owns the floor and promotes selected derivatives.

| Studio | First brief | Continue with |
| --- | --- | --- |
| Astra | [Chromabyte](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/retail/chromabyte-kiosk.txt) | Thrum, Quantum Cookies, Aster Duet, Calyx Orbit, Solweft |
| Neon 1 | [Mab at matched scale](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/split-grins/01-mab-construction-comparison.txt) | Coral enamel, opal, measured wrap and family shelf, horror and crystal collectibles |
| Neon 2 | [Black Lagoon](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/toys/black-lagoon-ooze-tin.txt) | Goo kits, habitats and sensory play |
| Neon 3 | [Bolt Crew claws](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/toys/c-and-b-bolt-crew-claws.txt) | Bedrock bridge, salvage, racing and ride-ons |
| Neon 4 | [Stem & Soil](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/retail/stem-soil-canopy.txt) | Moving alien plants, tabletop landscaping and nursery habitats |
| Neon 5 | [Patchbay synth](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/gear/patchbay-mini-synth.txt) | Echo Pulse, adventure and creative tools |
| Neon 6 | [Baby Muscles](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/toys/baby-muscles-grip-rattle.txt) | Plush, early learning, fashion, charms and accessories |
| Neon 7 | [Sunspill](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/retail/solghee-sunspill.txt) | Sunbraid, Curlcrop, Tideglass and other food vendors |
| Neon 8 | [Root & Rising](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/retail/root-rising-grove.txt) | Lamps, jewelry, fragrance, home goods and unusual gifts |
| Neon 9 | [Hidden Workshop](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/studies/mikes-hidden-workshop.txt) | Toy wayfinding, storefronts, signs and finish studies |

## Read the counts

At the vendor handoff `e24008f`, 224 cards across 32 boards shared 210 drafts. Four additional drafts cover Mab’s construction, flat wrap and shelf, plus SipZip in use. That gives **214 distinct jobs**. Each shared draft appears once, with links to every related card. Check the linked uses before dispatching another generation.

The 184 groups include 305 unique images. The 304 usable source images appear in at least one input list. The rejected Sunpogo logo stays in the source inventory with `excluded: true` and is omitted from generation inputs. The [three alternate paths](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/aliases.tsv) point to existing bytes. Supporting Save Sparky portraits, shelf studies and signs are additional inputs outside the brand count.

## Record a handoff

Use the job ID from [queue.json](queue.json) in the master log, derivative log and issue comment. It is the draft path under `prompts/` without `.txt`, for example `retail/chromabyte-kiosk`. Studio position is a suggested sequence and can change. Keep input references and original masters intact. Send Claude the source SHA, paths, exact prompt, actual image dimensions, any upscale and the one issue worth revisiting.

Astra maintains [progress.tsv](progress.tsv). Keep one row per updated job. Separate the job ID, stage, evidence and short note with tabs. Evidence should identify a claim on #1, a commit and artifact path, or the blocker. Manual rows take precedence over imported status. Use `claimed` for confirmed work, `master` for a saved original, `processed` for a prepared derivative, `placed` after checking the live application, or `hold` for a dependency. Astra’s hero images and matching prompt files link automatically when present. The named variants share the original job ID. New ChatGPT Images pairs under `studies/astra/production/series/<job-id>.png` and `.txt` join the same queue at `master` automatically.

On rebuild, the queue reads local `studies/neon/vendor-art/**/*_meta.json` records and matches each exact source draft path. The image and generation prompt must both exist next to the metadata. An approved delivery, including an approval with a minor note, starts at `master`. Other delivered work starts on `hold`. Each job shows the producing lane, actual dimensions and links to the master and generation prompt when available. A master alone does not establish placement. Jobs without a matching delivery or manual row start `queued`. Use `--no-neon` to skip Neon metadata. The build reads local files and never fetches a branch.

## Add references or refresh progress

1. Add the new inputs and hashes to [sources.tsv](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/sources.tsv), update the original viewer and brand notes, then associate each new card with a draft in the board data. Preserve existing group names and draft paths for stable IDs. Keep source files under their owning studio.
2. In [build.mjs](build.mjs), route any new board to a studio. Assign a board and title in `extra` for standalone drafts. Mark any rejected sources in `reject`. Keep one reference file per line in each draft’s References section, in input order.
3. Run `node coordination/vendor/queue/build.mjs` from the repository root after any update. It refreshes the JSON and the offline snapshot inside the HTML. Include those files with the changed inputs or progress row. The generator reads metadata and leaves the artwork alone.

## Individual product faces

Filter **All artwork** by layer availability. Click a proof to compare it to the master, then open Face, Mark, Editable type or Outlines. **Production notes** flags lettering fixes or crop limitations. A partial cutout stays visible even when the master is awaiting work. [Refresh and verify the layers](../faces/README.md) after receiving a print delivery.
