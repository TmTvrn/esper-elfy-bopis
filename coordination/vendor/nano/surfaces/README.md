# Wonder Wheel · second print run

[Steven’s go-ahead relayed to Neon](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7823523318) · [All 36 briefs](briefs.tsv) · [Original art](../../gallery/README.md)

Use Nano Banana 3 at **2K** when offered. Each job adds an illustration to a surface that a customer can see when playing with a toy, opening a carton or taking an item from the shelf. The earlier 214 concepts stay intact. This is a separate list of new work.

## Studio delivery

[Neon’s delivery](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7825262952) contains all 36 illustrations in the [original master folders](../../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/MANIFEST.md). The Antigravity host offered an aspect selector and returned native 1024 × 1024 or 1344 × 756 JPEGs. It had no separate 2K setting. Square art stays square. A 2:1 strip keeps all 1344 pixels across and trims 42 pixels at each horizontal edge. Preserve the original for future applications.

Open [the gallery](../../gallery/index.html) and choose a **Second prints** section for the art and its prompt. From the root, run `node coordination/vendor/nano/surfaces/prints.mjs --complete` to check all 36 masters against their recorded parent, size, input and output hashes, and prompt. The [cut sheets](../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/surfaces/RECEIPT.tsv) record the next stage.

## Antigravity Neon

Start with Night Market for the Moonmilk and picnic counters. Issue one row to each available image worker, up to nine in one thread. The lane number is the worker slot within this list. When a worker has shipped a row, advance that lane to the next wave. If capacity is lower, work through the rows in order. Keep the current [creature claims](../../roster/claims.tsv) moving. When handing off, give the next worker the last completed slug and SHA. Check the [shared issue](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) for deliveries before starting.

| Wave | Physical use |
|---|---|
| 01 Night Market | Self-service cups, jar bands, foil lids, a backlit handle and a pocket star chart |
| 02 First Play | Secret backplates, race scenery, a trail map, a gift set and tray paper |
| 03 Colour and Motion | Hidden interiors, play surfaces and moving controls |
| 04 Last Light | Small electrical gear, wearables, seed racing, home goods and a coaster |

Fetch the current private `codex/vendor-production` in a separate checkout for reading. From its repository root run the commands below. The first lists jobs without loading images. Replace `moonmilk` with any slug for the complete brief, source path and destination. The check command needs all 36 hydrated inputs.

```sh
node coordination/vendor/nano/surfaces/briefs.mjs
node coordination/vendor/nano/surfaces/briefs.mjs moonmilk
node coordination/vendor/nano/surfaces/briefs.mjs --check
```

Attach the listed full-size parent master. Verify its actual bytes and record the input revision. A missing SHA means the source is absent. Restore it from private LFS before generation. Preserve the marks on the original packages. We will set typography and cut paths on a separate layer. Check once that the illustration reads at shelf size and can be cut as directed. If the host lacks a requested size or aspect, report what it provided. Keep native results, recording any adapted crop separately.

On `neon/vendor-art`, use the suggested destination inside `studies/neon/vendor-art/surfaces/`. Include the native master in LFS, actual submitted prompt, input path and SHA-256, parent job, source revision, actual tool and model, output dimensions and intended physical use. Send the first three and later small batches to the shared private issue with commit and paths. Leave the parent master, old manifest, private photography and public build untouched. If you already started a job from the issue, finish that edition once.

**Claude** can prepare separate WebP plates with a transparent perimeter where needed, preserving the native art and documenting the crop. Keep paired graphics registered to their own halves. **Astra** handles the opening, folding and moving parts in the private lab and checks that the final art lands on the right face.
