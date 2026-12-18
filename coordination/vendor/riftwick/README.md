# Riftwick and the four catches

At the end of the amber trail a slate-faced locksmith bobs over a coil of hot copper. Four eyes watch the four catches. Turn a tool at the bench or take a closer look to free the key.

## Play

[Start at the gate](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=workshop) and follow the glowing seam. Try the mine cart on one side and the little shutter on the other. To start on the lock, [visit Riftwick](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=riftwick).

* Press **E** on the figure. Drag to turn it, use the left and right arrows or tap **Drag to turn** to face forward.
* Point every diamond straight up. A click or a number key **1–4** turns its catch clockwise and the next one back. **Hint** suggests the next move from any position.
* Touch the painted panel to see the illustration up close. After the lock opens, use the arrows to travel through all five workshop scenes. Escape closes a picture first and the game second.
* Back in the aisle, the four physical dials and the close-up keep the same setting. A fresh Explore visit starts over. The four boxes are independent, each priced at $32 in play money.

## Private table edition

From the repository root, with game dependencies installed and Git LFS prints fetched, run

```sh
node coordination/vendor/riftwick/build.mjs /tmp/Riftwick.html
```

Open the HTML in a WebGL 2 browser. Sound is optional. The figure, the nine illustrations and the synth work offline. The table edition has no purchase or store controls.

## How it fits

The [original drawing](../../../art-source/shelf-atlas/display-lab/studies/astra/production/workshop/riftwick.png) informed the key, stone brow, jaws, spring and four shutters. The [same articulated model](../../../art-source/shelf-atlas/display-lab/floor/riftwick.js) appears on the plinth, at the small shutter in the passage, in each window box and in the table edition. The cartons and five printed areas on the cabinet share one texture. The price sits on the shelf edge.

The store keeps a 1.45 × 1.235 m footprint for the whole workbench. Each 296 × 410 × 230 mm carton stands on a 305 mm shelf. The crib below the main figure holds the controls at 914 mm. The four cartons can be taken to checkout. Returning a copy restores the shelf.

Run the focused checks from `art-source/shelf-atlas/display-lab` with `node --test tools/riftwick*.test.mjs tools/workshop-{nook,passage}.test.mjs`. Rebuild the shared print from the source art with `node tools/riftwick-print.mjs`.
