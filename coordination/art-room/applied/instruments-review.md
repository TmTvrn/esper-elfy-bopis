# Instruments and the Listening Room: Opus design review

Read-only review of `origin/claude/artroom` at f2e5b920 (20 Dec 2026). No scene files were edited. Sources: the visual design guide (highest authority), Steven's Art Room commentary (read-only), `applied/sound.md`, `art-sound.mjs`, `placement-schedule.tsv`, `layout.json`, `zones.tsv`, `gallery.md`, `merchandise.md` and the referenced images and prompt files.

## Bottom line

Keep instruments, but make far fewer of them and give them one look. Rebuild the line as a small **alien sound garden** of four products in a warm, lit Listening Room. Lead with Taffy Circuit. Keep RIFT and Echo Mix by name, but change how they look. Use Pulse Garden as the room's landmark. Put the three passed, rejected or unreviewed products into reserve, move Calyx to jewelry, and treat Vinyl Keys as a separate naming fix that has nothing to do with music.

The main problem is not that the Echo Drums are "tentative". **Three of the music products were generated from what appear to be logos of local service businesses**, and they still look like them:

| Product | Reference it was generated from | What carried over |
|---|---|---|
| RIFT Echo Drums (#67) | `packaging/references/jireh/jireh-logo.png`: "JIREH Junk Removal" | Nicked silver chamfered capitals with pinheads, black rail, lime brush-script second line, lime swoosh. The two lockups are structurally the same. |
| Echo Mix (#65) | `packaging/references/fix-flow/fix-flow-logo.png`: "Fix&Flow Appliance Repair" | The whole dial badge (three cyan bars, knurled dial, two-colour meter, power button, blue-to-orange light pipe) and the "Fix&Flow" wordmark on the card. The lead looks like a hose fitting. |
| Patchbay (#111, #112) | `packaging/references/patchbay/patchbay-logo.png`: "PATCHBAY Computer Repair" | The 4×4 socket board, the green cable and the wordmark. |

These may be real businesses, so the "no real marks" rule applies. That also explains why the line feels wrong. These objects are appliance badges and monster-truck chrome, not alien toys. Taffy Circuit (an original candy logo) and Pulse Garden (an original organic form) are the two music designs that already work, and Steven responded well to both.

## 1. Inventory

### Products with stock or a built demo (10)

| # | Product (stock key) | Where now | Source image | Steven's verdict | Current state |
|---|---|---|---|---|---|
| 1 | **Taffy Circuit Pixel Pod** (`taffy-pod`) | L2/W (moved from G1 pocket wall) | Studio #66 `sound-garden/04-pixel-pod.png`; Products #77 `retail/taffy-circuit-pixel-pod.png`, #78 logo, #79 scene | Liked the product and logo. Tentatively favours #77. Name unconfirmed. #78: no clear direction. #79: keep the "Fun and Play" background and the charging disc as references | Built as a 2.2× hero in the #77 look and labelled a comparison candidate. Flat sign, not the plump lettering |
| 2 | **RIFT Echo Drums** (`rift-drums`) | L2/E | Studio #67 `sound-garden/05-echo-drums.png` (a box-front lockup, not a product photo) | Tentative candidate for development. RIFT stays (latest) | Built as a 1.6× hero: black plinth, black board, flat "Rift" and "Echo Drums" signs |
| 3 | **Echo Mix** (`fix-flow`) | L2/I | Studio #65 `sound-garden/03-echo-mix.png` | Keep the packaging. There is no second image (latest) | Built as a 3× hero deck with a card. The "Fix & Flow" wordmark was already left out |
| 4 | Patchbay (`patchbay`) | L2/E | Studio #111 Patchbay Synth, #112 Bend the Beat | **Pass** on both | Still stocked. Two sets still carry its name |
| 5 | Crown Chimes (`crown-chimes`) | L2/W, also the face that replaces Simon (R01-01) | Studio #118 `moon-garden/12-crown-chimes.jpg`, from the "Lord of the Dings" badge | No clear verdict | Stocked, not built |
| 6 | Wildflower Frequency (`ribbon-vase`) | L2/I | Studio #116 | **Reject** | Still stocked |
| 7 | Echo Pulse (`echo-pulse`) | L2/W | `references/echo-pulse/echo-pulse-drum.png`: a rawhide-look frame drum on grass beside a painted van | Never reviewed | Stocked, not built |
| 8 | **Pulse Garden** rhythm lamp (`prana-pulse-grove`) | A4/I, High Orchard lamp studio | Studio #117 | Keep as an alien display that looks straightforward to build | Stocked in the garden, with no music link |
| 9 | Clink Club chime bracelet | A1 charm bar | Studio #125 | Reject | Stocked as jewelry |
| 10 | Calyx Orbit | Demo in Understone S5. No stock row | Studio #107 (a musical memory flower; its later prompt calls Calyx "fine jewelry") | Keep with the Calyx wands. **It is jewelry and moves to the jewelry section** (latest) | Built in S5 by the sound seat. Plume Shard pins sit in the Vault waiting for it |

### Design-only music masters (8, plus 6 Core Pulse briefs)

Aster Ribbon Baton #63 and Timekeeper #64 (disliked), Aster Duet #108 (trash), Aster Ensemble #124 (reject), Aster Color Finder #122 and Loop Shuttle #123 (open), Bend the Beat #112 (pass) and The Listening Room #115 (no verdict). The six Core Pulse vendor briefs (baton, duet, lens, spindle, tempo, trio) are the same Aster wand system. **With Calyx Orbit moving to jewelry, the Aster conductor wands have no instrument left to play.** Most of them are rejected anyway.

Related keep: **Glowcurl #113**, "keep as an oversized wall ornament", comes from the same moon-garden set and appears on the wall in the #115 Listening Room image.

### Sets in L2 (8)

Noise Parade band, Noise Parade keys (both "old shell becomes silent spring relief"), Noise Parade • Wave studio, Noise Parade • Patchbay Loop, Noise Parade • Pocket ensemble, Patchbay • Bend the beat, **Aster Duet** • Listening table (named after a trashed design), and Bit Parade wall (listening niches).

### Background, not stock

- 23 shelf-atlas sightings, all marked "reference" and mostly off the floor. They include Noise Parade Mini Synth, Animal Beats, Pocket Sampler, Build-A-Band, Rhythm Pets, Marble Music, Mechanical Orchestra, Microphone set and Tower instrument, plus Earth instruments: tambourines, guitars, a giant keyboard, a full drum kit, an accordion orchestra, a music box and Rattlestave. "Animal Beats" and "Rhythm Pets" suggest Earth animals.
- Cast in L2: Maestra Crescendo, Stave Rumble and Scoreblaze.
- Critter concepts: Daisy Step (dancers), Moonbound and Moonhoop (music boxes). Also `chime.jpg` and the Moon Court panorama (musicians).
- **What the guide asks for.** Listening Room: "Give instruments a listening booth." Clock Garden: "Let one note set off a marble run through the wind-up toys." Midway: "A mechanical band." `zones.tsv` L2: "Start at a quiet listening shell near the front glass. Follow the keys… Keep all speakers local." Grin Theatre is directly west of L2.

### Rooms

- **L2 Listening Room:** level 1, 12 × 20 m, 3.2 m ceiling, 240 m². It has 10 run metres at 4.2 per 100 m², among the sparsest rooms, with 7 IDs and 24 units. Before the sound seat's work it was a dark purple box with one table and a wall run. Now it holds three black plinths with sign boards.
- **S4 Vinyl Keys:** level 0, 7 × 4 m. Its only stock is one stencil pack, the "takeaway at the S4 preview". `gallery.md` calls it "Vinyl Arches", the soft-vinyl teaser by Goo Falls, after all vinyl sales moved to L6. The selling review rates it W on every count. **It has nothing to do with music or records.** "Vinyl" in this plan means soft-vinyl figures (sofubi), and "Keys" seems to be a leftover. The name makes people expect records and keyboards, which BOPIS does not sell.

## 2. What is weak

### Echo Drums

1. **Lifted lettering.** See the table above. Steven confirmed the name RIFT. The lettering style is a separate thing and should be replaced.
2. **There is no product.** #67 is a logo lockup with a generic three-pad e-drum, the kind any real electronic drum pad already has. It shows no alien anatomy and no play pattern beyond "hit pads".
3. **Wrong tone.** Black void, scratched chrome and extreme-sports script belong to a junk-removal truck. The rest of the music art Steven responded to (Taffy candy, Pulse Garden glow, Calyx petals) is soft, glowing and organic. The guide asks for wonder and SipZip-like strangeness.
4. **It reads poorly at cart height.** The build is a black plinth plus a black board, so in grayscale it is one dark slab against a dark floor. The pads lie about 57° back, so you see them from above, not from a cart. The flat RIFT sign carries the whole station. The seat's shots were taken at standing height. The cart eye (1.03 m) and grayscale checks the guide asks for have not been run.
5. **Too many drums.** RIFT Echo Drums, Echo Pulse (wave drum), Pulse Garden (drum-pad lamp) and Taffy Circuit (beat pad and loop recorder) are four rhythm toys. The names also crowd together: Echo Mix, Echo Drums, Echo Pulse, Core Pulse, Pulse Garden and the old Pulse Arcade.

### The other instruments

- **Echo Mix** has the same badge problem. It is also an orphan: it was designed as the effects add-on for Patchbay, which Steven passed. What Steven kept is the packaging format (hanging card, clear blister, die-cut sound-wave shoulder). That can survive with a new face.
- **Patchbay** was passed twice and comes from the computer-repair badge, yet it still holds a stock face and names two sets.
- **Wildflower Frequency** was rejected but is still on L2/I.
- **Echo Pulse** was never reviewed. It looks Earth-made (rawhide-look skin, a surf wave, a painted-van backdrop). A hide-look skin also sits badly with a park whose food rule is that no animal is harmed. Its name collides with Echo Mix and Echo Drums.
- **Crown Chimes** has a strong silhouette, but the crown is an Earth royal motif taken from a parody badge of a real franchise. Its job is also a Simon-style memory game, which belongs equally well in Game Night.
- **The Aster wands and Calyx Orbit** were the most original musical idea (petal keys, conductor wands). Steven has now split them: Calyx goes to jewelry, and most of the wands are rejected. The "sound garden" folder name survives, but its organic idea has left the line.

### The room as a park moment

- **No booth and no shells.** Three plinths in an empty 240 m² box are a showroom. They are not the "listening booth" or the "quiet listening shell near the front glass" that the guide and the zone note ask for.
- **No change at the threshold.** The low 3.2 m purple ceiling with lime light slots looks like the corridors.
- **Missing links.** The note-to-marble-run idea (Clock Garden) and the mechanical band (midway) are not connected to anything.
- **Sound control is unsolved.** Grin Theatre is the western neighbour. The demos need headphones or close-range speakers, and the room plan should show that.

### Does a toy store need instruments?

Yes, but only a few. Music toys are a normal toy-store department, and the guide names instruments, a listening booth and a mechanical band. Four strong objects and one memorable room do more than eight products of mixed origin.

## 3. Directions

### (a) Trim to one hero line: the pocket band

- **Stays:** Taffy Circuit Pixel Pod (hero), RIFT Echo Drums and Echo Mix, sold as one connectable "pocket band". Echo Mix plugs into both.
- **Goes to reserve faces** (IDs kept, art "replacement pending"): Patchbay, Wildflower Frequency, Echo Pulse. Crown Chimes moves to Game Night as the Simon replacement.
- **Reworked:** RIFT and Echo Mix get new lettering and device faces to clear the real-mark problem. The silhouettes stay close to the current build.
- **Listening Room:** three demo booths with headphones along the front glass. The rest of the room stays as it is.
- **Vinyl Keys:** renamed and decoupled from music (see 4).
- **Cost and risk:** the cheapest option, but the line still reads as consumer electronics and the room is still not a park moment.

### (b) Alien sound garden (recommended)

- **Stays (four products):** Taffy Circuit Pixel Pod (#77) as the kids' hero. RIFT Echo Drums, with the name kept and a new body. Echo Mix, with the card kept, a new face and a role as the shared echo add-on. Pulse Garden as a demo landmark, with stock still in High Orchard as a cross-sell.
- **Goes to reserve faces:** Patchbay, Wildflower Frequency and Echo Pulse. Rename the "Aster Duet • Listening table" set to "Listening table". The Aster wand masters are retired as music.
- **Reworked:**
  - **RIFT** becomes three domed drums grown on one root or stone yoke, as if split from a geode ("rift" = the crack). Skins are translucent leaf membranes, not hide. Keep the lime ripples and the amethyst centre. The RIFT wordmark is carved into the split stone with lime light in the crack. No chrome, pinheads or brush-script rail. This ties to the mountain and rock language and to Riftwick in Understone.
  - **Echo Mix** keeps the charcoal hanging card, blister and wave shoulder. The device becomes a palm-sized spiral shell with one dial that snaps onto RIFT and the Pixel Pod.
  - **Crown Chimes,** if kept, becomes five hanging chime pods on a curved stalk instead of a crown.
- **Listening Room:** a warm listening grove that follows the #115 image's mood (wood, rug, soft cocoon seating):
  - three cocoon listening shells at the front glass with headphones;
  - Pulse Garden enlarged as the central glowing landmark;
  - the kept Glowcurl wheel as the wall ornament;
  - the Noise Parade keys reworked into a floor path of bloom pads that lead in ("follow the keys"), not a piano.
  - Optionally, one pad sends a marble or light pulse up a visible tube as the guide's note-to-marble-run seed.
  - Change the ceiling, floor and light at the door.
- **Vinyl Keys:** renamed and decoupled (see 4).
- **Cost and risk:** moderate blockout work, using rough volumes only. It fits the guide, the brand rules and the products Steven liked.

### (c) Cut instruments and repurpose the Listening Room

- **Stays, but moves:** the Taffy Circuit pod goes back to Relay Works or Game Night (it came from the G1 pocket wall). Crown Chimes goes to Game Night as the Simon replacement. Pulse Garden stays in the garden.
- **Goes:** RIFT, Echo Mix, Patchbay, Echo Pulse and Wildflower Frequency go to reserve. Their IDs are re-homed so the 204-ID count holds.
- **Listening Room:** becomes a quiet co-op or reading den. This duplicates the Cloud Room and the Game Night tables.
- **Cost and risk:** this contradicts the guide ("give instruments a listening booth"). It needs Steven to override the guide and to reverse his decision to keep RIFT. Not recommended.

## 4. Recommendation: direction (b), a small sound garden

Four products and one room moment. Lead with Taffy Circuit because it is the most original, toy-like and readable design Steven has, and he already likes it. Keep RIFT and Echo Mix as names and formats Steven approved, but redraw both so nothing of the junk-removal and appliance-repair logos remains. Make Echo Mix the add-on that ties the line together. Use the approved Pulse Garden as the room's landmark so the room reads as alien and organic from the doorway. Put everything Steven passed, rejected or never saw into reserve faces with their IDs kept. Calyx Orbit, its wands and Plume Shard go to jewelry. Vinyl Keys is a naming problem, not a music room. Rename it and let the Print Shop next door absorb its stencils.

### Next steps for a Sonnet blockout seat

Scope: `art-sound.mjs` only, plus the shot and report files in `applied/sound/`. Schedule edits and the Calyx move belong to the director and to the jewelry seat. Rough flat-colour volumes only, with aisles of at least 1.25 m.

**Now (no answer from Steven needed)**

1. Retake every L2 shot at cart eye (1.03 m) and in grayscale as well as colour. Record what reads.
2. Raise the value of the RIFT and Echo Mix plinths and boards (mid-grey stone or wood, not black) so each station separates from the floor in grayscale.
3. Retilt the RIFT pads to about 30° back so the membranes face a cart at 1.03 m.
4. **Calyx move.** The jewelry seat rebuilds the Calyx Orbit demo in the jewelry section beside the Plume Shard spinner. Then delete the S5 Calyx block from `art-sound.mjs` in the same change.
5. **Data changes for the director.** Set `art_status` to "replacement pending" on Patchbay, Wildflower Frequency and Echo Pulse. Rename the set "Aster Duet • Listening table" to "Listening table".

**After Steven picks (b)**

6. **RIFT rebuild.** Three domed drums of stepped heights (centre about 0.55 m across at 1.6×) rising from one split-stone or root yoke. Translucent leaf skins with lime ripple rings and the amethyst centre rim. The RIFT wordmark is cut into the stone face with a lime emissive crack. Remove the chrome sign, rail and swoosh.
7. **Echo Mix rework.** Keep the card, blister, wave shoulder and "ECHO MIX". Replace the deck with a palm-sized spiral shell and one dial. Show its snap socket matching a socket on RIFT and on the Pixel Pod.
8. **Taffy Circuit polish.** Build the plump extruded tube wordmark. Add the #79 charging disc as a floor or plinth detail. Add true-size units on L2/W. Keep the #77 look.
9. **Room shell.**
   - Three cocoon listening shells along the front glass, about 1.6 m wide and 2.2 m high, open to the aisle, with headphone hooks. One shell per hero.
   - Pulse Garden at about 4× (about 2 m tall) as the central landmark under the 3.2 m ceiling.
   - The Glowcurl wheel on the long wall.
   - A warm wood floor and rug zone, so the floor and ceiling change at the threshold.
   - No speaker faces the Grin wall.
10. **Keys path.** Rework the Noise Parade keys set into 7 flush bloom pads (about 0.6 m) leading from the entrance to the shells. Leave the band set as the scheduled "silent spring relief".
11. Re-shoot the room view, each station at cart eye and grayscale, and the before-and-after pairs. Add a flags section to `applied/sound.md`.

## Questions for Steven

1. **Direction:** go with the sound garden (b), the trimmed pocket band (a), or cut instruments (c)?
2. **Taffy Circuit:** confirm #77 as the hero and the name "Taffy Circuit Pixel Pod"?
3. **RIFT and Echo Mix:** their lettering and dial badge came from junk-removal and appliance-repair logos. OK to keep the RIFT name and the Echo Mix card but redraw both, with RIFT as split-stone drums?
4. **Crown Chimes and Echo Pulse:** rework them into the garden, move Crown Chimes to Game Night, or drop them?
5. **Vinyl Keys:** it is a soft-vinyl figure teaser, not records or keyboards. OK to rename it and fold its stencil pack into the Print Shop next door?
