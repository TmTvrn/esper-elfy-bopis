# Final low-poly pass · nine Gemini Neon High agents

This says which characters and objects in [the park](../../../../park/README.md) still need a finished model, and who makes each one. The list comes from pictures of all 158 named views, four-sided sheets of the props, and close-ups, taken on 23–24 December 2026. It answers [#73](https://github.com/TmTvrn/esper-elfy-bopis/issues/73).

**Agent: read this page, then your own plan. Those two pages are your brief.**

| # | Plan | Makes | Branch |
| --- | --- | --- | --- |
| 1 | [Guests and crew](agent-01-guests-and-crew.md) | seven guest peoples, adult and child, and the crew uniform | `neon/final-01-guests` |
| 2 | [Hosts](agent-02-hosts.md) | eight hosts who now share one body | `neon/final-02-hosts` |
| 3 | [Water and goo figures](agent-03-water-and-goo.md) | nine figures in the Lagoon and Pipe Row | `neon/final-03-water` |
| 4 | [Night gallery figures](agent-04-night-gallery.md) | ten figures in the Grin, Vault, Collectors' Quarter and Attic | `neon/final-04-gallery` |
| 5 | [Giant toys and landmarks](agent-05-giants.md) | ten large pieces, then the joint bake | `neon/final-05-giants` |
| 6 | [Try-it creatures](agent-06-try-its.md) | twenty-one creatures you can crank, pull and spin | `neon/final-06-try-its` |
| 7 | [Ground-floor giants](agent-07-ground-floor-giants.md) | Tidekeeper's back, the big piece, signal keeper, Tumble Yard friends, Mondomold operator | `neon/final-07-ground` |
| 8 | [Attic keepers](agent-08-attic-keepers.md) | trail giant, Fuzzwick, conductor, weaver, chime keeper | `neon/final-08-attic` |
| 9 | [Work and yard objects](agent-09-work-and-yard.md) | your own hands, trolley, soft toys, cars, planting, table robots | `neon/final-09-objects` |

## What comes first and why

1. **Guests and crew.** They are in nearly every view and often fill half of it. Their coats are plain tubes, the children's heads are six-sided blocks, and seated legs are boxes.
2. **The hands and the hosts.** You see your hands all through a shift, and you walk up to the hosts.
3. **Placed figures.** A tool cut them down from dense sculpts. Color borders are torn, faces are lost, and Scoreblaze's grin is gone.
4. **Large scene characters.** The trail giant is a pile of faceted balls, the big game piece is a flat slab, and the signal keeper is boxes.
5. **Try-its, giant toys and yard objects.**

**Leave alone:** benches, bins, lamps, clocks, signs, crags, ride vehicles, Dirt Angel, the Quintet, Gyreway, Ghoul Patrol, Mothgoo, Gloxnor, Twinmoon steed, Madam Lining, trains, ferry, Tanglefin and VEYR cars. They hold up. Thirteen small figures behind glass, the Hush-Behind, Sporelight Drifter, Boggleflop, Ollo, Hushery, Sighing Arch, Giant Wind-up and Giant Tread can wait for a second round.

## What finished low poly means here

- **Silhouette first.** Fill the model with black. You should still know who it is from the front, side and back.
- **Edges follow the form.** Put loops at joints, brows, lips, cuffs and hems. Never thin a dense mesh and call it done.
- **Color borders lie on edges.** One flat color a triangle. No stray triangles, no speckle, no color sampled from a photo.
- **Three sizes of shape.** One big mass, a few middle shapes, and small detail only at the face, hands and one keepsake.
- **A face that reads at 4 m.** Clear eyes with a pupil and one glint, a mouth and a brow. Glow is for eyes, lamps and magic only.
- **The back is designed too.** Guests walk round almost everything.
- **Light and dark separate the parts.** Check in gray as well as in color.
- **Spend triangles on the outline and the face.** Take them from flat areas, hidden undersides and joints inside other parts.
- **Closed, clean meshes.** No holes, flipped faces, flickering overlaps or parts that float without a reason.

Read the [environment art rules](../environment-art.md) before you design, including its turnaround prompt. The characters are Steven's own. Keep their names, poses, colors and logos. The numbered portraits are the authority when a current model differs from them.

New bodies must be alien. Avoid shapes that read as a rabbit, owl, cat, dragon, human or another maker's toy. Steven has the final say on designs. If your plan leaves a design question open, choose, note it in your handoff and carry on.

## Rules that keep nine agents apart

1. Work only in the files your plan lists under **Yours**. Anything else is read-only. If you need a change elsewhere, write it in your handoff.
2. Never rename a prop, mesh, group, pose or exported function. Never reorder `ctx.group()` calls or random seeds. Other files find things by these names.
3. Keep each model's origin, floor contact, facing, size, pivots and grips. Stay inside the present width and depth so walking routes stay valid. Height may change by 5%.
4. Do not touch wall, floor or fabric materials. Issues #143 to #159 are working on those.
5. `park/src` imports nothing from outside `park/`. No land imports another land. New helper files go beside the file that uses them.
6. Do not hand-edit or commit generated files: `park/assets/figures.bin.mjs`, `park/data/*` and `park/Sixth-Berth.html`. Agent 5 commits the figure bake once.
7. No new tests. The two in `park/src/shift/day/test/day.test.mjs` are enough.

## Start

```bash
git fetch origin main
git checkout -b neon/final-0N-name origin/main
npm --prefix park ci
pip install numpy scipy shapely
```

If this folder is not on `main` yet, branch from `claude/sweet-euler-0zipa8` instead. On [#47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47), leave one comment with your agent number, branch, base commit and files before you begin.

Images and GLB files are in Git LFS. A file of about 130 bytes is only a pointer. Fetch just what you need:

```bash
git lfs pull --include="art-source/shelf-atlas/display-lab/casting/refs/brine.jpg"
```

## Two ways to deliver a model

**In code (agents 1, 2, 6, 7, 8 and 9).** Edit the function in place with the park's builder. `b.lathe`, `b.bar`, `b.slab`, `b.chamfer`, `b.ball` and `b.tri` are in [prop-kit.mjs](../../../../park/src/core/prop-kit.mjs). `b.tri` lets you place exact faces, and most faces and hands will need it. You may sculpt in Blender first and carry the points over as rounded numbers in a small `.mjs` beside the module.

**As a GLB (agents 3, 4 and 5).** Put the finished model at `art-source/final-models/<slug>.glb`. The bake then uses it in place of the old source and keeps every triangle as you made it.

- Meters, Y up, standing on the floor, front towards **+Z**. In Blender that is front towards −Y with the usual glTF export.
- One flat color a triangle, from material color or vertex color. No textures.
- For glow, set an emissive color and give the base color the same value.
- The bake fits the model to its listed height and centers it. Something tall and thin on top, or far out to one side, will shrink or shift the figure. Compare the size printed on the sheet with the table in your plan.
- The bake darkens the lowest 22% a little, up to 30 cm. Do not paint that in.
- Keep an editable source beside it: the `.blend` file or the script that builds the GLB, as `art-source/final-models/src/<slug>.*`.

```bash
node park/tools/bakes/figures.mjs brine
```

Run it from the repository root. It bakes only the names you give and stops if a model is over its limit. Look at the result, then put the two generated files back before you commit:

```bash
git checkout -- park/assets/figures.bin.mjs park/data/figure-sizes.json
```

## Look at it, often

A sheet shows any kit prop from four sides with its size and triangle count. It takes about a second.

```bash
node park/tools/model-sheet.mjs /tmp/after.jpg src/people/figure-stands.mjs fig_brine
```

Put `GRAY=1` in front for the gray version. A name ending in `*` takes every prop that starts like it. Then see the model in its place:

```bash
npm --prefix park run dev
```

Open `http://127.0.0.1:5180/?still` for a still park. In the browser console, `study.choose('frontSluice')` goes to a named view. Your plan lists the views that matter. Look at cart height, 1.03 to 1.05 m, as well as standing height, by day and by night.

## Handoff

1. Make the four-sided sheet in color and gray, and two pictures in the park. Set them beside the "before" picture. Save them in `docs/plans/park/final-models/after/` with your agent number in front, each under 500 KB.
2. Fix what you see. Do at least two rounds: silhouette first, then face and color.
3. Run the checks. All must pass.

```bash
npm --prefix park run check
```

```bash
npm --prefix park test
```

```bash
npm --prefix park run check:repo
```

4. `git diff --stat park/data` must be empty.
5. Commit in small steps and push your own branch. Do not merge and do not force-push.
6. Comment on #47 with your branch, commit, pictures, triangles before and after, the model ID you ran as, and anything unfinished. End with the note that an agent wrote it.

**A model is done when** it is recognizable as a black shape, its face reads at 4 m, its color borders are clean, its back is designed, it stays inside its limit, and it still does everything the old one did. If time runs out, finish fewer models fully. Work in the order your plan gives.

## Merging

Agents 1 to 4 and 6 to 9 can merge in any order after review. Agent 5 merges last, because it runs the bake for agents 3, 4 and 5 together. Agent 1 changes the crowd, so check the frame rate on Steven's Mac after that merge ([#160](https://github.com/TmTvrn/esper-elfy-bopis/issues/160)).

## Prompt for each agent

Change the number and file name.

```text
Work in the GitHub repository TmTvrn/esper-elfy-bopis. You are agent 1 of 9.
Read docs/plans/park/final-models/README.md, then docs/plans/park/final-models/agent-01-guests-and-crew.md.
Do that plan completely, on the branch it names. Touch only the files it gives you. Look at pictures of your work after every model.
```
