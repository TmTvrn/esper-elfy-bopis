# Zoomkin · Kickturn Circuit

Try to catch all eight gates on the banked oval. Steer with **A** and **D** or the left and right arrows. Let go to return to the middle. Use **W** to boost and **S** to brake, or use the up and down arrows. The four on-screen controls work with more than one finger. The middle display names the next gate. Use **P** to pause and **C** to switch cameras.

The small track uses the same scooter, deck illustration, camera controls, gate timing and banked curves as the [in-store ride](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=zoomkin). In the store, press **E** to lift Zoomkin, then again to try it. The private standalone edition uses the space for the store return button to switch sound on or off. With reduced motion it opens in table view.

From the project root with the game dependencies and Git LFS files present, run

```sh
node coordination/vendor/zoomkin/build.mjs /tmp/Zoomkin.html
node --test art-source/shelf-atlas/display-lab/tools/zoomkin.test.mjs
```

Open the exported file offline on a device with WebGL 2.
