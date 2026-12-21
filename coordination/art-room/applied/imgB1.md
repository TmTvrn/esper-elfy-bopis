# Art Room seat "imgB1" (image pass #45, B1: Products 286-287 Mothgoo, round 1)

Master: `art-source/shelf-atlas/display-lab/studies/art-room-45/astra/b1-products-286-287-mothgoo-r1.png` on `astra/art-room-45-proofs` (4505a68a). It was viewed from a smudged copy outside the repo and is not committed here. Branch `claude/art-imgB1` on origin/main 290c0760.

Owned files: the Mothgoo block of `docs/plans/park/spring-arcade/art-toys3.mjs`, `logos/mothgoo-logo.png`, `logos/mothgoo-word.png`, this note and `applied/imgB1/`. No layout.json item, stock row, schedule row, other module or commentary file was touched. Nothing new was added to the plan: the display keeps its footprint on the east exterior face of the Goo Sluice screen (x -28.0..-27.1, z 32.5..35.5, level 0, backboard y 0.25..3.05).

## What the master is
A Nightcrawler Club blister card: plum card with a lime keyline, the dripping purple NIGHTCRAWLER wordmark with a crescent and stars, a hanging wooden CLUB sign, a clear clamshell holding the Mothgoo, and bubble-lettered lime MOTHGOO below. The creature has three vertical-slit lime eyes on a fluffy purple ruff, feathered lime antennae (a glowing lure bulb on the viewer's right one), translucent purple wings with violet veins, two rows of lime feather stripes and lime drips, a lime skull on the left wing (a lightning bolt on the right), a pale segmented translucent abdomen and curling goo tendrils.

## What changed

| Piece | Before | After | Method |
|---|---|---|---|
| Header logo | Code-drawn canvas plate | Crop of the master's wordmark and CLUB sign (hanger slot and corner arcs painted out), 512 x 252 px, plane 1.9 x 0.936 m at natural aspect, centre (-27.91, y 2.45, z 34.0), faces east, on a card-purple backing | image plane (`?inline`) |
| MOTHGOO plinth plate | Code-drawn header with a sub-line | Crop of the bubble lettering, 256 x 55 px, 0.90 x 0.193 m at natural aspect on the plinth front (plum plate, violet rim), centre y 0.36, d 0.495 | image plane (`?inline`) |
| Creature | Chunky goo frog with five lobed wings, bulb on the left | Rebuilt to match the master (see below), in a local frame at the plinth centre (a 0, d 0.2), master pixel = 1.41 mm, wing span 1.3 m, y 0.70..1.76 above the floor tile | primitives, translucent materials |
| Wing Packs (6) | Code-drawn card, blob creature | Card redrawn like the master (plum, lime keyline, dripping title, CLUB, clear blister outline, lime MOTHGOO), a mini moth (purple wings, lime stripes, pale abdomen, three-eyed head) under a clear pane; racks spaced 0.27 m | canvas plus primitives |
| Floor rail | Floating rail 0.28 m in front of the plinth | Low lip on the plinth edge so it no longer cuts across the drips | box |
| Pots, shelves, footprints | -- | Unchanged (pot positions kept) | -- |

### The creature
- Clear clamshell: a faint lilac pane in the master's silhouette with a lilac rim, 0.05 m behind the wings.
- **Wings (preserved):** a translucent purple membrane per side (opacity 0.7, violet emissive) with a lilac rim, a darker inner forewing, lilac vein ribs, 2 x 4 slanted lime feather stripes with highlights, bubbles, and four acid-lime teardrop drips along the lower edge of each (lengths 26 to 64 px, lime basic material so they stay bright at night).
- **Alien glyph in place of the skull:** the left wing carries a round lime alien head with three dark eyes, two curled antennae and three short tendrils. The right wing carries the lime lightning bolt. There is no skull anywhere.
- Head: a ring of twelve purple fluff petals, a violet core, three vertical-slit lime eyes (centre one slightly higher), a lilac muzzle and tongue.
- Abdomen: six translucent pale-lime segments with a bright core, bubbles, and three curling goo tendril legs each side ending in bulbs.
- Antennae: two feathered lime fronds (nine leaflet pairs each); the right one carries a thin stalk to a glowing lure bulb with a halo.
- The bulb moved from the left to the right antenna, as in the master.

## Checks
- `node build.mjs` passes. Page errors under the flock: none (`ERRORS []` on every pass).
- Cart-eye shots (1.03 m, camera at x -24.6 and -26.0): `applied/imgB1/before-*` and `after-*`, with `-gray` and `-night`, plus `after-nc-packs`, `after-nc-packs-night`, `after-nc-side` and `after-nc-close-gray`.
- Grayscale: the wordmark, the lime stripes and abdomen against the dark card, the white-ish MOTHGOO plate and the antenna bulb all keep clear value separation; the purple wings read as a mid grey between them.
- Night: the lime drips, stripes, glyph, bolt, eyes, bulb, wordmark and MOTHGOO lettering stay bright; the wings and ruff hold a violet emissive glow.
- Clearances: the clamshell edge is 0.65 m from the centre, 0.05 m clear of the pot shelf (edge -0.70) and 0.03 m clear of the first pack (edge 0.71). The aisle in front of the display (2.7 m to the next solid) is unchanged because the plinth and the lip keep their footprint. Art meshes block nothing.

## Payload added
`logos/mothgoo-logo.png` 93,620 B and `logos/mothgoo-word.png` 8,565 B, 102,185 B in total (under 400 KB). The two crops are quantised copies of the master (palette PNG), not the master itself. The master was not copied into this branch. The shot JPEGs under `applied/imgB1/` are documentation only and do not enter the bundle.

## Flags for Steven
- The master has a skull on the left wing. It was replaced with an original alien glyph, per the brief. If you want a different glyph, only the left wing's `gx, gy` block changes.
- The master's CLUB sign and wordmark are used as a cropped image rather than redrawn. The card background in the crop is the master's plum, so the backing box behind it matches that colour.
- The creature is a plain flat-colour rebuild. The pot labels (`ncface`) are still drawn in code and were not redone from the master.
