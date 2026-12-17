# Assignment 03 · Tiny Batch — Provenance

- **Base commit**: `ca6c46b` (`codex/design-guide`)
- **Generator**: Antigravity built-in `generate_image` tool (native image generation; specific model name/version, explicit 2K resolution control, and alpha-channel output are not exposed by the tool interface).
- **Inputs**: Each pack was generated separately with `AspectRatio: "1:1"`, requesting native 2K (`2048x2048`), orthographic frontal retail packaging on flat neutral mid-gray (`#808080`), using the corresponding reference crop as `ImagePaths`:
  - `010-01.jpg` ← `refs/010-01.jpg` (**TINY BATCH · Noodle Shop**): nearly square sage/cream box, mint crank press with chunky handle extruding ridged yellow noodles into tiny cups, `ROLL · PRESS · EXTRUDE · CREATE`, `Make Fresh / Play Forever`.
  - `010-04.jpg` ← `refs/010-04.jpg` (**TINY BATCH · Ice Pop Studio**): slightly upright butter-yellow box, corrected multicolor `Ice Pop` / plum `Studio` title, `MOLD / MIX / FREEZE / PLAY`, diagonal pastel ridged pops, lower-left fruit charms, `SWEET IDEAS ALWAYS IN SEASON`.
- **Verified output properties** (no upscaling or post-editing applied):
  - `010-01.jpg`: `1024x1024`, RGB JPEG (opaque, flat `#808080`–`#828282` margin, 548,392 bytes).
  - `010-04.jpg`: `1024x1024`, RGB JPEG (opaque, flat `#818181`–`#828282` margin, 532,839 bytes).
- **Caveats**: Built-in `generate_image` returned `1024x1024` opaque JPEGs despite the 2K prompt request; no fake upscaling was performed.
