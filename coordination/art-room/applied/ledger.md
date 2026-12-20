# Art Room ledger

Master ledger of Steven's Art Room verdicts for every reviewed position: Studio 1-149, Vehicles 1-67 and Products 1-16 (232 rows, checkpoint through Products and Brands 16). The data lives in [ledger.tsv](ledger.tsv); this page summarises it. Source notes: [README](../README.md) and the batch notes linked from it. Nothing here deletes or overwrites artwork. This is documentation only; it is not a claim that anything is implemented.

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
- Inferred statuses are marked "(Inferred)" in the action column: Studio #127, Vehicles #51.

## Counts by status

| Status | Studio (149) | Vehicles (67) | Products (16) | Total (232) |
|---|---:|---:|---:|---:|
| keep | 47 | 10 | 1 | 58 |
| keep-preferred | 7 | 9 | 4 | 20 |
| salvage-element | 10 | 1 | 1 | 12 |
| rework | 13 | 8 | 3 | 24 |
| reject | 47 | 15 | 5 | 67 |
| reference-only | 4 | 6 | 1 | 11 |
| unclear | 21 | 18 | 1 | 40 |
| **All** | 149 | 67 | 16 | 232 |

Of the 40 unclear rows, 36 have no usable spoken verdict (silence, a number only or an unclear clip) and 4 carry a recording that conflicts or is ambiguous (Studio #29, #76, #96 and Vehicles #46). The checklist below groups them. Status `unclear` is also used for Studio #16 and #18 where a group note names no image.

## Decisions: applied and pending

At the time of writing no seat report has been merged. "Placing" below means the named seat is working on it in its worktree (`coordination/art-room/applied/<seat>.md` will carry coordinates and screenshots). The seat assignment is inferred from the brief; check the seat reports for the final split. Nothing is counted as applied until its seat report links before and after views.

| Decision | Source rows | Seat | State |
|---|---|---|---|
| Stack Shift #31 as a full-size working forklift with toy proportions | Studio #135, Vehicles #31 (packaging idea from #32 kept separate) | crew | Pending. No forklift, janitorial station or slush machine strings in the dock, crew, underway, fittings, crewfit or tanglefin modules at 0de97a3f. |
| SweepVolt stations: one in the employee docking area, one underground, plus space for wheeled equipment | Studio #89-90, Vehicles #34-35 | crew | Pending. |
| Rock-platform tea dispenser in the employee area, own identity, translucent yellow cups | Studio #74 | crew | Pending. crewfit.mjs line 621 already has a "Tea and coffee" sign (no dispenser). |
| Icespore slush machine, one beside the tea dispenser and one in customer snacks, glowing | Products #16 (Studio #50 potential) | crew (employee) and products (customer) | Pending. |
| Both VEYR models as customer vehicles with hover pads; hover pads carried into Dirt Angel | Vehicles #10-12, Studio #128, Studio #133 / Vehicles #13-15 | parking | Pending. Dirt Angel #14 already has a stock row (R1) in placement-schedule.tsv. |
| Stillgrove glass-roofed atrium with stone shelving and focused downlights | Studio #68 | garden | Pending. Stock rows for Stillgrove exist in placement-schedule.tsv (zone A4). |
| Mudberry climb-through playground near Ravine Club, with branded product and price signs | Studio #61 | garden | Pending. |
| Sunpogo (mascot candidate, colours and scarf reference) | Studio #32 | products | Pending. Stock rows for Sunpogo products already exist (zone S1). No final mascot selection. |
| Chromabyte display: alien tuber, package, platform, stock below | Products #7 (Studio #98-99 retired, #6 and #8 retired, Studio #100 salvage as a stand-alone toy) | products | Pending. Chromabyte crisps already have a stock row (S1). |
| Ghost Cream #14 in the snack-area freezer | Products #14 | products | Pending. A Ghost Cream stock row exists (S1-FROST-RIGHT). |

Not assigned to a seat, still open for the next pass: Bluebellion beside Quantum Cookies (Products #4), Citralore beside Bluebellion (#9), Fireroot rework (#12-13), Bloom Tonic bottles at the cafe (#2), Jelly Milk and vegetarian burger menu (Studio #28, #85), Mutation Station characters (Studio #83), HVAC access panel (Studio #88), Melt House replacement (Studio #84).

Found while building this: `docs/plans/park/spring-arcade/placement-schedule.tsv` still carries shelf rows for rejected designs, including Bloom Turbo, Swamp Club, Drainlight, Furrow, Flock Roller, Field Cart, Wildflower Frequency, Garden Eden, Loop Hauler and Glide Shells (disposition "shelf"), and design-file rows for most other rejects. No change made here; the products seat or the next pass should reconcile them.

## Unclear calls for Steven

Answer in a line each. Tick when answered.

### Conflicts and decisions that need a call

- [ ] **Sprout Riot (Studio #29).** The button says Trash; the note says keep Sprout Riot in food service. Retire only this image, or keep it?
- [ ] **Cabinet 13 cast (Studio #15, #16, #18).** "Keep Cabinet 13 youthful" and "rejecting a stage rendering does not reject the cast." Wind Up Cabinet (#15) got Trash. Are Wind Up Cabinet, Yolk and Dribble in the cast to keep?
- [ ] **Black Lagoon (Studio #80).** The note cites Venom, Billie Eilish and Lucy as visual references. These are real marks or people. How should they inform the design, given the no-real-marks rule?
- [ ] **Names that disagree.** Pixel Pod or Taffy Circuit (Studio #66)? Rock Drop or Pop-Ops (Studio #137)? Gritvow Plate or SweepVolt for the equipment (Studio #89, Vehicles #34)?
- [ ] **Melt House replacement (Studio #84).** Which earlier logo and scene should be the base?
- [ ] **Confirm the refinements** where an earlier "keep" lost to a later comparison: Turbo Puff (retire #1, keep #2), Clickle (follow #58, keep the cardboard-base packaging idea from #138), Arc Forge (follow #18).
- [ ] **Sunpogo (Studio #31, #32).** Is the portrait the only mascot candidate, or do the cooler cans (no verdict) stay in the set?

### Ambiguous recordings

- [ ] Studio #76 Daily Pour Cobalt Glaze: the blue cup "feels too distant"; no earlier note exists. What should change?
- [ ] Studio #96 Thrum Mark: apparently positive, but what did "Love it" refer to?
- [ ] Studio #95 Thrum Nectar Scout: confirm the mechanical-toy reject applies to #95 alone.
- [ ] Studio #63-64 Aster Ribbon Baton and Timekeeper: audio transcribed poorly; confirm the dislike.
- [ ] Studio #86 Embercup: what was the "subtle reference"?
- [ ] Studio #51 and #52: does the long-strip candy maker belong to Zoomchews or Rare Candy?
- [ ] Studio #104 Prismmilk Flight: which earlier Prismmilk rendering is preferred?
- [ ] Studio #113 Glowcurl: one audio clip was unclear; anything more to add?
- [ ] Studio #122-123 Aster Color Finder and Loop Shuttle: numbers heard, no verdict.
- [ ] Studio #127 Moonrise Cuff: likely reject (inferred); confirm.
- [ ] Studio #128: which image is the VEYR nose cutout version? Vehicles #12: repeat of #10 or #11?
- [ ] Vehicles #46 Scrap Snap: "potential, still undecided"; keep or retire?
- [ ] Vehicles #51 Salvage Truck: "boring"; retire (inferred)?
- [ ] Vehicles #27-28: does the Turbo Shift direction cover them individually?
- [ ] Products #4 Bluebellion Flakes: which is the "middle option"?

### No recording (silence; the choice stays open)

- [ ] Studio #21-24 (Geode Stage, Gloop Stage, Deep Glow Pool, Split Grins Theatre), #27 (Jelly Milk Queue Board; Side Menu #28 is favoured), #30 Void Snacks, #33-34, #45-46, #115, #118, #148.
- [ ] Vehicles #3-4, #7-9, #16, #19-20, #29-30, #36, #48-49, #59, #65-67.
- [ ] Products #3 Bluebellion Flakes (Neon).

## Character and branding choices for the next art pass

- **Sunpogo** (Studio #32, button Awesome): park mascot candidate. Try its colours and tactile scarf as a park design reference. Leave the perfume out. No final mascot selection yet; do not lock one in.
- **Selected elements survive a rejected design** (the rule in the README): Mab and the toy-print cast survive their stage renders (Studio #1, #15, #20 Trash); Pod Guard silhouette, Rootlight flower, Drifting Terrace miniature garden and the Archways robot and teal-orb forms (Studio #54, #56-58, letter A dropped); Chromabyte Chomp's face, tongue, crank, gears and colours, without chips or Chromabyte branding (#100); Quantum Cookies creature (#101); Pellune as a plush (#105); Split Grins horned zipper character with tiny feet, explored as a logo (#78); Static Bloom dial or earring idea (#39); blinkcase soft bag and charms (#40); Mondomold right-hand sculpture (#62); Stack Shift packaging idea (Vehicles #32); logos kept from rejected renders: Bolt Crew (Vehicles #41), Mobile Mechanic (#45), Tulip Turbo (#25-26), Dirt Angel (#15), Prismmilk (Studio #106).
- **No Esper Elfy logo in park branding.** Park brands (Sunpogo, Stillgrove, Mudberry, Icespore and the rest) use their own marks. The tea station takes no Sapstone branding (Studio #74).
- **Brand rules from the brief:** original alien designs, no humans or Earth animals in new art, no real marks. Studio #133 (Dirt Angel) asks for an alien girl rider; keep her alien.
- **Keep food products in food service** (Products #7, #14; Studio #29 pending); Chromabyte, Ghost Cream and Icespore are not toys.
