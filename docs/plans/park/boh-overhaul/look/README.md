# Back of house · look seat

Before = the other seats' pushed work with the scaffold `bohlook.mjs`; after = the same plus this seat. Day and night JPEGs for each view are beside this file (`<view>-before-day`, `-after-day`, `-after-night`). The Underway and shell seats were still mid-edit when shot, so the Underway shows the pushed state at that time.

Files: `spring-arcade/bohlook.mjs` plus the `boh*` camera entries and one tour button in `spring-arcade/viewer.mjs`.
Guide references: §7 (60/30/10 and grayscale), §9 (shape language, lettering), §11 (ground), §12 (six light layers), §15 (hiding the machinery).

## Crew-side sign family (§9, §11)
Guest signs are dark purple with warm letters. Crew signs are the opposite: chalk plates, slate ink and slate frames, so a worker
knows at a glance which side of the house a sign belongs to. Every unit is `[sector cap | plate]` and is built with `ctx.sign`
(plate text) plus boxes (cap, underline, rods).

- **Colour and shape come first.** The cap carries the Underway's own sector colour and shape (SPINE orange square, TIDE blue round,
  ORCHARD green pointed, WORKS pink square, CLOCK teal round, SEED violet pointed) so a sign above ground and a wall stripe below
  it agree. `sector(x,z)` in `bohlook.mjs` copies `sec()` from `underway.mjs`. Coral (cross) is ours alone: waste and returns.
- **Arrows are computed** from the reader's facing and the destination, as in `signs.mjs`, so both faces of a post stay correct.
- **Pylons** (five): staff gate, crew plaza, drive-up yard edge, apron west corner, basin quay. Slate post, lit sector beacon on top,
  plates on both faces, a ring pool at the foot by night.
- **Headers**: Air freight, Drive up & go, Waste · returns, on the building faces.
- **Underway**: directory boards at the Spine / Tide Way junction and a numbered repeater per sector ("Tide 2"), hung from rods.
- **The Jade Way** (§11): a painted teal route with chevrons from the staff gate to the clock-in door, the crew yard's equivalent of a
  guest ribbon walk. Bollard lamps follow it at night.
- Interiors are left to `crewfit.mjs` (their own zone plates); I did not add a second sign layer inside the crew rooms.

## Night rig (§12), six layers
Night-only groups follow `lights.mjs`: `nightSite`, `night0`, `night1`, `nightB`. Real lights are budgeted (about 8 of mine);
the rest is additive pools, washes and glow sprites tinted per instance, so the whole rig is a handful of draw calls.

| Layer | Site | Crew rooms | Underway |
| --- | --- | --- | --- |
| Base | cool lamp posts on the crew yard | cool strips in work rooms, warm in clock-in and briefing | broken cool pendant strips every 12 m |
| Path | bollard glows along the Jade Way | floor pools in each room's own colour | warm pools every 6 m, wider at niches |
| Feature | (basin, carrier and dock own theirs) | warm wash up the locker faces | sector-coloured wash up both walls |
| Windows | warm panes down the west facade, the sleep garden nearly dark, every third pane dim | | |
| Accent | pylon beacons | | floor studs in the sector colour every 3 m |
| Landmark | the Tanglefin's amber ports and the basin's buoy lanterns and lighthouse | | the junction ring of sector colours |

**Landmarks.** `portHalos()` mirrors the hull ellipsoids and pose maths from `tanglefin.mjs` and puts a halo on every lit port of both
poses, plus one wide haze per hull. Buoy lantern positions follow `basin.mjs props()`; the lighthouse flare follows `breakwater()`.
If either file moves, change the constants in `bohlook.mjs` (they are commented).

## Views
`bohTanglefinHover`, `bohTanglefinWater`, `bohApron`, `bohBasin`, `bohUnderway`, `bohUnderwayJunction` (now looks into PLAZ),
`bohCrewLounge`, `bohCrewKitchen`, `bohLocker`, `bohClockIn`, and `bohBriefing` (new, for BRIEF). They appear in the dropdown. One footer
button, **Back of house ▸**, steps through them in shift order. The `boh*` entries are skipped when the per-view buttons are built.
Cameras are framed on room coordinates and `ANCHOR`, not on props.

## Notes for the integrator
- `bohTanglefinHover` is aimed at (-100, 19, 68); once the hull is at (-91, 23, 70) a target of (-91, 21, 70) and a wider fov will centre it.
- `ANCHOR.hover` is still `[-91,18,70]` in `boh.mjs`; `bohlook.mjs` uses `Math.max(ANCHOR.hover[1],23)` so it follows either value.
- Lamp posts on the crew yard are under 6 m so the train envelope (about 8.2 m clear underneath here) is not touched.
- Day-only things are in groups `bohSite0`, `bohSignsB`; they are visible in the level 0 and B cutaways.

## Open ideas
- A grayscale pass on the Underway sector colours: WORKS pink and SPINE orange are close in value.
- Animate the lighthouse sweep and the beacon on each pylon (one slow blink in the sector colour).
- Night signs are self-lit chalk, which is bright. A dimmer night copy of the crew plates would sit better beside the amber windows.
- Wall-mounted repeaters for narrow side rooms in the Underway.
