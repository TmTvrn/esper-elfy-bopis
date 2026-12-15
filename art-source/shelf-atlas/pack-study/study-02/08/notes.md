# Study 02 / Lane 08 — Waterworks (`027-03`, `027-04`, `027-05`)

- **Base commit:** `bab5b7f` (`codex/design-guide`)
- **Generation:** One native Antigravity `generate_image` call per product (no second pass for transparency, no upscaling, no external APIs). A transient rate-limit error during the first attempt on `027-04` exposed backend model `gemini-nano-banana-3`; retrying produced the single `027-04` image.
- **Resolution limitation:** 2K (`2048×2048`) was requested in each prompt, but `generate_image` exposes no resolution selector and outputs `1024×1024` RGB JPEG. Exact native `1024×1024` pixels were preserved without upscaling.
- **Local hand-masking & optimization:** Each `#808080` gray exterior was hand-masked locally using 8× supersampled antialiased tuck-flap corner polygon paths (preserving 100% original RGB and dimensions), visually inspected against light (`#F8F9FB`) and dark (`#16181E`) backgrounds, and gently losslessly optimized with `optipng -o2` (verified byte-for-byte RGBA identical).

## New Outputs (`study-02/08/`)
- **`027-03.png`** (**SPLASHWORKS / Canal Lock Set**) — ref `refs/027-03.jpg` (`194×259`) -> `1024×1024` RGBA PNG, 1,059,498 bytes (content bbox `76,209–948,824`). Pair of bright hinged orange/amber fan gates opening around the blue boat.
- **`027-04.png`** (**SPLASHWORKS / Waterwheel Factory**) — ref `refs/027-04.jpg` (`149×195`) -> `1024×1024` RGBA PNG, 1,256,012 bytes (content bbox `50,156–974,876`). Oversized orange wheel with softly folded scoop lips and one sea-green geared axle at the hub.
- **`027-05.png`** (**SPLASHWORKS / Pipe Builder Set**) — ref `refs/027-05.jpg` (`113×178`) -> `1024×1024` RGBA PNG, 1,092,414 bytes (content bbox `85,166–938,862`). Upright pipes with chunky three-groove twist-lock elbows and one clear window showing a moving yellow bead.

## Prior Cutouts Lossless Optimization (`cutouts/`)
- **`cutouts/025-05.png`** (`1024×1024` RGBA): `715,612` -> `714,568` bytes (`-1,044` bytes; `optipng -o2`, decoded RGBA byte-for-byte identical, `pHYs` preserved).
- **`cutouts/022-03.png`** (`1024×1024` RGBA): `1,020,481` -> `1,018,993` bytes (`-1,488` bytes; `optipng -o2`, decoded RGBA byte-for-byte identical, `pHYs` preserved).
