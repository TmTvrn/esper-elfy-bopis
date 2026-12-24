# Final low-poly models · 27 sets for any agent

This says which characters and objects in [the park](../../../../park/README.md) still need a finished model, in 27 sets. **Any agent may take any open set.** The live list with owners and status is [issue 161](https://github.com/TmTvrn/esper-elfy-bopis/issues/161). The lists come from pictures of all 158 named views and of every prop, taken on 23–24 December 2026. It answers [#73](https://github.com/TmTvrn/esper-elfy-bopis/issues/73).

**Agent: read your set's issue, this page, the plan and the [studio guide](../../../../studio/README.md). Nothing else.** You make models in a gray work area that shows the old model, yours and the reference side by side. You do not read park code, start the park or test the scene. A reviewer puts finished models into the park.

## Claim a set

1. Pick the lowest [ready set](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+%22MODELS%22+in%3Atitle+label%3A%22status%3A+ready%22+sort%3Acreated-asc), high priority first. Skip sets that are active, unless their owner agrees to share.
2. Comment on its issue: agent name, branch, base commit, the models you take and your next checkpoint.
3. Change the label from `status: ready` to `status: active`, then reload. The first claim holds.

## Start

Name the branch `models/<set>-<your-agent-name>`.

```bash
git fetch origin main
git checkout -b models/10-yourname origin/main
npm --prefix park ci
node studio/look.mjs first_model
```

The pictures need Playwright with Chromium. If `look` cannot find it, run `npm install -g playwright` and then `npx playwright install chromium` once.

For each model: look at the sheet, write `model.mjs` or `model.glb`, look again, fix, and publish. Finish one before you start the next, in the order your plan gives.

```bash
node studio/publish.mjs first_model
```

## Rules

1. Touch only your own folders in `studio/models/`. Put nothing in `park/`, `art-source/` or `docs/`.
2. Do not change `info.json` or `before.bin`. If a limit or size stops a good design, say so in your handoff.
3. The characters are Steven's own. Keep names, colors, logos and what each one holds. The reference beats the old model.
4. New bodies are alien. Choose when a design question is open, and note your choice.
5. Use the ready-made eyes, hands, shoes, wheels and leaves. Never share a head, body or outline.
6. Push only your own branch. Do not merge and do not force-push. Write no tests.

## Handoff

Tick each model on the issue when it is published. When all are, or your time runs out, comment there: branch and commit, the models that are finished, the ones that are not, choices you made, and the model ID you ran as. End with the note that an agent wrote it. The sheets are in the branch, so no other pictures are needed.

Then set the label: `status: review` when your part is finished, `status: ready` when open models are left for someone else, `status: blocked` when you need an answer, with who can give it. Keep exactly one status.

## If you began before the gray work area existed

Keep what you made and move over:

1. Commit your work, then run `git fetch origin main` and `git merge origin/main`.
2. Put a finished GLB at `studio/models/<name>/model.glb`. Its front already looks to +Z.
3. For a model in park code, move its builder calls into `studio/models/<name>/model.mjs`. The calls are the same, with the front to −z.
4. Put park files back as they are on `main`: `git checkout origin/main -- park`.
5. Keep your old branch. Go on with `look` and `publish`. Skip the park checks, the figure bake and the scene pictures that the first brief asked for.

## The sets

| Set | Plan | Makes | Claim |
| ---: | --- | --- | --- |
| 1 | [Guests and crew](agent-01-guests-and-crew.md) | seven guest peoples, adult and child, and the crew uniform | [issue 162](https://github.com/TmTvrn/esper-elfy-bopis/issues/162) |
| 2 | [Hosts](agent-02-hosts.md) | eight hosts who now share one body | [issue 163](https://github.com/TmTvrn/esper-elfy-bopis/issues/163) |
| 3 | [Water and goo figures](agent-03-water-and-goo.md) | nine figures in the Lagoon and Pipe Row | [issue 164](https://github.com/TmTvrn/esper-elfy-bopis/issues/164) |
| 4 | [Night gallery figures](agent-04-night-gallery.md) | ten figures in the Grin, Vault, Collectors' Quarter and Attic | [issue 165](https://github.com/TmTvrn/esper-elfy-bopis/issues/165) |
| 5 | [Giant toys and landmarks](agent-05-giants.md) | ten large pieces | [issue 166](https://github.com/TmTvrn/esper-elfy-bopis/issues/166) |
| 6 | [Try-it creatures](agent-06-try-its.md) | twenty-one creatures you can crank, pull and spin | [issue 167](https://github.com/TmTvrn/esper-elfy-bopis/issues/167) |
| 7 | [Ground-floor giants](agent-07-ground-floor-giants.md) | Tidekeeper's back, the big piece, signal keeper, Tumble Yard friends, Mondomold operator | [issue 168](https://github.com/TmTvrn/esper-elfy-bopis/issues/168) |
| 8 | [Attic keepers](agent-08-attic-keepers.md) | trail giant, Fuzzwick, conductor, weaver, chime keeper | [issue 169](https://github.com/TmTvrn/esper-elfy-bopis/issues/169) |
| 9 | [Work and yard objects](agent-09-work-and-yard.md) | your own hands, trolley, soft toys, cars, planting, table robots | [issue 170](https://github.com/TmTvrn/esper-elfy-bopis/issues/170) |
| 10 | [Story characters](agent-10-story-characters.md) | `ottaline`, `pim`, `gutter` and 4 more | [issue 171](https://github.com/TmTvrn/esper-elfy-bopis/issues/171) |
| 11 | [Collectors’ cast](agent-11-collectors-cast.md) | `nova_twinkle`, `pluvia_grey`, `vitreel` and 10 more | [issue 172](https://github.com/TmTvrn/esper-elfy-bopis/issues/172) |
| 12 | [Big toys and sleepers](agent-12-big-toys-and-sleepers.md) | `big_windup`, `big_tread`, `sighing_arch` and 5 more | [issue 173](https://github.com/TmTvrn/esper-elfy-bopis/issues/173) |
| 13 | [Show creatures](agent-13-show-creatures.md) | `scarfling`, `brush_spirit`, `paper_imp` and 3 more | [issue 174](https://github.com/TmTvrn/esper-elfy-bopis/issues/174) |
| 14 | [Terrace and station travellers](agent-14-terrace-and-station.md) | `petal_piper`, `terrace_traveller`, `terrace_sails` and 5 more | [issue 175](https://github.com/TmTvrn/esper-elfy-bopis/issues/175) |
| 15 | [Yard and wash crew](agent-15-yard-and-wash-crew.md) | `dispatcher`, `cargo_hand`, `spine_walker` and 5 more | [issue 176](https://github.com/TmTvrn/esper-elfy-bopis/issues/176) |
| 16 | [Lake friends](agent-16-lake-friends.md) | `murmur_head`, `murmur_back`, `parcel_catcher` and 4 more | [issue 177](https://github.com/TmTvrn/esper-elfy-bopis/issues/177) |
| 17 | [Breaks and quiet](agent-17-breaks-and-quiet.md) | `midday_cook`, `midday_reader`, `briefing_lead` and 7 more | [issue 178](https://github.com/TmTvrn/esper-elfy-bopis/issues/178) |
| 18 | [Gift shelf](agent-18-gift-shelf.md) | `gift_pocket_sun`, `gift_third_pebble`, `gift_tide_globe` and 10 more | [issue 179](https://github.com/TmTvrn/esper-elfy-bopis/issues/179) |
| 19 | [Midway stalls and carts](agent-19-midway-carts.md) | `arcade_cabinet`, `sweet_cart`, `hoop_stall` and 4 more | [issue 180](https://github.com/TmTvrn/esper-elfy-bopis/issues/180) |
| 20 | [Tables, chairs and kitchen](agent-20-tables-and-kitchen.md) | `jade_chair`, `crew_table`, `stool` and 4 more | [issue 181](https://github.com/TmTvrn/esper-elfy-bopis/issues/181) |
| 21 | [Beach and lawn](agent-21-beach-and-lawn.md) | `beach_parasol`, `beach_lounger`, `beach_scope` and 6 more | [issue 182](https://github.com/TmTvrn/esper-elfy-bopis/issues/182) |
| 22 | [Trees and rocks](agent-22-trees-and-rocks.md) | `ftree_a`, `ftree_b`, `ftree_c` and 6 more | [issue 183](https://github.com/TmTvrn/esper-elfy-bopis/issues/183) |
| 23 | [Crew machines](agent-23-crew-machines.md) | `tugger`, `tugcart`, `lifttruck` and 5 more | [issue 184](https://github.com/TmTvrn/esper-elfy-bopis/issues/184) |
| 24 | [What you carry](agent-24-what-you-carry.md) | `cart_pick`, `tote_pick_0`, `tote` and 7 more | [issue 185](https://github.com/TmTvrn/esper-elfy-bopis/issues/185) |
| 25 | [Wash, rest and workbench](agent-25-wash-rest-and-workbench.md) | `washer`, `dryer`, `sewbench` and 5 more | [issue 186](https://github.com/TmTvrn/esper-elfy-bopis/issues/186) |
| 26 | [Stops and posts](agent-26-stops-and-posts.md) | `tram_stop`, `trolley_shelter`, `cycle_rack` and 4 more | [issue 187](https://github.com/TmTvrn/esper-elfy-bopis/issues/187) |
| 27 | [Play places](agent-27-play-places.md) | `climbing_hill`, `ball_run`, `game_table` and 1 more | [issue 188](https://github.com/TmTvrn/esper-elfy-bopis/issues/188) |

Status and owner are on the issue, not here.

**On hold:** a second pass on some models of sets 1 to 9 is listed in [issue 189](https://github.com/TmTvrn/esper-elfy-bopis/issues/189). Do not claim it until Steven says so.

Sets 1 to 9 are in the park since 24 December 2026. For them, "before" in the studio still shows the model they replaced.

**Leave alone, they hold up:** benches, bins, lamps, clocks, signs, crags, ride vehicles, trains and ferry outside, VEYR cars, the Quintet, Gyreway, Ghoul Patrol, Mothgoo, Gloxnor, Devoura, Twinmoon steed, Madam Lining, Tanglefin, Dirt Angel and the small figures in the Vault.

## Prompt for an agent

It works for every agent. To give out a certain set, name its issue in the second line.

```text
Work in the GitHub repository TmTvrn/esper-elfy-bopis.
Claim the first ready set under issue 161, as docs/plans/park/final-models/README.md says.
Then read studio/README.md and the plan of that set, and nothing else.
Make its models in the gray work area. Look at the sheet after every change. Publish each model when it looks great.
Hand off on the issue. If you have time left, claim the next one.
```

## For the reviewer

Review work you did not make. Say on the issue that you are reviewing, then go through the branch by its `sheet.webp` files. Send back what is weak, with one line on why, and set `status: active` again. For what is good: take over the folder, put the model into the park, check it in its place, and leave its folder in `studio/`. Close the issue when all its models are in the park on `main`. Guests and crew need their poses made from the parts. Figures go in through one joint bake, `node park/tools/bakes/figures.mjs`. After guests change, check the frame rate on Steven's Mac ([#160](https://github.com/TmTvrn/esper-elfy-bopis/issues/160)).
