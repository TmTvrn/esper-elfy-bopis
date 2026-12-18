# Rooms on a Reel

Turn the left brass wheel to swap miniature furniture. Turn the right wheel for a different world outside the window. Match the two motifs to wake a clockwork resident and light a lamp. Every combination is playable. The first edition pairs three pieces with three panoramas, giving nine rooms.

Use **←** and **→** for furniture, **↓** and **↑** for scenery. Click or drag the wheels, or use the large buttons below. Drag the room to look around. **C** cycles through the fabric, the window and the whole cabinet. **H** gives a clue. The standalone edition starts with sound off. Reduced motion moves the mechanism straight to its next stop.

The [cabinet in Pillow Forts](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=reelroom) shares its settings with the close-up view. Press **E** on a wheel to turn it, on the window to open the toy, or on a boxed kit below to take one. Returning to the aisle preserves the room and its lamps for the visit. The three $38 boxes are separate from the free toy.

## Private offline edition

From the repository root with the game dependencies and Git LFS files available, run

```sh
node coordination/vendor/reelroom/build.mjs /tmp/Rooms-on-a-Reel.html
node --test --test-concurrency=1 art-source/shelf-atlas/display-lab/tools/reelroom-*.test.mjs
```

Open the exported HTML on a device with WebGL 2. Both prints and the renderer are embedded.

## Preparing another set

The [art briefs](../nano/surfaces/briefs.tsv) pair the lane numbers in waves 11 and 12. When complete pairs are available, run the print tool before rebuilding the HTML.

```sh
node art-source/shelf-atlas/display-lab/tools/reelroom-print.mjs
```

The script verifies the native image digests and parent jobs, and includes full rows of three consecutive pairs. It updates the edition count and the three WebP sheets. The square textiles are whole. The panoramic roller uses the central 1344 × 672 band of each 1344 × 756 master, trimming 42 pixels above and below. The small in-store proof sheet lets the full-resolution fabric and panorama stay out of the shop until someone opens the room.
