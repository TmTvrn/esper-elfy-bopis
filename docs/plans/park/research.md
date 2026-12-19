# From collector photos to park merchandise

[Open the 530-view register](research.tsv) · [Proposed bay homes](bays.tsv) · [Live sellable products](products.tsv)

**First pass for Explore** · Start with 103 product families and 23 fixture families with turning faces. Follow with 37 products and 20 fixtures on fixed surfaces. Hold the 46 products and eight fixtures seen only in the archive. One product may appear in several photographs or several crops. A new view adds no purchase ID.

## What a visitor sees

The [Explore entry](../../../art-source/shelf-atlas/display-lab/floor/play.js) runs [presentStock](../../../art-source/shelf-atlas/display-lab/floor/presentation.js) over the archive before displaying the store. The resulting bays and extras contain **401 research images in 3,264 placements**. 249 images have a turning face, with 1,958 such placements. The remaining 1,306 placements are fixed. Keep the original 1:1 Save Sparky portraits separate from this collector-photo queue.

Use `family_priority` with `view=index` for one row per brief. Use `priority`, `live_places`, `live_turning` and `live_fixed` for the actual replacement views. An index row can be archival while another view is visible. Check for approved art first. Leave all 129 archive-only images off the production queue. The earlier columns describe the unswapped archive.

## Underlying archive

Snapshot of `buildFloor()` at `be26a345`. This counts potential placements before camera culling. The [collector manifests](../../../art-source/shelf-atlas/research/README.md) describe historical products and exhibits. They cannot guarantee the identity of an object in a tiny cropped billboard. I matched filenames and source IDs, without visually certifying all crops.

| Geometry | Placements | Unique source images |
| --- | ---: | ---: |
| Packs eligible for turning mode | 3,169 | 326 |
| Cards with an explicit turning angle | 54 | 49 |
| Fixed packaging, mounts and shelf art | 1,827 | 277 |
| All research faces | 5,050 | 530 |

The categories share images. Their turning union is 344 files across 178 research records. The 186 files used only on fixed faces are distinct from the **186 unillustrated research records** in the [archive audit](../../../art-source/shelf-atlas/display-lab/catalog/README.md). Those records have no photo to replace.

To repeat, traverse `bays` and `extras` from [plan.js](../../../art-source/shelf-atlas/display-lab/floor/plan.js). Match `p.source` to the research entries of [STOCK](../../../art-source/shelf-atlas/display-lab/catalog/catalog.js) and take their original `img`. Otherwise use direct numbered research WebP paths resolved by [assetUrl](../../../art-source/shelf-atlas/display-lab/lab/api.js). Count positive `p.bill` first, then `canTurn(p)`, then fixed. Direct photos account for 4,721 placements of 320 files. The other 210 files contribute 240 placements in bays and 89 in extras. Preserve the crop and UV of each appearance when testing replacements. Never replace a whole shared atlas with one pack.

The [earlier 37-reference estimate](https://github.com/TmTvrn/esper-elfy-bopis/blob/6e9cb111/docs/plans/phase2-asset-inventory-and-replacements.md) covers code references. Catalog and shelf builders also supply images dynamically. Use the placement register to check coverage and the artist’s visual inspection to decide whether a crop actually needs replacement.

## Assigning a brief

Read `R07-37` as research table 07, data row 37. Look up the filename in that folder’s `manifest.csv` for evidence and credit. The 245 pictured records give **237 proposed families**. The eight merged records cover Simon, the dual-screen handheld, the football demonstration unit and package, three regional Robin cards, the two locket editions, two Tron packages and two Syndicate boxes. These are design groupings, not declarations that editions are identical. The [1975 catalog](../../../art-source/shelf-atlas/research/photos/04-wheels/manifest.csv) and [1977 catalog](../../../art-source/shelf-atlas/research/photos/10-archives/manifest.csv) retain separate source IDs. R04-25 and R10-36 share one Skyway almanac at bay 25. Check the leaves for repeated imagery. This gives at most 236 distinct briefs before other comparisons.

Filter to `view=index` for one starting row per family. Check its `support` views before choosing a front. Of these families, 186 suggest a toy and 51 suggest a fixture, display arrangement or graphic. The latter stay off the stock list. The 39 rows marked `check source` have wording about substitutions, examples or variants in their manifests. All other images also await visual review. For instance R05-28 includes a related dangling accessory instead of the locket on one card. Check every multi-product photo for the actual object visible in the current crop.

## Decide what needs art

Use `target_bay` as text. Two digits join to `bay_id` in [bays.tsv](bays.tsv). A named stop joins to `current_stop` in [products.tsv](products.tsv) within its proposed zone. These are design destinations. Keep the original locations in `live_places` when finding faces to replace. Read `handling` before opening an art tool.

| Handling | Turning families | Fixed only | Archive only | Decision |
| --- | ---: | ---: | ---: | --- |
| reuse | 5 | 1 | 2 | Join `approved_art` to `product_id`. Check the existing print and mechanism first. |
| study | 11 | 12 | 1 | Open the repository paths in `approved_art`. The first is the suggested master, the optional second is a composition comparison. |
| compare | 26 | 9 | 9 | Resolve the possible overlap in `verify_with` before assigning art. |
| share | 0 | 1 | 0 | Use the other family’s fixture. |
| candidate | 84 | 34 | 42 | Check the visible crop and inventory before briefing original art. |

A vertical bar separates links. `verify_with` can list research families, product IDs, a stop or a two-digit bay. Even a reuse decision can have a secondary comparison. Skip every archive-only family regardless of handling. These counts measure design decisions. They do not authorize new SKUs.

### Start with existing work

- R01-01 goes to [Crown Chimes](../../../art-source/shelf-atlas/display-lab/floor/pocketjam-crown.js) in Pulse Arcade. R08-32 already has [Triple Spray](../../../art-source/shelf-atlas/display-lab/floor/tide-feature.js) and [face coordinates](../../../art-source/shelf-atlas/display-lab/floor/tide-uv.js). Leave its archival photo alone.
- R01-35 and R07-10 use [Sludge Wink](../../../art-source/shelf-atlas/display-lab/floor/goowells-feature.js) and [Gunkworks](../../../art-source/shelf-atlas/display-lab/floor/gunkworks-feature.js) at the Goo Falls demo. R07-25 uses Nibbin. Compare R09-20 with [Oddle’s reveal](../../../art-source/shelf-atlas/display-lab/floor/firstcrack-feature.js) and Hatchwood 23 before adding any hatchling.
- R02-17 and R02-20 draw from Hushlurk and Cryptid Department. Keep the Grin cast at six. Hero cards, rivals and canister figures join Cast Parade. The spacecraft and R10-35 share Understone 13. Check the ship sets for repeat hulls.
- R05-28 reuses [Static Bloom](../../../art-source/shelf-atlas/display-lab/floor/charmbar-static.js) for the cuff. Compare the locket with blinkcase separately. The dome doll goes to Opal Atelier 06 and the tiny rooms to 47. Crystal Choir keeps light and lock puzzles. No photographed family here needs a forced crystal assignment.
- Floor bricks go to Tumble Yard 27. Early discovery including R08-39 goes to 21 there. Water experiments go to Tideworks 16. Understone keeps construction at 14 and geology on S5-G. Only the marble run and clockwork toy go to Clock Garden.

### Sofubi rotation

All **36** photos in 03-sofubi have links across 24 families. **35** belong to families with a live view and **34** are themselves live. The [study directory](../../../art-source/studies/sofubi) supplies 29 masters after excluding Waxpool for redesign. The pairings are proposed art references. They establish neither product identity nor approval of a new model. Keep the five S4 arches scenic. Put sales and rotating editions at L6 Vinyl Vault. Robot mechanisms stay with Understone kits and the rider with Skyway. A shared illustration never creates a second sellable copy.

Apply the [study notes](../../bopis-idea-checklist.md#sofubi) before rotation. Hold any recognizable Earth silhouette, especially Orbit-Hare, Lumenlynx, Marrowbat, Moonlop, Mint-Mantis-Blister, Briarbite and Starlistener. Try a suspended sensor ring in place of paired ears or a radial sail in place of paired wings. Check the filled silhouette at shelf size. Keep Honeycap keyed to its study path to avoid a name collision. No new generation for this group.

## First original trials

Use a candidate with a live crop. Keep historical titles inside the register. Invent anatomy, marks, lettering and packaging independently.

| Family | Home | Trial and shopper test |
| --- | --- | --- |
| R01-04 | Ink Arcade 44 | GPT Image. Three translucent spines hold a cluster of bright spores above a dark well. Can a shopper see which spine to pull at cart height? |
| R02-01 | Cast Parade 35 | GPT Image. Suspend stepped rescue berths beneath an airlock. Keep a clear gap between each loose sample and its ticket. This is a fixture. |
| R05-01 | Opal Atelier 06 | Nano Banana. An adult alien stylist folds a second mantle across a translucent sail. Check that the layered hem reads on a narrow card. |

Request an isolated, front-facing pack with a quiet margin and a separate three-quarter proof for product trials. Reuse the same approved front across crops. Test at original shelf size in fixed and turning modes, including the neighboring price target. Rebuild sheets and links only after review. No images were generated or placed in this audit.
