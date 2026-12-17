# Study 02 · Lane 05 (Working Vehicles)

- **Base commit:** `bab5b7f` (`codex/design-guide`)
- **Generator:** Antigravity built-in `generate_image` tool (`AspectRatio: 3:2`; one generation per product; no extra generation pass for transparency; no upscaling).
- **Hand-masking:** Exterior `#808080` gray and contact shadows were masked locally via 8x supersampled antialiased rounded-rectangle alpha paths traced from zoomed corner inspections, preserving original RGB pixels and native dimensions intact. All three cutouts were visually verified against both white (`#FFFFFF`) and dark (`#141418`) backgrounds.
- **Lossless optimization:** Gently optimized with `optipng -o2` (no metadata stripping, no pixel changes).

## New Products

| ID | Product | Reference | Dimensions | Final Size | Mask Box `(L, T, R, B, r)` |
| --- | --- | --- | --- | --- | --- |
| `017-01` | FROSTBOUND / TRACKED SNOW TRUCK | `refs/017-01.jpg` (`184×164`) | `1248×832` RGBA PNG | 1,315,370 B | `(117.5, 140.2, 1128.2, 747.5, r=5.5)` |
| `023-02` | BOLT CREW / CRANE TRUCK | `refs/023-02.jpg` (`160×152`) | `1248×832` RGBA PNG | 1,319,305 B | `(120.2, 127.0, 1127.0, 703.0, r=3.5)` |
| `034-01` | READY CREW / RESCUE CITY | `refs/034-01.jpg` (`299×283`) | `1248×832` RGBA PNG | 1,213,151 B | `(116.5, 148.5, 1130.0, 684.2, r=4.5)` |

## Existing 2k/ Lossless Optimization

- `2k/039-01.png` (`2336×1752` RGBA): `6,978,052 B` → `5,773,236 B` (−1,204,816 B / −17.3%). Verified identical dimensions, byte-for-byte identical decoded RGBA, and bit-for-bit identical `caBX` metadata chunk.
- `2k/039-02.png` (`2336×1752` RGBA): `9,521,195 B` → `6,030,589 B` (−3,490,606 B / −36.7%). Verified identical dimensions, byte-for-byte identical decoded RGBA, and bit-for-bit identical `caBX` metadata chunk.

## Limitations & Notes

- Antigravity's built-in `generate_image` tool does not expose a 2K resolution control or model selector; native `3:2` output is `1248×832` opaque JPEG, kept unscaled.
- On `017-01`, the small figure on the left remains slightly closer to a stylized arctic explorer silhouette than a purely abstract pleated local, kept per the single-generation rule.
