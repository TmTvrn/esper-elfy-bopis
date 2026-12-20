# Art Room tour (seat `tour`)

Owned files: the `art*` entries and tour button in `docs/plans/park/spring-arcade/viewer.mjs`, this note and the JPEGs in [`tour/`](tour/). No scene geometry and no other view was changed. Steven's commentary files were not touched.

## How to use it

In `Sixth-Berth.html` there are two new footer buttons next to **Back of house ▸**: **Art Room ▸** steps forward through all 33 views in walking order, **◂** steps back. Both wrap around. If you pick an Art Room view from the dropdown first, the arrows carry on from there. The view ids all start with `art` (for example `Sixth-Berth.html#artPantrySip` opens one directly). Each view has a one-sentence note. The views are also in the dropdown by name, and only the two arrow buttons were added to the footer, so it stays short. **Cart eye** works on every view (it lowers the camera to cart height on that level).

![Footer with the Art Room buttons](tour/ui.jpg)

Order of the walk: Pantry Row and the Sky Canteen (Loop), Listening Room and the Grin Theatre (Loop and Grin), Agate Lagoon and Goo Sluice, Understone and the hover-toy rooms (Station), the Opal Atelier, High Orchard and the plaza terrace (Attic), then the dock apron, receiving hall, crew kitchen and the guest lot.

## The views

Camera and target are plan metres (x east, height, z north). Eye heights are standing (floor + 1.6 to 1.7) except the two Grin Theatre views, which sit lower (y 2.5) to clear the figure plinths. Every one was framed by screenshot (`tour/<id>.jpg`, 800 x 450) with a clear line of sight to its subject: where a wall, rack, boulder or tree blocked the first guess I moved the camera and re-shot. The last column marks views to **re-aim** after the seats that were still running at the time of writing (atelier, sound2, foodpolish, goo2, polish2) merge, because their objects may move.

| # | id | Name | Level | Camera | Target | fov | Seats | After merge |
|---|---|---|---|---|---|---|---|---|
| 1 | `artPantryCoolers` | Pantry Row · chilled drinks | Loop | (-19.4, 7.65, 14.6) | (-23.2, 7.2, 12.7) | 66 | products, pantry2, foodpolish | re-aim |
| 2 | `artPantryGondola` | Pantry Row · Chromabyte and jams | Loop | (-26.0, 7.65, 13.5) | (-23, 7.4, 15.3) | 70 | products, snacks | re-aim |
| 3 | `artPantryBay` | Pantry Row · cookies and mints | Loop | (-21.5, 7.65, 17.9) | (-24.5, 7.1, 16.4) | 70 | products | re-aim |
| 4 | `artPantrySnacks` | Pantry Row · Zoomchews and Void Snacks | Loop | (-26.0, 7.65, 17.4) | (-21.5, 7.3, 18.7) | 66 | snacks | re-aim |
| 5 | `artPantrySip` | Pantry Row · SipZip, Icespore, Daily Pour | Loop | (-16.5, 7.65, 17.8) | (-19.0, 7.2, 15.0) | 70 | products, pantry2, foodpolish | re-aim |
| 6 | `artBurgerCourt` | Sky Canteen · burger place | Loop | (-9, 7.7, 3.7) | (-19, 7.2, 6.5) | 74 | burger |  |
| 7 | `artBurgerDessert` | Sky Canteen · Melt House and Jelly Milk | Loop | (-15, 7.65, 5.4) | (-18.8, 7.4, 3.9) | 58 | burger |  |
| 8 | `artSoundRoom` | Listening Room · Echo Mix and Echo Drums | Loop | (-8, 7.65, 61.5) | (-12, 7.2, 71) | 66 | sound, sound2 | re-aim |
| 9 | `artSoundPod` | Listening Room · Pixel Pod | Loop | (-16.2, 7.65, 74.2) | (-16.4, 7.2, 77.3) | 60 | sound, sound2 | re-aim |
| 10 | `artCurioGrin` | Grin Theatre · Split Grins logo | Loop | (-30, 7.65, 53.5) | (-30, 8.0, 59.7) | 60 | curio |  |
| 11 | `artCastGrins` | Grin Theatre · Split Grins cast | Grin | (-37.4, 2.5, 64.3) | (-37.4, 2.2, 61.0) | 70 | cast | re-aim |
| 12 | `artCastLining` | Grin Theatre · Madam Lining | Grin | (-36.6, 2.5, 65.6) | (-37, 2.0, 68.4) | 62 | cast |  |
| 13 | `artCastSniffle` | Agate Lagoon · Sniffle | Station | (-31, 1.7, 48.3) | (-35, 1.05, 48.3) | 62 | cast |  |
| 14 | `artGooQuiver` | Goo Sluice · Quiver Glop | Station | (-33.2, 1.7, 30.8) | (-38.3, 2.8, 30.6) | 66 | goo, goo2 | re-aim |
| 15 | `artGooNightsilk` | Goo Sluice · black goo | Station | (-33.5, 1.7, 22.5) | (-28.6, 0.9, 26) | 60 | goo, goo2 | re-aim |
| 16 | `artGooMondo` | Goo Sluice · Mondomold island | Station | (-34.0, 1.7, 31.5) | (-30.4, 1.3, 36.2) | 66 | curio, goo2 | re-aim |
| 17 | `artWorkshop` | Understone · Bolt Crew workshop | Station | (-1.8, 1.7, 58.6) | (-3.4, 1.0, 64.5) | 62 | workshop | re-aim |
| 18 | `artVehDirt` | Cycles · Dirt Angel | Station | (20.5, 1.7, 76.5) | (17.3, 1.0, 74) | 70 | vehicles | re-aim |
| 19 | `artVehCanyon` | Crawler Canyon · hover toys | Station | (29, 1.7, 72) | (29, 1, 78.3) | 70 | vehicles | re-aim |
| 20 | `artVehGear` | Skiff Works · hover gear stage | Station | (33, 1.7, 57) | (33, 1.4, 63.4) | 70 | vehicles | re-aim |
| 21 | `artAtelierCounter` | Opal Atelier · jewelry counter | Attic | (37.6, 13.7, 31.2) | (39.6, 13.5, 31.0) | 74 | jewelry2, atelier | re-aim |
| 22 | `artAtelierPins` | Opal Atelier · Plume Shard and Calyx Orbit | Attic | (35.7, 13.7, 35.4) | (38.6, 13.2, 38.0) | 66 | jewelry, jewelry2, sound | re-aim |
| 23 | `artAtelierCharms` | Opal Atelier · charm row | Attic | (27.2, 13.7, 30.1) | (33, 14.2, 31.3) | 64 | curio, atelier | re-aim |
| 24 | `artAtelierScent` | Opal Atelier · fragrance row | Attic | (32.2, 13.7, 21.5) | (32.2, 13.9, 25.5) | 65 | curio, atelier | re-aim |
| 25 | `artOrchardAtrium` | High Orchard · Stillgrove atrium | Attic | (28, 13.7, 50.5) | (31, 14, 40) | 66 | garden | re-aim |
| 26 | `artOrchardLamp` | High Orchard · Pulse Garden lamp | Attic | (29.9, 13.7, 46.5) | (27.9, 13.5, 45) | 74 | garden2 | re-aim |
| 27 | `artOrchardTwinmoon` | High Orchard · Twinmoon Ridge and Turning Tree | Attic | (27.7, 13.7, 41.5) | (27.9, 13.2, 37.2) | 56 | outdoor, garden2, pantry2 | re-aim |
| 28 | `artOrchardTrail` | High Orchard · trail wall and SipZip | Attic | (33, 13.7, 43.2) | (34, 13.2, 36.8) | 62 | garden, outdoor, pantry2 | re-aim |
| 29 | `artPlazaTerrace` | Attic plaza · Drifting Terrace | Attic | (16.5, 13.7, 47.4) | (10.0, 14.2, 50.2) | 62 | landscape |  |
| 30 | `artApronCart` | Dock apron · Stillgrove field cart | Station | (-85, 1.7, 55.5) | (-88, 1.0, 58.5) | 55 | landscape, crew |  |
| 31 | `artDockSweep` | Dock · SweepVolt station | Station | (-57, 1.7, 79.5) | (-62.5, 1.0, 83.3) | 66 | crew, staff2 |  |
| 32 | `artCrewTea` | Crew kitchen · tea station | Loop | (-47, 7.65, 15.2) | (-52, 7.2, 15.2) | 62 | crew |  |
| 33 | `artVeyr` | Guest lot · VEYR Scouts | Station | (-29.5, 1.7, -27.8) | (-32.5, 1.2, -31.9) | 62 | parking |  |

## Re-aim after the running seats merge

- **foodpolish** (Pantry Row): `artPantryCoolers`, `artPantryGondola`, `artPantryBay`, `artPantrySnacks`, `artPantrySip`. The Sporesip and Sunpogo bottle signs were already visible in `artPantrySip` at the time of shooting. The aisle is only 1.6 m wide, so all five cameras are oblique and close; if a fixture moves, check the aisle cameras first.
- **atelier** (Opal Atelier, A1): `artAtelierCounter`, `artAtelierPins`, `artAtelierCharms`, `artAtelierScent`. Targets are the counter at x 39.1 to 40, the spinner at (38, 36.4) and the Orbit demo at (39, 38.7) (per jewelry2), the charm row at z 30.75 to 31.85 and the scent row at z 24.9 to 26.1.
- **sound2** (Listening Room): `artSoundRoom`, `artSoundPod`.
- **goo2** (Goo Sluice): `artGooQuiver`, `artGooNightsilk`, `artGooMondo`.
- **polish2**: it was polishing High Orchard, Understone, Grin and the vehicle rooms, so treat `artOrchard*`, `artWorkshop`, `artVeh*` and `artCastGrins` as possibly affected.

I framed all of those generously (3 to 6 m from the subject, fov 60 to 74), so a small move should stay in frame. A move of more than about 1.5 m needs a new camera; the camera and target arrays are one line each at the top of `viewer.mjs`.

## Flagged for Steven

1. **33 views, not the 18 to 26 in the brief.** Each seat area needed its own camera to be legible: the Pantry Row aisle alone needs five. If the tour is too long, the easy cuts are `artCastSniffle`, `artSoundPod`, `artAtelierCharms` and `artPantryGondola`. Remove the id from `artTour` and its entry in `views`.
2. **Twinmoon and the bonsai overlap.** In `artOrchardTwinmoon` the Fuzzwick mascot placard stands directly in front of the Stillgrove Turning Tree bonsai (the garden2 plinth is x 26.5 to 29.1, z 36 to 38; the mascot is at about (28.5, 38.4)), and the Twinmoon steed statue (28.3, 36.45) from the outdoor seat sits on the same plinth footprint. The bonsai is only half visible from any aisle. This is a placement overlap between three seats, not a camera problem. I did not change geometry.
3. **Calyx Orbit is now in the Atelier**, not Understone. The sound seat placed it in Understone at (3, 61) but jewelry2 moved it to (39, 38.7), so it is shown in `artAtelierPins` next to the Plume Shard spinner. The Understone table is gone.
4. **Not on the tour** (no camera yet): the Ravine Club / Packier daypack nook on the plaza (x 21.45 to 22.85, z 36.5 to 37.5; it is boxed in by the Stem & Soil stone and the ridge screen, so every head-height camera I tried was blocked), the Galltank tortoise tank in Goo Sluice (behind the black goo crest from the aisle), the second Stillgrove cart at the west apron, the other two forklifts, the Underway SweepVolt bay and the 29 access panels (the existing `bohUnderway` views pass several of the panels), the Figure Vault (existing `roomVault` view), and the Pantry Row Icespore and Daily Pour close-ups beyond what `artPantrySip` shows. I can add any of them.
5. **Cart eye mode.** Cart height is about 1.0 m above the floor, so the Pantry Row and Atelier cameras look slightly more upward at the top shelves. They stay in frame but the first row of products at cart height is closer to the lens.
