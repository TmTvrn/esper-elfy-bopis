# Sludge Wink · Gloop Lab

A private, offline turntable of the 142 × 80 × 104 mm twin-well kit and its two working samples. The model shares the [Display Lab](../../../art-source/shelf-atlas/display-lab/floor/) geometry, motion and game sound. The print comes from the structural GLB via [the extraction recipe](../../../art-source/shelf-atlas/display-lab/tools/goowells-print.mjs). The large heading is Astra’s vector redraw.

## Build and check

Use Node 24 and the game dependencies installed with `npm ci --prefix game`. From the repository root, run

```sh
node coordination/vendor/goowells/build.mjs /tmp/Sludge-Wink.html
node --test coordination/vendor/goowells/goowells.test.mjs art-source/shelf-atlas/display-lab/tools/goowells.test.mjs
```

Keep the generated HTML private and outside the repository. It contains the atlas, logo, Three.js and its complete MIT license. No store photos or network connection are needed to play.

## Take a look

Open the HTML file in a WebGL 2 browser. Drag the kit to turn it, or focus it and use the arrow keys. Choose **Above** to inspect the seals and **Front** to see both windows. Select **Try the wells**, then **2** to pour the dry beads into the wet well and **1** to pop Wink out. You can also tap either sample. Sound starts muted. The toy follows the system’s reduced-motion preference on launch. With motion off, the controls show each result immediately.
