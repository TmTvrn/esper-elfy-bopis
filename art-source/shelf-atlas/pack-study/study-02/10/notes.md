# Study 02 · Lane 10 (Playroom favorites) — Notes

- **Base commit**: `bab5b7f` (`codex/design-guide`)
- **Generator**: Antigravity built-in `generate_image` tool (1 generation per product; no second generation for transparency; no upscaling).
- **Masking & Optimization**: Gray `#808080` exterior hand-masked locally using 8× supersampled antialiased corner/slot vector paths, preserving original RGB pixels and native dimensions; verified visually on light (`#F8F8F8`) and dark (`#141414`) backgrounds; gently losslessly optimized with `optipng -o2` (byte-for-byte RGBA verified).

## New outputs (`study-02/10/`)

- **`006-01.png`** — **SKYPOST / GLIDERS**
  - Ref: `refs/006-01.jpg` (`AspectRatio: 2:3`)
  - Size: `832×1248`, RGBA PNG, `1,123,954` bytes
  - Notes: Isolated single red-and-white glider on sky-blue hang card with clear blister, original winged-envelope circular postmark, upturned folded-envelope wingtip creases, and transparent die-cut euro peg slot.
- **`035-03.png`** — **BUBBLEFORM / BUBBLE BOAT**
  - Ref: `refs/035-03.jpg` (`AspectRatio: 3:4`)
  - Size: `864×1152`, RGBA PNG, `969,035` bytes
  - Notes: Pearly lilac box with circular window, teal boat, bubble-loop wheel, and coral thumb levers. *Caveat*: the single generation rendered a 5–6 loop bubble wheel rather than strictly three oversized loops (retained as-is per the one-generation-per-product rule).
- **`040-04.png`** — **COZY CONSTRUCT / Castle Fort**
  - Ref: `refs/040-04.jpg` (`AspectRatio: 1:1`)
  - Size: `1024×1024`, RGBA PNG, `998,925` bytes
  - Notes: Neutral kraft carton with padded arches, slate-blue caps, soft stepped battlements, and two contrasting stitched terracotta seam tabs at panel joints; folded kraft flap corner notches masked cleanly.

## Limitations

- Antigravity's `generate_image` tool does not expose a resolution selector or backend model ID; even with 2K requested in-prompt, native outputs are ~1K (`832×1248`, `864×1152`, `1024×1024`). No upscaling was performed.
- Existing `cutouts/067-01.png` (`898,851 -> 896,453` bytes) and `cutouts/070-05.png` (`1,211,296 -> 1,209,532` bytes) were gently losslessly optimized in place with `optipng -o2` (decoded RGBA bytes, dimensions, and `dpi` metadata verified identical).
