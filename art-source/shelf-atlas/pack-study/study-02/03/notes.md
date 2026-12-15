# Study 02 · Assignment 03 — Moon Holiday

- **Base commit**: `bab5b7f` (`codex/design-guide`)
- **Generator**: Antigravity built-in `generate_image` tool — strictly **one** native generation per item (`AspectRatio: "4:3"`), each guided by its actual reference JPEG in `refs/`. No second generation pass for transparency, no upscaling.
- **Masking & Optimization**: Gray `#808080` exterior (and soft external shadows on `011-01`/`011-03`) hand-masked locally using 8× supersampled antialiased rounded-rectangle paths fitted to 4× zoomed corner inspections; original RGB inside the package and canvas dimensions kept intact, verified on light (`#F7F7F7`) and dark (`#141414`) backgrounds, then gently losslessly optimized with `optipng -o2 -nc -np`.

## Outputs

| ID | Product | Reference | Pixels | Format | Bytes |
| --- | --- | --- | --- | --- | --- |
| `011-01` | MOON HOLIDAY / Lunar Base | `refs/011-01.jpg` (`300×241`) | `1152×864` | 8-bit RGBA PNG | 1,023,913 |
| `011-02` | MOON HOLIDAY / Explorer Set | `refs/011-02.jpg` (`176×194`) | `1152×864` | 8-bit RGBA PNG | 860,143 |
| `011-03` | MOON HOLIDAY / Habitat Module | `refs/011-03.jpg` (`277×290`) | `1152×864` | 8-bit RGBA PNG | 933,824 |

## Limitations & Notes
- **Resolution & model metadata**: Built-in `generate_image` does not expose pixel-size (`2K`) or model-version controls; at `4:3` it returned native `1152×864` opaque JPEGs. No upscaling was performed.
- **Single-pass visual notes**:
  - `011-01`: Scalloped window accents and amber climbing ring around the observation dome are present; foreground figures remain close to the source layout.
  - `011-02`: Chunky bevel-notched rover wheels and front amber tow clasp are present; frame and lettering are clean.
  - `011-03`: Soft lozenge-shaped local with ribbed ceramic collar is present on the left; the main pod doorway remained closer to a rounded arch than a distinct sliding triangular door on a saffron track, and two small right-hand icon badges retain tiny stylized glyph lines. Left un-regenerated per the single-generation rule.
