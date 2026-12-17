# Save Sparky in BOPIS

[The roster](roster.tsv) preserves the visual review of every source model. Its first 361 rows follow the original Gallery order and use the original character names and image numbers. Image numbers have gaps. The last 93 follow the boss and companion order of `LIVE_MODELS`, including 15 separate parts. The first review records ideas and concerns about the initial pose. A hold can become a placement after a paint or staging fix.

To see **current placements**, run `node tools/casting.mjs` from the display lab. Use `--all`, `--placed` or `--unused` for a tab-separated list, or `--json` for individual stops, counts and sizes. The script reads the actual floor, counts a repeated character once and excludes the eight Blockhead Bullies. Shardling is the original amethyst crawler. An engine and a separate rail count as two model files but one character.

The current floor uses **432 of 454** source models in **742** placements. That covers 345 gallery figures and 87 boss and companion models, including nine separate parts or poses. The 22 reserves include six redundant parts and 16 designs held for scale, readability or theme. The [reference folder](refs/) holds the 361 original Gallery JPEGs from Save Sparky’s `assets/refs` at `1dd77aad` (CC0). Match the roster’s first column to the filename, for example [Shardling](refs/amethyst_crawler.jpg). The 93 boss and companion models have no corresponding Gallery JPEGs.

Ladder Track now gives Busling a three-stop climb instead of repeating the Motor Pool race. A bus stop replaces Rollergeist on the deck. The other two islands with new props are Orchard Dragons, where the egg shelf names the nursery, and Cozy Construct, where the cushions form an arch.

Two right-hand displays now use handmade props. In [Fold City](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=front14), a folded paper pendulum replaces Crinkleton in the clock tower opposite Scrivenfang. Find the seven remaining Crinkleton figures at Catch Me (`island-clawbox` and `prize-acts`). In [Charm pets](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=front11), a Buzzglow pixel sprite replaces Tidebauble opposite Pipkin Wisp. Find six Tidebaubles at Bubbleform (`tide`), and one at the bubble harp (`front31`). A sailboat rides on the other plinth at Tide and thunder (`front21`).

Two quarry figures now stay beside their crystals. Lift Crew demonstrates a strapped stone pallet and a striped hook in those bays. The Snap Caps machine keeps the dispenser but shows a star capsule and a striped one where two characters used to stand.

Seven more windows now show what the set does. Follow the rocket launch at Skyline Circuit, the Loungelev rocker in the miniature nursery, the flower gramophone at Sound Check, the crescent target at the orbital game, a golden lyre strung with bubbles, an arcade springboard and a wand dipped in a soap film. Each window keeps at least one inspectable figure. Nod Corker now perches on the Cuddle Corner crescent, leaving Orbitot at Moon Buddies. Dozer stays in the blanket fort. At Afterlight a quilted pillow drifts beneath Comethorn.

The two buttons on [the split controller](../floor/?visit=front9) now show Tracewalker and the Ion Gremlin from the Signal Club shelf. Pick them up there or see the original winners at Pixel Play.

In [Palace Charms](../floor/?visit=charms), Nacre stands under an arch of pearls between Nova Twinkle and Blush. The runway across the store pairs each of its six dolls with its own box. Follow the turning paper pinwheel to [Fold City](../floor/?visit=fold). Its tram and clock tower replace borrowed figures. At the construction windows, look for a survey truck beneath the rescue lifebuoy and a crystal rover beside Quakewright.

[The ring](../floor/?visit=ring) now features Gorm the Guzzler and Lord Gullet with a matching pair pack and a miniature training bag. Stumbleshanks has a hat act and a boxed set at [Pocket Circus](../floor/?visit=tricks). Look for Zippermaw at Vinyl Vault and the Gilt Wraith at Studio Arcade.

Run `node tools/toy-homes.mjs --all` for one proposed home per placed ID, `--props` for the twelve prop substitutions, or `--json` for the full report. Search a single ID with `node tools/toy-homes.mjs mab_milktooth`. The current proposal flags 27 IDs across different toy lines. It treats a window for the same product, a fitted part, a game pawn and a repeated box separately. Each site records a `pickable` count for stationary figures eligible for inspection. Check `stopsWithoutPickable` in the JSON report when recasting a window. It flags a display left with scenery alone, even if it still has a moving figure. Use `node --test tools/figure-aim.test.mjs` for the separate geometry and sightline checks. The original roster and Gallery numbering stay intact.

For a cloud checkout that shows text pointers, run `git lfs pull --include="art-source/shelf-atlas/display-lab/casting/refs/*.jpg"` from the repository root on `codex/design-guide`.

## Find a toy

Start the [Display Lab server](../README.md) and open [Where the toys live](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/casting/). Search by name, Gallery number, model ID or stop. **Review** shows the proposed cross-line checks. **Several stops** also includes legitimate demos and awards. **In reserve** shows source designs without a shelf. Inspect opens a walking visit. Cart view shows the approach from 95 cm. Copy the current URL to share a selection with someone running the lab. Restart the server after a layout change to refresh the report.


Open [Shardling at Deep Glow](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=geode&toy=amethyst_crawler) or [the Festival Herald behind Catch Me](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=prize-acts&toy=festival_herald) and choose **Explore store**. Press **E** to pick up the toy, **,** or **.** to turn it and **E** to return it. The moving crane still carries Snorkmaw. Inspect his standing copy at [Rampart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=rampart&toy=hazard_ogre).

Use `?visit=<stop>&toy=<model ID>` for a walkable start. A missing or obstructed model falls back to the stop’s wide view. Use `?shot=<stop>` for a still. Run `node tools/gauntlet.mjs NEW_PRIVATE_DIR --figures` to verify three arrivals and turn the toys in Chrome.

## A short collector walk

* Find [Cabinet 13](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cabinet) on The Loop. The seam down Hushlurk’s face links entry 17 to Mab Milktooth, entry 698. Look for Murmur in the little boxes. Compare the trio under Split Grins with their boxes below. The Cabinet 13 doorway now frames Countess Carbuncle.
* Compare [Witching Hour](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=witching) and the [arcade](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=glitch). The first uses a cake stand and candle figures. The second puts Redline inside a cabinet with its own joystick.
* Compare [Rampart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=rampart) and [Wreck Divers](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=divers). The castle’s wall pose already includes the stone face. Wreck Divers shows Anchor Annie standing and curled into her Cannonball pose.
* Look for the [arcade winners](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=kiosk&toy=scoreblaze) above their game cartridges and [the two pawns](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=games&toy=globbo_prime) on the Game Night finish line. Each repeats a figure from a different department.
* [Rail Rally](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=rally) uses the original engine in the boxed set and on the operating loop. The same train sits on the viaduct.

The private lab uses static poses extracted from the sibling game. Some figures use custom facet renderers. At Witching Hour, inspect [Drippet](../floor/?visit=witching&toy=wax_wailer) and [Ashen Tollbeast](../floor/?visit=witching&toy=bell_crawler). The new casts keep the wick and wax trails on Drippet and carry a patinated brass bell on four grounded hands. At Thimblewood, [Peony](../floor/?visit=thimble&toy=peony) has two leaf hands beneath six floating petals. At Abyss Club, [Brack](../floor/?visit=abyss&toy=brack) tips his walking tide pool forward so the smile clears the rim. Append `&cast=original` to see the previous surfaces from the original pack. The public game and its inventory are separate.
