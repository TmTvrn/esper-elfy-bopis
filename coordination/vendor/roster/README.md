# Save Sparky · choosing the next sculpt

[Next candidates](next.md) · [All models and placements](inventory.tsv) · [Current claims](claims.tsv) · [Team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7821349954)

Use the Gallery number from the [source roster](../../../art-source/shelf-atlas/display-lab/casting/roster.tsv). Some numbers repeat and some are missing. Use the model ID to claim a figure. The production shift is closed and all claims have been released. Start the next fitting pass with the four [S60 studies](https://github.com/TmTvrn/esper-elfy-bopis/commit/f1e1b7fa543a3328e55bf2cb50f571213a32e5c0) below. Each retains its existing packed model until placement and pickup have been checked.

| Model | Gallery | Display |
| --- | ---: | --- |
| [Chandelurk](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chandelurk/) | 268 | Dollhouse |
| [Gourdmaestro](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gourdmaestro/) | 308 | Orchestra Kits |
| [Edgewright](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/edgewright/) | 451 | Heroes |
| [Husklimit](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/husklimit/) | 361 | Metal |

The separate boss, companion and part records have no Gallery JPEG. Use the packed figure and any available model source when reviewing those. Keep the 15 part records with their parent designs.

1. Check the team thread before claiming a group. Add the exact model IDs to `claims.tsv` and remove them when the group ships or changes hands. The shortlist skips those IDs. Claims never change the recorded state of a model.
2. Open a portrait or pack from the shortlist. The home links require the [private lab](../../../art-source/shelf-atlas/display-lab/README.md) on port 5199. Choose Explore store. Compare a staged replacement with the existing shelf and hand view. Use `&cast=original` to inspect a packed fallback. Shardling has its own geometry throughout.
3. Preserve identification, contact points, scale, facing and color at every stop. Check separate glass layers and moving uses before replacing the model. Keep the original pack available.

The [six glass Gallery figures](../sculpt-review/local-glass/) use one file for both shelf and inspection. Their painted and translucent layers load together.

The [glass companions](next.md#glass-companion-figures) use a lower-density version at the shelf and request their inspection version on first pickup. The gallery counts exclude these companions. [Compare Quib in the aisle](../sculpt-review/quib/README.md) and [turn the other figures](../sculpt-review/companions/README.md).

## Reading the inventory

One row per source ID. Paths start at [display-lab](../../../art-source/shelf-atlas/display-lab/). The [floor ledger](../../../art-source/shelf-atlas/display-lab/tools/casting.mjs) supplies actual placements. The [proposed home](../../../art-source/shelf-atlas/display-lab/tools/toy-homes.mjs) is a starting point for review.

- **State** records the default in a complete Git LFS checkout. `custom` means a built-in sculpt. `GLB` means a selected external sculpt. `packed` means the original mesh. `reserve` means no current placement. A build missing optional assets can fall back to another edition or the pack. These states say nothing about visual approval.
- **Stops** lists each visit key and its copy count. `windows` counts numbered storefronts such as front34. `displays` counts other placements including demonstrations. `pickable` counts stationary copies eligible for inspection, including those in windows. The largest scale is the floor’s size parameter in metres. It can span arms or wings.
- **Geometry** includes the active source in `cast`, the original pack in `pack` and triangle counts per model, including glass. The GLB count is blank for built-in models and original packs. Each entry in `review_glb` has a corresponding count in `review_tris`. A comparison mode appears only when the lab loads that exact candidate. These files remain separate from source packs.
- **Next** groups candidates by source. The shortlist shows up to eight per group. Track reserves, parts, window-only appearances and pending reviews separately. Display size and repetition indicate where a change will be visible. A small triangle count alone cannot settle a likeness review.

## Refresh after a floor or casting change

Run from the repository root using Node 22 or later with the private Gallery, four cast packs and Neon GLBs fetched through Git LFS. No package install is needed to build the report.

```sh
node coordination/vendor/roster/build.mjs
node coordination/vendor/roster/build.mjs --check
```

The builder reads the [custom selector](../../../art-source/shelf-atlas/display-lab/floor/drippet.js), [GLB selector](../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js), the first 13 manifest entries, Batch 5 and new deliveries in `studies/neon/vendor-art/sculpts/` and `studies/astra/local-sculpts/`. It rewrites only `inventory.tsv` and `next.md`. The check compares both without writing. If the selector format changes, update the small source reader before refreshing.

## Check a new Neon export

Run the raw mesh check on the exported 1024 px, four-map GLB before publishing. This small tool uses the same reader and mesh tests as the store. Node 24 is sufficient. No installed game or Blender is needed.

```sh
cd art-source/shelf-atlas/display-lab
node tools/check-vendor-mesh.mjs studies/neon/vendor-art/sculpts/lantern_jackal/lantern_jackal.glb
```

You can pass several files. Each basename must match the model ID. A nonzero exit means one or more need review. After welding UV seams by position, an edge must belong to exactly two triangles running in opposite directions. The diagnostic reports both zero-based triangle numbers and endpoint positions so the artist can locate a cap, flipped panel or open seam. It also checks indices, textures, normals, manifold vertices, shell orientation and UVs. Keep the separate checks for size, contact, image identity and placement.

The historical Zippermaw and Gear Widow inputs demonstrate why this is useful. For example, the first conflicting edge on Gear Widow joins triangles 1996 and 1998. Their original GLBs stay available. Runtime repairs belong to the finishing layer.
