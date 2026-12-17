# Save Sparky · Sculpt Studio

An offline comparison for the private Display Lab. View the original packed toy, the hand-shaped recast, or both at the same angle and scale. The Gallery portrait stays square. Click it to see the whole JPEG.

## Build a copy

Use Node 24, the installed game dependencies (`npm ci --prefix game`) and hydrated Git LFS assets. Run from the repository root.

```sh
node coordination/vendor/turntable/build.mjs /tmp/Save-Sparky.html
node coordination/vendor/turntable/build.mjs /tmp/All-casts.html --all
node --test coordination/vendor/turntable/turntable.test.mjs
```

Open the resulting HTML file in a browser with WebGL 2. Keep it private. The output includes Three.js and its MIT license, the selected geometry, marks from `prints/logos/` where available and unchanged JPEGs from `casting/refs/`. It needs no server or network. Leave generated HTML outside the repository.

## Select a tray

[selection.json](selection.json) lists the six initial figures in display order. Supply a different JSON file in place of `--all` for a custom set. Each entry can be a model ID or an object with `id`, a light `color` in hex, and initial `yaw` and `pitch` in degrees. A positive yaw turns the figure towards the viewer’s right. Pitch runs from 0 to 80 degrees. The [starting views](poses.json) approximate the Gallery poses. A custom entry can override them. Models without an entry start at 16 degrees of yaw and 13 degrees of pitch. For repeat appearances, the logo comes from the display with the largest number of copies.

```json
["bubblepox", {"id":"corona","color":"#ffd377","yaw":-6,"pitch":10}]
```

`--all` appends other registered [JavaScript sculpts](../../../art-source/shelf-atlas/display-lab/floor/drippet.js) in Gallery roster order. The exporter takes original and replacement geometry from the same selector as the floor. It supports single opaque, vertex-painted meshes. The separately loaded textured Neon GLBs need their own material handling. See the [Neon comparison sheets](../sculpt-review/README.md) for those figures.

## Turn the figure

Drag with a pointer or touch. Arrow keys turn or tilt, and Shift gives finer control. Home resets the view. Press C for a comparison and Space to spin while the canvas has focus. Page Up and Page Down move between figures. Use Escape to close an enlarged portrait.
