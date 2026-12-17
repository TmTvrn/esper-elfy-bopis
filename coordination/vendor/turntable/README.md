# Save Sparky · Sculpt Studio

Compare the packed toy and its current shop replacement at the same scale and angle. The original 1:1 Gallery print stays beside them. Click the print to enlarge it.

## Build a private copy

Use Node 24, installed game dependencies (`npm ci --prefix game`) and hydrated Git LFS assets. Run from the repository root. For a first look at the textured sculpts, start with these eight figures.

```sh
node coordination/vendor/turntable/build.mjs /tmp/Neon-tray.html --neon coordination/vendor/turntable/neon.json
```

Open the resulting HTML file in a browser with WebGL 2. Keep it private and leave it outside the repository. The file contains Three.js and its MIT license, the selected models, available display logos and unchanged Gallery JPEGs. It needs no server or network.

| Build option after the output path | Included figures |
| --- | --- |
| No option | The six hand-shaped casts in [selection.json](selection.json) |
| `--all` | Those six followed by the remaining [JavaScript sculpts](../../../art-source/shelf-atlas/display-lab/floor/drippet.js) in Gallery roster order |
| `picks.json` | Hand-shaped casts in the supplied order |
| `--neon` | Every [approved textured cast](../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js) in Gallery roster order |
| `--neon picks.json` | Approved textured casts in the supplied order, as in [neon.json](neon.json) |

A tray of six to nine textured toys travels well. The eight picks above take about 24 MB. The complete Neon collection already exceeds 140 MB. Each HTML file embeds all its selected GLBs, but the viewer decodes textures for only one toy at a time. Switching toys releases the previous textures and skips intermediate choices during rapid navigation.

```sh
node coordination/vendor/turntable/build.mjs /tmp/Save-Sparky.html
node coordination/vendor/turntable/build.mjs /tmp/All-hand-shaped.html --all
node coordination/vendor/turntable/build.mjs /tmp/All-Neon.html --neon
node --test coordination/vendor/turntable/turntable.test.mjs
```

## Compare the figures

Drag or swipe to turn and tilt. Arrow keys also work, with Shift for smaller steps. **H** sets the in-hand angle used by the [shop preview](../../../art-source/shelf-atlas/display-lab/floor/figure-preview.js). **Home** returns to the starting pose. **C** toggles the comparison and **Space** starts or pauses a spin while the canvas has focus. Page Up and Page Down move between toys. Escape closes the enlarged portrait.

Neon playback uses the shop lights, original GLB textures and the floor's [finishing code](../../../art-source/shelf-atlas/display-lab/floor/cast-finish.js). Counts include any packed glass shells on the original and added geometry on the recast, such as Mercurial’s five droplets. The display stand is excluded. See the [review sheets](../sculpt-review/README.md) for individual finish decisions.

## Choose a tray

Use one kind of sculpt per file. Entries can be model IDs or objects with an `id`, an accent `color` in hex and initial `yaw` and `pitch` in degrees. For example, this pair works with `--neon picks.json`.

```json
["orbitot", {"id":"chrome_splat","color":"#ff90ba","yaw":-6,"pitch":10}]
```

A positive yaw turns the toy toward the viewer’s right. Pitch ranges from 0 to 80 degrees. The [starting views](poses.json) approximate the Gallery portraits. A missing pose defaults to 16 degrees of yaw and 13 degrees of pitch. For toys appearing in several places, the logo comes from the display with the most copies.
