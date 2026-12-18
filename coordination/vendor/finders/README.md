# Finders & Keepers

[Go to Puzzle Palace](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=finders) · [Picture coordinates and clues](../../../art-source/shelf-atlas/display-lab/floor/finders-pages.js) · [Original masters](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/)

Press **E** on the open book or a specific token on its lower edge. Drag across the picture and release on the missing piece. The magnifier shifts out from under a finger. The arrows move the glass, **Enter** submits a guess and **H** gives a hint. Three hints progress from a story clue to the position on the page. The last one sets the glass over the object.

Each solved page stamps a letter on its matching prize. The complete set opens a tenth page about the keeper of the key. The desk remembers your finds for the visit. The four take-home copies on the right are separate from the free demonstration.

## Private edition

From the repository root with Node 24 and game dependencies installed, run

```sh
node coordination/vendor/finders/build.mjs /tmp/Finders-and-Keepers.html
```

The single HTML file includes all the pictures, the lens, hints, a short musical phrase for each solution and a switch for sound. Progress lasts until you reload or close it. No web connection is needed.

## Art

The working pictures are full-width 1344 × 672 cuts of Neon's [Finders](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/08-finders) scenes. The [Keepers](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/09-keepers) make a square atlas of nine stamps. Each rectangle in the clue list uses center coordinates and dimensions on the actual cut. The bonus page uses the original [Riftwick portrait](../../../art-source/shelf-atlas/display-lab/studies/astra/production/workshop/riftwick.png).

To reprint after a change, hydrate the masters with Git LFS and use ImageMagick 7 from the root.

```sh
cd art-source/shelf-atlas/display-lab
node tools/finders-art.mjs
node tools/finders-shelf-print.mjs
node --test tools/finders-*.test.mjs
```
