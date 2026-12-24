# The print shop

285 labels, boxes, marquees and posters for the park. All of it is SVG written in code, with the lettering turned into outlines, so any design can be printed at any size. Files `01` to `05` are things that had no logo or packaging picture to go by. Files `11` to `29` are the fronts of every shelf product; where a brand already had an approved logo or picture, its idea was redrawn. It is original work, public and CC0.

| Folder or file | What it is |
|---|---|
| `designs/` | One file for each family. A design is `{size: [w, h], draw(w, h)}` and gives back SVG text |
| `kit.mjs` | Lettering that bends, metal foils, engraved patterns, halftones and the alien small print |
| `svg/` | The finished drawings, one file each. Written by `build` |
| `print.mjs` | Makes contact sheets and the pictures the park uses |

## The houses

| House | What it makes | Its look |
|---|---|---|
| Nobody's Fault | The 13 gifts guests leave you | One object on one loud color, a quiet book title, a wax seal that shrugs |
| Tickworks | Clock Garden wind-ups, automata, marbles | Circles and gears, a heavy band, the number of turns |
| Relay | Robots, snap kits, paint | Two hot colors, slanted capitals, a spec sheet |
| Skyway | Racers and the starter set | A number you can read from the ramp, speed bars |
| Canyon Pit | Hover pads, Pit Crew, Gears & Beeps | Wide black capitals over one bright color |
| Pond Pals | Dewdrop Minnow, Drizzle Bead, the Bathers | Wet, soft light and ripples |
| Wet Ink | Ink bottles, Splat, Driplets | Paper white, black type, one ink |
| Lowgrav | Kickboards and helmet tags | Acid yellow, contour lines, boards you can read across a room |
| Sugar Tide, Off Shift | Midway sweets, crew snacks | Script on candy stripes; fat type on bright pouches |
| Long Break | Five board games of the break room | Square lids, each in its own style |
| Vesperine, Pinheads | Atelier label and doll box, enamel pins | Copper engraving on dark green; gold-edged enamel |
| The Grin, the Midway | Three playbills, nine arcade marquees | Two inks and the paper; one idea in each name |

## The shelf products

| File | Brands |
|---|---|
| `11-curios` | Calyx Orbit, Riftwick, Finders and Keepers, Tallymark Press, Glowcurl, Chimepuff, Garden Haven, Clearspace |
| `12-glow` | Deep Glow, Glass Grove, Plume Shard, Pulse Garden, Virelight |
| `13-monsters` | Split Grins, Sludge Wink, Parasite Picnic, Phantom Picnic, Ghoul Patrol |
| `14-sips` | SipZip, Daily Pour, Sporesip, Crown Chimes |
| `15-coolers` | Tideglass, Prismmilk, Bloom Tonic, Cap Fizz, Ghost Cream |
| `16-gear` | Odd Orchid, Velvet Zip, Packier, Campoodle, Flipstone, Coat Field, Chrome Fang, Common Scent, Bohemian Blends, Twinmoon Ridge, Precision Finish |
| `17-toys` | Fuzzy Theory, Plushtosh, Drop Trio, Stillgrove, Veyr, Snugbug, Pogoform, Root & Rising |
| `18-street-food` | Sprout Riot, Jelly Milk, Melt House, Curlcrop |
| `19-pantry` | Wildcell, Icespore, Moonmilk, Embercup, Petalwhip, Rare Candy, Zoomchews, Bluebellion, Citralore, Fireroot, Rootkind, Sapstone |
| `21-pocket` | Sunpogo, Mintkind, Solarchew, Void Snacks, Licoria, Chromabyte, Quantum Cookies |
| `22-treats` | Solthread, Solghee, Sweet Mycelia, Prismelt, Asphalt Jelly, Mondomold, Mutation Station, Gunkworks, Paintpuddle, Scribblepop |
| `23-scent` | Bad Apple, Dead Battery Society, Velvet Chainsaw, Velvet Comet, Static Bloom, Windveil, Hazard Pulse, Crush Protocol, Charmstorm, blinkcase |
| `24-worn` | Basement UFO, Cloudberry Rain, Ravine Club, ZipZap, Bunker Boy, Nightcrawler Club, GlowClip, Wingman, Pod Guard, Sector 13 |
| `25-wheels` | Dirt Angel, Radbug, Zoomkin, Foamline, Break Form, Bolt Crew, Arc Forge |
| `26-home` | Ember Glass, Loamlight, BlobLight, Peppermoon, Kiln and Line, Wildflower Frequency, Vibrance, Echo Pulse, Plant Room |
| `27-garden` | Stillgrove, Mudberry Garden Club, Gyreway, Think Drip, Tideform, Archways |
| `28-water` | Blue Basin, Blueberry Current, Tumbletub, Sunclub, Pop Ops, Updraft, Fix Flow, RIFT |
| `29-play` | Baby Muscles, Nibbin, Oddbean, Bramblepop, Clickle Lab, Doodlevolt, Latch, Cryptid Department, Rotten Cherry Arcade, Taffy Circuit |

## Rules

- Nothing from Earth: no buildings, symbols or holidays of its cultures, no animals, people or real brands. Look twice at stepped roofs, flowers on water, branched lamps, small trees in pots and round clouds on a stem: each has slipped in once.
- The name reads at shelf size, 110 pixels high. A round pack shows the whole front narrowed onto its label, so keep the name in the middle 80%.
- One maker keeps one logo and one layout. Two makers never look like one studio.

## Change one

```bash
npm --prefix studio/print-shop ci
```

```bash
node studio/print-shop/print.mjs sheet sheet.jpg windup relay
```

```bash
node studio/print-shop/print.mjs build
```

`--file=12` before the names reads only that design file. `build` writes `park/assets/studio-prints.webp` with `park/data/studio-prints.json`. Every shelf product needs one: the bake has no other source of fronts. A design named after a product in `park/data/shelf-fill.json` becomes that product's front instead, in `park/tools/bakes/shelf_fill/prints/`. After changing one of those, bake the shelves again (see [the park's bakes](../../park/ARCHITECTURE.md)). In the park, `park/src/merchandise/studio-prints.mjs` hangs a print on a wall, a box or a disc.

The typefaces come from npm through Fontsource, all under the SIL Open Font License. Only their outlines are in the drawings; no font file is stored here or shipped with the game.
