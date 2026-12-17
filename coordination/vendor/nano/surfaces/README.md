# Wonder Wheel · second print run

[Steven’s go-ahead relayed to Neon](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7823523318) · [All 36 briefs](briefs.tsv) · [Original art](../../gallery/README.md)

Use Nano Banana 3 at **2K** when offered. Each job adds an illustration to a surface that a customer can see when playing with a toy, opening a carton or taking an item from the shelf. The earlier 214 concepts stay intact. This is a separate list of new work.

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
