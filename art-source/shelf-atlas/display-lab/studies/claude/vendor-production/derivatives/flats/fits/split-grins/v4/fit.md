# Split Grins v4: local Astra's print positions (alternative)

This is a v4 alternative built from local Astra's proposal in issue #1 (00:38). v2 and v3 stay in place.

- **Blisters.** The card, hang slot, base, bubbles, figures and the 165.33 × 46.5 mm mark size are unchanged. All positions are origin: top. Mab and Hushlurk carry the mark at (11, 11), horizontal. Tallowgob carries it at (601.17, 11) with a 46.5 × 165.33 footprint, rotated −90° so it reads bottom to top. Mirebelly and Gorehusk are unchanged from v3.
- **Madame Devoura** keeps the 658.67 × 667 × 425 carton, 158 base and 123 sill.
  - The opening is now 470 mm high, starting 74 mm down from the carton top (origin: top), with 12 mm corners. Its top is now 593 mm above the base (origin: base), up from 573.
  - The mark is 192 × 54, centred, at y = 10.
  - The figure is turned to yaw 0 and centred in width and depth (z −212.5).
  - Headroom grows from 8 to **28 mm**.
  - The blister bubble was rebuilt from the yaw-0 hull, and is now 410.5 mm deep.
- **The name treatment is unchanged:** the front plate only.

## Madame Devoura's amber irises

I selected her head vertices with an amber vertex colour (hue 25–55°) and projected them onto the carton front from an eye 1400 mm away. Clearance below the window top, in mm; positive means visible:

| version | eye 950 | eye 1620 |
|---|---|---|
| v3 (yaw −0.296, window top 573) | 57.58 | **-15.97 (hidden)** |
| v4 (yaw 0, centred, window top 593) | 77.45 | **6.23** |

This confirms local's figure: the v3 header hides both irises from a standing eye, and v4 clears them by 6.23 mm.

## Logo and name coverage, v3 vs v4

Each cell gives the share of the probe that is covered: opaque ‖ behind clear PET. Name = the front-plate name. Cartons read the same under both conventions.

| figure | pack | version | convention | logo @950 | logo @1620 | name @950 | name @1620 |
|---|---|---|---|---|---|---|---|
| Mab Milktooth | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mab Milktooth | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mab Milktooth | blister | v3 | from bubble front | 0.000 ‖ 0.263 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mab Milktooth | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mab Milktooth | blister | v3 | from card | 0.000 ‖ 0.366 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mab Milktooth | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | blister | v3 | from bubble front | 0.000 ‖ 0.030 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | blister | v3 | from card | 0.000 ‖ 0.177 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Hushlurk | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | blister | v3 | from bubble front | 0.000 ‖ 0.455 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | blister | v3 | from card | 0.000 ‖ 0.763 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Tallowgob | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | blister | v3 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | blister | v3 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Mirebelly | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | blister | v3 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | blister | v3 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Madame Devoura | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | carton | v3 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | carton | v4 | from carton front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | blister | v3 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | blister | v4 | from bubble front | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | blister | v3 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |
| Gorehusk | blister | v4 | from card | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 | 0.000 ‖ 0.000 |

- **v4 removes every logo overlap.** The v3 header mark sat behind the clear bubble crown from the 950 mm eye: Mab 26–37%, Hushlurk 3–18%, Tallowgob 46–76%, depending on convention. In v4 the corner and edge marks are 0 ‖ 0 under both conventions and from both eyes.
- **The front-plate name is 0 ‖ 0 everywhere,** for both versions.
- **Clearances are unchanged** for the five untouched figures. For Madame Devoura v4 they are in `fit.json`.

## Cross-check against local Astra's dielines

The source is `art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/pack-fit/Dielines/*.svg` and `placements.json`, on codex/vendor-production @ 6d1b0a1. I read them there and did not edit them. Coordinates are origin: top on the front panel; for the carton, the sheet coordinates minus the FRONT panel origin.

| item | ours (v4) | local | delta |
|---|---|---|---|
| Mab mark | 11, 11, 165.33 × 46.5, 0° | 11.000, 11.000, 165.330 × 46.500, 0° | < 0.01 mm |
| Hushlurk mark | 11, 11, 165.33 × 46.5, 0° | 11.000, 11.000, 165.330 × 46.500, 0° | < 0.01 mm |
| Tallowgob mark | footprint 601.17, 11, 46.5 × 165.33; image 541.75, 70.42 rotate(−90 624.42 93.67) | image 541.755, 70.415, 165.330 × 46.500 rotate(−90 624.420 93.665) | < 0.01 mm |
| Madame Devoura opening | 114.335, 74, 430 × 470, r 12 | 114.34, 74, 430 × 470 (sheet 554.34, 539 − front 440, 465), r 12 | < 0.01 mm |
| Madame Devoura mark | 233.335, 10, 192 × 54 | 233.335, 10, 192 × 54 (sheet 673.335, 475 − front 440, 465) | < 0.01 mm |
| Devoura window side / head clearance | 20.25 / 20.25; 28 (measured in our render) | 20.25 / 20.25; 28 (README table) | < 0.01 mm |
| Devoura iris clearance at the 1620 eye | 6.23 mm (our vertex-colour projection) | 6.23 mm (README) | < 0.01 mm |

- **Every delta is under 1 mm.** Everything matches to rounding, so nothing in ours needed fixing.
- **Tallowgob:** ours is the vertical primary, as local recommends. Local's alternate `tallowgob-horizontal-blister.svg` (120 × 33.75 at 12, 12) still sits 14.07% behind PET from 1400 mm in front of the card, so it is not used.
- **Coverage matches local's prediction.** Local's analytic estimate (`placements.json`) gives the same before-values as our pixel masks: Mab 26.1 / 36.4%, Hushlurk 3.1 / 17.6%, Tallowgob 45.2 / 76.1%, from the bubble front / from the card at 950 mm. Both give 0% after the move.
