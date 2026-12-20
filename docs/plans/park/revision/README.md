# Mountain Park · Study 02

**Open exploration.** These are choices to compare with the [first blueprints](../atlas/README.md). The playable store is unchanged. None of the dimensions, new names, character assignments or train stops are locked.

[Connected worlds](../connected-worlds.md) · [Gate approaches](gates.svg) · [Two walks home](crossing-walks.svg) · [Train section](sky.svg) · [Villa case](villa.svg) · [Railway](rail.svg) · [Station](station.svg) · [North wing](north.svg) · [Grin Theatre](theatre.svg) · [Hover cart](express.svg) · [Searchable source data](catalog.tsv) · [Team TODO](../../../../coordination/README.md)

**Start with the [floor](station.svg).** Enter the Garage through P2. Take the outside aisle around Model Kits, turn under the elbow and follow the chime east. When the gallery ends, the train appears over the river. Turn beneath the skiff and take the outside aisle past Playsets to P1. [Walk the measured route](gates.svg) before judging the paintings.

### How the paintings inform the plan

| Image sequence | Use on the floor | Keep open |
| --- | --- | --- |
| [Sky Hall staging](sky-hall-view.svg) → [painted key](sky-hall-promenade-v2.webp) · [inputs](sky-hall-promenade-v2.txt) | Carry the purchased pink villa through the next scene. Continue the two brass contacts across flush, framed glass. | The west Loop deck blocks a view directly up to the stop. The train runs west. Use the [section](sky.svg) for the reveal. |
| [Approach](lagoon-approach.svg) → [turn](lagoon-turn.svg) → [painted key](agate-lagoon-v2.webp) → [six-reference pass](agate-lagoon-v3.webp) · [key inputs](agate-lagoon-v2.txt) · [final inputs](agate-lagoon-v3.txt) | Keep Mycel, the red sofa and the shell. Use the [display case](villa.svg) to make the scale change work in S3. | The full garden needs a separate site. The two paintings have nearly identical staging and count as one idea. |

The staging drawings use screen coordinates. Only the plans and sections use world metres. The two first passes remain here for comparison, [promenade](sky-hall-promenade.webp) with [notes](sky-hall-promenade.txt) and [lagoon](agate-lagoon.webp) with [notes](agate-lagoon.txt). All six illustrations sit outside the 273 study images. The reader contains review copies. The [full-resolution masters and staging guides](masters/) are stored separately in Git LFS.

![Three hovering lantern cars framed by a canopy of curled ferns](fern.png)

## A ride through the property

A chime runs ahead of the train. Look up from the game table and three jewel colours slide across the glass. From the carriage the same table looks like a tiny circuit board.

![Train route over sampled terrain with two red cliff conflicts](rail.svg)

| Stop | x, z and boarding height in metres | Arrival from Luna | A walking space to try |
| --- | --- | --- | --- |
| Luna Garden | −24, −46, +7 | 0 s | A 4.8 m fern walk skirts the airship, then opens onto the heart window. Leave the direct entrance walk and the skiff viewpoint at 1.5, −32 clear. Test a platform lift beyond the motor court. |
| Sky Hall | 0, 49, +10.8 | 42 s | Cross at Attic height above the new east–west walk. Try a 24 m long side platform on the south, set back into z 42–46 with a lift connection. Keep boarding and waiting out of the orchard aisle. |
| Crown Fern | −9, 96, +18 | 77 s | A suspended 4 m loop with two widened viewing pockets. One looks down at the roof, the other looks through a folded frond toward the bore. The terrain is about 15 m below the stop. |
| Glass River | 97, −27, +11 | 114 s | Walk above the spray in a hollow seed cup. A 4 m dry terrace rejoins the wet grotto after the falls. Bring a cart by lift. |
| Night Meadow | 0, −98, +16 | 145 s | A dark 4 m boardwalk leads to a lift and low return bridge west of the skiffs. Leave tall planting outside the 18 m orbit reserve. |

The [simulation](train.mjs) follows a single three-car train over **990.2 m in plan**. A circuit takes **185.2 s**, including five 6 s stops. Test longer dwell with carts. At 11 m/s on straights, 5.6 m/s on 18 m bends and 1.6 m/s² acceleration and braking, the largest sampled grade is 9.3%. The model integrates horizontal travel. It omits vertical dynamics, banking, queues and emergency stops. Approach each proposed 24 m platform on a level straight. A cart rolls aboard through level doors and stays visible. The viewer lets the reader scrub the animation. A passenger in game would travel continuously.

This line crosses the store at Attic height only. Keep the [Night Circuit brief](../../../bopis-floor-plan-revisions.md#perimeter-hover-train) open. It asks for boarding on Station, Loop **and** Attic. Those lower two stops and their grades still need a section.

The [earlier ceiling train](../study/train.md) circles the central show. The [Starfall display](../../../../art-source/shelf-atlas/display-lab/floor/starfall-train.js) stands on a separate viaduct. Try the passenger line alongside those studies before deciding whether three train motifs compete. Keep the [Undertow cart study](express.md) as a possible short indoor express. Walking still wins for short crossings. The two transit ideas can be tested independently.

### What needs carving

- Sample the [current terrain](../../../../art-source/shelf-atlas/display-lab/floor/surroundings.js) approximately every 20 cm along the centreline. Gold means the ground crosses a line 1 m below the guideway. About **207 m** need grading or tunnelling. Rock rises as much as **156 m above** the route. Give the long bore a dark beat, then let light through mineral seams. The 2 m map grid samples the height function. The rendered triangles and vegetation need separate checks.
- Red shows an additional **53 m** of possible overlap with the 662 primitive bounds of [Starfall](../../../../art-source/shelf-atlas/display-lab/floor/arrival.js). The two intervals run approximately from (34, −46) to (60, −41) and (60, 43) to (36, 49). Cut two openings into the sculpted flutes, then recheck the full bent train, portal trims, passenger eye lines and the waterfall. The box test extends 2.1 m either side, 1.1 m down and 3.7 m up. It flags possible conflicts conservatively.
- The train passes through the entire store at z 49, y 10.8. At the old z 48.5 the 2.1 m half-width entered the Attic wall by 0.10 m. Moving the crossing 0.50 m north leaves 0.40 m to the wall. The boarding edge still needs a cut through it. It stays beyond the [old central roof circuit](../study/train.md). Open the new walls and reserve the platform, lift, gates and roof volume. Keep the western support span clear of the freight road. Test the airship, stream, supports, paths, hillside, grotto access, railings and egress in a blockout. The pink walks are proposals, with no gradient or clearance certification.

![Jade promenade, cobalt cartridge tunnel, orange skiff court and train](crossing.png)

## The walking plan

![Proposed Station over the earlier entrance, Pond and spiral](station.svg)

Try **60 × 70 m** on Station versus the existing **60 × 46 m** hall. That is 52% more ground footprint. Of the extra 1,440 m², 300 m² are a sealed replenishment corridor at z 65–70. Reserve the 30 m² band at z 46–46.5 for the old wall and the two thresholds. A 5 m crossing at z 46.5–51.5 and a central 5 m walk to z 65 take 367.5 m². That leaves **742.5 m²** including internal walks, stops and merchandise. Continue the west staff connection behind the freight lift, outside x −30. Check the [loading apron](https://github.com/TmTvrn/esper-elfy-bopis/issues/35) separately.

![Gates through the two display walls and approaches from P2 and P1](gates.svg)

**Station changes for this alternative.** The [first set ledger](../sets.tsv) describes the smaller hall. Its full east print wall and retained Split Grins position would obstruct these openings. Use the following moves only if testing this extension.

- Cut two 5 m gates centred at x ±18.3 through both the displays and the wall. Aim for 3.2 m headroom at the new openings. P2 on the earlier approach still has 2.4 m. Reuse the 6.1 m inner and 1.5 m outer sections on each side for shallow linings. Keep every edge inside the old footprint.
- Send the Ink Parade rollers to the S2 Crafts pad. Try a 5.4 m marquee and 2.96 m counter within the 6.16 m frontage. Send the Gloop pump to the Goo north wall, its mixer to the island and dry stock to arch 5. Reassign the old interaction points. These are frontage allowances. Check the actual packages, hand reach and service depth separately.
- The [connection check](connections.py) reads the [earlier design](../sketch.mjs) from the built floor. It sweeps the circumscribed circle of a 0.90 × 1.52 m cart along the drawn segments against fixtures in the bottom 2.3 m. The P2–P1 walk has at least **36 cm** to spare at P2. This tests one cart with free rotation. Wheel paths, staged shows, staff crossings and queues still need a moving test.

![Looking north along the track, with the western gallery blocking the line to the stop](sky.svg)

Try a river **under** a flush strip of glass on the public cross walk. An open planted channel like the painting would need a wider court. Keep warm lights low at shelf level. Use violet for the way home to the spring, a different silhouette at each portal and a steady pale light over every price. Let the sixth boat remain the central show.

![Scaled north wing with 18 fixtures](north.svg)

| Place | Palette and ceiling | Merchandise |
| --- | --- | --- |
| G1 Relay Works | Cobalt rubber, yellow enamel, pink contacts. Pass under the rib cage and see two halves click together. | 05 Robots, 09 Consoles, 10 Video Games, 11 Handhelds, 12 Electronics, 24 Studio Arcade, 33 Bit Parade, 34 Pocket Pixels and 44 Game Night. Mech kits face games. Keep general model kits in 13 by the rock garage. |
| R1 Cycles | Ochre trail wall with diagonal tracks overhead. | Loopwood Cycle, Dirt Angel and a one-wheel trial. |
| R2 Crawlers | Sooty iron ladder, worn orange treads. | 25 Motor Pool, Loop Hauler, jeep-like 4×4s and the relocated Ladder Track. Rebuild the approach outside the [Pond](https://github.com/TmTvrn/esper-elfy-bopis/issues/36). |
| R3 Hovercraft | Cool turquoise shadow crossing a rust arch. | Arc Forge, Gloss Garage, Zoomkin and a skiff study. Keep 03, 22 and 26 in S8 for playsets, rescue and small racers. |
| S3 Goo Falls | Green ropes fall past black pipe ribs. One wet hand reaches overhead. | Keep Gunkworks and the wells together. Try a saturated jelly shelf just beyond the grime. |
| L1 Grin Theatre | Soot, scab red, bone spots, then cold cyan. | The six Split Grins face the first of 13 curio pairs. Open the store-facing side only after two turns. |
| L2 Listening Room | Teal felt, matte brass and quieter shadows. | Synths, Echo Pulse, drums and Crown Chimes can spread into the former game bays. Test a sound-damped listening nook on each end. |

Keep the [Pond](../atlas/pond.md), [tills](../atlas/post.svg), Lantern Lift, Canteen, collector windows and [Attic](../atlas/attic.svg) as starting points. Extend the Loop only over the west wing. Leave double height over the canyon. Test a narrow viewing ledge at the edge. The old route tests need rerunning for any changed layout.

![Robot arcade](relay.png)
![Dry Canyon ride-ons](canyon.png)

![Angular contacts and a sweeping tire track return to the glass crossing](crossing-walks.svg)

The [walk comparison](crossing.py) follows two floor inlays past the same fixtures. It checks the cart’s bounding circle against the rectangles, tables and protected outer bypasses. The front and rear row gaps are 4.1 and 4.6 m. Beside each lift reserve, 3.3 m remains between z 53.1 and 56.4. The approach is open farther south here. At the rear, only 3.0 m remains between z 60.4 and the fixtures at 63.4. Keep the viewing pockets clear of these turns.

The north rectangles pass a static separation test against each other, the central aisle and the B and C reservations. Preserve 3.2 m through and 1.8 m bypass at the lifts. Measure package depth, support feet, door swings, sampling crowds and actual turning carts next. Reserve nothing on the public walks. Keep the two paths usable during shows.

## Two moods of slime

![Gloxnor over the return sluice](sluice.png)

Start with [Gloxnor](../../../../art-source/studies/sludge/Gloxnor.jpg) and [the leaking pipe](../../../../art-source/studies/sludge/Pipe.jpg). Hide the seam under a valve. Use a dry 4 m grate, a 3.2 m overhead minimum and a clear alternate walk. Keep splashes behind a lip. In the game, scroll two tiled UVs at different rates across opaque geometry. Add three tapered strands, a small strip of crest vertices and a painted foam ring. Freeze the distant bend, bake the wet highlight and offer a still pose. The reader includes a two-layer motion sketch for comparing sludge and water. Measure fill rate on hardware before adding translucency.

![Optional pocket weather bag and jelly bedroom together on a shelf](pocket.png)

**Pocket Weather** pairs with [Pocket Forest, 001](../../../../art-source/studies/frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_1.jpg). **Night Jelly** pairs with [Jelly Nightlight, 005](../../../../art-source/studies/frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_5.jpg). The two sketch records share the painting above. Each points to its original study in the catalogue. Try the bag river as three offset cards and let a single bead pull the blanket up to the sleeper’s eyes.

![Bubble Villa and the two lines from the approach to the display](villa.svg)

**Build the illusion at shelf scale first.** Replace the east presentation inside Bubbleform with a 2.10 × 0.70 m case. Keep the wand bins and west stock. Rehang displaced east facings before accepting the change. From (−20.45, 22) a stone fin reaching 1.12 m masks the 0.90 m tabletop while a 1.45 m roof peeks above it. From (−21.45, 19.50) both points are visible. This holds for eyes at 0.95 and 1.65 m in the section. The plan keeps a 1.20 m viewing strip beside a 1.60 m passing strip. Test the hand, loose sofa and reflections with the real model. The proposed garden remains a separate exploration.

## The teeth and the playground

![West Loop theatre and bypass](theatre.svg)
![Mab performs beneath the toothed velvet curtain of an alien Madame Devoura](grin-theatre-devoura.webp)

[Full resolution](masters/grin-theatre-devoura-nb3-4k.jpg) · [Nano Banana 3 prompt](https://aistudio.google.com/prompts/1eYlfrjwuMIzl_U7IFSwFaI-d0J3zNBEL) · [Original curtain stage](../grin-theatre.png) · [Wider hall](grin.png)

The combined study places Mab under Devoura’s living curtain again. The split guardian frames the collector aisle on the left.

See the [character review](horror.md) and [82 evidence records](horror.tsv). Try a 26 × 19 m extension at x −30…−4, z 46…65. Keep **4 m at z 40–44** on the old deck. The earlier 5 m strip ran through the displays. Retain Odd Squad and bay 39. Shift the former Windwonder wall 2.4 m west for music. Rehang six Split Grins cards in two rows in H3. Move its stage and retarget the box office and ring interactions. The original 6.18 m frontage cannot sit flat against a 4.75 m wall.

The doors run from x −27.2 to −25 and −11.9 to −9.7 on Loop only. The terrace approach leaves 35 cm beyond the cart radius. The route through the 2.2 m doors leaves 21 cm. A ray missing the first screen on the outer side continues toward the return screen or side wall. A continuous partition closes the inner side. Assume opaque full-height walls to 3.2 m. Check spill light, audio and entry queues in a blockout.

The painting proposes mood and scale. Test the first reveal at both camera heights.

## What is actually placed

The [catalog](catalog.tsv) records **3,629 source rows** in this snapshot. They overlap. Only the 204 stock rows represent sellable IDs. The 47 bay rows are fixture families. Every one has a proposed department. Eleven stock IDs and ten bays change department relative to the first draft.

| Source | What the records establish |
| --- | --- |
| 454 cast rows | 423 active entries, 16 reserves, nine parts and six held parts. Placement does not establish model finish. |
| 151 scenes and six checkout samples | Includes retirements and cameos. Fourteen stocked dry makers share checkout with the six samples. |
| 273 images under art-source/studies | 61 Critters, 57 sofubi, two elves, four sludge stills, 19 earlier fixtures, 19 park panoramas, 27 liminal studies and 84 world references. Twelve silhouettes remain on redesign hold. The 27 recent sofubi fronts record display uses, including paired views. |
| Within those 84 world references | 30 customer candidates, 35 monsters, three Serpent figure ideas, two pose and chamber studies, ten T6 scenes, one external night garden and three archived logo variants. Elfy belongs to this world. Keep the logo out of the game and use the external garden for visual study only. |
| 37 numbered Critters and 23 other notes | Two intentional gaps. Leave 160 as reference only. Hold 175 until Ruffle and Raincurl have a shared story. |
| 1,412 [shelf atlas](../../../../art-source/shelf-atlas/README.md) sightings | 485 fictional, 204 real, 398 generic, 292 display and 33 uncertain. [Filing rules](shelf.py) group the original concept worlds, then use category and subject for mixed scenes. The 50 [front studies](../../../../art-source/shelf-atlas/pack-study/README.md) follow their sighting IDs. These are research destinations only. Private images are excluded. |
| 237 research families | 530 views. Use the action or package structure for original design. Never promote the source photo as finished store art. |
| 214 vendor jobs and 305 pieces of packaging art | Shared art lists its jobs. The first job supplies a filing location only. |
| 149 studio masters, 109 briefs and six intake paintings | 43 exact and 63 alternate links in the reviewed crosswalk. Twill, Chimepuff and Sliding Ridge still lack a matched master. |
| Two sketches | Optional shelf study from this review. No new products were created. |

**REF** is the reference library. Its 123 entries have no physical footprint. Seven additional liminal images have Goo shelf or garden proposals. The world sheet numbers belong to a separate collection from the Critter numbers. Search the source name as well as the number.

This covers the listed ledgers. It cannot count loose ideas still in chat, unpushed work or future deliveries. The catalog is a department proposal. It does not promise that every package fits or assign a new SKU for each image.

### Local Astra intake

Steven’s original photography is public CC0. Put approved product references under the existing groups in `art-source/studies/` or an `inbox/<batch>/` subfolder. Run the catalog before assigning space. It writes unknown rows and reports them with a nonzero exit. Check exact duplicates and alternate views by eye. For an approved proposal add a row to [assign.tsv](assign.tsv) with source `image`, the relative filename, working name, zone and a short detail including the parent product for an alternate. Rebuild and review the diff. This scan includes untracked images in the study tree. Stage only intended files.

Try ten 1.5 m inserts with two rows of six 25 cm packages. Start with two each in Goo, Relay, Vinyl and Atelier, one each in Cloud and Skyway. That gives 120 theoretical front faces before spacing. Oversize boxes, ride-ons and working demonstrations need separate fit tests. Reallocate inserts when the actual mix arrives.

### Rebuild a private copy

Use Python 3.11+, Node 24, hydrated LFS art and the installed game dependencies. Run from this directory. The reader packs the art and the searchable index into one offline file. Keep it out of the public game export.

```sh
python3 catalog.py
python3 plates.py
python3 crossing.py
python3 connections.py
python3 frames.py
python3 rail.py
python3 catalog.py --check
python3 check.py
node express.mjs
python3 book.py /tmp/Mountain-Park-Study-02.html
```

The checks compare the stock and vendor sources, exercise 101 simulated additions including an identical duplicate, parse twelve drawings, test the gates, north walks, theatre and villa, sample the train, and simulate 12 cart trips. Review the rendered reader at both phone and desktop sizes. The [shared team TODO](../../../../coordination/README.md) remains the work queue.
