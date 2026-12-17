# Casting patch: one home, a retail copy and a pickable window

Claude casting reviewer. **V** = I ran the command or render; **P** = proposal. Nothing is committed by me. No `shift*` worktree was edited.

## Which file is which

| File | Base | Status |
|---|---|---|
| `casting-remaining.patch` | **eea914c** (newest codex/wonder-shift) | **Apply this one.** The hunks Codex hasn't taken yet: 10 files, +29/−19. `apply --check` is clean on a fresh eea914c |
| `casting.patch` | b7b2f31 | Superseded. Kept as the full record of the work |
| `casting-d9d0ba8.patch` | d9d0ba8 | Archive of the first version, plus the render fixes from §2 |

## 0. Reconciliation with Codex, 4a598bc → eea914c (V)

**Which commits contain what.** c831430 ("fit ten window characters") comes *after* 4a598bc, so shift10 at 4a598bc doesn't contain it. On 4a598bc, my b7b2f31 patch fails only on `toy-homes.mjs`; every floor hunk still applies there. I rebased onto eea914c, which contains c831430.

**Already applied by Codex** in c831430, c1c9217 and d0d0b25, now with a shelf home and a window preview:
- storm_imp → heroes
- smoulderjaw and zippermaw → vinyl
- knuckle_vesper → titans
- nebulurk → starline
- dozer and lumi_velvet → patchwork
- dame_clast → geode
- meridian_ask → rally

**Applied differently:**
- cinderling → **island-hatch** (Orchard Dragons, its roster line) rather than my Hero Hall carton. Codex's choice is better.
- lady_gloss_3d and sillage: c1c9217 gives each its own fixture, so neither needs my declared role.
- The lift and crane were covered by d0d0b25.

**Remaining**, in `casting-remaining.patch`:

| Case | Edit | Kind |
|---|---|---|
| clown_stack → front18 | Stringfellow on the trapeze (`theater-fronts.js:143`) | borrowed window |
| keybrat and sporelight_drifter → front10 | Redline Lurker and Keening Slab (`electro-fronts.js:132`) | borrowed window |
| pipkin_wisp and snickerling → front43 | Fleece Cumula and Potbloom (`attic-windows.js:116`) | borrowed window |
| pipkin_wisp → front11 | Declared role "pixel pet" | borrowed window, kept |
| dispensary_kiosk → front19 | Declared role "own-line window" (Pocket Toys) | borrowed window, kept |
| silt_mender (window-only) | Rail Rally carton in place of print `016-01` | shelf copy |
| spume (window-only) | Fifth Tidebauble shell at `tide` | shelf copy |
| chrome_splat (window-only) | Ink Parade swatch strip at `island-crayons` | shelf copy |

These cover Codex's **6 remaining borrowed windows**: clown_stack, dispensary_kiosk, keybrat, pipkin_wisp, snickerling and sporelight_drifter. Four are recast from the window's own department; two are kept as declared roles. Every recast window keeps one or two pickable figures. Simply removing the borrowed figures would leave front18, front10 and front43 with none.

**Verification at eea914c + casting-remaining.patch:**
- crossLine **0** (was 6).
- `stopsWithoutPickable` is `[]`.
- `recheck --only stock`: 0 failing; windowOnly 18 (was 21). The other window-only figures are left to the other reviewer.
- Tests **413/414**, with the same known `originals.test.mjs` photo failure.
- Five tests were updated to assert the new casting: `casting` ×3, `foam-arcade` and `trapeze-tower`.

The sections below record the earlier rounds.

## 1. Result at b7b2f31 (V, castwt4)

| Check | b7b2f31 as shipped | With casting.patch |
|---|---|---|
| `toy-homes.mjs` crossLine | 8 IDs (2 retail, 6 window) | **0**; the remaining cases are declared roles |
| `stopsWithoutPickable` | `[]` | `[]` |
| `recheck --only stock` windowOnlyCount | 31 | **18** |
| `node --test tools/*.test.mjs` | 1 known failure | **386/387**, the same known failure (`originals.test.mjs`, local photo) |

**Codex's "six remaining" at b7b2f31 (V):** clown_stack → front18, dispensary_kiosk → front19, keybrat and sporelight_drifter → front10, pipkin_wisp → front11 and front43, and snickerling → front43.

The tool also still counts **two retail overlaps**: lady_gloss_3d → vanity and sillage → charms. Codex says "no retail overlaps", so the two counts disagree. The patch declares both as roles: "mirror assembly" and "own roster line".

**Hunks dropped in the rebase:** d0d0b25 already recast the lift (Dream Physician's rescue kit) and the crane (The Ladder). I dropped my Shalegrin hunk, the `quarry:+lift` entry and the two crane-rider declarations.

**Added for dd5a7ae (8bb6472).** Codex's organ and fighter props left Spume and Mercurial window-only. The patch gives each a shelf copy in its own line:
- Spume takes Tidebauble's fifth shell at `tide` (`bubbles-retail.js`).
- Mercurial takes a Gloaming Daub slot on the Ink Parade swatch strip (`islands.js` `press`).

## 2. Render pass at d9d0ba8 → castwt2 (port 5207 → 5208, `&eye=cart`, V)

Renders are in `/tmp/claude-0/s/188646723268/scratchpad/r3/cp/`. I rendered the after state for all 11 stops in colour, gray for vinyl only, and before for lift and front18. The queue was cut short to make room for the package checks.

| Stop | What I checked | Verdict |
|---|---|---|
| lift | Shalegrin beside the pallet and hook | Good scale, faces the aisle. Superseded by d0d0b25 |
| front18 | Stringfellow on the trapeze | Reads as the flying act; good scale |
| front10 | Redline Lurker and Keening Slab on the open books | Both read and face the aisle |
| front43 | Fleece Cumula and Potbloom in the pockets | Both read; good scale |
| heroes | STORM IMP and CINDERLING cartons | Nameplates match (`nameplate(id)`); same size as neighbours |
| vinyl | Zippermaw at top right, Smoulderjaw at bottom right | Both pickable. Zippermaw's arm reaches slightly past its box edge. Smoulderjaw sits low and reads small in gray. **P:** raise Smoulderjaw's size to about 0.6 |
| titans | **Fixed.** The first try put Knuckle Vesper in the last carton, under the **VOLTKIN** header | Moved to the Fan Club bleachers, top row centre (`titans-wall.js:109`), replacing a Voltkin (still 8 left). Re-rendered and correct |
| starline | Nebulurk on the fifth Eddy Spiral pad | Reads and stands on its pad |
| patchwork | Dozer and Lumi on the sewing-machine bed | Good scale |
| geode | **Fixed.** Dame Clast stood under a sign reading only "SHARDLING" | Sign is now "SHARDLING · DAME CLAST" (`station-walls.js:54`). Re-rendered |
| rally | Silt Mender's and Meridian Ask's cartons in the stock row | Both boxed with the Rail Rally logo. Meridian sits under "LOOP THE LOOP" and Silt under "MOUNTAIN MAIL"; those are section names, not product names |

## 3. The five that are still window-only (V for the tries)

| ID | Tried | Outcome |
|---|---|---|
| silt_mender | A department 27 Rail Rally carton, replacing print `016-01` (`rail-shelf.js`) | **Done.** Home is `rally`, front27 is a preview, tests pass |
| tundra_belle | A runway riser sample | **Reverted.** It breaks `pearl-palace` "six models above their own named boxes". It needs a seventh box and sample |
| midas_jinn_3d | A replay prize slot | **Left.** The free slot holds Codex's pocket prize, a toy of its own |
| plumb_deepwell | A third Marble Guild box | **Left.** The peg-board pins at x 0.77–1.00 collide with it |
| loungelev | A doll-furniture carton on bay 07 | **Left.** Needs a `stop` for a bay-rack figure |

Their windows each keep their single figure, so nothing loses its last pickable.

## 4. The full recheck runner, d9d0ba8 base with patch, against the 45480f9 baseline (V)

```
changed    pass  stock.windowOnlyCount                      18  (was 27)
REGRESSION FAIL  stock.windowOnly.loungelev                  1  only at front7
REGRESSION FAIL  guide.doorToPickup.stalls                  22  of 60 phases; first at -1.29,1.68
REGRESSION FAIL  picnic.stoppedFamily.left               1.146  (dd5a7ae base only)
FIXED: route.B1 shopper/cart/walk, route.B1r shopper/walk, lane01.reverse.w60, liftpass.L1.landing
```

- loungelev is known and documented in §3.
- The guide and picnic rows come from the base build, not this patch. The patch touches no route, guide or picnic files, and the same rows appear on both the patched d9d0ba8 and the patched dd5a7ae runs.
- At b7b2f31, `--only stock` passes with 0 failing and 18 INFO rows: the 14 pre-existing window designs plus the 4 left in §3.
