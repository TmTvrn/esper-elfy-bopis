# Art Room applied · garden seat

[Art Room README](../README.md) · [Issue #45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) · scene code: [`art-garden.mjs`](../../../docs/plans/park/spring-arcade/art-garden.mjs)

Plan metres (x east, height, z north). Attic floor y 12.08. All new geometry is flat-colour primitives, grouped `garden2` (Attic, day) and `night2` (lights, shown with the Night button). Screenshots are in [`garden/`](garden/); every pair uses the same camera. Nothing was deleted or overwritten, and no source art was touched.

## Where things are

| Place | Bounds | Notes |
|---|---|---|
| **Ravine Club** | A4 High Orchard, level 2, x 26–35.5, z 35–52 | Its Canyon Daypack stock is on the east run **A4/W** (x 34.55–35.15, z 38.5–48.5; `placement-schedule.tsv`, bay A4-TRAIL-WALL). The room's brief and product packs (`docs/plans/park/revision/catalog.tsv`) also put the club here. |
| **Garden bench / Stillgrove stock** | Same room, A4 | Clay Letter Bed, Stillgrove Ripple, Rootlight and Garden Eden are on the same shared runs. Specimen Window and Misting Alcove are Stillgrove products in `products.tsv`. |
| **Glass roof** | x 26–33, z 37–47 | The existing seven-by-ten metre skylight with its pitched glass lantern (`model.mjs`). It sits over A4 only. |
| **Open Attic plaza west of A4** | x 14–26, z 36–48 | Free floor. Neighbours: ridge screen at x 20.6–21.25 (z 36–40), lift and riser at z 48+, bench at x 11.8. |
| **Quiet garden (REST)** | x −35.5…−18.5, z 0–12 | Other side of the Attic and a CARE room. Not used. |

## 1. Stillgrove atrium (Studio 068; 062–068 batch)

**Verdict:** keep the botanical atrium. Daylight through a glass ceiling. Preserve the palette, plant monster and right-hand display arrangement. Small downlights pick out the stone and shelving; use it as the daylight and focused-lighting reference.

**Placement choice:** the atrium is **High Orchard (A4)** itself. It already has the only glass roof on the Attic and Stillgrove stock, Rootlight and the trail-gear wall in the reference. The quiet garden is a CARE room with no roof opening and no retail, so it would have needed a new shell.

**Already in the blockout:** the lantern skylight, four green boughs with fruit, and the A4/E, A4/I and A4/W fixture runs.

**What I changed or placed:**
- **Stone wall (right-hand display):** pale stone courses behind the east run, x 35.16–35.5, z 37.6–49.9, 3.0–3.7 m high with a dipping rim and a rolled cap.
- **Stone shelving:** two bays of two ledges each, at z 37.9–40.7 and 46.4–49.3, y 14.4 and 15.0, with boxed stock (green cartons with copper facets).
- **Focused lighting:** eight brass wall downlights (x 34.98, y 15.86, z 38.2–48.7) aimed at the shelves. Three more cans hang from the lantern edge (x 33.7, z 40/44/47) on a brass track beam. By day they are brass cans. At night they show light cones, wall pools and real spotlights. There are also two daylight shafts from the lantern, falling south-west to north-east (guide §12 base and feature layers).
- **Hero plant (§5 layer 6):** the giant yellow flower on the "Stem & Soil" stone at the west threshold (24.55, z 38.4), with a rust soil cutaway framed in brass and amber roots.
- **Canopy (layer 2):** seven copper seed lanterns on cords, with amber drip beads (lit).
- **Middle layer (3):** four mossy boulders in the north bay.
- **Ground cover (4):** a moss strip along the stone wall's base.
- **Edge dressing (5):** roots at the sign and brass inlay.
- **Air (7):** 26 pollen motes.
- **Brass floor inlay (§12 path layer, §2 reveal):** a thin curved line from the west threshold, round the island, to the north bay.
- **Reveal (§2):** the plaza squeezes into a 2 m walk between the Mudberry yard and the screen, then the flower and the glass lantern open up. The stone wall and Ravine Club panel are the first view down the aisle.
- **Ravine Club dressing:** a stepped sandstone panel with a cobalt river running onto the pack run, an orange tent, and a navy daypack on a plinth (south end, x 32.2–35.2, z 36–37.7).

Screenshots: [day before](garden/atrium-before.jpg) · [day after](garden/atrium-after.jpg) · [night before](garden/atrium-night-before.jpg) · [night after](garden/atrium-night-after.jpg) · [threshold before](garden/threshold-before.jpg) · [after](garden/threshold-after.jpg) · [plan before](garden/plan-before.jpg) · [after](garden/plan-after.jpg).

## 2. Mudberry Garden Club (Studio 061; 001–061 batch)

**Verdict:** develop as a tactile climb-through playground near Ravine Club. Use the lettering's colours and texture for grip surfaces and tunnels. Integrate branded product and pricing signs with the play area.

**Placement choice:** the open Attic plaza immediately west of A4 (x 14.4–23.8, z 40.4–47.2). It is the nearest free floor to Ravine Club's wall and faces A4's open west side. A 2 m walk (x 23.8–25.9) stays clear between the yard and the A4 threshold. I kept off the ridge screen (x 20.6, z 36–40) and the lift, stage and riser blocks at z 48+. The quiet garden was too far from Ravine Club.

**Already in the blockout:** a bare plaza floor.

**What I placed:**
- **Bed:** a mud bed with a mud-brick rim in sandstone tones, a 2 m children's gate at x 15.4–17.4 on the south edge and a 3 m east gate.
- **Letters:** eight clay letters M-U-D-B-E-R-R-Y, 2.1 m tall on brick footings (x 15.25–23.1, z 45.6), each in the reference colour (green, coral, blue, orange, purple, teal, lime, coral). Each has two bead-tipped antennae and white grip knobs on the strokes.
- **Play pieces:**
  - a ball pit (x 16.6, z 43, 12 clay-ring lobes, 44 berry balls);
  - an S-curve crawl-through worm tunnel of coloured half-arches with dark mouths (x 18.7–22.4, z 41.4–43.3);
  - brick step stones;
  - three tactile grip mats.
- **Signs:** a cream "Garden Club" strip along the south edge, a "Mudberry Garden Club" banner on two tall stalks, and a Clay Letter Bed product table with a standing card. The **price tags are blank on purpose**, since I did not invent prices.
- **Planting layers (§5):** mud bed (landform), eight berry pods on cords (canopy), lime tendrils with teal orbs at the corners (middle), moss patches (ground), brick rim (edge), the big terracotta looped-scroll plant with amber beads at the east gate (hero), and pollen beads (air).
- **Night:** a warm base pool and a spotlight on the letters.

Screenshots: [before](garden/yard-before.jpg) · [after](garden/yard-after.jpg) · [grayscale before](garden/yard-gray-before.jpg) · [after](garden/yard-gray-after.jpg).

## 3. Character placements

| Image | Verdict | What I did | Where |
|---|---|---|---|
| **32 Sunpogo portrait** (001–061: "mascot candidate; try its colours and tactile scarf; leave the perfume out; no final selection") | Candidate, not chosen | A simple blockout mascot figure: teal crescent body, translucent ribbon curls with a pink star and orange clip, three yellow eyes, coral "o" mouth, coral ribbed knit scarf. No perfume. A **"Mascot candidate" placard** stands in front. | Star Post north-east corner dais at (−9.6, 0, 14.7). Sunpogo's drinks wall is at the east end of the Star Post, and the dais sits on the concourse next to it facing the Station entrance. [before](garden/sunpogo-before.jpg) · [after](garden/sunpogo-after.jpg) |
| **54 Pod Guard** ("keep the silhouette") | Keep | Armoured eye body with a red crest, spring arm tossing a seed and three clay pots, on a stone plinth | A4 north bay (31.7, 12.08, 50.5) |
| **56 Rootlight** ("keep the flower") | Keep | Tall leaf-shaped glass case with a glowing magenta flower, soil line and amber roots | A4 north bay (34.0, 12.08, 50.5) |
| **57 Drifting Terrace** ("keep the miniature garden") | Keep | Three-tier brick terrace with a brass rim, looped bonsai with amber beads and three fruit, downlit | A4 north bay (28.15, 12.08, 50.7) |
| **58 Archways** ("salvage the robot and the green forms with teal orbs; drop the letter A") | Salvage | A golden dome rover on wheels with a teal eye, and four lime tendrils with teal glass orbs. **No letter A.** | Mudberry yard (19.0, 40.95) and its corners |
| **113 Glowcurl** (keep as oversized wall ornament, standalone, possibly a small tag) | Keep | A 2.1 m carved wood disc with teal petal ring, olive pods and a gold spiral, plus one small hanging tag | A4 north wall, centre (28.15, 15.4, 51.68), above the terrace |
| **68 plant monster** (preserve) | Keep | Carried as the hero yellow flower at the threshold and the looped scroll plants. Not a literal monster. | See §1 |
| **61 Mudberry / 62 Mondomold** | Keep | Mudberry as §2. Mondomold's three-tentacle brick-ring island was **not placed**: it belongs to a product display, not to this area. | n/a |

Screenshots: [north bay before](garden/north-bay-before.jpg) · [after](garden/north-bay-after.jpg) · [Pod Guard and Rootlight before](garden/podguard-before.jpg) · [after](garden/podguard-after.jpg).

**Preserved:** the original blockout's four boughs, fixtures and the lantern are untouched. Rejected designs (Ripple, Flock Roller, Field Cart, 108, 109, 114) were not placed or removed. The Esper Elfy logo appears nowhere.

## Flags for Steven (not decided, not placed)

1. **Sunpogo is only a candidate.** The placard says so. Remove the figure or its dais if you would rather not show it yet.
2. **Dame Clast with the crystal creatures and Quiver Glop in the goo area.** `cast.tsv` already homes them at Understone S5 and Goo Falls S3. I did not add figures there: the scene has no named character figures at all and those rooms belong to other passes.
3. **Sniffle with Madam Lining as caretaker, Cabinet 13.** No placement was recorded.
4. **Pellune plush (105)** and the **Quantum Cookies creature (101).** Both are product art, so I left them to the products pass. Pellune's plush needs a fitting spot.
5. **Yolk** has a proposed home at High Orchard in `cast.tsv` but no verdict in the review, so I did not place it.
6. **Price tags** at the Mudberry product table are blank placeholders.
7. **Mudberry footprint.** It uses roughly 9.4 × 6.8 m of the Attic plaza. If A4 grows west later (the neon floorplan expands it to x 4–38), the yard will need to move or be absorbed.
8. **Play heights are blockout scale.** Letters at 2.1 m are meant as climb-through forms, not a safety-checked structure.

## Checks

- `node build.mjs` succeeds.
- `Sixth-Berth.html` opens with no page errors (headless, one browser at a time). I did not commit the rebuilt HTML or `views/`.
- Before shots use the same camera against the unmodified module (built to a separate file).
