# Mixed shelf rows

Steven’s placement direction (issue #1): one-off products get a spot alongside other brands on an existing shelf. Each pack face stays separate, and readability is tested in a mixed row at shelf size. This folder groups the finished faces (`derivatives/faces/*/face.png` with status `ready`) into 12 shared shelves. It renders each one at true relative scale, scores it, and proposes an order. Astra’s checkout snacks and the Star Post shelf are left out. Signs, menus and finish swatches are not placed. Nothing here is wired into the game.

## Method

- **Sizes.** Each face is fitted, keeping its aspect, inside the package front W×H from `derivatives/faces/face-specs.tsv` (`package_mm_WxHxD`), or from `derivatives/shelf/plan.tsv` where face-specs has no entry. It stands on the deck.
- **Elevation.** 0.6 px/mm. Facings are 30 mm apart. A 38 mm price-channel lip sits in front of the deck. Each sheet shows the grouping order and the recommended order, in colour and in gray.
- **From 2 m.** Eye at 950 mm, 75° vertical FOV, 1280 px viewport. That gives 0.417 px/mm on a shelf face 2 m away. The deck is at 1000 mm, just above the eye line (the yellow line). Each 2 m sheet shows the grouping order, then the recommended order in colour and gray.
- **Above the lip.** A face is flagged when its bottom band, the part hidden by the lip, has more edge detail than the face average (×1.15 or more), which usually means lettering or a signature detail there. It is also flagged when its strongest detail sits in the lowest 20 %.
- **Neighbours.** Each adjacent pair is compared by mean CIELAB colour (ΔE), gray value (ΔL) and the difference between their saturated hue mixes. A pair is a **conflict** when ΔE < 15 with mostly shared hues (similar colour), or when ΔL < 6 (they merge in gray). The pair score is 0.5·min(ΔE/20,1) + 0.3·min(ΔL/12,1) + 0.2·hue difference. The recommended order minimises conflicts first, then maximises the weakest pair, then the total. It is exhaustive for up to 8 faces, and greedy plus 2-opt above that.
- **Data.** `mixed-rows.json` holds every face (drawn mm, size source, Lab, dominant hue, share hidden by the lip, flags), every pair for both orders, and the face sha256 values.

## Shelves

| Shelf | Fixture | Faces | Width mm | Conflicts (grouping → recommended) | Weakest pair score | Files |
|---|---|---|---|---|---|---|
| Pocket games and small finds rack (checkout-adjacent) | Pocket Arcade wall / Palace Charms island end, the small-toy rack shoppers pass on the way to pickup | 9 | 2104 | 4 → 0 | 0.69 → 0.88 | [pocket-games-rack-elevation.png](pocket-games-rack-elevation.png), [pocket-games-rack-2m.png](pocket-games-rack-2m.png) |
| Game night and portals shelf | Bay 44 Game Night / Bay 45 Puzzle Palace shared run | 8 | 2371 | 1 → 0 | 0.37 → 0.79 | [game-night-shelf-elevation.png](game-night-shelf-elevation.png), [game-night-shelf-2m.png](game-night-shelf-2m.png) |
| Goo and slime shelf | Goo Crew rear shelf / Gloop Lab wall | 5 | 1748 | 2 → 0 | 0.35 → 0.92 | [goo-shelf-elevation.png](goo-shelf-elevation.png), [goo-shelf-2m.png](goo-shelf-2m.png) |
| Racers and ride accessories shelf | Bay 25 Motor Pool / Bay 26 Cloud Racers, with the ride-dock blister add-ons | 8 | 2294 | 2 → 0 | 0.35 → 0.85 | [vehicle-shelf-elevation.png](vehicle-shelf-elevation.png), [vehicle-shelf-2m.png](vehicle-shelf-2m.png) |
| Plant toys shelf | NEW-GRD-NURSERY run with Little Wild one-offs | 8 | 2993 | 2 → 0 | 0.47 → 0.88 | [plant-toy-shelf-elevation.png](plant-toy-shelf-elevation.png), [plant-toy-shelf-2m.png](plant-toy-shelf-2m.png) |
| Garden kits shelf | Moss & Moon wall | 7 | 2528 | 3 → 0 | 0.62 → 0.89 | [garden-wall-shelf-elevation.png](garden-wall-shelf-elevation.png), [garden-wall-shelf-2m.png](garden-wall-shelf-2m.png) |
| Scents vanity shelf | Dress Circle perfume bows / vanity island | 6 | 939 | 0 → 0 | 0.91 → 0.97 | [scents-shelf-elevation.png](scents-shelf-elevation.png), [scents-shelf-2m.png](scents-shelf-2m.png) |
| Charms and accessories peg row | Palace Charms island racks | 8 | 1794 | 2 → 0 | 0.5 → 0.96 | [charms-peg-wall-elevation.png](charms-peg-wall-elevation.png), [charms-peg-wall-2m.png](charms-peg-wall-2m.png) |
| Build and salvage shelf | Bolt Crew crane wing / NEW-SALVAGE / Brickworks | 10 | 4655 | 8 → 3 | 0.14 → 0.28 | [build-salvage-shelf-elevation.png](build-salvage-shelf-elevation.png), [build-salvage-shelf-2m.png](build-salvage-shelf-2m.png) |
| Music and makers shelf | Noise Parade cabinets / Bay 15 Crafts | 8 | 2880 | 2 → 0 | 0.32 → 0.77 | [music-makers-shelf-elevation.png](music-makers-shelf-elevation.png), [music-makers-shelf-2m.png](music-makers-shelf-2m.png) |
| Water and bath shelf | Splashworks wall / Bath Brigade rear shelf | 5 | 2167 | 1 → 0 | 0.72 → 0.91 | [water-bath-shelf-elevation.png](water-bath-shelf-elevation.png), [water-bath-shelf-2m.png](water-bath-shelf-2m.png) |
| Early years and soft toys shelf | Bay 30 Tumble Yard / Bay 40-42 soft bays | 9 | 3392 | 2 → 0 | 0.28 → 0.91 | [early-soft-shelf-elevation.png](early-soft-shelf-elevation.png), [early-soft-shelf-2m.png](early-soft-shelf-2m.png) |

### Pocket games and small finds rack (checkout-adjacent) (`pocket-games-rack`)

Recommended order, left to right: Vault 13 → Pixel rhythm pod → Heart lock → Rotten Glitch Arcade → Hazard Pulse → Four small discoveries → Blind bag or blister → Pocket tide puzzle → Ghoul Patrol.

Conflicts in the grouping order:
- Heart lock | Ghoul Patrol: same gray value (dL 2.7)
- Ghoul Patrol | Hazard Pulse: same gray value (dL 4.1)
- Pocket tide puzzle | Pixel rhythm pod: same gray value (dL 3.5)
- Pixel rhythm pod | Four small discoveries: same gray value (dL 1.8)

Small at 2 m (under 60 px tall): Hazard Pulse (58 px), Pocket tide puzzle (56 px), Four small discoveries (33 px).

### Game night and portals shelf (`game-night-shelf`)

Recommended order, left to right: The crossing → Pop Ops · Rock Drop → Latch pocket hideout → Turn Gate → Updraft · Sky Seeds → Pop Ops · Cloud Stack → A case of missing footprints → Wingman pilots.

Conflicts in the grouping order:
- Latch pocket hideout | Wingman pilots: same gray value (dL 0.8)

Faces with detail at or under the lip:
- Pop Ops · Rock Drop (studies/junk-ops-rock-drop): detail under lip (bottom 23% hidden, edge density x1.71)
- The crossing (studies/fort-collins-turn-gate): detail under lip (bottom 12% hidden, edge density x1.70)
- Turn Gate (toys/renewal-portal): detail under lip (bottom 12% hidden, edge density x1.24)
- A case of missing footprints (toys/cryptid-department-evidence): detail under lip (bottom 28% hidden, edge density x1.44)
- Wingman pilots (toys/wingman-pilot-duo): detail under lip (bottom 23% hidden, edge density x1.45)

Small at 2 m (under 60 px tall): A case of missing footprints (57 px).

### Goo and slime shelf (`goo-shelf`)

Recommended order, left to right: Black Lagoon tin → Sludge Wink → Ready-made slime → Spiral press → Make your own goo.

Conflicts in the grouping order:
- Black Lagoon tin | Make your own goo: same gray value (dL 0.9)
- Sludge Wink | Spiral press: same gray value (dL 4.0)

Small at 2 m (under 60 px tall): Black Lagoon tin (50 px), Spiral press (51 px).

### Racers and ride accessories shelf (`vehicle-shelf`)

Recommended order, left to right: Phase Core → Peel-up course → Clip-on deck guards → Pocket power pair → Turbo Puff racer → Link Kit → Number 14 trail racer → Remote stunt buggy.

Conflicts in the grouping order:
- Peel-up course | Number 14 trail racer: same gray value (dL 5.0)
- Phase Core | Remote stunt buggy: same gray value (dL 2.3)

Faces with detail at or under the lip:
- Phase Core (toys/fuzion-phase-core): detail under lip (bottom 20% hidden, edge density x1.48)
- Clip-on deck guards (gear/gloss-garage-shell-kit): detail under lip (bottom 31% hidden, edge density x1.17)

Small at 2 m (under 60 px tall): Clip-on deck guards (51 px).

### Plant toys shelf (`plant-toy-shelf`)

Recommended order, left to right: Pod Guard · Seed Duty → Bloom Turbo → Drifting Terrace → Stillgrove · Furrow → Stillgrove · Ripple → Rootlight → Balance tree → Specimen window.

Conflicts in the grouping order:
- Stillgrove · Ripple | Pod Guard · Seed Duty: same gray value (dL 4.1)
- Bloom Turbo | Balance tree: same gray value (dL 2.1)

Faces with detail at or under the lip:
- Bloom Turbo (retail/tulip-turbo-seed-race): detail under lip (bottom 13% hidden, edge density x1.28)

### Garden kits shelf (`garden-wall-shelf`)

Recommended order, left to right: Stillgrove · Turning Tree → Archways tiles → Field cart → Clay letter bed → Reversible flock roller → Stillgrove · Lantern Terrace → Garden Eden terrace.

Conflicts in the grouping order:
- Stillgrove · Lantern Terrace | Field cart: similar colour (dE 13, hue overlap 61%)
- Reversible flock roller | Stillgrove · Turning Tree: same gray value (dL 6.0)
- Stillgrove · Turning Tree | Garden Eden terrace: similar colour (dE 14, hue overlap 64%)

Faces with detail at or under the lip:
- Archways tiles (gear/abes-habitat-tiles): detail under lip (bottom 19% hidden, edge density x1.42)
- Field cart (gear/hanson-field-cart): detail under lip (bottom 14% hidden, edge density x1.26)
- Reversible flock roller (gear/neat-and-green-flock-roller): detail under lip (bottom 25% hidden, edge density x1.26)
- Stillgrove · Turning Tree (gear/yard-solutions-turning-tree): detail under lip (bottom 10% hidden, edge density x1.26)

Small at 2 m (under 60 px tall): Garden Eden terrace (34 px).

### Scents vanity shelf (`scents-shelf`)

Recommended order, left to right: The bitten bottle → Valve mist → Amber and stone → Daytide · travel scents → Twist atomizer → Heart-pull scent trio.

Small at 2 m (under 60 px tall): Twist atomizer (43 px), The bitten bottle (25 px), Valve mist (13 px), Heart-pull scent trio (56 px), Daytide · travel scents (50 px).

### Charms and accessories peg row (`charms-peg-wall`)

Recommended order, left to right: Hidden orbit pocket → Mix a Chime → Chain and spiral stand → Orbit zip charm → Virelight · brooch → Light-up ear cuffs → Orbit Loom · cord kit → Letter bead studio.

Conflicts in the grouping order:
- Orbit zip charm | Light-up ear cuffs: same gray value (dL 3.3)
- Chain and spiral stand | Orbit Loom · cord kit: similar colour (dE 12, hue overlap 70%)

Small at 2 m (under 60 px tall): Orbit zip charm (50 px), Virelight · brooch (30 px).

### Build and salvage shelf (`build-salvage-shelf`)

Recommended order, left to right: Stack Shift → Build a grabber → Lift Bridge → Bolt Crew · Salvage Truck → Cargo Sling → Scrap Snap → Fold-out service bay → Breakaway wall → Cut & Grade → Bolt Crew · Twin Claws.

Conflicts in the grouping order:
- Bolt Crew · Twin Claws | Bolt Crew · Salvage Truck: similar colour (dE 8, hue overlap 62%); same gray value (dL 0.6)
- Bolt Crew · Salvage Truck | Stack Shift: same gray value (dL 1.8)
- Stack Shift | Cargo Sling: similar colour (dE 4, hue overlap 94%); same gray value (dL 1.2)
- Scrap Snap | Cut & Grade: same gray value (dL 1.2)
- Breakaway wall | Lift Bridge: similar colour (dE 9, hue overlap 62%)
- Build a grabber | Fold-out service bay: same gray value (dL 5.7)

Still in conflict after reordering:
- Stack Shift | Build a grabber: same gray value (dL 2.2)
- Bolt Crew · Salvage Truck | Cargo Sling: same gray value (dL 0.5)
- Fold-out service bay | Breakaway wall: same gray value (dL 2.6)

Faces with detail at or under the lip:
- Cut & Grade (toys/romeos-cut-grade): detail under lip (bottom 11% hidden, edge density x1.33)
- Build a grabber (toys/clickle-lab-grabber): detail under lip (bottom 14% hidden, edge density x1.25)
- Fold-out service bay (toys/mobile-mechanic-bench): detail under lip (bottom 16% hidden, edge density x1.23)

### Music and makers shelf (`music-makers-shelf`)

Recommended order, left to right: Effects dial → Think Drip · ink maze → Sound vase → Echo Pulse · wave drum → Pocket patch synth → Tideform · rune wheel → RIFT Echo Drums → Crown chimes.

Conflicts in the grouping order:
- Effects dial | Crown chimes: similar colour (dE 9, hue overlap 63%); same gray value (dL 0.8)

### Water and bath shelf (`water-bath-shelf`)

Recommended order, left to right: Split-hull sail racer → Tip-back splash targets → Floating wave rings → Three-jet blaster → Splash stencils.

Conflicts in the grouping order:
- Splash stencils | Floating wave rings: same gray value (dL 4.5)

Faces with detail at or under the lip:
- Tip-back splash targets (gear/three-aces-splash-targets): detail under lip (bottom 14% hidden, edge density x1.17)
- Floating wave rings (retail/tumbletub-floating-rings): detail under lip (bottom 10% hidden, edge density x1.16)

### Early years and soft toys shelf (`early-soft-shelf`)

Recommended order, left to right: Four noisy blocks → Pull the little star → Rock & Roll → Guests for Two → Pillow wrap → Plush and pocket twin → Big flex rattle → Build the A → Letter sliders.

Conflicts in the grouping order:
- Rock & Roll | Letter sliders: similar colour (dE 6, hue overlap 73%); same gray value (dL 3.0)

Faces with detail at or under the lip:
- Rock & Roll (toys/nibbin-letter-board): detail under lip (bottom 13% hidden, edge density x1.20)
- Letter sliders (toys/oddbean-learning-goods-slider-panel): detail under lip (bottom 18% hidden, edge density x1.39)

Small at 2 m (under 60 px tall): Pillow wrap (20 px).

## Notes

- **Build and salvage** is the one shelf that stays weak. Most of its cartons share a mid-gray orange-brown value (L* 38–51), so three gray conflicts remain in every order. Space Fold-out service bay and Breakaway wall apart, or swap one of them for a brighter one-off from another board, such as Pocket tide puzzle or Bloom Turbo.
- **Lip risk.** Packs whose lettering sits on the bottom rail (for example Pop Ops cartons and several build sets) lose part of the product line behind a 38 mm price channel. Either raise them on a riser or use a 20 mm lip on that shelf.
- **Small packs.** Pouches, cans and blisters under 60 px tall at 2 m (Four small discoveries, the Black Lagoon tin, several charms) need a peg or riser near eye height, or a facing of two or three, to read from the aisle.
- **Sizes.** These come from face-specs and plan. Some faces are partial prints (header strips, label wraps), so they draw shorter than their package. That is honest to the face file, but those packs need the full pack art before final placement.
- **Next.** Astra owns the floor code and can place these orders on the named fixtures. Re-run with `/tmp/claude-0/s/188646723268/scratchpad/w16/mixed.py` (claude/vendor-production) once face-specs is complete.
