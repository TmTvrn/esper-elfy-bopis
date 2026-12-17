# Study 02 · Lane 06 — Construction (`021-02`, `024-03`, `028-06`)

- **Base commit:** `bab5b7f` (`codex/design-guide`)
- **Generator:** Antigravity built-in `generate_image` (native generation, no external API keys or paid add-ons; **1 generation per product**, no second generation for transparency, no upscaling).
- **Masking:** Exterior `#808080` gray background removed locally in the cloud VM using 8x supersampled antialiased rounded-rectangle corner paths; original RGB pixels, dimensions, printed art, and package edges kept intact and verified visually against light (`#F5F5F5`) and dark (`#14161C`) backdrops.
- **Optimization:** Losslessly compressed with `optipng -o2` (decoded RGBA verified byte-for-byte identical).

## Outputs

| Sighting ID | Product | Reference | Dimensions | Format | Size (bytes) |
| --- | --- | --- | --- | --- | --- |
| `021-02` | FOLD CITY / HARBOR CRANE | `../../refs/021-02.jpg` | `1024 × 1024` | RGBA PNG | `1,138,742` |
| `024-03` | BLOCK PARTY / Corner Café | `../../refs/024-03.jpg` | `1024 × 1024` | RGBA PNG | `1,443,443` |
| `028-06` | TICKTOCK KINGDOM / Clockwork Keep | `../../refs/028-06.jpg` | `1152 × 864` | RGBA PNG | `1,501,591` |

## Limitations & Notes
- `generate_image` does not expose explicit pixel-resolution (`2K`), model-ID, or alpha controls; requesting 2K in the prompt produces `1024 × 1024` at `1:1` and `1152 × 864` at `4:3` opaque RGB JPEG. Native dimensions were preserved without upscaling.
- Existing LFS masters `../../2k/014-01.png` (`2336 × 1752`, `10,122,704 → 6,354,373` bytes) and `../../2k/014-02.png` (`2336 × 1752`, `10,007,601 → 6,517,159` bytes) were losslessly recompressed with `optipng -o2 -nb -nc` with decoded RGBA and metadata verified byte-for-byte identical.
