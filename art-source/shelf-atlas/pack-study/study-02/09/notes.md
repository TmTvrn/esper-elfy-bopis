# Study 02 · Lane 09 (Mechanical play) — Notes

- **Base commit:** `bab5b7f80195ece8568337686ae1edff489b1a07` (`codex/design-guide`)
- **Generation:** One native Antigravity `generate_image` call per product (no external API keys/extras, no second pass for transparency, no upscaling).
- **Masking & optimization:** Gray `#808080` exterior hand-masked locally via 8× supersampled antialiased polygon paths tracing each carton's exact straight edges and folding-carton corner notches, preserving all original RGB pixels and dimensions intact. Inspected over both `#ffffff` and `#121216` backgrounds, then gently losslessly optimized with `optipng -o2` (decoded RGBA verified byte-for-byte identical).

## New Products
| ID | Product | Ref | Pixel Size | Output Size |
| --- | --- | --- | --- | --- |
| `032-04` | WINDWONDER / Walking Friends | `refs/032-04.jpg` (`154×135`) | `1152×864` (4:3, RGBA) | 1,311,081 B |
| `032-07` | WINDWONDER / Tea Cup Parade | `refs/032-07.jpg` (`119×209`) | `864×1152` (3:4, RGBA) | 1,258,702 B |
| `023-03` | BOLT CREW / WALKING ROBOT | `refs/023-03.jpg` (`146×131`) | `1248×832` (3:2, RGBA) | 1,390,108 B |

## Existing Cutouts (Lossless Optimization Only)
- `cutouts/088-02.png` (`1344×756` RGBA): `1,198,152 B` → `1,196,400 B` (−1,752 B; decoded RGBA and `dpi` metadata verified byte-for-byte identical).
- `cutouts/070-03.png` (`1344×756` RGBA): `899,500 B` → `898,192 B` (−1,308 B; decoded RGBA and `dpi` metadata verified byte-for-byte identical).

## Limitations & Exceptions
- **Resolution & model controls:** Antigravity's built-in `generate_image` tool exposes only `AspectRatio` (`4:3`, `3:4`, `3:2`) and does not expose a 2K resolution picker, alpha channel control, or underlying model ID string; native output dimensions are reported verbatim with no upscaling.
- **`023-03` single-pass visual notes:** Respecting the strict one-generation-per-product limit, `023-03` retained a small accent glyph above the `O` in `BOLT` (echoing the reference crop), a wheeled-foot hybrid lower base with chunky offset treaded pads, and a dual-lobed amber visor beneath the folded brow rather than a single continuous slit.
