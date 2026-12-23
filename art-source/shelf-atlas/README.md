# BOPIS shelf atlas

**Steven’s BOPIS work is public and CC0.** This includes his original artwork, reference images and photography. The 134 numbered shelf scenes are stored locally because Git ignores the atlas media directory. Storage location and archive exclusions do not determine licensing. Preserve originals during sync. Track third-party material under its own terms. This supersedes older handoffs that describe Steven’s work as private.

[Games aisle gallery](board-games.html) · [Every extraction](gallery.html) · [Package fronts](pack-study/index.html) · [Collector archive](research/index.html) · [3D display studies](display-lab/README.md) · [Search sightings](index.html) · [Shelf trials](shelves.html) · [Store routes](floors.html) · [20 packaging references](packaging.md)

Open the HTML files directly. Search for a line like Cosmic Sprout, a scene like `#047` or an item like `043-01`. Select a card to see the location in the original. Arrow keys step through results. Export CSV includes every filtered result across pages.

## What the numbers mean

197 views reviewed. Scenes 001–134 follow the visual archive, including photos, a contact sheet and non-toy scenes. The other 63 views cover the department signs, landmarks, Ollo, fixture studies and six paired toy tests. A scene title describes its contents even when the filename disagrees. 18 views have no separate toy or display entry.

| Evidence | Sightings | What qualifies |
| --- | ---: | --- |
| Fictional | 485 | Invented lines and distinctive designs. Includes descriptive labels, parts of sets and repeat views. |
| Real brand | 204 | Visible title, brand or recognizable character. Includes signs. The packaging and lettering can be inaccurate. |
| Generic | 398 | A recognizable object or assortment without enough evidence for a name. |
| Display | 292 | A fixture, demo, scene prop or interface cue. |
| Uncertain | 33 | The identification is tentative. Read the evidence beside the crop. |

Treat the 1,412 entries as visual sightings. Search across them before assigning product IDs. Tiny or repeated background packs can share one observation. A crop retains the source perspective and anything in front, including hands. Some scenes feature electronics and other adjacent merchandise. The mammoth and earlier rocking animal remain for scale and finish only.

## Start with these shelves

| Scene | Stock and display |
| --- | --- |
| [039](index.html?scene=39) | Cosmic Sprout has day and night greenhouse kits, two rows of four seed packets and loose plush produce. The display domes show what grows. |
| [043](index.html?scene=43) | Four individual TMNT blisters, then six narrower Power Rangers figures and a wide vehicle below. |
| [045](index.html?scene=45) | Face-out PS2 cases, open Game Boy Advance SP units and kiosks turned across the aisle. |
| [047](board-games.html) | The front view includes 13 readable game boxes and three demos. Bop It! sits over Simon beside the built Mouse Trap. The gallery shows all 60 crops, including partial boxes, signs and the cart. |
| [055](index.html?scene=55) | Nine named lines including RoboBuddy, Star Cubes, Zoom Crew and Moon Bear. Compare the endcap with the cart. |
| [083](index.html?scene=83) | Little Trails Marble Run and Forest Colours put the package and the assembled or opened toy in the same scene. |
| [118](index.html?scene=118) | Moon Cat and Lullaby Bunny above Pocket Dragon and Sleepy Finch. A short stack of books raises the smallest toy. |
| [121](index.html?scene=121) | A single N.E.O window box above three Starhop cartons. The price strip stays behind after the pick. |

## Using a reference in the game

Use the existing [1.2 m shelf bay](../../archive/gray-store/data/layout/shelving.json) as a trial ruler. For 12 pegs across, the pitch would be 100 mm. Check the actual card including finger clearance. Widen the run or reduce the count when it does not fit. The diagrams show front views. They cannot establish carton depth or prove a tie is present.

1. For a layout density test, use a flat face on a shallow carton. Add the spine when visible from the side. Repeat fronts behind one independent stock slot. Keep the ticket when the last unit leaves.
2. Give a blister a projecting bubble, a window a recessed figure and an open tray an actual toy with a footprint. Reserve the most geometry for reachable toys and working displays. Test the top clearance by lifting the pack.
3. Keep the play action and shelf footprint as references. Design new names, silhouettes, local creatures, clothing and illustrations. Tie the demo to the same toy as the package. Track the replacement by sighting ID. Keep brand art and reference crops out of public builds and CC0 exports.

## Storage

`data.js` contains the source names, shelf notes and percentage bounds from the top left. `box` is the hand-marked rectangle. `extent` includes the small margin needed for JPEG block alignment. Preserve the ordering within scenes used by the five shelf studies when adding entries.

Git ignores the local `media/` folder and the four generated atlas tables. The separate `research/` tables and image manifests are tracked for private review. On another checkout the inventory text and exports work independently. To restore the visuals, copy the local `media/scenes/` directory with the numbered JPEGs 001–134, fetch the project's Git LFS art and run `node art-source/shelf-atlas/prepare.mjs` on macOS with jpegtran installed. It creates the individual extracts in `media/isolated/` and the four tables (sightings, scenes, fictional and real). Use `--force` to refresh unchanged bounds after replacing a source. Run `node art-source/shelf-atlas/prepare.mjs --check` to check metadata, plus file sizes in pixels when the local images are available.
