# Art Room ledger

Master ledger of Steven's Art Room verdicts for every reviewed position: Studio 1-149, Vehicles 1-67 and Products 1-180 (396 reviewed rows, checkpoint through Products and Brands 180). Products #59 has an artwork row and a verdict (set aside for possible reuse). The data lives in [ledger.tsv](ledger.tsv); this page summarises it. Source notes: [README](../README.md) and the batch notes linked from it. Nothing here deletes or overwrites artwork. This is documentation only; it is not a claim that anything is implemented.

## How to read the ledger

- **Columns:** batch, number, artwork_title, file_path (repo-relative, from the artwork tables), button_rating, spoken_verdict (quoted or closely paraphrased from the notes), status, applies_to, action, open_question, rating_vs_verdict_note (extra column; also records where the same file is listed in two batches).
- **button_rating** exists only for Studio (16 Awesome, 4 Trash, 2 Rework). Every Vehicles and Products rating is blank in the tables, so those rows rest on the spoken notes.
- **Blank spoken_verdict** means no spoken note was recorded for that image. Studio 2-8, 10, 11 and 13 are kept on the button rating alone. Where there is no recording of any kind the status is `unclear` and the cell stays empty.
- **Hold** is not a separate status. Held items (Veinlight, Sweet Mycelia, Campoodle #96-97, Root & Rising and others) are `unclear` with "Hold" in the action. Items held for development under a new name (Garden Eden #109-110) are `rework`; items held for possible reuse (#59, #178, #180) are `reference-only`.
- **Status rules**
  - `keep`: kept, including "potential" and "explore" calls.
  - `keep-preferred`: strong keep, preferred over alternatives, or priority reference.
  - `salvage-element`: only a named part is kept (a character, lettering, silhouette, logo idea).
  - `rework`: keep the idea, redo the design.
  - `reject`: Trash, reject, pass, toss, remove or replace. "Trash" retires that version only; the idea can live on in another rendering (for example Bluebellion as a snack).
  - `reference-only`: kept as a reference or as the second choice, not the version to build. Used where a later comparison picked another image.
  - `unclear`: no verdict, an ambiguous recording or an unresolved conflict.
- **Later comparisons refine earlier calls.** Where a Studio image and a Vehicles image are the same file, both rows carry the same final status. The ones that changed: Clickle (Studio #138 and Vehicles #57 are reference-only; Vehicles #58 is preferred), Arc Forge (Studio #146 and Vehicles #17 reference-only; Vehicles #18 preferred), Turbo Puff (Studio #136 and Vehicles #1 reject; Vehicles #2 preferred), Loop Hauler (Studio #132 "maybe" became reject at Vehicles #53-54), and Cut and Grade, Glide Shells and Radbug (the "likely reject" calls are confirmed by Vehicles #60-62, #22 and #5).
- Inferred statuses are marked "(Inferred)" in the action column: Studio #127, Vehicles #51, Products #40 and #143.

## Counts by status

| Status | Studio (149) | Vehicles (67) | Products (180) | Total (396) |
|---|---:|---:|---:|---:|
| keep | 47 | 10 | 26 | 83 |
| keep-preferred | 7 | 9 | 11 | 27 |
| salvage-element | 10 | 1 | 23 | 34 |
| rework | 13 | 8 | 24 | 45 |
| reject | 47 | 15 | 53 | 115 |
| reference-only | 4 | 6 | 26 | 36 |
| unclear | 21 | 18 | 17 | 56 |
| **All** | 149 | 67 | 180 | 396 |

Of the 56 unclear rows, 52 have no usable spoken verdict (silence, a number only, an unintelligible clip, a hold or an open call) and 4 carry a recording that conflicts or is ambiguous (Studio #29, #76, #96 and Vehicles #46). The 17 unclear Products rows are #3 (no verdict), #17 (unintelligible), #46 (no separate verdict), #75 and #76 (Veinlight and Sweet Mycelia, on hold), #78 (no logo direction), and from the newer notes #96-97 (Campoodle, hold), #100 (no clear verdict), #130-131 (Plant Room, no separate decision), #137-138 (Root & Rising, hold), #141-142 (Root to canopy, hold and no verdict), #144 (Balance tree, left open) and #145 (Vibrance logo, hold). The checklist below groups them. Status `unclear` is also used for Studio #16 and #18 where a group note names no image.

Products 17-58 was added after the first ledger (Steven's newer calls applied): #22, #26, #32, #37, #43, #48, #49, #51, #52, #56 and #57 are retired; #42 is the preferred Prismmilk; #58 is the main vegetarian burger counter. #40 is recorded as an inferred retirement (its comment sounds like one but is less clear); see the checklist.

Products 59-79: #59 Six Spoons creature set aside; SipZip is a water bottle line (#60 lineup, #62 logo, #63-64 scenes, #64 styling preferred, #61 skipped); Solarchew is redesigned (#66 retired); Sporesip becomes tiny emissive vials (#68 and #69 retired); Sunpogo is reserved for the drink (#70-72), with the S isolated for graphics (#73) and the alien girl (#74) kept as inspiration for a separate product; Veinlight and Sweet Mycelia are on hold; Taffy Circuit #77 is tentatively preferred over Studio #66 Pixel Pod; #79 is a design reference.

Products 80-180 (added in this pass, from `Products-080-106.md`, `Products-107-147.md`, `Products-148-157.md` and `Products-158-180.md`). Rows 80-87 and 107-108 reuse the snacks seat's draft. For #88-106, #123-128, #134-136, #149-150, #153-157 the outdoor, curio and goo seats' action and open-question text is folded in. Statuses follow my reading of Steven's notes; the seats' own tags were looser (for example keep-preferred for #89 and #94, keep for #88 and #126).

- **Snacks.** Thrum combines #80's logo, #81's vials and bottle and the Studio #94 honey creature (#82 retired); Void Snacks keeps the #83 logo and the #84 packs; Zoomchews takes the #86 jaw as a display rail and the #87 foil wrappers; Curlcrop is a clear jar of low-poly spiral crisps (#107; #108 Forest Gut retired).
- **Camping and outdoor.** Arrowhead Ranch (#88-89) keeps its palette and gold silhouette with an alien name and symbol; Buck Wild (#90 rejected, #91-94) keeps only the expressions and poses for a new fluffy alien mascot; Campoodle #95 passed, #96-97 held; Ravine Club (#134 daypack kept, #135-136 references), Packier (#126-128) and Zipzap Camp Goods (#153-154) group with the backpacks and outdoor gear.
- **Garden and landscape.** Rootlight is a flower display (#98) and Earth Love keeps its silhouette (#99); the Glowcurl wall puzzle (#102) is retired while its spiral (#103) survives; Drifting Terrace becomes full-size landscaping (#121-122); Yard Solutions lends its tall tree silhouette to a seating area (#152); Turning Tree #151 is retired in favour of Studio #120; Pod Guard keeps Seed Duty (#139); Furrow, Hanson, Juanitos, Lunar Vine, Loopwood and Ponderosa are retired (#114-118, #132-133); Root & Rising, Root to canopy, Balance tree and Vibrance are held or open.
- **Dock and vehicles.** The Hanson Field cart (#113) is developed for the dock with VEYR-style hover pads; Traildeck #143 is retired by inference.
- **Jewelry and personal care.** Glass Grove light tree (#111) and Virelight brooch (#146) go in jewelry; the signs (#112, #147) are reference or retired; Odd Orchid keeps its two characters under a new name (#123-125).
- **Print and sound.** Field Office Press (#104 retired, #105-106 references); Sound vase (#148) becomes a new product; Wildflower Frequency (#149-150) stays reference.
- **Goo and sensory (#155-180).** Asphalt Jelly (#155) is kept for the goo area, #156-157 are references. Black Lagoon keeps the #158 logo (the case must show the black goo; the name may echo an outside title); Blue Basin #160 is kept; Blueberry Current #164 starts an alien gel snack; Foamline is now a foam blaster for the goo area (#169, F badge from #170); Gunkworks keeps its gunk creature (#171) and logo (#173); Tideglass, Flowstate, the ball run and Mondomold's spiral press and scene (#175-176; Studio #62 stays) are retired; the Ripple teardrop (#177), the Relax Plumbing logo (#178), the valve mist glass body (#179) and the Sewer Mermaid logo (#180) are held for reuse.

## Decisions: applied and pending

"Applied" means a seat has placed it in its worktree branch and linked before and after views in its report (`coordination/art-room/applied/<seat>.md`). State below was read from `applied/*.md` on `origin/claude/artroom` at 934781e2. Every seat branch listed here is merged into `claude/artroom` (crew, parking, garden, products, pantry2, jewelry, burger, snacks, schedule, cast, goo, workshop, sound, vehicles, outdoor, curio). Nothing is merged to `main`. The jewelry2, garden2, landscape, staff2 and logos modules are still empty stubs, so the Products items that belong to them are not placed.

| Decision | Source rows | Seat | State |
|---|---|---|---|
| Stack Shift #31 as a full-size working forklift with toy proportions | Studio #135, Vehicles #31 (packaging idea from #32 kept separate) | crew | Applied: three forklifts on the dock apron (scan road, charge bay, berth 4). |
| SweepVolt stations: one in the employee docking area, one underground, plus space for wheeled equipment | Studio #89-90, Vehicles #34-35 | crew | Applied: dock receiving hall and Underway lobby pocket. |
| Rock-platform tea dispenser in the employee area, own identity, translucent yellow cups | Studio #74 | crew | Applied: crew cafe annex, west wall. |
| Icespore slush machine, one beside the tea dispenser and one in customer snacks, glowing | Products #16 (Studio #50 potential) | crew and products | Applied: employee machine beside the tea (crew); customer machine on the Pantry Row counter (products). |
| Both VEYR models as customer vehicles with hover pads; hover pads carried into Dirt Angel | Vehicles #10-15, Studio #128, #133 | parking, vehicles | Applied: VEYR Scout #10 and #11 parked in the guest lot (parking); Dirt Angel hover dirt bike in R1 Cycles at (17.3, 74.0) with the shared pad kit and a mint alien rider, and a hover gear demo stage in R3 (vehicles; [vehicles.md](vehicles.md)). |
| Toy vehicle displays: Turbo Puff and Pitlane Puff, Radbug, Turbo Shift, Arc Forge, Zoomkin, Cloud Racers, Rock Drop with Updraft Sky Seeds | Vehicles #2, #6, #18, #21, #23, #27-28, Studio #137, #145 | vehicles | Applied in R1-R3 and one A4 table at (30.8, 40.9). Turbo Puff keeps Earth-style wheels (open question). |
| Stillgrove glass-roofed atrium with stone shelving and focused downlights | Studio #68 | garden | Applied. |
| Mudberry climb-through playground near Ravine Club, with branded product and price signs | Studio #61 | garden | Applied. |
| Sunpogo (mascot candidate, colours and scarf reference) | Studio #32 | garden | Applied as a candidate figure, not a chosen mascot. Products #70-72 reserve Sunpogo for the drink, so the placard and code comments say Scarfling (working name). |
| Chromabyte display: alien tuber, package, platform, stock below | Products #7 (Studio #98-99, #6, #8 retired; Studio #100 salvage) | products | Applied: platform in Pantry Row. |
| Ghost Cream #14 in the snack-area freezer | Products #14 | products | Applied: freezer in Pantry Row. |
| One small food court near the cafe and restaurant for every food and drink product (Pantry Row) | Steven's food direction; Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55 | products | Applied: Pantry Row, level 1, x -26.2 to -17.7, z 12.4 to 16.6, north of the Sky Canteen. Coolers, Prismmilk endcap (#42), snack gondola, cookie, mint and pantry bay. |
| Thrum (honey creature, vials, bottle), Void Snacks, Zoomchews jaw rail, Curlcrop jar | Products #80-87, #107-108; Studio #30, #94 | snacks | Applied: "Pantry Row · Snacks" gondola x -25.15..-20.1, z 18.5..19.0, across the lane from the cookie and drinks bays; Curlcrop jar plinth at (-19.75, 18.7). The purple Void Snacks bag is named Nebula Beet by the seat (open question). [snacks.md](snacks.md). |
| SipZip water bottles restyled toward #64 (capsule bottles, slanted clear tape, #62 logo), two towers | Products #60, #62-64 (#61 skipped) | pantry2 | Applied: towers at (34.8, 35.85) beside the Canyon Daypack (level 2) and (-17.05, 15.35) at Pantry Row's east end. Steven confirmed in chat: reusable water bottles by the outdoor backpacks and near the cafe. |
| Solarchew: sugar cubes with green gel centres, starry eyes, bitten cube, redesigned pouch | Products #65 (#66 retired) | pantry2 | Applied: cookie bay beside Quantum Cookies, Pantry Row. |
| Sporesip as tiny glowing vials with the mushroom cloud on each | Products #67 (#68, #69 retired) | pantry2 | Applied: vial rack in the Pantry Row drinks bay. |
| Sunpogo reserved for the drink, #71 logo, three can colourways | Products #70-72 | pantry2 | Applied: cooler section in the Pantry Row drinks bay. |
| Vegetarian burger place, main counter, with Jelly Milk and Melt House side by side | Products #58, #18-20, #23-24 (Studio #27-28, #84-85); #57 retired | burger | Applied: counter x -18.45..-17.55, z 5.7..10.3 with overhead menu gantry, street marquee, floating stack and the Pip alien sticker; Melt House and Jelly Milk counters in the same line. Name PETALSTACK proposed (open question). [burger.md](burger.md). |
| Plume Shard #38 kept; small pins in its language beside the Calyx jewelry | Products #38 (#39, #41 retired; #40 flagged) | jewelry | Applied: pin spinner beside the Calyx release glass in the Vinyl Vault, level 1. **Steven's chat answer moves it**: pins go with the Calyx and the wands, all in the Opal Atelier (A1). Re-home pending. |
| Calyx Orbit with the Calyx wand collection | Studio #107 | sound | Applied as a flower demo in Understone beside island S5/I. **Steven's chat answer**: Calyx Orbit belongs in the jewelry section. Re-home pending. |
| Echo Mix, Echo Drums, one Pixel Pod (Taffy Circuit #77 look, comparison candidate) | Studio #65-67, Products #77 | sound | Applied as oversize hero stations in the Listening Room (level 1). Steven in chat: no second Echo Mix image; Echo Drums stay signed RIFT; unsure about the instruments (an Opus review is under way: [instruments-review.md](instruments-review.md)). |
| Split Grins plinth with Madam Lining and Sniffle, Cabinet 13 nook, Deep Glow cradle, letter-monster figures, Goo Crew stand and Mutation Station display | Studio #2-11, #13, #17, #19, #83 and others | cast | Applied (Grin Theatre, Agate Lagoon, Goo Sluice east wall, Understone). Not built: Wind Up Cabinet #15, Yolk #16, Dribble #18. [cast.md](cast.md). |
| Quiver Glop, Galltank, and a black goo "Nightsilk" beside the green goo in the Goo Sluice | Studio #12, #14, #80 | goo | Applied. Steven in chat: Studio #80 is black goo only, no outside names; Nightsilk is a placeholder name. |
| Asphalt Jelly case and gel course in the goo area | Products #155 (#156-157 references) | goo | Applied: case at z 29.5..30.5 and course to z 32.0 in the Goo Sluice. |
| Bolt Crew toy line: seven demo tables (Scrap Snap, Twin Claws, Salvage Truck, Mobile Mechanic, Link Kit, Clickle, Bedrock Lift Bridge) and the Bolt Crew banner | Studio #129-131, #138-142; Vehicles #39-63 | workshop | Applied in Understone, east face of the west screen, x -3.38, z 60.43..68.38. Toys keep Earth-style tyres (open question). |
| Twinmoon Ridge (was Arrowhead Ranch), Fuzzwick Provisions (was Buck Wild), Rootlight bloom bench, frond spiral planter, Tallymark Press rack, Packier and Ravine Club daypack nook, ZipZap fold-out campsite; Campoodle held | Products #88-106, #126-128, #134-136, #149-150, #153-154 | outdoor | Applied in High Orchard (A4) and the Attic plaza, level 2: wall panel x 26.35-29.05 at z 35.0, Fuzzwick pantry x 29.3-31.9, z 38.0-38.8, daypack nook x 21.45-22.85, z 36.5-37.5. The new names are the seat's (open question); GPT Image tasks pending. [outdoor.md](outdoor.md). |
| Odd Orchid pair, Charmstorm, Static Bloom, blinkcase, scent flasks, Mondomold island, Split Grins logo, Bohemian Blends plate | Products #123-125; Studio #37, #39-41, #43-44, #48, #62, #78-79 | curio | Applied in the Opal Atelier (A1) charm and scent rows, the Goo Sluice nook (-30.4, 36.2) and the Grin Theatre header. Odd Orchid sits in the scent row, not at the knit rail. [curio.md](curio.md). |
| Placement-schedule reconcile: 16 stock rows retired, 76 art rows retired, 66 stock rows tagged | Whole ledger through Products 157 | schedule | Applied as markers only in `placement-schedule.tsv`. The file is generated by `merch.py`, which does not read these edits, so a rerun reverts them. Products 158-180 revive part of Foamline and Ripple (open questions). [schedule.md](schedule.md). |
| Set aside, graphic or hold, no placement | Products #59, #73, #74, #75-76, #78, #79 | pantry2 (ledger only) | Recorded in the ledger only. |
| Hanson Field cart for the dock with hover pads, Glass Grove light tree, Virelight brooch, Drifting Terrace landscaping, Yard Solutions tree seat, Plant Room plant, Sound vase, Foamline foam blaster, Blueberry Current gel snack, valve mist bottle | Products #111, #113, #121-122, #129, #146, #148, #152, #164, #169-170, #179 | jewelry2, garden2, landscape, staff2 | Pending: those modules are empty stubs. |

Not placed by any seat report at the time of writing: HVAC access panel (Studio #88), Daily Pour naming for the blue drink, and a Quantum Cookies image-prompt rewrite (Products #44, an art task, not a blockout one).

Found while building this: the schedule is reconciled as markers only. The follow-ups are the 16 retired stock IDs, the Pantry Row zone code and carrying the changes into the generator. The outdoor seat also lists three stock rows that still point at rejected art: Flipstone Kitchen (#90), Vitreel Guide (#104) and Map Flask and Mug (#95).

## Steven's direct answers (chat, 2026-12-20)

Ticked in the checklist where they close an item. Nothing here changes source art or the commentary.

- **SipZip** are reusable water bottles, not toys or drinks. Place them by the outdoor backpacks and near the cafe.
- **Echo Mix:** there is no second image, so there is no alternate exploration to review.
- **Echo Drums** stay signed "RIFT". Steven is unsure about the Echo Drums and the other instruments; an Opus review is under way ([instruments-review.md](instruments-review.md) is its draft for his decision).
- **Calyx Orbit** belongs in the jewelry section, and the **Plume Shard pins** go with the Calyx and the wands. All jewelry is consolidated in the Opal Atelier (A1).
- **"Vinyl Vault"** confused Steven: BOPIS has no vinyl records. The room means soft-vinyl collector figures, so the name is an open question.
- **Studio #80** is black goo only, with no outside names. It was built as "Nightsilk" (placeholder name).

## Unclear calls for Steven

Answer in a line each. Tick when answered.

### Conflicts and decisions that need a call

- [ ] **Sprout Riot (Studio #29).** The button says Trash; the note says keep Sprout Riot in food service. Retire only this image, or keep it?
- [ ] **Cabinet 13 cast (Studio #15, #16, #18).** "Keep Cabinet 13 youthful" and "rejecting a stage rendering does not reject the cast." Wind Up Cabinet (#15) got Trash. Are Wind Up Cabinet, Yolk and Dribble in the cast to keep? The cast seat built Madam Lining and Sniffle in the nook and none of the three.
- [ ] **Names that disagree.** Pixel Pod or Taffy Circuit (Studio #66)? Rock Drop or Pop-Ops (Studio #137)? Gritvow Plate or SweepVolt for the equipment (Studio #89, Vehicles #34)?
- [x] **Melt House replacement (Studio #84).** Answered by Products #23 (logo approved as is) and #24 (keep the splash art, palette and graphic design, adapt to a vertical menu). No new question.
- [ ] **Confirm the refinements** where an earlier "keep" lost to a later comparison: Turbo Puff (retire #1, keep #2), Clickle (follow #58, keep the cardboard-base packaging idea from #138), Arc Forge (follow #18).
- [ ] **Sunpogo (Studio #31, #32); see Scarfling below.** Products #70-72 reserve Sunpogo for the drink, so the Studio #32 character no longer carries that name (placed as Scarfling for now). Does the character stay a mascot candidate under a new name, or retire? Do the cooler cans (Studio #31) now belong to the drink line?

### Ambiguous recordings

- [ ] Studio #76 Daily Pour Cobalt Glaze: the blue cup "feels too distant"; no earlier note exists. What should change?
- [ ] Studio #96 Thrum Mark: apparently positive, but what did "Love it" refer to?
- [ ] Studio #95 Thrum Nectar Scout: confirm the mechanical-toy reject applies to #95 alone.
- [ ] Studio #63-64 Aster Ribbon Baton and Timekeeper: audio transcribed poorly; confirm the dislike.
- [ ] Studio #86 Embercup: what was the "subtle reference"?
- [ ] Studio #51 and #52: does the long-strip candy maker belong to Zoomchews or Rare Candy?
- [x] Studio #104 Prismmilk Flight: answered by Products #42 (preferred cooler flight; #43 retired).
- [ ] Studio #113 Glowcurl: one audio clip was unclear; anything more to add?
- [ ] Studio #122-123 Aster Color Finder and Loop Shuttle: numbers heard, no verdict.
- [ ] Studio #127 Moonrise Cuff: likely reject (inferred); confirm.
- [ ] Studio #128: which image is the VEYR nose cutout version? Vehicles #12: repeat of #10 or #11?
- [ ] Vehicles #46 Scrap Snap: "potential, still undecided"; keep or retire?
- [ ] Vehicles #51 Salvage Truck: "boring"; retire (inferred)?
- [ ] Vehicles #27-28: does the Turbo Shift direction cover them individually?
- [ ] Products #4 Bluebellion Flakes: which is the "middle option"?
- [ ] Products #40 Plume Shard Open: the comment sounds like a retirement but is less clear. The ledger records it as an inferred retire. Confirm, or keep it as the open-fan reference.
- [ ] Products #46 Quantum Cookies (project print): no separate verdict. Follow #44 and #45, or retire?
- [ ] Products #50 vs Studio #91 (Red Mill tin): which container wins? #50's lid may make it the stronger one.
- [x] Products #59: answered. The artwork row is the Six Spoons creature (file `sipfruit.png`), set aside for possible reuse; the Bluebellion jam decision is unchanged.
- [ ] Products #75-76 Veinlight and Sweet Mycelia: held. Is there a use, or retire?
- [ ] Products #96-97 Campoodle, #137-138 Root & Rising, #141 Root to canopy and #145 Vibrance logo: held. Use or retire? #144 Balance tree was left open. #143 Traildeck is recorded as an inferred retire (the audio is joined to #144 and #145); confirm.
- [ ] Products #77 Taffy Circuit vs Studio #66 Pixel Pod: tentatively #77. Confirm, and answer the Pixel Pod / Taffy Circuit name question above.
- [ ] Products #78 Taffy Circuit logo: no direction. What should change?
- [ ] Products #74 alien girl: a new name and a product other than perfume are still to be found.
- [ ] Vegetarian burger place (Products #58): the new name and logo are still to be found (PETALSTACK proposed, see below). Confirm the alien-girl smiley sticker direction once drawn.

### Answered in chat today

- [x] **SipZip placement.** Reusable water bottles (not toys or drinks), by the outdoor backpacks and near the cafe. Shelf room is a new question below.
- [x] **Second Echo Mix image.** There is none; no alternate exploration is pending.
- [x] **Echo Drums wording.** They stay signed "RIFT".
- [x] **Calyx Orbit and Plume Shard pins.** Both go in the jewelry section with the Calyx and the wands, in the Opal Atelier (A1). The seats' placements (Understone, Vinyl Vault) need to move.
- [x] **Studio #80.** Black goo only, with no outside names; built as Nightsilk (placeholder).
- [ ] **Instruments.** Steven is unsure about the Echo Drums and the other instruments; an Opus review is under way ([instruments-review.md](instruments-review.md)). It proposes a smaller "sound garden" of four products, redrawing RIFT and Echo Mix because their lettering resembles real business logos, and renaming Vinyl Keys. Pick a direction.
- [ ] **Room name "Vinyl Vault".** BOPIS has no vinyl records; the room means soft-vinyl collector figures. What should it be called? The schedule and the Opus review use the old name.
- [ ] **Nightsilk.** Keep the placeholder name for the black goo, or choose another original name?

### Raised by the seats

- [ ] **Nebula Beet.** Is it the right flavour name for the purple Void Snacks bag (replacing Gravity Barbecue)? The art says Solar Cheeze where the note says Solar Cheese; the blockout follows the art.
- [ ] **Cabinet 13.** Are #15 Wind Up Cabinet, #16 Yolk and #18 Dribble in the cast? (See the first section; the cast seat built none of them.)
- [ ] **Duplicate small Mab and Devoura figures.** They stand as giants on the Grin Theatre stage and again as small figures in the Split Grins case. Remove one set?
- [ ] **Bolt Crew tyres.** The Bolt Crew toys keep Earth-style tyres. Swap them for VEYR hover pads, as for Dirt Angel? Turbo Puff has the same question (four wheels in the art).
- [ ] **Schedule retirements.** Which rows truly retire: Patchbay, Clink Club bracelet and the Fuzzy Theory plush (their renders were rejected but Steven did not name the stock)? Foamline and Stillgrove Ripple are asked separately below. Also open: Wildflower Frequency stock (now the Sound vase #148?), the Turning Tree and Drifting Terrace rows, and whether the 16 retired IDs leave the game inventory.
- [ ] **Foamline (#169-170).** Now kept as a foam blaster for the goo area. The schedule seat retired the Foamline stock row (S6/W) by name match only; reverse the retirement?
- [ ] **Stillgrove Ripple (#177).** The teardrop glass detail and the Relax Plumbing logo (#178) are held for reuse. The schedule seat retired the Ripple stock row (A4/E) by name; reverse, or keep it retired?
- [ ] **Black Lagoon (#158-159).** Keep the #158 logo, but the name may echo an outside title (Studio #80 was also "Black Lagoon Liquid Chrome"). Choose an original name (no-outside-references rule) and decide the product.
- [ ] **SipZip shelf space.** The three bottles need about 3.2 m; A4/W has no free run that long. Which run holds them, or is a second tower the answer?
- [ ] **PETALSTACK.** Is it the name of the vegetarian burger place? Does it replace "Sprout Riot" or sit under it?
- [ ] **Scarfling.** Is the Studio #32 scarf character a park mascot under the working name Scarfling, or retired (the Sunpogo name now belongs to the drink)?
- [ ] **Outdoor seat's names.** Twinmoon Ridge for Arrowhead Ranch, Fuzzwick, Emberbean and Swirlcrumb for Buck Wild, Tallymark Press for Field Office Press: acceptable? Names are still to be found for Earth Love (#99), Odd Orchid (#124), Garden Eden (#109-110) and the Blueberry Current gel snack and mascot (#164).
- [ ] **Schedule rows built on rejected art.** Flipstone Kitchen (#90), Vitreel Guide (#104) and Map Flask and Mug (#95) still point at rejected art. What happens to them? (Mondomold #175-176 is retired; Studio #62 stays.)

### No recording (silence; the choice stays open)

- [ ] Studio #30 is now used with Products #84 (Void Snacks packs); confirm it is a keep.
- [ ] Studio #21-24 (Geode Stage, Gloop Stage, Deep Glow Pool, Split Grins Theatre), #27 (Jelly Milk Queue Board; Side Menu #28 is favoured), #30 Void Snacks, #33-34, #45-46, #115, #118, #148.
- [ ] Vehicles #3-4, #7-9, #16, #19-20, #29-30, #36, #48-49, #59, #65-67.
- [ ] Products #3 Bluebellion Flakes (Neon), #17 Icespore Drop (unintelligible; #16 stands), #100 (no clear verdict), #130-131 and #142 (no separate decisions).

## Food direction (Steven, latest)

- **One small food court.** Every food and drink product clusters as a small food court near the cafe and restaurant (the products seat): bottled beverages, snacks (the tricolor Chromabyte crisps, Licoria, Mintkind, Quantum Cookies, Thrum, Void Snacks, Zoomchews and Curlcrop), the Icespore machine, Ghost Cream, Prismmilk, Moonmilk, Cap Fizz and the rest sit near each other. It is like a food court, only smaller.
- **Jelly Milk and Melt House belong to the vegetarian burger place.** The Jelly Milk products and the Melt House ice cream are part of the burger place, side by side (the burger seat). #58 is its main counter.
- **Void Snacks follow the vegetarian direction.** Cosmic Onion and Solar Cheese stay; Gravity Barbecue on the purple bag is replaced by a flavour that fits (placed as Nebula Beet, a seat's name; open question). Thrum's honey comes from the alien creature (Studio #94), not an Earth bee (#82 retired). A Blueberry Current alien gel snack (#164) and a potion-like valve mist bottle (#179) are new food-court candidates.
- **Bluebellion and Citralore are food-court products, not menu items.** They are packaged products near the cafe, beside each other as separate brands (Products #4 and #9), not cafe menu entries.
- Applies to Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55, #65, #67, #70-72, #80-87, #107, #164 and #179 (food court). SipZip water bottles (#60-64) are not food or drinks: Steven confirmed in chat that they are reusable water bottles beside the outdoor backpacks and near the cafe (the east end of the court) and #18-20, #23-24, #57-58 (burger place).

## Character and branding choices for the next art pass

- **Sunpogo** (Studio #32, button Awesome): park mascot candidate. Try its colours and tactile scarf as a park design reference. Leave the perfume out. No final mascot selection yet; do not lock one in.
- **Selected elements survive a rejected design** (the rule in the README): Mab and the toy-print cast survive their stage renders (Studio #1, #15, #20 Trash); Pod Guard silhouette, Rootlight flower, Drifting Terrace miniature garden and the Archways robot and teal-orb forms (Studio #54, #56-58, letter A dropped); Chromabyte Chomp's face, tongue, crank, gears and colours, without chips or Chromabyte branding (#100); Quantum Cookies creature (#101); Pellune as a plush (#105); Split Grins horned zipper character with tiny feet, explored as a logo (#78); Static Bloom dial or earring idea (#39); blinkcase soft bag and charms (#40); Mondomold right-hand sculpture (#62); Stack Shift packaging idea (Vehicles #32); logos kept from rejected renders: Bolt Crew (Vehicles #41), Mobile Mechanic (#45), Tulip Turbo (#25-26), Dirt Angel (#15), Prismmilk (Studio #106).
- **No Esper Elfy logo in park branding.** Park brands (Sunpogo, Stillgrove, Mudberry, Icespore and the rest) use their own marks. The tea station takes no Sapstone branding (Studio #74).
- **Brand rules from the brief:** original alien designs, no humans or Earth animals in new art, no real marks. Studio #133 (Dirt Angel) asks for an alien girl rider; keep her alien.
- **Keep food products in food service** (Products #7, #14; Studio #29 pending); Chromabyte, Ghost Cream and Icespore are not toys. See the food direction above for where they stand.
