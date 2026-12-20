# Applied · Products seat (Art Room review, issue #45)

Scope: Products & Brands 1–16 and the café decisions in the Studio notes. Presentation only. The 3,629-row schedule, `stock.json`, `merch.py` and the 204 IDs / 690 units / 10,171 play money are untouched. Everything below is blockout in `docs/plans/park/spring-arcade/art-products.mjs` (called from `boh.mjs`). Plan metres: x east, z north, height above the floor. Level 0 floor is y 0.08, level 1 floor is y 6.08. Screenshots are small JPEGs in [`products/`](products/) (`before-*` is the scaffold at `0de97a3f`, `after-*` is this branch).

Food stays in food service. Everything here sits in **Star Post** (the snack checkout, level 0) or the **Sky Canteen** (level 1). Nothing was moved to the toy floor.

## Decisions applied

### 1 · Chromabyte, Products #7 (preferred) — platform display at Star Post

- **Already in the blockout:** Chromabyte (product id `crisps`, checkout 07) is one stock face on the lower deck of the 9 m cold wall S1/W at z 2.33, y 0.84. It was only a 142×185×65 mm box among forty. The `placement-schedule.tsv` row (S1/W, centre 832 mm, deck 840 mm) is the only place the product is named. `fittings.mjs`, `merch.py` and `stock.json` have no Chromabyte-specific geometry.
- **Placed:** a platform display at **(-9.0, 1.95)**, plinth 0.9 (x) × 1.3 (z), top slab at 0.78 m, facing west down the south aisle. It sits directly in front of the S1/W lower-deck end where the product is sold, with Quantum Cookies one deck above. The Site rock outcrop (x -9.7..-7.8, up to z 1.05) set the south limit, so the plinth starts at z 1.3.
  - Open cabinet underneath with twelve spare pouches in two rows (the "more stock below"), each with a cream logo bar and a red, green or gold window.
  - Violet glass slab with a lit rim and an under-glow. Large pouch on its south half: purple body, tricolour crisp window, cream "Chromabyte" wordmark, teal swoosh.
  - North half: a small grid disc carrying the sliced alien tuber. Trefoil cut face (magenta, green, gold lobes) toward the aisle, scaly magenta skin behind, three curling stalks ending in gold hex gems, a few crumbs.
  - Header board "Chromabyte / Tricolor crisps" at 2.7 m on two back posts, topped by a lit green, gold and magenta trefoil at 3.3–3.6 m so it reads down the whole south aisle.
- **Interpretation:** the image is a tuber lying on its side beside a pouch on a stepped purple glass plinth. I translated the stepped plinth to slab plus grid disc, and the sliced section to three overlapping lobes.
- **Screenshots:** [before wide](products/before-chromabyte-wide.jpg) · [after wide](products/after-chromabyte-wide.jpg) · [before close](products/before-chromabyte-close.jpg) · [after close](products/after-chromabyte-close.jpg) · [night](products/after-chromabyte-night.jpg)
- **The stock face in S1/W stays** (not a decision to remove it). The plinth screens its z 1.5–2.6 portion from the aisle. See the question for Steven about how far to go.

### 2 · Ghost Cream, Products #14 — kept in food service

- **Already in the blockout:** product `car-ghost` (Ghost Cream) is a 740 mm deck face on S1/W at z 6.73. The product list calls its fixture "frozen chest", Star Post. No chest existed in the geometry.
- **Placed:** a freezer chest at **(-9.55, 6.2)**, 0.9 × 2.0 × 0.8 m, white body with a lavender rim and kick, two sliding glass panes, and two lines of six white cups. Each cup wears a **spiral lid** (stacked alternating lavender discs plus a cone) so the lid mirrors the swirl underneath. Sign "Ghost Cream" on the west face.
- **Hanging cup** over the chest at y 3.0–4.2: a giant white cup with the dark-outline ghost, spiral lid and a lit lilac star, hung from the ceiling on a rod. It is the queue landmark.
- **Rule check:** Ghost Cream is in Star Post, the snack area, per the review ("stock in the snack area freezer").
- **Screenshots:** [before chest](products/before-ghost-cream-chest.jpg) · [after chest](products/after-ghost-cream-chest.jpg) · [before cup](products/before-ghost-cream-cup.jpg) · [after cup](products/after-ghost-cream-cup.jpg)

### 3 · The rule: food in food service

Checked every `stock` row in `placement-schedule.tsv` (204 products) by `new_zone`.

- **Food zones:** S1 Star Post has 38 snack, drink and frozen items and L4 Sky Canteen has 25 menu items. Together they hold all 63 clearly edible products. Chromabyte, Ghost Cream, Bloom Tonic Bud and Blush, Quantum Cookies and Sunpogo are in S1. Icespore, Jelly Milk, Fireroot, Bluebellion, Citralore and Embercup are in L4.
- **No clearly edible product is on the toy floor.** Edible-sounding names on toy floors are toys by their rationale text: Bramblepop and Asphalt Jelly (S6 soft course), Phantom Picnic (A3 pillow forts), Flipstone Kitchen and Map Flask & Mug (A4 camp gear), Parasite Picnic (L1 curio packs).
- **One ambiguous group, flagged below:** Cobalt Straw, Fuchsia Sip and Lime Loop (SipZip, S7 Tideworks).
- **Overlap to note:** Bluebellion and Citralore are scheduled at **L4** (Sky Canteen menu wall, "spoon" items), but the review says to put Bluebellion near Quantum Cookies, which is at **S1**. Both are food service, so I showed the pair as a billboard over Quantum Cookies without changing the schedule (below).

### 4 · Café and snack designs shown in context

| Design | Verdict applied | Where (plan metres) | What was already there | Screenshots |
|---|---|---|---|---|
| **Icespore** Products #16 (preferred) | Customer-area slush machine. Handle, reservoir, logo and branded cup kept. Logo and slush glow. | Sky Canteen, north end of the L4/W menu wall, counter **(-19.95, 11.0)**, faces east. 1.3× showpiece scale | `L4` menu wall already lists "Icespore Slush"; no machine | [before](products/before-icespore.jpg) · [after](products/after-icespore.jpg) · [night](products/after-icespore-night.jpg) |
| **Bloom Tonic** Products #2 (rework) | Everyday grab-and-go bottle, petals visible in the drink, rows of bottles at the café | Sky Canteen "Grab & go" cooler on the north wall, **x -18.7..-15.2, z 11.05..11.85**, top two shelves, 14 bottles each | Two Bloom Tonic faces in the S1/W cold wall only | [before](products/before-cooler.jpg) · [after](products/after-cooler.jpg) |
| **Fireroot** Products #12–13 (rework) | Clear tub of red kimchi-like strips, plastic lid, kraft cardboard sleeve | Same cooler, middle shelf, 12 tubs | L4 menu wall "Fireroot Fire Ribbons" face | same as above |
| **Bluebellion** Products #4 (middle jar, bolt seal) and **Citralore** #9 (jar kept) | Jam pair as separate brands, near Quantum Cookies | Billboard shelf on top of the S1/W cold wall **x -7.55, z 2.15 and 3.65, y 2.2–2.9**, oversized jars facing west: blue-violet jar with a lit lightning-bolt seal, amber jar with clip lid and teal peel mark, "Jam shelf" board behind | Bluebellion and Citralore appear only as L4 menu faces | [before](products/before-jam-billboard.jpg) · [after](products/after-jam-billboard.jpg) |
| **Jelly Milk** Studio #85 (keep), #28 (Awesome) | Dessert on the café menu, distinct from the blue drink | Sky Canteen dessert cart **(-17.2, 0.9)** with five clear pudding cups and red heart gummies, east-facing "Jelly Milk" sign | `L4/E` kiosk lists the Jelly Milk faces; no dessert display | [before](products/before-jelly-dailypour.jpg) · [after](products/after-jelly-dailypour.jpg) |
| **Daily Pour** Studio #25/#76, Products #11 | Right-hand cup shape from #11 paired with the blue drink. No "coffee" in the name | Sky Canteen south end of the menu wall, stand **(-19.9, 0.85)**: speckled blue torus base, cobalt bowl, cream pour, sign "Daily Pour" | Nothing | same as the Jelly Milk shot |

Wide context: [before](products/before-canteen-wide.jpg) · [after](products/after-canteen-wide.jpg).

## Variant tracker, Products 1–16

Each image is tracked separately: **keep** (use as chosen), **salvage** (take named parts only), **rework** (direction accepted, art to be redone), **rejected** (retired or not selected). Originals are preserved. Nothing was deleted or overwritten.

| # | Image | Keep | Salvage | Rework | Rejected |
|---|---|---|---|---|---|
| 1 | Bloom Tonic (Neon kiosk) | | | | Rejected by Steven |
| 2 | Bloom Tonic Pack | | | Grab-and-go bottle with visible petals and flowers in the drink, rows of bottles at the café | |
| 3 | Bluebellion flakes (Neon kiosk) | | | | **Unclear.** No verdict recorded for #3 alone. Not used. Flag below |
| 4 | Bluebellion Flakes | The middle option, with its lightning-bolt tamper seal | | | |
| 5 | Bluebellion Spread | | | | Rejected by Steven |
| 6 | Chromabyte (face) | | | | Rejected by Steven |
| 7 | Chromabyte (pouch) | Preferred reference for product, package and retail display | | | |
| 8 | Chromabyte Pack | | | | Retired ("retire the old #8 reference") |
| 9 | Citralore (kiosk) | The jar | | Refine the logo | |
| 10 | Citralore Pack | | | | Retired |
| 11 | Daily Pour Scene | | The right-hand cup shape | Pair that shape with the newer blue alien drink. Keep "coffee" out of the name | The scene around it, and the barista photograph (a human, so it cannot enter new art) |
| 12 | Fireroot pickles (Neon kiosk) | Plastic lid, outer cardboard sleeve | | Show red kimchi-like contents through the tub. Refine the logo. Make the packaging more alien | |
| 13 | Fireroot Pack | Plastic lid, outer cardboard sleeve | | Same as #12 | |
| 14 | Ghost Cream (kiosk) | Favoured. Simple white packaging and the ghost | | Add a spiral lid that mirrors the ice cream underneath | |
| 15 | Ghost Cream Pack | | | | Not selected ("favor #14"). Not an explicit trash |
| 16 | Icespore (crushed ice) | Preferred machine: handle, reservoir, logo, branded cups | | Make the logo and the dispensed slush glow | |

## Flagged for Steven

1. **#3 Bluebellion flakes (Neon).** No spoken verdict for #3 itself. I left it unused and worked from #4.
2. **#4 "middle option".** #4 shows a small jar, a larger bolt-sealed jar, and a pill-shaped sticker. I read "middle" as the larger bolt-sealed jar. If you meant the small jar or the sticker, the billboard jar should change.
3. **#12 vs #13 Fireroot.** Both get the same note, but #12 carries a flame-and-root mark on the sleeve and #13 a small icon row with a different wordmark. I built the shared tub, lid and sleeve and did not choose a logo.
4. **#15 Ghost Cream Pack** is "not favoured" rather than trashed. I treated it as set aside. Confirm.
5. **#11 Daily Pour.** The note says to pair the right-hand cup with the newer blue drink, but #11 does not say which drink is "newer". I used the cobalt bowl from Studio #25/#76. The cup shape itself is a blue speckled torus stand with a bowl, which I read as the pairing. #76 was also called "too distant in the frame" with no earlier note.
6. **Chromabyte wall face.** I kept the S1/W stock pack and put the platform in front of the same spot, so the lower-deck face is partly screened. The shelf stock count is unchanged. Should the wall face stay as the checkout pick position, or move onto the platform plinth?
7. **Bluebellion and Citralore locations.** The review says "near Quantum Cookies" (S1). The schedule keeps them on the L4 menu wall. I did not touch the schedule. Choose one home. The billboard is a display shelf only.
8. **SipZip (S7 Tideworks).** Cobalt Straw, Fuchsia Sip and Lime Loop could be read as drinks. The Tideworks text treats the blue SipZip alien as a water toy with a drink prop, so I left them on the toy floor. Confirm, because Studio #75, #92 and #93 were all kept.
9. **Not shown.** Embercup #86 ("Spice Enhanced Cocoa", no placement stated), Melt House #84 (version rejected, no replacement chosen) and Sprout Riot #29 (Trash on the button, "keep in food service" in the note) have no clear placement. The employee-area Icespore beside the tea dispenser (Studio #74) belongs to the crew seat, not this one.
10. **Chromabyte and the Site rock.** The rock outcrop intrudes into Star Post's south-east corner, so the platform sits 0.65 m north of where I first placed it. If the rock should retreat, the platform can move to the corner.
