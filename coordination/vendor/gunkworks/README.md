# Gunkworks · Experimental Kit 01

A private turntable for the Goo Crew shelf in bay 31. The opening model uses the shop’s six printed panels, Bubblepox squeeze pump, graduated lime cup and purple paddle. Both editions share the same flexible hose, fluid, motion and synthesized sounds.

## Build and check

Use Node 24 and the game dependencies installed with `npm ci --prefix game`. Fetch the Git LFS source mark and live atlas before the first build. From the repository root, run

```sh
git lfs pull --include="art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/toys__gunkworks-mixing-kit/mark.png,art-source/shelf-atlas/display-lab/prints/vendors/gunkworks-kit.webp"
node coordination/vendor/gunkworks/build.mjs /tmp/Gunkworks.html
node --test coordination/vendor/gunkworks/gunkworks.test.mjs art-source/shelf-atlas/display-lab/tools/gunkworks.test.mjs
```

Keep the generated HTML private and outside the repository. Three.js, its MIT license and the art travel inside one offline file. No store photos are used.

## Play

Open the file in a WebGL 2 browser. Turn the carton by dragging, or focus the model and use the arrow keys. **Home** returns to the starting angle. **Back** shows the kit instructions. **Open the kit** releases the tongue and two dust flaps, then lifts out the tray. **Try the mixer** extends the hose between the two toys.

Press **1** or tap Bubblepox to pump the next color. Press **2** or tap the paddle to whip the goo into foam. The three views below the instructions also let you repack the carton. Sound starts muted. The toy follows the system’s reduced-motion preference and offers a motion toggle.

## Fit and art

The [high window carton](../../../art-source/shelf-atlas/display-lab/studies/astra/production/gunkworks/v3/README.md) uses a 366 × 230.2 mm opening. Its top edge sits 252 mm above the base, leaving the crown visible to standing and cart-height shoppers. Both the shelf and this turntable share the [new print](../../../art-source/shelf-atlas/display-lab/tools/gunkworks-print.mjs), original 420 × 320 × 200 mm reverse tuck and the [packed fit](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits/gunkworks/v2/fit.md).

The pump is a squeeze version of the [Bubblepox cast](../../../art-source/shelf-atlas/display-lab/floor/bubblepox-cast.js). The production hose curls toward the front of the tray and unfolds to move the cup 41 mm away. It measures 102.22 mm in both positions. The dial and tray lift are display hardware.

## Measure the packed toy

Use the [five-part GLB](../../../art-source/shelf-atlas/display-lab/studies/astra/production/gunkworks/gunkworks-packed.glb) with its [measurements](../../../art-source/shelf-atlas/display-lab/studies/astra/production/gunkworks/measurements.json) for window and tray comparisons. The GLB uses meters. Multiply positions and offsets by 1000 to work on the millimeter dieline. The origin is the center of the front bottom edge with positive Z toward the shopper. The clear cup wall shares the hose mesh. The carton and outer window film are separate from these five parts.

The assembly sits 8 mm behind the carton front and 30 mm ahead of the back. Use a shelf elevation of **223 mm** on the shop floor. The two rows of carton fronts sit at 615 and 403 mm from the back wall. Use the actual shelf height to check what a cart-height customer can see through the opening.

To regenerate and compare the GLB with the working toys, run these commands from the repository root. The tool loads the export, compares the five transforms in world space vertex by vertex, and checks all colors, indices, bounds and clearances.

```sh
node coordination/vendor/gunkworks/export-fit.mjs
node coordination/vendor/gunkworks/export-fit.mjs --check
node coordination/vendor/gunkworks/window-fit.mjs --check
```
