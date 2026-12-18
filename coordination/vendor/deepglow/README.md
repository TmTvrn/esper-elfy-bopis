# Deep Glow · Plume Shard

Explore the working geode, its clasp and the four mineral editions on the Station shelf. The portable viewer shares the shop’s 3D geometry, print layout and sound. The actual shop at `?visit=deepglow` handles stock and checkout.

## Build a private copy

Use Node 24 with the game dependencies installed and Git LFS images present. Run from the repository root.

```sh
node coordination/vendor/deepglow/build.mjs /tmp/Deep-Glow.html
node --test coordination/vendor/deepglow/deepglow.test.mjs art-source/shelf-atlas/display-lab/tools/deep-glow-display.test.mjs
```

Open the generated HTML in a browser with WebGL 2. Keep it private and outside the repository. It contains Three.js, its MIT license, four square Gallery JPEGs and the two product marks. The toy works offline.

## Explore

- **Clasp**. Tap the pink jewel or move the slider to fold the 26 vanes. The shelf demonstration and packaged clasp share the same blades.
- **Packaging**. Unpack the pin or choose a creature. Select **See art card** to slide the original square painting out of its sleeve.
- **Geode**. Press **Crack the geode** to play the six-second mechanism. Pause, resume or drag the slider. **Full shelf** reveals the sale boxes. Select one to inspect it.

Drag or swipe to rotate. The arrow keys turn and tilt, with Shift for smaller steps. Use the wheel or plus and minus to zoom. Home resets the view. The 1, 2 and 3 keys select the three displays. With the canvas focused, Space activates the main control. Reduced motion switches directly between poses and leaves manual positioning available.
