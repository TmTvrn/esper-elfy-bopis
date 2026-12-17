# Jawbox Theater: freestanding site review (Claude, round 3)

Read-only review. Shortlist built on `codex/wonder-shift` eba82d8 (shift4). Live check on d9d0ba8 (shift7, port 5207).
Tags: **[V]** verified (file:line or tool output), **[P]** proposal.

## Envelope and method
- Envelope: 3.800 W × 4.543 H × 1.478 D. The shutter front reaches no more than 1.1136 m in front of the back on frames 1–120, so walkway intrusion is 0 **[V]** (Neon `metrics.json` 150–156, `concept_r2.md` §2).
- Search: every level, 0.25 m grid, four facings. I used a 3.8 × 1.48 m case, a 3.8 × 2.5 m zone for a family of four with a cart, and a clear aisle of at least 1.5 m behind them. Scripts: `scratchpad/jaw/site5.mjs`, `sight.mjs` **[V]**.
- Excluded areas: solids from `buildFloor()`; the front doors and the Lantern and freight landings; the till and queues; the pickup and Stage 03 fronts; both `shopperFlow` circuits (≥ 0.9 m); both outcomes of the order 4472 race from the planner (≥ 0.9 m); department fronts (4.5 m); rear-wall and side-wall fronts (4.7 m); tour stops (1 m); and the Wander Stage audience **[V]**.
- Sightline exclusion: a site fails if it stands inside 9 m of the front of any bay, wall or rear display **[V]**.
- Step-free corridors: the lift-access test checks a step-free route on L1 through (-11.61, 27.5) and (-11.61, 4.68) (`tools/lift-access.test.mjs:51-61`, cart half-sizes 0.35 × 0.60 at :12). I added it as a keep-out after my first L1 pick failed it **[V]**.
- Test harness: a scratch copy of display-lab (`scratchpad/jtest`) gets one extra `solid()` call after `plan.js:127`. shift4 is untouched **[V]**.
- Baseline is 293/294. The one failure, `media/scenes/023.jpg` in originals.test, also fails in shift4, so it was there before **[V]**.

## Rejected
- **Cabinet 13 forecourt** (L1, x -15.3..-11.5, z 25.5..26.98, facing -z). It fails `lift-access` ("Jawbox Theater blocks -11.61,27.5"). It also moves the Snap Caps tour stop (`endcaps.js:32`) from x -15.31 to -11.25, which fails the tour walk **[V]**.
- **Neon's stop** (x -25.6, z 45.98) is the Split Grins wall (`cabinet-wall.js:184`) **[V]**.
- **L1 west-rear corner** (around x -26, z 34): this is the Signal Club viewing aisle **[V]**.
- **L2 by Midnight Market**: every candidate there blocks the Tiny Batch rear display or the Afterlight wall **[V]**.

## Shortlist (all pass the lab tests 293/294 with the solid added; race route length is unchanged)
In every case the order 4472 planner path stays at 226.56 m (shelf) and 248.69 m (reserve), the same as without the Jawbox **[V]** (`racelen.mjs`).
The route-sweep minimum clearance is unchanged on all 22 rows **[V]**.

| | A. Loop picnic balcony "theater box" | B. Attic rear | C. Wheel plaza west |
|---|---|---|---|
| Case | L1, x -10.4..-6.6, z 0.17..1.65 | L2, x -15.9..-12.1, z 31.27..32.75 | L0, x -9.15..-5.35, z 27.5..28.98 |
| Faces | +z, toward the atrium and wheel | +z, toward the Soft Studio aisle | -z, toward the wheel |
| Clear depth in front | 4.28 m to the rail (family 2.5 m + aisle 1.78 m). The step-free line z 4.68 ± 0.35 clears the family zone by 0.18 m | 2.5 m family + 1.5 m aisle, then the Pearl lockets stop at 4.3 m | 2.5 m family + 1.5 m aisle. The checkout carts are 9.3 m away |
| Race distance | 12.4 m (the race never uses the L1 front) | 4.5 m from the L2 diagonal | 16.4 m |
| Marquee seen from | 46 m away (L1 rear east). West balcony 13 m. Hidden from the terrace by the wheel and from the lift apron by the picnic booth (render 1c) | 15 m maximum. Midnight Market and the Puzzle aisle are blocked | 30 m maximum. Hidden from the entrance by the wheel |
| Nearest department | 33 Bit Parade, Chimepuff Picnic. Cabinet 13 is 30 m down the step-free west balcony | 45 Puzzle Palace, 08 Palace Charms. Midnight Market is 11.6 m away | 15 Crafts, 29 Little Inventors, Wander Stage |
| Cost | It covers the Loop facade window (render 1b) | Short sightline, a crowded corner of three stops | It hides the Noise Parade display behind it (render 3) and most of the Crafts face from the plaza |

Images are at cart eye in `scratchpad/r3/`: `jawbox-1`, `1b` and `1c` (gray) for A, `jawbox-2` for B, `jawbox-3` for C and `jawbox-cf` for the aisle by the Court of Fools.

## Cast (do not duplicate Split Grins)
- Almost all Cabinet 13 and Midnight Cabinet roster models already live at the `cabinet` stop (toy-homes ledger) **[V]**.
- I simulated adding cast to a new `jawbox` site. Adding `countess_carbuncle`, `dribble` or `murmur` throws "Review primary shelf … cabinet, jawbox" **[V]** (`jaw/homesim.mjs`).
- The unplaced roster "hold" figures are different. **Arcwick** (`spike_heart`: "needs a supporting cradle"), **Lachrymose** (`oil_saint`: "needs a wide frame above") and **Gristlegun** (`bone_cannon`) are each moved from open to placed. Repeated stays at 155 and crossLine at 27 **[V]**.
- A proscenium stage and turntable provide the cradle and the frame these three were held for **[P]**. They have reference JPGs only and no GLB yet **[V]**, so they would need modelling.

## Recommendation (before the live commit)
- Before the live commit I would have picked A. It has the longest marquee sightline, no effect on the race and full clearance for families and carts.
- Its theme is weaker, and it covers a facade window. Codex's aisle by the Court of Fools beats A on theme: it sits on the "Teeth after dark" walk, Split Grins → Jawbox → Court of Fools **[V]** (`tour.js:67`).
- Sketch for A, not applied **[P]**: add `floor/jawbox.js` as `export function jawboxTheater(ctx){const k=featureKit(ctx,{name:'Cabinet 13 • Jawbox Theater',dept:20,level:1,x:-8.5,z:0.17,ry:0,width:3.8});k.foot(0,.739,3.8,1.478,4.543)}`, then call `jawboxTheater(ctx)` after `mineralCase(ctx)` at `stock.js:141`. This follows the `mineral-case.js` pattern. Load the open GLB in `play.js`.

## Live at d9d0ba8: agree on the site, with two specific problems
Placement: L1, x -16.8, z 29.35, ry 0 (`jawbox-site.js:6-10`). The solid is x -18.7..-14.9, z 29.35..30.83, height to 9.943 (`plan.js:135-141`) **[V]**.
- **Shutter**: the solid's depth is the full 1.478 m, and the sweep stays inside it at 1.1136 or less **[V]**.
- **Clearances** **[V]** (`jaw/live.mjs`):
  - 2.23 m is the corner gap from the north-west corner to the Consoles endcap (dx 2.03, dz 0.92).
  - 4.09 m in front to the Collectors face, 2.84 m behind to Pocket Pixels, 7.14 m to the west and 8.07 m to the east.
- **Is 2.23 m enough?** No, not for a cart plus a stopped family. It is enough for one cart to pass one standing shopper.
  - A moving cart needs about 0.7 m plus 0.1 m margin. The jawbox-site.test circuit uses a pivot radius of 0.70 + 0.1 (`:59`).
  - A family of four stopped with a cart parked alongside needs at least 1.2–1.5 m.
  - So cart plus stopped family needs about 2.3–2.7 m **[P]**.
  - At a corner nobody faces the stage, so this only matters if families queue there.
- **Viewing zone: the real problem.**
  - The Jawbox stop is at (-16.8, 34.5) (`tour.js:43`, z + 5.15), 3.67 m from the lip. That puts it inside the 09 Consoles zone (x ≤ -16.60) and the 20 Collectors zone (z ≥ 31.50), 0.5–1.0 m from the Collectors corner **[V]**.
  - The 4.09 m strip carries three things: the Jawbox audience facing -z, the Court of Fools audience at (-14, 32.11) facing +z, and the circuit leg at z 31.88.
  - A 2.5 m family zone ends at z 33.33, across the circuit lane and level with the Court stop. Only single-row audiences fit **[V/P]**.
- **Sightline**: the full marquee and base are in frame from the stop (jawbox-site.test passes, render `r3/jawbox-live.png`) **[V]**.
  - Head-on sight distance is at most 3.6 m. The marquee faces Collectors 4.09 m away.
  - Longer views are oblique only: 6.2 m from the step-free corner, 28.8 m from the L1 rear aisle. From Split Grins it is blocked by Consoles **[V]** (`jaw/sight7.mjs`).
- **Court of Fools occlusion is mild** **[V]** (`jaw/occ7.mjs`): from the west balcony at z 14 it drops from 83 % to 71 %, at z 20 from 100 % to 88 %, and at the step-free corner it stays at 100 %.
- **Time trial and carts** **[V]**: `recheck.mjs --only route,timed` gives 42 rows and 0 failing. The plannerPath is 223.156 m, the race 44 s, threeStop 18.483 s and shopperFlow 22 services.
  - The planner path is identical with and without the Jawbox solid (226.56 / 248.69 m).
  - The shift7 suite passes 349/350, and the one failure is the same `023.jpg` failure as before.
- **Cast**: toy-homes at shift7 has no Jawbox ledger entry. The Third Voice is a prop, so the counts cannot change **[V]**. Two duplications remain:
  1. The GLB keeps `Stock_SplitGrins_Boxes`: 4 of the 12 cartons are the green Split Grins carton in `jawbox-live.png`. `jawbox.js:15` removes only `HeroStandin_*` **[V]**. This duplicates Split Grins stock.
  2. `third-voice.js:2-3` studies Triplicant (311) and Rattlecage (261), whose recorded home is Shadow Show (marionettes, L2), and the gown of Madame Devoura (80), who is on the Split Grins wall. toy-homes cannot see this borrowing **[V]**.
- **Asks** **[P]**:
  - (a) Hide or retexture `Stock_SplitGrins_Boxes`. Cartons for Arcwick, Lachrymose or Gristlegun add no repeat.
  - (b) Move the stage 0.6 m toward Pocket Pixels (z 28.75). That leaves 2.24 m behind and widens the front strip to 4.69 m for both audiences, then the jawbox-site circuit has to be rerun. I tested z 28.75 only at x -15.9..-12.1, which passed 293/294.
  - (c) Or keep z and move the Jawbox stop to about 2.6 m from the lip, so it falls outside the Consoles zone.

## Tested move (dd5a7ae, scratch worktree `scratchpad/jawwt`)
Pick: **A**, move the stage 0.6 m south. The diff is `coordination/claude/round-3/jawbox.patch` and is not applied to any branch.

| | Live dd5a7ae (z 29.35) | **A: stage z 28.75** | B: stop 2.6 m from the lip |
|---|---|---|---|
| Corner gap to Consoles / tightest gap | 2.23 m | 2.54 m. The tightest gap is now behind the stage: 2.24 m to Pocket Pixels | 2.23 m |
| Front strip (lip to Collectors) | 4.09 m | **4.69 m** | 4.09 m |
| Head-on distance at the stop | 3.67 m | 3.67 m (the stop moves with the stage) | 2.60 m |
| `node --test tools/*.test.mjs` | — | **362/363** | 361/363. `jawbox-site` "full marquee and base" fails: "clipped at eye 0.95" |
| recheck route,timed,family vs baseline-d9d0ba8 | — | no regressions | no regressions |
| shopperFlow | — | 22 services, lanes 10/12 | same |

Notes on the table **[V]**:
- The one suite failure in A, and the second failure in B, is the `023.jpg` failure that was already there.
- recheck shows "no regressions" with 0 changed rows that actually ran; every printed row is a group outside `--only`. Values: plannerPath 223.156 m, race 44 s, threeStop 18.483 s, every family row passes, shopperFlow services180 = 22 (lanes 10/12). `route.B1r.cart` −0.059 against the column fails in the baseline too.
- The shopperFlow circuits are on L0, so the L1 stage cannot reach them.

**Stopped family with cart.** I used footprints from `walk-cart-test.md`: four 0.50 m visitors in a row at the stop, plus the family cart (1.531 × 0.809 m, 2.03 m long with the pusher) and a 0.40 × 0.55 m case. A store cart passes if it has a lane of at least 0.80 m (0.60 m wide plus 0.10 m each side) **[V]** (`jaw/famfit.mjs`).
- **A**:
  - Cart parked in front of the family: the family fits, a cart passes on the stage side in a 2.61 m lane, and the far-side lane is 0.77 m (no).
  - Cart parked behind: it overlaps the Collectors corner.
- **B**: both arrangements fit.
  - Cart in front: lanes of 1.54 m on the stage side and 1.24 m on the far side, so a cart passes on either side.
  - Cart behind: 2.35 m on the stage side and 0.43 m on the far side.
  - But the stop is too close to frame the 4.543 m stage at cart eye. That breaks the framing test, and its passing lane runs through the audience's sightline.
- **Both**: the stop stays inside the 09 Consoles and 20 Collectors department zones, because `x = jawbox.x` holds it 0.2 m inside x ≤ −16.60. Fixing that needs an x offset as well **[V/P]**.

**Why A.** It is the only variant that passes the whole suite. It gives 0.6 m more to the strip shared with the Court of Fools audience and leaves the corner at 2.54 m. A cart still passes a stopped family on the stage side.

**What the patch changes** (beyond `jawbox-site.js` z 28.75):
- It derives the `thirdVoice` view in `play.js` from `jawbox`; the old view hard-coded z 31.5 / 29.92.
- It makes the circuit in `jawbox-site.test` relative to `jawbox.z`. The legs are unchanged: z − 1 and z + 2.53.

**Renders at cart eye** from (−12.6, 34.4): before, port 5211, `r3/jawbox-move-before.png`; after, port 5212, `r3/jawbox-move-after.png`. The jawwt server is stopped.

**Cartons to retexture (not done).** GLB node `Stock_SplitGrins_Boxes`: 4 cartons in bay index 2, both tiers, using UV tile `carton_grins` (0.506–0.994 × 0.006–0.430) of `M_Jawbox_TheaterAndStock_base` (Neon `build_jawbox_theater_r2.py:116-124, 1113-1118`). `Stock_Cabinet13_Boxes` can stay.
