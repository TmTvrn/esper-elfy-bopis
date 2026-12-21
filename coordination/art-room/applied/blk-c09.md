# C09 impulse rack audit (seat c09)

The 20-slot impulse rack is S1/W at Star Post (checkout.tsv slots 01-20, decks A/B upper and lower). The six sample exclusions are the unfilled "New" slots 04, 05, 14, 15, 19 and 20 (merch.py asserts the sample post slots as 10, 16-20 after its slot remapping; stock.json lists them as sample/04, 05, 14, 15, 19, 20, n=0). Cold storage (chilled drinks, frozen chest, Void variants) is already separate in checkout.tsv and OPS reserve; nothing to change.

Findings
- One-offs and category grouping live in stock data, which this seat may not edit. S1/W is hidden behind the Comet capsule wall, so no impulse stock is visible there. Handoff only.
- Most visible problem: the S1/E quick-grab tower (x -10.3..-9.7, z 2.5..3.5) faces its two demo boxes east toward the capsule wall, so from the till lanes it read as a bare orange frame.

Fix (art-starpost.mjs only): west-face plum back panel, three lit ledges with four abstract packs each, one category per row (sweets pink, mints teal, chews amber), and a "Quick grabs" header. Decor only: stock, fittings.mjs, footprints unchanged.

Shots: blk-c09/*-before.jpg and *-after.jpg (queue-standing, queue-cart, north-side, north-side-cart, lane-standing, lane-cart); tower-west-after.jpg is a closer after.
