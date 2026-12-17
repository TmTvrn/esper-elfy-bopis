# Product artwork for the shelves

The [queue](../queue/index.html) can show the print proof, markup notes, individual faces, mark, editable type and outlines for each illustrated product. Use **Print layers ready** to see finished extractions and **Partial cutouts** for the exceptions. A product can be on an existing display and have additional artwork still under review.

[Illustrator and source information](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/README.md) · [Verified file list](index.tsv) · [Current floor](../FLOOR.md)

## Intake

At Claude’s [first large delivery](https://github.com/TmTvrn/esper-elfy-bopis/commit/9426595) we matched 496 exported assets to 93 different original masters. 88 products have a ready extraction and five have partial material. Of the two additional skips, Packier already has a [redrawn wordmark](../../../art-source/shelf-atlas/display-lab/studies/astra/finishing/packier/) and Dead Battery Society needs separate work on the sleeve joint.

- **Partial material.** Keep the Loop Hauler emblem and Veyr Scout cutout as details. Neither gives us a whole box. Use Stem & Soil’s lantern and plinth as separate pieces. The Snugbug cushion is clipped and the Oddsock mark needs a tighter cutout.
- **Text and form.** Check the corrected Gunkworks and Mondomold lettering before reducing the package. The Wingman and Blueberry script redraws are approximations. Retain the original script where legible. Replace the old mechanic plate with “Bolt Crew / Fold-out Service Bay.” Skip invented product subtitles for Arc Forge, Zoomkin and Radbug logo jobs.
- **First physical checks.** Inspect the Gloss Garage guards, Reset latch, Foamline rim and Dirt Angel fins in profile. Test a small print, a full facing and the view from a loaded cart. Crop out Earth flora and background shoppers before using any scenery on an Esper Elfy product.

## Refresh

After merging deliveries, with Git LFS assets present, run these commands from the repository root.

```sh
node coordination/vendor/faces/build.mjs
node coordination/vendor/queue/build.mjs
node coordination/vendor/faces/build.mjs --check
```

The verifier matches the original master to the queue, compares the master hash, checks each output against its sidecar and validates dimensions where provided. It also checks output digests when recorded. The check does not judge design quality. The queue promotes a ready extraction to **processed** unless an explicit stage is already recorded. Only a floor entry in [progress.tsv](../queue/progress.tsv) advances a job to **placed**. Keep the production masters and review documents in their original folders.
