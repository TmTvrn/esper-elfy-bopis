# Game derivatives of extracted pack faces

Runtime textures made with `tools/game_derivative.py` from the approved-master faces in `derivatives/faces/`. They follow `derivatives/game/CONVENTIONS.md`: lossy WebP q92, sRGB, straight alpha with 16 px colour bleed for logos, power-of-two canvases, 1024 px drop-in plus `-512`, PNG fallback. **Not wired in** (`"wired": false`); Astra decides placement.

- `<job>/face*.webp`: `--kind face`, opaque, aspect kept, edge-extended to a power-of-two canvas. `content_px` in the JSON is the crop for `api.pack` / `api.art`.
- `<job>/mark.webp` + `mark.txt`: `--kind logo`, in the `prints/logos` format. The `.txt` carries the master's generation prompt.
- Every JSON points at our face file (`source`) and, through `upstream`, at the master path, commit and sha256. Status is `ready` because the sources are approved masters.
- `_sheets/<family>.webp`: 1536 px, 8 × 8 cells of 192 px on the sheet cream, row-major; `<family>.json` maps each cell to its job, face and master. The crop is `[192*(i%8)+4, 192*floor(i/8)+4, 184, 184]`; restore the aspect from `source_aspect_w_over_h`.
- GPU MB = RGBA8 with the full mip chain for the 1024 px drop-ins (the loader shrinks individual images to 512 px by default, about a quarter of that). Bytes = all files on disk for the job.
- Only jobs whose `face.json` says `ready` are included, so partial jobs (for example the unboxed Veyr Scout) are left out. `_state.json` records source hashes, so re-runs only redo jobs whose faces changed.

## Sheets

| Family | Cells | WebP bytes | GPU MB (1536²) |
|---|---|---|---|
| [botany](_sheets/botany.webp) | 21 | 275,728 | 12.0 |
| [cabinet-portal](_sheets/cabinet-portal.webp) | 21 | 278,276 | 12.0 |
| [gifts](_sheets/gifts.webp) | 34 | 353,744 | 12.0 |
| [kiosk](_sheets/kiosk.webp) | 5 | 96,626 | 12.0 |
| [music](_sheets/music.webp) | 31 | 382,038 | 12.0 |
| [ooze](_sheets/ooze.webp) | 11 | 129,052 | 12.0 |
| [plush](_sheets/plush.webp) | 36 | 428,012 | 12.0 |
| [ride](_sheets/ride.webp) | 12 | 167,604 | 12.0 |
| [salvage-construction](_sheets/salvage-construction.webp) | 14 | 199,936 | 12.0 |
| [signs](_sheets/signs.webp) | 28 | 268,162 | 12.0 |
| [water](_sheets/water.webp) | 8 | 115,604 | 12.0 |

## Jobs

| Job | Family | Outputs | Bytes | GPU MB |
|---|---|---|---|---|
| [gear/abes-habitat-tiles](gear__abes-habitat-tiles/) | botany | face, mark (webp, -512, png, txt) | 2,792,637 | 10.7 |
| [gear/elk-and-bear-garden-kit](gear__elk-and-bear-garden-kit/) | botany | face, mark (webp, -512, png, txt) | 2,713,948 | 6.7 |
| [gear/garden-eden](gear__garden-eden/) | botany | face, face-2, mark (webp, -512, png, txt) | 2,777,174 | 12.0 |
| [gear/hanson-field-cart](gear__hanson-field-cart/) | botany | face, mark (webp, -512, png, txt) | 2,271,167 | 6.7 |
| [gear/mudberry-garden-club-clay-letters](gear__mudberry-garden-club-clay-letters/) | botany | face, mark (webp, -512, png, txt) | 2,933,447 | 6.7 |
| [gear/neat-and-green-flock-roller](gear__neat-and-green-flock-roller/) | botany | face, mark (webp, -512, png, txt) | 3,366,006 | 8.0 |
| [gear/plant-room-trail-display](gear__plant-room-trail-display/) | botany | face, face-2, mark (webp, -512, png, txt) | 3,028,788 | 16.0 |
| [gear/tom-neff-tile-mist-alcove](gear__tom-neff-tile-mist-alcove/) | botany | face, face-2, mark (webp, -512, png, txt) | 2,652,366 | 12.0 |
| [gear/vibrance-balance-tree](gear__vibrance-balance-tree/) | botany | face, mark (webp, -512, png, txt) | 3,242,579 | 10.7 |
| [gear/yard-solutions-turning-tree](gear__yard-solutions-turning-tree/) | botany | face, mark (webp, -512, png, txt) | 3,208,972 | 10.7 |
| [retail/stem-soil-canopy](retail__stem-soil-canopy/) | botany | face, face-2, mark (webp, -512, png, txt) | 2,354,070 | 16.0 |
| [retail/tulip-turbo-seed-race](retail__tulip-turbo-seed-race/) | botany | face, mark (webp, -512, png, txt) | 3,347,191 | 10.7 |
| [toys/earth-love-rootlight](toys__earth-love-rootlight/) | botany | face, mark (webp, -512, png, txt) | 2,235,747 | 10.7 |
| [toys/juanitos-furrow](toys__juanitos-furrow/) | botany | face, mark (webp, -512, png, txt) | 1,721,943 | 8.0 |
| [toys/noahs-ark-terrace](toys__noahs-ark-terrace/) | botany | face, mark (webp, -512, png, txt) | 1,864,446 | 10.7 |
| [toys/relax-ripple](toys__relax-ripple/) | botany | face, mark (webp, -512, png, txt) | 1,449,186 | 10.7 |
| [toys/spartan-pod-guard](toys__spartan-pod-guard/) | botany | face, mark (webp, -512, png, txt) | 2,599,747 | 10.7 |
| [retail/sector-13-puzzle-vault](retail__sector-13-puzzle-vault/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,054,002 | 8.0 |
| [studies/fort-collins-turn-gate](studies__fort-collins-turn-gate/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,157,362 | 8.0 |
| [studies/jireh-updraft](studies__jireh-updraft/) | cabinet-portal | face, face-2, mark (webp, -512, png, txt) | 1,833,983 | 10.7 |
| [studies/junk-ops-cloud-stack](studies__junk-ops-cloud-stack/) | cabinet-portal | face, mark (webp, -512, png, txt) | 1,693,567 | 8.0 |
| [studies/junk-ops-rock-drop](studies__junk-ops-rock-drop/) | cabinet-portal | face, mark (webp, -512, png, txt) | 1,816,704 | 8.0 |
| [studies/matts-latch-hideout](studies__matts-latch-hideout/) | cabinet-portal | face, face-2, mark (webp, -512, png, txt) | 2,318,211 | 13.3 |
| [toys/crush-protocol-heart-lock](toys__crush-protocol-heart-lock/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,583,906 | 10.7 |
| [toys/cryptid-department-evidence](toys__cryptid-department-evidence/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,629,387 | 8.0 |
| [toys/ghoul-patrol-searchlight](toys__ghoul-patrol-searchlight/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,960,124 | 10.7 |
| [toys/hazard-berry-charm-set](toys__hazard-berry-charm-set/) | cabinet-portal | face, face-2, face-3, face-4, mark (webp, -512, png, txt) | 4,242,619 | 24.0 |
| [toys/parasite-picnic-pack-comparison](toys__parasite-picnic-pack-comparison/) | cabinet-portal | face, face-2, mark (webp, -512, png, txt) | 3,837,235 | 16.0 |
| [toys/renewal-portal](toys__renewal-portal/) | cabinet-portal | face, mark (webp, -512, png, txt) | 2,806,983 | 8.0 |
| [toys/rotten-cherry-arcade-mystery-pack](toys__rotten-cherry-arcade-mystery-pack/) | cabinet-portal | face, face-2, mark (webp, -512, png, txt) | 3,692,849 | 16.0 |
| [toys/wingman-pilot-duo](toys__wingman-pilot-duo/) | cabinet-portal | face, mark (webp, -512, png, txt) | 1,954,776 | 8.0 |
| [gear/chrome-fang-atomizer](gear__chrome-fang-atomizer/) | gifts | face, mark (webp, -512, png, txt) | 2,392,930 | 10.7 |
| [retail/bad-apple-fragrance](retail__bad-apple-fragrance/) | gifts | face, face-2, mark (webp, -512, png, txt) | 3,920,345 | 16.0 |
| [retail/ceremonia-orbit-loom](retail__ceremonia-orbit-loom/) | gifts | face, face-2, mark (webp, -512, png, txt) | 6,719,886 | 16.0 |
| [retail/clearspace-grove](retail__clearspace-grove/) | gifts | face, mark (webp, -512, png, txt) | 1,069,768 | 6.7 |
| [retail/common-scent-gift-set](retail__common-scent-gift-set/) | gifts | face, face-2, mark (webp, -512, png, txt) | 1,571,226 | 13.3 |
| [retail/daytide-scent-pair](retail__daytide-scent-pair/) | gifts | face, mark (webp, -512, png, txt) | 2,609,915 | 8.0 |
| [retail/dead-battery-society-fragrance](retail__dead-battery-society-fragrance/) | gifts | face, mark (webp, -512, png, txt) | 2,581,572 | 10.7 |
| [retail/eclipse-atelier-grove](retail__eclipse-atelier-grove/) | gifts | face, face-2, mark (webp, -512, png, txt) | 1,551,000 | 11.3 |
| [retail/ember-glass-grove](retail__ember-glass-grove/) | gifts | face, face-2, mark (webp, -512, png, txt) | 1,685,602 | 13.3 |
| [retail/fern-spiral-grove](retail__fern-spiral-grove/) | gifts | face, face-2, face-3, mark (webp, -512, png, txt) | 4,381,576 | 14.7 |
| [retail/glass-grove-grove](retail__glass-grove-grove/) | gifts | face, mark (webp, -512, png, txt) | 2,013,879 | 10.7 |
| [retail/lunar-vine-grove](retail__lunar-vine-grove/) | gifts | face, mark (webp, -512, png, txt) | 2,217,481 | 10.7 |
| [retail/plume-shard-kiosk](retail__plume-shard-kiosk/) | gifts | face, mark (webp, -512, png, txt) | 2,669,239 | 10.7 |
| [retail/plume-shard-makers](retail__plume-shard-makers/) | gifts | face, mark (webp, -512, png, txt) | 1,262,925 | 6.7 |
| [retail/prana-pulse-grove](retail__prana-pulse-grove/) | gifts | face, face-2, mark (webp, -512, png, txt) | 2,954,582 | 12.0 |
| [retail/root-rising-grove](retail__root-rising-grove/) | gifts | face, mark (webp, -512, png, txt) | 2,044,970 | 10.7 |
| [retail/sewer-mermaid-valve-mist](retail__sewer-mermaid-valve-mist/) | gifts | face, face-2, mark (webp, -512, png, txt) | 1,729,795 | 10.7 |
| [retail/sunpogo-portrait](retail__sunpogo-portrait/) | gifts | face, face-2, mark (webp, -512, png, txt) | 3,460,981 | 16.0 |
| [retail/velvet-chainsaw-scent-trio](retail__velvet-chainsaw-scent-trio/) | gifts | face, face-2, mark (webp, -512, png, txt) | 3,751,040 | 12.0 |
| [retail/virelight-grove](retail__virelight-grove/) | gifts | face, face-2, mark (webp, -512, png, txt) | 2,638,883 | 16.0 |
| [retail/windveil-makers](retail__windveil-makers/) | gifts | face, face-2, mark (webp, -512, png, txt) | 2,881,649 | 13.3 |
| [retail/chromabyte-kiosk](retail__chromabyte-kiosk/) | kiosk | face, face-2, mark (webp, -512, png, txt) | 4,319,164 | 12.0 |
| [retail/quantum-cookies-pack](retail__quantum-cookies-pack/) | kiosk | face, face-2 (webp, -512, png) | 4,793,972 | 10.7 |
| [retail/thrum-nectar](retail__thrum-nectar/) | kiosk | face (webp, -512, png) | 2,558,959 | 5.3 |
| [gear/arrowhead-ranch-trail-shelter](gear__arrowhead-ranch-trail-shelter/) | music | face, mark (webp, -512, png, txt) | 2,128,541 | 10.7 |
| [gear/bunker-boy-trail-beacon](gear__bunker-boy-trail-beacon/) | music | face, mark (webp, -512, png, txt) | 1,916,039 | 10.7 |
| [gear/campoodle-nesting-flask](gear__campoodle-nesting-flask/) | music | face, mark (webp, -512, png, txt) | 2,096,799 | 10.7 |
| [gear/coat-field-folding-room](gear__coat-field-folding-room/) | music | face, mark (webp, -512, png, txt) | 3,533,579 | 10.7 |
| [gear/fix-flow-effects-dial](gear__fix-flow-effects-dial/) | music | face, mark (webp, -512, png, txt) | 2,320,840 | 6.7 |
| [gear/lord-of-the-dings-chime-game](gear__lord-of-the-dings-chime-game/) | music | face, mark (webp, -512, png, txt) | 2,985,792 | 10.7 |
| [gear/patchbay-mini-synth](gear__patchbay-mini-synth/) | music | face, mark (webp, -512, png, txt) | 1,632,562 | 6.7 |
| [gear/precision-finish-craft-paints](gear__precision-finish-craft-paints/) | music | face, mark (webp, -512, png, txt) | 1,705,998 | 6.7 |
| [gear/ravine-club-trail-pack](gear__ravine-club-trail-pack/) | music | face, mark (webp, -512, png, txt) | 3,257,457 | 10.7 |
| [retail/buck-wild-camp-kitchen](retail__buck-wild-camp-kitchen/) | music | face, face-2, face-3, face-4, face-5, mark (webp, -512, png, txt) | 7,205,443 | 32.0 |
| [retail/echo-pulse-makers](retail__echo-pulse-makers/) | music | face, face-2, mark (webp, -512, png, txt) | 2,487,858 | 13.3 |
| [retail/taffy-circuit-pixel-pod](retail__taffy-circuit-pixel-pod/) | music | face, mark (webp, -512, png, txt) | 2,533,443 | 10.7 |
| [retail/think-drip-makers](retail__think-drip-makers/) | music | face, mark (webp, -512, png, txt) | 1,334,018 | 10.7 |
| [retail/tideform-makers](retail__tideform-makers/) | music | face, face-2, mark (webp, -512, png, txt) | 2,858,635 | 16.0 |
| [retail/wildflower-frequency-sound-vase](retail__wildflower-frequency-sound-vase/) | music | face, mark (webp, -512, png, txt) | 2,459,686 | 8.0 |
| [retail/zipzap-camp-goods-foldout](retail__zipzap-camp-goods-foldout/) | music | face, mark (webp, -512, png, txt) | 2,808,783 | 8.0 |
| [studies/field-office-press-pocket-guide](studies__field-office-press-pocket-guide/) | music | face, mark (webp, -512, png, txt) | 2,850,600 | 10.7 |
| [studies/jireh-rift-echo-drums](studies__jireh-rift-echo-drums/) | music | face, mark (webp, -512, png, txt) | 2,176,049 | 10.7 |
| [studies/nightcrawler-field-lamp](studies__nightcrawler-field-lamp/) | music | face, mark (webp, -512, png, txt) | 2,748,862 | 10.7 |
| [toys/doodlevolt-stroke-kit](toys__doodlevolt-stroke-kit/) | music | face, face-2, mark (webp, -512, png, txt) | 3,710,684 | 10.7 |
| [toys/kiln-and-line-light-tiles](toys__kiln-and-line-light-tiles/) | music | face, mark (webp, -512, png, txt) | 2,654,400 | 8.0 |
| [toys/paintpuddle-studio-roller-pods](toys__paintpuddle-studio-roller-pods/) | music | face, mark (webp, -512, png, txt) | 2,905,555 | 10.7 |
| [toys/scribblepop-star-stamps](toys__scribblepop-star-stamps/) | music | face, face-2, mark (webp, -512, png, txt) | 3,478,370 | 13.3 |
| [toys/black-lagoon-ooze-tin](toys__black-lagoon-ooze-tin/) | ooze | face, mark (webp, -512, png, txt) | 2,794,835 | 10.7 |
| [toys/gunkworks-mixing-kit](toys__gunkworks-mixing-kit/) | ooze | face, face-2, mark (webp, -512, png, txt) | 2,597,869 | 9.3 |
| [toys/mondomold-spiral-mold](toys__mondomold-spiral-mold/) | ooze | face, mark (webp, -512, png, txt) | 909,529 | 4.0 |
| [toys/mutation-station-letter-kit](toys__mutation-station-letter-kit/) | ooze | face, mark (webp, -512, png, txt) | 2,773,857 | 10.7 |
| [toys/slime-division-tubs](toys__slime-division-tubs/) | ooze | face, face-2, face-3, face-4, mark (webp, -512, png, txt) | 3,395,525 | 21.3 |
| [toys/sludge-bunny-local-creature](toys__sludge-bunny-local-creature/) | ooze | face, mark (webp, -512, png, txt) | 2,073,678 | 10.7 |
| [toys/swamp-club-local-life](toys__swamp-club-local-life/) | ooze | face, mark (webp, -512, png, txt) | 2,411,583 | 10.7 |
| [gear/basement-ufo-star-jacket](gear__basement-ufo-star-jacket/) | plush | face, face-2, mark (webp, -512, png, txt) | 3,642,928 | 13.3 |
| [gear/blinkcase-orbit-charm](gear__blinkcase-orbit-charm/) | plush | face, face-2, mark (webp, -512, png, txt) | 3,385,939 | 13.3 |
| [gear/bloblight-lamp-pair](gear__bloblight-lamp-pair/) | plush | face, face-2, mark (webp, -512, png, txt) | 1,910,283 | 13.3 |
| [gear/charmstorm-letter-studio](gear__charmstorm-letter-studio/) | plush | face, mark (webp, -512, png, txt) | 2,972,703 | 8.0 |
| [gear/clink-club-chime-bracelet](gear__clink-club-chime-bracelet/) | plush | face, mark (webp, -512, png, txt) | 2,846,072 | 8.0 |
| [gear/cloudberry-rain-loop-cape](gear__cloudberry-rain-loop-cape/) | plush | face, face-2, mark (webp, -512, png, txt) | 3,029,736 | 13.3 |
| [gear/pogoform-play-furniture](gear__pogoform-play-furniture/) | plush | face, mark (webp, -512, png, txt) | 1,762,774 | 8.0 |
| [retail/bohemian-blends-hangtag](retail__bohemian-blends-hangtag/) | plush | face, mark (webp, -512, png, txt) | 2,680,010 | 10.7 |
| [retail/odd-orchid-apparel](retail__odd-orchid-apparel/) | plush | face, face-2, mark (webp, -512, png, txt) | 3,555,061 | 16.0 |
| [retail/velvet-comet-orbit-pouch](retail__velvet-comet-orbit-pouch/) | plush | face, face-2, mark (webp, -512, png, txt) | 4,574,807 | 16.0 |
| [retail/velvet-zip-letter-pockets](retail__velvet-zip-letter-pockets/) | plush | face, face-2, mark (webp, -512, png, txt) | 4,573,082 | 16.0 |
| [studies/snugbug-nook](studies__snugbug-nook/) | plush | face, face-2, mark (webp, -512, png, txt) | 2,492,491 | 9.3 |
| [studies/static-bloom-ear-cuffs](studies__static-bloom-ear-cuffs/) | plush | face, mark (webp, -512, png, txt) | 2,567,029 | 8.0 |
| [toys/baby-muscles-grip-rattle](toys__baby-muscles-grip-rattle/) | plush | face, mark (webp, -512, png, txt) | 2,030,116 | 10.7 |
| [toys/fuzzy-theory-plush-and-clip](toys__fuzzy-theory-plush-and-clip/) | plush | face, face-2, mark (webp, -512, png, txt) | 2,351,004 | 13.3 |
| [toys/loopie-charm-stand](toys__loopie-charm-stand/) | plush | face, mark (webp, -512, png, txt) | 2,631,294 | 8.0 |
| [toys/nibbin-letter-board](toys__nibbin-letter-board/) | plush | face, face-2, mark (webp, -512, png, txt) | 1,811,546 | 9.3 |
| [toys/oddbean-learning-goods-slider-panel](toys__oddbean-learning-goods-slider-panel/) | plush | face, mark (webp, -512, png, txt) | 1,362,981 | 8.0 |
| [toys/oddsock-club-letter-drawer](toys__oddsock-club-letter-drawer/) | plush | face, mark (webp, -512, png, txt) | 3,330,765 | 10.7 |
| [toys/peppermoon-crescent-light](toys__peppermoon-crescent-light/) | plush | face, face-2, mark (webp, -512, png, txt) | 2,974,110 | 13.3 |
| [toys/phantom-picnic-pouch](toys__phantom-picnic-pouch/) | plush | face, face-2, mark (webp, -512, png, txt) | 2,222,752 | 8.7 |
| [toys/plushtosh-pillow-wrap](toys__plushtosh-pillow-wrap/) | plush | face, face-2, mark (webp, -512, png, txt) | 3,026,381 | 12.0 |
| [toys/soft-apocalypse-blocks](toys__soft-apocalypse-blocks/) | plush | face, mark (webp, -512, png, txt) | 2,559,359 | 8.0 |
| [gear/arc-forge-hoverboard](gear__arc-forge-hoverboard/) | ride | face, mark (webp, -512, png, txt) | 1,278,171 | 5.3 |
| [gear/asphalt-jelly-splat-course](gear__asphalt-jelly-splat-course/) | ride | face, mark (webp, -512, png, txt) | 3,146,525 | 10.7 |
| [gear/bramblepop-step-trail](gear__bramblepop-step-trail/) | ride | face, mark (webp, -512, png, txt) | 2,174,694 | 6.7 |
| [gear/chargepoint-mini-packs](gear__chargepoint-mini-packs/) | ride | face, mark (webp, -512, png, txt) | 1,682,120 | 6.7 |
| [gear/foamline-foam-track](gear__foamline-foam-track/) | ride | face, mark (webp, -512, png, txt) | 2,454,644 | 10.7 |
| [gear/gloss-garage-shell-kit](gear__gloss-garage-shell-kit/) | ride | face, mark (webp, -512, png, txt) | 1,341,559 | 8.0 |
| [gear/ponderosa-trail-ride](gear__ponderosa-trail-ride/) | ride | face, mark (webp, -512, png, txt) | 2,617,132 | 10.7 |
| [gear/radbug-remote-runner](gear__radbug-remote-runner/) | ride | face, mark (webp, -512, png, txt) | 2,051,962 | 8.0 |
| [gear/zoomkin-hover-scooter](gear__zoomkin-hover-scooter/) | ride | face, mark (webp, -512, png, txt) | 1,276,766 | 4.0 |
| [retail/turbo-slug-pocket-racer](retail__turbo-slug-pocket-racer/) | ride | face, mark (webp, -512, png, txt) | 2,357,630 | 10.7 |
| [studies/reset-game-counter](studies__reset-game-counter/) | ride | face, mark (webp, -512, png, txt) | 2,109,612 | 6.7 |
| [toys/dirt-angel-trail-racer](toys__dirt-angel-trail-racer/) | ride | face, mark (webp, -512, png, txt) | 2,404,389 | 6.7 |
| [gear/break-form-block-wall](gear__break-form-block-wall/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,046,585 | 10.7 |
| [toys/bedrock-structural-bridge](toys__bedrock-structural-bridge/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,215,837 | 8.0 |
| [toys/c-and-b-bolt-crew-claws](toys__c-and-b-bolt-crew-claws/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,220,649 | 8.0 |
| [toys/clickle-lab-grabber](toys__clickle-lab-grabber/) | salvage-construction | face, face-2, mark (webp, -512, png, txt) | 2,368,962 | 9.3 |
| [toys/lift-load-stack-shift](toys__lift-load-stack-shift/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,247,650 | 8.0 |
| [toys/lk-automotive-link-kit](toys__lk-automotive-link-kit/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,789,471 | 10.7 |
| [toys/men-over-boys-cargo-sling](toys__men-over-boys-cargo-sling/) | salvage-construction | face, face-2, mark (webp, -512, png, txt) | 2,624,418 | 16.0 |
| [toys/mobile-mechanic-bench](toys__mobile-mechanic-bench/) | salvage-construction | face, mark (webp, -512, png, txt) | 1,994,309 | 8.0 |
| [toys/noco-salvage-truck](toys__noco-salvage-truck/) | salvage-construction | face, mark (webp, -512, png, txt) | 1,952,846 | 8.0 |
| [toys/recycling-ron-scrap-snap](toys__recycling-ron-scrap-snap/) | salvage-construction | face, mark (webp, -512, png, txt) | 2,585,696 | 8.0 |
| [toys/romeos-cut-grade](toys__romeos-cut-grade/) | salvage-construction | face, mark (webp, -512, png, txt) | 1,674,875 | 8.0 |
| [toys/to-gt-loop-hauler](toys__to-gt-loop-hauler/) | salvage-construction | face, mark (webp, -512, png, txt) | 1,447,124 | 8.0 |
| [gear/turbo-fern-identity](gear__turbo-fern-identity/) | signs | face, mark (webp, -512, png, txt) | 1,463,017 | 5.3 |
| [retail/jelly-milk-queue-board](retail__jelly-milk-queue-board/) | signs | face, mark (webp, -512, png, txt) | 2,118,298 | 8.0 |
| [retail/jelly-milk-side-menu](retail__jelly-milk-side-menu/) | signs | face, mark (webp, -512, png, txt) | 1,614,915 | 8.0 |
| [retail/melt-house-counter](retail__melt-house-counter/) | signs | face, mark (webp, -512, png, txt) | 2,154,327 | 10.7 |
| [retail/power-pros-dock](retail__power-pros-dock/) | signs | face, mark (webp, -512, png, txt) | 2,237,208 | 10.7 |
| [retail/rh-hvac-access-panel](retail__rh-hvac-access-panel/) | signs | face, face-2, mark (webp, -512, png, txt) | 2,439,314 | 16.0 |
| [retail/sprout-riot-menu](retail__sprout-riot-menu/) | signs | face, mark (webp, -512, png, txt) | 2,287,556 | 10.7 |
| [retail/vitra-floor-track-tiles](retail__vitra-floor-track-tiles/) | signs | face, mark (webp, -512, png, txt) | 1,083,502 | 10.7 |
| [studies/finish-bloblight](studies__finish-bloblight/) | signs | face, mark (webp, -512, png, txt) | 859,767 | 8.0 |
| [studies/finish-bubble-gel](studies__finish-bubble-gel/) | signs | face (webp, -512, png) | 155,275 | 5.3 |
| [studies/finish-cobalt-glaze](studies__finish-cobalt-glaze/) | signs | face, face-2 (webp, -512, png) | 1,160,745 | 5.3 |
| [studies/finish-double-slime](studies__finish-double-slime/) | signs | face (webp, -512, png) | 200,820 | 0.7 |
| [studies/finish-glow-fangs](studies__finish-glow-fangs/) | signs | face (webp, -512, png) | 181,850 | 2.7 |
| [studies/finish-iridescent-serif](studies__finish-iridescent-serif/) | signs | face, face-2, mark (webp, -512, png, txt) | 3,555,103 | 16.0 |
| [studies/finish-liquid-chrome](studies__finish-liquid-chrome/) | signs | face, mark (webp, -512, png, txt) | 2,131,023 | 8.0 |
| [studies/finish-orange-blue-flock](studies__finish-orange-blue-flock/) | signs | face, face-2, mark (webp, -512, png, txt) | 2,553,959 | 13.3 |
| [studies/finish-packed-beads](studies__finish-packed-beads/) | signs | face, mark (webp, -512, png, txt) | 1,857,683 | 8.0 |
| [studies/finish-rainbow-panels](studies__finish-rainbow-panels/) | signs | face, mark (webp, -512, png, txt) | 2,061,342 | 8.0 |
| [studies/finish-red-lacquer](studies__finish-red-lacquer/) | signs | face, face-2, mark (webp, -512, png, txt) | 3,370,256 | 13.3 |
| [studies/finish-ruby-gummy](studies__finish-ruby-gummy/) | signs | face, mark (webp, -512, png, txt) | 1,481,891 | 8.0 |
| [studies/gritvow-plate](studies__gritvow-plate/) | signs | face, mark (webp, -512, png, txt) | 1,045,254 | 5.3 |
| [studies/gritvow-sweepvolt](studies__gritvow-sweepvolt/) | signs | face, mark (webp, -512, png, txt) | 886,224 | 8.0 |
| [studies/mikes-hidden-workshop](studies__mikes-hidden-workshop/) | signs | face (webp, -512, png) | 561,439 | 2.7 |
| [gear/blue-basin-tide-puzzle](gear__blue-basin-tide-puzzle/) | water | face, mark (webp, -512, png, txt) | 1,652,125 | 8.0 |
| [gear/blueberry-current-sail-racer](gear__blueberry-current-sail-racer/) | water | face, mark (webp, -512, png, txt) | 2,690,330 | 10.7 |
| [gear/three-aces-splash-targets](gear__three-aces-splash-targets/) | water | face, mark (webp, -512, png, txt) | 1,945,214 | 8.0 |
| [gear/three-aces-water-blaster](gear__three-aces-water-blaster/) | water | face, mark (webp, -512, png, txt) | 2,181,558 | 8.0 |
| [retail/sunclub-splash-stencils](retail__sunclub-splash-stencils/) | water | face, mark (webp, -512, png, txt) | 2,089,081 | 8.0 |
| [retail/tumbletub-floating-rings](retail__tumbletub-floating-rings/) | water | face, mark (webp, -512, png, txt) | 2,090,775 | 6.7 |
| [toys/fuzion-phase-core](toys__fuzion-phase-core/) | water | face, face-2, mark (webp, -512, png, txt) | 2,820,827 | 11.3 |

162 jobs, 397,956,857 bytes, 1661.3 GPU MB at 1024 px.

## PNG fallbacks dropped

The 1024 px PNG fallbacks (334 MB) were deleted before commit. Runtime uses the WebP (the format `prints/` uses), and the lossless source is the job's own `derivatives/faces/<job>/face*.png` / `mark.png`. The `png` entries in per-file JSON describe a file you can regenerate with `tools/game_derivative.py`. They are not committed.
