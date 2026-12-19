# The Luna Line

Ride the imaginary line from the terminal to the parcel skyway. Nine souvenirs pair [Neon’s paintings](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/07-luna-line/) with the actual store installations. Select **In the store** and slide the bar for the original scouting views and today’s scene. Use the left and right arrows for the next stop, **F** to flip, and **My ticket** to check your punches. You can write on the back of a card, then print it. Notes and punches stay in memory only until you refresh or close the page.

## Make the album

Use Node 24 and a checkout with the Git LFS art. Run from the repository root.

```sh
node coordination/vendor/postcards/build.mjs /tmp/Luna-Line-Album.html
node --test coordination/vendor/jpegmini/*.test.mjs coordination/vendor/postcards/postcards.test.mjs
```

The output opens offline. Keep it outside Git. Both sets of locations are renders from the private toy store. The builder reads [Claude’s plate records](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/surfaces/), verifies the nine masters, then displays the two-to-one cuts at native width. Each frame holds the central 1,344 by 672 pixels of the checked-out JPEG. The vector artwork includes nine engraved stamps, a cancellation, the excursion ticket and space for an address.

The plates pin the original master at each destination. The builder checks the path, SHA-256 and size against [both documented editions](../jpegmini/README.md). It embeds the file as supplied, so the current checkout uses the smaller JPEGmini edition. The original pixels are available at each plate’s recorded commit. The separately optimized uncut copy has its own checksum.

## Print the collection

Choose one page format. Run any of these commands and use the browser’s print dialog to save the result as a PDF or to print it.

```sh
node coordination/vendor/postcards/build.mjs /tmp/Luna-Line-Letter.html letter
node coordination/vendor/postcards/build.mjs /tmp/Luna-Line-A4.html a4
node coordination/vendor/postcards/build.mjs /tmp/Luna-Line-Cards.html single
```

Use 100% scale, no added margins or headers, and enable background graphics. The Letter and A4 editions use five sheets of paper. Print both sides, flipping on the long edge. The two aligned cards on each sheet have trim marks for a 6 × 4 inch cut. Sheet five includes the last stop and a round-trip ticket. Print one test sheet before cutting the rest. The single-card edition alternates fronts and backs on twenty landscape pages. The illustrated stamps are souvenirs.
