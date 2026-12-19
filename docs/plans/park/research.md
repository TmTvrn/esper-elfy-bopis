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

Read `R07-37` as research table 07, data row 37. Look up the filename in that folder’s `manifest.csv` for evidence and credit. The 245 pictured records give **237 proposed families**. The eight merged records cover Simon, the dual-screen handheld, the football demonstration unit and package, three regional Robin cards, the two locket editions, two Tron packages and two Syndicate boxes. These are design groupings, not declarations that editions are identical. Keep the 1975 and 1977 trade catalogs separate.

Filter to `view=index` for one starting row per family. Check its `support` views before choosing a front. Of these families, 186 suggest a toy and 51 suggest a fixture, display arrangement or graphic. The latter stay off the stock list. The 39 rows marked `check source` have wording about substitutions, examples or variants in their manifests. All other images also await visual review. For instance R05-28 includes a related dangling accessory instead of the locket on one card. Check every multi-product photo for the actual object visible in the current crop.

## First art trials

Use the tool hint as a starting point. Give the artist the design cue, dimensions, mechanism and neighboring palette. Keep historic titles in the register only. Invent the silhouette, alien anatomy, lettering and package from scratch. Avoid human figures, Earth animals, familiar characters, marks and copied package layouts.

| Family | Home | Trial and shopper test |
| --- | --- | --- |
| R01-01 | Ink Arcade | GPT Image. Make a shallow square game box with five asymmetrical opal fins chasing a pulse around an open center. Can a shopper see the sequence mechanic at cart height? |
| R03-02 | Understone | Nano Banana. Split a crawler into three nesting bell shells around a floating hot core. Show the same joints assembled and apart. Light the edges from the garage mouth. |
| R03-18 | Vinyl Arches | GPT Image. Grow a clear capsule elevator into the overhang. A single lit shell descends behind the shelf. Keep ticket labels still. This is a fixture study. |
| R02-17 | Grin Theatre | Nano Banana. A pearl diver’s helmet yawns apart along a diagonal seam, revealing an inner enamel smile. Pair it with the existing Split Grins cast. Keep the aisle bypass bright. |
| R05-28 | Opal Atelier | GPT Image. An adult alien stylist opens a lacquer locket into a miniature night garden. Show one hinge, a matching ear cuff and a translucent rose canopy. Compare the closed and open forms on one card. |

Request an isolated, front-facing pack with a quiet margin and a separate three-quarter proof. Reuse the same approved front across crops. Test at the original shelf size in fixed and turning modes, including the neighboring product’s price target. Rebuild the relevant sheets and links only after review. No images were generated or placed in this audit.
