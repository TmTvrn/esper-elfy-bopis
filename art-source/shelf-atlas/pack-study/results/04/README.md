# Pack 04 · Noise Parade (`003-01`, `003-06`)

- **Base commit:** `ca6c46b` (`codex/design-guide`)
- **Generator:** Antigravity built-in `generate_image` tool (native session image generation; model name and resolution/alpha parameters are not exposed by the tool).
- **2K / alpha caveat:** Prompt requested native 2K (`2048x2048`) and frontal retail packs on flat neutral mid-gray (`#808080`); the tool returned opaque RGB JPEGs at native `1024x1024` (`003-01`, `1:1`) and `1344x756` (`003-06`, `16:9`). No upscaling was applied.
- **Format / LFS note:** `git-lfs` is not installed in this cloud VM (`.gitattributes` tracks `*.jpg`/`*.png` via LFS). Original JPEGs are preserved as conversation artifacts; bit-exact lossless WebP copies (`pixel_diff = None`) are committed here.

## Files & prompts

- `003-01.webp` (`1024x1024`, RGB, opaque; ref `refs/003-01.jpg`): Straight-on frontal **NOISE PARADE · MINI SYNTH** nearly square oatmeal cardboard box on flat `#808080` gray, red stacked `NOiSE PARADE` + `BIG IDEAS` + `NP`, angular dancing machine, navy synth with `MINI SYNTH`, bright orange dial, and one clearly depressed cream key.
- `003-06.webp` (`1344x756`, RGB, opaque; ref `refs/003-06.jpg`): Straight-on frontal **NOISE PARADE · MARBLE MUSIC** wide oatmeal cardboard family box on flat `#808080` gray, red stacked `NOiSE PARADE` + navy `MARBLE MUSIC` + `ROLL. RING. REPEAT.` + `NP`, multicolored pillars with red bell cups, blue-and-yellow track, brushed silver metal chime bars, and descending red marble physically striking a chime bar.
