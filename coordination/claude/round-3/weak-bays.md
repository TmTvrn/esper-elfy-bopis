# Wonder Wheel · round 3 · weak bays from the first approach and from the cart (Claude reviewer 4)

Base `69fef82`. The `art-source` tree is identical at `daa5329`. Paths are relative to `art-source/shelf-atlas/display-lab/` unless they say otherwise. **Verified** means read in code or seen in a capture made for this review. **Proposal** means an untested suggestion. All captures are 1280×720 SwiftShader stills in gray at cart height (0.95 m). Each browser was serialized through the shared `flock` lock. Captures and scripts are in `/tmp/claude-0/s/188646723268/scratchpad/r3/` and are not committed.

## Method

**Stills (verified).** I captured all 47 bays with `?shot=bayNN&eye=cart&look=gray`. The eye comes from `floor/plan.js:47`: 4.1 m in front of the bay, facing it, so the bay sits in the middle of the frame. The approach view for the bottom eight places the cart 8 m back along the aisle toward the store front, at `viewPoint.x, bay.z − 8`. That is about 9.0 m from the bay, aimed at its sign. There is no custom-camera query, so `shotcam.js` injects `views.custom` into `play.js` in flight. The repository was not touched.

**Readability score (verified, reproducible: `scratchpad/score.py`).** All values are Rec. 709 luma, 0–255.
- Centre box **C**: x 25–75%, y 10–85%. Surround **S**: x 0–20% and 80–100%, over the same rows.
- `sd` = standard deviation of C. `dm` = |mean C − mean S|.
- `own` = the share of the frame's brightest 2% of pixels (rows 20–100%, which excludes ceiling lamps) that fall inside C (rows 20–85%). Chance is about 0.41.
- **Score** = 100 × (0.4·min(sd/60, 1) + 0.3·min(dm/40, 1) + 0.3·own).
- **Limits:** `sd` saturates for most bays, so the ranking is driven by `dm` (does the bay stand out from its neighbours?) and `own` (does the brightest thing belong to the bay?). The score does not see the approach, and it does not judge whether a sign is unique.

## Ranking at the cart stop, 4.1 m, gray

Each cell gives rank, bay, title, level (▲ Station, ● Loop, ◆ Attic), score and (`own`). This is verified.

| | | | |
|---|---|---|---|
| 1. **01** Action Figures ● 40 (0.14) | 2. **13** Model Kits ▲ 41 (0.21) | 3. **12** Electronics ● 42 (0.19) | 4. **10** Video Games ● 45 (0.19) |
| 5. **08** Accessories ◆ 48 (0.22) | 6. **18** Plush Theater ◆ 49 (0.11) | 7. **02** Figure Sets ● 49 (0.18) | 8. **21** Discovery Lab ▲ 49 (0.30) |
| 9. **04** Soft Vinyl ● 50 (0.22) | 10. **22** Build & Rescue ▲ 50 (0.37) | 11. **05** Robots ● 51 (0.18) | 12. **17** Try Me ▲ 51 (0.29) |
| 13. **20** Collectors ● 51 (0.24) | 14. **32** Wind-up Wonders ▲ 52 (0.43) | 15. **15** Crafts ▲ 52 (0.11) | 16. **39** Odd Squad ● 54 (0.33) |
| 17. **23** Hatchwood ◆ 54 (0.49) | 18. **24** Studio Arcade ● 55 (0.27) | 19. **31** Bubbleworks ▲ 57 (0.36) | 20. **28** Marble Falls ▲ 57 (0.45) |
| 21. **25** Motor Pool ▲ 60 (0.42) | 22. **36** Tiny Titans ● 60 (0.56) | 23. **06** Fashion Dolls ◆ 61 (0.20) | 24. **38** Vinyl Vault ● 61 (0.63) |
| 25. **16** Science ▲ 61 (0.53) | 26. **29** Little Inventors ▲ 61 (0.74) | 27. **30** Tumble Yard ▲ 62 (0.45) | 28. **35** Hero Hall ● 63 (0.64) |
| 29. **09** Consoles ● 63 (0.38) | 30. **43** Pocket Pals ◆ 63 (0.60) | 31. **45** Puzzle Palace ◆ 64 (0.69) | 32. **19** Pocket Toys ◆ 64 (0.37) |
| 33. **46** Dress Circle ◆ 64 (0.37) | 34. **34** Pocket Pixels ● 65 (0.54) | 35. **47** Little Homes ◆ 66 (0.44) | 36. **26** Cloud Racers ▲ 66 (0.52) |
| 37. **11** Handhelds ● 67 (0.18) | 38. **07** Mini Worlds ◆ 68 (0.73) | 39. **37** Adventure Club ● 72 (0.74) | 40. **03** Playsets ▲ 72 (0.39) |
| 41. **41** Fluff Parade ◆ 73 (0.61) | 42. **40** Cuddle Corner ◆ 73 (0.29) | 43. **42** Soft Friends ◆ 74 (0.62) | 44. **33** Bit Parade ● 76 (0.71) |
| 45. **27** Brickworks ▲ 78 (0.79) | 46. **44** Game Night ◆ 83 (0.74) | 47. **14** Building Sets ▲ 92 (0.82) |

**Bays reviewed in depth.** The five flagged bays (07, 11, 12, 21, 24) plus the three lowest-scoring others (01, 13, 10). By score, 07 and 11 are mid-table: their package walls are bright. Their weakness is identity and the approach, not value at the stop.

## The approach at about 9 m

**Key finding (verified).** From down the aisle every mast is seen **edge-on**. The only thing that identifies a bay is the perpendicular **end-blade plate** (number and title, for example "24 STUDIO ARCADE"). It reads at 9 m for all eight bays, with cap heights of roughly 10–12 px. I estimate the threshold at about 6 px, which puts first identification at roughly 15–18 m. That is a proposal; I did not capture beyond 9 m.

No bay of the eight has a silhouette that identifies it before the text does. In seven of the eight, a neighbour's 3D logo, façade or sculpture is the dominant object in the approach frame:

| Bay | Dominant object in the 9 m frame (verified) | Identifiable at 9 m |
|---|---|---|
| 01 | Neighbouring alien sculpture and Pocket Arcade cabinet, foreground right | By end blade only |
| 07 | **Tiny Batch Noodle Shop façade** fills the right half | By end blade only |
| 10 | **Bit Parade** logo and screen, right | By end blade only |
| 11 | **Charging Station** robot-face sculpture, right | By end blade only, which is small |
| 12 | **Relay Knights** logo wall, left | By end blade only |
| 13 | **Motor Pool** logo and checkered car, left | By end blade only |
| 21 | Bubbleform and Tumble Yard plates. The waterwheel relief shows as a pale burst on top of the mast | By end blade, plus the burst as a weak hint |
| 24 | **Pocket Arcade** neon logo, right | By end blade only |

**Consequence (proposal).** A crest that is only front-facing, whether ours or Neon's, helps at the 4.1 m stop but not on the approach. Each landmark below must be a **3D silhouette that reads edge-on**, standing on the mast's high side (`floor/department-signs.js:266`, `emblem(... side*2.165 ...)`). The alternative is a copy of the icon on the end blade.

## Weak-bay cards

These rules apply to every card:
- **Colour.** Each colour change is one token in `designs` (`floor/department-signs.js:15-26`). Hex values are given as base / accent / enamel. I checked that the new tone is at least 27 m from any same-level bay with the same tone.
- **Violet.** Violet stays only on the shared pin (`#7042c1`, `department-signs.js:259`). I re-keyed the violet-based tones (`lime #342161`, `night #1a204b`) off weak bays.
- **Icons.** Icons are original, non-Earth species. Each names its Save Sparky inspiration (`casting/roster.tsv`) and does not copy it.
- **Names.** The package brand comes from `floor/show-windows.js:21-67`.

### 01 Action Figures ● (package: *Hero Hall • Fire and foam*). Score 40, rank 1

- **Stop at 4.1 m:** a uniform package wall. The bay's own brightest pixels are only 14% of the frame's top 2%. **Approach:** end blade only.
- **Icon:** *Foamback*, a three-eyed, two-armed sprite riding a curling foam crest, with three flame tips on its head (after Rook Emberfang). It must not reuse 35's shield.
- **Landmark:** a 1.6 m pale Foamback, mid-leap on the mast's high side, with the foam curl as its plinth.
- **Colour:** line 15, `rocket` → `fern`: `#1a356a/#f24338/#ffc537` → `#114c51/#1fb2a3/#ffbb39`. This also ends the clash with 35, which is rocket.
- **Names:** "Hero Hall" is bay 35's department. Keep "ACTION FIGURES" on the mast, and set "Hero Hall · see 35" on the window header.

### 13 Model Kits ▲ (package: *Lift Crew • Airlift kits*). Score 41, rank 2

- **Stop:** the dark centre loses to the Motor Pool logo on the left (`own` 0.21). **Approach:** Motor Pool dominates.
- **Icon:** *Spruewing*, a four-winged critter snapping itself out of a parts frame (after Vitreel's folded wings).
- **Landmark:** a 1.8 m pale sprue frame on the high side, with a winged glider hanging from it.
- **Colour:** line 18, `cobalt` → `coral`: `#132b63/#ff7a29/#8de8ff` → `#712344/#f45476/#ffbf81`. Its neighbours 22 and 25 are both cobalt at 9 m.
- **Names:** keep both "Model Kits" and "Lift Crew".

### 12 Electronics ● (package: *Twin Tabletop Games*). Score 42, rank 3

- **Stop:** two pale case peaks only (`own` 0.19). **Approach:** the Relay Knights wall dominates.
- **Icon:** *Dishling*, a one-eyed listener with a cupped radar-dish ear and two tiny screens for cheeks (after Gutterwick).
- **Landmark:** a 1.5 m radar dish with a pale rim, tilted 30° toward the approach, so it reads edge-on as a crescent.
- **Colour:** line 17, entry 4: `night` → `rocket`: `#1a204b/#7052df/#75f3ff` → `#1a356a/#f24338/#ffc537`. Bay 35 is rocket, 27 m away.
- **Names:** keep "Electronics" and "Twin Tabletop Games".

### 10 Video Games ● (package: *Spellbound • Living bookends*). Score 45, rank 4

- **Stop:** `own` 0.19, and the stop is mid-gray throughout. **Approach:** the Bit Parade logo dominates.
- **Icon:** *Pagewyrm*, a stacked-page creature whose tail ends in a cartridge edge (after Scrivenfang, but cartridge-tailed and without a pen).
- **Landmark:** a 1.4 m open book with paper "pages" fanned upward on the high side.
- **Colour:** line 17, entry 2: `lime` (violet base) → `orchard`: `#342161/#8646db/#c0f932` → `#164a4d/#4cb561/#ffda69`.
- **Names:** keep "Video Games" and "Spellbound".

### 21 Discovery Lab ▲ (package matches). Score 49, rank 8

- **Stop:** a teal fixture on the teal Station; the Bubble Boat endcap is in front. **Approach:** an end blade plus a faint pale burst.
- **Neon sign** (`studies/neon/round-2/signs-trio/discovery-lab/`). In gray, the canal and waterwheel crest is a **mid-gray mass** around a dark cartouche with AAA text. The QA sheet shows little value separation between the crest body and the mid-gray ground. **It complements** the existing waterwheel relief (the same motif) but **does not supply a value peak**. It also needs an edge-on 3D form for the approach.
- **Icon:** keep Neon's canal crest. As a mascot, add *Sluicelet*, a paddle-finned wheel-creature with one lantern eye (after Drizzle Bead).
- **Landmark:** a 1 m turning waterwheel with **pale paddles**, mounted perpendicular on the high side.
- **Colour:** line 20, entry 1: `lagoon` → `brass`: `#073f58/#10b8ad/#affff0` → `#552542/#d65e34/#ffd777`. The orange echoes the canal and breaks teal-on-teal.

### 24 Studio Arcade ● (package matches). Score 55, rank 18

- **Stop:** `own` 0.27. **Approach:** the Pocket Arcade neon logo is the brightest object.
- **Icon:** *Orbling*, a round critter with a joystick stalk and three eyes orbiting on a ring (after Orbitot and Lux Tripwire).
- **Landmark:** a 1.5 m pale orbit ring around a joystick, set vertically and perpendicular to the mast.
- **Colour:** line 20, entry 4: `night` → `cobalt`: `#1a204b/#7052df/#75f3ff` → `#132b63/#ff7a29/#8de8ff`. Its neighbours 09 and 34 are night at 8 m; 05 is cobalt at 28 m.
- **Names:** match.

### 11 Handhelds ● (package: *Pocket Pixels • Charm pets*). Score 67 (`own` 0.18)

- **Stop:** the light back wall is close to the floor value, so the brightest pixels are not the bay's. **Approach:** the Charging Station robot dominates.
- **Neon sign** (`…/handhelds/`). In gray it is a **pale console body around a dark screen and pale text**. On the store's dark ceiling that is a strong value peak. The antennae and crystal fins meet the non-Earth rule.
- **I agree with Codex that it feels at home.** It **supersedes my icon and mast landmark**: build it as a 3D crest about 1.8 m wide with its antennae standing proud, so they read edge-on.
- **Colour (still needed, it complements):** `displays/11.js:140`, back wall `#d9cdb8` → `#1f3f66`, so the pale packages and the two charm-pet cases own the stop. Keep the mast `pool` at line 17, entry 3.
- **Names:** "Pocket Pixels" is bay 34's department. Keep "HANDHELDS" on the mast, and set "Pocket Pixels · see 34" on the window.

### 07 Mini Worlds ◆ (package: *Little Homes • Pocket parlors*). Score 68 (`own` 0.73)

- **Stop:** fine on value. **Approach:** the **Tiny Batch façade** dominates the 9 m frame.
- **Neon sign** (`…/mini-worlds/`). The glowing roofline crest is the landmark I proposed in round 2, so **it supersedes mine**. In gray the roofs are mid-gray and the three lit windows are small.
- **Still needed:**
  - Make the windows the value peak, with each pane at least 0.25 m and a value of at least 200.
  - Build the roofline as a **3D gable ridge** so it reads edge-on.
  - Reduce the Tiny Batch logo (`floor/studio-shelves.js:112`, w 2.277) to 1.6 m or less.
- **Icon (crest mascot, optional):** *Gablemite*, a six-legged critter with a gabled-roof shell and one lit window for an eye (after Vitreel).
- **Colour:** line 16, entry 3: `lagoon` → `orchard`: `#073f58/#10b8ad/#affff0` → `#164a4d/#4cb561/#ffda69`. The amber enamel matches the lit windows, and the change sets it apart from the rose neighbours 06 and 46.
- **Names:** "Little Homes" is bay 47's department. Keep "MINI WORLDS" on the mast, and set "Little Homes · see 47" on the window.

## Notes on the Neon trio (verified from its README and QA sheet)

- The 8 m test in Neon's QA renders the crest **front-on** at 160 px. In the store, the 9 m approach sees masts edge-on (above), so that proof only covers the 4.1 m stop.
- The trio's violet jewel (`#7540BC`) is close to Codex's pin (`#7042c1`). Proposal: use one hex for both, so violet stays a single shared mark.
- The plates come from an image generator at 1344 × 756. I did not edit any Neon files.

## Live at 45480f9 (port 5206, `?shot=bayNN&eye=cart&look=gray`, same score)

The dimensional signs for Mini Worlds, Handhelds, Discovery Lab and Studio Arcade are now live in code. This is verified, re-scored with the same `score.py`.

| Bay | Score before → now | `own` before → now | Verdict at cart height |
|---|---|---|---|
| 07 | 68 → 67 | 0.73 → 0.72 | The gabled roofline now crowns the mast and reads in gray. The windows are still small, so there is no value peak. The Tiny Batch logo is still the brightest object to the right. **Partly fixed.** |
| 11 | 67 → **72** | 0.18 → 0.30 | The console mast and antennae read clearly. The light back wall is unchanged (`displays/11.js:140`). **Improved.** The back-wall change still applies. |
| 21 | 49 → 46 | 0.30 → 0.27 | The waterwheel is now a crest at the end of the mast, but it is mid-gray on a mid-gray surround. The Bubbleform logo and the Bubble Boat endcap still lead. **Not fixed.** It still needs pale paddles and the `brass` re-key. |
| 24 | 55 → **61** | 0.27 → 0.32 | The bulb marquee gives the mast its own bright peak. The Pocket Arcade logo still rivals it. **Improved.** |

The approach finding still applies. The new signs face the stop, so the end blade still carries identification from 9 m. That is a proposal: I did not recapture the approach on this build.
