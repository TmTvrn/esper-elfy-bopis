# Art Room applied: prevE seat (E1-E3 preview)

PREVIEW ONLY. Branch `claude/art-prevE` from `origin/claude/art-preview` (f89813ef). These are proposals for a reversible visual test (Local Astra, #45 comment 7898810799), not main. Owned files: `docs/plans/park/spring-arcade/art-wands.mjs`, `logos/charmstorm-promo.png`, `logos/deadbattery-logo.png`, this note and `applied/prevE/`. No other module, layout, floor plan or source art was touched. The masters (astra/art-room-45-proofs at dc12f13d or later) were fetched with `git show | git lfs smudge` and are not committed; only downscaled runtime copies are.

Payload added: 222,821 bytes (charmstorm-promo.png 210,022 + deadbattery-logo.png 12,799), under the 400 KB batch limit. No aster card was made (the Aster change is geometry only).

All three are existing displays in the Opal Atelier jewelry court (A1, level 2); positions are unchanged.

## E1 Charmstorm promo panel (x 26.1..26.4, z 31.5..32.9, faces west to the cart lifts)
- Method: logo/label art, hero panel (512 px). `imgPlate()` in art-wands.mjs is an inlined (`?inline`) PNG on a MeshBasicMaterial plane in sRGB, same method as art-logos.mjs, at the panel's natural aspect (512 x 900, 1.4 x 2.46 m; the helper throws if it would stretch).
- The 992 x 1586 master is fitted to the 512 px width (819 px high); ink-violet is extended 40 px above and 41 px below (sampled from the master's own edge rows, blended) so the beaded Charmstorm lettering and MAKE YOUR STORM sit fully inside, nothing cropped. The panel keeps its width, feet, lit pink top edge, pink pool and light.
- One girl only: the old drawn backdrop, the 3D alien girl and the ledge with cubes and beads are removed (the master's girl is the girl; a second 3D copy would duplicate the product). A low lit fuchsia toe strip replaces the ledge.
- Stored as a 256-colour PNG (210 KB); the dithering is visible only at nose distance.

## E2 Dead Battery Society curio (centre (39.4, 23.85), faces south, south end of the A1/E run)
- Method: remodel (b) plus the real logo as a card.
- #227 alien rebuilt to the master: a wide wrinkled head (about twice as wide as tall) with stacked brow ridges and lower folds, **three** heavy-lidded amber eyes in a row rolled toward the charger (the master and #227 both have three; the old blockout had two, as Cloud Astra flagged), small flat frown, a crown of dark hair, a big bun with wiry loops, a beaded strand, gold hoops. Two arms only: left hand under the chin, right hand gripping the charger. Tank, chain and heart and lime heart sleeves are kept.
- Last Bar charger rebuilt: thick rounded rubber shell with a lighter front lip and seam, dark window, five glossy bars (red top to green bottom, the red one glowing hardest), two flat plug blades on a neck, bolt on the back, hand wrapped on the lower edge. The shell stays an opaque hot pink as in the master; the primitives have no transparency, so the translucent rubber is only suggested by the lighter lip and seam.
- The #228 logo plate is now the real P228 logo (alpha-cropped, 256 px, 12.8 KB, natural aspect 256:158) in place of the drawn approximation. Logo plate and wall are in the same place.

## E3 Aster demonstrator (dais centre (34.00, 32.35), R 0.45, faces south)
- Method: remodel (b), no card. Pearl crest, jade fingertips, copper wand, floating bloom, dais and its position are kept.
- New: round pearl-lilac egg head with big glossy violet almond eyes, teal crescent, cheek dots, small smile, five cream petals; two long copper antennae with large violet glass bulbs; a broad double pearl-petal collar; a short high-waist bodice with puffed shoulders and a copper belt with a lit moonstone; a **pleated bell gown** (16-sided lathe with alternating pleat depth, hem flush with the 0.45 m dais, copper hem ring); tiny copper slippers.
- Wand arm: puffed sleeve into a bell cuff, pearl hand with jade fingertips gripping a 0.9 m copper wand (pearl grip, copper end cap, collar, flared cup, lit amethyst crystal), as in the master.
- Open-palm arm: fan cuff, long hand with three thicker, greener lit jade-tipped fingers and a thumb, and the pearl blossom (about 0.2 m across, seven petals, lit core) floating 0.24 m above the palm. Nothing sits between the palm and the bloom, so the dark gap shows at aisle distance.
- The ribbon of light now starts at the crystal tip, arcs over both antenna bulbs and lands on the blossom (it used to run to the Core Pulse counter). Its peak is about 2.4 m above the dais, well below the hanging sign and chandeliers.
- Night: the existing violet pool and light are kept.

## Shots (cart eye, 1.03 m above the floor; day and night; before = origin/claude/art-preview, after = this branch)
Jpegs in `applied/prevE/`. Page load under the browser flock: 0 page errors. `node build.mjs` passes.

| View | Before | After |
|---|---|---|
| E1 from the cart-lift approach, day | [before](prevE/before-e1-approach.jpg) | [after](prevE/after-e1-approach.jpg) |
| E1 from the cart-lift approach, night | [before](prevE/before-e1-approach-night.jpg) | [after](prevE/after-e1-approach-night.jpg) |
| E1 oblique down the lift exit lane, day | [before](prevE/before-e1-lift-oblique.jpg) | [after](prevE/after-e1-lift-oblique.jpg) |
| E1 oblique, night | [before](prevE/before-e1-lift-oblique-night.jpg) | [after](prevE/after-e1-lift-oblique-night.jpg) |
| E2 from the frontage, day | [before](prevE/before-e2-curio.jpg) | [after](prevE/after-e2-curio.jpg) |
| E2 from the frontage, night | [before](prevE/before-e2-curio-night.jpg) | [after](prevE/after-e2-curio-night.jpg) |
| E2 closer, day | [before](prevE/before-e2-close.jpg) | [after](prevE/after-e2-close.jpg) |
| E2 closer, night | [before](prevE/before-e2-close-night.jpg) | [after](prevE/after-e2-close-night.jpg) |
| E3 straight on, day | [before](prevE/before-e3-straight.jpg) | [after](prevE/after-e3-straight.jpg) |
| E3 straight on, night | [before](prevE/before-e3-straight-night.jpg) | [after](prevE/after-e3-straight-night.jpg) |
| E3 from the west (charm row), day | [before](prevE/before-e3-west.jpg) | [after](prevE/after-e3-west.jpg) |
| E3 from the east aisle (distance), day | [before](prevE/before-e3-aisle.jpg) | [after](prevE/after-e3-aisle.jpg) |

## Flags
1. Grayscale pass not done.
2. E3 is mostly hidden from the east aisle and the south: the Core Pulse counter and its 1.8 m fan lid stand in front of her, so from the east aisle (after-e3-aisle) only the antennae bulbs, crest and the ribbon show above the lid. The straight-on lane at x 34.0 (between the alcove jamb at 33.4 and the counter at 34.325) and the charm-row side (after-e3-west) show her best. This is a placement matter from the jewelry3 seat; no display was moved here. Raising her dais or swapping her with the counter would fix it.
3. E2 shell translucency: see above, not possible with the flat primitives.
4. E1 print is a 256-colour PNG; a JPEG would be 128 KB if the quantisation reads badly.
5. The E1 ledge, letter cubes and beads were removed with the 3D girl. If the director wants the props back they can stand on the floor feet, not on the print.
