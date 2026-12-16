# Three-stop pickup

Open the [private Wonder Wheel floor](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/) and choose **Three-stop pickup**. One dry order for Rill uses three adjacent fixtures at the front of The Station. All other stock remains scenery or part of Explore. The timed Cosmic Sprout order stays separate.

| Stop | Find | Confirm |
| --- | --- | --- |
| 30 · Tumble Yard | Bubble Boat near the middle | Link tote 03 first. Match the package, then scan the tote. |
| 21 · Discovery Lab | Canal Lock Set under the waterwheel | Any matching facing here works. |
| 17 · Try Me | Dinosaur Museum Set on the upper right | Confirm placement, type the bag count and attach the label. |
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

The tote swings into view. The scanner must hit the raised tag before the item counts. There is no competing tote in this trial. The code is a fictional game cue. This pilot has no customer records, network integration or real barcode reader. Keep field photos, raw text, labels and the local review gallery off the remote and out of builds.

**Later** · Consider shortages with a return-to-list option, substitutions and approval, loose oversize boxes, several totes, partial staging, delayed arrivals, retrieval exceptions and interruptions with resume. A removal screen alone cannot establish that every removal was a declined substitution. Grocery weighing and cold storage stay outside this toy workflow. Revisit broader inventory only after the catalog settles.

## Review

Two independent readers scored the raw browser captures against the same rubric. The first saw black props, repeated shelf interactions, clipped labels, shallow wall views and a post obscuring the customer. The second reviewed the corrected models, separate tote scan, aisle tables and five recoverable mistakes.

| Round | Displays /20 | Routes /20 | Discovery /15 | Pickup /20 | Interface /10 | Stability /15 | Total | Browser errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 03a349a · 35 frames | 17 | 14 | 12 | 16 | 8 | 10 | 77 | 0 |
| ca55131 · 45 frames | 18 | 16 | 13 | 18 | 9 | 13 | 87 | 0 |

Both repeated gate frames matched within each run. At the same cameras, draw calls fell from 612 to 350 at the entrance and 758 to 445 on the Loop. A separate 47-view sweep covered all department fronts. Remaining playtest questions include the unaided turn past Try Me, clearance at the Orbit court, quieter discoveries upstairs and sustained frame pacing on the target Mac. After scoring, the tote meter was replaced with bag status once packed.

Run `node --test tools/*.test.mjs` in this directory. The [level rubric](LEVEL-RUBRIC.md) scores a fresh review of screenshots and telemetry. With Chrome and Playwright installed, run `node tools/gauntlet.mjs /private/tmp/bopis-review-01` into an unused private folder. Add `--bays` for all 47 department approaches or `--pickup` for the shift alone. Fixed views freeze motion. Guided walks use real collisions. The second leg runs in real time and the other legs use extra 60 Hz steps. Browser frame intervals sample three fixed views, the live cart and a walk. These short samples do not measure sustained GPU performance. Keep captures local because some boxes contain research photos.
