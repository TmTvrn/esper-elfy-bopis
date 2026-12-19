# Mountain Park · Study 02

**Open exploration.** These are choices to compare with the [first blueprints](../atlas/README.md). The playable store is unchanged. None of the dimensions, new names, character assignments or train stops are locked.

[Railway](rail.svg) · [Station](station.svg) · [North wing](north.svg) · [Grin Theatre](theatre.svg) · [Hover cart](express.svg) · [Searchable source data](catalog.tsv) · [Team TODO](../../../../coordination/README.md)

![Three hovering lantern cars framed by a canopy of curled ferns](fern.png)

## A ride through the property

A chime runs ahead of the train. Look up from the game table and three jewel colours slide across the glass. From the carriage the same table looks like a tiny circuit board.

![Train route over sampled terrain with two red cliff conflicts](rail.svg)

| Stop | x, z and boarding height in metres | Arrival from Luna | A walking space to try |
| --- | --- | --- | --- |
| Luna Garden | −24, −46, +7 | 0 s | A 4.8 m fern walk skirts the airship, then opens onto the heart window. Leave the direct entrance walk and the skiff viewpoint at 1.5, −32 clear. Test a platform lift beyond the motor court. |
| Sky Hall | 0, 48.5, +10.8 | 42 s | Cross at Attic height above the new east–west walk. Try a 24 m long side platform on the south, set back into z 42–46 with a lift connection. Keep boarding and waiting out of the orchard aisle. |
| Crown Fern | −9, 96, +18 | 77 s | A suspended 4 m loop with two widened viewing pockets. One looks down at the roof, the other looks through a folded frond toward the bore. The terrain is about 15 m below the stop. |
| Glass River | 97, −27, +11 | 114 s | Walk above the spray in a hollow seed cup. A 4 m dry terrace rejoins the wet grotto after the falls. Bring a cart by lift. |
| Night Meadow | 0, −98, +16 | 145 s | A dark 4 m boardwalk leads to a lift and low return bridge west of the skiffs. Leave tall planting outside the 18 m orbit reserve. |

The [simulation](train.mjs) follows a single three-car train over **990.2 m in plan**. A circuit takes **185.2 s**, including five 6 s stops. Test longer dwell with carts. At 11 m/s on straights, 5.6 m/s on 18 m bends and 1.6 m/s² acceleration and braking, the largest sampled grade is 9.3%. The model integrates horizontal travel. It omits vertical dynamics, banking, queues and emergency stops. Approach each proposed 24 m platform on a level straight. A cart rolls aboard through level doors and stays visible. The viewer lets the reader scrub the animation. A passenger in game would travel continuously.

The [earlier ceiling train](../study/train.md) circles the central show. The [Starfall display](../../../../art-source/shelf-atlas/display-lab/floor/starfall-train.js) stands on a separate viaduct. Try the passenger line alongside those studies before deciding whether three train motifs compete. Keep the [Undertow cart study](express.md) as a possible short indoor express. Walking still wins for short crossings. The two transit ideas can be tested independently.

### What needs carving

- Sample the [current terrain](../../../../art-source/shelf-atlas/display-lab/floor/surroundings.js) approximately every 20 cm along the centreline. Gold means the ground crosses a line 1 m below the guideway. About **198 m** need grading or tunnelling. Rock rises as much as **192 m above** the route. Give the long bore a dark beat, then let light through mineral seams. The 2 m map grid samples the height function. The rendered triangles and vegetation need separate checks.
- Red shows an additional **53 m** of possible overlap with the 662 primitive bounds of [Starfall](../../../../art-source/shelf-atlas/display-lab/floor/arrival.js). The two intervals run approximately from (34, −46) to (60, −41) and (60, 43) to (36, 48.5). Cut two openings into the sculpted flutes, then recheck the full bent train, portal trims, passenger eye lines and the waterfall. The box test extends 2.1 m either side, 1.1 m down and 3.7 m up. It flags possible conflicts conservatively.
- The train passes through the entire store at z 48.5, y 10.8. It stays beyond the [old central roof circuit](../study/train.md). Open the new walls and reserve the platform, lift, gates and roof volume. Keep the western support span clear of the freight road. Test the airship, stream, supports, paths, hillside, grotto access, railings and egress in a blockout. The pink walks are proposals, with no gradient or clearance certification.

![Jade promenade, cobalt cartridge tunnel, orange skiff court and train](crossing.png)

## The walking plan

![Proposed Station over the earlier entrance, Pond and spiral](station.svg)

Try **60 × 70 m** on Station versus the existing **60 × 46 m** hall. That is 52% more ground footprint. Of the extra 1,440 m², 300 m² are a sealed replenishment corridor at z 65–70. A 5 m cross walk at z 46–51 and a central 5 m walk to z 65 take 370 m². That leaves 770 m² including the internal walks, stops and merchandise. The old rear wall needs new openings. Rehang its displaced graphics on returns. Continue the west staff connection behind the freight lift, outside x −30. Check the [loading apron](https://github.com/TmTvrn/esper-elfy-bopis/issues/35) separately.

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

The north rectangles pass a static separation test against each other, the central aisle and the B and C reservations. Preserve 3.2 m through and 1.8 m bypass at the lifts. Measure package depth, support feet, door swings, sampling crowds and actual turning carts next. Reserve nothing on the public walks. Keep the two paths usable during shows.

## Two moods of slime

![Gloxnor over the return sluice](sluice.png)

Start with [Gloxnor](../../../../art-source/studies/sludge/Gloxnor.jpg) and [the leaking pipe](../../../../art-source/studies/sludge/Pipe.jpg). Hide the seam under a valve. Use a dry 4 m grate, a 3.2 m overhead minimum and a clear alternate walk. Keep splashes behind a lip. In the game, scroll two tiled UVs at different rates across opaque geometry. Add three tapered strands, a small strip of crest vertices and a painted foam ring. Freeze the distant bend, bake the wet highlight and offer a still pose. The reader includes a two-layer motion sketch for comparing sludge and water. Measure fill rate on hardware before adding translucency.

![Optional pocket weather bag and jelly bedroom together on a shelf](pocket.png)

Pocket Weather and Night Jelly are temporary titles for a shelf experiment inspired by two chat images intended for Local Astra. Local Astra owns the reference intake. The concept painting stays separate from the originals. If the same ideas arrive again, link the incoming views here. Try the bag river as three offset cards and let a single bead pull the blanket up to the sleeper’s eyes.

## The teeth and the playground

![West Loop theatre and bypass](theatre.svg)
![Mab and Devoura at the theatre](grin.png)

See the [character review](horror.md) and [82 evidence records](horror.tsv). Try a 26 × 19 m extension at x −30…−4, z 46…65. Move the old stage behind the baffles. Keep the 5 m public bypass on the **old** deck at z 41–46. Recheck rear-wall conflicts there. The painting proposes mood and scale. Replace the background Earth animals with the registered cast. Test the first reveal at both camera heights.

## What is actually placed

The [catalog](catalog.tsv) records **3,472 source rows** in this snapshot. They overlap. Only the 204 stock rows represent sellable IDs. The 47 bay rows are fixture families. Every one has a proposed department. Eleven stock IDs and ten bays change department relative to the first draft.

| Source | What the records establish |
| --- | --- |
| 454 cast rows | 423 active entries, 16 reserves, nine parts and six held parts. Placement does not establish model finish. |
| 151 scenes and six checkout samples | Includes retirements and cameos. Fourteen stocked dry makers share checkout with the six samples. |
| 116 images under art-source/studies | Includes 61 Critters, 30 sofubi, two elves, four sludge stills and 19 earlier fixture images. Twelve silhouettes are on a proposed redesign hold. Two earlier directions remain in the archive. |
| 37 numbered Critters and 23 other notes | Two intentional gaps. Leave 160 as reference only. Hold 175 until Ruffle and Raincurl have a shared story. |
| 1,412 [shelf atlas](../../../../art-source/shelf-atlas/README.md) sightings | 485 fictional, 204 real, 398 generic, 292 display and 33 uncertain. [Filing rules](shelf.py) group the original concept worlds, then use category and subject for mixed scenes. The 50 [front studies](../../../../art-source/shelf-atlas/pack-study/README.md) follow their sighting IDs. These are research destinations only. Private images are excluded. |
| 237 research families | 530 views. Use the action or package structure for original design. Never promote the source photo as finished store art. |
| 214 vendor jobs and 305 pieces of packaging art | Shared art lists its jobs. The first job supplies a filing location only. |
| 149 studio masters, 109 briefs and six intake paintings | 43 exact and 63 alternate links in the reviewed crosswalk. Twill, Chimepuff and Sliding Ridge still lack a matched master. |
| Two sketches | Optional shelf study from this review. No new products were created. |

This covers the listed ledgers. It cannot count loose ideas still in chat, unpushed work or future deliveries. The catalog is a department proposal. It does not promise that every package fits or assign a new SKU for each image.

### Local Astra intake

Keep private photography local. Put approved product references under the existing groups in `art-source/studies/` or an `inbox/<batch>/` subfolder. Run the catalog before assigning space. It writes unknown rows and reports them with a nonzero exit. Check exact duplicates and alternate views by eye. For an approved proposal add a row to [assign.tsv](assign.tsv) with source `image`, the relative filename, working name, zone and a short detail including the parent product for an alternate. Rebuild and review the diff. This scan includes untracked images in the study tree. Stage only intended files.

Try ten 1.5 m inserts with two rows of six 25 cm packages. Start with two each in Goo, Relay, Vinyl and Atelier, one each in Cloud and Skyway. That gives 120 theoretical front faces before spacing. Oversize boxes, ride-ons and working demonstrations need separate fit tests. Reallocate inserts when the actual mix arrives.

### Rebuild a private copy

Use Python 3.11+, Node 24, hydrated LFS art and the installed game dependencies. Run from this directory. The reader packs the art and the searchable index into one offline file. Keep it out of the public game export.

```sh
python3 catalog.py
python3 plates.py
python3 rail.py
python3 catalog.py --check
python3 check.py
node express.mjs
python3 book.py /tmp/Mountain-Park-Study-02.html
```

The checks compare the stock and vendor sources, exercise 101 simulated additions including an identical duplicate, parse the drawings, sample the train, and simulate 12 cart trips. Review the rendered reader at both phone and desktop sizes. The [shared team TODO](../../../../coordination/README.md) remains the work queue.
