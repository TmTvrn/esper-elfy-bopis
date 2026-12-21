# Opus art director walkthrough 2: the Sixth Berth blockout

This is a read-only review of `origin/main` at 823ed07c (the electro merge and the GlowClip rename, 21 Dec 2026). I rebuilt `Sixth-Berth.html` with `node build.mjs` in a scratch worktree and took about 150 Playwright frames: SwiftShader, 1280x720, cart eye, grayscale, night and deck cutaways, plus every `art*` tour view. No page errors. No repo file was edited, and the worktree has been removed.

Picked shots are in `/tmp/claude-0/s/188646723268/scratchpad/opus2-shots/` (01–10). All raw frames are in `/tmp/claude-0/s/188646723268/scratchpad/opus2-raw/`, and contact sheets are in `/tmp/claude-0/s/188646723268/scratchpad/opus2-tools/sheet_*.jpg`.

## Verdict

The last wave worked. The four empty rooms from round 1 are now some of the best moments in the park:

- **Pellune Den:** reads in one glance and is softer than anything near it (shot 02).
- **Little Lagoon:** reads first from the Sluice exit and is the quietest room on Station in grayscale (shot 02).
- **Midway:** reads in color, in grayscale and at night.
- **Skyway:** reads from the corridor.

Clock Garden, the Star Post capsule wall and the PETALSTACK fix also land. PETALSTACK now reads as text in grayscale (shot 01).

The new problems are second-order:

- Old generic ceiling dressing from `fittings.mjs` now fights the new heroes.
- One run sits in a doorway.
- Lava-rock edging lines a lift landing.
- The Art Room tour no longer shows the new work.
- Sign and name risks have crept back.

Four guest destinations are still empty or stockroom-like: Tumble Yard, Cast Parade, Crystal Choir and Figure Vault. They are the next wave.

## 1. Round-1 scorecard

| # | Round-1 issue | Status | One line |
|---|---|---|---|
| 1 | PETALSTACK unreadable from its queue | **Resolved** | From (−12.5, 7.03, 8) the wordmark reads as text in color and grayscale. NOW SERVING hangs at 3.75 m, and the pickup table and the Spindle post have moved. The sandwich boards and stanchions are still busy at the queue (shot 01). |
| 2 | Empty zones | **Partly resolved** | Cloud Room, Skyway, Clock Garden and the Midway are built. Tumble Yard and Cast Parade are still bare, and Crystal Choir turns out to be nearly empty too (shot 09). |
| 3 | Star Post after the food left | **Resolved** | The Comet capsule wall and the COMET crank read down the lanes at cart eye. The 37 S1 food rows have moved to Pantry Row, and `roomMarket` has been re-aimed. The checkout docs (`checkout.tsv`, `tills.md`) still list the food. |
| 4 | Pantry Row is a grocery aisle | **Partly resolved** | Headers are trimmed, the coolers are lit and the grown-here wall works. At cart eye it is still a 1.6 m aisle, the chilled end has empty pale shelves (`artPantryCoolers`), and the SipZip tower blocks the east mouth from the Canteen side. |
| 5 | Jewelry not one section; ST-NE refuge | **Resolved (placement)** / partly (read) | Calyx, Core Pulse, Aster and the wands and Plume Shard now share one court with one rug and one sign. Nothing is near the refuge. From A1's main aisle, though, the court sits behind the blank back of the charm row. The fashion-doll runway is still only a ring of lit beads. |
| 6 | Signs cover hero objects | **Mostly resolved** | Mudberry, the two-faced FUZZWICK board and the BOLT CREW "O" are fixed. Split Grins over the Grin Theatre door is still unanswered (round-1 Q7). The same failure has reappeared in the scent row (issue 5). |
| 7 | Official views blocked | **Open** | `Canyon` still looks into a 3.3 m screen at x 13.5, z 57..75. `roomCrystal` still frames the ST-NW stair. The fixes are in §4. |
| 8 | Listening Room dark and sparse; naming | **Partly resolved / new risk** | It is now warm at night and well filled, perhaps overfilled (issue 7). RIFT is still on the Echo Drums, and the Figure Nook still shows a piano-keys icon. |
| 9 | Deck-suffix bug | **Resolved** | Groups are now `curio2`/`curio0`/`curio1`, `jewelry2`, `wands2` and `sound2`. The Attic and Loop cutaways are clean. |
| 10 | Agate Lagoon has no lagoon | **Resolved** | The Little Lagoon play table reads first from the Sluice mouth, is quiet in grayscale and glows jade at night. A scale figure at (−31, 38) stands in that sightline when figures are shown. |

## 2. New top 8 issues by guest impact

| # | Issue | Where / evidence | Fix owner |
|---|---|---|---|
| 1 | **The Art Room tour no longer shows the park.** See the list below this table. | `viewer.mjs` L60–129; shot 07 | tour seat, using §4 |
| 2 | **Old ceiling dressing fights the new heroes.** See the list below this table. | `fittings.mjs` (`details1`, sky hoops, L3 hoops and strips); shots 03, 06 | one fittings pass |
| 3 | **Clock Garden's doorway is blocked.** The `L3/E` run (x −31.25..−30.25, z 39.7..40.3, 1.8 m) and its clock-medallion pole stand dead centre in the open south frontage. From the doorway, a guest sees a box and a pole instead of chime → run → bowl. | L3, level 1; shot 05 | plan seat (move `L3/E` against the east wall, beside `L3/W`) or the clock seat (move the chime to the new centre) |
| 4 | **Lava edging at the PL-E lift landing (Attic).** See the list below this table. | Attic plaza, x 16..20.6, z 24.6..33; shot 04 | volcano seat |
| 5 | **Signs are buried, mirrored or placeholders.** See the list below this table. | A1 scent row and SE pocket; A4 trail wall; Midway; shot 08 | curio or jewelry, outdoor, midway |
| 6 | **Real-mark risk.** See the list below this table. | L2; Pantry Row bay; A3 | Steven (Q1–Q3), then the owning seats |
| 7 | **The Listening Room is drifting from the decision.** See the list below this table. | L2, x −19..−7, z 60..80, level 1; shot 10 | sound2, music2 or electro; Steven Q2 |
| 8 | **Smaller broken sightlines.** See the list below this table. | as listed | owners listed |

**1. The Art Room tour no longer shows the park.**

- None of the roughly ten new destinations has an `art*` view. That covers the Den, Skyway, Lagoon, Clock, Midway, the jewelry court, Ember Peak, the Lava Cube, Echo Pulse and Static Bloom. The Star Post view (`roomMarket`) is not in the tour either.
- `artAtelierPins` now frames the Tideform table and the ST-NE sign, because the Plume Shard and Calyx have moved.
- `artOrchardAtrium` shows a blank wall.
- `artSoundRoom` is shot through headphone-shell arches, with a blank lime panel in the foreground.
- `artOrchardTwinmoon` is hidden behind foreground planting.

Steven reviews the park through this button, so most new work is invisible to him.

**2. Old ceiling dressing fights the new heroes.**

- **Midway:** the overhead disc chain (`details1`, x 31.5..34.5, y 9.55..10.07) renders at cart eye as a jagged, overlapping multicolor mass. It looks like coplanar discs z-fighting, right over the MIDWAY header.
- **Skyway:** the 13 neon sky hoops and 3 orange rails tangle with the banked lap, so the track stops reading as the one hero line.
- **Clock Garden:** 9 orange hoops and 3 cyan strips cross the brass run.

The fix is to remove the Midway chain, or lift it above 10.5 m and stop the overlap. In Skyway, cut the hoops to 3–4 aligned on the lap as "gates" and drop the rails. In Clock Garden, remove the hoops.

**4. Lava edging at the PL-E lift landing (Attic).**

- The lava path's 1.95 m crust border, with 16–40 cm edging rocks and pale steam boulders, runs along x 16..18.9.
- That leaves about 1.7 m in front of the lift doors on the west face (x 20.6, z 24.6..31.4).
- The path then swings across the north end of the lift block (z 31.6..33).

This is the step-free arrival point on the Attic. Waiting guests and carts spill onto ankle-height rocks. The fix:

- Keep the glow inlay flush.
- Move every raised rock at least 2.5 m from the lift face.
- Keep a clear 2.4 × 7 m landing strip.

**5. Signs are buried, mirrored or placeholders.**

- **Scent row:** BOHEMIAN BLENDS sits behind the Velvet Chainsaw and Velvet Comet signs, even from its own tour view.
- **Velvet Comet:** the back face shows mirrored "Velvet" text from A1's main aisle, beside Static Bloom. This is the same failure as FUZZWICK in round 1.
- **Placeholder plates face guests:** "(new name)" on the Odd Orchid plinth (`art-curio.mjs` L430) and "HUM POT [PLACEHOLDER NAME]" in High Orchard.
- **Midway:** MIDWAY is lettered three times within 8 m (header, blade and backdrop).

**6. Real-mark risk.**

- **RIFT** is still lettered on the Echo Drums (Steven: "I'm not sure about the echo drums"; #397 asks for a rework).
- **RED MILL** shelf label in the Pantry bay. Bob's Red Mill is a real brand. Steven kept #91 "as is", so he needs to confirm.
- **"Fuzzy Theory"** name sign in the Den. Studio #81 and #147 (Fuzzy Theory) were trashed. #303 says "crop the creature", not keep the name.
- "Bad Apple" and "Bohemian Blends" from round 1 are still unchecked.

**7. The Listening Room is drifting from the decision.** The guide says "a small alien sound garden of a few original instruments". L2 now has:

- Echo Mix, the RIFT drums and the Effects Dial;
- Echo Pulse, Static Bloom earbuds and the GlowClip battery duo;
- Pixel Pod and Taffy Circuit;
- the Pulse Garden lamp and the listening shells.

That is nine stations or more, and a battery pack is not an instrument. In plan, the north half has become a product hall again. The S4 Figure Nook header's piano-keys icon also still carries the "records and keys" reading Steven rejected.

**8. Smaller broken sightlines.**

- **Skiff overlook:** the 3.3 m `screen` item at x 13.5, z 57..75 makes the "look down onto the skiff floor" moment impossible from any camera along it. Owner: plan (cut a 4 m low-parapet window at z 60..64).
- **Jewelry court:** hidden behind the blank back of the charm row from A1's main aisle. Owner: jewelry (face the row's east end or open it).
- **Pantry Row:** the SipZip tower blocks the east mouth. Owner: burger2 or products (slide it 1.5 m north onto the wall line).
- **Little Lagoon:** the scale figure at (−31, 38) stands in the Sluice-exit sightline. Owner: `fittings.mjs` (move it to (−33.8, 40.5)).
- **Pellune Den:** the back of `A3/I` reads as a dark slab from the east gaps. Owner: cloud (pale nest skin).

## 3. Top 4 next "cool stuff" opportunities (unbuilt, from the guide)

All four seats follow the same rules as round 1:

- **Branch and module:** branch from `origin/main` and own one new `docs/plans/park/spring-arcade/art-<seat>.mjs`. Append one import and one call to `boh.mjs`.
- **Groups:** name groups with the floor suffix (`…0`, `…1`, `…2`) and put night content in `night<level>`.
- **Files you must not touch:** `layout.json`, `plan.py`, `stock.json`, the schedules, other modules, and Steven's commentary.
- **Dress over existing faces from your own module:** when existing stock faces are in the way, dress in front of them, as the starpost seat did.
- **Checks:** run `node build.mjs` and `python3 verify.py` (61/61). Shoot before and after from the threshold at cart eye in color, grayscale and night.
- **Rules:** original alien designs only: no humans, no Earth animals, no real marks and no Esper Elfy logo. Aisles stay at least 1.2 m and cart turns at least 1.5 m. Nothing hangs lower than 2.4 m over a walk route.
- **Report:** `coordination/art-room/applied/<seat>.md`.

### A. Mendmoss Keystone Fort: Tumble Yard (seat `tumble`)

*Why:* Tumble Yard is the largest empty guest room on Station (224 m²). The guide asks for "early play and soft construction … a gentle floor with a sightline to the seats". `gallery.md` §S6 gives the scene: Mendmoss offers the striped keystone, the same stripe sits overhead in the arch, and the three lights at pickup show through the fort.

- **File:** `art-tumble.mjs`, groups `tumble0` and `night0`. Floor y 0.08.
- **Location:** S6, x 26..40, z 24..40, ceiling 5.2 m.
- **Keep these as they are:**
  - `S6/W` at x 39.05..39.65, z 25.5..38.5;
  - `S6/I` at x 32.55..33.45, z 30.74..37.74;
  - `S6/E` at x 32..34, z 24.7..25.3;
  - the `play` deck at x 31..35, z 26..29.5.
- **Build:**
  - **The fort:** a padded fort arch of soft voussoirs, about 3.4 m span and 2.7 m crown, west of `S6/I` (around x 28..31.5, z 31..34). A bigger striped keystone holds the crown.
  - **The floor:** a flush soft floor-puzzle deck in front of it, with lips of 2 cm or less, and an empty wedge-shaped recess between the guest's feet.
  - **Mendmoss:** a 1.3 m seated felt-and-resin mossy bulb creature (`casting/refs/mendmoss.jpg`) at the arch foot, holding out the matching wedge.
  - **Play kits:** a three-kit recessed run dressed on `S6/W`.
  - **Seating:** a caregiver bench row on the north wall with a clear view of the whole deck.
  - **Palette:** gentle sage, peach and cream, much lower in saturation than the Skyway next door.
  - **Night:** warm floor glow inside the arch.
- **Success criteria:**
  - From the S6 west threshold at cart eye, the arch and Mendmoss read as one silhouette in grayscale.
  - The keystone stripe repeats in the floor recess and the crown.
  - The arch opening frames the pickup direction (S1F Collect, x 3..7, z 0..7.9) or at least a long view out of the room.
  - Nothing hard-edged stands above 0.6 m on the deck.
  - A 1.5 m cart loop runs around the deck, and the bench sees every corner of it.

### B. Voltkin's Shadow Stage: Cast Parade (seat `parade`)

*Why:* Cast Parade is empty, and it sits on the Midway's through route to ST-NE, so every Midway guest walks past it. The guide says to "keep the horror family together" and give action figures distinct shelves. `gallery.md` §L5 gives the scene: turn Voltkin's crank, and Edgewright strikes a new pose on the sail while a red sash unrolls over the walkway.

- **File:** `art-parade.mjs`, groups `parade1` and `night1`. Floor y 6.08.
- **Location:** L5, x 26..35.5, z 35..52, ceiling 4.6 m.
- **Keep:**
  - `L5/W` at x 34.55..35.15, z 40.5..46.5;
  - `L5/I` at x 30.3..31.2, z 42.88..48.88;
  - `L5/E` at x 29.75..31.75, z 35.7..36.3;
  - the SHOW screen at z 34.9.
- **Build:**
  - **The sail:** a backlit translucent shadow sail on the west wall (x ≈ 26.2, z 40..47, h 0.6..3.6) showing Edgewright's blade silhouette frozen in pose 2 of 3.
  - **The stage drum:** at about (28.3, 41), with Voltkin (`casting/refs/voltkin.jpg`, kept non-insect) working a three-detent crank at 0.9 m.
  - **The sash:** a red sash ribbon that leaves the sail and unrolls overhead above the room's portal only, at 2.6 m or higher.
  - **The drawer:** a parts-drawer cabinet under the crank holding Edgewright's figure parts.
  - **Figure cartons:** Edgewright and Voltkin figure cartons dressed on `L5/W` (the kit at position 35 beside Voltkin at 36), in place of the "distant gems".
  - **Night:** the sail becomes the room's main light source.
- **Success criteria:**
  - From the Midway's north-east exit at about (37, 7.1, 34) at cart eye, the lit sail and the red sash read.
  - In grayscale the silhouette is the darkest shape on the lightest field.
  - The crank can be reached from a seated position.
  - The sash never drops below 2.4 m over a route.
  - The `L5/I` aisle stays at least 1.2 m.

### C. The Split Geode: Crystal Choir (seat `geode`)

*Why:* A2 is nearly empty, with a pennant garland and two runs. Its own view promises that "the ceiling is the inside of a geode". The guide says "Split a geode to enter the puzzle room", and `gallery.md` §A2 gives Vessa Quell's prism puzzle. Products #322 Riftwick ("develop the toy for the rocks, crystals and minerals area"), plus Amber Forge and Bench (#337, #339), has no home yet. This seat also fixes the `roomCrystal` framing.

- **File:** `art-geode.mjs`, groups `geode2` and `night2`. Floor y 12.08.
- **Location:** A2, x −35.5..−26, z 36..52, ceiling 6 m. ST-NW is on the west, Reed Baths on the east, and the entry is from the south (z 36).
- **Build:**
  - **The entrance:** two cracked half-shell walls form the south entrance, 3.4 m tall with an opening of 2.0 m or more. They have a rough grey-brown rind and a faceted amethyst-and-ice lining.
  - **The ceiling:** stepped faceted crystal panels line the ceiling inside, down to 3.8 m, as the room's ceiling change (§ "change the ceiling at each threshold").
  - **The puzzle table:** at about (−30.5, 44), in two heights (0.6 m and 0.85 m). Three prisms aim at a toy shutter, a two-wheel "dial 13" lock and a small circular portal (no green portal effect). Above it, a glass comb has one lit tooth per solved step.
  - **Riftwick:** an original rock character with no key, on a mineral plinth facing the door, with Amber Forge and the Bench beside it.
  - **Mineral tray:** a minerals sorting tray dressed on the island run.
  - **Rock language:** keep it distinct from Ember Peak (black and ember) and the planned Understone tunnel (sandstone).
  - **Night:** the crystals glow from inside.
- **Success criteria:**
  - From (−32, 13.1, 34.5) at cart eye, the split geode reads as a doorway in grayscale and frames the puzzle table.
  - `roomCrystal` then frames the geode, not the stair.
  - The room reads cooler and more crystalline than the Den next door.
  - Aisles stay at least 1.2 m.

### D. The Twin-Edition Ring: Figure Vault (seat `vault`)

*Why:* Round 1 found the Vault reads as a stockroom, with one long case of identical red and white boxes. It is still that way (`x05_vault`). The guide asks for "action figures, collector editions and original soft vinyl distinct shelves". `gallery.md` §L6 gives the ring that turns a painted Zippermaw and its clear amber twin together.

- **File:** `art-vault.mjs`, groups `vault1` and `night1`. Floor y 6.08.
- **Location:** L6, x 5..16, z 48..56, ceiling 4.8 m.
- **Keep:**
  - `L6/W` at x 6.3..14.7, z 55.05..55.65;
  - `L6/I` at x 7.5..13.5, z 51.55..52.45;
  - `L6/E` at x 14.8..15.4, z 48.5..51.5;
  - the seven lunettes.
- **Build:**
  - **The ring:** a brass ring turntable on a plinth at the `L6/I` west end, at about (6.6, 50.2), with a 0.9 m ring. The painted Zippermaw and the clear amber twin stand back to back under a perforated green openwork canopy inspired by Spiral Reef. The little zip on the clear casting catches a spot light.
  - **The case:** dress the `L6/I` case in front of the old faces at three heights, each window a different pack silhouette (window box, header card, tin, capsule, open tray). Chalkfiend and Zippermaw go at position 38 and Thumbsquish near 39.
  - **Naming:** call it "Figure Vault" or "soft-figure" everywhere. Never say "vinyl" (Steven: no vinyl records).
- **Success criteria:**
  - From the `roomVault` camera at cart eye, the ring and its twins are the focal point in grayscale.
  - No two adjacent windows share a pack silhouette.
  - The lunettes stay clear.
  - The ring can be reached seated.

*Runner-up:* the **Ink Arcade paper ribbon** in S2 (x −14..−7, z 52..56): an overhead curling ribbon of printed paper that climbs rollers into a paper mountain range. It is ceiling layer only, so it would not collide with the queued art3 seat on the shelves.

## 4. Tour views to re-aim or add (`viewer.mjs`)

Format: `[level, camera, target, fov]`. "Tested" means I shot it at cart and standing eye.

**Re-aim:**

| id | Now | Suggested | Note |
|---|---|---|---|
| `artAtelierPins` | Frames the Tideform table | `['2',[38.3,13.7,27.0],[36.2,13.6,31.6],70]` | Tested. Rename to "Opal Atelier · jewelry court" and describe Calyx dais, Core Pulse, Aster and Plume Shard. |
| `artOrchardAtrium` | Blank wall | `['2',[30.5,13.7,50.8],[31,14,40],66]` | Tested. |
| `artSoundRoom` | Through shell arches, blank panel in front | `['1',[-13.5,7.65,63.5],[-11.5,7.3,72],66]` | Tested. Retitle to "Listening Room · Pulse Garden and Echo stations". |
| `artOrchardTwinmoon` | Planting in front | Try `['2',[30.2,13.7,44.0],[27.6,13.5,37.4],56]` | Untested. (29.3, 41.8) was still cluttered. |
| `Canyon` | Into the 3.3 m screen | `['1',[13.2,7.65,77.2],[28,1.5,64],66]` | Tested. Clears the screen's north end. A real overlook needs the window cut (issue 8). |
| `roomCrystal` | ST-NW stair | Interim `['2',[-30.5,13.7,37.2],[-30.2,15.5,46],70]` | Tested. Re-shoot after seat C. |
| `artAtelierScent` | BOHEMIAN BLENDS buried | Keep the camera | Fix the sign (issue 5). |

**Add (all tested):**

| New id | View |
|---|---|
| `artCloudDen` | `['2',[-31.5,13.65,17.6],[-30.9,13.6,23.95],70]` |
| `artSkyway` | `['0',[33,1.65,55],[29,2,46],70]` (from the corridor) |
| `artSkywayTable` | `['0',[29,1.65,41],[28,1.6,46],70]` |
| `artLagoon` | `['0',[-30.5,1.65,40],[-30.3,0.7,45],70]` |
| `artClock` | `['1',[-27.4,7.65,44],[-33,8.4,45],78]` (from inside, until `L3/E` moves; then use `[-31,7.65,38.5]→[-31,8.6,46]`) |
| `artMidway` | `['1',[37,7.65,25.5],[31,7.5,32],72]` |
| `artEmberPeak` | `['2',[21.5,13.7,19.5],[17.2,14,22],72]` |
| `artLavaCube` | `['2',[23,13.7,35],[18.6,13.4,34.2],66]` |
| `artEchoPulse` | `['1',[-12,7.65,66],[-11,7.3,76],72]` |
| Star Post | Add `roomMarket` to `artTour` |

## 5. Questions only Steven can answer

1. **Red Mill:** "Red Mill" is close to a real food brand (Bob's Red Mill). Keep the #91 tin name "as is", or rename?
2. **Echo Drums and the Listening Room:** may a seat drop the RIFT wordmark now and keep "Echo Drums" until the #397 rework? And should the GlowClip battery duo leave the sound garden for an electronics or charging spot, so L2 stays "a few original instruments"?
3. **Fuzzy Theory:** the #303 creature is in the Den with a "Fuzzy Theory" name sign, but Studio #81 and #147 (Fuzzy Theory) were trashed. Keep the name, or give the plush a new one?
4. **Placeholder names:** Odd Orchid shows "(new name)" and Hum Pot shows "[placeholder name]" to guests. Do you want to name them now, or should seats hide the plates until you do?
5. **Heroes for the next rooms:**
   - Tumble Yard: is Mendmoss right?
   - Cast Parade: are Edgewright and Voltkin right?
   - Crystal Choir: is it the "rocks, crystals and minerals area" for Riftwick, Amber Forge and the Bench?
6. **Lava path:** may the volcano seat make the path flush (no raised rock edging) where it passes the lifts, or would you rather the path move away from the lift landing?
7. **Still open from round 1:**
   - the Split Grins logo over the GRIN THEATRE sign (Q7);
   - clearance for "Bad Apple" and "Bohemian Blends" (Q6);
   - whether the Midway's original costumed host, Jinglebop, is the performer you want (Q5).
