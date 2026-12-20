# Art Room applied: curio seat

Scope: Studio #37, #39, #40, #41, #43, #44, #48, #52, #62, #78, #79, plus Products #123-125 (Odd Orchid, added mid-task from Products 107-147). The only scene file changed is `docs/plans/park/spring-arcade/art-curio.mjs` (group `curio1`). Plan metres: x east, z north, y up. Level 2 floor is y 12 (finish y 12.08). Nothing was deleted or overwritten, and no commentary file was touched. Before/after shots are in [curio/](curio/).

Verdicts come from `ledger.tsv`, the batch notes `001-061.md`, `062-068.md`, `075-080.md` and `Products-107-147.md`. Art was read from the Studio and Products tables.

## Where things are (read this first: Opal Atelier coordinates for the director)

The jewelry2 seat is building one jewelry section in the Opal Atelier (A1). Everything of mine in A1 is on the **charm and fragrance side**, in two rows, and none of it is jewelry counter furniture. If jewelry2 collides with these footprints, move jewelry2's pieces or shift my rows along x; both rows are plain `frame(cx, FY, cz, th)` calls at the top of each block in `art-curio.mjs`.

**Opal Atelier (A1, level 2, room x 26..40, z 23..35). Existing: island A1/I x 28.5..37.5, z 28.55..29.45 (1.6 m high); north run A1/W x 27.5..38.5, z 34.05..34.65; east run A1/E x 38.8..39.4, z 24.5..27.5. The room opens to the south, so every display faces south.**

| Piece | # | Footprint (x, z) | Height | Notes |
|---|---|---|---|---|
| Charmstorm Studio board | 37 | 28.0..31.4, 30.75..31.85 | 2.6 | charm row |
| Static Bloom dial display | 39 | 32.0..34.2, 30.75..31.85 | 2.9 | charm row |
| blinkcase bag and charms | 40 | 34.8..37.0, 30.75..31.85 | 2.7 | charm row |
| Chrome Fang flask | 43 | 27.0..28.8, 24.9..26.1 | 2.4 | scent row |
| Bad Apple fruit flask | 44 | 29.1..30.9, 24.9..26.1 | 2.2 | scent row; lime orbit ring is 1.76 m wide |
| Odd Orchid pair | 123 | 31.2..33.0, 24.9..26.1 | 2.3 | scent row |
| Velvet Chainsaw case | 48 | 33.3..35.3, 24.9..26.1 | 2.4 | scent row |
| Velvet Comet pouch | 41 | 35.6..37.4, 24.9..26.1 | 2.7 | scent row |
| Bohemian Blends lettering plate | 79 | 29.0..37.0 (posts), 4.0 m wide, z 28.9..29.1 | h 3.1..4.3 above the floor (y 15.2..16.4) | hangs over the knit-rail island; two faces |

Aisle check: the charm row is 1.3 m from the island's north face (z 29.45 to 30.75) and 2.2 m from the north run. Its west gap is 2.0 m (x 26..28) and its east gap is 3.0 m (x 37..40). The scent row is 1.9 m behind the open frontage (z 23), 2.7 m from the island, and 1.4 m from the east run (x 37.4 to 38.8).

**Goo Sluice (S3, level 0).** Mondomold island, centre (-30.4, 36.2), rotated to face south-west (heading 3.64 rad), footprint about x -32.3..-28.5, z 34.3..38.1. It stands in the north nook under the lid, 1.8 m north of the S3/E run (z 30.5..32.5) and 0.4 m clear of the east screen (x -28.15). The 3.7 m wide conveyor aisle toward the Agate Lagoon door stays open.

**Grin Theatre (L1).** Split Grins logo plate, 4.7 x 1.9 m, centre (-30, 59.7), y 7.15..9.05, facing south, on the front of the entrance header block above the "Grin Theatre" name sign (the sign is at y 5.4 and untouched). It is 0.14 m proud of the block face (z 59.835) and does not touch the curtain pillars.

Read from the Loop (level 1) it is a billboard above the entrance. From the sunken Station court the camera sits behind terrain, so the logo only shows from the Loop side. Flag below.

## Studio

| # | Verdict | Already in the blockout | What I built |
|---|---|---|---|
| 37 Charmstorm Studio | keep | Only a stock face on the charm run (A1/W, `charmstorm-letter-studio`, B05) | A 3.4 m purple tray board on a plinth, standing in the charm row. Three teal lanes. Top lane: ten letter charms on a pink cord, each a different finish (confetti, fuzz, gel, chrome, glitter, studs, bead stack with heart, star, green check, polka dot). Middle lane: six rainbow STUDIO tiles. Bottom lane: pink rope with a fuzzy pom, chrome, gel, confetti and check beads, and one loose glitter bead in its pocket. Pink slime splats in two corners. Loose letter cubes and a cord roll on the counter. |
| 39 Static Bloom | salvage-element (the dial or earring idea only) | Stock face `static-bloom-ear-cuffs` (B03) | Only the dial: one lit lime four-petal bloom dial 1.3 m across (silver bezel, coral bolt, knurled nub) on a mast above a navy knit mound, plus two small dials on navy velvet horns with striped cuffs. No STATIC / BLOOM wordmark, no hibiscus, no vines. A plain plinth plate reads "Static Bloom". |
| 40 blinkcase | salvage-element (soft bag and charms only) | Stock face `blinkcase-orbit-charm` (B02) | Only the soft bag and the charms: a lavender holographic puffy bag with pastel bubble quilting and a silver zip, a clear oval charm (planet with ring, stars) on a silver arm, and three small round charms on a rail. Indigo backdrop. No bubble wordmark, no pixel confetti. |
| 41 Velvet Comet | keep | Stock face `velvet-comet-orbit-pouch` (B07) | Quilted royal-blue oval pouch on a plum velvet drape: diamond quilting, gold zip, pink cord, rose bead with a comet wing, maroon slot with a gold star, cream tag, and the crimson / blue / gold script lockup above. Placed beside the Velvet Chainsaw case. |
| 43 Chrome Fang | keep | Stock face `chrome-fang-atomizer` (A06) | 2.4 m round chrome flask: glass rim, pink glow under it, three-window cap (middle window lit blue), blue sprayer, and the chrome fang lettering with red slashes. |
| 44 Bad Apple | rework (keep purple and spooky eyes, try a simple invented fruit) | Stock face `bad-apple-fragrance` (A04) | A new original design. The Earth apple, the bite and the plaster are gone. The fruit is a squat three-lobed "gloombulb" in glossy magenta with a lime ring orbiting it. Kept: the purple faceted gem cap, hinged open, and the two glowing yellow slit eyes in the dark mouth; the black and pink hazard collar and the lime leaf on a brass stem. Plain "Bad Apple" lettering on the body. The "Research Lab" strip is not carried over. |
| 48 Velvet Chainsaw | keep (explore alongside the earlier purse) | Stock face `velvet-chainsaw-scent-trio` (A03) | Black velvet case with a standing fuzzy-lettered lid (pink fur strokes, zigzag trim), a drawer tray of maroon velvet and a gold rail holding three minis (pink round with black bow, red faceted with gold star, purple swirl with pink drop), and a gold heart pull on a chain. No chainsaw is drawn. It sits two plinths from Velvet Comet (the earlier purse). |
| 52 Rare Candy Spark Twist | keep, but **not placed** | Stock `rare-candy-nectar`, Nectar Arcade (S1) | See flags. |
| 62 Mondomold | keep (crop the right-hand sculpture for reuse) | Stock face `mondomold` on S3/W (S3-MONSTER-ISL, "Assort with Gloop Lab / Monster Maker") | Feature island: three-arc yellow / purple / pink backdrop with a multi-colour "Mondomold" header; yellow tub with a torn-paper band; teal spiral mould on edge (concentric ridges) with a pink coil; and the crop as its own function `island(u, v, scale)`: a ring of 16 cream bricks, a purple dome with ring sprinkles, and three curled tentacles (pink, tallest yellow, teal). Reusable anywhere by calling it with another frame. |
| 78 Split Grins Glow Fangs | keep (horned character with zipper and tiny feet; explore as a logo) | Six cast figures in the gallery and the "Grin Theatre" name sign; no logo | A logo lockup: SPLIT, the mascot, GRINS. The mascot is two purple egg halves parted by a lit lime zip with a brass pull, two lilac horns and four tiny feet, on a teal plate. |
| 79 Bohemian Blends Iridescent Serif | salvage-element (the type treatment only) | Stock face `bohemian-blends-hangtag` on the knit rail (A12) | Lettering only: a wide groovy serif in violet to rose to orange to gold with a pale highlight, on a deep burgundy plate with a gold keyline, hung over the knit-rail island on two brass posts. The spiral, tag and product are not modelled; the product stays open. |

## Odd Orchid, Products #123-125

Source: `Products-107-147.md` on main (ed9e6ce2): "Keep the two characters. Explore placement near Velvet Chainsaw and fragrances. Choose a new name and revise the logo with GPT Image. Keep #125 as reference. The product is still open."

| # | Image | Verdict | What I did |
|---|---|---|---|
| 123 | Two friends in knits (Neon) | keep the two characters | Built both as original alien figures on one plinth in the scent row, between Bad Apple and Velvet Chainsaw, x 31.2..33.0, z 24.9..26.1. Teal friend: looped lit antennae with dangling gems, big dark eyes, long braids with tassels, pink and lime stripe jumper. Lilac friend: faceted bubble helm of 12 lilac gems, big dark eyes, royal-blue collared jumper with a cream heart cut-out and a bead fringe. |
| 124 | Odd Orchid Logo (Astra) | name and logo pending a GPT Image rethink | Not modelled. The plinth plate reads "(new name)" as the placeholder. |
| 125 | Odd Orchid Scene Apparel (Astra) | keep as reference | Not modelled; the scene is a photographic composition of real-looking girls, so only the characters of #123 are used. The product itself stays open. |

Ledger rows for #123-125 (tab separated, same columns as `ledger.tsv`; the ledger itself belongs to the ledger seat, so these are only for the director to merge):

```
Products	123	Two friends in knits	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/06-plush-nursery-fashion/odd-orchid-apparel/odd-orchid-apparel_master.jpg		Keep the two characters. Explore placement near Velvet Chainsaw and fragrances.	keep	Odd Orchid (apparel; product open)	Keep the characters; placed in the scent row beside Velvet Chainsaw with a "(new name)" placeholder plate.	New name needed (GPT Image rethink).	
Products	124	Odd Orchid Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/odd-orchid/odd-orchid-logo.png		Choose a new name and revise the logo with GPT Image.	rework	Odd Orchid (apparel; product open)	Not modelled. Placeholder sign "(new name)" until the new name and logo exist.	New name and logo pending.	
Products	125	Odd Orchid Scene Apparel	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/odd-orchid/odd-orchid-scene-apparel.png		Keep #125 as reference. The product is still open.	reference	Odd Orchid (apparel; product open)	Keep as reference only. Not modelled.	Product still open.	
```

Note: the three Products rows have an empty button_rating (Products table has no button column filled) and no rating note.

## Flags for Steven

1. **#52 Rare Candy Spark Twist was not placed.** The verdict is keep (display, twist lid, triangle lined up with the logo), but it is a snack/drink product (`rare-candy-nectar`, zone S1 Nectar Arcade), and all packaged food and drink goes to Pantry Row. The display, twist lid and triangle idea should be developed in `art-products.mjs`.
2. **Jewelry vs charms in the Opal Atelier.** jewelry2 is also building in A1. The coordinates above are my full footprint. Static Bloom is ear-cuff-like, so if you want it with the jewelry cluster, move the whole block `// #39 Static Bloom` (x 32.0..34.2, z 31.3) and leave the rest.
3. **Charm row is behind the 1.6 m knit-rail island.** From cart eye height the island hides everything below about 1.7 m in the charm row, so the heroes (Charmstorm letters, Static Bloom dial, blinkcase charm) are raised to read over it. The Bohemian Blends plate hangs at h 3.1..4.3, above the line of sight on purpose. If the island is ever lowered, the charm row can come down with it.
4. **Split Grins logo is only visible from the Loop.** The theatre front sits in a sunken court below the Loop, so the logo was placed on the header block where it shows from the Loop level. If you want a logo at the door itself it needs a second plate under the lid.
5. **Odd Orchid sits in the scent row, not at the knit rail.** The apparel stock (Sorbet and Heart sweaters) lives on A1/I, the knit-rail island. I followed the note ("near Velvet Chainsaw and fragrances"); the sweaters on the rail are 3 m north of the pair.
6. **Velvet Chainsaw "earlier purse".** I read the earlier purse as Velvet Comet (the other velvet piece) and put the two cases side by side. If it meant a separate purse, say so.
7. **Bad Apple naming.** The product is still called Bad Apple while the fruit is invented. If you want the name changed to match, that is a naming call.
8. **Mondomold is south-west facing in a corner.** It is tucked in the nook so the 3.7 m conveyor aisle stays clear; the S3/W run itself (z 20.5..25.5, the original "Monster Maker" assortment) is 11 m south and is not changed.
9. Overlap checks were done by hand against `layout.json` items and the other seats' modules on this branch: no overlaps found. jewelry2's geometry was not on the branch, so it is unchecked.
10. All pieces are flat-colour primitives; the lettering plates are canvas textures (as in `art-products.mjs`). I did not run the grayscale pass.

## Shots

Before and after pairs: [A1 overview](curio/before_a1_overview.jpg) / [after](curio/after_a1_overview.jpg), [charm row](curio/before_a1_charm_row.jpg) / [after](curio/after_a1_charm_row.jpg), [scent row](curio/before_a1_scent_row.jpg) / [after](curio/after_a1_scent_row.jpg), [hanging plate](curio/before_a1_hanging_plate.jpg) / [after](curio/after_a1_hanging_plate.jpg), [Mondomold](curio/before_s3_mondomold.jpg) / [after](curio/after_s3_mondomold.jpg), [Sluice wide](curio/before_s3_wide.jpg) / [after](curio/after_s3_wide.jpg), [Split Grins logo](curio/before_l1_logo.jpg) / [after](curio/after_l1_logo.jpg).

Per-product close-ups (after only; there was nothing before): [#37](curio/after_p37_charmstorm.jpg), [#39](curio/after_p39_static_bloom.jpg), [#40](curio/after_p40_blinkcase.jpg), [#41](curio/after_p41_velvet_comet.jpg), [#43](curio/after_p43_chrome_fang.jpg), [#44](curio/after_p44_bad_apple.jpg), [#48](curio/after_p48_velvet_chainsaw.jpg), [#79](curio/after_p79_bohemian_blends.jpg), [#123](curio/after_p123_odd_orchid.jpg).

Checks: `node build.mjs` passes and a page load shows 0 errors.
