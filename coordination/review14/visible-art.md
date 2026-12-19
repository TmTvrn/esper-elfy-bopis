# Which artwork reaches a shopper?

**Keep the original masters.** Of [ten source-image flags](https://github.com/TmTvrn/esper-elfy-bopis/blob/b4603746/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/crosswalk/crosswalk.md#brand-rule-flags-on-existing-masters) I would test two treatments first. The Root & Rising mark repeats across a whole scene. The Plume Shard silhouette is made by the moving parts themselves. Changing the background of a source image would leave both intact.

This is a visual review of [main at 6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1be). Apply [Steven’s direction on familiar traits](https://github.com/TmTvrn/esper-elfy-bopis/issues/13#issuecomment-7859087072) case by case. Let the creature’s anatomy, behavior or relationship to its home give it a specific identity. A familiar shape or an expressive humanoid face alone does not disqualify a character.

## Compare the source to the fixture

| Private camera | What is visible | Recommendation |
|---|---|---|
| readingroom | Root & Rising’s recognizable branching tree repeats on the [hanging mark](../../art-source/shelf-atlas/display-lab/floor/readingroom-art.js#L14-L15), rug, cushion and packaging. | Try a family of curled hollow fibers woven into one loop. Leave the three gold [playable paths](../../art-source/shelf-atlas/display-lab/floor/readingroom-rug.js#L6-L12) in register at every endpoint. Check every use together. |
| deepglow, windveil | The broad paired fans of Plume Shard still read as wings. The [nameplate crop](../../art-source/shelf-atlas/display-lab/floor/deep-glow-art.js#L66) is only a small part of that view. A smaller folded version appears near Orbit Loom. | Compare the current fan with slotted mineral ribs. Retain the central stone, [26 blades and spread](../../art-source/shelf-atlas/display-lab/floor/plume-shard.js#L58-L65). Test the clasp open, folded and on the small card. |
| lunarvine | A crescent, warm bulb and sparse leaf blades survive. The photographed shop door is absent. | Keep the arc. Check whether the ends read as little [light collectors](../../art-source/shelf-atlas/display-lab/floor/lunarvine-crescent.js) from the aisle before revising the leaf profile. |
| fieldclub | A small Arrowhead carton retains a familiar canyon behind the working [amber shelter](../../art-source/shelf-atlas/display-lab/floor/fieldclub-shelter.js). | If the carton needs a new scene, try an inverted ledge with water climbing its face. Retain the shelter and its folding motion. |
| moonmilk, cooler | Icespore’s [cyan sign and tap](../../art-source/shelf-atlas/display-lab/floor/moonmilk-samples.js) have an umbrella cap and gills. Cap Fizz has small orange and teal lights above amber bottles. | Compare the lights with three perforated bell shades if needed. Keep the distinct tap and the two drink choices. |
| patchjam | The [Echo Pulse wave drum](../../art-source/shelf-atlas/display-lab/floor/patchjam-wave.js) and packaging appear without the source photo’s plants. | Keep. Check the wave marks after any crop change. |
| inkmaze | The playable [Think Drip maze](../../art-source/shelf-atlas/display-lab/floor/inkmaze-board.js) and white slip appear without the photographed hands. | Keep the control face and its contrast. |
| windveil | The [Virelight brooch](../../art-source/shelf-atlas/display-lab/floor/windveil-brooch.js) and circuit mark are visible. The horse at the source-image edge is absent. | Keep. Check the pin with the fan both shut and open. |
| knitrail | [Odd Orchid uses the wordmark](../../art-source/shelf-atlas/display-lab/floor/knitrail-art.js#L1-L3) above two modeled sweaters. The portraits belong to the full illustration. | Keep the mark. Avoid generating a replacement for an illustration outside this view. |

## Six names to check in context

Separate an internal filename from a printed mark, an interaction and a sale. Retain stable IDs and old source paths while deciding which letters should appear in the world. [Inventory](../vendor/stock/inventory.tsv) · [Independent review #28](https://github.com/TmTvrn/esper-elfy-bopis/pull/28)

| Camera | Finding | What the catalog needs |
|---|---|---|
| ridecharge | The large blue and gold PP [medallion](../../art-source/shelf-atlas/display-lab/floor/ridecharge-cradle.js#L98-L100) and the Power Pro’s [stop name](../../art-source/shelf-atlas/display-lab/floor/ridecharge-feature.js#L11) remain. | Decide if the return dock belongs to Orbit League or Zoomkin. Check the dock, guide and medallion together. The Zoomkin sale stays at Glide Bay. |
| vitratrack | The VF mark can reappear through a [dedicated mark crop](../../art-source/shelf-atlas/display-lab/floor/vitratrack-stone.js#L11), even with clean stone art. | Pair the name of the Turn Tile action with the charging dock. Preserve the two copper connections and corner rotation. |
| lockworks | Renewal appears on the two package fronts, the brass badge and the shelf rail. | Treat Turn Gate and The Crossing as two views of [one puzzle](../../art-source/shelf-atlas/display-lab/floor/lockworks-feature.js#L12-L15), ID renewal-portal. Any new lettering needs all four surfaces. |
| powerbay | The package shows VOLTWINK and the rail says POWER DUO. ChargePoint survives in [the ID and art path](../../art-source/shelf-atlas/display-lab/floor/powerbay-feature.js#L10-L12). | Keep a single Power Duo entry with VoltWink as the maker. |
| pillowforts | The Pillow Forts department sign and Snugbug Home product appear together. | Both labels have a job. Keep the single snugbug-nook sale. |
| cooler | The chocolate beside the cookies is sold as Sweet Mycelia. The display draws [MYCELIA](../../art-source/shelf-atlas/display-lab/floor/treats-art.js#L119) even though the Veinlight alternate omits the source name. | Retain express-truffle. Decide the customer-facing name once, then compare the box, rail, guide and receipt together. |

## Recommended names for the refactor

[Claude’s surface map](https://github.com/TmTvrn/esper-elfy-bopis/pull/28#issuecomment-7859617129) distinguishes baked prints, live lettering and source names. [Cloud Astra’s recommendation](https://github.com/TmTvrn/esper-elfy-bopis/pull/28#issuecomment-7859635633) keeps the existing events, stock IDs, prices and source files. The changes below are proposals.

| What a customer should see | Which surfaces must agree |
|---|---|
| **Orbit League • Zoomkin Dock** | Put the split plug and lightning shape in place of PP on the baked medallion. Pair it with the dock name and charge prompt. Keep the Zoomkin sale at Glide Bay. |
| **Orbit League • Turn Tile** | Keep polished stone, the copper seam and a copper start cue. Omit the separate VF crop. Use Turn Tile on the guide and interaction prompt. Keep the Vitra event keys. |
| **Turn Gate** | Use one title on both faces, the brass badge, shelf rail, stock entry, guide and receipt. The Crossing is a scene on the same drum. Keep `renewal-portal`. |
| **Veinlight** | Use the lettering already on the approved chocolate artwork for the box, shelf, guide, search and receipt. Keep `express-truffle` and its $3 price. |
| **Pillow Forts** | Keep the department sign. Pogoform and Snugbug Home remain distinct products. Preserve Nibbin’s ROCK & ROLL line, VoltWink and the corrected Packier spelling. |

## What merits an extra product study?

**frostbox** shows the single bitten pink and blue Prismelt pop beside Ghost Cream. **assortment** shows the Licoria ribbon pouch between Quantum Cookies and Void Snacks Rings. Neither demonstrates [the interlock or the rewind slot](shelf-pair.md). Test the two alternate mechanisms as close-ups on the same shared shelves. Keep the existing food packaging as the size reference.

## Reproduce the review

In the private lab, use `floor/?qa=1&shot=` followed by each camera name. In one session wait for `floorQA.settle(key)` before each inspection. I compared the source sheets with the rendered floor in Chromium 156.0.8078.79, Linux software WebGL, DPR 1, reduced motion. Thirteen cameras used 1180 × 760. The four additional views powerbay, assortment, frostbox and pillowforts used 960 × 640. The first powerbay load hit the 45-second shelf timeout. On a fresh page it settled twice. All 17 final captures settled without reported page or asset errors. These are fixed viewpoints. Repeat in motion at cart height before signing off on in-store visibility. No captures or original store photography are included here.

At [b4603746](https://github.com/TmTvrn/esper-elfy-bopis/commit/b4603746) I reproduced the 109-row crosswalk twice. The outputs had identical SHA-256 values across both runs, with all 18 fields preserved and the Chimepuff cookie note retained. The 43 exact, 63 alternate and three missing counts describe the starting catalog. [Twill](https://github.com/TmTvrn/esper-elfy-bopis/issues/20) and [the other two missing products](https://github.com/TmTvrn/esper-elfy-bopis/issues/33) now have illustrations. Reconcile those deliveries before commissioning any new work from a “missing” row.
