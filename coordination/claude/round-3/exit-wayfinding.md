# EXIT and the two-way entry at 45480f9

Reviewer 2 (visitor trip).

- **Build:** `codex/wonder-shift` at 45480f9, served on port 5206.
- **Patch test:** my own detached worktree, `/tmp/claude-0/s/188646723268/scratchpad/exitwt`, served on port 5207. I stopped the server afterwards; the worktree is left in place for the diff.
- **Captures:** 1280 × 720 in `/tmp/claude-0/s/188646723268/scratchpad/r6/`. `u-*` is 45480f9, `p-*` is the first patch (rotated blade sign) and `q-*` is the final patch. Each is HUD-hidden, in color (`-c`) and through the lab grayscale filter (`-g`).
- **Measurements:** cap heights are measured on 720p frames, × 1.5 for 1080p. Gray contrast is sRGB-linear luminance from the grayscale captures.

## 1. Entry recheck at 45480f9

| Element | From the door (spawn) | From the wheel (0, 14), looking back | From the till exit (−7.65, 4.0), looking at the door |
|---|---|---|---|
| CHECKOUT / LANTERN LIFT tickets | Yes. Cap about 16 px (24 at 1080p), gray about 11:1 (`u-ui-spawn.png`). | **Blank backs:** navy boxes with pins and no text (`u-wheel-eye-c.png`) | Not in view |
| EXIT | None | **None.** The door marquee reads "B O P I S ✦ THE STATION", cap about 11 px, gray 7.4:1. | None. The same marquee is legible at this angle (`u-till2-eye-c.png`) but says nothing about leaving. |
| Floor arrows | Yes. Grape discs on teal: **2.4:1** in gray (rendered #633183 on #169282). | Yes, around the compass | — |
| Floor pins (violet) | Not used for entry wayfinding | — | — |

All unchanged since eba82d8.

**830601c, the compact HUD, changes what a first-time visitor is told.**

- The old bottom strip listed **O Lift · U Pickup · Q Checkout · X Snacks · 0 Shoppers** at all times.
- The new strip shows only `01 ▲ The Station · G Displays · Tab Map · ? Keys` (`u-ui-spawn.png`, `visitor-help.js:24-27`).
- Checkout, lift, pickup and snacks now appear only after **?** opens the guide (`visitor-help.js:3-21`), or on the Tab map.
- So in-world signs now carry all the service wayfinding, and EXIT has none.
- **[P]** Add `<kbd>Q</kbd> Checkout` to the compact strip, or add a sentence to the Explore start brief.

## 2. The smallest EXIT fix: three edits in two files

| Change | file:line (45480f9) | Before | After |
|---|---|---|---|
| Door marquee becomes EXIT | `signs.js:26`: `marquee(0,3.47,.41,0,6,.92,…)`, centre (0, 3.47, 0.41), facing +z, 6.0 × 0.92 m | "B O P I S ✦ THE STATION", ink #261e4b with gold #ffcb56 | **"EXIT ✦ LUNA LINE"**, jade #087b81 with paper #fff3d4 (the same jade as the checkout's EXIT at `checkout.js:73`) |
| Ticket backs | `bolt.js:23` (front label). New line after it, at z + 0.066, ry 0. | Blank | **"↙ CHECKOUT"** and **"LANTERN LIFT ↘"**, navy #21173f with paper #fff4cc. From the wheel, each destination is nearer and to the outside of its ticket. |
| Floor arrow discs | `bolt.js:47`: disc; `bolt.js:52`: chevrons | Disc grape **#643699**, chevrons paper #fff4cc | Disc paper **#fff4cc**, chevrons grape **#643699** |

**Why not a new sign.**

- I first tried a separate blade sign at (0, 4.15, 1.3), turned −35° toward the tills, 2.4 × 0.62 m (`p-wheel-eye-c.png`).
- From the wheel it sat in front of the old marquee and read at only about 6 px.
- The existing 6 m door marquee already faces the compass. The till-exit view shows it at about 55° off-axis, where it is still legible (`q-till2-eye-c.png`).
- So replacing the text serves both viewpoints with no new geometry.
- The building identity "BOPIS" stays on the street façade: "THE WONDER WHEEL" marquee and the BOPIS letters.

**Measured with the patch** (`q-*`, final; `p-in0-eye-*` for the floor arrows):

| Item | View | Cap height, 720p → 1080p | Gray contrast |
|---|---|---|---|
| EXIT marquee | wheel (0, 14), 13.6 m away (`q-wheel-eye-g.png`) | about 13 → **20 px** | **4.7:1** (rendered) |
| EXIT marquee | till exit (−7.65, 4.0), about 8 m, oblique (`q-till2-eye-c.png`) | about 35 → **52 px** (skewed) | ≥ 4.5:1 |
| Ticket backs | wheel, about 9 m (`q-wheel-eye-g.png`) | about 7 → **10 px**, small but legible at 1080p | **9.9:1** |
| Floor disc against floor | door (`p-in0-eye-g.png`) | — | 2.4:1 → **3.0:1** (rendered #fbe1af on #169282); 3.5:1 by design hex |
| Chevron against disc | door | — | 7.3:1 (it was 7.7:1) |

**Checks.**

- `node --test tools/*.test.mjs` in the patched worktree: **317/318**, the same as unpatched 45480f9. The one failure needs the private atlas photos, which are not in Git.
- From outside at (0, −8), the tickets stay visible through the door with the patch (`p-out-eye-c.png`).
- No test asserts the old marquee text.

```diff
--- a/art-source/shelf-atlas/display-lab/floor/bolt.js
+++ b/art-source/shelf-atlas/display-lab/floor/bolt.js
@@ -21,6 +21,8 @@ function junction({put,label}){
     label(side<0?'CHECKOUT':'LANTERN LIFT',x,y,z-.066,pi,1.315,.335,navy,paper)
+    // Seen from the wheel, both destinations lie nearer and to the outside.
+    label(side<0?'↙  CHECKOUT':'LANTERN LIFT  ↘',x,y,z+.066,0,1.315,.335,navy,paper)
@@ -44,12 +46,12 @@ function junction({put,label}){
       put('rod',u*side,.003,v,.674,.006,.674,brass)
-      put('rod',u*side,.008,v,.613,.005,.613,grape)
+      put('rod',u*side,.008,v,.613,.005,.613,paper)
@@
-          .346,.006,.095,paper,0,angle+k*.779)
+          .346,.006,.095,grape,0,angle+k*.779)
--- a/art-source/shelf-atlas/display-lab/floor/signs.js
+++ b/art-source/shelf-atlas/display-lab/floor/signs.js
@@ -23,7 +23,8 @@ function routeSigns() {
-  marquee(0,3.47,.41,0,6,.92,'B O P I S    ✦    THE STATION',ink,gold)
+  // Inside face of the doors: the only EXIT seen from the compass and the tills.
+  marquee(0,3.47,.41,0,6,.92,'EXIT    ✦    LUNA LINE','#087b81',paper)
```

The full patch, with all context, is in `/tmp/claude-0/s/188646723268/scratchpad/exit.patch`.

**[P] Optional.** To make the ticket backs larger than 10 px at 1080p, widen the back labels to 1.45 m. Alternatively, drop the arrow glyph and put it on a second diamond pin on the back.

## 3. Star Post clerks and the new topper (`?shot=post`, `r6/s-post.png`, `s-post-cart.png`)

- **The clerks (paper Folds) are not in frame.**
  - The camera at (−6.15, 1.59, 7.18) looks across the back of the counter.
  - It sees the queue carts (a goggled Vellu and Pellune), the "← EXIT / LUNA LINE / STAR POST" back panel and the parcel crest.
  - The Folds are behind the panel.
- **The curling-receipt topper is cropped** at the top edge: only "STAR POST" and "CHE…" show.
- **[P]** Re-aim `post` at about `to:[-8.78,1.9,8.87]` to lift the view and catch the topper. Add a `postFront` view from (−9.6, 1.4, 11.5) looking −z so the clerks face camera.
- Vellu with goggles reads as a frog or monkey child here. Pellune's upright loops still read as rabbit ears (see entry-legibility.md).

## 4. Side note: walking through the exit traffic (Explore, shoppers on)

- On 45480f9, walking west along z 3.2 from the door, I was held at **(−2.6, 3.2)**. No solid is there; the solver shows a clear 7.7 m path.
- The hold is the outbound cart stream on z 2.62: `avoidShoppers` blocks within 0.999 m of a cart.
- Families heading to pickup or the tills from the door walk head-on into that stream.
- **[P]** Move the outbound waypoint `[-1.13, 2.62]` to z ≈ 1.9 (`shopper-route.js`, `north[0..1]`), or route pedestrians at z ≥ 3.7.

## Remote

At the end of this run, `codex/wonder-shift` is at **88d77d8**, past 45480f9.

## Codex exit at dd5a7ae compared with our patch

Commit c8f3e32, served on port 5211. Captures are in `/tmp/claude-0/s/188646723268/scratchpad/r8/`: `s-exit*.png`, `s-post_eye_cart.png` and `x-{in0,till}-eye-{c,g}.png`.

| Item | Our patch (5638632) | dd5a7ae (c8f3e32) | Measured at dd5a7ae |
|---|---|---|---|
| Door marquee | "EXIT ✦ LUNA LINE", jade on paper | **Identical** (`signs.js:26`) | From the wheel (new `?shot=exit`, (0, 14.69)): cap about 12 px at 720p, **about 18 px at 1080p**, gray **4.75:1**. From the till exit (−7.65, 4.0): about 35 → **52 px** (`x-till-eye-c.png`). |
| Ticket backs | "↙ CHECKOUT", "LANTERN LIFT ↘": text with arrows, 1.315 × 0.335 m | **Better.** Both faces print the name on wider 1.742 m tickets with 1.537 × 0.366 m labels. Lit bulbs on both faces. The arrow is a **pin on the back** that points down and outward. | CHECKOUT back about 9 px (**about 14 px at 1080p**), gray **10.8:1**. LIFT back about 7–9 px, **9.6:1**. Both larger than ours (10 px at 1080p). |
| Floor arrows | Paper disc with grape chevrons | **Identical** (`bolt.js`) | Disc against floor **3.02:1**, chevron against disc about 7.5:1 (`x-in0-eye-c.png`) |
| `?shot=post` | Re-aim proposed | **Done.** `post` now starts at (−7.61, 1.61, 12.84). It shows both paper clerks with their faces, the STAR POST CHECKOUT topper with its receipt curls, and the 01 EXPRESS and 02 FAMILY badges (`s-post_eye_cart.png`). | — |
| `?shot=exit` | — | New view from the compass back to the door | — |

**Covered:** everything in exit.patch, plus larger ticket backs and the post view. **Still missing (minor):**

- The floor disc contrast only just clears 3:1. A darker floor ring around each disc would add margin.
- The compact HUD still does not say "Q Checkout".
- From outside at (0, −8), the tickets are still only about 6 px.

None of these needs exit.patch, so **I am not rebasing it**. It no longer applies at dd5a7ae because the same lines have already landed.
