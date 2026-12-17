# Wonder Wheel · round 2 · visibility (Claude reviewer 4)

Base `69fef82` on `claude/wonder-review-2`. Paths are relative to `art-source/shelf-atlas/display-lab/floor/`. **Verified** means read in code or seen in a capture made for this review. **Proposal** means an untested suggestion. All captures are 1280×720 SwiftShader stills from the shared lab server. Named shots use `&eye=cart` (0.95 m, `shot-framing.js:5`). Hand inspection was captured in Explore: click **Explore store**, then press **E**. Gray for the hand views was computed with Rec. 709 luma, which matches CSS `grayscale(1)`. Captures are in `/tmp/claude-0/s/188646723268/scratchpad/r2/vis-*.png`. They are not committed.

## (a) Mab Milktooth and Hushlurk, original vs `&cast=neon`

**Verified mechanics.** `collectibles.js:58-65` swaps geometry and material for `mab_milktooth` and `seam_stalker` only. The shelf box, the stage hero (`cabinet-wall.js:156-157`) and the in-hand inspection all take the swap, so shelf and hand always agree. Both figures sit in Split Grins slots, and the inside of each slot is teal `#137575` (`cabinet-wall.js:7, 48`).

Views:
- Shelf: `?shot=cabinet&eye=cart[&cast=neon][&look=gray]`. In Explore this is x −25.6, z 40.5, yaw 162° for Mab and 170° for Hushlurk.
- Aisle: `?shot=signalAisle&eye=cart…`, from x −27.3, z 34 (Loop), yaw 165°, about 12 m from the cabinet.
- Hand: `?visit=cabinet&toy=mab_milktooth|seam_stalker[&cast=neon]`, then Explore store, then E.

Measured gray values in the middle-row slot of `?shot=cabinet&eye=cart&look=gray` (0–255). This is **verified**:

| Slot | Original mean / SD | Neon mean / SD | Teal slot back |
|---|---|---|---|
| Hushlurk | 75 / 33 | **67 / 25** | 75 |
| Mab | 90 / 65 | **81 / 52** | 75 |

### Mab Milktooth (Gallery 698), reference `casting/refs/mab_milktooth.jpg`

| | Original | Neon study |
|---|---|---|
| Hand, color | Pink eyelid rings, pale irises with dash pupils, a jagged wedge seam, expressive hands and the bent knit leg. Closest to the reference pose. | The seam is a cleaner continuous slit with even teeth. Larger green irises with dark round pupils. The eyelid rings are mostly gone, the hands are smaller and the leg is straight. The dress is a stronger yellow and the tooth net bag reads as a checker. |
| Hand, gray | The seam is the darkest mark on a pale head, so it reads strongly. Pale lid rings make the eyes read as rings. | The eyes read as dark donuts, which is good. The head and dress fall to mid-gray, so the figure is flatter overall. |
| Shelf at cart height | The wide dark seam wedge reads diagonally across the head at about 4 m. The pale dress separates from the teal. | The seam is thinner and only just reads. The eyes show as green dots in color. In gray the dress merges with the slot back (SD 65 → 52). |
| Aisle (12 m) | Only the pale head and arms read on the stage. The seam is lost in both versions. | The same, but the body is dimmer in gray. |

**Verdict (verified): keep the original on the shelf for now. The neon study is better only at hand distance, and only for the slit topology.** On Codex's notes: I **agree** with restoring the eyelid rings, small pupils, expressive hands and bent leg. I **partly disagree** with "keep the clearer seam". The neon seam is cleaner in hand, but at shelf distance the original's wider dark wedge carries her identity better. Proposal: keep the neon slit topology but make it about 1.5× wider with a darker inner shadow, and bring the dress back toward the original cream so the body reaches a value of 90 or more against the slot.

### Hushlurk (`seam_stalker`, Gallery 17), reference `casting/refs/seam_stalker.jpg`

| | Original | Neon study |
|---|---|---|
| Hand, color | Flat-shaded tan and rust facets. **There are no eyes**, which is a clear departure from the reference. The vertical mouth of teeth reads. | Mottled ochre and rust texture, **two black eyes** beside the seam, a shroud with a red hem and red-tipped claws. Much closer to the reference. |
| Hand, gray | Pale, high-contrast facets. A strong silhouette. | The face reads (dark eyes, pale teeth). The shroud and body go dark. |
| Shelf at cart height | The pale body and stalk read against the teal back. | **The body is darker than the slot back (67 vs 75).** In gray only the head disc survives. The legs and shroud dissolve. |

**Verdict (verified): adopt the neon Hushlurk for identity, but not at its current value.** On Codex's notes: I **agree** with continuing to test the silhouette and broadening the claws. At shelf distance the 16 vs 17 teeth both read as one dotted line, so that comparison is a hand-distance detail. Codex misses the value problem: the study's albedo is lower than the original's, and it sits on a mid-value teal. That is fix 1 below.

## (b) The five bays flagged in round 1, at cart height in gray

Views: `?shot=bayNN&eye=cart&look=gray`. Eye positions come from `plan.js:47` (`viewPoint`, 4.1 m). All five bays face yaw 90° on the west row or −90° on the east row. Codex added a violet pin to every plate (`department-signs.js:257-261`, `#7042c1` with a paper rim) and new reliefs for six pairs (`eb6f42c`). Below, "Logo" means a brand logo of the bay's own.

| Bay | Eye (x, z, yaw) | Logo | Gray at cart height (verified) | Status |
|---|---|---|---|---|
| 07 Mini Worlds ◆ | −23.15, 10.80, 90° | none | The mast number and title read. Everything below the mast is mid-gray. The **Tiny Batch** logo next door (`studio-shelves.js:112`, 2.28 m wide) is still the brightest object in the frame. | **Not fixed.** Fix 3 |
| 11 Handhelds ● | −24.14, 11.50, 90° | none | The console relief and the two charm-pet cases read pale on dark. The back counter is a light panel close to the floor value. | **Not fixed** (no logo). The sign is readable. |
| 12 Electronics ● | 24.20, 31.80, −90° | none | The mast is now unique, because 34 moved to `pixel` (`department-signs.js:23`). The Moon Watch and Radar Run cases give two pale-on-dark peaks. | **Partly fixed.** The duplicate is gone but there is still no brand. |
| 21 Discovery Lab ▲ | −23.15, 12.50, 90° | none | The new waterwheel relief (`department-signs.js:71-80`) reads as a pale starburst and differs from 16. The **Bubbleform** logo and the Bubble Boat endcap in the left foreground are still louder. | **Partly fixed.** The duplicate is gone. The endcap still owns the foreground. |
| 24 Studio Arcade ● | −23.15, 29.40, 90° | none | The joystick relief and three small heroes read. The **Pocket Arcade** neon logo on the right is still the brightest element. | **Not fixed** |

Pins (verified): the pin appears on all five plates. In gray it is a small mid-dark diamond with a pale rim. It is legible on the dark ceiling, but too small (0.24 m) to work as a cue at cart height. That is fine for a shared mark, but it does nothing for brand identity.

## (c) The blue and purple rooms

**Identification (verified).** The new rooms are the two upper freight galleries from `68b2293` and `e1085a1`. `site.js:61-63` sets their walls:
- **Blue room:** the Loop gallery, ABYSS CLUB, walls `#172e58`, with the jellyfish porthole (`abyss-window.js`) and the clockwork sky ray (`sky-ray.js`). Shots: `porthole`, `glider`, `bells`, `cargoLoop`.
- **Purple room:** the Attic gallery, PALACE CHARMS, walls `#592854`, with the moonlit court rose window (`moon-palace.js`). Shots: `moonPalace`, `court`, `cargoAttic`.

I checked the washrooms as secondary rooms. The Moon washroom is violet `#7146ac` and the Sun washroom red (`staff.js:9-12`). The family room is violet `#67369f` (`guest.js:5`).

| Room | Value contrast in gray (verified, 0–255) | Wayfinding (verified unless marked) |
|---|---|---|
| Blue, `?shot=porthole&eye=cart&look=gray` | Wall 56, ceiling 26, floor about 200, teal runner mid-gray. The wall and ceiling are both very dark; only the three gold rails separate them. The porthole's pale rim and bulbs read, but the jellies are mid-gray on dark. In `glider` the sky ray reads only by its pale belly. Its teal and ink back (`sky-ray.js:54`) merges with the ceiling. | The runner and floor dots lead clearly to the porthole. The doorway shows **FREIGHT LIFT** clearly in `cargoLoop`. The inward **SALES FLOOR** exit label sits at y + 3.66 (`site.js:84`), which is high for a 0.95 m eye. Not captured (proposal to check). |
| Purple, `?shot=court&eye=cart&look=gray` | Wall 56, ceiling 41. The rose window reads strongly: pale gems and a crescent on a dark disc. The banners are dark on dark except their diamonds. The Palace Charms display is the brightest mass. | The rose window works as a landmark from both views. The room has no lighter band to show its outline, so the far corners disappear. The exit is the same as in the blue room. |
| Sun and Moon washrooms, family room | All three use one mid-gray door. The sun, moon and lotus icons are pale and distinct. **FAMILY RESTROOM** reads at cart height. | The `solar` and `lunar` shots at the cart eye show only the doors, with no room-name sign in frame. The icons alone are enough. |

**Summary.** Both galleries are effectively the same dark box in gray, told apart only by their hero object. That is acceptable for a landmark room. It is weak for orientation when the hero object is behind you.

## (d) Top three visibility fixes

### 1. Hushlurk (`seam_stalker`) and Mab in the Split Grins slots

- **Where:** `cabinet-wall.js:48`, where `const inside=split?teal:...` uses teal `#137575` from `cabinet-wall.js:7`. The swap is at `collectibles.js:58`.
- **Camera:** `?shot=cabinet&eye=cart&cast=neon&look=gray`. In Explore: x −25.6, z 40.5, yaw 170°.
- **Problem (verified):** the neon Hushlurk body averages 67 against a slot back of 75. Its legs and shroud disappear, and only the face disc reads. Neon Mab loses contrast too (SD 65 → 52).
- **Fix (proposal):**
  - Set the Split Grins slot interiors to the existing `fir` `#123140` (nominal luma about 44 against about 96 for teal), and keep teal for the stage arch so the brand color stays.
  - In the study GLB, lift the Hushlurk albedo by about 15%, so the body clears the back by 20 or more gray levels.
  - Recheck both casts with the table in (a).

### 2. The blue and purple galleries: wall and ceiling outline

- **Where:** `site.js:55, 61-70`. The wall colors are `#172e58` and `#592854`, the ceiling ink is `#201c43`, and the rails sit at h .16, 1.02 and 3.48.
- **Camera:** `?shot=porthole&eye=cart&look=gray` (x −33.72, z 40.86, yaw 96°, Loop) and `?shot=court&eye=cart&look=gray` (x −35.71, z 44.55, yaw 23°, Attic).
- **Problem (verified):** wall 56 against ceiling 26–41. The room outline and corners vanish, and the sky ray's back merges with the ceiling.
- **Fix (proposal):**
  - Paint the band above the 3.48 m gold rail a light tint of each room color, such as `#5f8fd0` for the blue room and `#b07ab0` for the purple room (gray value about 130). That gives a horizon line and a pale ground behind the sky ray.
  - Add a second **SALES FLOOR ↗** plate at about 2.1 m on the inside face of the doorway, so the way out reads from the cart.

### 3. Bay 07 Mini Worlds has no brand and no value peak, and Tiny Batch takes over

- **Where:** `show-windows.js:27` (`[7,'Little Homes • Pocket parlors',44,miniWorlds]`), the design entry at `department-signs.js:16` (`['lagoon','towers']`), and the neighboring Tiny Batch logo at `studio-shelves.js:112`.
- **Camera:** `?shot=bay07&eye=cart&look=gray`. The eye is at x −23.15, z 10.80, yaw 90°, on the Attic.
- **Problem (verified):** the bay is evenly mid-gray below the mast. The 2.28 m Tiny Batch logo is the brightest object in the frame, so it reads as this bay's sign. Bay 24 has the same problem with Pocket Arcade (`?shot=bay24&eye=cart&look=gray`).
- **Fix (proposal):**
  - Give 07 its own brand and logo; resolve Little Homes against bay 47 first.
  - Put a warm, lit 1.5 m roofline silhouette on the cornice as the value peak.
  - Scale the Tiny Batch wall logo to 1.6 m or less, so the neighbor no longer beats the bay sign in gray.
  - Apply the same treatment to 24 with an orbital ring.

## Capture list

| Topic | Query |
|---|---|
| Mab and Hushlurk on the shelf | `?shot=cabinet&eye=cart`, adding `&cast=neon` and/or `&look=gray` |
| Aisle | `?shot=signalAisle&eye=cart` with the same variants |
| Hand | `?visit=cabinet&toy=mab_milktooth[&cast=neon]`, then Explore store and E. The same for `seam_stalker`. |
| Bays | `?shot=bay07|bay11|bay12|bay21|bay24&eye=cart&look=gray` |
| Rooms | `?shot=porthole|glider|cargoLoop|bells|moonPalace|court|cargoAttic&eye=cart&look=gray`, and `?shot=guest|solar|lunar&eye=cart&look=gray` |
