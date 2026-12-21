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

## Part 2 · F1 + F2 (PREVIEW branch `claude/art-prevSnacks`, proposals only)

Built on top of Part 1 (`claude/art-imgCurl`), so it contains the Curlcrop label. Reversible visual test: nothing here is for main or `claude/art-preview` until the director promotes it. Masters on `astra/art-room-45-proofs` (`dc12f13d` or later, fetched by `git show | git lfs smudge`, not committed). Coordinates are plan metres on level 1 (floor y 6.08, B = 6.08).

### F1 · `f1-products-83-84-void-snacks-r1.png` (1672 x 941) onto the three Void Snacks hero pouches

| | |
|---|---|
| Split | the master is cut at x 560 and 1106 so each pouch is its own image, then tight-cropped to the pouch outline (523 x 843 px, aspect 0.62) with a smoothed per-row alpha so the dark background drops out |
| Runtime copies | `logos/voidsnacks-onion.png`, `voidsnacks-beet.png`, `voidsnacks-cheeze.png`, 159 x 256 px each, 256-colour PNG with alpha, 26-27 KB each |
| Where | the three top-shelf pouches (box .34 x .50 m, front face x -0.07 from the gondola origin) at z centre -22.4 +/- 0.5, y 7.28..7.78. Left to right from the lane: Cosmic Onion (west), Nebula Beet (middle), Solar Cheeze (east) |
| Fit | plane .31 x .50 m, the pouch width minus 15 mm of the existing foil box on each side, natural aspect, `MeshBasicMaterial` with alpha |
| Replaced | on those three pouches only: the canvas logo plate, the flavour-name sign and the 3D snack shape (the cut-out carries logo, snack and name). Pouch boxes, zip seal, gusset edges, shelves, header logo and the six small pouches are unchanged |

### F2 · `f2-products-85-87-zoomchews-r1.png` (1536 x 1024) onto the ten hanging candies on the Zoomchews jaw rail

| | |
|---|---|
| Cut | ten wrappers cut out of the master along the ten hooks (background removed against the per-row backdrop colour, stand leakage on the two end candies masked off), string and ring trimmed, scaled 0.7 |
| Runtime copy | `logos/zoomchews-wrappers.png`: one 780 x 148 atlas of the ten cut-outs, 256-colour PNG with alpha, 67 KB |
| Where | each existing `foilCandy` (hook at the jaw rail, body .072 x .2 m) gets a cut-out plane .2 m tall in front of its body, centred 0.15 m below the hook; master order blue, pink, green, purple, blue, pink, green, purple, blue, pink reads left to right from the lane |
| Replaced | the small crinkle highlight, the four foil rivets and the two label discs (the cut-out carries the swirl label). The hooks, hanger loops, wrapper bodies and twisted ends are unchanged and change only decoration |
| Known roughness | the old square wrapper body and spiral ends peek out beside the cut-out on the outer candies. One grey bar at the end of two candies is the old body |

Payload added by Part 2: 146,574 bytes (143 KB). Part 1 added 73 KB; total 216 KB, under the 400 KB limit.

Shots (`before-` is the Part 1 build, `after-` is this branch; cart eye about 1.3 m from the lane): Void Snacks [day before](imgSnacks/before-void_cart.jpg) / [after](imgSnacks/after-void_cart.jpg), [night before](imgSnacks/before-void_cart_night.jpg) / [after](imgSnacks/after-void_cart_night.jpg), [close day](imgSnacks/before-void_close.jpg) / [after](imgSnacks/after-void_close.jpg), [close night](imgSnacks/before-void_close_night.jpg) / [after](imgSnacks/after-void_close_night.jpg), [grayscale](imgSnacks/after-void_gray.jpg). Zoomchews [day before](imgSnacks/before-zoom_cart.jpg) / [after](imgSnacks/after-zoom_cart.jpg), [night before](imgSnacks/before-zoom_cart_night.jpg) / [after](imgSnacks/after-zoom_cart_night.jpg), [grayscale](imgSnacks/after-zoom_gray.jpg).

Flags: the flavour is spelled Cheeze on the artwork and in the existing blockout, matching the master. The new faces are unlit (basic material) like the other logo plates, so they stay bright at night. The six small middle-shelf pouches keep the old canvas faces. `node build.mjs` passes, `errors 0 []` on every load.
