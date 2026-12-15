# Study 02 / Lane 01 · Undersea kits (`001-02`, `001-04`, `001-05`)

- **Base commit**: `bab5b7f` (`codex/design-guide`)
- **Generation**: Antigravity built-in `generate_image` (native cloud session, no API keys or external providers), **one generation per product**, each guided by its corresponding reference JPEG.
- **Masking & optimization**: Exterior `#808080` gray hand-masked locally via 8× supersampled antialiased rounded-corner polygon paths in Pillow (original RGB, dimensions, printed art, window, and package kept intact; verified against white `#ffffff` and dark `#121214` at full view and 4× corner zoom), then gently losslessly optimized with `optipng -o2` (decoded RGBA verified byte-for-byte identical).

## Outputs
- `001-02.png` — **ABYSS CLUB / EXPLORATION SUBMARINE** (`refs/001-02.jpg`, `246×203`) → `1152×864` RGBA PNG (`1,185,459` bytes). `AspectRatio: "4:3"`. Scalloped orange hatch grip and tiny latch preserved; straight-on frontal elevation.
- `001-04.png` — **ABYSS CLUB / REEF RESEARCH STATION** (`refs/001-04.jpg`, `235×131`) → `1344×756` RGBA PNG (`1,298,390` bytes). `AspectRatio: "16:9"`. Translucent amber seed-disc staircase added on the right coral tower; straight-on frontal elevation.
- `001-05.png` — **ABYSS CLUB / DEEP SEA EXPLORATION SET** (`refs/001-05.jpg`, `180×121`) → `1248×832` RGBA PNG (`1,424,693` bytes). `AspectRatio: "3:2"`. Small pearl-colored notched-fan reef dweller nestled beside the lower-left of the central habitat.

## Limitations & Corrections
- **Resolution / controls**: Built-in `generate_image` exposes `Prompt`, `ImageName`, `ImagePaths`, and `AspectRatio` only — no model ID, 2K resolution selector, or native alpha flag. Native outputs were `1152×864` (`4:3`), `1344×756` (`16:9`), and `1248×832` (`3:2`); no upscaling was applied.
- **`001-05.png` perspective correction**: The original single-generation image (`0f935ca`) had a slight 3/4 angle showing a narrow left box side panel. Without regenerating any artwork, the four hand-fitted corners of the printed front face — `(191.8, 70.6)`, `(1202.8, 68.8)`, `(1203.5, 701.8)`, `(184.8, 795.6)` — were projectively rectified (`BICUBIC`) to a straight-on `1116×736` rectangle centered on the native `1248×832` canvas (`66px` L/R and `48px` T/B margins), removing the left side sliver, re-masked with an 8× supersampled antialiased rounded-corner alpha path (`r=2.0px`), verified on `#ffffff` and `#121214`, and losslessly optimized with `optipng -o2`.
