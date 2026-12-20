# Plan seat: bring stock geometry in line with Steven's Art Room decisions

Branch `claude/art-plan`, from `origin/claude/artroom` 12f18693. Nothing in `coordination/art-room/` outside `applied/` was touched, no source art was deleted and no row was deleted from the schedule. Files changed, all in `docs/plans/park/spring-arcade/`: `merch.py`, `art-room-decisions.tsv`, `plan.py`, and the regenerated `stock.json` and `placement-schedule.tsv`. `layout.json`, `palette.tsv` and `access.tsv` come out byte-identical (see below). Screenshots: [plan/](plan/).

## BLOCKER: one line in fittings.mjs (not mine, not edited)

`fittings.mjs` line 453 hard-codes the face manifest: `if(runs!==75||count!==1177)throw Error('Stock manifest mismatch')`. This branch draws 71 fewer shelf faces (14 retired + 57 moved to art-rendered fixtures), so the page throws on load until the constant is changed:

```
- if(runs!==75||count!==1177)throw Error('Stock manifest mismatch')
+ if(runs!==75||count!==1106)throw Error('Stock manifest mismatch')
```

The run count stays 75 (art-rendered fixtures emit no run). I was told not to edit `fittings.mjs`, so I left it. To check that this is the only problem I built a scratch copy outside the repo with that one constant changed: `node build.mjs` succeeded and the page loaded once with 0 page errors. **Whoever owns `fittings.mjs` must land that change together with this branch**, otherwise `Sixth-Berth.html` shows a blank study. No other change to `fittings.mjs` is needed: because `plan.py` no longer emits a `run` for an art-rendered fixture, `shelve()` never sees one, so the "one-line skip" is not required.

## Representation

`stock.json` stays keyed by zone, each zone a list of fixtures. A fixture with `"art": "<module and location>"` is **art-rendered**: an art module already draws that display, so the fixture holds inventory faces (`{key, n, art:true}`, no geometry) and nothing else.

- `merch.py` `ART_FIXTURES` defines four, all envelope-only and not in any room footprint: `PR/W` Pantry Row (zone `PR`, no room in plan.py), `A1/J` the Opal Atelier jewelry counter, `S3/G` the goo Asphalt Jelly case, `A4/S` the SipZip tower on the High Orchard trail wall.
- `plan.py` skips any fixture with `art` before it looks up the room, so zone `PR` needs no room and no `run` solid is created. This is why `layout.json` is unchanged and there is no new collider anywhere.
- Placement still runs first and is untouched, so every other face keeps its exact position (checked: 0 geometry changes among surviving faces). Removed faces leave gaps. `merch.py relocate()` then drops faces and moves rows. Rules live in `merch.py` (`ART_MOVES`, `relocate`) and in `art-room-decisions.tsv` (verdict, art status and notes; its "(pending plan seat)" markers are now "(placed)").
- `verify()` in `merch.py` now allows retired rows to sit at zero placed units, skips art-rendered fixtures in the geometry and depth checks, and asserts the new dispositions.

## Changes and counts

| | Before | After | Why |
|---|---|---|---|
| Stock IDs | 204 | **204** | No ID leaves `placement-schedule.tsv` or `stock.json`. |
| `capacity_units` | 690 | **690** | Inventory and the game's 10,171 play money untouched. |
| Placed units (facings + behind + reserve) | 690 | **640** | The 14 retired rows keep their 50 units in `capacity_units` but place none. |
| Facings / behind / reserve | 304 / 82 / 304 | **289 / 73 / 278** | 14 retired rows zeroed (-26 / -9 / -15, the 50 units), 11 ex-menu cards gained one facing taken from reserve (+11 / 0 / -11). |
| Stock dispositions | shelf 152, menu 25, claim 11, retire 16 | **shelf 165, menu 14, claim 11, retire 14** | 2 reversals (+2 shelf, -2 retire), 11 menu cards became Pantry Row shelf products. |
| Stock faces drawn (fittings) | 1,177 on 75 runs | **1,106 on 75 runs** | -14 retired, -57 moved to art-rendered fixtures. |
| Runs in `stock.json` | 75 | 79 | +4 art-rendered fixtures; zones 25 -> 26 (`PR`). |
| `layout.json` | n/a | **byte-identical** | Art fixtures emit no `run`; surviving runs did not change. No diff. |
| Online lanes | OPS 154, closed 25, host 25 | OPS 152, closed 38, host 14 | Retired rows are `closed`; the 11 ex-menu cards are now OPS stock (OPS lanes 208 -> 242 units, max lane end still 3,340 mm). |

Schedule diff (placement-schedule.tsv): 192 rows differ out of 3,629 (166 stock, 25 vendor work orders that follow their sale point, 1 scene row, `visit-cradle` L6 to A1). No row added or removed.

### 1. Hidden L4/W food faces and Pantry Row

- **L4/W menu wall: 19 faces to 8.** The 11 night and spoon cards (`night-nutricoven-embercup`, `night-wildcell-brightseed`, `night-moonmilk-night-shakes`, `night-icespore-nectar`, `night-petalfast-kiosk`, `spoon-bluebellion`, `spoon-bluebellion-sugar`, `spoon-rootkind`, `spoon-fireroot`, `spoon-citralore`, `spoon-sap-soil`) leave the wall. What stays is the 3 Melt Cup, 3 Ring Cup and 2 House Stack / Crunch Double cards (plus the L4/I and L4/E faces). The foodpolish note said 12 faces; the decisions file counts 11 because Steven's verdicts keep the Ring Cups (Melt House) at L4. Brightseed Drops is a Pantry Row hold (its art was trashed, Studio #87) and moves with the rest.
- **Pantry Row** is zone `PR`, fixture `PR/W` (art-rendered by `art-products.mjs` and `art-snacks.mjs`, level 1, x -26.2..-17.7, z 12.4..19.0). 48 stock rows move there: 37 from S1 (Quantum Cookies, Licoria, the Void Snacks, Sunpogo, Tideglass, Sporesip vials, Bloom Tonic, Cap Fizz, Prismmilk, express snacks, Prismelt, Ghost Cream and so on) and the 11 L4 cards above. The 11 L4 cards were menu cards (facings 0, kitchen-hosted); as packaged Pantry Row products they are now `shelf` with 1 facing and the rest in OPS reserve. Their `whd_mm` still holds the old 260x330x20 menu-card size, so the Pantry Row art needs their pack size.
- Work orders (25 vendor rows) follow their stock row to `PR`/`A1`.

### 2. Retired stock (14 rows, 50 units)

IDs stay in `stock.json`, the schedule and the inventory. Faces are removed, fixture is `off floor`, facings, behind, reserve and positions are 0 or `-`, `capacity_units` is unchanged, online is `closed` and none takes an OPS lane. Retired: Bloom Turbo, Swamp Club, Loopie, Daytide, Drainlight, Furrow, Flock Roller, Loop Hauler, Glide Shells, Lunar Vine kit, Loopwood Cycle, Patchbay, Clink Club bracelet, Sporesip Sun (`car-can`).

### 3. Zone moves (art-rendered where the display is already drawn)

| Row | From | To | Fixture | Drawn by |
|---|---|---|---|---|
| Dawn, Tide, Dusk Prism | L6/E | A1 | `A1/J` | `art-jewelry2.mjs` Calyx Crystal Cradle (x 39.1..40.0, z 28.9..33.4, level 2) |
| Glass Grove light tree | A4/W | A1 | `A1/J` | `art-jewelry2.mjs` bay A |
| **Plume Shard** (my addition, see below) | S5/W | A1 | `A1/J` | `art-jewelry.mjs` spinner |
| Asphalt Jelly | S6/I | S3 | `S3/G` | `art-goo.mjs` case (x -29.9, z 27..32) |
| Cobalt Straw, Fuchsia Sip, Lime Loop (SipZip) | S7 | A4 | `A4/S` | `art-products.mjs` `sipzip()` tower beside the Canyon Daypack |

The SipZip rows are A4-assigned with a secondary note (second tower at the Pantry Row east end, `art-products.mjs`, at the end of the row's rationale). The old note said A4/W had no free 3.2 m; the tower is its own fixture, so that no longer matters. `visit-cradle` (scene) moved L6 to A1 too, so the Calyx Orbit demo and the prisms share a section. Calyx Dawn/Tide/Dusk leave L6/E with one face left there, which now has gaps.

**Plume Shard is an addition.** It was not in the brief's list, but Steven said "The plume shard should be with the calyx and the wands", and `art-jewelry.mjs` already draws the spinner in the Atelier. Revert by deleting `'plume-shard': 'A1/J'` from `ART_MOVES` in `merch.py` and rerunning.

### 4. Reversals and pending

- **Foamline** back to `shelf`, art status "kept · Products #169-170 (goo foam blaster)". It stays at S6/W (its face is back) because no goo-area blaster is drawn yet; move it to an `S3` art-rendered fixture when the goo seat draws one. The Foamline master renders (#82, #134) stay retired.
- **Stillgrove Ripple** back to `shelf` (held element, #177) at A4/E, plus its vendor work order (`toys/relax-ripple`) is no longer retired. Studio #55 render stays retired.
- **Still pending for Steven, unchanged:** Patchbay and Clink Club bracelet stay retired as before (their rows now carry "Pending Steven: name-match retirement, stock not named."). The Fuzzy Theory plush stock row is untouched (its three renders are retired, the plush is not).

## Checks

- `python3 -B merch.py`, `python3 -B plan.py` and `python3 -B verify.py` all pass (61 of 61 rooms connected, `access.tsv` unchanged). Rerunning merch.py and plan.py is idempotent (sha256 compared).
- `node build.mjs` succeeded on the branch. The branch build throws "Stock manifest mismatch" until the `fittings.mjs` line above is changed (expected, see top). The scratch copy with that line changed loaded once with 0 page errors.
- `npm --prefix game test` was **not** run: grep shows nothing under `game/` reads `stock.json`, `placement-schedule.tsv` or `spring-arcade/` (the game reads the vendor inventory).
- Screenshots (same camera): the Sky Canteen L4/W wall from the kitchen end, [before](plan/before-l4a.jpg) / [after](plan/after-l4a.jpg), and from the north, [before](plan/before-l4b.jpg) / [after](plan/after-l4b.jpg). The change is subtle by design: the removed night and spoon cards were the small colour cards behind the griddle and the Melt House board. The after shots come from the scratch build with the manifest constant changed.

## Flags for Steven and the next seats

1. **fittings.mjs manifest** (top). One line, must land with this branch.
2. **Checkout posts still list the 37 S1 food rows.** `docs/plans/park/checkout.tsv`, `tills.md` and `check-tills.mjs` describe those products in the S1 post cells, and `merch.py` still checks their unit counts there. The geometry now has them at Pantry Row and S1/W drops from 44 faces to 6, so the Star Post cold wall is mostly empty. A checkout seat has to decide whether the pickup posts follow Pantry Row. `post_slot` on those rows is left as is.
3. **Gaps are left on purpose.** Removed faces leave empty spans on S1/W, L4/W (x 1.98..4.98), L6/E, A1, A4, S3, S5 and others so no other face moved. A later pass can compact or fill them.
4. **Retired units.** Retired rows keep `capacity_units` but place none. If Steven wants them out of the game inventory (open question 5 in schedule.md), that is the inventory file, not these tables.
5. **Pending name-match retirements:** Patchbay, Clink Club bracelet, Fuzzy Theory plush.
6. **Pantry Row pack sizes.** The 11 ex-menu rows still carry menu-card dimensions.
7. **Tangy and other brand names** are not touched here.
