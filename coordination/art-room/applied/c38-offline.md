# C38 offline viewer and LFS hydration audit (issue #47)

Base: origin/claude/art-preview @ 7585425f. Read-only audit.

## Hydration

63 unique `?inline` / `?url&inline` targets in docs/plans/park/spring-arcade/*.mjs (12 GLB, 51 logo PNG/JPG).
Before: 63 of 63 were LFS pointers (129-132 bytes each). After `git lfs pull --include=...`: 0 pointers, 63 real binaries.

| group | count | pointers found | pointers after pull |
|---|---|---|---|
| display-lab GLBs (scenery/gamepad + 11 sculpts) | 12 | 12 | 0 |
| logos/*.png, *.jpg | 51 | 51 | 0 |

## Build

`node build.mjs` ran in about 1.2 s with no output or errors. Sixth-Berth.html = 36,181,011 bytes (about 34.5 MiB). The rebuilt file was identical to the tracked one (git status clean).

## Top 15 inlined assets (source bytes; est. inlined = x1.33)

| # | asset | source bytes | est. base64 bytes |
|---|---|---|---|
| 1 | ribcage_brute.glb | 3212976 | 4273258 |
| 2 | madam_lining.glb | 2758476 | 3668773 |
| 3 | frill_gulper.glb | 2559240 | 3403789 |
| 4 | jelly_gardener.glb | 2297348 | 3055472 |
| 5 | dame_clast.glb | 2272700 | 3022691 |
| 6 | spout_tortoise_b3_v2.glb | 2079496 | 2765729 |
| 7 | mab_milktooth_r3_zerocross.glb | 1950976 | 2594798 |
| 8 | hushlurk_r3_zerocross.glb | 1848080 | 2457946 |
| 9 | jellykeep.glb | 1679724 | 2234032 |
| 10 | apron_ghoul.glb | 1637028 | 2177247 |
| 11 | maw_maiden.glb | 1049828 | 1396271 |
| 12 | gamepad.glb | 239764 | 318886 |
| 13 | charmstorm-promo.png | 210022 | 279329 |
| 14 | prevf4-badapple-arch.png | 194362 | 258501 |
| 15 | melthouse-cone-print.png | 101022 | 134359 |

Sum of all 63 sources: see below. The 11 sculpt GLBs plus gamepad dominate the bundle; logos add well under 2 MB.

## Offline check (Playwright chromium, swiftshader, all non-data/about:blank requests aborted)

- External request attempts: none (0).
- pageerror: none. console errors: none.
- setContent complete: 5,499 ms. First render (window.study.renderer present): 5,971 ms from start of setContent.
- Peak JS heap (performance.memory.usedJSHeapSize, sampled after load and after each view): 322,000,000 bytes (about 307 MiB).
- 95 views exist in study.views; 10 visited (every ~9th): Devoura, roomBypass, roomDock, Clock, bohLocker, artBurgerDessert, artGooMondo, artOrchardAtrium, artClock, artRiftwick. Each chosen with study.choose(id); study.settings(false,false,false), 2 s wait. No errors.
- Wall time of whole script: 37.3 s.
Total source bytes of all 63: 25834992 (est. base64 34360539)
