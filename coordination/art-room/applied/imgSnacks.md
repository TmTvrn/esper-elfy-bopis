# Applied · imgSnacks seat (Art Room image pass #45)

Plan metres: x east, height above the floor, z north. Level 1 floor is y 6.08. Shots are small JPEGs in [`imgSnacks/`](imgSnacks/) (`before-*` is main at `f89813ef`, `after-*` is this branch).

## Part 1 · Curlcrop #107 + N6 (for main)

| | |
|---|---|
| Master | `art-source/shelf-atlas/display-lab/studies/art-room-45/local/products-107-curlcrop-panel-nb3-4k-r1.jpg` on `codex/art-room-45-nb3` at `9689f3fb`, 4672 x 3504. Not committed and the branch is not merged |
| Runtime copy | `docs/plans/park/spring-arcade/logos/curlcrop-label.png`, 256 x 226 px RGB, 73 KB. Centre crop x 350..4321 of the full height (3971 x 3504, exactly 17:15) so nothing is stretched |
| Applied in | `art-snacks.mjs`: the old canvas-drawn label plate on the Curlcrop jar is replaced by a textured plane (`MeshBasicMaterial`, sRGB, `?inline` data URI) at the same place and size (0.17 x 0.15 m at (-19.75, y0+0.19, 18.7), jar y0 = 6.85, over the wrap strip below the U cutout) |
| Kept as separate geometry | the clear jar and its large U cutout, the green foil seal down the glass, the gold lid and the spiral plates on the lid and seal, and the 150 low-poly crisps in coral, magenta, amber, cream and teal |
| Not done | no bottom slogan (the "Plant-grown" line is gone with the old canvas label); the crisps are not printed on the label; the window is the existing cutout geometry, so nothing needed masking |
| Payload | 73 KB (png, inlined into Sixth-Berth.html) |

Shots: [cart before](imgSnacks/before-curl_cart.jpg) / [cart after](imgSnacks/after-curl_cart.jpg); [night before](imgSnacks/before-curl_cart_night.jpg) / [night after](imgSnacks/after-curl_cart_night.jpg); close [day before](imgSnacks/before-curl_close.jpg) / [after](imgSnacks/after-curl_close.jpg), [night before](imgSnacks/before-curl_close_night.jpg) / [after](imgSnacks/after-curl_close_night.jpg).

Notes for review: the O reads as concentric rings rather than a curl (Astra's own note on N6). The label plane is an unlit material, as the old plate was, so it stays bright at night.

Checks: `node build.mjs` passes and `Sixth-Berth.html` loaded in headless Chromium with no page errors (`errors 0 []`) for all shots. `Sixth-Berth.html` is not committed.
