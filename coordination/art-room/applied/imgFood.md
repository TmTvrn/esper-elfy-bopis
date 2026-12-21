# imgFood seat: Image pass #45, food (A2 Quantum Cookies, A4/C4 Sugar Comets)

Owned files: `art-products.mjs`, `art-candy.mjs`, `logos/quantum-carton.png`, `logos/sugar-comets-face.png`, this note and `imgFood/`.
Nothing in `coordination/art-room/` outside `applied/` was touched. Source masters are untouched and not committed; only two downscaled runtime copies are.

Payload added: `quantum-carton.png` 36,650 B + `sugar-comets-face.png` 51,063 B = **87,713 B (about 86 KB)**, well under the 400 KB batch limit.
`node build.mjs` passes; one load of Sixth-Berth.html shows 0 page errors.

The brief changed several times while I worked; the final state follows the latest direction from Steven (relayed by the coordinator).

## A4 Twirl & Tide: ON HOLD, nothing applied
- Detergent-pod resemblance: no packaging, name, colours or candy shape from the proof remain. "Twirl & Tide" is gone from `art-candy.mjs` (including comments).
- The translucent rounded-square tiles, cobalt/amber swirls, the carton plate and the old lollipop/jar sweets are all removed.

## C4 Sugar Comets (#403): KEEP, applied to the candy endcap (`art-candy.mjs`)
Endcap footprint unchanged: x -26.45..-25.45, z 15.95..16.55, level 1, faces north. Food court only.
- Face art: Local Astra's native 4K N3 face (`products-403-sugar-comets-face-nb3-4k-r1.jpg`, branch `codex/art-room-45-nb3` at d25d4f0f), cropped to the box face (the dark left edge is gone), 512 x 334 px (natural 1.533 aspect, 256-colour PNG). The comet-shaped window is cut out of the alpha so the printed sweets are not double-printed.
- Top: the face is the backing panel (0.84 m wide, 0.548 m high) with a warm lit well behind the window and four wrapped, lit comets modelled in the window; in front, a snapped comet on gold parchment (faceted head, snapped faces, pulled-sugar threads, splinters) from the C4 r2 master.
- Upper shelf: six loose comets on a cream stand. Middle shelf: four retail cartons with the same face and a lit amber window with two flat streaks. Bottom shelf: crimson-and-gold striped tray heaped with eleven clear-wrapped comets. Shelf signs: "Sugar Comets", "Wrapped comets". No "(name pending)" placeholder remains because the name is now Sugar Comets.
- Comet model: faceted raspberry head (icosahedron), tail cone with gold and cream streaks, clear twist flares at both ends. Flat colours, no translucent tiles.

## A2 / C2-r3 Quantum Cookies (#44-47): applied in the Pantry Row cookie bay (`art-products.mjs`, bay2 at (-23.6, 16.25), Quantum section x about -25.3..-24.3)
- **Retail carton (C2-r3, selected by Steven):** one rounded-triangular navy carton, flat base, three clear orbital windows (turquoise top, raspberry lower left, tangerine lower right), creature in the centre, gold "Quantum" and turquoise "COOKIES". It **replaces the old pouch**: hero carton at bay lz -0.80 (plan x -24.4), 0.44 m wide, on the top slab (y 7.53). The printed art (384 x 347 px) is squared up from the 3/4 view with the three windows cut out of the alpha; the cookies seen through them are modelled behind (teal spiral with sugar stars, raspberry with gold grain, tangerine with stars), so nothing is printed twice. Three small stock cartons stand on the lower shelf (lz -1.68, -1.51, -1.34).
- **Case from r1 kept:** violet two-well tray (teal star cookie, crimson cookie with gold grain) with the orange third cookie in the cutout attached to the same plinth, plus the translucent creature (chip pupils, startled mouth, coral fans, pearl antennae). Exactly three portions. I read the r3 note as replacing the pouch only, so this case stays as a display piece (flag below).
- **Cookies outside the case:** the old lower-shelf tray with dark chip dots is gone. A sampler plate holds the C2 teal spiral and star cookie design, three whole and one broken, with crumbs. No chocolate-chip look anywhere.
- **Retired:** the r1/r2 pouch art. I had built an r1 pouch label first (cropped above the "plant-based" copy); it was dropped when r3 replaced it and is not committed.

## "Plants only" and ethos copy
- Removed the "Plants only" plaque and its teal backing box from the "Grown right here" grow-tower wall (art-products.mjs). The towers and the "Grown right here" sign stay.
- Reworded the comments that mentioned "zero-suffering" and "Plant kitchen". Grep for `Plants only`, `PLANT`, `SUFFERING`, `Tide` over both files: no hits left.
- No "Plant-based / Zero animal suffering" print is used: the pouch art that carried it is not applied.

## Shots (cart eye day, grayscale and night, in `imgFood/`)
Before: `before-cook_lane.jpg`, `before-cand_lane.jpg`, `before-cand_close.jpg`, `before-wide.jpg`.
After, Quantum: `after-cook_lane.jpg` (cart eye, lane), `after-cook_hi.jpg`, `after-cook_hi_gray.jpg`, `after-cook_hi_night.jpg`.
After, Sugar Comets: `after-cand_lane.jpg`, `after-cand_lane_gray.jpg`, `after-cand_lane_night.jpg`, `after-cand_top.jpg`, `after-cand_top_night.jpg`, `after-cand_aisle*.jpg` (the aisle view from z 14 faces the endcap's back, mostly Chromabyte).

## Flags for Steven
1. Kept the r1 tray-and-cutout case beside the new r3 carton. If r3 should be the only Quantum packaging, delete the "plinth and tray" and "cutout card" blocks in bay2.
2. The cart eye (1.03 m) sits below the 1.1 m endcap top and the bay's 1.42 m top slab, so the heroes read from below at lane height. The cookie windows and wrapped comets are self-lit so they stay readable at night.
3. The C2-r3 carton is a 3/4 render squared up with an affine unwarp, so its outline and iridescent side edge are approximations.
