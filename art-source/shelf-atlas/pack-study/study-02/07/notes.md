# Study 02 · Lane 07 (Pocket creatures) — Notes

- **Base commit**: `bab5b7f` (`codex/design-guide`)
- **Generator**: Antigravity built-in `generate_image` tool, one single generation per item (no extra variants, no second pass for transparency, no upscaling).
- **Alpha masking & optimization**: Exterior mid-gray background was hand-masked locally using 8× supersampled rounded-corner polygon paths (`BOX` area downsampling for clean antialiasing), keeping original RGB pixels inside the package (`alpha > 0`) untouched, zeroing RGB only where `alpha == 0`, verified against `#ffffff` light and `#141414` dark backdrops, and gently losslessly optimized with `optipng -o2` (verified byte-for-byte RGBA identical).

## Outputs

| ID | Reference | Native Size | Mode | Final Size | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `014-03.png` | `../../refs/014-03.jpg` (`216×244`) | `864 × 1152` | RGBA | 1,027,034 B | HATCHWOOD / Enchanted Egg. Petal-motif opening seam with subtle opal notch glow. |
| `026-03.png` | `../../refs/026-03.jpg` (`200×233`) | `864 × 1152` | RGBA | 1,078,402 B | MOSS & MOON / Woodland Friends. Two flocked seed-case figures; left crest retains a slight rabbit-ear silhouette echo from the ref. |
| `020-03.png` | `../../refs/020-03.jpg` (`121×196`) | `832 × 1248` | RGBA | 993,423 B | GLOOP LAB / SQUISH CREATURES. Apricot squish toy popping out of lime mixing cup (rendered with 4 suction-pad stalks rather than strictly 3). |

## Limitations & Exceptions

- **Resolution control**: `generate_image` does not expose a model selector or 2K pixel-size control; outputs are native ~1MP (`864×1152` at 3:4 and `832×1248` at 2:3) and preserved without fake upscaling.
- **Top flap perspective**: `014-03` and `026-03` (and a thin bevel on `020-03`) include a narrow foreshortened top lid strip; the hand-mask traces the full outer box silhouette cleanly to avoid clipping printed art.
- **Prior cutouts (`../../cutouts/121-01.png`, `../../cutouts/133-01.png`)**: Pulled via Git LFS, losslessly optimized with `optipng -o2` preserving all PNG metadata/profiles, verified decoded RGBA byte-for-byte identical (`121-01`: 674,226 B → 673,242 B; `133-01`: 1,143,148 B → 1,122,183 B).
