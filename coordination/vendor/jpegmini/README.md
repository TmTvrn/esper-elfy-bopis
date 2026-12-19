# JPEGmini image history

The [conversion table](../../../art-source/JPEGMINI-MAP.tsv) records the 1,336 JPEG paths changed by [ad22f8ab](https://github.com/TmTvrn/esper-elfy-bopis/commit/ad22f8ab80dbd64b7481b6f1ac003f871f436e53). Its parent [a0b1643c](https://github.com/TmTvrn/esper-elfy-bopis/commit/a0b1643cc97019c2bb4fe118cdcdae4c471cf418) holds the original editions. The 361 casting portraits are included. Some paths share bytes, so use the repository path as the key.

Each row stores the original and optimized LFS object IDs and byte counts, then the conversion commit. Both IDs are SHA-256 hashes of actual file contents. Hashes of Git pointer text will differ. JPEGmini changed the bytes and can change pixels. Keep original hashes in historical production records. When an application supports both editions, match the recorded path and original hash before accepting the exact optimized hash and size from that row.

## Reproduce from the repository root

Node 22 or later and both Git commits are sufficient. The generator reads the stored pointers directly. It works without downloaded LFS objects.

```sh
node coordination/vendor/jpegmini/build.mjs --check
node --test coordination/vendor/jpegmini/map.test.mjs
```

Use `--write` to regenerate the TSV from those same commits. A later image update needs its own provenance. The table describes this one conversion.
