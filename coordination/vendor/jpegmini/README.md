# Image and document conversion history

The [conversion table](../../../art-source/JPEGMINI-MAP.tsv) follows 1,960 paths through two compression passes. It contains 2,348 conversions, including all 361 casting portraits. Each row identifies the bytes immediately before and after one change. Keep original hashes in historical production records.

| Reason | Commit | Files | What changed |
| --- | --- | ---: | --- |
| `lossless-1801eb3c` | [1801eb3c](https://github.com/TmTvrn/esper-elfy-bopis/commit/1801eb3c75b77103d42e7576d6ef570e646e762f) | 1,012 | Lossless compression of 569 PNGs, 388 JPEGs, 54 GLBs and one PDF |
| `jpegmini-ad22f8ab` | [ad22f8ab](https://github.com/TmTvrn/esper-elfy-bopis/commit/ad22f8ab80dbd64b7481b6f1ac003f871f436e53) | 1,336 | JPEGmini recompression, which can change pixels |

## Look up a master

Use the exact repository path and keep its rows in file order. Each row contains `path`, `old_oid`, `old_size`, `new_oid`, `new_size`, `commit` and `reason`. The hashes are SHA-256 of the actual contents. These are the Git LFS object IDs for images and models. The [rally PDF](../rally/new-arrivals.pdf) lives in Git directly, so the generator hashes its two binary blobs. Sizes are in bytes.

For the 388 paths in both passes, the first row’s new hash and size must equal the next row’s old hash and size. Start at the recorded version and follow only later rows for that path. For example, an uncut Luna Line copy and its Neon master began with identical bytes. The uncut copy passed through both conversions. The Neon master used for [postcards](../postcards/README.md) went through JPEGmini alone. Substituting one for the other now breaks the check.

The parent of each conversion holds that pass’s input. The JPEGmini parent is [a0b1643c](https://github.com/TmTvrn/esper-elfy-bopis/commit/a0b1643cc97019c2bb4fe118cdcdae4c471cf418). For a path with two rows, follow its first parent reference at [5c25f44f](https://github.com/TmTvrn/esper-elfy-bopis/commit/5c25f44f57a5520c541712e24aadc968561f80ad) to find the earlier original. New artwork needs a separate record.

The verifier accepts a record pinned to the latest edition only when the supplied file matches that exact hash and size. The postcard builder also checks that each production plate still names the original Neon master.

## Reproduce from the repository root

Use Node 22 or later with the two commits and their parents available. The generator reads Git objects and works without downloading the LFS images. The table reader and the master check also work in a shallow checkout.

```sh
node coordination/vendor/jpegmini/build.mjs --check
node --test coordination/vendor/jpegmini/*.test.mjs
```

Use `--write` to rebuild the TSV from those same commits. The two pass counts, order and distinct path count are fixed integrity checks. A future conversion needs a new entry in `passes` and updated counts and tests. In Node, `readMap()` returns an ordered array per repository path. Each step exposes `original`, `before`, `optimized`, `after`, `commit` and `reason` in the same order as the six columns following the path. The two sizes are numbers.

To run all the private vendor tests, use Node 24, installed game dependencies, a hydrated Display Lab checkout and ImageMagick 7 with the `magick` command and WebP support.

```sh
node --test --test-concurrency=2 docs/terms.test.mjs coordination/vendor/*/*.test.mjs
```
