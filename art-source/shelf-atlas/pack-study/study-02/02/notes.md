# Study 02 / Lane 02 — Parlor Magic (`004-01`, `004-02`, `004-03`)

- **Base commit:** `bab5b7f` (`codex/design-guide`)
- **Generator:** Antigravity built-in `generate_image` tool (native cloud session generation; no API keys, paid add-ons, or third-party providers). Exactly **1 generation per product**, no second generation for transparency, no upscaling.
- **Masking:** Exterior mid-gray backdrop hand-masked locally in the VM using 8× supersampled antialiased rounded-rectangle corner paths fitted to each box's outer claret edge, leaving all interior RGB pixels, dimensions, printed art, and box geometry untouched. Inspected against light (`#FFFFFF`) and dark (`#121212`) backgrounds at 1× and 8× corner zoom.
- **Optimization:** Losslessly optimized with `optipng -o2` (verified byte-for-byte identical decoded RGBA and preserved metadata chunks).

## New Outputs (`study-02/02/`)

| ID | Product | Reference | Dimensions | Format | Size (bytes) |
| --- | --- | --- | --- | --- | --- |
| `004-01` | PRESTO PARLOR / MAGIC KIT | `../../refs/004-01.jpg` (`177×313`) | `832×1248` | RGBA PNG | `1,670,000` |
| `004-02` | PRESTO PARLOR / ILLUSIONS | `../../refs/004-02.jpg` (`109×259`) | `832×1248` | RGBA PNG | `1,654,391` |
| `004-03` | PRESTO PARLOR / VANISHING BOX | `../../refs/004-03.jpg` (`89×237`) | `832×1248` | RGBA PNG | `1,668,056` |

## Existing `2k/` PNGs (Lossless LFS Optimization Only)

- `../../2k/002-02.png` (`2336×1752` RGBA): `9,671,781` → `6,160,721` bytes (−36.3%); decoded RGBA byte-for-byte identical, `caBX` chunk (`41,961` bytes) preserved intact.
- `../../2k/002-03.png` (`2336×1752` RGBA): `7,221,178` → `6,010,804` bytes (−16.8%); decoded RGBA byte-for-byte identical, `caBX` chunk (`41,961` bytes) preserved intact.

## Limitations

- Antigravity's built-in `generate_image` tool does not expose a model selector, resolution selector (`2K`), or native alpha toggle (only `AspectRatio`, `ImagePaths`, `ImageName`, and `Prompt`). At `AspectRatio: "2:3"` it emitted native `832×1248` RGB JPEG (~1 MP); outputs were kept at exact native pixel dimensions with no synthetic upscaling.
