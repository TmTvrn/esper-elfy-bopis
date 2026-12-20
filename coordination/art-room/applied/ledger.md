# Art Room ledger

Master ledger of Steven's Art Room verdicts for every reviewed position: Studio 1-149, Vehicles 1-67 and Products 1-79 (295 reviewed rows, checkpoint through Products and Brands 79). Products #59 now has an artwork row and a verdict (set aside for possible reuse). The data lives in [ledger.tsv](ledger.tsv); this page summarises it. Source notes: [README](../README.md) and the batch notes linked from it. Nothing here deletes or overwrites artwork. This is documentation only; it is not a claim that anything is implemented.

## How to read the ledger

- **Columns:** batch, number, artwork_title, file_path (repo-relative, from the artwork tables), button_rating, spoken_verdict (quoted or closely paraphrased from the notes), status, applies_to, action, open_question, rating_vs_verdict_note (extra column; also records where the same file is listed in two batches).
- **button_rating** exists only for Studio (16 Awesome, 4 Trash, 2 Rework). Every Vehicles and Products rating is blank in the tables, so those rows rest on the spoken notes.
- **Blank spoken_verdict** means no spoken note was recorded for that image. Studio 2-8, 10, 11 and 13 are kept on the button rating alone. Where there is no recording of any kind the status is `unclear` and the cell stays empty.
- **Status rules**
  - `keep`: kept, including "potential" and "explore" calls.
  - `keep-preferred`: strong keep, preferred over alternatives, or priority reference.
  - `salvage-element`: only a named part is kept (a character, lettering, silhouette, logo idea).
  - `rework`: keep the idea, redo the design.
  - `reject`: Trash, reject, pass, toss, remove or replace. "Trash" retires that version only; the idea can live on in another rendering (for example Bluebellion as a snack).
  - `reference-only`: kept as a reference or as the second choice, not the version to build. Used where a later comparison picked another image.
  - `unclear`: no verdict, an ambiguous recording or an unresolved conflict.
- **Later comparisons refine earlier calls.** Where a Studio image and a Vehicles image are the same file, both rows carry the same final status. The ones that changed: Clickle (Studio #138 and Vehicles #57 are reference-only; Vehicles #58 is preferred), Arc Forge (Studio #146 and Vehicles #17 reference-only; Vehicles #18 preferred), Turbo Puff (Studio #136 and Vehicles #1 reject; Vehicles #2 preferred), Loop Hauler (Studio #132 "maybe" became reject at Vehicles #53-54), and Cut and Grade, Glide Shells and Radbug (the "likely reject" calls are confirmed by Vehicles #60-62, #22 and #5).
- Inferred statuses are marked "(Inferred)" in the action column: Studio #127, Vehicles #51, Products #40.

## Counts by status

| Status | Studio (149) | Vehicles (67) | Products (79) | Total (295) |
|---|---:|---:|---:|---:|
| keep | 47 | 10 | 10 | 67 |
| keep-preferred | 7 | 9 | 11 | 27 |
| salvage-element | 10 | 1 | 10 | 21 |
| rework | 13 | 8 | 12 | 33 |
| reject | 47 | 15 | 25 | 87 |
| reference-only | 4 | 6 | 5 | 15 |
| unclear | 21 | 18 | 6 | 45 |
| **All** | 149 | 67 | 79 | 295 |

Of the 45 unclear rows, 41 have no usable spoken verdict (silence, a number only, an unintelligible clip or a held item) and 4 carry a recording that conflicts or is ambiguous (Studio #29, #76, #96 and Vehicles #46). The six unclear Products rows are #3 (no verdict), #17 (unintelligible), #46 (no separate verdict), #75 and #76 (Veinlight and Sweet Mycelia, on hold) and #78 (no clear logo direction). The checklist below groups them. Status `unclear` is also used for Studio #16 and #18 where a group note names no image.

Products 17-58 was added after the first ledger (Steven's newer calls applied): #22, #26, #32, #37, #43, #48, #49, #51, #52, #56 and #57 are retired; #42 is the preferred Prismmilk; #58 is the main vegetarian burger counter. #40 is recorded as an inferred retirement (its comment sounds like one but is less clear); see the checklist.

Products 59-79 (the newest batch): #59 Six Spoons creature set aside; SipZip is a water bottle line (#60 lineup, #62 logo, #63-64 scenes, #64 styling preferred, #61 skipped); Solarchew is redesigned (#66 retired); Sporesip becomes tiny emissive vials (#68 and #69 retired); Sunpogo is reserved for the drink (#70-72), with the S isolated for graphics (#73) and the alien girl (#74) kept as inspiration for a separate product; Veinlight and Sweet Mycelia are on hold; Taffy Circuit #77 is tentatively preferred over Studio #66 Pixel Pod; #79 is a design reference.

## Decisions: applied and pending

"Applied" means a seat has placed it in its worktree branch and linked before and after views in its report (`coordination/art-room/applied/<seat>.md`). None of these branches is merged to the main line yet, so "applied" below is applied on that seat's branch. State was read from the pushed branches and their reports at the time of writing (crew d90b1ae7, garden c1f564d6, parking c99bc27e, products 26c924d5, jewelry on `claude/art-jewelry`). No burger seat branch was pushed when this was written.

| Decision | Source rows | Seat | State |
|---|---|---|---|
| Stack Shift #31 as a full-size working forklift with toy proportions | Studio #135, Vehicles #31 (packaging idea from #32 kept separate) | crew | Applied on `claude/art-crew`: three forklifts on the dock apron (scan road, charge bay, berth 4). |
| SweepVolt stations: one in the employee docking area, one underground, plus space for wheeled equipment | Studio #89-90, Vehicles #34-35 | crew | Applied on `claude/art-crew`: dock receiving hall and Underway lobby pocket. |
| Rock-platform tea dispenser in the employee area, own identity, translucent yellow cups | Studio #74 | crew | Applied on `claude/art-crew`: crew cafe annex, west wall. |
| Icespore slush machine, one beside the tea dispenser and one in customer snacks, glowing | Products #16 (Studio #50 potential) | crew (employee) and products (customer) | Applied on both branches: employee machine beside the tea (crew); customer machine on the Pantry Row counter (products). |
| Both VEYR models as customer vehicles with hover pads; hover pads carried into Dirt Angel | Vehicles #10-12, Studio #128, Studio #133 / Vehicles #13-15 | parking | Partly applied on `claude/art-parking`: VEYR Scout #10 and #11 parked in the guest lot. Dirt Angel with hover pads documented, not placed (the redesign is not drawn). |
| Stillgrove glass-roofed atrium with stone shelving and focused downlights | Studio #68 | garden | Applied on `claude/art-garden`. |
| Mudberry climb-through playground near Ravine Club, with branded product and price signs | Studio #61 | garden | Applied on `claude/art-garden`. |
| Sunpogo (mascot candidate, colours and scarf reference) | Studio #32 | garden (brief listed products) | Applied as a candidate figure on `claude/art-garden`; not a chosen mascot. Since Products #70-72 reserve Sunpogo for the drink, the pantry2 seat renamed the placard and code comments to Scarfling (working name). |
| Chromabyte display: alien tuber, package, platform, stock below | Products #7 (Studio #98-99 retired, #6 and #8 retired, Studio #100 salvage as a stand-alone toy) | products | Applied on `claude/art-products`: platform in Pantry Row. |
| Ghost Cream #14 in the snack-area freezer | Products #14 | products | Applied on `claude/art-products`: freezer in Pantry Row. |
| One small food court near the cafe and restaurant for every food and drink product (Pantry Row) | Steven's food direction; Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55 | products | Applied on `claude/art-products`: Pantry Row, level 1, x -26.2 to -17.7, z 12.4 to 16.6, north of the Sky Canteen. Coolers (Bloom Tonic, Fireroot, Cap Fizz, Moonmilk, Petalwhip), Prismmilk endcap (#42, two columns of four), snack gondola (Licoria beside Chromabyte, Embercup, Bluebellion and Citralore jars), cookie, mint and pantry bay. |
| SipZip water bottles restyled toward #64 (capsule bottles, slanted clear tape, #62 logo), two towers | Products #60, #62-64 (#61 skipped) | pantry2 | Applied on `claude/art-pantry2`: towers at (34.8, 35.85) beside the Canyon Daypack (level 2) and (-17.05, 15.35) at Pantry Row's east end. See [pantry2.md](pantry2.md). |
| Solarchew: sugar cubes with green gel centres, starry eyes, bitten cube on the pack, redesigned sun and pouch | Products #65 (#66 retired) | pantry2 | Applied on `claude/art-pantry2`: in the cookie bay beside Quantum Cookies, Pantry Row. |
| Sporesip as tiny glowing vials with the mushroom cloud on each | Products #67 (#68, #69 retired) | pantry2 | Applied on `claude/art-pantry2`: vial rack in the new Pantry Row drinks bay. |
| Sunpogo reserved for the drink, #71 logo, three can colourways with fruit and a green gradient | Products #70-72 | pantry2 | Applied on `claude/art-pantry2`: cooler section in the Pantry Row drinks bay. The garden seat's "Sunpogo mascot candidate" was renamed Scarfling (a working name, same sculpture). |
| Set aside, graphic or hold, no placement | Products #59, #73, #74, #75-76, #77, #78, #79 | pantry2 (ledger only) | Recorded in the ledger only. |
| Vegetarian burger place, main counter, with Jelly Milk and Melt House side by side | Products #58, #18-20, #23-24 (Studio #27-28, #84-85); #57 retired | burger | Pending. The products seat removed its Melt House counter, Jelly Milk cart and sandwich board and handed positions to the burger seat; `art-burger.mjs` is empty on the scaffold and no burger branch had been pushed at the time of writing. |
| Plume Shard #38 kept; more small pins in its language near the Calyx jewelry | Products #38 (#39, #41 retired; #40 flagged) | jewelry | Applied on `claude/art-jewelry`: pin spinner with a #38 hero card beside the Calyx release glass, Vinyl Vault, level 1. See [jewelry.md](jewelry.md). |

Not placed by any seat report at the time of writing: Mutation Station characters (Studio #83), HVAC access panel (Studio #88), Melt House replacement base (Studio #84, now answered by Products #23-24), Daily Pour naming for the blue drink, and a Quantum Cookies image-prompt rewrite (Products #44, an art task, not a blockout one).

Found while building this: `docs/plans/park/spring-arcade/placement-schedule.tsv` still carries shelf rows for rejected designs, including Bloom Turbo, Swamp Club, Drainlight, Furrow, Flock Roller, Field Cart, Wildflower Frequency, Garden Eden, Loop Hauler and Glide Shells (disposition "shelf"), and design-file rows for most other rejects. No change made here; the products seat or the next pass should reconcile them.

## Unclear calls for Steven

Answer in a line each. Tick when answered.

### Conflicts and decisions that need a call

- [ ] **Sprout Riot (Studio #29).** The button says Trash; the note says keep Sprout Riot in food service. Retire only this image, or keep it?
- [ ] **Cabinet 13 cast (Studio #15, #16, #18).** "Keep Cabinet 13 youthful" and "rejecting a stage rendering does not reject the cast." Wind Up Cabinet (#15) got Trash. Are Wind Up Cabinet, Yolk and Dribble in the cast to keep?
- [ ] **Names that disagree.** Pixel Pod or Taffy Circuit (Studio #66)? Rock Drop or Pop-Ops (Studio #137)? Gritvow Plate or SweepVolt for the equipment (Studio #89, Vehicles #34)?
- [x] **Melt House replacement (Studio #84).** Answered by Products #23 (logo approved as is) and #24 (keep the splash art, palette and graphic design, adapt to a vertical menu). No new question.
- [ ] **Confirm the refinements** where an earlier "keep" lost to a later comparison: Turbo Puff (retire #1, keep #2), Clickle (follow #58, keep the cardboard-base packaging idea from #138), Arc Forge (follow #18).
- [ ] **Sunpogo (Studio #31, #32).** Products #70-72 reserve Sunpogo for the drink, so the Studio #32 character no longer carries that name (placed as Scarfling for now). Does the character stay a mascot candidate under a new name, or retire? Do the cooler cans (Studio #31) now belong to the drink line?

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
- [ ] Products #77 Taffy Circuit vs Studio #66 Pixel Pod: tentatively #77. Confirm, and answer the Pixel Pod / Taffy Circuit name question above.
- [ ] Products #78 Taffy Circuit logo: no direction. What should change?
- [ ] Products #74 alien girl: a new name and a product other than perfume are still to be found.
- [ ] Vegetarian burger place (Products #58): the new name and logo are still to be found. Confirm the alien-girl smiley sticker direction once drawn.

### No recording (silence; the choice stays open)

- [ ] Studio #21-24 (Geode Stage, Gloop Stage, Deep Glow Pool, Split Grins Theatre), #27 (Jelly Milk Queue Board; Side Menu #28 is favoured), #30 Void Snacks, #33-34, #45-46, #115, #118, #148.
- [ ] Vehicles #3-4, #7-9, #16, #19-20, #29-30, #36, #48-49, #59, #65-67.
- [ ] Products #3 Bluebellion Flakes (Neon), #17 Icespore Drop (unintelligible; #16 stands).

## Food direction (Steven, latest)

- **One small food court.** Every food and drink product clusters as a small food court near the cafe and restaurant (the products seat): bottled beverages, snacks (the tricolor Chromabyte crisps, Licoria, Mintkind, Quantum Cookies), the Icespore machine, Ghost Cream, Prismmilk, Moonmilk, Cap Fizz and the rest sit near each other. It is like a food court, only smaller.
- **Jelly Milk and Melt House belong to the vegetarian burger place.** The Jelly Milk products and the Melt House ice cream are part of the burger place, side by side (the burger seat). #58 is its main counter.
- **Bluebellion and Citralore are food-court products, not menu items.** They are packaged products near the cafe, beside each other as separate brands (Products #4 and #9), not cafe menu entries.
- Applies to Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55, #65, #67, #70-72 (food court; SipZip water bottles #60-64 stand beside outdoor gear and at the east end of the court) and #18-20, #23-24, #57-58 (burger place).

## Character and branding choices for the next art pass

- **Sunpogo** (Studio #32, button Awesome): park mascot candidate. Try its colours and tactile scarf as a park design reference. Leave the perfume out. No final mascot selection yet; do not lock one in.
- **Selected elements survive a rejected design** (the rule in the README): Mab and the toy-print cast survive their stage renders (Studio #1, #15, #20 Trash); Pod Guard silhouette, Rootlight flower, Drifting Terrace miniature garden and the Archways robot and teal-orb forms (Studio #54, #56-58, letter A dropped); Chromabyte Chomp's face, tongue, crank, gears and colours, without chips or Chromabyte branding (#100); Quantum Cookies creature (#101); Pellune as a plush (#105); Split Grins horned zipper character with tiny feet, explored as a logo (#78); Static Bloom dial or earring idea (#39); blinkcase soft bag and charms (#40); Mondomold right-hand sculpture (#62); Stack Shift packaging idea (Vehicles #32); logos kept from rejected renders: Bolt Crew (Vehicles #41), Mobile Mechanic (#45), Tulip Turbo (#25-26), Dirt Angel (#15), Prismmilk (Studio #106).
- **No Esper Elfy logo in park branding.** Park brands (Sunpogo, Stillgrove, Mudberry, Icespore and the rest) use their own marks. The tea station takes no Sapstone branding (Studio #74).
- **Brand rules from the brief:** original alien designs, no humans or Earth animals in new art, no real marks. Studio #133 (Dirt Angel) asks for an alien girl rider; keep her alien.
- **Keep food products in food service** (Products #7, #14; Studio #29 pending); Chromabyte, Ghost Cream and Icespore are not toys. See the food direction above for where they stand.
