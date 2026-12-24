# Final low-poly models · three rounds of nine agents

This says which characters and objects in [the park](../../../../park/README.md) still need a finished model, and who makes each one. The lists come from pictures of all 158 named views and of every prop, taken on 23–24 December 2026. It answers [#73](https://github.com/TmTvrn/esper-elfy-bopis/issues/73).

**Agent: read this page, your own plan and the [studio guide](../../../../studio/README.md). Nothing else.** You make models in a gray work area that shows the old model, yours and the reference side by side. You do not read park code, start the park or test the scene. A reviewer puts finished models into the park.

## Start

```bash
git fetch origin main
git checkout -b neon/final-NN-name origin/main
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

When all are published, or your time runs out, leave one comment on [#47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47): agent number, branch, the models that are finished, the ones that are not, choices you made, and the model ID you ran as. End with the note that an agent wrote it. The sheets are in the branch, so no other pictures are needed.

## If you began before the gray work area existed

Keep what you made and move over:

1. Commit your work, then run `git fetch origin main` and `git merge origin/main`.
2. Put a finished GLB at `studio/models/<name>/model.glb`. Its front already looks to +Z.
3. For a model in park code, move its builder calls into `studio/models/<name>/model.mjs`. The calls are the same, with the front to −z.
4. Put park files back as they are on `main`: `git checkout origin/main -- park`.
5. Go on with `look` and `publish`. Skip the park checks, the figure bake and the scene pictures that the first brief asked for.

## Round 1

| # | Plan | Makes | Branch |
| --- | --- | --- | --- |
| 1 | [Guests and crew](agent-01-guests-and-crew.md) | seven guest peoples, adult and child, and the crew uniform | `neon/final-01-guests` |
| 2 | [Hosts](agent-02-hosts.md) | eight hosts who now share one body | `neon/final-02-hosts` |
| 3 | [Water and goo figures](agent-03-water-and-goo.md) | nine figures in the Lagoon and Pipe Row | `neon/final-03-water` |
| 4 | [Night gallery figures](agent-04-night-gallery.md) | ten figures in the Grin, Vault, Collectors' Quarter and Attic | `neon/final-04-gallery` |
| 5 | [Giant toys and landmarks](agent-05-giants.md) | ten large pieces | `neon/final-05-giants` |
| 6 | [Try-it creatures](agent-06-try-its.md) | twenty-one creatures you can crank, pull and spin | `neon/final-06-try-its` |
| 7 | [Ground-floor giants](agent-07-ground-floor-giants.md) | Tidekeeper's back, the big piece, signal keeper, Tumble Yard friends, Mondomold operator | `neon/final-07-ground` |
| 8 | [Attic keepers](agent-08-attic-keepers.md) | trail giant, Fuzzwick, conductor, weaver, chime keeper | `neon/final-08-attic` |
| 9 | [Work and yard objects](agent-09-work-and-yard.md) | your own hands, trolley, soft toys, cars, planting, table robots | `neon/final-09-objects` |

## Round 2

| # | Plan | Makes | Branch |
| --- | --- | --- | --- |
| 10 | [Story characters](agent-10-story-characters.md) | `ottaline`, `pim`, `gutter` and 4 more | `neon/final-10-story-characters` |
| 11 | [Collectors’ cast](agent-11-collectors-cast.md) | `nova_twinkle`, `pluvia_grey`, `vitreel` and 10 more | `neon/final-11-collectors-cast` |
| 12 | [Big toys and sleepers](agent-12-big-toys-and-sleepers.md) | `big_windup`, `big_tread`, `sighing_arch` and 5 more | `neon/final-12-big-toys-and-sleepers` |
| 13 | [Show creatures](agent-13-show-creatures.md) | `scarfling`, `brush_spirit`, `paper_imp` and 3 more | `neon/final-13-show-creatures` |
| 14 | [Terrace and station travellers](agent-14-terrace-and-station.md) | `petal_piper`, `terrace_traveller`, `terrace_sails` and 5 more | `neon/final-14-terrace-and-station` |
| 15 | [Yard and wash crew](agent-15-yard-and-wash-crew.md) | `dispatcher`, `cargo_hand`, `spine_walker` and 5 more | `neon/final-15-yard-and-wash-crew` |
| 16 | [Lake friends](agent-16-lake-friends.md) | `murmur_head`, `murmur_back`, `parcel_catcher` and 4 more | `neon/final-16-lake-friends` |
| 17 | [Breaks and quiet](agent-17-breaks-and-quiet.md) | `midday_cook`, `midday_reader`, `briefing_lead` and 7 more | `neon/final-17-breaks-and-quiet` |
| 18 | [Gift shelf](agent-18-gift-shelf.md) | `gift_pocket_sun`, `gift_third_pebble`, `gift_tide_globe` and 10 more | `neon/final-18-gift-shelf` |

## Round 3

| # | Plan | Makes | Branch |
| --- | --- | --- | --- |
| 19 | [Midway stalls and carts](agent-19-midway-carts.md) | `arcade_cabinet`, `sweet_cart`, `hoop_stall` and 4 more | `neon/final-19-midway-carts` |
| 20 | [Tables, chairs and kitchen](agent-20-tables-and-kitchen.md) | `jade_chair`, `crew_table`, `stool` and 4 more | `neon/final-20-tables-and-kitchen` |
| 21 | [Beach and lawn](agent-21-beach-and-lawn.md) | `beach_parasol`, `beach_lounger`, `beach_scope` and 6 more | `neon/final-21-beach-and-lawn` |
| 22 | [Trees and rocks](agent-22-trees-and-rocks.md) | `ftree_a`, `ftree_b`, `ftree_c` and 6 more | `neon/final-22-trees-and-rocks` |
| 23 | [Crew machines](agent-23-crew-machines.md) | `tugger`, `tugcart`, `lifttruck` and 5 more | `neon/final-23-crew-machines` |
| 24 | [What you carry](agent-24-what-you-carry.md) | `cart_pick`, `tote_pick_0`, `tote` and 7 more | `neon/final-24-what-you-carry` |
| 25 | [Wash, rest and workbench](agent-25-wash-rest-and-workbench.md) | `washer`, `dryer`, `sewbench` and 5 more | `neon/final-25-wash-rest-and-workbench` |
| 26 | [Stops and posts](agent-26-stops-and-posts.md) | `tram_stop`, `trolley_shelter`, `cycle_rack` and 4 more | `neon/final-26-stops-and-posts` |
| 27 | [Play places](agent-27-play-places.md) | `climbing_hill`, `ball_run`, `game_table` and 1 more | `neon/final-27-play-places` |

**Leave alone, they hold up:** benches, bins, lamps, clocks, signs, crags, ride vehicles, trains and ferry outside, VEYR cars, the Quintet, Gyreway, Ghoul Patrol, Mothgoo, Gloxnor, Devoura, Twinmoon steed, Madam Lining, Tanglefin, Dirt Angel and the small figures in the Vault.

## Prompt for each agent

Change the number, the branch and the file name.

```text
Work in the GitHub repository TmTvrn/esper-elfy-bopis. You are agent 10.
Read docs/plans/park/final-models/README.md, studio/README.md and docs/plans/park/final-models/agent-10-story-characters.md. Read nothing else.
Make every model in that plan in the gray work area, on the branch it names. Look at the sheet after every change. Publish each model when it looks great.
```

## For the reviewer

Go through a branch by its `sheet.webp` files. Send back what is weak, with one line on why. For what is good: take over the folder, put the model into the park, check it in its place, and leave its folder in `studio/`. Guests and crew need their poses made from the parts. Figures go in through one joint bake, `node park/tools/bakes/figures.mjs`. After guests change, check the frame rate on Steven's Mac ([#160](https://github.com/TmTvrn/esper-elfy-bopis/issues/160)).
