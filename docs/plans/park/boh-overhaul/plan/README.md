# Plan seat: freight basin, utilidor, crew rooms

Branch `claude/boh-plan`. Changes `spring-arcade/plan.py`, `layout.json`, `verify.py`, `access.tsv` (and the generated `palette.tsv`). `python3 -B verify.py` passes (61 rooms, 37,143 disjoint pairs, every room reachable). The 3,629 / 204 / 690 schedule files and every guest-side room and item are unchanged (diffed against 514374e7).

Guide sections: "A shift worth working" and "Follow a carton" (brief), §11 ground, §15 hiding the machinery (utilidor), §2 squeeze and reveal (niches and plaza as stops).

## 1. Freight basin and quay (data other seats can rely on)

`layout.json` `site` now carries three entries, `(x0,x1,z0,z1)`: `Basin (-150,-114,80,112)`, `Quay (-114,-112,80,84)` (the 2 x 4 m link that meets the Apron at x -112) and `Shore (-150,-114,75,80)` (a 5 m shore walk joining the Freight road to both). A new top-level `boh` block repeats ANCHOR (`basin, basinQuay, hover, water, hull`) plus `surface -0.6`. `verify.py` parses `boh.mjs` and fails if ANCHOR and plan.py disagree. It also checks:
- the basin overlaps no other site area;
- it is more than 10 m from the track;
- terrain bands clear it;
- the water-landed hull has 4 m of open water on every side;
- the hover hull stays over the apron.

**model.mjs change for the integrator** (shell seat owns the file): `model-basin.patch` in this folder applies as is (`git apply`). It does four things:
1. Splits the two ground slabs around `D.site.Basin` so the water at y -0.6 is not buried under the y -0.1 ground.
2. Skips the Basin pad in the site loop, so it is not paved.
3. Starts the north hedge row at i = 11. Plants i < 11 stand inside the basin (x -137 to -114, z about 88).
4. Makes `crest()` return for level B (see the note on level B rooms below).

The terrain hills and the 76-spire ring never reach the basin (verify asserts a gap of at least a quarter of each hill's radius).

**Flag for tanglefin / look seats:** the hover pose `[-91,18,70]` puts the hull (x -104 to -78, z 63.5 to 76.5, y 12.5 to 23.5) inside the train envelope. The track crosses the apron diagonally at y 10.6 to 11.8 (94 points) and its car envelope tops out at 15.5. verify prints `NOTE ... raise hover to y >= 21.5`. Use y 22 or more, or lift only the hull and keep the tentacle tips on the apron.

## 2. Underway as a utilidor (all level B, y -4.5, rooms 4 m tall)

Floor plates added to `floors.B`: `[-34,9,68,2]`, `[-38,55,78,2]`, `[-17,43,10,4]`, `[13,43,10,4]`, `[-70,17,22,24]`, `[-38,28,10,12]`, `[-53,50,15,14]`, `[0,18,6,5.2]`, `[-14,57,6,5.2]`, `[24,57,6,5.2]`. The B plate grows from 2,264 to 3,525.6 m².

Lane paint (non-solid items, drawn by model.mjs as floor pads in the palette accent; verify proves each is inside the slab and clear of every solid, room and shaft):

| Corridor | Tugger lane 3 m (k `lane`, p `TUG`) | Walk lane 1.8 m (p `WALK`) | Sector stripe 0.25 m (k `stripe`) |
| --- | --- | --- | --- |
| South, now z 9 to 18 | x -38..38, z 9..12 (south of the lift islands, whose doors face it) | x -38..38, z 16.2..18 | `SECS` amber, z 12.1 |
| North, now z 47 to 57 | x -35.5..35.5, z 51.8..54.8 | x -35.5..35.5, z 55.2..57 | `SECN` magenta, z 54.9 |
| West (new) | x -70..-48, z 24..27 | x -70..-48, z 28..29.8 | `SECW` teal, z 27.2 |

The spine (x -48..-38) has WL-W at z 16.5 to 19.5 and the OPS lifts at x -44.15..-40.35, z 40.3 to 48.9 in its width, so it has no straight 3 m lane. Tuggers jog east of WL-W and west of the OPS lifts. That is left to the underway seat's drawing.

New B rooms (all rooms are in `layout.json`, so model.mjs draws pad, fascia, sign and lid for them):

| Room | [x,z,w,d] | Notes |
| --- | --- | --- |
| LAUN Laundry | [-70,31,6.4,10] | washers, dryers, folding table; palette CREW |
| MAINT Maintenance | [-59.4,31,11.4,10] | two benches, parts wall, a machine; palette WORK |
| PLAZ Utilidor plaza | [-48,28.3,20,11.5] | spine bulge east to x -28; crew desk, two planters, a bench. West utilidor, spine and plaza meet here |
| NICHE1 Break niche | [0,18.2,6,4.8] | south corridor, north side |
| NICHE2 Break niche | [-14,57.2,6,4.8] | north corridor, north side |
| NICHE3 Break niche | [24,57.2,6,4.8] | north corridor, north side |

Each niche has two benches against the back wall and two planters (2 m aisle).

A tugger depot (six charging berths, `park` pads, palette CREW) sits at x -69.4..-56, z 18..23.6 on the south side of the west corridor.

Palettes added: `BRIEF`, `TUG`, `WALK`, `SECW`, `SECS`, `SECN`. Rooms on level B use only `WORK` or `CREW` palettes (see below).

**Level B rooms and `crest()`:** model.mjs `crest()` assumes the next deck is 6 m above the room, which is wrong for B. A B room with any other palette would grow a crest through the Station floor. The B rooms use `WORK` or `CREW`, which `crest()` already skips. The patch's `level==='B'` guard makes this safe to relax later.

## 3. Crew rooms and links

Follows the crew seat's request: HUSH, its three pods, PLAY, PERF and the eight CAFE tables stay where they are. The planted quiet lounge lives inside HUSH, in the freed space (`layout.json` `zones.lounge [-65.5,6,13,12]`), and crew.mjs dresses it.

| Room | Before | After |
| --- | --- | --- |
| CAFE (Loop) | [-52.5,0,12.5,11.5] | **[-52.5,0,12.5,16.3]**, covering the crew seat's annex strip z 11.5..16.3; WL-W (z 16.5) and the crew stair door at (-41,4.5) stay clear |
| DOCK (Station) | [-65,56,21,28] | **[-65,60,21,24]**, because the two freight lifts needed the strip z 56..60 |
| BRIEF Team briefing (Station, new) | none | [-65.5,44,8.5,11.5], next to Clock in and the stair ST-CN; radio charging wall, 6 benches, a briefing board |
| LAUN, MAINT | none | on level B, above |

DOCK items moved: the three inspection `prep` counters are now `[-64+6.6*i, 61, 4.6, 3.4]` (they were `[.., 57, 5, 4]`). **Shell seat:** the DOCK walls must start at z 60. The lift tower at z 56 to 60 (x -51.8 to -44.6) is a separate 4 m volume on the dock's south face.

New shafts:
- `FL-DK0 [-51.8,56.2,3.4,3.6]` and `FL-DK1 [-48,56.2,3.4,3.6]` at Station and B, with doors facing south onto the 2.8 m aisle north of stock control. They reach a new B lobby `[-53,50,15,14]`.
- `CREW` lift `[-63,31,3.4,3.6]` is now also at B. It lands on the west utilidor, opposite the laundry and maintenance rooms. Clock in, lockers, briefing and games get a quick way down.

verify.py asserts that every crew room is within 15 m of a lift or stair that reaches the Underway, and that PLAY is at least 18 m from the sleepers. HUSH and CAFE share a wall; the crew seat's baffle at x -52.62 is the buffer.

## For the integrator

- **viewer.mjs `roomKitchen`** (camera at [-41.2,7.65,3]) is still valid, because CAFE has not moved. Nothing else in viewer.mjs moves.
- Apply `model-basin.patch`, then raise ANCHOR.hover y (see section 1).
- Props anywhere in `x < -40` at B (new) and the DOCK footprint need checking against the coordinates above. Nothing else in the existing scene moved.

## Open ideas

- Add a second tugger loop through the plaza (a turntable) once the underway seat draws the spine.
- A stair link from the freight lobby up into the dock for pedestrians (the lifts are the only way today).
- Colour-code ceilings per sector (teal west, amber south, magenta north) to match the stripes.
