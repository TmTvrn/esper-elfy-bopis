# Blueberry Current · split-hull sail racer

[At the water wall](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=boatyard) · [Shelf photograph](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/boatyard.webp) · [Carton art](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/gear__blueberry-current-sail-racer/flat.png)

## Play a private copy

Use Node 24, ImageMagick 7, Git LFS assets and the game dependencies installed with `npm ci --prefix game`. Run from the repository root.

```sh
node coordination/vendor/boatyard/build.mjs /tmp/Blueberry-Current.html
node --test coordination/vendor/boatyard/boatyard.test.mjs art-source/shelf-atlas/display-lab/tools/tide-race.test.mjs
```

Open the file in a browser with WebGL 2. Squeeze the coral control and let go in the yellow band. The narrow orange center is worth 100 points. Hold through a refill for another chance before releasing. Move on to the next sail when the boat stops. The five runs get progressively harder. Only the high score is stored on the device, when local storage is available.

Touch, mouse and keyboard use the same gauge. Press and release **Space** on the main control. **Less motion** skips to each landing and freezes ambient waves. **Sound** enables synthesized chimes. In **Box view**, drag or use the four arrow keys to inspect the six sides. **Open the box** swings the end panel clear and slides the loaded insert out. Press **Escape** to return to the game.

## What fits

The shop and the game use [one boat](../../../art-source/shelf-atlas/display-lab/floor/blueberry.js), including the curved violet sail and the opening through the hull. The in-store trial is one squeeze per crossing, free of charge. The take-home game adds five distance challenges, an air bulb and a pair of floating flags.

The 468 × 400 × 200 mm outer dimensions and six prints come directly from the [approved layout](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/gear__blueberry-current-sail-racer/atlas.json). The insert and side-opening motion are a digital fit study. The earlier [outline proxy](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits/blueberry-current/v2/fit.md) had much more space behind the hull than the sculpt actually needs. This study uses the real model’s 178 mm depth. The back of the hull clears the insert by about 1.9 mm. The test checks the boat triangles against each accessory with an extra 3 mm safety gap, along with the end flap at 101 positions. A physical sample would still need fold allowances, shipping restraints and material tests.

The exported HTML contains the print, the original Blueberry Current wordmark, game audio, scene and Three.js license. It has no external requests or store photography. Leave the private export outside the repository.

## Ready, set, puff!

[Watch the 14-second spot](../../../art-source/shelf-atlas/display-lab/prints/motion/blueberry.webm) · [Two films and nine exhibits](../showroom/README.md)

The box tips open, the tray slides out and the inside flap shows how to release the bulb. A wave takes us to the same lagoon you can play in. The film uses the third gate and the game's own pressure and travel equations. The winning run lands at the center of the ring. The next wave hides the change back to a closed carton.

Build the private film edition separately from the playable page. Install Chromium, Playwright for Python and FFmpeg with libx264 and libvpx-vp9. From the repository root run

```sh
node coordination/vendor/boatyard/build.mjs /tmp/launch.html --film
python3 coordination/vendor/boatyard/render.py /tmp/launch.html /tmp/Blueberry-Launch.mp4 /tmp/blueberry.webm
```

The renderer sends 336 frames drawn by Three.js to FFmpeg in one pass. The private MP4 is 1440 × 900. The shop copy is 960 × 600. Both play silently at 24 frames per second.
