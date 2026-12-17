# Product artwork for the shelves

The [queue](../queue/index.html) can show the print proof, markup notes, individual faces, mark, editable type and outlines for each illustrated product. Use **Print layers ready** to see finished extractions and **Partial cutouts** for the exceptions. A product can be on an existing display and have additional artwork still under review.

[Illustrator and source information](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/README.md) · [Verified file list](index.tsv) · [Current floor](../FLOOR.md)

## Intake

The first twelve batches and the full N7 food run cover **196 products** with **1,108 files** matched to **198 source images**. There are **185 ready** and **11 partial**. See the [first delivery](https://github.com/TmTvrn/esper-elfy-bopis/commit/9426595) for the earlier 93 products. A later pass corrected Snugbug and Oddsock. The Dead Battery Society sleeve now has an extraction and Packier has its own [redrawn wordmark](../../../art-source/shelf-atlas/display-lab/studies/astra/finishing/packier/).

- Keep the Loop Hauler emblem and Veyr Scout cutout as details. Neither gives us a whole box. Use Stem & Soil’s lantern and plinth as separate pieces. The other partials are surface samples, signs and architectural details.
- Preserve the approved blue SipZip character’s colors and alien anatomy. For Odd Orchid, isolate the clothing and leave the human model off the floor. Use the lid and wall art separately on round Hazard Berry and Mondomold tubs.
- Check the corrected Gunkworks and Mondomold lettering before reducing the package. The Wingman and Blueberry script redraws are approximations. Retain the original script where legible. Replace the old mechanic plate with “Bolt Crew / Fold-out Service Bay.” Skip invented product subtitles for Arc Forge, Zoomkin and Radbug logo jobs.
- **First physical checks.** Inspect the Gloss Garage guards, Reset latch, Foamline rim and Dirt Angel fins in profile. Test a small print, a full facing and the view from a loaded cart. Crop out Earth flora and background shoppers before using any scenery on an Esper Elfy product.

The Odd Orchid portrait stays off the floor. The Comet badge and the Cinderpip spice tin are ready. Their earlier editions remain in the archive. Keep the split seed and the arch together on the tin. The small shelf marks include editable type, outlines and a small raster. When the type record names the shared lettering specification instead of a job, the verifier checks its link to the job’s raster, the specification hash and the hashes of the two local images.

Individual prints and folded packaging have separate checks. At f9482480 all 186 atlases passed, with 1,136 verified source references. This includes the N7-C and N7-D repairs. Keep the original seasoning face off the floor. Sprout Riot uses the new Cinderpip lettering. [Print desk decisions](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7823950934).

## Refresh

After merging deliveries, with Git LFS assets present, run these commands from the repository root.

```sh
node coordination/vendor/faces/build.mjs
node coordination/vendor/queue/build.mjs
node coordination/vendor/faces/build.mjs --check
```

The verifier matches the original master to the queue, compares the master hash, checks each output against its sidecar and validates dimensions where provided. It also checks output digests when recorded. The check does not judge design quality. The queue promotes a ready extraction to **processed** unless an explicit stage is already recorded. Only a floor entry in [progress.tsv](../queue/progress.tsv) advances a job to **placed**. Keep the production masters and review documents in their original folders.
