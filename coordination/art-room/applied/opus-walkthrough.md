# Opus art director walkthrough of the Sixth Berth blockout

Read-only review of `origin/claude/artroom` at e0f35dc4 (logos merge, 20 Dec 2026 23:15 UTC). I rebuilt `docs/plans/park/spring-arcade/Sixth-Berth.html` and took about 120 Playwright frames (SwiftShader, 1280x720) at cart eye, standing eye, deck cutaways, night and grayscale. Authority order: `theme-park-visual-design.md` (decision 14), then Steven's ledger and chat answers. No repo file was edited.

**Mid-change, so judge these lightly:** Listening Room (sound2), Opal Atelier (atelier), Goo Sluice (goo2), High Orchard, cast, workshop and vehicles (polish2), crew (crew2), tour and plan. The issues below name the seat that owns each fix so it can go to the seat already working there.

Shots are in `/tmp/claude-0/s/188646723268/scratchpad/opus-shots/`, numbered 01–10. Frames cited as "raw" (for example g03) are full-size in `/tmp/claude-0/s/188646723268/scratchpad/opus-raw/`.

## Verdict in one paragraph

The park's two heroes work. The Tidekeeper spring and the Goo Sluice read in color, in grayscale and at night, and back of house is now among the best-dressed parts of the park (shot 09). The Art Room wave, though, has piled into five rooms: Pantry Row and the burger place, the Opal Atelier, High Orchard and the Attic plaza, the Goo Sluice and Understone. Those rooms are now crowded at cart height, while half the destinations the brief names are still empty boxes: Cloud Room, Clock Garden, Midway, Tumble Yard, Skyway and Cast Parade. Star Post is now an empty till hall. The next wave should do two things: clear the crowded hero areas, and spend new effort on the empty rooms the brief already promises.

## 1. Top 10 issues, ranked by guest impact

| # | Issue | Where | Evidence | Fix owner |
|---|---|---|---|---|
| 1 | **PETALSTACK can't be read from its own queue.** At cart eye the NOW SERVING post, the `L4/I` service table, the grey hood and the Spindle wayfinding mast all stand between the guest and the counter. The PETALSTACK wordmark on the gantry shows only as orange blocks behind the post. In grayscale, NOW SERVING is the strongest element and the brand name is the weakest, so the hierarchy is backwards. Melt House, Jelly Milk, the Pip smiley, sandwich boards and stanchions add five competing accents within 4 m (§17: every surface saturated, so no accent has power). The Loop marquee (z 11.12) is also hidden behind the lintel column when seen from Pantry Row. | Sky Canteen L4, counter x −18.45..−17.55, z 2.7..10.3, level 1 | 01 | burger or foodpolish |
| 2 | **Empty zones where the brief promises a destination.** Cloud Room (A3, 266 m²) has one low table and a yellow mat. Clock Garden (L3) has one table under ceiling rings. The Midway (SHOW) has a pink wall block and a floating disc, but no band, cabinets or performer pocket. Tumble Yard (S6), Skyway (S8, with no racer loop) and Cast Parade (L5) are each a single fixture on a bare floor. No Art Room seat has worked in any of them. | A3 level 2; L3, SHOW and L5 level 1; S6 and S8 level 0 | 03, 08 | new seats (see §2) |
| 3 | **Star Post after the food left.** It is a 28 m hall of ten till lanes with yellow floor stripes, upside-down hanging trees and a 9 m glass cooler (`S1/W`) holding about 30 cans. It is the last room every guest walks through, and nothing in it is worth a look. The `roomMarket` view text still promises "a shared snack wall". The 38 S1 food rows are tagged `Pantry Row (pending plan seat)` but have not moved, so the move is half done: Steven's rule says the food goes, yet a sparse cooler stays. | S1 x −35.5..−7, z 0..12.5, level 0 | 02 | plan (zone code), then a Star Post seat |
| 4 | **Pantry Row is a grocery aisle, not a food court.** It is a 1.6 m aisle between plum walls 2 m and taller. At cart eye a guest sees shelf ends and five stacked headers (PANTRY ROW, SNACKS AND JAMS, CHILLED, CHROMABYTE, BO…). The coolers read as white voids. Nothing shows where meals come from (brief: "Show where meals come from"). At night the cooler fronts are the only light. Seats added Blueberry Current, Valve Mist and Spark Twist without taking anything out. | x −26.2..−17.7, z 12.4..19, level 1 | 05 | foodpolish or products |
| 5 | **Jewelry is not one section yet, and the Atelier is overloaded.** The jewelry counter sits against the east glazing (x 39.1..40). The Calyx Orbit demo (39.0, 38.7) and the 3 m Plume Shard spinner (38.0, 36.4) are outside A1 (z > 35), beside the ST-NE stair refuge (z 40.6), so a crowd-drawing demo stands 1.3 m from a wheelchair refuge. Inside, the charm and scent rows push Velvet Chainsaw, Velvet Comet, Bad Apple, Static Bloom, Charmstorm and Bohemian Blends at equal loudness. The brief's runway for fashion dolls is missing. | Opal Atelier A1, level 2 | (g03, g04, g05 in raw) | atelier (running) |
| 6 | **Signs cover the hero objects.** At Mudberry, the "MUDBERRY GARDEN CLUB" and "CLAY LETTER BED" headers stand in front of the 2.1 m clay letters, which are themselves the sign. The official High Orchard view (`roomFruit`) shows the FUZZWICK PROVISIONS sign mirrored, because its back face carries reversed text. The Bolt Crew banner reads "B LT CREW" at cart distance because the gear O drops out. The Split Grins product logo hangs above the GRIN THEATRE sign, which pairs two "Grin" names over one door. | Attic plaza; A4; Understone; Grin header (−30, 59.7) | 04, 06 | polish2, curio |
| 7 | **Official views are blocked.** In the `Canyon` "Skiff overlook" view the parapet fills two-thirds of the frame at standing eye, and it is worse at cart eye, so the "look down onto the skiff floor" moment never happens. The `roomCrystal` view frames the ST-NW stair core rather than the geode. R1 Cycles has no clear cart-eye approach from Skiff Works. | `Canyon` view (12, 7.65, 62); `roomCrystal`; R1 | 07 | plan or vehicles |
| 8 | **The Listening Room is a dark, sparse box with lingering music naming.** It is 240 m² with a 3.2 m ceiling, and its three oversized stations sit at the far end. At night the room goes almost black. The instruments review flags RIFT and Echo Mix lettering as close to real business logos. The Figure Nook (S4) still carries a piano-keys icon after its rename, which keeps alive the "vinyl/keys" reading Steven objected to. | L2 level 1; S4 level 0 | 10 | sound2 (running), rooms |
| 9 | **Bug in the review tool: Attic displays appear on the wrong deck.** The group names `curio1`, `jewelry1` and `sound0` (Calyx Orbit) carry the wrong level suffix for content at y 12.08. So the Attic deck plan hides the Atelier's charm and scent rows, the Plume spinner and the Calyx Orbit, while the Loop deck draws them floating over the Midway. Steven reviews the park from these deck buttons. | art-curio.mjs L19, art-jewelry.mjs L19, art-sound.mjs L185 | deck cutaways | one-line fixes by curio, jewelry and sound2 |
| 10 | **Agate Lagoon has no lagoon.** The jade color drop after the Sluice is right (§2: quiet after noise). But the room is a teal shop with three runs, a mascot figure and the Sniffle cabinet. There is no water and no "lagoon in miniature on a play table" (brief), so guests have nothing to find. | S7 x −35.5..−26, z 42..52, level 0 | (b03, d13 in raw) | new seat (see §2) |

Lower-priority notes:

- **Name checks.** RIFT and Echo Mix come from the instruments review. "Bohemian Blends" and "Bad Apple" are plausibly existing trading or track names, so they need a quick clearance check. The Black Lagoon name is already parked.
- **Figure Vault.** It reads as a stockroom: one long case of identical red and white boxes under seven lunettes. Collector editions need variety in pack and silhouette.
- **Duplicate figures.** Small Mab and Devoura figures stand in the Split Grins case while giant versions stand on the Grin stage. This is already an open question for Steven.

## 2. Top 5 "cool stuff" opportunities

1. **The Pellune Den, Cloud Room (A3, level 2).** A sheltered plush reading den under a low, layered cloud canopy, with Pellune (Studio #105, kept as a plush) as the hero. *Why:* the brief asks for it word for word ("Plush and pocket companions get a sheltered reading den … let softness and sparkle occupy as much space as machines"). It fills the largest empty room. It gives the Attic a quiet beat between Crystal Choir and the Atelier, and it balances the machine-heavy east side.
2. **The Skyway Racer Loop, Skyway (S8, level 0).** A looping miniature die-cast track that rises above head height, crosses the room's threshold where guests can see it from the corridor, and dives back to a kid-height launch table. *Why:* the brief asks for it ("Keep miniature die-cast racers on their own looping track at Skyway"), and the plan README says "Put the small racer at S8". It brings movement (§14) to an empty room and makes a clear "what I walked under" landmark for a child.
3. **The Lagoon in Miniature, Agate Lagoon (S7, level 0).** A low jade-water play table holding a tiny version of the park's own lagoon, under a rippling jade light panel. It is the reward after the Goo Sluice. *Why:* the brief names it twice ("Discover a lagoon in miniature on a play table"; "Let a quiet jade lagoon follow a noisy machine room"). It turns the decided Sluice-to-Lagoon handover into a real moment of discovery.
4. **The One-Note Marble Run, Clock Garden (L3, level 1).** A brass chime at the threshold "sets off" a frozen-in-motion marble run that winds along the walls through original wind-up toy vignettes and ends in a catch bowl at child height. *Why:* the brief again ("Let one note set off a marble run through the wind-up toys"). It fills an empty room and reads as a single bold silhouette.
5. **The Comet Post capsule wall, Star Post (S1, level 0).** The emptied cooler wall becomes a wall of original alien capsule toys and small-maker pins and stickers, with one 2.4 m crank machine on the lane axis as the last thing guests see before the exit. *Why:* Star Post is every guest's last impression, and it is now the emptiest guest room. The brief puts small brands at Star Post and lists capsules among the packaging mix, and non-food impulse respects Steven's "food in food service" rule. *Depends on Steven* (question 1).

Runner-up: **the Midway mechanical band.** It means band automatons, game cabinets and a costumed-performer greeting pocket in SHOW (x 26..40, z 24..35, level 1). If Steven wants to keep the instruments, the band could play the park's own instruments, which would let the Listening Room become the quieter "sound garden" the instruments review proposes.

## 3. Sonnet seat briefs

All new seats work as follows:

- Branch from `origin/claude/artroom`. Write a single new module `docs/plans/park/spring-arcade/art-<seat>.mjs` and register it with one import and call line in `boh.mjs`. That line is a shared hotspot, so append it rather than reorder the list.
- Name the group with the level suffix that matches the floor (`…0` for y 0, `…1` for y 6, `…2` for y 12.08). See issue 9.
- Write the report to `coordination/art-room/applied/<seat>.md`, with before and after shots in `applied/<seat>/`.
- Do not touch `placement-schedule.tsv`, `stock.json`, `plan.py` or `layout.json`. Zone or stock moves go to the plan seat.
- Checks: `node build.mjs`, then `python3 verify.py` (61 of 61 rooms connected), then a cart-eye shot in color, grayscale and night from the room's threshold.
- Steven's brand rules apply: original alien designs, no humans, no Earth animals, no real marks and no Esper Elfy logo. Keep aisles at least 1.2 m wide and cart turns at least 1.5 m.

**A. Pellune Den (seat `cloud`).**
- *Files:* `art-cloud.mjs`, group `cloud2`, floor y 12.08.
- *Location:* A3 Cloud Room, x −40..−26, z 17..36, ceiling 5.8 m. Read `layout.json` level 2 for the existing runs and the doorway, and keep the threshold clear.
- *Build:*
  - a layered cloud canopy of puffs stepping down from the ceiling to about 2.6 m over a central reading pit (about 5 × 4 m) with cushion steps;
  - three low reading nooks at child height (openings 1.1–1.3 m) along the west wall;
  - nest-shaped plush shelving on the existing runs;
  - a 1.6 m Pellune hero plush on the pit rim, facing the door;
  - warm low lamps as the night layer.
- *Success:* from the A3 doorway at cart eye, the canopy silhouette and Pellune read in one glance in grayscale; the room's value range is visibly softer and lighter than Crystal Choir next door; nothing taller than 1.4 m stands between the door and Pellune; there is a clear 1.5 m cart loop around the pit.

**B. Skyway Racer Loop (seat `skyway`).**
- *Files:* `art-skyway.mjs`, group `skyway0`, floor y 0.
- *Location:* S8 Skyway, x 26..35.5, z 40..52, ceiling 4.4 m. Keep clear of staff2's Stack Shift shipper near (33.95, 42) and of the S8 wall run.
- *Build:*
  - a ribbon track about 0.25 m wide, with one vertical loop about 1.6 m across and a banked lap at 2.6–3.4 m that passes over the S8 entrance threshold;
  - a launch table at two heights (0.6 and 0.85 m) with the lap counter;
  - six to eight racers frozen mid-lap, built as miniatures of the kept vehicles (Turbo Puff #2, Pitlane Puff, Zoomkin, Cloud Racers);
  - a lit lane strip for night.
- *Success:* the loop reads from the corridor outside S8 at cart eye; the silhouette reads with motion paused; the overhead lap keeps 2.4 m clear above the walking floor; the launch table is reachable from a seated position.

**C. Lagoon in Miniature (seat `lagoon`).**
- *Files:* `art-lagoon.mjs`, group `lagoon0`, floor y 0.
- *Location:* S7 Agate Lagoon, x −35.5..−26, z 42..52.
  - Existing runs: `S7/W` x −34.75..−26.75, z 51.05..51.65; `S7/I` x −32.75..−28.75, z 46.55..47.45; `S7/E` x −27.2..−26.6, z 43.5..45.5.
  - Keep the cast seat's Sniffle cabinet by `S7/W` and its 2.0 m aisle.
- *Build:*
  - a 3.0 × 1.6 m play table south of `S7/I` (around z 43.5..45.1), with jade water, a tiny Tidekeeper island, petal boats and pearl stepping stones (echoing the Pond's pearl trail);
  - two working heights (0.6 and 0.85 m);
  - a translucent ripple panel hung at about 3.6 m that throws jade light;
  - a dim, cool night layer.
- *Success:* walking out of the Sluice dry path, the table is the first thing the eye lands on; the room is the quietest in value and saturation on Station level in grayscale; the table is reachable by wheelchair on one long side.

**D. One-Note Marble Run (seat `clock`).**
- *Files:* `art-clock.mjs`, group `clock1`, floor y 6.
- *Location:* L3 Clock Garden, x −35.5..−26, z 39..52, ceiling 4.7 m.
- *Build:*
  - a brass chime post at the doorway, at 0.9 m;
  - a single brass and timber marble run that climbs the walls from 1.0 m to 4.2 m, with four marbles frozen at key moments;
  - three to four wind-up toy vignettes (original forms; do not reuse the trashed Wind Up Cabinet #15 design);
  - a catch bowl at child height near the exit, and gear-shadow light for night.
- *Success:* standing at the chime, the whole run reads as one continuous line in grayscale; no run segment is lower than 2.2 m over a walking route; the room has a clear focal path from chime to bowl.

**E. Comet Post capsule wall (seat `starpost`, after Steven answers question 1).**
- *Files:* `art-starpost.mjs`, group `starpost0`, floor y 0.
- *Location:* S1 Star Post. The cooler wall `S1/W` runs x −7.85..−7.15, z 1.5..10.5 and faces west; the island `S1/I` sits at x −10.45..−9.55, z 9..11.
- *Build:*
  - restyle the `S1/W` presentation as a capsule-toy wall of 24–32 original alien capsule machines in three tiers;
  - one 2.4 m crank "comet" machine centred on the lane axis;
  - a small-maker pin and sticker rail on `S1/I`.
  - Do not move tills, lanes or the direct exit for non-buyers.
- *Success:* the crank machine reads down at least five till lanes at cart eye; nothing on the wall is food; the direct exit stays clear and visible; in grayscale the wall is the brightest thing in S1 apart from the lane numbers.

Fix briefs for running seats (short, to send as messages):

- **burger or foodpolish (issue 1).**
  - Hang NOW SERVING from the ceiling above 2.6 m, or move it to the counter's south end.
  - Pull the `L4/I` table out of the queue sightline, or lower its stock to under 1.0 m.
  - Set the Spindle mast back so it does not overlap the counter when seen from x −12.5.
  - Re-letter PETALSTACK on the gantry so it reads as text at 6 m. Test with a grayscale check from (−12.5, 7.03, 8).
- **foodpolish (issue 4).**
  - Drop one header tier per bay.
  - Give the coolers a lit back panel rather than a white void.
  - Add one "grown right here" source vignette at the court's west end.
  - Take out one fixture for every one added.
- **polish2 or garden (issue 6).**
  - Lift the Mudberry headers above the letters, or remove them.
  - Fix the FUZZWICK sign's back face.
  - Make the Bolt Crew O read as a letter.
- **curio, jewelry and sound2 (issue 9).** Give all three a level-2 suffix:
  - rename `curio1` to `curio2`;
  - put the moved Plume spinner into the existing `jewelry2` group;
  - give the Calyx Orbit build its own group, for example `orbit2`, instead of `sound0`.
- **atelier (issue 5).** Bring the Plume spinner and Calyx Orbit inside z < 35, or open the A1 north-east corner so they read as part of the room. Keep 1.5 m clear of the ST-NE refuge.

## 4. Questions only Steven can answer

1. **Star Post after food:** should it carry non-food impulse items (capsule toys, pins, stickers, SipZip) or stay a plain till hall? And should the last 38 food rows leave S1 completely?
2. **Cloud Room:** is Pellune the hero plush for the den, or is there another companion you want there?
3. **Instruments:** do they stay as products in the Listening Room, become band props in the Midway, or shrink to the four-product "sound garden" in the instruments review?
4. **Jewelry footprint:** may the jewelry section take over part of the curio scent row so that the Calyx Orbit and Plume Shard sit inside the Opal Atelier, or are the charm and scent rows fixed?
5. **The Midway performer:** is the costumed greeter a known character (and which one), or a new original?
6. **Name clearance:** can a seat rename RIFT, Echo Mix and "Bohemian Blends" if the lettering or names turn out to match real businesses, or do you want to choose replacements yourself?
7. **Grin entrance:** should the Split Grins logo hang over the GRIN THEATRE sign, or should the theatre keep its own name alone over the door?
