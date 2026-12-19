# Lean test suite

Steven asked for fewer tests. This branch keeps 27 test files and deletes 273. The store is about to be remodelled, so per-display pins would mostly break and be rewritten. The kept files guard store-wide rules and tools people run.

The deleted tests remain in git history at origin/main `c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe`.

## Counts

Tests are the counts that `node --test` reports. The lab count is for `node --test tools/*.test.mjs`. `test_cutout.py` is counted as a file only.

| Group | Files before | Files after | Lines before | Lines after | Tests before | Tests after |
|---|---:|---:|---:|---:|---:|---:|
| Display Lab | 268 | 14 | 31,744 | 1,710 | 1,440 | 83 |
| game/test | 10 | 8 | 1,209 | 1,066 | 65 | 59 |
| Other | 22 | 5 | 1,690 | 556 | 67 | 27 |
| **Total** | **300** | **27** | **34,643** | **3,332** | **1,572** | **169** |

## Keep

| Group | File | Reason |
|---|---|---|
| Lab | `art-source/shelf-atlas/display-lab/tools/route.test.mjs` | Store-wide walk: Explore shortcuts clear every display, all 47 displays on three floors, ramps, rails, tour, grounds and crew stops |
| Lab | `art-source/shelf-atlas/display-lab/tools/lift-access.test.mjs` | Lift access on every floor, cart passing at landings, bridges and level thresholds |
| Lab | `art-source/shelf-atlas/display-lab/tools/privacy.test.mjs` | Privacy doors screen their openings and clear a fast crossing |
| Lab | `art-source/shelf-atlas/display-lab/tools/visibility.test.mjs` | Culling and picking through walls across floors |
| Lab | `art-source/shelf-atlas/display-lab/tools/figure-aim.test.mjs` | Figure aim and inspection picking against the live layout |
| Lab | `art-source/shelf-atlas/display-lab/tools/post-shop.test.mjs` | Shop target picking and Star Post stock |
| Lab | `art-source/shelf-atlas/display-lab/tools/product-guide.test.mjs` | Product guide answers against live shop stock |
| Lab | `art-source/shelf-atlas/display-lab/tools/guide-topics.test.mjs` | Guide topics stay in sync with features, shop and levels |
| Lab | `art-source/shelf-atlas/display-lab/tools/texture-stream.test.mjs` | Texture streaming and LabScene loading |
| Lab | `art-source/shelf-atlas/display-lab/tools/touch-visit.test.mjs` | Touch controls; the lab README pairs it with input.test.js and the touch proof |
| Lab | `art-source/shelf-atlas/display-lab/tools/neon.test.mjs` | Neon cabinet editions; the wave-0 LFS checkpoint depends on it |
| Lab | `art-source/shelf-atlas/display-lab/tools/check-vendor-mesh.test.mjs` | Unit test for the check-vendor-mesh sculpt QA tool |
| Lab | `art-source/shelf-atlas/display-lab/tools/hall.test.mjs` | Guards wave 1 work (restored at the Neon director's review) |
| Lab | `art-source/shelf-atlas/display-lab/tools/study-queue.test.mjs` | Guards wave 1 work (restored at the Neon director's review) |
| Game | `game/test/input.test.js` | Save keys, bindings, keyboard and pointer look |
| Game | `game/test/controls.test.js` | Control actions reach the movement system |
| Game | `game/test/movement.test.js` | Player movement and collision (collision-world and player-state are used by Explore) |
| Game | `game/test/core.test.js` | Events, rect, RNG and spatial grid |
| Game | `game/test/world.test.js` | World builder, fixtures and stocking that the build relies on |
| Game | `game/test/game-utils.test.js` | `CollisionWorld.slide` and other shared game utilities that Explore uses |
| Game | `game/test/route.test.js` | `createRoutePlanner`, used by the lab's `floor/levels.js` |
| Game | `game/test/order.test.js` | `Order`, imported by the lab's `floor/play.js` |
| Other | `docs/terms.test.mjs` | Design guide term filter |
| Other | `tools/check-sculpt.test.mjs` | Unit test for tools/check-sculpt.mjs, used by the Neon sculpt QA |
| Other | `coordination/check-in.test.mjs` | Offline tests for the team check-in watcher |
| Other | `coordination/vendor/stock/stock.test.mjs` | Stock ledger integrity (physical stock and guide) |
| Other | `coordination/vendor/jpegmini/indexes.test.mjs` | Vendor-production integrity: the production indexes match the last conversion |

## Delete

### Per-cast, per-sculpt and per-finish pins (82)

Pin triangle budgets, materials, contacts and carton fit for one figure or batch. The Phase 2 remodel will replace them.

`batch-casts.test.mjs`, `bell-cast.test.mjs`, `bolide-nacre-casts.test.mjs`, `brack-cast.test.mjs`, `breeze-casts.test.mjs`, `cast-contacts.test.mjs`, `casting.test.mjs`, `clockwork-casts.test.mjs`, `companion-casts.test.mjs`, `companion-poses.test.mjs`, `crown-casts.test.mjs`, `crystal-casts.test.mjs`, `dream-casts.test.mjs`, `eddy-cast.test.mjs`, `expedition-casts.test.mjs`, `fan-casts.test.mjs`, `finish-fibers.test.mjs`, `finish-glass.test.mjs`, `finish-liquids.test.mjs`, `forest-casts.test.mjs`, `gallery-finish.test.mjs`, `gauge-cast.test.mjs`, `gesture-casts.test.mjs`, `glass-casts.test.mjs`, `globbo-cast.test.mjs`, `gloop-casts.test.mjs`, `goo-casts.test.mjs`, `guardians-casts.test.mjs`, `inclusions-casts.test.mjs`, `journey-casts.test.mjs`, `keepsake-casts.test.mjs`, `kitchen-garden-casts.test.mjs`, `local-sculpt-finish.test.mjs`, `lode-bristle-cast.test.mjs`, `manor-casts.test.mjs`, `marionette-casts.test.mjs`, `material-finishes.test.mjs`, `mineral-casts.test.mjs`, `nightlight-casts.test.mjs`, `oddle-casts.test.mjs`, `orbit-casts.test.mjs`, `patina-cast.test.mjs`, `peony-cast.test.mjs`, `performance-cast.test.mjs`, `pocket-casts.test.mjs`, `potbloom-cast.test.mjs`, `prism-casts.test.mjs`, `scoria-cast.test.mjs`, `settee-cast.test.mjs`, `shimmer-casts.test.mjs`, `sparks-casts.test.mjs`, `stardust-casts.test.mjs`, `streams-casts.test.mjs`, `surf-casts.test.mjs`, `thumb-cast.test.mjs`, `treasures-casts.test.mjs`, `vendor-sculpt-10-finish.test.mjs`, `vendor-sculpt-11-finish.test.mjs`, `vendor-sculpt-12-finish.test.mjs`, `vendor-sculpt-13-finish.test.mjs`, `vendor-sculpt-14-finish.test.mjs`, `vendor-sculpt-15-finish.test.mjs`, `vendor-sculpt-16-finish.test.mjs`, `vendor-sculpt-17-finish.test.mjs`, `vendor-sculpt-18-finish.test.mjs`, `vendor-sculpt-19-finish.test.mjs`, `vendor-sculpt-20-finish.test.mjs`, `vendor-sculpt-21-finish.test.mjs`, `vendor-sculpt-3-finish.test.mjs`, `vendor-sculpt-4-finish.test.mjs`, `vendor-sculpt-5-finish.test.mjs`, `vendor-sculpt-6-finish.test.mjs`, `vendor-sculpt-7-finish.test.mjs`, `vendor-sculpt-8-finish.test.mjs`, `vendor-sculpt-9-finish.test.mjs`, `vendor-sculpt-finish.test.mjs`, `vendor-sculpts-2.test.mjs`, `vendor-sculpts.test.mjs`, `vintage-casts.test.mjs`, `volt-cast.test.mjs`, `wave-cast.test.mjs`, `workshop-casts.test.mjs`

### Per-display and per-fixture pins (111)

Pin hand-tuned coordinates, counts and clearances for one display. The remodel will move or replace them.

`arcade-cases.test.mjs`, `atomizers.test.mjs`, `batch-five.test.mjs`, `calyx-orbit.test.mjs`, `canal-show.test.mjs`, `charmbar.test.mjs`, `climatehatch.test.mjs`, `coatroom.test.mjs`, `cold-drinks.test.mjs`, `cradle-display.test.mjs`, `crew-balance.test.mjs`, `deep-glow-display.test.mjs`, `dewdrop-minnow.test.mjs`, `drippet.test.mjs`, `enamel-tide.test.mjs`, `endcaps.test.mjs`, `express-inlay.test.mjs`, `fieldclub.test.mjs`, `finders-hunt.test.mjs`, `finders-shelf.test.mjs`, `firstcrack.test.mjs`, `foam-arcade.test.mjs`, `foodline.test.mjs`, `forge-choir-lamps.test.mjs`, `frostbox.test.mjs`, `gallery-glass-mounts.test.mjs`, `gallery-glass.test.mjs`, `gallery.test.mjs`, `game-shelf.test.mjs`, `gardenbench.test.mjs`, `gearbench.test.mjs`, `glidebay.test.mjs`, `goowells.test.mjs`, `grins-display.test.mjs`, `gunkworks.test.mjs`, `habitats.test.mjs`, `inkmaze.test.mjs`, `island-identity.test.mjs`, `island-stories.test.mjs`, `jarbar.test.mjs`, `jawbox-site.test.mjs`, `jawbox.test.mjs`, `keepsake-book.test.mjs`, `keepsake.test.mjs`, `kickturn.test.mjs`, `knitrail.test.mjs`, `lampstudio.test.mjs`, `listening-table.test.mjs`, `lockworks.test.mjs`, `luna-crest.test.mjs`, `lunarvine.test.mjs`, `monster-maker.test.mjs`, `moon-theatre.test.mjs`, `moonmilk.test.mjs`, `night-market.test.mjs`, `patchbay-desk.test.mjs`, `patchbay-loop.test.mjs`, `patchjam.test.mjs`, `pearl-palace.test.mjs`, `perfume-mirror.test.mjs`, `personal-gifts.test.mjs`, `picnic-crest.test.mjs`, `picnic-details.test.mjs`, `picnic-family.test.mjs`, `play-tables.test.mjs`, `plush-life.test.mjs`, `pocket-duo.test.mjs`, `pocketjam.test.mjs`, `pogoform.test.mjs`, `pondpals.test.mjs`, `powerbay.test.mjs`, `prop-windows.test.mjs`, `rainfilm.test.mjs`, `readingroom.test.mjs`, `rear-shelves.test.mjs`, `reelroom-offline.test.mjs`, `reelroom-shelf.test.mjs`, `reelroom-state.test.mjs`, `ridecharge.test.mjs`, `riftwick-pack.test.mjs`, `riftwick-shelf.test.mjs`, `riftwick.test.mjs`, `rotors.test.mjs`, `scentbar.test.mjs`, `shop-windows.test.mjs`, `shuttle-life.test.mjs`, `sipzip-bottles.test.mjs`, `sipzip-trial.test.mjs`, `sky-nectar.test.mjs`, `sleepy-displays.test.mjs`, `softcourse.test.mjs`, `sproutlab.test.mjs`, `starfall-train.test.mjs`, `stitch-kits.test.mjs`, `sweepvolt.test.mjs`, `tide-race.test.mjs`, `toy-homes.test.mjs`, `traildeck.test.mjs`, `trapeze-tower.test.mjs`, `treats.test.mjs`, `twill.test.mjs`, `updraft.test.mjs`, `vitratrack.test.mjs`, `voice-boxes.test.mjs`, `wash-chimes.test.mjs`, `welcome-parade.test.mjs`, `window-stock.test.mjs`, `windveil.test.mjs`, `workshop-nook.test.mjs`, `workshop-passage.test.mjs`, `zoomkin.test.mjs`

### Local geometry checks covered by the store-wide set (28)

Per-area walks, framing, lift rides and freight sweeps that route, lift-access, privacy and visibility already cover store-wide.

`arrival-links.test.mjs`, `cart-shadows.test.mjs`, `counter-walk.test.mjs`, `crew-post.test.mjs`, `crew-space.test.mjs`, `curve.test.mjs`, `end-framing.test.mjs`, `forecourt-post.test.mjs`, `forecourt.test.mjs`, `freight-geometry.test.mjs`, `freight-map.test.mjs`, `freight-ride.test.mjs`, `front-doors.test.mjs`, `front-framing.test.mjs`, `front-walk.test.mjs`, `guest.test.mjs`, `hero-clearance.test.mjs`, `kiosk-visibility.test.mjs`, `lift-geometry.test.mjs`, `lift-ride.test.mjs`, `lobby-post.test.mjs`, `promenade.test.mjs`, `quiet-side.test.mjs`, `rear-framing.test.mjs`, `terrace.test.mjs`, `terrain.test.mjs`, `three-trails.test.mjs`, `wayfinding.test.mjs`

### FLASHFOLD order, pickup, staging and checkout flows (15)

Set aside by decision 8.

`checkout.test.mjs`, `counter-porters.test.mjs`, `crew-relay.test.mjs`, `operations.test.mjs`, `pickup-archive.test.mjs`, `pickup-order.test.mjs`, `pickup-route.test.mjs`, `rail-relay.test.mjs`, `receiving.test.mjs`, `shift-ticket.test.mjs`, `shopper-route.test.mjs`, `shopper-service.test.mjs`, `staging.test.mjs`, `star-shoppers.test.mjs`, `vendor-counter.test.mjs`

### One-off generated art, print and catalog stats (18)

Check one-time outputs or editorial copy rather than an invariant.

`art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/test_cutout.py`, `atlas-life.test.mjs`, `brands.test.mjs`, `browsing.test.mjs`, `controller-fit.test.mjs`, `counter-cards.test.mjs`, `counter-paper.test.mjs`, `curio-packs.test.mjs`, `department-signs.test.mjs`, `first-play.test.mjs`, `hidden-folds.test.mjs`, `maker-stories.test.mjs`, `mesh-audit.test.mjs`, `originals.test.mjs`, `presentation.test.mjs`, `prints.test.mjs`, `rideprints.test.mjs`, `wonder.test.mjs`

### Per-vendor delivery tests (17)

Pin one vendor drop. `jpegmini/map.test.mjs` pins the counts and byte totals of one conversion table that the kept `indexes.test.mjs` already reads. `jpegmini/verify.test.mjs` unit-tests `verifyMaster` with synthetic buffers. It was dropped because the policy keeps one vendor-production test, and `indexes.test.mjs` checks the real production indexes and masters instead of synthetic inputs. `verify.mjs` itself is unchanged.

`coordination/vendor/boatyard/boatyard.test.mjs`, `coordination/vendor/calyx/calyx.test.mjs`, `coordination/vendor/canal/canal.test.mjs`, `coordination/vendor/deepglow/deepglow.test.mjs`, `coordination/vendor/goowells/goowells.test.mjs`, `coordination/vendor/gunkworks/gunkworks.test.mjs`, `coordination/vendor/jpegmini/map.test.mjs`, `coordination/vendor/jpegmini/verify.test.mjs`, `coordination/vendor/monster-maker/monster-maker.test.mjs`, `coordination/vendor/moonmilk/flight.test.mjs`, `coordination/vendor/moonmilk/moonmilk.test.mjs`, `coordination/vendor/patchbay/patchbay.test.mjs`, `coordination/vendor/postcards/postcards.test.mjs`, `coordination/vendor/showroom/showroom.test.mjs`, `coordination/vendor/spoons/spoons.test.mjs`, `coordination/vendor/stream/stream.test.mjs`, `coordination/vendor/turntable/turntable.test.mjs`

### Public game slice flows (2)

Shift and store-look tests for the public slice. Decision 10 supersedes decision 8's clause about keeping the existing game tests. The order, route and game-utils tests stay because Explore imports that code.

`game/test/shift.test.js`, `game/test/store-look.test.js`

Lab paths are relative to `art-source/shelf-atlas/display-lab/tools/`.

## Notes

- No test covers `display-lab/tools/serve.mjs`, so there was no server test to keep.
- Without hydrated Git LFS files, 12 lab tests fail because they read pointer files instead of GLBs: 10 in `neon.test.mjs`, 1 in `figure-aim.test.mjs` and 1 in `check-vendor-mesh.test.mjs`. They fail the same way on origin/main without LFS (494 of 1,440 lab tests failed there).
- The lab README, PICKUP.md and the cutouts README no longer give commands for deleted tests. Older delivery records in `coordination/vendor/` and study notes still name them as history. The 17 Markdown links to deleted tests now point at the files pinned at `c192e476`, so the all-links check stays green.
