# Studio pending briefs: crosswalk to existing art

GitHub issue #18. The automatic pass is `art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/crosswalk/crosswalk.py`; reviewed verdicts are merged by `merge_verdicts.py` from `verdicts.json`, `verdicts-A.json`, `verdicts-B.json`, `verdicts-C.json`, `verdicts-D.json`, `verdicts-E.json`. 109 parked briefs from `studies/astra/studio/pending.tsv`; every source was only read. Full table: [studio-pending-crosswalk.tsv](studio-pending-crosswalk.tsv).

**109 of 109 reviewed by eye**; 47 of those changed class from the automatic pass.

| Class | All briefs | Reviewed | Automatic only |
|---|---|---|---|
| exact | 43 | 43 | 0 |
| alternate | 63 | 63 | 0 |
| missing | 3 | 3 | 0 |
| uncertain | 0 | 0 | 0 |

## Missing (no existing art)

- **Moon Garden:** 23 Twill (reviewed first-five) [sheet](first-five/moon-garden-23-twill.jpg); 24 Chimepuff (reviewed A) [sheet](sheets/moon-garden-24-chimepuff.jpg)
- **Action Lab:** 16 Sliding Ridge (reviewed D) [sheet](sheets/action-lab-16-sliding-ridge.jpg)

## Alternate (same product or brand, different deliverable)

- **First Toys 02 Snugbug Home** → `studies/snugbug-nook` (0.85, A). Same brand as studies/snugbug-nook, a different deliverable. [sheet](sheets/first-toys-02-snugbug-home.jpg)
- **First Toys 03 Plushtosh** → `toys/plushtosh-pillow-wrap` (0.85, A). Same plush as toys/plushtosh-pillow-wrap (lavender lobes hugging an indigo pillow, a split heart patch), but the brief wants a transparent alpha 3/4 cutout with no tray or letters, plus a third lobe arching into a loop handle. [sheet](sheets/first-toys-03-plushtosh.jpg)
- **First Toys 04 Phantom Picnic** → `toys/phantom-picnic-pouch` (0.75, A). Same product and wordmark as toys/phantom-picnic-pouch (an opened plum gingham mat, two pairs of lilac saucers in matched and staggered states, a star pull, PHANTOM PICNIC, GUESTS FOR TWO). [sheet](sheets/first-toys-04-phantom-picnic.jpg)
- **First Toys 05 Peppermoon** → `toys/peppermoon-crescent-light` (0.85, A). Same lamp as toys/peppermoon-crescent-light (an ivory crescent, a magenta velvet fan shade, the inner moon, a gold star pull). [sheet](sheets/first-toys-05-peppermoon.jpg)
- **First Toys 07 Baby Muscles** → `toys/baby-muscles-grip-rattle` (0.85, A). Same joke toy as toys/baby-muscles-grip-rattle (a flexed-arm loop rattle with a three-eyed head), but the brief wants an isolated transparent cutout with no card or text, and a tangerine arm with a lime head. [sheet](sheets/first-toys-07-baby-muscles.jpg)
- **First Toys 09 Nibbin** → `toys/nibbin-letter-board` (0.85, A). Same toy as toys/nibbin-letter-board (yellow N with rings, coral i, teal b with a ball dome, on an ivory rocker). [sheet](sheets/first-toys-09-nibbin.jpg)
- **First Toys 10 Oddbean** → `toys/oddbean-learning-goods-slider-panel` (0.75, A). Same panel as toys/oddbean-learning-goods-slider-panel (seven tactile letters on a cream rail over LEARNING GOODS, an orange button and a plum cog). [sheet](sheets/first-toys-10-oddbean.jpg)
- **First Toys 11 Oddsock Club** → `toys/oddsock-club-letter-drawer` (0.85, A). Same line as toys/oddsock-club-letter-drawer, but a different deliverable: the brief wants one stuffed-sock U toy (tangerine/cream left arm, teal dotted right arm, purple checker base) as a transparent cutout with no words or box. [sheet](sheets/first-toys-11-oddsock-club.jpg)
- **First Toys 12 Mutation Station** → `toys/mutation-station-letter-kit` (0.75, A). Same kit as toys/mutation-station-letter-kit (orange A monster with a green eye and cobalt crest, the coral peg and crest parts, the MUTATION/STATION parts-built title). [sheet](sheets/first-toys-12-mutation-station.jpg)
- **Playsets 23 Three Aces Triple Spray** → `gear/three-aces-water-blaster` (0.7, A). Same brand and badge (3 ACES / SPLASH / TRIPLE SPRAY) as gear/three-aces-water-blaster, but the brief redesigns the product. [sheet](sheets/playsets-23-three-aces-triple-spray.jpg)
- **Playsets 24 Veyr Phase Core** → `toys/fuzion-phase-core` (0.7, A). The parts exist separately: toys/fuzion-phase-core (our face is the graphite and silver power-key disc with an amber S seam and a PHASE CORE plate, on a dark dashboard) and the studio Veyr Scout rover (amber-iris face, saffron seats, lift pads). [sheet](sheets/playsets-24-veyr-phase-core.jpg)
- **Expedition 02 Flipstone Camp Kitchen** → `retail/buck-wild-camp-kitchen` (0.85, A). Same brand and characters as retail/buck-wild-camp-kitchen (the pumice-ring cook with an amber-eyed basalt wedge, red kerchief, long spoon and blue bean, a bronze skillet, a jar and a loaf, the FLIPSTONE CAMP KITCHEN slab serif). [sheet](sheets/expedition-02-flipstone-camp-kitchen.jpg)
- **Expedition 04 Campoodle Map Flask** → `gear/campoodle-nesting-flask` (0.75, B). Same Campoodle teal flask nested in a speckled mug, with an orange trail and a tent. [sheet](sheets/expedition-04-campoodle-map-flask.jpg)
- **Expedition 05 Vitreel Pocket Guide** → `studies/field-office-press-pocket-guide` (0.8, B). Same Field Office Press guide with the Vitreel stained-glass figure, a red VITREEL and a folded route corner. [sheet](sheets/expedition-05-vitreel-pocket-guide.jpg)
- **House of Motion 03 Plume Shard** → `retail/plume-shard-makers` (0.8, B). Same Plume Shard brand, a triangle-and-pink-stone shoulder piece on a draped form, but the existing master is literal iridescent feathered wings, which the brief explicitly forbids (no wings, feathers or bird motifs). [sheet](sheets/house-of-motion-03-plume-shard.jpg)
- **House of Motion 04 Think Drip** → `retail/think-drip-makers` (0.75, B). Same THINK DRIP sleeve, box and acrylic neon-circuit tilt maze with an eye goal. [sheet](sheets/house-of-motion-04-think-drip.jpg)
- **House of Motion 05 Tideform** → `retail/tideform-makers` (0.8, B). Same Tideform drop-and-vortex identity. [sheet](sheets/house-of-motion-05-tideform.jpg)
- **House of Motion 06 Root And Rising** → `retail/root-rising-grove` (0.8, B). Same Root & Rising semicircle-of-soil identity. [sheet](sheets/house-of-motion-06-root-and-rising.jpg)
- **House of Motion 11 Eclipse Atelier** → `retail/eclipse-atelier-grove` (0.7, C). Same Eclipse Atelier ivory hooded cloak, rose-gold halos and ivory serif lockup as retail/eclipse-atelier-grove, but the brief puts a nonhuman local inside the mantle (hollow crystal-chime upper body, three honey lenses, folded ribbon turning the clasp); the master and our face show the empty cloak on a brass crescent. [sheet](sheets/house-of-motion-11-eclipse-atelier.jpg)
- **House of Motion 12 Ember Glass** → `retail/ember-glass-grove` (0.7, C). Same Ember Glass brand (copper flame-in-a-drop sign, warm serif EMBER GLASS) as retail/ember-glass-grove, but the brief wants a wide reading-den hero with the two-shell puzzle lantern dominant on a copper table; the master is the storefront kiosk with the lantern small at the counter, and our face is only the hanging sign. [sheet](sheets/house-of-motion-12-ember-glass.jpg)
- **After Dark 02 Slime Division** → `toys/slime-division-tubs` (0.75, C). Same SLIME DIVISION lettering and lime jelly tubs as toys/slime-division-tubs, but the brief asks for a transparent cutout of three tubs in a triangle with a peeling jelly skin and a purple layer; the existing art is one tub on dark, and the master the automatic match used is the studio under-the-lens image. [sheet](sheets/after-dark-02-slime-division.jpg)
- **After Dark 06 Parasite Picnic** → `toys/parasite-picnic-pack-comparison` (0.7, C). Same Parasite Picnic lettering and magenta three-periscope cushion creature as toys/parasite-picnic-pack-comparison, but the brief is a full-bleed illustrated print with a chequered picnic cloth, a long serving fork and the lime droplet on its tip on petrol; the existing art is a pouch-and-blister pack comparison with no fork or cloth. [sheet](sheets/after-dark-06-parasite-picnic.jpg)
- **After Dark 08 Wingman** → `toys/wingman-pilot-duo` (0.75, C). Same two Wingman pilots and chrome Wingman wordmark as toys/wingman-pilot-duo, but the brief wants a 16:9 full-bleed cobalt night sky with two neighbouring pilot cards, a shared flight trail, a clear centre gap and the wordmark repeated under each pilot; the existing art is one cut-out lockup with both pilots behind a single wordmark. [sheet](sheets/after-dark-08-wingman.jpg)
- **After Dark 09 Cryptid Department** → `toys/cryptid-department-evidence` (0.75, C). Same Cryptid material-letter word and navy DEPARTMENT stencil as toys/cryptid-department-evidence, but the brief is a product cutout: a detective file with a brass clip, three overlapping transparent evidence cards with jade droplets and a copper tag, with Cryptid on the lid. [sheet](sheets/after-dark-09-cryptid-department.jpg)
- **After Dark 11 Ghoul Patrol** → `toys/ghoul-patrol-searchlight` (0.7, C). Same painting as toys/ghoul-patrol-searchlight (dripping GHOUL, orange PATROL with the dial O, green searchlight cone over purple transit platforms), but the brief is a 4:3 full-bleed print with only the title; the existing art is a blister card with a hanger, border and a NIGHT SWEEP line, and the brief's paper ribbon with eye holes is a ghost. [sheet](sheets/after-dark-11-ghoul-patrol.jpg)
- **After Dark 14 Opal Imp** → `split-grins/03-mab-lumina-orbit` (0.8, first-five). Same Split Grins imp and opal motif (inky imp with lavender horns, white zipper grin, blue-to-amber-to-peach opal sweep, gold orbit and bead) as the placed header decal split-grins/03-mab-lumina-orbit, but the brief asks for a different deliverable: a wordless 16:9 theater-interior panorama. [sheet](first-five/after-dark-14-opal-imp.jpg)
- **Action Lab 01 Cargo Sling** → `toys/men-over-boys-cargo-sling` (0.7, C). Same name as toys/men-over-boys-cargo-sling, but a different object: the brief wants a wheeled toy dolly with a honey plastic crate unfolding into a three-level rack and a cube of scrap plates on a pallet; the master is a wooden strapped crate with a folding lip and no wheels. [sheet](sheets/action-lab-01-cargo-sling.jpg)
- **Action Lab 02 Drop Wall** → `gear/break-form-block-wall` (0.8, first-five). Same product as gear/break-form-block-wall (ivory B and graphite F blocks, an orange lightning joint, DROP WALL line). [sheet](first-five/action-lab-02-drop-wall.jpg)
- **Action Lab 03 Cloud Stack** → `studies/junk-ops-cloud-stack` (0.6, C). Same POP OPS Cloud Stack art as studies/junk-ops-cloud-stack (lobed cherry cloud on a red bellows and star base, POP OPS with CLOUD STACK tab), but the brief is a 3:2 landscape full-bleed print with a yellow throwing hoop and a star ramp at lower left; the existing art is a portrait box with orange rings. [sheet](sheets/action-lab-03-cloud-stack.jpg)
- **Action Lab 04 Asphalt Jelly** → `gear/asphalt-jelly-splat-course` (0.75, C). The automatic match pointed at the Jellymilk queue board (wrong product). [sheet](sheets/action-lab-04-asphalt-jelly.jpg)
- **Action Lab 08 Turn Tile** → `retail/vitra-floor-track-tiles` (0.75, D). The existing retail/vitra-floor-track-tiles master is a store floor installation: blue-black marble floor tiles, copper inlay curves and a raised VF badge. [sheet](sheets/action-lab-08-turn-tile.jpg)
- **Action Lab 10 Zoomkin Dock** → `retail/power-pros-dock` (0.65, D). retail/power-pros-dock is a store-floor scooter return station: a black wall, two docking posts, a real scooter and the round PP lightning logo. [sheet](sheets/action-lab-10-zoomkin-dock.jpg)
- **Action Lab 11 Reset** → `studies/reset-game-counter` (0.75, D). studies/reset-game-counter shows the RESET brand (sage arrow around a slot, vermilion dot, a half-inserted module) as a flat panel set into a store fixture, and our face is that panel. [sheet](sheets/action-lab-11-reset.jpg)
- **Action Lab 12 Blue Basin** → `gear/blue-basin-tide-puzzle` (0.7, D). gear/blue-basin-tide-puzzle is the boxed product: a navy carton with a capsule maze window and BLUE BASIN TIDE PUZZLE. [sheet](sheets/action-lab-12-blue-basin.jpg)
- **Action Lab 13 Sunclub** → `retail/sunclub-splash-stencils` (0.75, D). retail/sunclub-splash-stencils is a flat illustrated pack front (Sunclub 30 SPLASH STENCILS, OUTDOOR WATER STENCIL KIT, cylinder, stencils, sun print), and our face is that front. [sheet](sheets/action-lab-13-sunclub.jpg)
- **Action Lab 15 Latch** → `studies/matts-latch-hideout` (0.8, D). studies/matts-latch-hideout shows LATCH POCKET HIDEOUT as a brick house with a red roof, a white roll shutter with amber panes and a red slider; one of the two is open with a figure inside. [sheet](sheets/action-lab-15-latch.jpg)
- **Action Lab 17 Turn Gate** → `toys/renewal-portal` (0.7, D). The product exists twice. toys/renewal-portal shows it boxed in a navy carton: a lava-seamed ring with a cyan glow and scenery inside. studies/fort-collins-turn-gate shows it unboxed with a side crank, which is closer to this brief. [sheet](sheets/action-lab-17-turn-gate.jpg)
- **Action Lab 18 The Crossing** → `studies/fort-collins-turn-gate` (0.8, D). studies/fort-collins-turn-gate already shows the same two-world scene (violet shale breaking into green ribbon arches) inside the portal's circular window. [sheet](sheets/action-lab-18-the-crossing.jpg)
- **Pocket Counter 02 Icespore** → `retail/icespore-nectar` (0.7, D). The studio master 02-icespore.png is the same slush dispenser: a crystal hopper of teal chips, a lever ending in a blue drop with a parasol cutout, a cup and ICESPORE on the base. [sheet](sheets/pocket-counter-02-icespore.jpg)
- **Pocket Counter 03 Zoomchews** → `retail/zoomchews-nectar` (0.85, D). The studio master 03-zoomchews.png is this product as a 3:2 product photo: a chartreuse wind-up mouth with a spiral eye inside, a pink tongue ramp, a violet crank, a foil roll of spiral chews and ZOOMCHEWS on the base. [sheet](sheets/pocket-counter-03-zoomchews.jpg)
- **Pocket Counter 05 Sunspill** → `retail/solghee-sunspill` (0.75, D). retail/solghee-sunspill already has the yellow teardrop squeeze bottle with an ivory oval sticker (sun, SUNSPILL), and our face is the sticker. [sheet](sheets/pocket-counter-05-sunspill.jpg)
- **Pocket Counter 06 Sunbraid** → `retail/solthread-sunbraid` (0.7, D). retail/solthread-sunbraid is a kraft paper bag with a braided rope handle, an embroidered sunrise, a braid horizon, SUNBRAID Toasted twists and a window of real baked twists. [sheet](sheets/pocket-counter-06-sunbraid.jpg)
- **Pocket Counter 07 Curlcrop** → `retail/forest-curlcrop` (0.8, D). retail/forest-curlcrop is a plain glass food jar: a gold screw lid, a green band label reading CURLCROP Spiral crisps, a spiral seal strip and loose curly crisps. [sheet](sheets/pocket-counter-07-curlcrop.jpg)
- **Pocket Counter 08 Tideglass** → `retail/flowstate-tideglass` (0.85, D). retail/flowstate-tideglass is a photo of three clear bottles in a fridge with wave labels reading TIDEGLASS SPARKLING WATER, and our face is the label. [sheet](sheets/pocket-counter-08-tideglass.jpg)
- **Pocket Counter 09 Prismelt** → `retail/lumnal-prismelt` (0.8, D). retail/lumnal-prismelt shows an ice-pop cart with a hanging crystal sign, PRISMELT Twin ice and a rose-to-blue pop on a stick. [sheet](sheets/pocket-counter-09-prismelt.jpg)
- **Pocket Counter 10 Moonmilk Night** → `retail/moonmilk-night-shakes` (0.8, D). retail/moonmilk-night-shakes is a wooden play counter stand: a MOONMILK Night shakes header and a rose pitcher pouring cream into a crescent cup on a navy disc. [sheet](sheets/pocket-counter-10-moonmilk-night.jpg)
- **Pocket Counter 11 Moonmilk Sky Map** → `retail/moonmilk-night-shakes` (0.75, E). Same Moonmilk cup, crescent, rose clouds and constellation sleeve as retail/moonmilk-night-shakes, but the master is a counter scene with a pouring pitcher. [sheet](sheets/pocket-counter-11-moonmilk-sky-map.jpg)
- **Pocket Counter 12 Ghost Cream** → `retail/ghost-cream-kiosk` (0.8, E). Same Ghost Cream brand (cup, three-dot ghost face, two-line charcoal name), but the master is a real soft-serve cup on a napkin. [sheet](sheets/pocket-counter-12-ghost-cream.jpg)
- **Pocket Counter 13 Cap Fizz** → `retail/mycobucha-kiosk` (0.7, E). retail/mycobucha-kiosk is already an amber Cap Fizz bottle with an ivory label under three hovering caps. [sheet](sheets/pocket-counter-13-cap-fizz.jpg)
- **Pocket Counter 14 Petalwhip** → `retail/petalfast-kiosk` (0.7, E). Same Petalwhip mousse and white petal mark as retail/petalfast-kiosk, but the master is a real glass jar of mousse with a loose lid holding a spoon. [sheet](sheets/pocket-counter-14-petalwhip.jpg)
- **Pocket Counter 15 Veinlight** → `retail/sweet-mycelia-kiosk` (0.85, E). Same Veinlight truffles with gold branching paths as retail/sweet-mycelia-kiosk, but the master is an open book-box shot obliquely on velour. [sheet](sheets/pocket-counter-15-veinlight.jpg)
- **Pocket Counter 16 Licoria** → `retail/licoria-kiosk` (0.7, E). retail/licoria-kiosk is already the black Licoria pouch with the coiled ribbon window, and our face is its cutout. [sheet](sheets/pocket-counter-16-licoria.jpg)
- **Pocket Counter 17 Solarchew** → `retail/solarchew-kiosk` (0.8, E). Same Solarchew sun-with-eyes brand as retail/solarchew-kiosk, but the master is two printed pink pouches on marigold. [sheet](sheets/pocket-counter-17-solarchew.jpg)
- **Little Wardrobe 01 Odd Orchid** → `retail/odd-orchid-apparel` (0.75, E). retail/odd-orchid-apparel has the Odd Orchid lettering and two friends in sweaters, but it is a 16:9 frame and both friends have humanoid doll faces, which the brief forbids. [sheet](sheets/little-wardrobe-01-odd-orchid.jpg)
- **Little Wardrobe 03 Basement Ufo** → `gear/basement-ufo-star-jacket` (0.8, E). Same Basement UFO jacket (indigo satin, lime cuff, saucer dome with a violet star), but the master is a full poster worn by an alien model under the big logo. [sheet](sheets/little-wardrobe-03-basement-ufo.jpg)
- **Little Wardrobe 04 Cloudberry Rain** → `gear/cloudberry-rain-loop-cape` (0.8, E). Same Cloudberry Rain cape (turquoise hood, cobalt cloud pocket with rainbow seams), but the master is a 4:5 poster with a one-eyed crystal creature. [sheet](sheets/little-wardrobe-04-cloudberry-rain.jpg)
- **Little Wardrobe 06 Velvet Zip** → `retail/velvet-zip-letter-pockets` (0.8, E). Same Velvet Zip brand (puffy letter pockets on clips, a zipper V with a heart pull), but the master spells V-E-X plus a loose V on a plum board with a giant side zip. [sheet](sheets/little-wardrobe-06-velvet-zip.jpg)
- **Little Wardrobe 08 Loopie** → `toys/loopie-charm-stand` (0.75, E). Same Loopie brass spiral with jelly links and a heart prism as toys/loopie-charm-stand, but the master is a top-down gift box with the wordmark printed on the insert. [sheet](sheets/little-wardrobe-08-loopie.jpg)
- **Little Wardrobe 09 Static Bloom** → `studies/static-bloom-ear-cuffs` (0.75, E). Same Static Bloom lettering (silver STATIC, lime Bloom) and ear-cuff product as studies/static-bloom-ear-cuffs (comet.png), but that master shows two red-accented cuffs on velvet fins under a big logo. [sheet](sheets/little-wardrobe-09-static-bloom.jpg)
- **Little Wardrobe 10 Blinkcase** → `gear/blinkcase-orbit-charm` (0.7, E). Same Blinkcase lilac case with a snow-globe planet charm as gear/blinkcase-orbit-charm, but that master is an opaque square shelf card with the big chrome blinkcase logo. [sheet](sheets/little-wardrobe-10-blinkcase.jpg)
- **Little Wardrobe 11 Velvet Comet** → `retail/velvet-comet-orbit-pouch` (0.8, E). Same Velvet Comet cobalt quilted pouch with a rose comet pull on a pink cord, but the master and our face are an opaque 4:5 insert with the big gold-bevel logo on plum cloth. [sheet](sheets/little-wardrobe-11-velvet-comet.jpg)
- **Little Wardrobe 12 Orbit Loom** → `retail/ceremonia-orbit-loom` (0.7, E). Same Orbit Loom brand (flax bag with a terracotta spiral and ORBIT LOOM, finished twist cuff), but retail/ceremonia-orbit-loom shows a square overhead flat lay around a brass spiral disc. [sheet](sheets/little-wardrobe-12-orbit-loom.jpg)
- **Little Wardrobe 13 Solweft** → `retail/solbird-grove` (0.8, E). Same Solweft rust throw with raised cream cords as retail/solbird-grove, but the master is a square shelf display with tassels and a SOLWEFT tag. [sheet](sheets/little-wardrobe-13-solweft.jpg)

## Changed by review

- First Toys 02 Snugbug Home: exact → **alternate** (A) [sheet](sheets/first-toys-02-snugbug-home.jpg)
- First Toys 03 Plushtosh: exact → **alternate** (A) [sheet](sheets/first-toys-03-plushtosh.jpg)
- First Toys 04 Phantom Picnic: exact → **alternate** (A) [sheet](sheets/first-toys-04-phantom-picnic.jpg)
- First Toys 05 Peppermoon: exact → **alternate** (A) [sheet](sheets/first-toys-05-peppermoon.jpg)
- First Toys 07 Baby Muscles: exact → **alternate** (A) [sheet](sheets/first-toys-07-baby-muscles.jpg)
- First Toys 09 Nibbin: exact → **alternate** (A) [sheet](sheets/first-toys-09-nibbin.jpg)
- First Toys 10 Oddbean: exact → **alternate** (A) [sheet](sheets/first-toys-10-oddbean.jpg)
- First Toys 11 Oddsock Club: exact → **alternate** (A) [sheet](sheets/first-toys-11-oddsock-club.jpg)
- First Toys 12 Mutation Station: exact → **alternate** (A) [sheet](sheets/first-toys-12-mutation-station.jpg)
- Playsets 23 Three Aces Triple Spray: exact → **alternate** (A) [sheet](sheets/playsets-23-three-aces-triple-spray.jpg)
- Playsets 24 Veyr Phase Core: exact → **alternate** (A) [sheet](sheets/playsets-24-veyr-phase-core.jpg)
- Expedition 02 Flipstone Camp Kitchen: exact → **alternate** (A) [sheet](sheets/expedition-02-flipstone-camp-kitchen.jpg)
- Expedition 04 Campoodle Map Flask: exact → **alternate** (B) [sheet](sheets/expedition-04-campoodle-map-flask.jpg)
- House of Motion 03 Plume Shard: uncertain → **alternate** (B) [sheet](sheets/house-of-motion-03-plume-shard.jpg)
- House of Motion 04 Think Drip: exact → **alternate** (B) [sheet](sheets/house-of-motion-04-think-drip.jpg)
- House of Motion 05 Tideform: exact → **alternate** (B) [sheet](sheets/house-of-motion-05-tideform.jpg)
- House of Motion 06 Root And Rising: exact → **alternate** (B) [sheet](sheets/house-of-motion-06-root-and-rising.jpg)
- House of Motion 07 Solweft: uncertain → **exact** (B) [sheet](sheets/house-of-motion-07-solweft.jpg)
- House of Motion 11 Eclipse Atelier: exact → **alternate** (C) [sheet](sheets/house-of-motion-11-eclipse-atelier.jpg)
- House of Motion 12 Ember Glass: exact → **alternate** (C) [sheet](sheets/house-of-motion-12-ember-glass.jpg)
- After Dark 06 Parasite Picnic: exact → **alternate** (C) [sheet](sheets/after-dark-06-parasite-picnic.jpg)
- After Dark 08 Wingman: exact → **alternate** (C) [sheet](sheets/after-dark-08-wingman.jpg)
- After Dark 09 Cryptid Department: exact → **alternate** (C) [sheet](sheets/after-dark-09-cryptid-department.jpg)
- After Dark 11 Ghoul Patrol: exact → **alternate** (C) [sheet](sheets/after-dark-11-ghoul-patrol.jpg)
- Action Lab 01 Cargo Sling: exact → **alternate** (C) [sheet](sheets/action-lab-01-cargo-sling.jpg)
- Action Lab 03 Cloud Stack: exact → **alternate** (C) [sheet](sheets/action-lab-03-cloud-stack.jpg)
- Action Lab 06 Turbo Shift: alternate → **exact** (C) [sheet](sheets/action-lab-06-turbo-shift.jpg)
- Action Lab 10 Zoomkin Dock: exact → **alternate** (D) [sheet](sheets/action-lab-10-zoomkin-dock.jpg)
- Action Lab 11 Reset: exact → **alternate** (D) [sheet](sheets/action-lab-11-reset.jpg)
- Action Lab 12 Blue Basin: exact → **alternate** (D) [sheet](sheets/action-lab-12-blue-basin.jpg)
- Action Lab 13 Sunclub: exact → **alternate** (D) [sheet](sheets/action-lab-13-sunclub.jpg)
- Action Lab 16 Sliding Ridge: alternate → **missing** (D) [sheet](sheets/action-lab-16-sliding-ridge.jpg)
- Action Lab 17 Turn Gate: exact → **alternate** (D) [sheet](sheets/action-lab-17-turn-gate.jpg)
- Pocket Counter 06 Sunbraid: exact → **alternate** (D) [sheet](sheets/pocket-counter-06-sunbraid.jpg)
- Pocket Counter 07 Curlcrop: exact → **alternate** (D) [sheet](sheets/pocket-counter-07-curlcrop.jpg)
- Pocket Counter 08 Tideglass: exact → **alternate** (D) [sheet](sheets/pocket-counter-08-tideglass.jpg)
- Pocket Counter 14 Petalwhip: exact → **alternate** (E) [sheet](sheets/pocket-counter-14-petalwhip.jpg)
- Pocket Counter 17 Solarchew: exact → **alternate** (E) [sheet](sheets/pocket-counter-17-solarchew.jpg)
- Pocket Counter 18 Mintkind: alternate → **exact** (E) [sheet](sheets/pocket-counter-18-mintkind.jpg)
- Little Wardrobe 01 Odd Orchid: exact → **alternate** (E) [sheet](sheets/little-wardrobe-01-odd-orchid.jpg)
- Little Wardrobe 03 Basement Ufo: exact → **alternate** (E) [sheet](sheets/little-wardrobe-03-basement-ufo.jpg)
- Little Wardrobe 04 Cloudberry Rain: exact → **alternate** (E) [sheet](sheets/little-wardrobe-04-cloudberry-rain.jpg)
- Little Wardrobe 06 Velvet Zip: exact → **alternate** (E) [sheet](sheets/little-wardrobe-06-velvet-zip.jpg)
- Little Wardrobe 08 Loopie: exact → **alternate** (E) [sheet](sheets/little-wardrobe-08-loopie.jpg)
- Little Wardrobe 09 Static Bloom: exact → **alternate** (E) [sheet](sheets/little-wardrobe-09-static-bloom.jpg)
- Little Wardrobe 10 Blinkcase: exact → **alternate** (E) [sheet](sheets/little-wardrobe-10-blinkcase.jpg)
- Little Wardrobe 12 Orbit Loom: exact → **alternate** (E) [sheet](sheets/little-wardrobe-12-orbit-loom.jpg)

## Uncertain

- none

## Brand-rule flags on existing masters

Reviewers noted these existing masters or faces showing what the brand rules or the brief exclude (humans, Earth animals or plants, other forbidden motifs). They are flags for Astra, not verdicts.

- **Expedition 01 Arrowhead Ranch** (`gear/arrowhead-ranch-trail-shelter`, A): Deltas: inside the aperture the master shows an Earth red-rock canyon and an ordinary dome tent, where the brief wants floating plum reefs, a cobalt stream rising to two moons and a split-arch tent; the master also has a thin gold frame the brief excludes. [sheet](sheets/expedition-01-arrowhead-ranch.jpg)
- **House of Motion 01 Echo Pulse** (`retail/echo-pulse-makers`, B): Deltas: an oak stand instead of a walnut cradle, no embossed note circles, and houseplants in the background, which the brief forbids as Earth plants. [sheet](sheets/house-of-motion-01-echo-pulse.jpg)
- **House of Motion 03 Plume Shard** (`retail/plume-shard-makers`, B): The existing master carries an Earth-bird motif. [sheet](sheets/house-of-motion-03-plume-shard.jpg)
- **House of Motion 04 Think Drip** (`retail/think-drip-makers`, B): The existing master has human hands holding the board, which the brief forbids. [sheet](sheets/house-of-motion-04-think-drip.jpg)
- **House of Motion 06 Root And Rising** (`retail/root-rising-grove`, B): The existing master is a shop corner with a wall panel and a floor rug, and both show a literal Earth tree with leaves, which the brief forbids. The existing master and face carry an Earth-tree motif. [sheet](sheets/house-of-motion-06-root-and-rising.jpg)
- **House of Motion 09 Lunar Vine** (`retail/lunar-vine-grove`, B): Deltas: portrait rather than landscape; a glass store door and a plant shop of Earth-like foliage, and ivy-like leaves on the vine, all of which the brief forbids. [sheet](sheets/house-of-motion-09-lunar-vine.jpg)
- **House of Motion 10 Virelight** (`retail/virelight-grove`, B): Deltas: the brooch lies flat rather than upright in a slot, the panel is in focus, there are no three ranks or thumb catch, and side props (a rocking-horse figurine, a rocket and a globe) break the brief's no-other-merchandise rule; the horse is an Earth animal. [sheet](sheets/house-of-motion-10-virelight.jpg)
- **Pocket Counter 02 Icespore** (`retail/icespore-nectar`, D): Note: the master's lever cutout reads as an Earth toadstool silhouette. [sheet](sheets/pocket-counter-02-icespore.jpg)
- **Pocket Counter 13 Cap Fizz** (`retail/mycobucha-kiosk`, E): The brief changes the format to a 3:2 shot on a cinnamon counter and replaces the mushroom-like jellyfish caps with three alien bell lamp shades with distinct hole rhythms (it bans Earth mushrooms, which the master's caps resemble). [sheet](sheets/pocket-counter-13-cap-fizz.jpg)
- **Little Wardrobe 01 Odd Orchid** (`retail/odd-orchid-apparel`, E): retail/odd-orchid-apparel has the Odd Orchid lettering and two friends in sweaters, but it is a 16:9 frame and both friends have humanoid doll faces, which the brief forbids. [sheet](sheets/little-wardrobe-01-odd-orchid.jpg)

## Naming conflicts

- First Toys 02 Snugbug Home → `studies/snugbug-nook` (A): the reference wordmark PILLOW FORTS shows through above Snugbug Home
- First Toys 09 Nibbin → `toys/nibbin-letter-board` (A): the carton prints the tagline ROCK & ROLL, which the brief does not use
- Playsets 24 Veyr Phase Core → `toys/fuzion-phase-core` (A): the job id and reference say Fuzion, but no Fuzion name appears in the art
- Moon Garden 24 Chimepuff → `` (A): Chimepuff is already a creature and venue name; fine if the toy is meant as its merchandise; the existing snack ID express-puff also uses the name (Cloud Astra High, #18), so disambiguate before rendering
- Expedition 02 Flipstone Camp Kitchen → `retail/buck-wild-camp-kitchen` (A): the job id and reference say Buck Wild (Buck Wild Provisions), but the art shows only FLIPSTONE
- Expedition 11 Kiln Line Light Tiles → `toys/kiln-and-line-light-tiles` (first-five): queue Turning light tiles vs brief Kiln Line Light Tiles (ampersand dropped)
- House of Motion 07 Solweft → `retail/solbird-sun` (B): job id and reference folder Solbird vs brief Solweft
- House of Motion 08 Halo Stack → `retail/clearspace-grove` (B): job id and reference Clearspace vs Halo Stack
- After Dark 04 Sludge Wink → `toys/sludge-bunny-local-creature` (C): job id and reference sludge-bunny vs Sludge Wink (Sludge Wink seals are on Astra's skip list)
- After Dark 05 Hazard Pulse → `toys/hazard-berry-charm-set` (C): job id hazard-berry (reference) vs Hazard Pulse
- After Dark 07 Rotten Glitch Arcade → `toys/rotten-cherry-arcade-mystery-pack` (C): job id rotten-cherry (reference) vs Rotten Glitch Arcade
- After Dark 14 Opal Imp → `split-grins/03-mab-lumina-orbit` (first-five): the Lumina Dental reference vs Opal Imp; the decal QA records zero dental iconography
- Action Lab 01 Cargo Sling → `toys/men-over-boys-cargo-sling` (C): the master's plaque shows BOLT CREW over CARGO SLING; job id from the men-over-boys reference
- Action Lab 02 Drop Wall → `gear/break-form-block-wall` (first-five): brief Drop Wall vs queue Breakaway wall and brand BREAK/FORM
- Action Lab 03 Cloud Stack → `studies/junk-ops-cloud-stack` (C): job id junk-ops (reference) vs POP OPS
- Action Lab 06 Turbo Shift → `gear/turbo-fern-identity` (C): job id turbo-fern (reference) vs Turbo Shift
- Action Lab 07 Loopwood → `gear/ponderosa-trail-ride` (first-five): job id and reference Ponderosa Bike Works vs LOOPWOOD
- Action Lab 08 Turn Tile → `retail/vitra-floor-track-tiles` (D): the brief keeps the VF monogram from the Vitra Floor reference under the title Turn Tile
- Action Lab 09 Power Duo → `gear/chargepoint-mini-packs` (D): the master prints the reference brand ChargePoint and our current face reads VOLTWINK, while the brief names only POWER DUO
- Action Lab 10 Zoomkin Dock → `retail/power-pros-dock` (D): the Power Pro's Electric PP logo shows in the master and our face, vs the brief's Zoomkin
- Action Lab 12 Blue Basin → `gear/blue-basin-tide-puzzle` (D): the catalog name Pocket tide puzzle vs the brief's Blue Basin is only a paraphrase
- Action Lab 17 Turn Gate → `toys/renewal-portal` (D): both masters print the reference name Renewal above TURN GATE, while the brief names only TURN GATE
- Action Lab 18 The Crossing → `studies/fort-collins-turn-gate` (D): the master prints Renewal TURN GATE; the Fort Collins reference does not show
- Pocket Counter 05 Sunspill → `retail/solghee-sunspill` (D): SolGhee does not show; the extra copy Popcorn drizzle is not in the brief
- Pocket Counter 06 Sunbraid → `retail/solthread-sunbraid` (D): Solthread does not show; the extra line Toasted twists is not in the brief
- Pocket Counter 08 Tideglass → `retail/flowstate-tideglass` (D): Flowstate does not show; the extra line SPARKLING WATER is not in the brief
- Pocket Counter 09 Prismelt → `retail/lumnal-prismelt` (D): Lumnal does not show
- Pocket Counter 13 Cap Fizz → `retail/mycobucha-kiosk` (E): only the job id and reference say Mycobucha; the art says Cap Fizz
- Pocket Counter 14 Petalwhip → `retail/petalfast-kiosk` (E): only the job id and reference say PetalFast
- Pocket Counter 15 Veinlight → `retail/sweet-mycelia-kiosk` (E): only the job id and reference say Sweet Mycelia
- Little Wardrobe 10 Blinkcase → `gear/blinkcase-orbit-charm` (E): the automatic match lists the reference Floating confetti, but no visible conflict
- Little Wardrobe 12 Orbit Loom → `retail/ceremonia-orbit-loom` (E): only the job id and reference say Ceremonia
- Little Wardrobe 13 Solweft → `retail/solbird-grove` (E): only the job id and reference say Solbird
## Method

1. **Design source.** Almost every brief names its design source (`packaging/prompts/<job>.txt`), which gives the queue job id directly. Reference folders (`packaging/references/<brand>/`) are matched against each job's queue inputs.
2. **Words.** Brief-title words are matched against queue ids and titles, and against the proposed brands and source labels in `catalog/brands.tsv`. Studio inventory titles are checked the same way.
3. **Class.** The brief body is compared with the existing master prompt by content-word overlap (stop words removed; overlap = shared ÷ smaller set). **exact** means overlap ≥ 0.22 and the brief's quoted product name is in the master prompt or queue title, or overlap ≥ 0.32. **alternate** means a matched job with art but a lower overlap: same brand or product, different treatment. **uncertain** means a tie between jobs, or a matched job with no master or face yet. **missing** means nothing matched.
4. **Naming conflicts.** The brief title or quoted names are not found in the queue title, job id or master prompt, or a reference brand label (`brands.tsv` source_labels) differs from the brief name.
5. **Confidence** comes from the match strength and the overlap. Reviewed verdicts (verdicts*.json) override the automatic class.
