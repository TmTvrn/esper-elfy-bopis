# Plan checks · The Spring Arcade

Run `python3 -B verify.py` in this directory. An assertion failure blocks the refresh. See [boundaries of approval](approvals.md) before interpreting the results.

**Zero positive-area conflicts** in 11,784 same-level pairs of rooms and cores or internal fixtures. All fit their hosts. The spring reserve excludes other ground uses. Nine lift landings sit in the commons. Room allowances include fittings. No walls, supports, piping, moving bodies or invisible equipment are inferred.

| Deck | Plate m² | Rooms m² | Cores m² | Remaining m² |
|---|---:|---:|---:|---:|
| 0 | 9,080.00 | 4,806.42 | 413.08 | 3,860.50 |
| 1 | 6,822.55 | 3,180.26 | 413.08 | 3,229.21 |
| 2 | 3,686.55 | 1,320.78 | 239.32 | 2,126.45 |
| -1 | 1,600.00 | 64.00 | 249.16 | 1,286.84 |

Remaining includes aisles, the ground ring, future protection, shafts still to detail and clear separation. Count ramp decks separately.

* Spiral minimum calculated underside 4.186 m at slope changes. Inner flat chord 1.848 m. Each 6 m climb uses ten 0.6 m rises. Rail, access bridge and refuge details remain open.
* Theatre screens intercept 3,157 bypass-to-stage rays. First clear sampled turn to centre (-31, 63). S3 has a checked 2 m sweep radius and blocked end chord. Three vertical samples for Tidekeeper and Villa. See sheet 07 for limits.
* 26 [sample walks](routes.json) including closure detours. [Public](access.tsv) and [staff](staff-access.tsv) each require two reachable destinations per sample. On a 250 mm grid a centre can snap up to 500 mm. Each accepted route retains a continuous 900 mm swept radius. Add 1.25 m at the stair or exit approach. This tests one cart at a time.
* 35 public thresholds. Maximum primary 35.51 m, nearest alternative 51.62 m at worst, far-corner screen 70.01 m including straight orthogonal allowance inside each room. The allowance ignores partitions. Separate destinations can share one approach.
* 19 staff probes including the tunnel. Longest first / second approaches 45.75 / 73.91 m. Open room boundaries assumed. A long alternate or shared dead end needs fire review.
* Longest dispatch approach 34.64 m, 30.4 m excluding takeaway. From stage to freight launch only. [Stock](fixture-capacity.tsv) checks cell allocations. Three OPS legs also clear fixed fittings at 1.10 m swept radius.
* [Train](transit.md) 884.77 m on grade, maximum 6.9043%, R20.0. Run includes swept envelopes and elevated crossing. [Peak and outages](peak.md) and [lane and staffing sensitivities](service.md) report overloads separately from static geometry.

## Additional doors after the first screen

The gold dots on 03–05 and green lines on 08 add a second approach to three long rooms. The last column samples the faster of two routes on a 0.25 m grid inside the room. Measure again after racks, furniture and turn barriers. Do not count this as certified travel. [Room register](rooms.tsv) lists net areas excluding cores, with separate fixture footprints.

| Room | Extra approach | Stair | Common m | Single screen m | Two doors m |
|---|---|---|---:|---:|---:|
| R3 | (29, 54.75) | ST-NE | 33.62 | 66.31 | 55.87 |
| DIN | (-10, 11.5) | ST-SW | 31.78 | 65.01 | 52.53 |
| A3S | (-12, 11.5) | ST-SW | 28.51 | 70.01 | 52.01 |
