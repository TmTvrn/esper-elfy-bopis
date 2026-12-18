# Wonder Wheel · second print run

[Steven’s go-ahead relayed to Neon](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7823523318) · [All 108 briefs](briefs.tsv) · [Original art](../../gallery/README.md)

Use Nano Banana 3 at **2K** when offered. Each job adds an illustration to a surface that a customer can see when playing with a toy, opening a carton or taking an item from the shelf. The earlier 214 concepts stay intact. This is a separate list of new work.

## Placement at close

The [installation list](installed.tsv) follows all 108 briefs in wave and lane order. The source column points to the store code for each live print. Add the visit key to `floor/?visit=` in the [private lab](../../../../art-source/shelf-atlas/display-lab/README.md) to find its counter, press or toy.

- **96 live** across waves 01–10 and the first three complete textile and window pairs.
- **One held**. Hanging Rain is in the [art catalog](../../gallery/README.md). The matching Rain Station window is needed for the fourth room.
- **Eleven open**. Five textiles and six windows have briefs. No image jobs are running. Build the next set of three complete pairs together to fill the second row on the reel.

## Studio delivery

[Neon’s delivery](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7825262952) started with 36 illustrations in the [original master folders](../../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/MANIFEST.md). The Antigravity host offered an aspect selector and returned native 1024 × 1024 or 1344 × 756 JPEGs. It had no separate 2K setting. Square art stays square. A 2:1 strip keeps all 1344 pixels across and trims 42 pixels at each horizontal edge. Preserve the original for future applications.

Open [the gallery](../../gallery/index.html) and choose a **Second prints** section for the art and its prompt. From the root, run `node coordination/vendor/nano/surfaces/prints.mjs --complete` once all 108 masters arrive, or omit `--complete` to check current deliveries against their recorded parent, size, input and output hashes, and prompt. The [cut sheets](../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/surfaces/RECEIPT.tsv) record the next stage.

The first [90 finished masters](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7826871218) passed verification, including all nine scenes and tokens in [Finders & Keepers](../../finders/).

## Nine worlds to collect

Waves 05 and 06 each have nine pieces. Work the same lane across both waves. The first sheet is a two-to-one scenic illustration. Use a wide canvas and keep the subject inside the central strip with some space for a mount along its edges. The second is a full square image for a keepsake offered at that location. Leave the edge outside the motif quiet so we can punch the design as a circle. Match a detail from the scene at miniature size. SipZip and Thrum must remain the same characters as on their products.

| Lane | Floor visit | Detail to spot |
|---|---|---|
| 1 | `?visit=canopy` | Coiled spring in a hanging seed |
| 2 | `?visit=trailmap` | Tent on the uphill river |
| 3 | `?visit=milktooth` | Black pearl between the jaws |
| 4 | `?visit=gunkworks` | Three holes in the paddle |
| 5 | `?visit=listening` | Bell and two-ended baton |
| 6 | `?visit=sipzip` | Coral thread in the current |
| 7 | `?visit=glidebay` | Two field rings and a pennant |
| 8 | `?visit=pogoform` | Small arch in the cushion fort |
| 9 | `?visit=tasting` | Pollinator with three hanging flasks |

Keep these little finds with the existing toys or tasting counters. No extra shop footprints. Give each family a shape customers will recognize from across the aisle and a reason to look at its tiny printed counterpart.

## A trip on the Luna Line

The nine wide postcards in **wave 07** use [game captures](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/scouting/) from our own store. No private photographs are involved. Each row has a parent such as `visit/guest` indicating where the picture came from. Preserve that exact ID in the metadata. Imagine the place that inspired the toy architecture. Even the crew on the late shift should have a view beyond the walls. In the store, keep wayfinding text and safety information clear of the illustration.

## Finders and Keepers

A toy box opens onto a search picture. Find a specific missing part in the scene to release a matching token. Use the same lane for both paintings and the original toy as the reference for each. The token represents the clue. It can differ in angle and lighting. No words on either surface.

1. **Neon** paints the wide search first. Check the named object exists, with a clear silhouette inside the central crop. Follow with its square prize.
2. **Claude** cuts the full-width 2:1 picture and keeps the token square. For each puzzle, mark the actual clue rectangle in a small TSV with columns `slug`, `x`, `y`, `width`, `height` as whole pixels from top left of the **cut plate**, plus a one-sentence hint in `hint`. Flag any missing clue. Keep the images free of marks.
3. **Astra** supplies the moving glass, the token well, hints and accessible controls. Preserve the original illustrations beside the cuts.

## The locksmith

Use [Riftwick](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/workshop/riftwick.png) as the reference for all nine illustrations in wave 10. Lanes 1 through 4 make the tools that switch on four panes. The corresponding scenes are in lanes 5 through 8, in that order. Lane 9 sits behind a physical figure in the workshop. Keep it quiet in the middle. Each illustration must stand on its own. Preserve this original character’s four eyes.

## Antigravity Neon

Start with wave 10. All 81 previous masters are in the collection. Issue one row to each available image worker, up to nine in one thread. The lane number is the worker slot within this list. When a worker has shipped a row, advance that lane to the next wave. If capacity is lower, work through the rows in order. Keep the current [creature claims](../../roster/claims.tsv) moving. When handing off, give the next worker the last completed slug and SHA. Check the [shared issue](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) for deliveries before starting.

| Wave | Physical use |
|---|---|
| 01 Night Market | Self-service cups, jar bands, foil lids, a backlit handle and a pocket star chart |
| 02 First Play | Secret backplates, race scenery, a trail map, a gift set and tray paper |
| 03 Colour and Motion | Hidden interiors, play surfaces and moving controls |
| 04 Last Light | Small electrical gear, wearables, seed racing, home goods and a coaster |
| 05 Nine Worlds | Scenic friezes in nine toy and tasting departments |
| 06 Pocket Keepsakes | Matching enamel, textile, vinyl and glass medallions |
| 07 Luna Line | Scenic postcards from the motor court, shopping floors and staff rooms |
| 08 Finders | Nine hidden-object pictures inspired by working toys |
| 09 Keepers | Nine matching tokens released when the hidden part is found |
| 10 The locksmith | Four illustrated tools, four workshop scenes and the back wall of Riftwick’s case |

Fetch the current private `codex/vendor-production` in a separate checkout for reading. From its repository root run the commands below. The first lists jobs without loading images. Replace `clock-bath` with any slug for the complete brief, source path and destination. The check command needs hydrated parent images for all 90 jobs.

```sh
node coordination/vendor/nano/surfaces/briefs.mjs
node coordination/vendor/nano/surfaces/briefs.mjs clock-bath
node coordination/vendor/nano/surfaces/briefs.mjs --check
```

Attach the listed full-size parent master. Verify its actual bytes and record the input revision. A missing SHA means the source is absent. Restore it from private LFS before generation. Preserve the marks on the original packages. We will set typography and cut paths on a separate layer. Check once that the illustration reads at shelf size and can be cut as directed. If the host lacks a requested size or aspect, report what it provided. Keep native results, recording any adapted crop separately.

On `neon/vendor-art`, use the suggested destination inside `studies/neon/vendor-art/surfaces/`. Include the native master in LFS, actual submitted prompt, input path and SHA-256, parent job, source revision, actual tool and model, output dimensions and intended physical use. Send the first three and later small batches to the shared private issue with commit and paths. Leave the parent master, old manifest, private photography and public build untouched. If you already started a job from the issue, finish that edition once.

**Claude** can prepare separate WebP plates with a transparent perimeter where needed, preserving the native art and documenting the crop. Keep paired graphics registered to their own halves. **Astra** handles the opening, folding and moving parts in the private lab and checks that the final art lands on the right face.

## Rooms on a Reel

Waves 11 and 12 are pairs. Each square in 11 is a printed textile to fit on a real piece of miniature furniture. The matching strip in 12 is what the resident sees from the window. Use the same numbered lane for both. Echo a key shape from the fabric in the view so someone turning the two wheels can discover each pair. Keep the 1:1 and 2:1 art flat and remove framing from the illustrations. There will be a real frame in front of the view. Solbird is the name of the brand. Its emblem is a split sun.
