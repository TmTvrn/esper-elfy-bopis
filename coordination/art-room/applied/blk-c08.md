# C08 audit: large boxes against the 240 mm slot (seat c08, rotation 2)

Base: origin/claude/art-preview 7585425f. No source edit: every fix is in forbidden data or `fittings.mjs`. This note, `blk-c08/oversize-audit.tsv` and the shots in `blk-c08/before/` are the handoff for Cloud Astra's A05/A06 stock reconciliation.

## Method
Read-only: `stock.json` (drawn face size, run kind, depth, height), `placement-schedule.tsv` (box W x H x D, pitch, round2 target) and the `fittings.mjs` geometry (cubby shelves every (H-kick)/n, glass posts every L/ceil(L/1.2), step blocks). 204 stock rows; 118 have a box dimension over 240 mm (all 118 in the TSV, 110 of them wider than 240).

## Finding 1: width is not the problem
Every wide box already has its own pitch (box + 40 mm), so no two boxes overlap (0 overlaps, 0 over run depth, 0 over fixture height, 0 vertical collisions). The checkout rack has one wide pack: Sweet Mycelia 351 mm in a 390 mm slot. 240 mm is only the nominal five-per-1.2 m share. Do not shrink any box graphic.

## Finding 2: 15 boxes collide with fixture structure (the real overflow)
| Item | Current slot | Box W x H x D | Overflow | Suggested bay |
|---|---|---|---|---|
| Mab Milktooth, Madame Devoura (grins) | L1/W gallery-glass, x 1080, y 970 and 150 | 660x760x710 | front brass post at 1180 mm cuts both boxes (420 mm over the 240 share) | stay in L1/W, move centre to bay middle 1765 mm (clear of posts 1183/2347) |
| Oddbean Learning Goods | S6/W soft-cubby, y 1000 | 417x538x227 | 538 mm box in a 396 mm cell; pierces shelf at 1308 and divider at 448 | S6/I nest-table row 1.0 (5.5 m free) |
| Fuzzy Theory Plush & Clip | S6/W soft-cubby | 329x330x227 | pierces shelf 1308 by 22 mm | S6/I nest-table row 1.0 or S6/E plush-bin |
| Foamline | S6/W soft-cubby | 300x271x370 | crosses divider 897 | S6/I nest-table row 1.0 |
| Ember Glass Lantern | A3/W moon-cubby | 300x450x300 | 450 in 396 cell; pierces shelf 1308 by 142 mm, divider 1333 | A3/E pillow-bin row 0.35 or A3/I fort-platform top row |
| Peppermoon Crescent Light | A3/W moon-cubby | 400x323x200 | shelf 1308 by 15 mm, divider 889 | A3/E pillow-bin row 0.35 |
| Phantom Picnic | A3/W moon-cubby | 250x330x227 | shelf 1308 by 22 mm | A3/E pillow-bin row 0.35 |
| Drizzle Bead (pond-drip_harpist) | L5/W stepped-glass, y 1200 | 500x540x450 | depth 450 enters step blocks (tops 1300 and 1600); post 1212 crosses | S7/I hull-tray row 1.0, x 40-1080 (round2 already says S7/pondpals/1) |
| Dewdrop Minnow | L5/W stepped-glass, y 1200 | 500x540x450 (2 facings) | same step block clash | S7/W tide-ledge row 1.0, x 40-1120 (round2: S7/pondpals/2) |

Under-slab seats (A3/I pogoform 1800x600x900 and root-rising 1400x500x500, A4/I zipzap, S2/I tideform, L1/I rotten-cherry) fit and are visible from the table edge, so they are listed in the TSV but need no move.

## Fixes needed (all outside claimable files)
- `fittings.mjs`: cubby tiers are fixed at (H-kick)/n = 396 mm from kick 120, but stock rows sit at y 1000. Either snap cubby shelf planes to the used face rows or skip shelf planes behind faces (S6/W, A3/W). Wide glass faces should skip the front post behind them (L1/W, L5/W).
- Plan/layout data: re-seat the rows above (y 1000 to 864 for 330 mm items, or the moves in the table).
- No oversized box here is drawn by a claimable art-*.mjs: SipZip towers (art-outdoor, claimed c14), Pantry Row (art-products c07, art-snacks c24), jewelry and goo (forbidden).

## Shots (before only; nothing changed)
`blk-c08/before/`: grins_L1W_standing/cart, cubby_S6W_standing/cart, cubby_A3W_standing/cart, pond_L5W_standing/cart, pogoform_A3I_standing.
Views used (absolute y): Grin Theatre [-34.5,3.15|2.53,66] to [-39.5,2.5,66]; Tumble Yard [36.2,1.65|1.03,27.2] to [39.3,1.3,25.9]; Cloud Room cubby [-37.6,13.65|13.03,32.8] to [-38.2,13.3,35.3]; Cast Parade [32.6,7.65|7.03,42.6] to [35,7.3,42.2].
