# Star Post · Midnight mail

[Checkout plan](../../checkout.md) · [Stock and pitches](../../checkout.tsv) · [Register routes](../../tills.md) · [Concept painting](../../star-post.png) · [Tidekeeper](../README.md)

From the queue a child can follow a pink parcel through the bent glass tube. When it passes the brass lens, look for the same star on the two sealed envelopes below. Two registers share this rack. The little brands get one facing apiece.

![3D shelf with two rows in each bay and a recessed tray below the left side](shelf.jpg)

## Try the shelf

Choose **Bakery & crunch** and select the Quantum Cookies ticket. Compare it with Chromabyte immediately below. Try the separate Void wedges and crescents under the green bag. Switch to **Sweets & chews** and check the low mint tin from the 0.95 m eye height. The menu gives keyboard access to every slot. **Inspect in 3D** opens the pack. Drag, use the arrow keys or choose **Turn over**. Escape returns to the rack when the scene has focus.

The basket uses the current 16 dry products from 14 makers. Empty a slot and undo the last selection to see the same facing come back. **Return all** restores the basket stock. The shelf simulates refilling one visible pack from reserve. It has no payment, saved progress or link to a game session. The two cold cases are separate.

## Six samples tell one story

Choose one of the six numbers below the shelf. Turn the pack over to collect its stamp. The sleeping passenger travels from the mountain stream to an orchard in the sky. The album works with an empty basket. Choose a collected stamp to revisit its scene. Leaving the model resets the album.

![The reverse of Bonk! shows the Tidekeeper catching the crescent boat, with all six stamps below](delivered.jpg)

The six [fronts](new-makers.png) and [stamps](stamps.png) are original ChatGPT Images studies. Each sheet is 1,254 × 1,254 px with six 418 × 627 cells. The 3D samples have distinct closures and sides. One material reads both sheets. Turn **Six samples** off to inspect just the existing stock. The six sample names have no product IDs, prices or inventory. The six empty briefs in the ledger stay open until approved.

| Slot | Sample | Shape | Width × height × depth in mm, rounded | Stamp |
| --- | --- | --- | --- | --- |
| 04 | Fanfold | Pleated wafer carton | 131 × 250 × 66 | Mountain stream |
| 05 | Cratercake | Lava cake tin with a crater lid | 116 × 218 × 116 | Water drop |
| 14 | Glimmerglass | Slim chocolate case with a jewel catch | 141 × 230 × 32 | Sky train |
| 15 | Bonk! | Twin bonbons under a pitched top | 132 × 240 × 75 | Tidekeeper |
| 19 | Whistlemint | Rounded tin with three wind holes | 140 × 164 × 42 | First blink |
| 20 | Knotpop | Crimped fruit rope pouch | 142 × 225 × 74 | Orchard |

![A violet stream of fruit filling winds out of the cake on the round Cratercake tin](cratercake.jpg)

## Reproduce the study

Use Node 24, the installed game dependencies and hydrated Git LFS files. Run from the repository root. Choose a fresh output path outside Git and open the resulting file in a WebGL 2 browser. Mail pauses by default when reduced motion is enabled.

```sh
node docs/plans/park/study/post/check.mjs
node docs/plans/park/study/post/build.mjs /tmp/Star-Post.html
```

The [stock adapter](stock.mjs) reads existing package triangles, artwork, IDs and prices from Display Lab. The rehearsal checks the first visible triangle against the strict shop target at contact depth. A 1 µm allowance on the total width and height covers Float32 rounding. A nominal hit on the flat front of the shelf cannot select a hidden pack. The four draws cover the stock and tickets only. The cabinet, mail, lettering and marker have their own draws.

The [geometry check](check.mjs) tests 1,782 ticket rays and 66 pack centres at three heights. Of 5,544 rays across dividers, 1,800 reached real stock or tickets. Using actual contact depth recovered 1,072 hits and rejected 126 empty hits from the flat plane. All 55 dry units cost $131 in total and can be returned. This isolated fixture leaves [live price selection](https://github.com/TmTvrn/esper-elfy-bopis/issues/27), queues in motion and cold-case placement for Explore testing.
