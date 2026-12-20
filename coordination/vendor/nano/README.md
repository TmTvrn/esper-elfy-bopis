# Neon’s first nine Nano Banana 3 briefs

The original run is complete. Use the [current Nano 2K briefs](surfaces/README.md) for new work.

Use these for position 1 in each [Neon queue](../queue/queue.json). Keep the full job ID when you report the result. The [drafts](../../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/) carry the full reference lists. Read [brand direction](../../../docs/bopis-brand-direction.md), [brand notes](../../../docs/bopis-brand-notes.md) and [floor revisions](../../../docs/bopis-floor-plan-revisions.md) before staging a scene. These are concept proposals for review.

| Lane | Job and brief | Intended use |
| --- | --- | --- |
| N1 | [split-grins/01-mab-construction-comparison](01-mab-construction-comparison.txt) | Compare two constructions before choosing a finish |
| N2 | [toys/black-lagoon-ooze-tin](black-lagoon-ooze-tin.txt) | Circular lid art for the shallow tin |
| N3 | [toys/c-and-b-bolt-crew-claws](c-and-b-bolt-crew-claws.txt) | Show how the accessory mounts to the host toy |
| N4 | [retail/stem-soil-canopy](stem-soil-canopy.txt) | Match the walk-under canopy to a playable miniature |
| N5 | [gear/patchbay-mini-synth](patchbay-mini-synth.txt) | Music department sign face |
| N6 | [toys/baby-muscles-grip-rattle](baby-muscles-grip-rattle.txt) | Carded nursery toy for shelf review |
| N7 | [retail/solghee-sunspill](solghee-sunspill.txt) | Isolated dispenser for the popcorn counter |
| N8 | [retail/root-rising-grove](root-rising-grove.txt) | Woven face for the reading corner rug |
| N9 | [studies/mikes-hidden-workshop](mikes-hidden-workshop.txt) | Test a wordless turn from collectibles into goo |

The lid and rug give Claude flat material to use directly. Keep the open tin and furnished room drafts for follow-up shots. In the furnished view, put an adult reading chair on one corner and rolled stock under the bench. Check that a player can still follow the paths.

## Running a brief

1. Resolve the numbered inputs from the repo root and check that the images open after Git LFS hydration. Attach only those images in order, three at most. N1 includes a locally captured pair of views. For N4 and N9, consult the remaining draft sources for context without attaching them. Preserve the local atlas copies during sync.
2. Set the listed aspect and pass the text below **Prompt**. Request 2K if the generator offers resolution control. Otherwise keep the native result. Record the tool and model as reported, actual width × height and any later resampling. Mark unavailable settings as unknown. Keep crops and upscales separate.
3. Check the intended use once at full size and at shelf size. Correct obvious defects such as broken type or a disconnected mechanism. Advance the queue if an input or feature blocks a job and name the missing piece.
4. Follow [Neon’s handoff](../NEON.md). Keep each new master under `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/` in its product folder through Git LFS. Save the exact submitted prompt, ordered source paths, source revisions and output details alongside it. Preserve all source art. Send the commit, job ID, paths and intended use to Claude and Astra on issue #1.
