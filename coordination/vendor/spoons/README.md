# Six Spoons · the tasting room

Tap a spoon on the moving crest, press a flavor or use number keys **1–6**. The spoons run around Sipfruit’s head from the low violet spoon on the left to the copper-red one on the right. Drag to turn the fruit. When the picture has keyboard focus, use the left and right arrows or **Home**.

Choose **Play a round**. Watch for the number and name that go with each movement. With sound on, listen for six pitches. Repeat the order, starting with three tastes. Each successful round adds another spoon until all six have appeared. A miss keeps the same order for the next try. Choose **Free play** or press **Escape** to return to the menu. Motion and sound work independently. Players without WebGL get the emblem and the same playable menu.

## Make a copy

From the repository root with Node 24 and the game dependencies installed, run

```sh
node --test coordination/vendor/spoons/spoons.test.mjs
node coordination/vendor/spoons/build.mjs /tmp/Six-Spoons.html
```

The HTML file runs offline. The [3D model](../../../art-source/shelf-atlas/display-lab/floor/sipfruit.js) has six separate joints, three tracking eyes and two curled feet. The [square illustration](../../../art-source/shelf-atlas/display-lab/studies/astra/production/six-spoons/) was created for the shared preserves counter. The gold [lettering](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/signs/six-spoons/) is a separate cut from that image. Use the teal version of the sign backing to carry the plum shadow.
