# Pack Study 08 — Maker Kits (`025-05`, `022-03`)

- **Base commit:** `ca6c46b` (`codex/design-guide`)
- **Tool:** Antigravity built-in `generate_image` (native image generation; exact backend model ID/version, resolution selector, and alpha channel controls are not exposed by the tool).
- **Outputs:** Native unscaled `1024x1024` RGB JPEG (opaque, flat neutral mid-gray `#838383` surround, no fake upscaling). 2K (`2048x2048`) was requested in the prompt, but the built-in tool returned `1024x1024` opaque JPEG.

## `025-05` — SOFT STUDIO · Mini Fashion Studio
- **Reference input:** `art-source/shelf-atlas/pack-study/refs/025-05.jpg` (159x216)
- **Prompt summary:** Native 2K (2048x2048) flat orthographic frontal elevation of an upright rose-pink matte cardstock carton on uniform flat mid-gray (`#808080`, zero drop shadow). Two-line dark plum title `SOFT STUDIO` / `Mini Fashion Studio`, stitched border, top-right rose badge, left rounded inset window + three right stitched inset panels. Animal replaced with a tactile plush living stack of three velvet pleats wearing a brass-clasped spiral mantle, visual snap-on cuff demonstration, mini wooden wardrobe, and pinked fabric swatches. Zero animals, humans, or filler text.
- **Verified:** `1024x1024` RGB JPEG, 498,378 bytes, no alpha.

## `022-03` — INK PARADE · Screen Print Studio
- **Reference input:** `art-source/shelf-atlas/pack-study/refs/022-03.jpg` (191x178)
- **Prompt summary:** Native 2K (2048x2048) flat orthographic frontal elevation of a landscape white matte cardstock carton on uniform flat mid-gray (`#808080`, zero drop shadow) with saturated multicolor ink splats at all four corners. Two-line title: chunky multicolor `INK PARADE` / bold charcoal `Screen Print Studio`, no filler text. Left recessed window with blue screen frame and squeegee; center-right blue toy press on cream base with yellow squeegee printing a vivid geometric festival pennant, clean white negative space around the press hinge, compact ink-pot tray at lower right.
- **Verified:** `1024x1024` RGB JPEG, 630,106 bytes, no alpha.
