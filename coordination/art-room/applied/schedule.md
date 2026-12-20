# Schedule seat: placement-schedule reconcile

Scope: `docs/plans/park/spring-arcade/placement-schedule.tsv` against Steven's Art Room decisions, through Products 157. Base `claude/artroom` at 8639550e, plus Products 107-147 (main ed9e6ce2) and 148-157 (main 4819dc3e), which I read from `origin/main` only. Nothing in `coordination/art-room/` outside `applied/` was touched, no source art was deleted and no row was deleted.

Files from this seat: the schedule TSV, this note, [schedule-applied.tsv](schedule-applied.tsv) (one line per changed row, old and new values) and [schedule-proposed.tsv](schedule-proposed.tsv) (everything that needs a zone, fixture or face change, plus review flags).

## What the schedule file actually is

`placement-schedule.tsv` is **generated output**. `merch.py` writes it (and `stock.json`) from `astra-floorplan/placement-schedule.tsv` plus other tables, and I confirmed that running `python3 -B merch.py` on the base reproduces it byte for byte. Nothing reads it back: `plan.py` reads `stock.json`, and `verify.py`, `build.mjs`, the models and the game do not read the TSV. So these edits cannot move geometry, and I changed no zone, fixture or position column.

Two consequences:

1. **A rerun of `merch.py` overwrites every edit here.** The durable fix is for a plan seat to carry the retire and move lists into `merch.py` (or the Astra input). `schedule-applied.tsv` is the checklist for that.
2. `merch.py`'s own `verify()` asserts stock dispositions are exactly `claim 11 / shelf 168 / menu 25`. The TSV now has `retire 16 / shelf 152 / menu 25 / claim 11`, so a merch.py that consumed these edits would need that assertion updated. It currently does not consume them.

## What was applied

Only three non-geometry columns changed: `disposition`, `art_status` and, on stock rows, an appended note in `rationale`. 157 rows changed. Checks: the row count is 3,629, there are 204 stock rows, units total 690, and `python3 plan.py` leaves `layout.json`, `stock.json` and `palette.tsv` byte-identical (sha256 compared). `verify.py` ran once and finished normally and left `access.tsv` unchanged. I did not run `node build.mjs` or open a browser because no scene file changed.

"Retired" uses the file's existing value `retire` (already used by five scene rows). For retired stock rows the facings, behind, reserve and unit columns are left alone, so the 204 IDs / 690 units still hold. This is a marker, not a removal; the faces are still in `stock.json` until a plan seat removes them.

### 1. Retired stock rows (16, 55 units)

| Row | Zone | Evidence |
|---|---|---|
| Bloom Turbo `tulip-turbo-seed-race` | GX/W | Studio #35, Vehicles #24 |
| Swamp Club `swamp-club` | S3/W | Studio #36 |
| Loopie `loopie-charm-stand` | A1/W | Studio #38 |
| Daytide `daytide-scent-pair` | A1/E | Studio #42 |
| Drainlight `sewer-mermaid-valve-mist` | A1/E | Studio #47 |
| Furrow `juanitos-furrow` | A4/W | Studio #53, Products #115 |
| Stillgrove Ripple `relax-ripple` | A4/E | Studio #55 (name match) |
| Flock Roller `neat-and-green-flock-roller` | A4/W | Studio #59 |
| Loop Hauler `loop-hauler` | R2/W | Studio #132, Vehicles #53-54 |
| Glide Shells `gloss-garage` | R3/W | Studio #144, Vehicles #22 |
| Lunar Vine trellis kit `lunar-vine-grove` | A4/I | Products #117-118 |
| Loopwood Cycle `loopwood-cycle` | R1/W | Products #132 |
| Patchbay `patchbay` | L2/E | Studio #111 (name match to "Patchbay Synth") |
| Clink Club bracelet `clink-club-chime-bracelet` | A1/W | Studio #125 (name match) |
| Foamline `foamline` | S6/W | Studio #82 and #134 (both Foamline renders rejected) |
| Sporesip Sun `car-can` | S1/W | Products #67-68 retire the can; the vials replace it |

The last four of the name-match group (Patchbay, Clink Club, Foamline, Stillgrove Ripple) are the least certain. Steven named the renders, not the stock rows. They are listed under open questions.

### 2. Retired art rows (76)

Same value, `design file` becomes `retire`:

- **42 Studio master renders** from every explicit Studio or Vehicles `reject` in the ledger (for example Mab Stage #1, Cabinet Stage #20, Field Cart #60, Garden Eden #121, Wildflower Frequency #116, Glass Grove #114, Loop Hauler #132, Glide Shells #144, the Bluebellion, Citralore, Fireroot and Rootkind toy treatments #70-73).
- **24 pack-art rows**: 17 Products rejects from the ledger (Bluebellion Spread #5, Chromabyte Pack #8, Citralore Pack #10, Licoria Pack #22, Mintkind Pack #26, Mycobucha Pack #32, Petalfast Pack #37, Plume Shard Pack #41, Prismmilk Line #43, Rare Candy Jar #49, Red Mill Logo and Scene #51-52, Sap Soil Pack #56, Secret Menu Logo #57, Solarchew Pack #66, Sporesip Can and Flight #68-69) plus 7 from Products 107-147: Hanson Logo #114, Juanitos Logo #116, Lunar Vine Stall #118, Ponderosa Bike Works Scene #133, Spartan Logo #140, Forest Gut Logo #108 and Virelight Sign #147.
- **10 vendor work orders**: the Loopwood trail cycle order (#132) and nine that follow a retired stock row (Clink Club, Flock Roller, Daytide, Lunar Vine, Drainlight, Bloom Turbo, Furrow, Loopie, Ripple). Their link is `stock/<key>`, matching how `merch.py` already makes work orders follow their sale point.

Only the render named in the verdict is retired. Where the product survives under a different design the stock row stays: Chromabyte, Licoria, Mintkind, Bluebellion, Citralore, Solarchew, Plume Shard and the rest keep their stock rows, only the rejected art row is retired. Masters #15, #63, #64, #95, #127 and Products #40 are **not** retired because the ledger flags them as unconfirmed or inferred.

### 3. Tags on food and SipZip rows (no zone change)

66 stock rows carry an `art_status` tag and a note in `rationale`, with `disposition`, zone and fixture unchanged:

- 48 `Pantry Row (pending plan seat)`: all 38 S1 Star Post food rows (including Solarchew, Sunpogo, Sporesip, Curlcrop and Sweet Mycelia, minus the retired can) and 10 packaged L4 rows.
- 1 `Pantry Row hold`: Brightseed Drops (Studio #87 trashed its art).
- 14 `burger place (stays at L4)`: the six Melt House cups (Melt Cup and Ring Cup), House Stack, Crunch Double, Twist Fries, Loaded Twists, Cloud Fizz, Blue Pop, Jelly Milk and Jelly Pudding.
- 3 `SipZip water bottle: A4 trail wall + Pantry Row (pending plan seat)`: Cobalt Straw, Fuchsia Sip, Lime Loop.
- Sporesip Sun (`car-can`) is counted in the 66 and also retired above.

## What is proposed (needs a plan seat)

See [schedule-proposed.tsv](schedule-proposed.tsv): 120 lines, each with key, current values, proposed values, reason and reference.

- **53 `move-zone`**: 47 Pantry Row rows plus Brightseed hold, the 3 SipZip bottles, Glass Grove to jewelry and accessories (Products #111; proposed A1, alternative Vinyl Vault) and Asphalt Jelly to the goo area (Products #155; proposed S3). 23 more `move-zone (follows)` lines list vendor work orders that follow a moving stock row (`merch.py` does this itself).
- **16 `retire-followup`**: one per retired stock row, giving its facings, behind, reserve and unit counts so the plan seat can decide whether the ID leaves the inventory and the game.
- **28 `review`**: flags, no proposed value (below).

Pantry Row needs a zone code in `plan.py`/`merch.py` before the 47 rows can be homed. It is built in `art-products.mjs` at level 1, x -26.2 to -17.7, z 12.4 to 16.6. I invented no code.

SipZip fit: the three bottles are 500 mm wide with pitch about 1.08 m each, so they need about 3.2 m. A4/W is full (its last face ends at 9.91 of 10 m). Furrow, Flock Roller and Glass Grove leaving A4/W free roughly 1.3 m in scattered gaps, which is not enough by itself. A4/I or A4/E may be needed, or a second tower. The second facing at Pantry Row is not a row in the schedule model at all.

## Flagged, deliberately not retired

- **Field Cart (`hanson-field-cart`).** Products #113 keeps a different render and develops it for the dock; Studio #60 stays rejected. Only the Studio #60 master row is retired. The stock row stays on A4/W and may belong with the dock vehicles.
- **Garden Eden.** Held under a new name (Products #109-110). The Studio #121 render is retired; the stock row, vendor row and logo rows are not.
- **Wildflower Frequency (`ribbon-vase`).** The Studio #116 render is retired, but Products #148 develops a new Sound vase and #149-150 keep the logo and scene, so the shelf row may still be right.
- **Turning Tree (`yard-solutions-turning-tree`).** #151 retires that render and keeps the Studio #120 bonsai; #152 takes only the tree silhouette as landscaping and drops the branding. The stock row is ambiguous, so I left it.
- **Drifting Terrace (`noahs-ark-terrace`)** becomes full-size landscaping (#121-122), probably leaving the shelf.
- **Fuzzy Theory plush.** Three Fuzzy Theory renders are rejected (Studio #81, #147, #149), but the ledger files them under snacks and the stock row is a plush. Master rows retired, stock row left.
- **Balance Tree #144 (open), Root & Rising #137-138 (held), Static Bloom, blinkcase, Rootlight (salvage), Pod Guard (Seed Duty kept).**
- **Glass Grove and Curlcrop** are proposals, not applied (zone changes). Curlcrop `express-curl` is already in the Pantry Row list.
- **Packier, Ravine Club, Mudberry and ZipZap Camp** are already in A4 and need no change (Products #119-120, #126-128, #134-136, #153-154).
- **Traildeck (#143).** The audio is uncertain and the scene also hosts the kept Dirt Angel #14, so `visit-traildeck` is untouched.

## Open questions for Steven

1. **Name-match retirements.** Retire the stock rows Stillgrove Ripple, Patchbay, Clink Club bracelet and Foamline, or only their renders? I retired the rows because every render of each was rejected.
2. **Fuzzy Theory plush.** Retire the plush with its three rejected renders, or are they a different product?
3. **Wildflower Frequency.** Is the stock row now the Sound vase (#148), or does it go?
4. **Turning Tree and Drifting Terrace.** Do the stock rows stay, become landscaping, or leave?
5. **Retired IDs and counts.** Retiring leaves the 204 IDs / 690 units / 10,171 play money untouched. Do the retired IDs (16 rows, 55 units) leave the game inventory, or stay as shop stock?
6. **SipZip room.** A4/W has no free 3.2 m. Which run should hold the three bottles?
7. **Glass Grove.** A1 charm bar or the Vinyl Vault jewelry case?
8. **Burger place name.** The rows still say Sprout Riot (PETALSTACK is proposed in burger.md). Names must match the inventory, so the rename waits for Steven.
9. **Unconfirmed rejects** not applied: Studio #15, #63, #64, #95, #127 and Products #40.
10. **Sporesip units.** The retired can leaves 2 units; do they go to the vial rows?
11. **Who carries these into `merch.py`?** Otherwise the next regeneration silently reverts everything here.
