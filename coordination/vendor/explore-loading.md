# Explore startup and travel

One cold run per version on the private loopback server at port 5280.
Chromium 156.0.8078.79 used SwiftShader at 1024 × 640, DPR 1, with reduced
motion. The computer was shared. Both runs fetched the same 258 GLBs,
369,690,991 encoded bytes, including the optional lossless WebP cache.
Times below start at navigation unless marked as a duration. The test
waited for a settled cover before clicking Explore and used the product
guide to visit Rooms on a Reel and Finders and Keepers.

| Measurement | Before | After |
| --- | ---: | ---: |
| First cover draw finished | 16.43 s | 12.00 s |
| Cover and model loads settled | 53.20 s | 37.20 s |
| Renderer process CPU through that point | 53.61 s | 28.82 s |
| First Explore draw duration | 2.82 s | 3.06 s |
| Entrance and nearby stock settled | 61.98 s | 48.34 s |
| Rooms on a Reel settled | 80.11 s | 58.23 s |
| Finders and Keepers settled | 87.12 s | 64.67 s |

The renderer process was sampled at about 3.79 GiB resident near Explore
entry before these changes and 1.78 GiB afterward. This excludes the GPU
process. The samples have slightly different timing. Browser scheduling,
cache pressure and concurrent work affect the totals. These measurements
do not establish a steady frame rate change.

- The 169 approved studies had 671 embedded RGB maps at 1024². Loading
  them as browser images lets the browser evict decoded data between
  uploads. GLTFLoader still owns all material, sampler and UV settings.
  Both original PNG and cached WebP maps were ready on first draw.
- Five black-backed marks now use small temporary canvases for pixel
  reads. Sampled main-thread time in the cutout functions, including
  graphics waits, fell from 11.10 s to 0.36 s. Isolated signs had minor
  edge rasterization differences. Mean strongest-channel error was
  0.07/255 for Pillow Forts and 0.13/255 for Charm Bar at 1136 × 726.
- All four full-store screenshots matched pixel for pixel, with no stock
  failures. A concurrent Phial revision added 1,058 triangles to the
  cover and entrance. The first and second draws of Apron Ghoul, Whorl
  Soot, Mab Milktooth and Seam Stalker matched the old loader exactly.

## First requests for the opening view

A separate run used the same 169 approved studies and recorded request
start order in Chromium Resource Timing. The queue ranks every copy
against the current camera, with extra room for small figures near the
draw limit. It updates the order on travel and drains every pending job.
The two Cabinet figures install together.

| Studies needed on screen | Before, by request | After, by request | Encoded study bytes through that request |
| --- | ---: | ---: | ---: |
| Cover, 9 studies | 136 | 21 | 265.47 → 36.64 MB |
| Entrance, 15 studies | 136 | 40 | 265.47 → 69.19 MB |

The figures above count studies only, sorted by when each request started.
They exclude scenery packs, companion models and other page resources.
Both runs waited at the cover for all downloads to finish, so they show
the menu's priorities. An immediate Explore click can change the order.
Total study traffic remained 330.33 MB. Three full views matched exactly.
Rooms on a Reel differed by one color step at 64 of 655,360 pixels.
Concurrent art changes added 24 triangles at the entrance. The shared
machine was busier during this run, so these figures measure transfer
order only.
