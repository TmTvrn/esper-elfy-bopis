# Canal Races · Splashworks

A private, offline edition of the shop’s tabletop toy. It uses the same skiffs, lock, water shader, Dewdrop Minnow sculpt and synthesized sounds as the [Display Lab](../../../art-source/shelf-atlas/display-lab/floor/). A short base takes the place of the stock shelf so the two gates stay visible as you turn the toy.

## Build and check

Use Node 24 and the game dependencies installed with `npm ci --prefix game`. From the repository root, run

```sh
node coordination/vendor/canal/build.mjs /tmp/Canal-Races.html
node --test coordination/vendor/canal/canal.test.mjs art-source/shelf-atlas/display-lab/tools/canal-show.test.mjs
```

Keep the generated HTML private and outside the repository. The builder packages Three.js with its complete MIT license, the table geometry and the controls into one file. No store photos, LFS assets or network connection are needed to play.

## Race

Open the HTML file in a WebGL 2 browser. Click the red lever or press **E**. Choose **1** for Cherry, **2** for Gold or **3** for a tie. You can change the winner until the second gate starts to open. Each new heat sends the skiffs back along the canal.

Drag to turn the model or focus it and use the arrow keys. **Top view** shows the two gates in sequence. Sound starts muted. The toy follows the system’s reduced-motion preference on launch. With motion off, choose a button to jump straight to the result.
