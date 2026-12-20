# Art Room applied: goo2 seat (Products #158-176, Goo and sensory products)

Scope: the new verdicts in `Products-158-180.md` ("Goo and sensory products") for rows 158-176. Modules edited: `docs/plans/park/spring-arcade/art-goo.mjs` (all new work is in group `goo0`, one block at the end of `build()`) and ONLY the Mondomold block of `art-curio.mjs`. No commentary file, `layout.json`, ledger or schedule was touched. Plan metres: x east, z north, y up. Shots are in [goo2/](goo2/) (`before-*` and `after-*`).

All art is original: no people, no Earth animals, no outside marks. Canvas lettering is drawn in code; no source image is copied. Black goo only.

## Overlaps found first, and fixed

Checked the existing Sluice pieces (goo, cast and curio seats) against each other before building. One real clash, in a file I own:

- **Mondomold island (curio seat)** stood at centre (-30.4, 36.2), rotated, footprint about x -32.3..-28.5, z 34.3..38.1. By polygon test its south corner (-30.82, 34.26) is inside the Nightsilk pool plinth (centre (-31.07, 34.3), r 0.85), its backdrop corner (-28.54, 35.5) is inside the Mutation Station display (x -29.0..-28.15, z 33..36), its base cuts through the Goo Crew stand (x -28.9..-28.2, z 36.5..38.5), and it sat across the walk to the Agate Lagoon door. See `before-nook.jpg`.
- **Fix.** Moved the island to the west wall of the Sluice outfall room, facing east, at 0.8 scale: footprint x -39.82..-37.74, z 36.9..39.3 (centre (-38.78, 38.1)). Nothing else overlaps there (west screen x -39.85, tank ends z 36, arch rods z <= 36.35). See `after-nook.jpg`, `after-mondo.jpg`.
- Goo Crew stand, Mutation Station display, Galltank, Asphalt Jelly case and gel course, the pool and the trough have no overlaps with each other.

## #175-176 Mondomold: spiral press and scene retired

- Verdict: retire the spiral press and scene.
- Removed from the Mondomold block in `art-curio.mjs`: the teal spiral mould (the standing disc, its three concentric ridge rings and the centre bolt) and the pink coil (the two pink tubes). That was the whole of the "spiral mould". Kept: the three-arc backdrop and lettered header, the yellow tub with its torn-paper band, and the reusable `island(u, v, scale)` sculpture (brick ring, purple dome, three curled tentacles), which now sits at the centre of the plinth instead of the right.
- The whole block is wrapped at 0.8 scale and moved (see overlaps above). The comment block at the top of `art-curio.mjs` (line 11, "north nook, centre (-30.4, 36.2)") is outside the Mondomold block and is now stale; the director may want to update it.
- Shots: `before-nook`, `after-nook`, `after-mondo`.

## #158-159 Black Lagoon: logo look kept, radio retired

- Verdict: keep the #158 logo, retire the radio treatment (#159), design a case that shows the black goo with a subtle alien intelligence. Product still open.
- What was there: nothing. Only the Nightsilk black goo trough and pool from the goo seat.
- **Name flag.** "Black Lagoon" may echo outside titles. Steven's rule is black goo only and no outside references, so I kept the logo LOOK (cream drippy capitals with teal lower halves and teal drips, an orange sun on a ripple, ripples on black) and lettered it with an original name. The lettering is one constant, `TIN_WORDS` at the top of `art-goo.mjs`; set it to `['BLACK','LAGOON']` to put the old name back.
  - Used: **NIGHT / SILK**, the name of the existing black goo channel, so the tin reads as the take-home Nightsilk.
  - Other original options: Inkdeep, Deepsilk, Tarn of Night, Pitchtide.
- What I built (entrance pocket of the Sluice, beside the NIGHTSILK header at the head of the trough), at 1.15 scale:
  - Plinth x -29.16..-28.24, z 19.32..20.24, h 0.74, with a "NIGHTSILK TIN" plate and a teal edge line (same teal as the curb). It leaves 1.24 m to the trough curb (x -30.4) and 0.26 m to the S3/W run (z 20.5), so the walk is kept.
  - The tin: matte black ribbed body, chrome rim, glossy black goo mound under a **clear dome** on a chrome collar. The goo is faintly aware:
    - an **eye-like swirl** on the crown: teal iris ring, chrome pupil with a glint, two chrome lids and two trailing swirl arcs;
    - one **tendril** that grows from the mound and reaches for the glass towards the entrance (south-west), ending in a bead on the glass and a bead let go;
    - **faint glints**: nine teal and pink specks and one chrome streak.
  - The **slip cover**: the printed lid standing on the east wall behind the tin, disc centre (-28.225, 2.0, 19.78), 1.28 m across with a chrome rim, in the #158 logo look. The radio tower, waveforms and the word RADIO were not used.
- Shots: `before-tin-cart` / `after-tin-cart`, `before-tin-close` / `after-tin-close`, `after-tin-top` (the eye and tendril from above).

## #160 Blue Basin: keep, minor refinement (#161-162 retired)

- Verdict: keep the pocket tide puzzle and packaging; retire the logo (#161) and scene (#162) pictures.
- What was there: nothing; only stock (`tide-tide`, S7/I).
- Built in its home zone, Agate Lagoon (S7), beside the S7/I island: a hero box on a plinth at plan x -27.53..-26.58, z 47.95..49.65, back to the east side (frame centre (-27.05, 48.8), faces west).
  - Navy box with the stadium window: cream frame, blue water floor, stepped cream walls, a pale ridged ramp on the left, the white goal diamond in a pocket on the right, two orange corner tiles, a navy lower panel with the tilt icon, serif BLUE BASIN lettering and TIDE PUZZLE.
  - A navy backboard header lettered "BLUE BASIN / POCKET TIDE PUZZLE".
  - **Refinements:** a clear cover over the window, a tide-gauge scale along the frame, a stronger token (orange diamond with a pale edge) and brighter water with lighter caustic strokes. Everything else is as in #160.
- Aisles: 1.2 m to the island's east end (x -28.75), 1.4 m to S7/W (z 51.05), 2.4 m to S7/E.
- Shots: `before-basin-cart` / `after-basin-cart`, `before-basin-close` / `after-basin-close`.

## #169-170 Foamline: a foam blaster, F badge only

- Verdict: explore a foam blaster for the goo area using the rising foam in #169; crop the F badge from #170 and set the rest aside.
- Built in the Sluice exit pocket on the east wall (plinth x -28.98..-28.18, z 38.75..39.55; frame centre (-28.58, 39.15), faces west). It is next to the Goo Crew stand and outside the door line:
  - Steel plinth with an orange band and a "FOAM BLASTER" plate.
  - A chunky toy blaster (steel body, orange stripe and grip, muzzle block, feed hose) with its nozzle turned up.
  - The **rising foam**: a steel channel with two rails and a cap. A thin stream leaves an orange nozzle block and swells into puffy cream lumps as it climbs to y 2.15. A few loose beads lie on the plinth.
  - The **F badge**: a steel and orange shield, the F cut from a field of foam beads, redrawn on the wall at (-28.19, 2.78, 39.15). Only the badge was used. The FOAMLINE wordmark, the sprayer scene, the web page and the suited person were set aside.
- Aisles: the exit door still has 4.2 m (x -33.2..-28.98) and the chevron path (x -33.7..-30.7) is untouched.
- Shots: `before-foam-cart` / `after-foam-cart`, `before-foam-close` / `after-foam-close`.

## #171-174 Gunkworks: creature kept, packaging redesigned, logo refined

- Verdict: keep the little gunk creature (#171) and redesign its packaging; retire #172; refine the #173 logo; keep #174 as a scene reference.
- Built in the west outfall room of the Sluice (bench x -36.45..-35.05, z 36.85..39.35, back panel to x -34.98; frame centre (-35.75, 38.1), front faces west):
  - **Creature (kept):** an olive and mottled round blob with a pink belly and cheeks, teal crown plates and ear lumps, half-closed sleepy eyes, a wide smile and a tongue out, four stubby feet, a side port. Shown at 1.3 scale on the bench, plus a small one inside the crate window. It is piped by a clear tube to a lime beaker with a purple spatula.
  - **New packaging:** a purple lab crate (1.0 x 0.86 x 0.6) with steel corner studs, an orange and black hazard band, a round steel-ringed **bubble window** showing the creature, an orange carry handle, a lime "EXPERIMENTAL KIT 01" label strip and the refined logo. It replaces the old window box.
  - **Logo (refined):** nine plain capitals in lime, purple, orange and blue with pipe clamps on U, N and R and one porthole O. The old K and W were hard to read, so each letter is squeezed into its own cell; the radiation trefoil and the tiny ghost icons are gone (replaced by a plain warning triangle). Used on the crate band and on a two-faced header on the bench back (the east face is readable from the walk).
  - #172 (the earlier kit box) is retired and not modelled; #174 is a reference only (people, web page and badge not reused).
- Aisles: 1.29 m to the Mondomold island (x -37.74); the bench's east edge (x -34.98) is clear of the 3.7 m conveyor aisle (x -34.9..-31.2).
- Shots: `before-gunk-close` / `after-gunk-close`, `before-gunk-back` / `after-gunk-back`, `before-wide-north` / `after-wide-north`.

## #163-168: ledger only

- #163 sail racer and #165 scene: retired. #164 Blueberry Current logo: a starting point for an alien gel snack, a **hand-off to the food seat** (Pantry Row); not built here.
- #166 Tideglass, #167 Flowstate logo and #168 snap-together ball run: retired.

## Checks

- `node build.mjs` passes; page loads with 0 errors on every shot.
- Hand check of every new footprint against `layout.json` items and other seats' pieces: no overlaps. Aisles of at least 1.2 m are kept everywhere; the conveyor aisle is clear.
- Not collidable: art meshes block nothing. Day look only; no grayscale or night pass.

## Flags for Steven

1. **Name.** Black Lagoon on the tin is replaced with NIGHT / SILK until you decide. Say if you want the old name back, or one of the alternatives.
2. **Foamline.** "Foamline" may echo a real spray-insulation brand. Only the F badge was cropped, so no name is shown; "FOAM BLASTER" is a working label. The stock row `foamline` (S6) is already retired in the schedule.
3. **Gunkworks creature.** It is a round, warty-looking blob with a tongue out. If it reads as an Earth animal to you, the wart spots and cheeks are easy to drop.
4. **Blue Basin is in Agate Lagoon, not the goo area.** I followed the home-zone rule (its stock is S7/I). If you wanted it in the Sluice, say so.
5. **Mondomold moved** to the outfall room's west wall at 0.8 scale because the old spot clipped three pieces and the walk. The corner is a dead end; if you want it more visible it could go in the exit pocket, but there is only 1.2 m of floor there.
6. **Where the east wall of S7 is.** The Blue Basin backboard stands at x -26.62; the S7/E run suggests a wall at about -26.6. Check it is not floating in front of a gap.
7. **Gunkworks bench is tall.** Its header reaches y 2.76; it hides nothing but sits close to the north-wall wheel. The back panel is plain dark behind the logo.

## Ledger rows #158-176 (tab separated, same columns as `ledger.tsv`)

I did not edit `ledger.tsv` (not my file). Copy these into the ledger seat's file.

```
Products	158	Black Lagoon tin	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/02-slime-habitats-sensory/black-lagoon-ooze-tin/black-lagoon-ooze-tin_master.jpg		Keep the logo on #158 and retire the radio treatment in #159. Design the case so the black goo is visible. Hint at an alien intelligence in the liquid through subtle movement or forms. The precise product is still open.	rework	Goo Sluice entrance pocket (Black Lagoon / Nightsilk tin)	Built a clear-domed black tin with a faint eye swirl, a reaching tendril and glints, plus a wall slip cover in the #158 logo look. Lettered with an original name (NIGHT / SILK) because Black Lagoon echoes outside titles (art-goo.mjs, applied/goo2.md).	Keep the name Black Lagoon, or use Nightsilk? Product still open.	
Products	159	Black Lagoon Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/black-lagoon/black-lagoon-logo.png		Retire the radio treatment in #159.	reject	Retired (Black Lagoon Radio)	Retired. Radio tower, waveforms and the word RADIO were not used.		
Products	160	Pocket tide puzzle	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/02-slime-habitats-sensory/blue-basin-tide-puzzle/blue-basin-tide-puzzle_master.jpg		Keep the pocket tide puzzle and packaging from #160 with minor refinement.	keep	Agate Lagoon (Blue Basin tide puzzle)	Kept. Hero box on a plinth east of the S7/I island with a clear cover, a tide-gauge scale, a stronger token and brighter water (art-goo.mjs).		
Products	161	Blue Basin Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/blue-basin/blue-basin-logo.png		Retire #161 and #162.	reject	Retired (Blue Basin logo)	Retired. Not used.		
Products	162	Blue Basin Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/blue-basin/blue-basin-scene.png		Retire #161 and #162.	reject	Retired (Blue Basin scene)	Retired. Not used.		
Products	163	Split-hull sail racer	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/02-slime-habitats-sensory/blueberry-current-sail-racer/blueberry-current-sail-racer_master.jpg		Retire the sail racer.	reject	Retired (Blueberry Current sail racer)	Retired. Not built.		
Products	164	Blueberry Current Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/blueberry-current/blueberry-current-logo.png		Use #164 as the visual starting point for an alien gel snack in the snack section. Replace the swim school theme with distinctive packaging and a mascot in a color complementary to the blue.	rework	Snack section (Blueberry Current gel snack)	Not built here. Hand-off to the food seat (Pantry Row): food is not placed by goo2.	Food seat to design the gel snack and mascot.	
Products	165	Blueberry Current Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/blueberry-current/blueberry-current-scene.png		Retire #165 scene.	reject	Retired (Blueberry Current scene)	Retired. Not built.		
Products	166	Tideglass · sparkling water	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/07-food-drink/flowstate-tideglass/flowstate-tideglass_master.jpg		Retire Tideglass.	reject	Retired (Tideglass sparkling water)	Retired. Not built.		
Products	167	Flowstate Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/flowstate/flowstate-logo.png		Retire the Flowstate logo.	reject	Retired (Flowstate logo)	Retired. Not built.		
Products	168	Snap-together ball run	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/foamline-foam-track.png		Retire the snap-together ball run.	reject	Retired (Snap-together ball run)	Retired. Not built.		
Products	169	Foamline Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/foamline/foamline-logo.png		Explore a foam blaster for the goo area. Use the rising foam in #169 as the visual reference.	salvage-element	Goo Sluice exit pocket (foam blaster)	Rising foam only: a toy foam blaster on a plinth with a steel channel and foam swelling up it (art-goo.mjs). The FOAMLINE wordmark was not used.	Product name for the blaster.	
Products	170	Foamline Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/foamline/foamline-scene.png		Crop the F badge from #170; set the rest aside.	salvage-element	Goo Sluice exit pocket (foam blaster badge)	F badge only, redrawn on the east wall above the blaster. Scene, person, web page and wordmark set aside.		
Products	171	Make your own goo	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/02-slime-habitats-sensory/gunkworks-mixing-kit/gunkworks-mixing-kit_master.jpg		Keep the little gunk creature from #171 and redesign its packaging.	rework	Goo Sluice west outfall room (Gunkworks)	Creature kept at 1.3 scale; new purple lab-crate pack with a bubble window and hazard band; kit shown on a bench (art-goo.mjs).		
Products	172	Gunkworks Kit	art-source/shelf-atlas/display-lab/prints/vendors/gunkworks-kit.webp		Retire #172.	reject	Retired (Gunkworks Kit)	Retired. Not used.		
Products	173	Gunkworks Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/gunkworks/gunkworks-logo.png		Refine the #173 logo.	rework	Goo Sluice west outfall room (Gunkworks logo)	Refined: plainer capitals, a porthole O, no hazard trefoil; used on the crate and a two-faced header.		
Products	174	Gunkworks Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/gunkworks/gunkworks-scene.png		Retain #174 as a scene reference.	reference-only	Design reference (Gunkworks scene)	Reference only. Not placed. No people, web UI or badge reused.		
Products	175	Spiral press	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/02-slime-habitats-sensory/mondomold-spiral-mold/mondomold-spiral-mold_master.jpg		Retire the spiral press.	reject	Retired (Mondomold spiral press)	Retired. Spiral mould and pink coil removed from the Mondomold block in art-curio.mjs; tub, backdrop and island() sculpture kept and moved.		
Products	176	Mondomold Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/mondomold/mondomold-scene.png		Retire the scene.	reject	Retired (Mondomold scene)	Retired. Not built.		
```
