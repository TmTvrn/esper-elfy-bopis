# Selling floor · Claude blockout refinement

Seat: selling (Astra priority 3). Base: `astra/park-spring-arcade` at `8ad5c9f0`. Scope: `fittings.mjs` only. `merch.py`, `stock.json` and `placement-schedule.tsv` were regenerated and come out byte-identical, so the ledger is unchanged.

**Ledger unchanged.** The 3,629 records, 204 stock IDs, 690 units, 75 runs and 1,177 face blocks are all intact. The `Stock manifest mismatch` guard still passes. `verify.py` and `envelope.py` give the same results as at `8ad5c9f0`: 35,872 disjoint pairs, 54 of 54 rooms, and DIN 0.24/1.45/1.97 and 0.6/1.45/1.25. All new geometry stays inside each run's existing footprint, so cart turns and clearances have not moved.

## What was wrong

All 25 departments used one fixture: a black-backed gondola with bay uprights, seven horizontal rails and a text strip naming the fixture kind ("TRICK-TABLE", "SEED-TABLE", "KIT-WALL"). A "table" was a 1.6 m gondola, and a "peg" wall had decks. Empty growth space showed as a black void. This is exactly the §17 mistake: neighbouring areas differ in props but share the same ground. It also breaks §9, which asks each land to repeat its shape in its signs. See [before, all walls](before-all-walls.jpg) against [after, all walls](after-all-walls.jpg) and [after, all islands](after-all-islands.jpg).

## What changed (fittings.mjs)

1. **Native marks replace every text header (§9 "match lettering to place", "theme the boring things").** Each of the 25 departments has an original flat glyph on a silhouette plate. The plate shape follows the department's shape language: round, square or pointed. Examples: a five-point star (Star Post), a gear (Relay Works), a die (Game Night), tooth rows (Grin), a lunette arch (Vinyl Vault), an opal (Opal Atelier), a gabled house (Paper Houses) and a cloud (Cloud Room). There is one plate per run, two-sided on islands and endcaps, sized 0.6–0.9 m on walls and 0.5 m elsewhere. They use no text, brands or research art. The glyphs are made from disc, box, cone and oval primitives in each department's own palette (ink plate, accent keyline). The 75 canvas text meshes are gone.
2. **Ten fixture families, chosen from the run's `kind`.** Every family keeps the existing face positions:
   - **glass:** base cabinet, brass frame, pale glass decks, lit canopy, dark back. Stepped risers at L5, and lunette heads over each 1.2 m window at L6 and L1.
   - **peg/hooks:** pegboard with a dot grid. Stock hangs from hooks, with no decks.
   - **cubby:** a soft-tinted grid of square nooks (S6, A3).
   - **ledge:** strata back bands with stone shelf ends and a rock crown (S3, SD, S7).
   - **cold:** chiller doors on a lit interior (Star Post).
   - **rail:** brass garment bars. At Opal, the wall gets mirror panels and the wardrobe island gets side cheeks, crown medallions and a mirrored back.
   - **table/tray/bench/platform/cradle:** legs, a display top at the main row, a nesting shelf below and risers for the upper rows, with no back panel. Trays get a lip, benches a lamp arm and tool rail, platforms bolsters, and the skiff cradle has arms.
   - **bin/vat:** an open tub to the lowest row with a heaped fill.
   - **tower/stand:** a spine, cheeks and a finial in the department's shape.
   - **kiosk:** a lit demo screen.
   - **Walls** get a crown in the department's shape (arches, steps or points), and Paper Houses gets a street of gables.
3. **Packaging variety at hand distance** (the brief's "blister cards, sleeves, cartons, capsules, tins"). Faces 35 mm deep or less render as flat cards with a hang tab. In cold, flask, scent, vat and pod kinds, narrow packs render as tins. Packs smaller than 12 cm render as capsules. Everything else stays a carton.
4. **Trial reserves read as reserves.** The 100 brief faces (G1/W 30 mecha, A1/W 30 feminine, L5/I 10 and L6/I 30 collector) are now blank ivory cartons with a dashed accent keyline. A lit accent rail runs under each reserved row, and a green sprout token marks where it starts. It is the same token in all four places, so "new lines grow here" reads the same everywhere.
5. **Growth bays read as deliberate.** Wall bays with no stock get a tinted panel and a faint plate silhouette instead of a black void ([GX before](before-GX-W-room.jpg), [after](after-GX-W-room.jpg)).
6. **Mecha at G1.** Two original fin-crested walker samples stand on the kit wall, display only and inside the footprint. They pair with the gear mark and the 30 mecha trial blanks ([before](before-G1-W-hand.jpg), [after](after-G1-W-hand.jpg), [room](after-G1-overview.jpg)).

## §18 scorecard (after; P pass, W weak, F fail)

Columns: Thumb = recognizable from a thumbnail · Gray = distinct in grayscale · Range = interest at long, medium and close range · Next = clear where to go next · Story = nothing contradicting the story · Shelter = a sheltered spot with a view. Range is scored at room distance (6 m, standing) / hand distance (1.25 m, cart eye 1.03 m).

| Dept | Fixture read | Thumb | Gray | Range room/hand | Next | Story | Shelter |
|---|---|---|---|---|---|---|---|
| S1 Star Post | chiller + maker table | P | P | P/P | P | P | W |
| S2 Print Shop | pegboard, ink tray | W | W | W/P | P | P | F |
| S3 Goo Sluice | rock ledge, slime vat | P | P | P/P | P | P | W |
| S4 Vinyl Keys | blister peg, kiosk | W | W | W/W | W | P | F |
| S5 Understone | tool peg, repair bench | W | W | W/P | P | P | W |
| SD Fossil Dig | strata ledge, dig tray | P | W | P/P | P | P | W |
| S6 Tumble Yard | soft cubby wall | P | P | P/P | P | P | P |
| S7 Agate Lagoon | tide ledge, hull tray | P | W | P/P | P | P | W |
| S8 Skyway | racer peg, track table | W | W | P/P | P | P | F |
| G1 Relay Works | kit wall + mecha, builder bench | P | P | P/P | P | P | W |
| GX Game Night | game wall (3 faces), box table | W | W | W/W | P | P | P |
| R1 Cycles | wheel hooks, fitting bench | W | W | W/W | P | P | W |
| R2 Crawler Canyon | haul wall (4 faces) | W | W | W/F | P | P | W |
| R3 Skiff Works | shell peg, cradle | W | W | W/W | P | P | W |
| L1 Grin Theatre | gallery glass, lunettes | P | P | P/P | P | P | P |
| L2 Listening Room | spectrum peg | F | W | F/W | W | P | W |
| L3 Clock Garden | gear wall, orbit table | W | W | P/P | P | P | W |
| L4 Sky Canteen | menu wall, service table | W | W | W/W | P | P | P |
| L5 Cast Parade | stepped glass, pose tower | P | P | P/P | P | P | W |
| L6 Vinyl Vault | lunette glass, edition glass | P | P | P/P | P | P | W |
| A1 Opal Atelier | fashion rail, wardrobe | P | W | P/P | P | P | W |
| A2 Crystal Choir | puzzle wall, trick table | W | W | P/P | P | P | W |
| A3 Cloud Room | moon cubby, fort platform | P | W | P/P | P | P | P |
| A3S Paper Houses | gabled townhouse wall | P | W | P/W | P | P | W |
| A4 High Orchard | trail pegboard, seed table | W | W | P/P | P | P | W |

Before this pass, every row was F for Thumb and W for Range at room distance, because all fixtures looked the same. Next and Shelter belong mostly to flow and architecture. They are scored here only as a guest would read them at the shelf.

## Objections, with evidence

1. **Fixed: one fixture everywhere.** Compare [before-all-walls](before-all-walls.jpg) with [after-all-walls](after-all-walls.jpg).
2. **Fixed: collector rooms did not read as collector rooms.** [L6 before](before-L6-overview.jpg) / [after](after-L6-overview.jpg), and [L6 night before](before-L6-overview-night.jpg) / [after](after-L6-overview-night.jpg). The brass frames, lit canopy and blank edition reserve now separate the Vault from Cast Parade ([L5 before](before-L5-I-hand.jpg) / [after](after-L5-I-hand.jpg)) and from Grin's gallery ([before](before-L1-W-hand.jpg) / [after](after-L1-W-hand.jpg)).
3. **Fixed: the Opal wardrobe read as a gondola, and its back was blank.** [A1 before](before-A1-overview.jpg) / [after](after-A1-overview.jpg), and grayscale [before](before-A1-overview-gray.jpg) / [after](after-A1-overview-gray.jpg).
4. **Fixed: soft and builder rooms looked like the same shelf.** [S6 before](before-S6-W-hand.jpg) / [after](after-S6-W-hand.jpg), [A3S before](before-A3S-W-hand.jpg) / [after](after-A3S-W-hand.jpg), and [Star Post chiller before](before-S1-W-hand.jpg) / [after](after-S1-W-hand.jpg).
5. **Open, reverse direction: island backs.** Seen from the G1 kit wall, the builder bench shows an empty back, because each run still has one pick side ([after-G1-I-reverse](after-G1-I-reverse.jpg)). The same applies to every island looked at from its wall. A later pass should either give islands a second pick face, which needs merch.py faces and a ledger review, or turn them so the pick side faces the main approach. That second option is a plan.py change for flow.
6. **Open: sparse walls.** GX/W (8 m, 3 faces), R2/W (6 m, 4 faces), A3S/W (14 m, 17 faces) and S6/W (13 m, 28 faces) are still mostly growth space. The growth panels make this read as deliberate. It is still not a full shelf. This is a stock question, not a geometry one.
7. **Open: marks are small at 15 m and more.** They read well at room distance and in grayscale ([G1 room](after-G1-overview.jpg), [A1 grey](after-A1-overview-gray.jpg)), but they are not district landmarks. The room fascia signs, owned by ops-light and architecture, still carry the long range.

## Density and cart turns

From layout.json and stock.json, I recomputed the same 261.9 m of run in 2,795.5 m² of selling floor, excluding Star Post, the canteen, Grin, the sluice and the three test courses. That gives **9.37 m per 100 m², 17.65 m short of 10**. Run footprints are unchanged, so cart turns are untouched. The lowest rooms are L2 4.2, L3 5.7, A2 6.6 and SD 6.6. To close the gap without crossing aisles, **flow** could make these wall-hugging extensions in plan.py, each keeping the existing 1.8 m turn circles:
- L2/W from 5 to 11 m along z 79.05 (+6);
- SD/W from 6 to 10.5 m, x −16.5 to −6, clear of the side stair at x −20 to −17 (+4.5);
- A2/W from 5 to 8 m along x −26.95 (+3);
- L3/W from 4 to 7 m (+3);
- S8/W from 5 to 6.2 m (+1.2).

The total is 17.7 m. After that, run `merch.py`. New length becomes growth only, with no units implied.

## For the integrator

- I changed only `fittings.mjs`. It now imports `three` as `THREE`. That is bundled by build.mjs and was already a dependency of model.mjs.
- Marks rise to at most 3.1 m (pointed plates on 2.1 m walls). The G1 mecha samples top out at 3.03 m. Both stay inside each run's footprint. If ops-light adds `signs.mjs`, keep department marks on the fixtures and wayfinding on the fascias.
- Rebuild Sixth-Berth.html, Review.pdf and views/. I did not commit them.
