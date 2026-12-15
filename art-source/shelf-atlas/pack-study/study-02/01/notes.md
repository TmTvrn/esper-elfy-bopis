# Study 02 / Lane 01 · Undersea kits (`001-02`, `001-04`, `001-05`)

- **Base commit**: `bab5b7f` (`codex/design-guide`)
- **Generation**: Antigravity built-in `generate_image` (native cloud session, no API keys or external providers), **one generation per product**, each guided by its corresponding reference JPEG.
- **Masking & optimization**: Exterior `#808080` gray hand-masked locally via 8× supersampled antialiased rounded-corner polygon paths in Pillow (original RGB, dimensions, printed art, window, and package kept intact; verified against white `#ffffff` and dark `#121214` at full view and 4× corner zoom), then gently losslessly optimized with `optipng -o2` (decoded RGBA verified byte-for-byte identical).

## Outputs
- `001-02.png` — **ABYSS CLUB / EXPLORATION SUBMARINE** (`refs/001-02.jpg`, `246×203`) → `1152×864` RGBA PNG (`1,185,459` bytes). `AspectRatio: "4:3"`. Scalloped orange hatch grip and tiny latch preserved; straight-on frontal elevation.
- `001-04.png` — **ABYSS CLUB / REEF RESEARCH STATION** (`refs/001-04.jpg`, `235×131`) → `1344×756` RGBA PNG (`1,298,390` bytes). `AspectRatio: "16:9"`. Translucent amber seed-disc staircase added on the right coral tower; straight-on frontal elevation.
- `001-05.png` — **ABYSS CLUB / DEEP SEA EXPLORATION SET** (`refs/001-05.jpg`, `180×121`) → `1248×832` RGBA PNG (`1,211,995` bytes). `AspectRatio: "3:2"`. Small pearl-colored notched-fan reef dweller nestled beside the lower-left of the central habitat.

## Limitations & Exceptions
- **Resolution / controls**: Built-in `generate_image` exposes `Prompt`, `ImageName`, `ImagePaths`, and `AspectRatio` only — no model ID, 2K resolution selector, or native alpha flag. Native outputs were `1152×864` (`4:3`), `1344×756` (`16:9`), and `1248×832` (`3:2`); no upscaling was applied.
- **`001-05.png` perspective**: In its single allowed generation, `001-05` retained a slight 3/4 perspective showing a narrow left box side panel (inherited from `refs/001-05.jpg`). Per the one-generation-per-product rule, it was not regenerated; the full package silhouette (including the narrow left side) was cleanly hand-masked with antialiased edges.
