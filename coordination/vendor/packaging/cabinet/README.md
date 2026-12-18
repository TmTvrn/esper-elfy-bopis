# Cabinet 13 · the four display packs

[Visit the rack](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=grins) or [stand at Mab’s window](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=milktooth). Start on the centerline. Count the red shoes. Move about 43 cm to one side and look again.

| Shelf | Standing | In the cart |
|---|---|---|
| Three formed blisters | ![Mab and her neighbors](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/blister-stand.webp) | ![Looking up from the cart](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/blister-cart.webp) |
| Window carton | ![Upper edge of the window from the aisle](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/devoura-stand.webp) | ![Face behind the clear panel](../../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/devoura-cart.webp) |

The [first study](../../../../art-source/shelf-atlas/display-lab/studies/astra/fit-review/README.md) compares the same figure in a blister and window carton. Its matched front and profile views establish the toy’s proportions. The three higher samples now use formed blisters. The lower sample uses the carton with a 430 × 470 opening. These are game measurements in millimeters. A manufacturing die would also require material thickness, draft, assembly and drop testing.

| Fitted figure | Depth | Tightest projected clearance to the mark | Position |
|---|---:|---:|---|
| [Mab Milktooth](mab-placement.json) | 176.34 | 8.06 | Upper left |
| [Hushlurk](hushlurk-placement.json) | 318.23 | 67.09 | Upper left |
| [Tallowgob](tallowgob-placement.json) | 290.86 | 97.85 | Vertical, right edge |
| [Madame Devoura](madame-devoura-placement.json) | 425 | 9.06 | Centered over the window |

The [fourth print layout](../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits/split-grins/v4/) matches [Local Astra’s dielines](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/pack-fit/). Hushlurk and Tallowgob need additional depth at the installed size. Each record above contains both the sculpted edition and its original Loop alternative. The game chooses the correct mold after it loads the toy. Front artwork and raised nameplates stay in the same places. Use `&cast=original` for the alternate edition.

Run `node tools/grins-fit-print.mjs` in the Display Lab to rebuild the ink sheet and die data. Run `node --test tools/grins-display.test.mjs` for the fit, optical reveal and sightline checks. The sightlines use eyes at 950, 1620 and 1650 mm and both ways of measuring 1400 mm, from the printed card or from the nearest surface.
