# Gunkworks · Experimental Kit 01

A private turntable for the Goo Crew shelf in bay 31. The opening model uses the shop’s six printed panels, Bubblepox squeeze pump, graduated lime cup and purple paddle. Both editions share the same flexible hose, fluid, motion and synthesized sounds.

## Build and check

Use Node 24 and the game dependencies installed with `npm ci --prefix game`. Fetch the Git LFS source mark before the first build. From the repository root, run

```sh
git lfs pull --include="art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/toys__gunkworks-mixing-kit/mark.png"
node coordination/vendor/gunkworks/build.mjs /tmp/Gunkworks.html
node --test coordination/vendor/gunkworks/gunkworks.test.mjs art-source/shelf-atlas/display-lab/tools/gunkworks.test.mjs
```

Keep the generated HTML private and outside the repository. Three.js, its MIT license and the art travel inside one offline file. No store photos are used.

## Play

Open the file in a WebGL 2 browser. Turn the carton by dragging, or focus the model and use the arrow keys. **Home** returns to the starting angle. **Back** shows the kit instructions. **Open the kit** releases the tongue and two dust flaps, then lifts out the tray. **Try the mixer** extends the hose between the two toys.

Press **1** or tap Bubblepox to pump the next color. Press **2** or tap the paddle to whip the goo into foam. The three views below the instructions also let you repack the carton. Sound starts muted. The toy follows the system’s reduced-motion preference and offers a motion toggle.

## Fit and art

The [fit report](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits/gunkworks/fit.md) fixes the 420 × 320 × 200 mm reverse tuck carton, 357.4 × 122.5 mm window and positions of the two toys. The [shelf print recipe](../../../art-source/shelf-atlas/display-lab/tools/gunkworks-print.mjs) uses the later six-panel atlas with back copy and checks its own manifest. The pump is a squeeze version of the [Bubblepox cast](../../../art-source/shelf-atlas/display-lab/floor/bubblepox-cast.js). The production hose curls toward the front of the tray and unfolds to move the cup 41 mm away. It measures 102.22 mm in both positions. The dial and tray lift are display hardware.
