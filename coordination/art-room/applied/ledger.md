# Art Room ledger

Master ledger of Steven's Art Room verdicts for every reviewed position: Studio 1-149, Vehicles 1-67 and Products 1-427 (643 reviewed rows, checkpoint through Products and Brands 427). Products #59 has an artwork row and a verdict (set aside for possible reuse). Products 181-427 were added in the ledger3 pass, using the seat reports for rows already built and the batch notes for the rest. The data lives in [ledger.tsv](ledger.tsv); this page summarises it. Source notes: [README](../README.md) and the batch notes linked from it. Nothing here deletes or overwrites artwork. This is documentation only; it is not a claim that anything is implemented.

## How to read the ledger

- **Columns:** batch, number, artwork_title, file_path (repo-relative, from the artwork tables), button_rating, spoken_verdict (quoted or closely paraphrased from the notes), status, applies_to, action, open_question, rating_vs_verdict_note (extra column; also records where the same file is listed in two batches).
- **button_rating** exists only for Studio (16 Awesome, 4 Trash, 2 Rework). Every Vehicles and Products rating is blank in the tables, so those rows rest on the spoken notes.
- **Blank spoken_verdict** means no spoken note was recorded for that image. Studio 2-8, 10, 11 and 13 are kept on the button rating alone. Where there is no recording of any kind the status is `unclear` and the cell stays empty.
- **Maybe** is not a separate status either. Items Steven called "maybe" (Products 331-427) are `unclear` with "Maybe" at the start of the action; they need a keep or retire call and are listed in the checklist.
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

| Status | Studio (149) | Vehicles (67) | Products (427) | Total (643) |
|---|---:|---:|---:|---:|
| keep | 47 | 10 | 81 | 138 |
| keep-preferred | 7 | 9 | 16 | 32 |
| salvage-element | 10 | 1 | 33 | 44 |
| rework | 13 | 8 | 47 | 68 |
| reject | 47 | 15 | 154 | 216 |
| reference-only | 4 | 6 | 46 | 56 |
| unclear | 21 | 18 | 50 | 89 |
| **All** | 149 | 67 | 427 | 643 |

Products split by range: rows 1-180 are 26 keep, 11 keep-preferred, 23 salvage-element, 24 rework, 53 reject, 26 reference-only and 17 unclear (180 rows); rows 181-427 are 55 keep, 5 keep-preferred, 10 salvage-element, 23 rework, 101 reject, 20 reference-only and 33 unclear (247 rows).

Of the 56 unclear rows in Studio, Vehicles and Products 1-180, 52 have no usable spoken verdict (silence, a number only, an unintelligible clip, a hold or an open call) and 4 carry a recording that conflicts or is ambiguous (Studio #29, #76, #96 and Vehicles #46). The 17 unclear Products rows in 1-180 are #3 (no verdict), #17 (unintelligible), #46 (no separate verdict), #75 and #76 (Veinlight and Sweet Mycelia, on hold), #78 (no logo direction), and from the newer notes #96-97 (Campoodle, hold), #100 (no clear verdict), #130-131 (Plant Room, no separate decision), #137-138 (Root & Rising, hold), #141-142 (Root to canopy, hold and no verdict), #144 (Balance tree, left open) and #145 (Vibrance logo, hold). The 33 unclear rows in Products 181-427 are 21 maybes (#331-332, #338, #340, #348, #357, #359-361, #366, #371-372, #374-375, #394, #407, #410, #412, #418, #421, #427), 8 holds (#219, #236-240, #242 and the #289 Patchbay logo) and 4 with no separate verdict (#181, #210, #313, #321). The checklist below groups them. Status `unclear` is also used for Studio #16 and #18 where a group note names no image.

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

Products 181-427 (added in the ledger3 pass). Seat blocks were reused for the rows a seat built or reviewed (water, atelier, wands, cloud, music2, volcano, electro, fixups and jewelry3); the rest are written from the batch notes. The toys3, art3, toys4, candy and cave seat modules are still empty, so rows that depend on them say "Not placed". Where two seats wrote the same row, the later or fuller one is used (cloud for #331-334, volcano for #341-342, jewelry3 for #358 and #368-369, wands for #212-214 with the fixups plate added).

- **Slime, water and branding (#181-197).** Slime Division becomes a stretch lab bench (#182-184 logo and label characters kept, packaging redesigned); Sludge Wink is developed as a punk, emo creature letter (#185; #186-187 retired); Splash Targets and Triple Spray keep the basin and blaster as carnival and companion products (#188-189), #192 is the chosen emblem source (#190-191 retired) and the Tumbletub style lives on as Puddlepuff (#196; #195 and #197 retired). A dedicated water section is still an open question.
- **Jewelry, apparel and accessories (#193-209).** Tideform sign and base (#193), Bad Apple reworked as non-perfume accessories (#198), the Basement UFO saucer jacket (#201-203), blinkcase and gel-phone style (#204-206), the Bohemian Blends tag (#207; #208 retired) and the letter bead studio (#209) are in the Opal Atelier.
- **Signage, scents and lighting (#210-258).** Charmstorm Studio keeps #211 for a retail promotion (#210 no separate verdict); Chrome Fang #213 is the youth hover line logo (#212 and #214 retired); Clink Club keeps only the #216 logo; Cloudberry Rain's creature is cropped (#218) and the logo held (#219); the Coat Field, Amber and Stone, Common Scent and Daytide sets are retired (#221-226); Dead Battery Society becomes a device (#227-229); Hazard Berry keeps the jar (#230); Loopie, Oddsock Club and Phantom Picnic #242 are held; Static Bloom (#244-245), Velvet Chainsaw (#246-248) and Velvet Comet (#249-251) are kept and grouped with their Studio images; Velvet Zip is retired (#252-254); Bloblight keeps the lamps (#255, #257).
- **Wands (#259-280).** All five Calyx Orbit versions (#259-268) are retired; the Studio #107 demo stays. Aster (#269-274, #272 retired) and Core Pulse (#275-280) are kept as one family in the jewelry court.
- **Music, toys and baby (#281-316).** Echo Pulse alien drum (#281; #282 retired), Effects dial (#283; Fix Flow retired), Nightcrawler Club as a goo-area creature line (#286-287), Patchbay logo on hold (#289), Peppermoon charm (#291-292); Archways robot crop (#294-295), Baby Muscles (#296; #297 retired), Doodlevolt (#298; #299-300 retired), Fuzzy Theory plush creature (#303), Ghoul Patrol (#304; #305 retired), Pop Ops Cloud Stack and Rock Drop (#306-307), Junk Ops logos (#308-309), Mutation Station (#310-311), Nibbin dishware (#312, #314) and Oddbean letter sliders (#315; #316 retired).
- **Art supplies, characters and the garden path (#317-342).** Paintpuddle roller pods (#317, #319), Plushtosh scene undecided (#321; #320 retired), Riftwick (#322, grouped with #337 and #339), Rotten Glitch character crop (#323; #324-325 retired), Scribblepop stencil kit (#326; #327 retired; #328 texture crop), Sector 13 Lava Cube (#329; #330 retired) with the lava path and Ember Peak, Snugbug Home and Soft Apocalypse in the Cloud Room (#331-334), Wingman pilots (#335-336), Basalt Lock and Boatyard Currents as maybes (#338, #340), Bramblepop stepping stones (#341-342).
- **Outdoor, electronics and graphics (#343-370).** Break Form, Ceremonia, Clearspace and Riftwick extras and Duetprints are retired; Bunker Boy beacon (#346) and Chargepoint Power Duo (#351) are kept; Static Bloom #358 is the A+ preferred version (earbuds in the Listening Room, ear cuffs in the jewelry court); Crush Protocol and Cryptid Department pair their art with their logos (#362-365); Eclipse Atelier's cloak is kept (#368; #369 retired); Ember Run is a strong hovercraft reference (#370); Coil Tide, Coral Dentistry, Counter Paper, Crew Post and Dream Works are maybes.
- **Glass, toys and vehicle references (#371-400).** Ember Glass, Finders Shelf and First Play are maybes; The Crossing portal toy (#378), a vaporizer ray gun from the Fort Collins particles (#379) and Fuzion Phase Core (#380) are reworks; Gearbench, Geode Stair, Glass Waltz, Glidebay, Goowells Kit, Grins Fit, Hammer Pulse, Jarbar, Jelly Parade and the Jireh logo are retired; Glideprints files with the hover scooter (#386); Gloss Garage and Gritvow are image references; RIFT Echo Drums (#397) and Updraft Sky Seeds (#398) group with Studio #67 and #145; the Jireh Logo Lift (#400) starts a telekinesis air-cannon toy that reuses the pickup command (a proposed interaction).
- **Candy and references (#401-427).** Kiln and Line's light tiles become hard sugar candies for the Pantry Row (#403; #404-406 retired); Moonmilk night shakes and Moon Sign are references (#409, #426); Crown Chimes is a maybe filed with Studio #118 (#412); Lord of the Dings and Lumina Dental logos are references (#413-414); the Coral enamel pin stays with the tooth characters (#417); Mike's Garage gives the rocky tunnel references (#422-423); Keepsakes, Lanternlift, Lint Lift, Lobby Post, Lumnal, Matt's Garage, Milktooth Ring and Monster Maker are retired.

## Decisions: applied and pending

"Applied" means a seat has placed it in its worktree branch and linked before and after views in its report (`coordination/art-room/applied/<seat>.md`). State below was read from `applied/*.md` on `origin/main` at 823ed07c. Every seat branch is merged into main: the earlier seats (crew, parking, garden, products, pantry2, jewelry, burger, snacks, schedule, cast, goo, workshop, sound, vehicles, outdoor, curio) and the later ones (staff2, jewelry2, garden2, landscape, logos, plan, merch, rooms, tour, polish2, crew2, foodpolish, sound2, fixups, water, atelier, wands, cloud, music2, goo2, volcano, electro, jewelry3, skyway, clock, starpost, lagoon, midway, burger2, canteen, polish3). The toys3, art3, toys4, candy and cave modules are still empty stubs, so the Products rows that belong to them are not placed. The Opus walkthrough ([opus-walkthrough.md](opus-walkthrough.md)) and the instruments review ([instruments-review.md](instruments-review.md)) are director documents, not Steven verdicts.

| Decision | Source rows | Seat | State |
|---|---|---|---|
| Stack Shift #31 as a full-size working forklift with toy proportions; packaging idea from #32 kept separate | Studio #135, Vehicles #31-32 | crew, staff2 | Applied: three forklifts on the dock apron (scan road, charge bay, berth 4); the packaging idea is a shipper endcap at the S8/W run, (33.95, 42.1). Stack Shift still has no stock row (open question). |
| SweepVolt stations: one in the employee docking area, one underground, plus space for wheeled equipment | Studio #89-90, Vehicles #34-35 | crew, staff2 | Applied: dock receiving hall and Underway lobby pocket; plates and signs say SweepVolt SV-42 with no Gritvow word. The Gritvow vs SweepVolt name is open. |
| One consistent RH access panel everywhere the blockout has HVAC access | Studio #88 | staff2, crew2 | Applied: dock and Underway panels (staff2) plus 14 more in the MEP, OPS, FIRE, LOCK, CAFE, CTRL, LAUN and MAINT rooms (crew2), with an identity piece and clutter per working room. Panels on the dock north wall sit behind the Facade slabs unless those are cut out. |
| Rock-platform tea dispenser in the employee area, own identity, translucent yellow cups; Icespore slush machine beside it and one in customer snacks | Studio #74, #50; Products #16 | crew, products | Applied: crew cafe annex west wall; customer machine on the Pantry Row counter. |
| Both VEYR models as customer vehicles with hover pads, carried into Dirt Angel, the field cart and the Chrome Fang youth line | Vehicles #10-15, Studio #128, #133; Products #113, #213 | parking, vehicles, landscape, fixups | Applied: VEYR Scout #10 and #11 in the guest lot; Dirt Angel hover bike in R1 Cycles at (17.3, 74.0) with its logo shown twice on either side of the rider (fixups); Stillgrove Field Cart #113 on the dock apron with hover pads (landscape); Chrome Fang #213 plate on the R3 hover gear stage rim at (33.0, 0.79, 61.35). Ember Run #370 is filed as a hovercraft reference only. |
| Toy vehicle displays and the Skyway racer circuit | Vehicles #2, #6, #18, #21, #23, #27-28, Studio #137, #145; Opus seat B | vehicles, skyway, polish2 | Applied in R1-R3 and the A4 table at (30.8, 40.9). Skyway (S8): launch table with low and high lanes, vertical loop, climb viaduct, banked overhead lap, dive and finish pit; not a closed circuit. Turbo Puff keeps Earth-style wheels (open question). |
| Stillgrove glass-roofed atrium; Mudberry climb-through playground; Pod Guard Seed Duty; Sunpogo candidate figure | Studio #68, #61, #32; Products #139 | garden, landscape | Applied. Sunpogo stays a candidate figure placed as Scarfling because Products #70-72 reserve the name for the drink. |
| Stillgrove garden: Turning Tree bonsai on a Lantern Terrace base, Pulse Garden lamp studio alcove, Halo Stack placeholder, Sound vase placeholder | Studio #117, #119-120; Products #148, #151 retired | garden2 | Applied in High Orchard (A4) west half: bonsai plinth x 26.5-29.1, z 36-38; alcove x 26.5-28.6, z 42.85-47.15. Halo Stack and Hum Pot are placeholders with no reviewed art. |
| Dock, Attic and plaza landscaping: Field Cart, Drifting Terrace with tree, Plant Room plant, Yard Solutions tree seat | Products #113, #121-122, #129, #152 | landscape | Applied: carts on the open apron, terrace in the Attic plaza north nook, seat and plant in the plaza. A smaller Drifting Terrace remains in A4 (open question). |
| Chromabyte display, Ghost Cream freezer | Products #7, #14 | products | Applied in Pantry Row. |
| One small food court near the cafe and restaurant: Pantry Row, now including snacks, Curlcrop, Spark Twist, Blueberry Current and Valve Mist, a "Grown right here" wall and one court sign. The Kiln and Line candies join it (pending) | Steven's food direction; Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55, #80-87, #107, #164, #179, #403; Studio #52 | products, snacks, foodpolish, burger2, plan | Applied: Pantry Row, level 1, x -26.2 to -17.7, z 12.4 to 19.0. Coolers with teal and violet lit backs, one header per bay, wayfinding mast at (-17.8, 16.3), the Blueberry Current gondola (-23.4, 15.25) with the Tangy mascot, Valve Mist on the drinks bay (bottle with cork and bent sip tube), Spark Twist jar (-26.05, 18.7) and Curlcrop jar (-19.75, 18.7) bookending the Snacks gondola. Grown right here: three lit grow towers on the east face of the MEP0 riser, x -26.6..-26.06, z 13.3..14.7. The plan seat moved 48 stock rows to the PR fixture. Kiln and Line candies (#403) are pending (candy module is empty). |
| Thrum, Void Snacks, Zoomchews jaw rail | Products #80-87; Studio #30, #94 | snacks | Applied on the "Pantry Row · Snacks" gondola x -25.15..-20.1, z 18.5..19.0. The purple Void Snacks bag is named Nebula Beet (open question). |
| SipZip water bottles, two towers, header A turned to face the shoppers | Products #60, #62-64 (#61 skipped) | pantry2, fixups | Applied: towers at (34.8, 35.85) beside the Canyon Daypack (level 2) and (-16.95, 15.55) at Pantry Row's east end. Steven confirmed reusable water bottles by the outdoor backpacks and near the cafe. Star Post has an optional SipZip spot. |
| Solarchew, Sporesip vials, Sunpogo drink | Products #65, #67, #70-72 | pantry2, logos | Applied in the Pantry Row cookie and drinks bays; the #71 Sunpogo logo plate sits on the gondola header. |
| Vegetarian burger place PETALSTACK with Jelly Milk and Melt House: readable from its own queue, the pickup table and Spindle post moved out of the sightline, clean Melt House board with the approved #23 logo | Products #18-20, #23-24, #58 (#57 retired); Studio #27-28, #84-85 | burger, burger2, canteen, fixups, logos | Applied: counter x -18.45..-17.55, z 5.7..10.3; hanging NOW SERVING board, PICKUP blade, floating stack moved to the queue head (z 10.55) and a 0.33 m wordmark plate; the L4/I table moved to z 11.1 and the Spindle post to (-11.2, 12.3). Name PETALSTACK is still proposed. |
| One jewelry court in the Opal Atelier (A1): Calyx Orbit with its wand on a turntable dais, Plume Shard pin spinner, Glass Grove light tree, Virelight brooch, Static Bloom, Tideform rune table, Bad Apple accessories, saucer jacket, blinkcase and gel phones, Eclipse Atelier cloak | Studio #107; Products #38, #111-112, #146-147, #193, #198, #201-207, #209, #358, #368 | jewelry, jewelry2, atelier, jewelry3, wands | Applied as one court, per Steven (Calyx Orbit in the jewelry section, Plume Shard with the Calyx and the wands, Core Pulse next to the wands). Counter x 39.1..40.0, z 28.9..33.4; Calyx dais (37.0, 31.7); Plume Shard (39.4, 28.3); Tideform just north of A1 at (37.3, 36.3); cloak alcove (32.6, 32.0) facing north; Static Bloom ear cuffs in the south-east pocket (36.5, 25.5). The Calyx Orbit renders #259-268 are retired; the Studio #107 demo stays. |
| Wands & Light annex: Aster demonstrator, Core Pulse counter of six wands, Bloblight lamp table, Dead Battery curio, Charmstorm promo panel | Products #210-211, #227-229, #255, #257, #269-280 | wands, jewelry3 | Applied on the open east edge of A1, x 39.1..40.0, z 35.3..40.2, joined to the jewelry court. The Last Bar pocket charger is an invented device. No stock rows exist for the six wands yet. Core Pulse uses the wand shapes and colours only (the renders carry garbled body-use copy). |
| Static Bloom #358 (A+): alien earbuds in electronics and music, ear cuffs in jewelry | Products #244-245, #358; Studio #39 | electro, jewelry3 | Applied twice, same logo: earbuds on a navy velvet drum at (-11.0, 73.6) in the Listening Room, ear cuffs in A1. |
| Listening Room rebuilt as a small alien sound garden: ribbed listening shells, bloom-pad path, Pulse Garden landmark, split-stone RIFT drums, spiral-shell Echo Mix, candy-tube Taffy Circuit Pixel Pod, Echo Pulse wave drum, Effects dial, Chargepoint Power Duo | Studio #65-67, #113, #117; Products #77, #281, #283, #351, #397 | sound, sound2, music2, electro | Applied. The direction was chosen by the director under Steven's delegation ("use your best judgment"). The Chargepoint card now carries the placeholder wordmark GlowClip because Chargepoint is a real company's name. Echo Pulse is active again. Crown Chimes, the marble-run seed and true-size shelf units are not built. |
| Midway: Clockwork Quintet bandstand, game cabinets, costumed host Jinglebop | Opus walkthrough issue 2 (Steven: "use your best judgment on the cool stuff") | midway | Applied in the SHOW room, x 26..40, z 24..35. Names are original and need clearance. Instruments also appear as band props; the Listening Room stations are untouched. |
| One-Note Marble Run through four wind-up toys in the Clock Garden | Opus seat D | clock | Applied in L3 (level 1): three gallery panels, chime post, four toys with placeholder names (Tick-Top, Cog Strider, Pendulum Moon, Gear Bloom). |
| Star Post as a capsule-toy wall with no food: Comet capsules, Comet crank machine, Maker pin and sticker rail, optional SipZip spot | Opus seat E; Steven's food and SipZip answers | starpost | Applied on S1/W (x -7.85..-7.15, z 1.5..10.5) and S1/I. The 38 hidden food rows on S1 still point at Pantry Row. |
| Little Lagoon play table with Tidekeeper island, ripple panel and night layer | Opus seat C | lagoon | Applied in Agate Lagoon, x -31.75..-28.8, z 43.5..45.1, in the line of sight out of the Sluice exit. The name is a placeholder. |
| Pellune Den: reading pit, cloud canopy, baby section (Baby Muscles, Nibbin dishware), Fuzzy Theory plush, Snugbug pillow fort, Soft Apocalypse blocks | Studio #105; Products #296, #303, #312, #314, #331, #333 | cloud | Applied in the Cloud Room (A3): pit centre (-30.9, 22.6), fort x -36.2..-32.0, z 29.4..32.8, blocks plinth x -30.75..-27.65, z 31.1..32.1. #331-332 are maybes. |
| Sector 13 Lava Cube lure with a lava-rock path, Ember Peak volcano and Bramblepop stepping trail | Products #329, #341-342 (#330 retired) | volcano | Applied on the Attic plaza west strip: cube (18.6, 34.2), volcano (17.2, 22.0), 3.1 m tall. The cube is a lure only; the Sector 13 product is not placed. |
| Splash Targets, Triple Spray, Drop Trio emblem, Puddlepuff, Slime Division stretch lab, Sludge Wink placeholder | Products #182-189, #192, #196 | water | Applied on the S7 west wall (water corner) and east wall (Slime Division and Sludge Wink), Agate Lagoon. Names are the seat's. |
| Black goo tin (NIGHT / SILK), Blue Basin tide puzzle, Foamline foam blaster, Gunkworks bench; Mondomold island moved | Products #158-160, #169-171, #173, #175-176 | goo2 | Applied in the Goo Sluice and Agate Lagoon. The black goo tin is lettered NIGHT / SILK, the name of the existing channel, until Steven chooses. The Mondomold island moved to the outfall room west wall at 0.8 scale. |
| Quiver Glop, Galltank, black goo "Nightsilk"; Asphalt Jelly case and gel course | Studio #12, #14, #80; Products #155 | goo | Applied. Studio #80 is black goo only, with no outside names. |
| Split Grins plinth with Madam Lining and Sniffle, Cabinet 13 nook, Deep Glow cradle, letter-monster figures, Goo Crew stand, Mutation Station display | Studio #2-11, #13, #17, #19, #83 and others | cast | Applied. Not built: Wind Up Cabinet #15, Yolk #16, Dribble #18. |
| Bolt Crew toy line: seven demo tables and banner | Studio #129-131, #138-142; Vehicles #39-63 | workshop | Applied in Understone. Toys keep Earth-style tyres (open question). |
| Twinmoon Ridge, Fuzzwick Provisions, Rootlight bloom bench, frond planter, Tallymark Press rack, Packier and Ravine Club daypack nook, ZipZap campsite; A4 west half recomposed | Products #88-106, #126-128, #134-136, #149-150, #153-154 | outdoor, polish2, polish3 | Applied in High Orchard (A4) and the Attic plaza. The Mudberry banner is lifted, the Fuzzwick sign is two-faced and the #134 daypack stands at the trail wall. New names are the seat's (open question). |
| Odd Orchid pair, Charmstorm, blinkcase, scent flasks, Mondomold, Split Grins logo, Bohemian Blends plate | Products #123-125; Studio #37, #39-41, #43-44, #48, #62, #78-79 | curio | Applied in the Opal Atelier charm and scent rows, the Goo Sluice and the Grin Theatre header. |
| Approved logo artwork on the placeholder plates (Melt House #23, Sunpogo #71, SipZip #62, Dirt Angel #15 and others) | Products #23, #62, #71; Vehicles #15 | logos, fixups | Applied as thin textured planes in front of the old plates. |
| Rooms renamed away from "Vinyl": L6 is now Figure Vault, S4 is now Figure Nook | Steven's confusion about the Vinyl Vault; best-judgment names call | rooms | Applied as names in the plan. Steven has not confirmed the new names. |
| Placement-schedule reconcile and plan alignment: retired stock rows, art-rendered fixtures, Pantry Row zone, retired faces off the floor; decisions kept in `art-room-decisions.tsv` so a `merch.py` rerun keeps them | Whole ledger through Products 157, then food and jewelry moves | schedule, merch, plan | Applied: 16 stock rows retired (14 in the plan seat's count), 76 art rows retired, 66 stock rows tagged; the stock manifest is 1106 faces. Retired IDs stay in the inventory. |
| 33-view Art Room camera tour | all seats | tour | Applied in `viewer.mjs`. |
| Nightcrawler goo creatures, Riftwick, Rotten Glitch character, Scribblepop stencil kit, The Crossing portal, vaporizer ray gun, Phase Core, telekinesis air cannon, Kiln and Line candies, Crown Chimes, Mike's Garage rock tunnel and the other Products 294-328 and 371-427 rows that keep or rework something | Products #286-287, #291-292, #294-295, #298, #304, #306-307, #315, #317, #319, #322-323, #326, #378-380, #397, #400, #403, #412, #417-418, #422-423 | toys3, art3, toys4, candy, cave (empty modules) | Pending: nothing placed. #307 Rock Drop already stands in A4 (vehicles) but not beside Radbug; #397 and #398 are already built as Studio #67 and #145. |
| Foamline blaster, Blueberry Current, Valve Mist, Sound vase, Glass Grove, Virelight, Hanson Field cart, Drifting Terrace, Yard Solutions seat, Plant Room plant | Products #111, #113, #121-122, #129, #146, #148, #152, #164, #169-170, #179 | goo2, foodpolish, jewelry2, garden2, landscape | Applied (they were pending in the ledger2 pass). |

Not placed by any seat report at the time of writing: Daily Pour naming for the blue drink and a Quantum Cookies image-prompt rewrite (Products #44, an art task, not a blockout one). The HVAC access panels are now placed (staff2, crew2).

Technical follow-ups that landed on main since ledger2: the stock-face manifest constant is 1106 (it blocked the plan seat), the PETALSTACK pickup bags follow the moved table, the Spindle view is re-aimed and the Agate Lagoon scale figure steps out of the play table. Still open for the director: `art_status` for Echo Pulse and the reserve instruments, repointing stock for Splash Targets, Triple Spray and Float Rings, and moving the 38 hidden S1 food rows out of the checkout posts.

## Steven's direct answers (chat, 2026-12-20 and later)

Ticked in the checklist where they close an item. Nothing here changes source art or the commentary.

- **SipZip** are reusable water bottles, not toys or drinks. Place them by the outdoor backpacks and near the cafe.
- **Echo Mix:** there is no second image, so there is no alternate exploration to review.
- **Echo Drums** stay signed "RIFT". Steven is unsure about the Echo Drums and the other instruments; an Opus review is under way ([instruments-review.md](instruments-review.md) is its draft for his decision).
- **Calyx Orbit** belongs in the jewelry section, and the **Plume Shard pins** go with the Calyx and the wands. All jewelry is consolidated in the Opal Atelier (A1).
- **"Vinyl Vault"** confused Steven: BOPIS has no vinyl records. The room means soft-vinyl collector figures. The rooms seat renamed it Figure Vault (and Vinyl Keys Figure Nook) under his best-judgment call; he has not confirmed the names.
- **Studio #80** is black goo only, with no outside names. It was built as "Nightsilk" (placeholder name).
- **"Use your best judgment on the cool stuff to make and where to place things."** The director and the Opus art director used it to choose the Opus walkthrough features (Midway band, Skyway circuit, Little Lagoon, One-Note Marble Run, Star Post capsule wall, Pellune Den). Closes the "which cool stuff?" question; it does not approve any one build.
- **"Everything that can should be merged intelligently."** Applied by the jewelry seats (one court), the Pantry Row seats (one small food court plus the burger place beside it) and the water and goo seats (grouped by theme). Where two seats built the same idea the later or fuller build is kept.
- **Core Pulse goes in the jewelry section next to the wands, with the Calyx beside it.** Now built as one court in the Opal Atelier (jewelry3, with wands, jewelry2 and atelier). Plume Shard keeps its place with the Calyx.
- **The sound garden direction** (four-product sound garden from the instruments review) was chosen by the director under Steven's delegation, not by Steven himself. The Listening Room was rebuilt on it (sound2). Steven can still reverse it.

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
- [x] **Calyx Orbit and Plume Shard pins.** Both go in the jewelry section with the Calyx and the wands, in the Opal Atelier (A1). Done: jewelry2, atelier and jewelry3 moved them and built one court with Core Pulse and the wands.
- [x] **Core Pulse and the Calyx.** Core Pulse next to the wands, the Calyx beside it, in the jewelry section. Built as one court.
- [x] **"Use your best judgment on the cool stuff" and "merge everything that can be merged intelligently."** Applied (see the direct answers above).
- [x] **Studio #80.** Black goo only, with no outside names; built as Nightsilk (placeholder).
- [x] **Instruments.** The sound garden direction was chosen by the director under Steven's delegation ("use your best judgment") and built by sound2 ([instruments-review.md](instruments-review.md)): RIFT redrawn as split-stone drums, Echo Mix as a spiral shell, Vinyl Keys renamed. Steven can still reverse it. Follow-up questions are in the seat checklist below.
- [x] **Room name "Vinyl Vault".** Renamed Figure Vault (L6) and Figure Nook (S4) by the rooms seat. Confirm the names, or choose others.
- [ ] **Nightsilk.** Keep the placeholder name for the black goo, or choose another original name? The goo2 seat also lettered the black goo tin NIGHT / SILK to match.

### Raised by the seats

- [ ] **Nebula Beet.** Is it the right flavour name for the purple Void Snacks bag (replacing Gravity Barbecue)? The art says Solar Cheeze where the note says Solar Cheese; the blockout follows the art.
- [ ] **Cabinet 13.** Are #15 Wind Up Cabinet, #16 Yolk and #18 Dribble in the cast? (See the first section; the cast seat built none of them.)
- [ ] **Duplicate small Mab and Devoura figures.** They stand as giants on the Grin Theatre stage and again as small figures in the Split Grins case. Remove one set?
- [ ] **Bolt Crew tyres.** The Bolt Crew toys keep Earth-style tyres. Swap them for VEYR hover pads, as for Dirt Angel? Turbo Puff has the same question (four wheels in the art).
- [ ] **Schedule retirements.** Which rows truly retire: Patchbay, Clink Club bracelet and the Fuzzy Theory plush (their renders were rejected but Steven did not name the stock)? Foamline and Stillgrove Ripple are asked separately below. Also open: Wildflower Frequency stock (now the Sound vase #148?), the Turning Tree and Drifting Terrace rows, and whether the 16 retired IDs leave the game inventory.
- [ ] **Foamline (#169-170).** Now kept as a foam blaster for the goo area. The schedule seat retired the Foamline stock row (S6/W) by name match only; reverse the retirement?
- [ ] **Stillgrove Ripple (#177).** The teardrop glass detail and the Relax Plumbing logo (#178) are held for reuse. The schedule seat retired the Ripple stock row (A4/E) by name; reverse, or keep it retired?
- [ ] **Black Lagoon (#158-159).** Keep the #158 logo, but the name may echo an outside title (Studio #80 was also "Black Lagoon Liquid Chrome"). The goo2 seat kept the logo look and lettered the tin NIGHT / SILK (other options: Inkdeep, Deepsilk, Tarn of Night, Pitchtide). Choose the name and decide the product.
- [x] **SipZip shelf space.** Answered by the seats: two towers (A4 beside the Canyon Daypack and at Pantry Row's east end), plus an optional spot on the Star Post wall.
- [ ] **PETALSTACK.** Is it the name of the vegetarian burger place? Does it replace "Sprout Riot" or sit under it? (Built and readable from its queue; the schedule still says Sprout Riot.)
- [ ] **Scarfling.** Is the Studio #32 scarf character a park mascot under the working name Scarfling, or retired (the Sunpogo name now belongs to the drink)?
- [ ] **Outdoor seat's names.** Twinmoon Ridge for Arrowhead Ranch, Fuzzwick, Emberbean and Swirlcrumb for Buck Wild, Tallymark Press for Field Office Press: acceptable? Names are still to be found for Earth Love (#99), Odd Orchid (#124), Garden Eden (#109-110) and the Blueberry Current gel snack and mascot (#164).
- [ ] **Schedule rows built on rejected art.** Flipstone Kitchen (#90), Vitreel Guide (#104) and Map Flask and Mug (#95) still point at rejected art. What happens to them? (Mondomold #175-176 is retired; Studio #62 stays.)

### Maybes, holds and open calls in Products 181-427

Steven's "maybe" and "hold" calls and the images with no separate verdict. Each needs keep, retire or a placement.

- [ ] **Maybes with a reference use:** #348 C and B logo, #359 Coral Dentistry emblem, #360 Counter Paper, #361 Crew Post, #366 Dream Works logo, #394 Hidden Folds, #407 Lift Load logo, #410 LK Automotive logo, #421 Men Over Boys logo, #427 flock roller. Keep as references, or retire?
- [ ] **Maybes with a product idea:** #331-332 Snugbug Home (built as a pillow fort), #338 Basalt Lock, #340 Boatyard Currents, #357 Coil Tide (save the image), #371-372 Ember Glass (egg-shaped glasswork), #374-375 Finders Shelf and First Play, #412 Crown Chimes (with Studio #118), #418 Latch pocket hideout without Tooth Girl. Keep or retire, and where?
- [ ] **Holds:** #219 Cloudberry Rain logo, #236-237 Loopie, #238-240 Oddsock Club, #242 Phantom Picnic logo, #289 Patchbay logo. Use or retire?
- [ ] **No separate verdict:** #181 Sewer Mermaid scene, #210 Charmstorm Studio logo, #313 Nibbin logo, #321 Plushtosh scene.

### Raised by the seat reports since ledger2

Gathered from the "Flags" and "Open questions" sections of the seat reports merged since the previous ledger pass, deduplicated and grouped by area. Questions already in the sections above are not repeated. Items fixed on main since (the stock-face manifest, the pickup bags, the Spindle view, the Lagoon scale figure) are dropped.

**Jewelry court and wands (atelier, jewelry2, jewelry3, wands)**

- [ ] The Calyx, Plume Shard, Tideform and wands sit partly just north of the A1 box; fine, or should a curio row give up space so the court sits inside the room?
- [ ] Bad Apple (#198) is built as dark-pop accessories because it needs "a product other than perfume"; keep that reading or choose another product (a lip product, a bag)? The alien-girl face is a placeholder until the GPT Image pass.
- [ ] Which fixture is "the fashion dolls" for the letter bead studio (#209)? No doll fixture exists; the Charmstorm board stands 6 m from the nearest doll-like pieces.
- [ ] Is the north-facing Eclipse Atelier cloak alcove acceptable, or should it face the court (the blinkcase and Charmstorm would give up floor)? Which cloak accessories become stock (fan clasp, hoop pendant, crescent pin)?
- [ ] Static Bloom ear cuffs sit in the south-east pocket behind Bad Apple (backs 0.25 m apart); keep, swap with Bad Apple, or take the Core Pulse slot?
- [ ] Plume Shard stands 4.6 m from the wands because the aisle is 1.2 m; acceptable? Bloblight stays at the corridor edge; keep it there or move it to the Cloud Room?
- [ ] The Core Pulse renders (#275-280) carry garbled body-use copy; confirm the family belongs in a family-facing store, and what it is sold as.
- [ ] The six wands, Glass Grove and the Calyx pieces have no stock rows in A1 (Core Pulse, Aster and Bloblight rows sit in other zones; Glass Grove's row is in A4). Add rows, or display only?
- [ ] Clink Club stock was retired by name while the #216 logo is kept; reverse the retirement?
- [ ] "Last Bar" pocket charger (Dead Battery device) is an invented name and product; keep?

**Sound garden, music and electronics (sound2, music2, electro, midway)**

- [ ] Taffy Circuit or Pixel Pod? The backdrop says one and the plinth the other.
- [ ] RIFT is now a plain carved sans on split stone. Keep it, or draw a signature face? The RIFT and Echo Mix redraw prompts wait on Steven ([gpt-image-prompts.md](gpt-image-prompts.md) #28 and #29).
- [ ] Crown Chimes (#412, Studio #118): five hanging chime pods in the garden, a move to Game Night, or drop?
- [ ] Build the marble-run seed (a bloom pad starting a visible light pulse) and true-size shelf units for the three hero stations?
- [ ] Two Echo Mix devices (Studio #65 spiral shell and the #283 Effects dial): one product with two variants, or keep one? Echo Pulse, Echo Mix, Echo Drums and Pulse Garden also crowd one another; rename any?
- [ ] Patchbay (#289): compare the synth candidates listed in [music2.md](music2.md) and decide the logo. Its capitals and cable still echo a computer-repair mark.
- [ ] The Power Duo card (#351) now reads GlowClip (placeholder, because Chargepoint is a real company). Choose the original name.
- [ ] Static Bloom earbuds stand on their own drum; add a smaller pair on a shell hook? The red hairline through STATIC may read as a strikethrough at cart height.
- [ ] Instruments appear both as Listening Room stations and as Midway band props; keep both, or move them to the band only?
- [ ] Midway names Spore Sprint, Gloop Drop, Moon Marbles and Jinglebop need clearance. Is Jinglebop right as a new original (a second head pass may be needed for grayscale)? Does the Midway need a real backstage pocket (a plan change)?

**Food court, Pantry Row and burger place (foodpolish, burger2, canteen, starpost, plan)**

- [ ] Keep Tangy as the Blueberry Current mascot, and do the Valve Mist shoulder fins count as part of the spout treatment and go?
- [ ] "Grown right here" wording and the three-tower layout are the seat's; keep or reword?
- [ ] The burger marquee's cyan "ZERO SUFFERING" tag sits close to Pantry Row's teal; leave it?
- [ ] Star Post's capsule wall uses "Comet", close to Velvet Comet in the Atelier; rename one? Keep or drop the optional SipZip spot there?
- [ ] Should the 38 hidden food rows leave S1 and the checkout posts for good (the pickup posts still list them)?

**Cloud Room, baby and soft play (cloud)**

- [ ] Move the Pogoform floor pad so the Snugbug pillow fort can sit literally beside the soft wedge furniture?
- [ ] Is Pellune the hero plush for the den, or is there another companion? Do the lit canopy undersides need dimming at Night?
- [ ] Does Nibbin keep the rounded-letter logo (#313)? Is the Soft Apocalypse use (#333) still the soft-block display only?

**Water, slime and goo (water, goo2, lagoon)**

- [ ] Is Slime Division on the S7 east wall right, or should something inside the Sluice move so it sits in the goo area?
- [ ] A water section is still open: keep the corner on the Agate Lagoon west wall? Are Drop Trio, Puddlepuff and Stretch Pot acceptable names? The Splash Targets, Triple Spray and Float Rings stock rows are not repointed.
- [ ] Sludge Wink: choose the product and name (the plush is a guess), and lower its y 1.75 shelf.
- [ ] Foamline may echo a real spray-insulation brand; is "FOAM BLASTER" the label? Gunkworks' warty blob may read as an Earth animal; drop the spots and cheeks?
- [ ] Blue Basin is in Agate Lagoon (its stock is S7/I), not the Sluice; confirm. The Mondomold island sits in a dead-end corner at 0.8 scale; move it?
- [ ] Little Lagoon and its Tidekeeper are placeholder names and a simplified design; keep? Nightcrawler Club (#286-287) needs a name and a creature design before the goo line is built.

**Garden, outdoor and the Attic (garden2, landscape, volcano, outdoor, polish2, polish3, skyway)**

- [ ] Turning Tree stock: L3/I beside the marble clock, or A4? Does the Clock Garden also need a small Turning Tree model?
- [ ] Halo Stack and Hum Pot have no reviewed art; commission art or retire the placeholders?
- [ ] Keep both Drifting Terraces (the small brick one in A4 and the plaza terrace)? Carts: open apron or inside the receiving area?
- [ ] Fuzzwick is a 2.1 m standing placeholder; smaller, or on the counter? A lighter lining for the ZipZap pouch would change an approved colour; allowed?
- [ ] Dirt Angel's logo board is partly hidden by the rider; move the bike to z 72.6 or 75.4 and use one large logo?
- [ ] Volcano: it is only 3.1 m tall; is "Ember Peak" the name, and should the Lava Cube open onto a Sector 13 product display? Should the lava glow dim by day? Does Bramblepop get a shelf?
- [ ] Skyway is not a closed circuit (a catch pit ends the dive); add a lift or conveyor? Is "Skyway circuit" the name?
- [ ] Clock Garden: three new gallery walls, placeholder toy names and the chime plinth as solids; confirm the ST-NW egress is the one you want.

**Back of house and staff (staff2, crew2)**

- [ ] The Facade slabs at z 81.85 hide the dock-hall SweepVolt station and panels; cut them out between x -65 and -44?
- [ ] Add a Stack Shift stock row (none exists; the shipper is an endcap)? Shrink the access badge to one tenth of the door width, or keep one fifth?
- [ ] The show clock reads 19:30 as a placeholder; and CAFE and LOCK have no solid wall for a full set of panels. Fine?

**Names, tour and scope (opus-walkthrough, tour, logos)**

- [ ] May a seat rename RIFT, Echo Mix and Bohemian Blends if the lettering matches real businesses, or will Steven choose?
- [ ] Should the Split Grins logo hang over the GRIN THEATRE sign, or the theatre keep its own name alone?
- [ ] The camera tour has 33 views, not 18 to 26; cut some (artCastSniffle, artSoundPod, artAtelierCharms, artPantryGondola)?
- [ ] The Dirt Angel logo is soft (256 px) at close range; allow a larger source crop?

### No recording (silence; the choice stays open)

- [ ] Studio #30 is now used with Products #84 (Void Snacks packs); confirm it is a keep.
- [ ] Studio #21-24 (Geode Stage, Gloop Stage, Deep Glow Pool, Split Grins Theatre), #27 (Jelly Milk Queue Board; Side Menu #28 is favoured), #30 Void Snacks, #33-34, #45-46, #115, #118, #148.
- [ ] Vehicles #3-4, #7-9, #16, #19-20, #29-30, #36, #48-49, #59, #65-67.
- [ ] Products #3 Bluebellion Flakes (Neon), #17 Icespore Drop (unintelligible; #16 stands), #100 (no clear verdict), #130-131 and #142 (no separate decisions).

## Food direction (Steven, latest)

- **One small food court.** Every food and drink product clusters as a small food court near the cafe and restaurant (Pantry Row, built by the products, snacks, pantry2, foodpolish and burger2 seats): bottled beverages, snacks (the tricolor Chromabyte crisps, Licoria, Mintkind, Quantum Cookies, Thrum, Void Snacks, Zoomchews, Curlcrop, Spark Twist and Blueberry Current), Valve Mist, the Icespore machine, Ghost Cream, Prismmilk, Moonmilk, Cap Fizz and the rest sit near each other. Pantry Row now carries one court sign and a wayfinding mast, lit coolers, and a "Grown right here" wall of three grow towers at the dead end of the shopping aisle. The Kiln and Line candies (#403: hard sugar candies with suspended colour swirls, in candy packaging, beside Quantum Cookies and the jam display) are pending; the candy module is still empty. It is like a food court, only smaller.
- **Jelly Milk and Melt House belong to the vegetarian burger place.** The Jelly Milk products and the Melt House ice cream are part of the burger place, side by side (the burger seat). #58 is its main counter; PETALSTACK is the proposed name.
- **Void Snacks follow the vegetarian direction.** Cosmic Onion and Solar Cheese stay; Gravity Barbecue on the purple bag is replaced by a flavour that fits (placed as Nebula Beet, a seat's name; open question). Thrum's honey comes from the alien creature (Studio #94), not an Earth bee (#82 retired). Blueberry Current (#164, with the Tangy mascot) and the potion-like Valve Mist bottle (#179, with a cork and bent sip tube) are now in the court.
- **Bluebellion and Citralore are food-court products, not menu items.** They are packaged products near the cafe, beside each other as separate brands (Products #4 and #9), not cafe menu entries.
- **Star Post is a capsule-toy wall with no food.** The Comet capsule wall, crank machine and Maker pin rail replace the S1 food rows; the 38 hidden food rows point at Pantry Row.
- Applies to Products #2, #4, #7, #9, #12-14, #16, #21, #25, #29-31, #33-36, #42, #44-45, #50, #53-55, #65, #67, #70-72, #80-87, #107, #164, #179 and #403 (food court). SipZip water bottles (#60-64) are not food or drinks: Steven confirmed in chat that they are reusable water bottles beside the outdoor backpacks and near the cafe (the east end of the court), and #18-20, #23-24, #57-58 (burger place).

## Character and branding choices for the next art pass

- **Sunpogo** (Studio #32, button Awesome): park mascot candidate. Try its colours and tactile scarf as a park design reference. Leave the perfume out. No final mascot selection yet; do not lock one in.
- **Selected elements survive a rejected design** (the rule in the README): Mab and the toy-print cast survive their stage renders (Studio #1, #15, #20 Trash); Pod Guard silhouette, Rootlight flower, Drifting Terrace miniature garden and the Archways robot and teal-orb forms (Studio #54, #56-58, letter A dropped); Chromabyte Chomp's face, tongue, crank, gears and colours, without chips or Chromabyte branding (#100); Quantum Cookies creature (#101); Pellune as a plush (#105); Split Grins horned zipper character with tiny feet, explored as a logo (#78); Static Bloom dial or earring idea (#39); blinkcase soft bag and charms (#40); Mondomold right-hand sculpture (#62); Stack Shift packaging idea (Vehicles #32); logos kept from rejected renders: Bolt Crew (Vehicles #41), Mobile Mechanic (#45), Tulip Turbo (#25-26), Dirt Angel (#15), Prismmilk (Studio #106).
- **No Esper Elfy logo in park branding.** Park brands (Sunpogo, Stillgrove, Mudberry, Icespore and the rest) use their own marks. The tea station takes no Sapstone branding (Studio #74).
- **Brand rules from the brief:** original alien designs, no humans or Earth animals in new art, no real marks. Studio #133 (Dirt Angel) asks for an alien girl rider; keep her alien.
- **Keep food products in food service** (Products #7, #14; Studio #29 pending); Chromabyte, Ghost Cream and Icespore are not toys. See the food direction above for where they stand.
