# Batch 02 · show the working parts

[Production task](https://github.com/TmTvrn/esper-elfy-bopis/issues/21) · [Briefs and intended use](https://github.com/TmTvrn/esper-elfy-bopis/blob/aa702f77/coordination/review14/briefs.md)

Two unboxed views from Cloud Astra Light using ChatGPT Images. One text-only generation each. No crop, matte, scaling or cleanup. Original packaging and shelf placements stay intact.

| Action Lab 02 · Drop Wall | Expedition 11 · Kiln & Line |
|---|---|
| [![Released orange latch, open ivory B and tipping graphite F](action-lab-02-drop-wall-v1.0.png)](action-lab-02-drop-wall-v1.0.png) | [![Two rotating resin tiles and paired thumbwheels on a crescent base](expedition-11-kiln-line-v1.1.png)](expedition-11-kiln-line-v1.1.png) |
| [v1.0 · 1536 × 1024](action-lab-02-drop-wall-v1.0.json) | [v1.1 · 1448 × 1086](expedition-11-kiln-line-v1.1.json) |

**Drop Wall** shows the detached lightning key beside its recess, open counters, the tilting top course and two fallen blocks. The lip lettering looks applied or raised. Do not use it to specify engraving depth. The narrowest side margin is 7 px at half opacity.

**Kiln & Line** shows the crossing beams, separate tile edges, arch and two wheels. Each control aligns with its own rotor. The drive is concealed inside the pedestal. Use as a product illustration only. If the mechanism itself needs explaining, a separate section drawing should expose how each wheel transfers rotation. The returned 4:3 image is smaller than the requested 1536 × 1152 box.

### Transparency checks

With native 8-bit RGBA, count pixels at alpha zero, sample the maximum on the outermost ring, and measure the bounds at alpha ≥ 128. Bounds are left and top inclusive, right and bottom exclusive.

| Image | Clear pixels | Outer maximum | Half-opacity bounds |
|---|---:|---:|---|
| Drop Wall | 461,812 | 5/255 | 8, 9 – 1529, 1007 |
| Kiln & Line | 691,253 | 3/255 | 109, 11 – 1341, 1074 |

Both silhouettes read over light and dark backgrounds. The faint peripheral opacity means a simple nonzero-alpha trim will give misleading bounds. Check halos and atlas gutters when preparing a derivative. Keep these native references untouched. Verify with `sha256sum -c SHA256SUMS` after LFS hydration.
