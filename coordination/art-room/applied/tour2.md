# Art Room tour, second pass (seat `tour2`)

Owned files: the view and tour entries in `docs/plans/park/spring-arcade/viewer.mjs`, this note and the JPEGs in [`tour2/`](tour2/). No scene geometry and no commentary file was touched. Base: `origin/main` at 290c0760, using section 4 of [opus-walkthrough-2.md](opus-walkthrough-2.md) and [tour.md](tour.md).

## What changed

- **Re-aimed (tested coordinates from the walkthrough):** `artAtelierPins` (renamed "Opal Atelier · jewelry court"), `artOrchardAtrium`, `artSoundRoom` (renamed "Pulse Garden and Echo stations"), `Canyon` (camera (13.2, 7.65, 77.2), clears the screen's north end) and `roomCrystal` (interim camera). `artAtelierScent` keeps its camera: the BOHEMIAN BLENDS sign now reads.
- **`artOrchardTwinmoon`** was re-aimed on my own tests. The suggested (30.2, 13.7, 44.0) camera still looked through the Fuzzwick placard, and I could not find any head-height camera that shows the Twinmoon Ridge wall panel past the placard and the Turning Tree planting. I retitled it "Turning Tree and Fuzzwick camp" and framed what is visible: the bonsai and the camp pantry. See the flag below.
- **New views (16):** `artClock`, `artMidway`, `artEchoPulse`, `artStaticBloom`, `artLagoon`, `artSkyway`, `artSkywayTable`, `artMothgoo`, `artPrint`, `artCave`, `artRiftwick`, `artGhoul`, `artCloudDen`, `artLavaCube`, `artEmberPeak`, plus `roomMarket` (Star Post) added to the tour. The tour now has 49 views. Order: Loop (Pantry, Canteen, Clock Garden, Midway, Listening Room, Grin), Station (Lagoon, Skyway, Star Post, Goo Sluice, Print Shop, Understone, Relay Works, vehicles), Attic (Atelier, Pellune Den, Orchard, plaza), then the dock, crew kitchen and guest lot.

## Checks

- `node build.mjs` succeeds, and one load of `Sixth-Berth.html` gave no page errors.
- Every tour view was shot at standing eye and at Cart eye (SwiftShader, 800 x 450) and I looked at both frames for an unobstructed line to the subject. The JPEGs in `tour2/` are the standing frames. Moves made to clear a blocked first guess: the Print Shop camera went from (-12.3, 1.7, 48.5), which was inside a wall, to the south-west corner (-15.5, 1.7, 50.5), and the Static Bloom camera went from beside the Pulse Garden beads to (-16.5, 7.65, 67.5).

## The views

Camera and target are plan metres (x east, height, z north). Standing eye heights; **Cart eye** lowers each to floor + 1.03.

| # | id | Name | Level | Camera | Target | fov | Status | Shot |
|---|---|---|---|---|---|---|---|---|
| 1 | `artPantryCoolers` | Pantry Row · chilled drinks | Loop | (-19.4,7.65,14.6) | (-23.2,7.2,12.7) | 66 |  | [jpg](tour2/artPantryCoolers.jpg) |
| 2 | `artPantryGondola` | Pantry Row · Chromabyte and jams | Loop | (-26.0,7.65,13.5) | (-23,7.4,15.3) | 70 |  | [jpg](tour2/artPantryGondola.jpg) |
| 3 | `artPantryBay` | Pantry Row · cookies and mints | Loop | (-21.5,7.65,17.9) | (-24.5,7.1,16.4) | 70 |  | [jpg](tour2/artPantryBay.jpg) |
| 4 | `artPantrySnacks` | Pantry Row · Zoomchews and Void Snacks | Loop | (-26.0,7.65,17.4) | (-21.5,7.3,18.7) | 66 |  | [jpg](tour2/artPantrySnacks.jpg) |
| 5 | `artPantrySip` | Pantry Row · SipZip, Icespore, Daily Pour | Loop | (-16.5,7.65,17.8) | (-19.0,7.2,15.0) | 70 |  | [jpg](tour2/artPantrySip.jpg) |
| 6 | `artBurgerCourt` | Sky Canteen · burger place | Loop | (-9,7.7,3.7) | (-19,7.2,6.5) | 74 |  | [jpg](tour2/artBurgerCourt.jpg) |
| 7 | `artBurgerDessert` | Sky Canteen · Melt House and Jelly Milk | Loop | (-15,7.65,5.4) | (-18.8,7.4,3.9) | 58 |  | [jpg](tour2/artBurgerDessert.jpg) |
| 8 | `artClock` | Clock Garden · marble run | Loop | (-27.4,7.65,44) | (-33,8.4,45) | 78 | new | [jpg](tour2/artClock.jpg) |
| 9 | `artMidway` | Midway · Clockwork Quintet | Loop | (37,7.65,25.5) | (31,7.5,32) | 72 | new | [jpg](tour2/artMidway.jpg) |
| 10 | `artSoundRoom` | Listening Room · Pulse Garden and Echo stations | Loop | (-13.5,7.65,63.5) | (-11.5,7.3,72) | 66 | re-aimed | [jpg](tour2/artSoundRoom.jpg) |
| 11 | `artEchoPulse` | Listening Room · Echo Pulse and Static Bloom | Loop | (-12,7.65,66) | (-11,7.3,76) | 72 | new | [jpg](tour2/artEchoPulse.jpg) |
| 12 | `artStaticBloom` | Listening Room · Static Bloom earbuds | Loop | (-16.5,7.65,67.5) | (-11,7.4,73.6) | 54 | new | [jpg](tour2/artStaticBloom.jpg) |
| 13 | `artSoundPod` | Listening Room · Pixel Pod | Loop | (-16.2,7.65,74.2) | (-16.4,7.2,77.3) | 60 |  | [jpg](tour2/artSoundPod.jpg) |
| 14 | `artCurioGrin` | Grin Theatre · Split Grins logo | Loop | (-30,7.65,53.5) | (-30,8.0,59.7) | 60 |  | [jpg](tour2/artCurioGrin.jpg) |
| 15 | `artCastGrins` | Grin Theatre · Split Grins cast | Grin | (-37.4,2.5,64.3) | (-37.4,2.2,61.0) | 70 |  | [jpg](tour2/artCastGrins.jpg) |
| 16 | `artCastLining` | Grin Theatre · Madam Lining | Grin | (-36.6,2.5,65.6) | (-37,2.0,68.4) | 62 |  | [jpg](tour2/artCastLining.jpg) |
| 17 | `artCastSniffle` | Agate Lagoon · Sniffle | Station | (-31,1.7,48.3) | (-35,1.05,48.3) | 62 |  | [jpg](tour2/artCastSniffle.jpg) |
| 18 | `artLagoon` | Agate Lagoon · Little Lagoon | Station | (-30.5,1.65,40) | (-30.3,0.7,45) | 70 | new | [jpg](tour2/artLagoon.jpg) |
| 19 | `artSkyway` | Skyway · racer circuit | Station | (33,1.65,55) | (29,2,46) | 70 | new | [jpg](tour2/artSkyway.jpg) |
| 20 | `artSkywayTable` | Skyway · launch table | Station | (29,1.65,41) | (28,1.6,46) | 70 | new | [jpg](tour2/artSkywayTable.jpg) |
| 21 | `roomMarket` | Star Post | Station | (-24,1.7,9.5) | (-8,1.8,6) | 66 | new | [jpg](tour2/roomMarket.jpg) |
| 22 | `artGooQuiver` | Goo Sluice · Quiver Glop | Station | (-33.2,1.7,30.8) | (-38.3,2.8,30.6) | 66 |  | [jpg](tour2/artGooQuiver.jpg) |
| 23 | `artGooNightsilk` | Goo Sluice · black goo | Station | (-33.5,1.7,22.5) | (-28.6,0.9,26) | 60 |  | [jpg](tour2/artGooNightsilk.jpg) |
| 24 | `artGooMondo` | Goo Sluice · Mondomold island | Station | (-34.0,1.7,31.5) | (-30.4,1.3,36.2) | 66 |  | [jpg](tour2/artGooMondo.jpg) |
| 25 | `artMothgoo` | Goo Sluice · Mothgoo | Station | (-24,1.7,34) | (-28,1.3,34) | 66 | new | [jpg](tour2/artMothgoo.jpg) |
| 26 | `artPrint` | Print Shop · Paintpuddle and Scribblepop | Station | (-15.5,1.7,50.5) | (-12.3,1.3,52.7) | 66 | new | [jpg](tour2/artPrint.jpg) |
| 27 | `artCave` | Understone · Cleft Bench tunnel | Station | (-7.5,1.7,58.6) | (-1,1.2,58.6) | 70 | new | [jpg](tour2/artCave.jpg) |
| 28 | `artRiftwick` | Understone · Riftwick, Amber Forge and the Bench | Station | (1.5,1.7,62) | (0.2,1.0,58.2) | 66 | new | [jpg](tour2/artRiftwick.jpg) |
| 29 | `artWorkshop` | Understone · Bolt Crew workshop | Station | (-1.8,1.7,58.6) | (-3.4,1.0,64.5) | 62 |  | [jpg](tour2/artWorkshop.jpg) |
| 30 | `artGhoul` | Relay Works · Ghoul Patrol | Station | (-8,1.7,72.5) | (-4.55,1.5,75.2) | 66 | new | [jpg](tour2/artGhoul.jpg) |
| 31 | `artVehDirt` | Cycles · Dirt Angel | Station | (20.5,1.7,76.5) | (17.3,1.0,74) | 70 |  | [jpg](tour2/artVehDirt.jpg) |
| 32 | `artVehCanyon` | Crawler Canyon · hover toys | Station | (29,1.7,72) | (29,1,78.3) | 70 |  | [jpg](tour2/artVehCanyon.jpg) |
| 33 | `artVehGear` | Skiff Works · hover gear stage | Station | (33,1.7,57) | (33,1.4,63.4) | 70 |  | [jpg](tour2/artVehGear.jpg) |
| 34 | `artAtelierCounter` | Opal Atelier · jewelry counter | Attic | (37.6,13.7,31.2) | (39.6,13.5,31.0) | 74 |  | [jpg](tour2/artAtelierCounter.jpg) |
| 35 | `artAtelierPins` | Opal Atelier · jewelry court | Attic | (38.3,13.7,27.0) | (36.2,13.6,31.6) | 70 | re-aimed | [jpg](tour2/artAtelierPins.jpg) |
| 36 | `artAtelierCharms` | Opal Atelier · charm row | Attic | (27.2,13.7,30.1) | (33,14.2,31.3) | 64 |  | [jpg](tour2/artAtelierCharms.jpg) |
| 37 | `artAtelierScent` | Opal Atelier · fragrance row | Attic | (32.2,13.7,21.5) | (32.2,13.9,25.5) | 65 |  | [jpg](tour2/artAtelierScent.jpg) |
| 38 | `artCloudDen` | Pellune Den · reading pit | Attic | (-31.5,13.65,17.6) | (-30.9,13.6,23.95) | 70 | new | [jpg](tour2/artCloudDen.jpg) |
| 39 | `artOrchardAtrium` | High Orchard · Stillgrove atrium | Attic | (30.5,13.7,50.8) | (31,14,40) | 66 | re-aimed | [jpg](tour2/artOrchardAtrium.jpg) |
| 40 | `artOrchardLamp` | High Orchard · Pulse Garden lamp | Attic | (29.9,13.7,46.5) | (27.9,13.5,45) | 74 |  | [jpg](tour2/artOrchardLamp.jpg) |
| 41 | `artOrchardTwinmoon` | High Orchard · Turning Tree and Fuzzwick camp | Attic | (26.0,13.7,41) | (27.7,14.5,35.0) | 62 | re-aimed | [jpg](tour2/artOrchardTwinmoon.jpg) |
| 42 | `artOrchardTrail` | High Orchard · trail wall and SipZip | Attic | (33,13.7,43.2) | (34,13.2,36.8) | 62 |  | [jpg](tour2/artOrchardTrail.jpg) |
| 43 | `artLavaCube` | Attic plaza · Sector 13 Lava Cube | Attic | (23,13.7,35) | (18.6,13.4,34.2) | 66 | new | [jpg](tour2/artLavaCube.jpg) |
| 44 | `artEmberPeak` | Attic plaza · Ember Peak | Attic | (21.5,13.7,19.5) | (17.2,14,22) | 72 | new | [jpg](tour2/artEmberPeak.jpg) |
| 45 | `artPlazaTerrace` | Attic plaza · Drifting Terrace | Attic | (16.5,13.7,47.4) | (10.0,14.2,50.2) | 62 |  | [jpg](tour2/artPlazaTerrace.jpg) |
| 46 | `artApronCart` | Dock apron · Stillgrove field cart | Station | (-85,1.7,55.5) | (-88,1.0,58.5) | 55 |  | [jpg](tour2/artApronCart.jpg) |
| 47 | `artDockSweep` | Dock · SweepVolt station | Station | (-57,1.7,79.5) | (-62.5,1.0,83.3) | 66 |  | [jpg](tour2/artDockSweep.jpg) |
| 48 | `artCrewTea` | Crew kitchen · tea station | Loop | (-47,7.65,15.2) | (-52,7.2,15.2) | 62 |  | [jpg](tour2/artCrewTea.jpg) |
| 49 | `artVeyr` | Guest lot · VEYR Scouts | Station | (-29.5,1.7,-27.8) | (-32.5,1.2,-31.9) | 62 |  | [jpg](tour2/artVeyr.jpg) |

`Canyon` and `roomCrystal` are not on the tour but were re-aimed too: [Canyon](tour2/Canyon.jpg), [roomCrystal](tour2/roomCrystal.jpg).

## Flagged for Steven and the seats

1. **Toys4 not on the tour.** `art-toys4.mjs` on `origin/main` is an empty module and there is no `applied/toys4.md` yet, so there is no portal or telekinesis toy to aim at. Add a view once that seat merges.
2. **Twinmoon Ridge panel is hidden.** The Fuzzwick placard (mascot at about (28.5, 38.4)) and the planting stand between every aisle and the panel on the wall at z 35.0, x 26.35 to 29.05. This is the same placement overlap flagged in tour.md and in outdoor.md. The tour view now shows the bonsai instead.
3. **`Canyon` is still a compromise.** The camera clears the screen's north end, but the 3.3 m screen still fills the right third of the frame. A real overlook needs the window cut (walkthrough issue 8).
4. **`roomCrystal` is interim.** Re-shoot it after the Crystal Choir seat lands.
5. **Little Lagoon at Cart eye.** The table top reads edge-on behind the large egg-shaped props in the foreground. Standing eye is the clearer view.
6. **`artStaticBloom`.** The earbuds are small at that distance. A closer camera is blocked by the L2/I island and the Pulse Garden beads.
