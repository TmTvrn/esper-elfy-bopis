# Private card previews

For internal visual review only. These sheets carry no commercial clearance or approval for release. They do not set a job's QA or placement status.

Run `node coordination/vendor/atlases/build.mjs` from the repository root with Node 18+ and ImageMagick 7 with WebP support. The script reads [queue.json](../queue/queue.json) and takes the final entry in each task's `masters` list. It groups jobs by their primary board, includes each job once and sorts by job ID within each board. The script rewrites only the local WebP sheets and [index.json](index.json).

For a card, load its sheet's `file` next to the index and crop `rect` as `[x, y, width, height]` in pixels. Coordinates start at the top left. The normalized `uv` bounds are `[left, top, right, bottom]` on the same axes. For bottom-left origins use `[left, 1-bottom, right, 1-top]`. Both bounds exclude padding. Each cell reserves at least 16 transparent pixels on each edge. Images retain their aspect ratio within 480 × 480 pixels and never upscale.

Each card records the job `id`, primary `board`, preview status, repository-relative `source`, source file `sha256` and native `[width, height]` in pixels. Use the full source files for close review. The sheets are sRGB previews with alpha, at most 2048 × 2048 pixels.

Run `node --test coordination/vendor/jpegmini/indexes.test.mjs` from the repository root to check the preview sources against the final masters in the queue. Keep regenerated sheets and their index together. The check also verifies the studio inventory and packaging sources. For each converted file, the current size and checksum must match the last entry for its path in the [conversion table](../../../art-source/JPEGMINI-MAP.tsv).
