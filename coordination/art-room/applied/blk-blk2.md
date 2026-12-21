# blk2 Arrival (art-parking.mjs, signs.mjs)

Source: claude/art-preview 5b35524a. Shots in `blk-blk2/` are `<view>-before.jpg` / `<view>-after.jpg` (S = standing 1.65 m, C = cart 1.03 m, `-N` = night).

## Stop 1: parking to the store
- Found: the green guest strip (z -22.9..-21.4) ran straight into the portal pier (model.mjs flute at x -11.7..-8.3, z -23.3..-20.8). Guests had to step off the strip to get round it. `strip-end-S/C`.
- Found: the lane gantry's east face read "Entrance ▶". Read facing west, the arrow points north and the entrance is behind the reader. `gantry-east-S/C`.
- Changed (art-parking.mjs `guestWalk`): the strip now runs to x -16, bends 45 degrees north-east and crosses empty stall G16, then runs east at z -19.55 through the 2.5 m gap between the pier (z -20.8) and the rock bank (z -18.3), meeting the Walk at x -8. Painted arrows follow the bend.
- Changed: gantry east face now reads "Guest entrance is behind you · green walk east".
- Added: one post at (-16.6, -24.7) beside the bend, plates facing west ("Entrance · follow the green walk") and east ("Guest parking · follow the green walk"); a "Guest parking ▶" plate under the portal lintel (x -5.2, y 2.95, north face) for guests walking back south. Facing south the lot is on the right.
- Floor plan, stalls and cars unchanged.

## Stop 2: nearest lift and WC from the entrance
- Walk check (verify.py grid, 1 m body, from Main 0,2): Pond WC 29.5 m (north corner 27.3,15.7), lifts W and E 34.3 m each (tie), Reed WC 46.8 m.
- Found: the maps showed lifts and WC but not the entrance, and the posts had no WC or lift finger at all.
- Found: the Spindle post's north face (-11.2,12.3) had a staff trolley 0.13 m behind its plate and a figure 1.7 m behind it. `spindle-north-S`.
- Changed (signs.mjs): Spindle post moved to (-12.4, 12.3). Each face now has five fingers: three nearest landmarks, then WC, then LIFTS, aimed at the real approach (lift landings at x ±19.9, z 28; Pond north corner 27.3,15.7; Reed south 40.6). Fingers are 0.28 m on a 0.30 m pitch; map plate lowered 0.1 m to make room. Arrows snap to 16 directions instead of 8 (at most 11 degrees off; Goo Sluice was 22 degrees off).
- Added: an ENTRANCE marker between Star Post and Guest care on each court map.

## Unresolved (not in my files)
- The Pond has no WC sign at its real door. It is entered from the north (x 30.6..35.5, z 11.5) over the SE freight stage, and the stair-side refuge pad (22.5..26, 9..11.4) looks like a doorway but is a dead end behind the stalls. Needs a sign or a clearer door in care.mjs / model.mjs.
- Sundial north face has the 4.3 m screen wall 2.3 m behind the reader (fittings); legible but tight.
