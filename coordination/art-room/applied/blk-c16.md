# C16 family bypass round the Grin Theatre (rot 2)

Base 7585425f. File edited: `art-cast.mjs` (new `familyCues()`, called at the end of `build()`). Shots in `blk-c16/`, matched `*-before.jpg` / `*-after.jpg`.

## Stop 1: bypass entrance to midpoint (z 52..56, x -40..-20)
- Problem (`byW`, `byMid`, `byEnt`): the only thing facing a family on the bypass is the open stair, the velvet curtain and the "Grin Theatre" sign. Nothing says the show is scary, and nothing says the lane carries on past it.
- Change: two blade signs over the lane, poles at x -36.4 and x -23.6 against the plinth face (z 55.86), arm to z 54.45, double-sided plates "Scary show" (y 3.0) and "Family route" (y 2.54), bottoms 2.3 m up so carts pass under. A green dash line down the lane at z 54.1 (x -38.9..-18.5, 1.1 m dashes on a 2.0 m pitch).
- Cast visibility: curtain shut shows no cast. With Open Grin the mouth reveal flat at local z 2.22 shows only the lined mouth, no dress eyes (see views/02-roomBypass-open.webp). Not changed.

## Stop 2: show release (east door x -20, z 70..72)
- Problem (`exA`, `exFar`): guests step down into the Relay Works edge facing a controller display with no cue for the calm lane south along the theatre wall to the bypass.
- Change: wall bracket at x -19.45..-18.9, z 67.4, y 3.3 with double plates "Show exit" / "Family route" (bottoms 2.36 m); dash line x -18.9, z 68.9..55 joins the bypass line.
- Handoff for Neon (theatre.mjs, not edited): the `Exit` sign inside the east lock reads only into the theatre; nothing outside the wall at the stair foot. The controller display on the Relay Works side (position not measured, seen right of the stair foot in exAC) hides the lower stair run from cart height (see exAC); a 1 m shift east or south would open it. That display is not in a file this seat may edit.
