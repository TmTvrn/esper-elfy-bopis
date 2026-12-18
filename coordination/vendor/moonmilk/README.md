# Moonmilk · Little Dipper

[The illustration](../../../art-source/shelf-atlas/display-lab/studies/astra/production/moonmilk/little-dipper.png) · [Source record](../../../art-source/shelf-atlas/display-lab/studies/astra/production/moonmilk/little-dipper.json) · [Pitcher and orbit](../../../art-source/shelf-atlas/display-lab/floor/dipper.js) · [Pour and paper sleeve](../../../art-source/shelf-atlas/display-lab/floor/dipper-wash.js)

## Play

Choose **Pour a shake** and watch the pitcher wink. A folded map opens along the bottom of the cup. Touch the stars on the matching chart, or press 1 through 5. Follow the halo. Pick the wrong star and you can try the same note again. Each of the three routes through the same stars makes its own tune. The listening button plays the route out loud.

Drag to turn the model, or use the left and right arrows. Press **Home** to face the pitcher. **See artwork** shows the illustrated original. **Still** freezes the orbit and jumps to the open chart when you pour. The chart also works in a browser without WebGL.

## Make a private copy

Install game dependencies with `npm ci --prefix game`. Run these commands from the root using Node 24 with Git LFS assets present.

```sh
node coordination/vendor/moonmilk/build.mjs /tmp/Moonmilk.html
node --test coordination/vendor/moonmilk/moonmilk.test.mjs
```

The single file includes Three.js, the illustration, the sculpt and the synthesized score. It runs offline. Leave the export outside the repository.

## How it pours

A curved ceramic lip defines both the mesh and the starting point of the milk. The stream follows that point at the pitcher while the cup stays on its own base. Its leading edge reaches the surface before the splash begins. The trailing edge continues to fall after the spout turns back. Three leaves on two hinges share one continuous printed chart. The five points on the chart also set the touch targets in the game.

## A sky in every sleeve

The silent sixteen-second [balcony film](../../../art-source/shelf-atlas/display-lab/prints/motion/moonmilk.webm) uses the same articulated pitcher and cup. The five points on the paper map are projected through the three hinged panels into the night sky. This gives the stars a physical starting position on the print. See the first and last poses with the motion setting off, or use **Space** to pause the standalone film.

Build the private film page first. The shared renderer needs Chromium, Playwright for Python and FFmpeg with VP9 and H.264. Choose fresh output paths.

```sh
node coordination/vendor/moonmilk/build.mjs /tmp/Moonmilk-film.html --film
python3 coordination/vendor/boatyard/render.py /tmp/Moonmilk-film.html /tmp/Moonmilk.mp4 /tmp/moonmilk.webm
node --test coordination/vendor/moonmilk/flight.test.mjs
```

The 1440 × 900 MP4 is for review. The shop uses the 960 × 600 WebM and a small print of the first frame for still mode. Both videos run at 24 frames per second.
