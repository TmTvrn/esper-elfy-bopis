# Product thumbnail check · #31

View [the 1088 × 933 proof](proof.png) at 100%. Chromium 156.0.8078.79 rendered the unchanged [Batch 01](../batch-01/) and [Batch 02](../batch-02/) PNGs from [556fe5ab](https://github.com/TmTvrn/esper-elfy-bopis/commit/556fe5ab) as inline image data at DPR 1, default zoom, CSS widths 96 and 192 px and height auto. Backgrounds were #fafafa and #171b22. Dimensions below come from getBoundingClientRect() in CSS pixels. These are the two tested widths, with no simulated store lighting or perspective. Inspect the proof at actual size.

![Four toys at equal shelf widths on pale and dark cards](proof.png)

| Product · native pixels | Rendered sizes | Decision and first readable width |
|---|---|---|
| Storm Shoal · 1254 × 1254 | 96 × 96 and 192 × 192 | **Pad** the square externally in a dark surround. At 96 the eight bodies and yellow contact path read, but the two horizontal tips nearly touch the sides. At 192 both tips have visible clearance. Avoid cover crops. |
| Upside-down Rain · 1122 × 1402 | 96 × 119.953125 and 192 × 239.90625 | **Keep**. The curved bead stream reads at 96. Use 192 to distinguish the individual beads along the spiral. |
| Drop Wall · 1536 × 1024 | 96 × 64 and 192 × 128 | **Keep**. Orange key and both B openings read at 96. The lightning recess and free handle become clear at 192. The charcoal F has low contrast on dark at 96. |
| Kiln & Line · 1448 × 1086 | 96 × 72 and 192 × 144 | **Keep**. Two separate colored tiles read at 96. Both brass mounts and wheel positions are clear at 192. Neither width shows the internal drive linkage. |

No visible clipping or edge halos at either size. The first two have opaque rectangular backgrounds. The transparent tray corners, B openings and crescent remain clean on light and dark. No artwork revisions recommended.

For the next shelf test, place the whole 96 px Storm Shoal square in a 104 px dark field. This leaves four pixels on every side. Preserve the full native frame and use contain fitting. Check a light backing for the Drop Wall card. Use the 3D model to evaluate the Kiln & Line drive.
