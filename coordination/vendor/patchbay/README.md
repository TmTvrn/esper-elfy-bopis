# Patchbay Loop · Noise Parade

[Visit the sampler](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=patchloop) and choose **Explore store**. Press **E** at the colored pads below the Bend the Beat poster. The Shop guide also finds **Open Patchbay Loop** under free demos. Your edited pads and cable connections stay on the counter until the next visit.

## Play a bar

- **Play** starts the loop. **Pause** holds your place. The square **Stop** button rewinds. Drag a silver dial up or right to increase the tempo or delay every second step with swing.
- Try the glass and alien duet in **Moon bounce**, the kick and clap in **Comet club**, or the ticking rhythm in **Glass garden**. Picking an example stops playback. **Blank loop** gives you four empty lanes.
- Choose a lane from A to D. Tap a sound or drag its colored plug to a new voice. Two occupied jacks trade sounds. Notes stay in place.
- Pick a white pitch key and tap or drag over the pads. Paint the same pitch again to clear it. **Accent** makes a note louder and adds a dot. On a phone, use the two buttons above the pads to switch halves.
- The arrows nudge the selected lane by a step. The copy button repeats eight steps in the other half. **Undo** restores a whole stroke, a patch change or the loop before a demo.
- **WAV** saves one bar at 44.1 kHz in 16-bit stereo. Muted lanes stay out of the mix. The speaker button only quiets the monitor, so you can still download while listening is off.
- Press **Esc** or use the return arrow to go back to the shelf. The original synth, effects dial, wave drum and three products remain available.

Keyboard controls include **1–8** for pitch, **X** for accent, **M** for the monitor, **S** for stop and **Ctrl/Cmd Z** for undo. **Space** plays or pauses when the panel has focus. Use Tab and Enter for individual buttons.

## Pocket edition

Run from the repository root with Node 24, the game dependencies and the original Patchbay mark present.

```sh
node coordination/vendor/patchbay/build.mjs /tmp/Patchbay.html
node --test coordination/vendor/patchbay/patchbay.test.mjs art-source/shelf-atlas/display-lab/tools/{patchbay-loop,patchbay-desk,patchjam,product-guide}.test.mjs
```

Open the private HTML in a modern browser. It contains the same controls, voices and original artwork as the store sampler. It starts silent. Playback and export use the same stereo buffers, including notes that ring into the next bar. Download your WAV before closing the page. Keep generated files outside the repository.
