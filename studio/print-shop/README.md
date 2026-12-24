# The print shop

83 labels, boxes, marquees and posters for things in the park that had no logo or packaging picture to go by. All of it is SVG written in code, with the lettering turned into outlines, so any design can be printed at any size. It is original work, public and CC0.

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

`build` writes `park/assets/studio-prints.webp` with `park/data/studio-prints.json`, and the seven fronts of `park/tools/bakes/shelf_fill/prints/`. After changing one of those seven, bake the shelves again (see [the park's bakes](../../park/ARCHITECTURE.md)). In the park, `park/src/merchandise/studio-prints.mjs` hangs a print on a wall, a box or a disc.

The typefaces come from npm through Fontsource, all under the SIL Open Font License. Only their outlines are in the drawings; no font file is stored here or shipped with the game.
