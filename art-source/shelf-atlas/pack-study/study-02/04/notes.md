# Study 02 · Lane 04 · Science and optics (`013-01`, `013-02`, `038-02`)

- **Base commit:** `bab5b7f` (`codex/design-guide`)
- **Generator:** Antigravity built-in `generate_image` tool (`gemini-nano-banana-3`; one generation per product, no second generation for transparency, no API keys or paid extras, no upscaling).
- **Masking & verification:** Gray `#808080` exterior was hand-masked locally in the VM using an 8x-supersampled rounded-quadrilateral vector path fitted to each package's exact subpixel corners and radii, preserving original RGB pixels and native dimensions intact. All three RGBA PNGs were visually inspected composited on both white (`#ffffff`) and dark (`#18181c`) backgrounds (including zoomed corner checks) and saved with lossless PNG optimization (`compress_level=9`, `optimize=True`).

## Outputs

| Sighting ID | Product | Reference | Dimensions | Mode | File Size |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `013-01` | **SKY SCIENCE / TORNADO KIT** | `refs/013-01.jpg` (`215x278`) | `864x1152` (`3:4`) | RGBA | `1,267,060` B |
| `013-02` | **SKY SCIENCE / WEATHER STATION** | `refs/013-02.jpg` (`199x168`) | `1152x864` (`4:3`) | RGBA | `1,350,389` B |
| `038-02` | **PRISM PLAY / KALEIDOSCOPE** | `refs/038-02.jpg` (`160x181`) | `1024x1024` (`1:1`) | RGBA | `1,147,792` B |

## Limitations & exceptions

1. **Resolution selector not exposed:** `generate_image` exposes `Prompt`, `ImageName`, `ImagePaths`, and `AspectRatio` only (no 2K/resolution toggle). Native outputs were `864x1152`, `1152x864`, and `1024x1024`; no upscaling was applied.
2. **Git LFS unavailable in VM:** `git-lfs` is not installed in this cloud VM. Per instructions, prior `2k/003-01.png` and `2k/003-06.png` LFS pointers were left completely unchanged, and the three new RGBA PNGs are committed natively in this subdirectory via a scoped `.gitattributes`.
3. **Standalone PNG optimizers (`optipng`/`oxipng`/`zopflipng`) not installed:** Lossless optimization used Pillow's built-in `optimize=True, compress_level=9`.
