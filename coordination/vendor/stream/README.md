# Optional local GLB cache

Explore can load the reviewed models from a private folder outside the checkout. The cache keeps the original model URLs. The masters stay in place for editing, archive comparisons and clients using the standard server.

## Build a cache

Use Node 24 and ImageMagick 7 with its WebP delegate. Run from the repository root. Choose a **new** folder on the local machine. The builder writes its index last and leaves missing studies and Git LFS pointers out of the cache.

```sh
node coordination/vendor/stream/build.mjs /tmp/wheel-cache --http
node --test coordination/vendor/stream/stream.test.mjs
```

Omit `--http` to build just the smaller GLBs. The optional flag adds Zstandard level 5 copies for clients that explicitly accept that encoding. It also compresses the existing scenery packs, which mostly contain geometry. Encoded files are checked by decompressing them and comparing every byte. Keep the cache private and outside Git.

Use a viewer with `EXT_texture_webp` support. The game's Three.js loader supports it. The builder tries lossless WebP on embedded 8-bit RGB and RGBA PNGs up to 1024 × 1024. It retains the PNG if the conversion grows or if the image has extra chunks such as a color profile. Each converted map must have the same dimensions and exactly the same decoded RGBA samples. The builder checks all other binary views byte for byte, reverses the format declarations in memory and compares the whole glTF document. This covers vertex and triangle order, UVs, samplers, nodes, animations and material settings.

## Use it with the private server

The private server checks its original allowlist and file paths before looking for a cached copy. Launch it with the cache directory selected.

```sh
BOPIS_MODEL_CACHE=/tmp/wheel-cache node art-source/shelf-atlas/display-lab/tools/serve.mjs
```

The helper verifies SHA-256 for the original and the chosen response on first use. A changed file is checked again. A missing or stale entry falls back to the original. Each encoding has its own ETag. Restart without `BOPIS_MODEL_CACHE` to use only the masters. After replacing a master, build into a new folder and restart with that folder selected.

## Measured size through sculpt batch 10

The 84 vendor sculpts held 166.37 MB of embedded PNGs in 178.01 MB of GLBs. Each has a color, normal, surface and emission map. Across all 123 models, 409 of 413 PNGs shrank. Four remained smaller as PNG. The table uses decimal MB for the total response bodies of one complete download. The cache takes additional disk space because it keeps both delivery forms when requested.

| Models | Masters | Lossless map cache | Cache with HTTP Zstandard |
| --- | ---: | ---: | ---: |
| 20 scenery files | 58.57 | 58.57 | 28.39 |
| 19 earlier studies and theater | 45.57 | 36.14 | 32.98 |
| 84 vendor sculpts | 178.01 | 139.55 | 132.75 |
| **All 123** | **282.16** | **234.26** | **194.12** |

The full build took 5 minutes 10 seconds on one shared CPU core. An independent Pillow 13 decode of the 413 maps matched all 426,770,432 pixels. Reading each map from memory and decoding it used 8.28 CPU seconds for the originals and 5.53 for the selected maps. Node 24 spent another 0.53 CPU seconds decompressing all 123 Zstandard responses. These offline measurements exclude browser rendering and network latency.
