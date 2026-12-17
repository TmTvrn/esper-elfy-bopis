# Three-stop pickup

Open the [private Wonder Wheel floor](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/) and choose **Three-stop pickup**. One dry order for Rill uses three adjacent fixtures at the front of The Station. All other stock remains scenery or part of Explore. The timed Cosmic Sprout order stays separate.

| Stop | Find | Confirm |
| --- | --- | --- |
| 30 · Tumble Yard | Bubble Boat near the middle | Link tote 03 first. Match the package, then scan the tote. |
| 21 · Discovery Lab | Canal Lock Set under the waterwheel | Any matching facing here works. |
| 17 · Try Me | Orbit League Stadium Set on the upper right | Confirm placement, type the bag count and attach the label. |
| Stage 03 | Rack near the front windows | Scan the location. When Rill arrives, scan the labeled bag on the right. |
| Bay 03 | Gold car outside, through the center doors | Read the four digits, type them, verify and hand over the bag. |

**E**, Space or click confirms. Walk with WASD, follow the gold dots or press **F** for a guided walk to the current stop. Manual movement cancels the guide. **Tab** toggles the map. **Backspace** corrects digits. **Esc** pauses. A wrong package, missing location, wrong bay or failed code leaves the current task open.

## What the field study supports

The local index covers 103 photographs and excludes 14 duplicate contact sheets. Numbers below refer to the original manifest rows. The pictures span several orders. The sequence combines observations from each.

| Frames | Evidence | Toy adaptation |
| --- | --- | --- |
| 7–14, 60 | Start or resume a batch, numbered cart slots, separate tote labels | One assigned slot. The tote travels with the player. |
| 18–23, 27–31 | Product image, shelf address, destination tote and retry options | Aim checks the actual shelf artwork and facing. Progress increments on placement. |
| 17, 39–47, 54–62 | Pick summary, bag and loose counts, label printing | Three toys fill one bag. Bag and tote are distinct. |
| 48–53, 63–67 | A location can be required before a unit scan, even with an ambiguous hint | Explicit rack scan, persistent labeled bag until retrieval. |
| 68–80 | Nearby and arrived states, time waiting, retrieval, wrong unit, removal checklist | Instant simulated check-in after staging. Wait ends at handoff. |
| 81–87 | Stall and car information, verified status and completion are separate | Outside post, fictional driver code and explicit release. |

The nine Stadium Set cartons share their illustration with Tumble Yard. The handheld checks the shelf address as well as the print. The [archive floor](floor/?archive=1) keeps the original Dinosaur Museum Set order and label at 17.

The tote swings into view. The scanner must hit the raised tag before the item counts. There is no competing tote in this trial. The code is a fictional game cue. This pilot has no customer records, network integration or real barcode reader. Keep field photos, raw text, labels and the local review gallery off the remote and out of builds.

**Later** · Consider shortages with a return-to-list option, substitutions and approval, loose oversize boxes, several totes, partial staging, delayed arrivals, retrieval exceptions and interruptions with resume. A removal screen alone cannot establish that every removal was a declined substitution. The playable pilot stays dry. Cold storage is a separate study below. Revisit broader inventory only after the catalog settles.

## Pickup room study

[Open the employee handheld and staging aisle](staging/index.html) directly in a browser. No server, player input or active shift is required. Choose an order, move along the timeline and select a label on the handheld to find it in the room. **Order history** shows the records behind each moment. The other two orders stay staged for comparison.

| Example | What changes |
| --- | --- |
| Rill · 4472 | Three toys in one dry bag. Tote 03, bag B01, address A03 and Bay 03 identify different things. |
| Pip · 4473 | One toy, juice and an ice pop take three locations. Compare **Staging** with **Retrieving** to see how a partially moved order appears. |
| Moro · 4474 | A ride-on car gets a loose label and a low parking space. One bag plus one loose box means two labels at carryout. |

**Observed at Safeway** · Frames 48–56 show location-first feedback and progress by zone. Frames 63–70 show cabinets facing open shelves, location cards, dark totes and an orange cart. Frames 71–79 show an approaching customer, several storage locations, a wrong read and partial retrieval. The examples combine evidence across orders.

**Proposed for BOPIS** · Put the packing bench at the store end, keep the cart to one side and leave a straight lane to curbside. Use big address plates that stay visible behind a full cart. The drawing opens the aisle for visibility. The specific doors, labels, capacity and assignments are invented. A label stays with its parcel when the location changes. Check-in and staging progress are independent. In this study each slot holds one label, all labels need storage before retrieval and the bay needs a complete cart before verification. A rejected read changes no counts. The real app’s full rules remain unknown.

**In the 3D store** · Choose Explore store. **U** opens onto the [pickup room](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=holding). It shows a static Ready snapshot. Compare the [carryout board](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=carryout) with the [dry rack](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=dryRack) and [cold cabinets](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=coldHold). The cabinet doors carry bag tickets. The marked lane leads back to the crew hallway and the pickup counter. The existing three-stop shift still uses Stage 03 at the windows.

**Snack experiment** · **X** visits [Snack Express](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=snacks), a small checkout display with packaged snacks, a slim cooler and a freezer basket for wrapped treats. Repeat one toy line’s graphics on its drink and ice pop. In back, reserve separate chilled and frozen pickup space opposite dry stock. Keep the crew fridge separate. Compare one order across three holds against the dry baseline before expanding food. If freezer space costs a toy fixture, start with drinks and shelf snacks.

The [NVIDIA props](scenery/operations.md) appear only in the private 3D store. The handheld study uses original vector placeholders. The replay is local and resets on refresh. Shared shelves, removals, substitutions and multiple active runners are deferred. Test with `node --test tools/staging.test.mjs` from the Display Lab directory.

## Review

Two independent readers scored the raw browser captures against the same rubric. The first saw black props, repeated shelf interactions, clipped labels, shallow wall views and a post obscuring the customer. The second reviewed the corrected models, separate tote scan, aisle tables and five recoverable mistakes.

| Round | Displays /20 | Routes /20 | Discovery /15 | Pickup /20 | Interface /10 | Stability /15 | Total | Browser errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 03a349a · 35 frames | 17 | 14 | 12 | 16 | 8 | 10 | 77 | 0 |
| ca55131 · 45 frames | 18 | 16 | 13 | 18 | 9 | 13 | 87 | 0 |

Both repeated gate frames matched within each run. At the same cameras, draw calls fell from 612 to 350 at the entrance and 758 to 445 on the Loop. A separate 47-view sweep covered all department fronts. Remaining playtest questions include the unaided turn past Try Me, clearance at the Orbit court, quieter discoveries upstairs and sustained frame pacing on the target Mac. After scoring, the tote meter was replaced with bag status once packed.

Run `node --test tools/*.test.mjs` in this directory. The [level rubric](LEVEL-RUBRIC.md) scores a fresh review of screenshots and telemetry. With Chrome and Playwright installed, run `node tools/gauntlet.mjs /private/tmp/bopis-review-01` into an unused private folder. Add `--bays` for all 47 department approaches or `--pickup` for the shift alone. Fixed views freeze motion. Guided walks use real collisions. The second leg runs in real time and the other legs use extra 60 Hz steps. Browser frame intervals sample three fixed views, the live cart and a walk. These short samples do not measure sustained GPU performance. Keep captures local because some boxes contain research photos.
