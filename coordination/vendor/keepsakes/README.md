# Nine Worlds

At Little Wild, a coiled seed hangs over a tiny anvil. Press the crank to hear its note and collect the first piece of a tune. Each medal opens a story about a place hidden in the shop.

## In the store

[Start at the Spring Seed press](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=keepsake) or open the Explore guide with **Shift + Q** and search **Spring Seed**.

1. Aim at the crank and press **E** or tap the action prompt. The die strikes the metal and your book opens.
2. Choose an empty pocket. Read the hint or select **Visit** to go straight there. Use the little book on any press to check the collection again.
3. Stamp all nine, then choose **Play the nine notes**. Each press awards its medal only once per visit. Repeating a stroke is free, and leaves the shopping basket alone.

[All nine presses](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/keepsake-nine.webp) · [Book catch](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/keepsake-book.webp) · [Finished collection](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/keepsake-open.webp)

## Table edition

Build a private, single-file matching game from the repository root.

```sh
node coordination/vendor/keepsakes/build.mjs /tmp/Nine-Worlds.html
```

Open the HTML in a browser. Turn sound on to hear the medals. Match each landscape to a piece in the tray with a tap or the number keys **1–9**, read the story, then choose **Next world**. Left and right arrows browse collected stories. Reload for a fresh game. The page embeds both printed sheets and works offline.

To reprint after an art change, run `node tools/keepsake-print.mjs` and `node tools/keepsake-scenes.mjs` from `art-source/shelf-atlas/display-lab` with the original art fetched through Git LFS.
