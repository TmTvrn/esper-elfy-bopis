# Seat 2 · Themed entertainment and art direction

Astra Round 2 "Spring Arcade" at `a7f16655`. I judged the geometry in `plan.py`, `rooms.tsv` and `transit.py`, not the prose. The yardstick is the visual guide (decision 14). Diagram: `artdirection.svg`. My scripts are in `artdirection-run/` (`vis.py`, `h.py`, `svg.py`). They import Astra's `plan.py` read-only.

## 1. Verdict: not ready for 3D in this area

The plan gets the central idea right. The low rock brow opens onto one tall spring, and the scares are optional and screened. But the floor plan does not give either benchmark the volume it needs. Devoura's Grin Theatre sits under the roof cap that the train requires, so its clear height is about 3 m. Goo Sluice is a 17 × 16 m box with a ceiling of about 4.5 m. Decision 11's close mountain is a wavy line drawn behind the freight yard, and a guest arriving from the south cannot see it. The worksheets are thorough and mostly good. They describe vaults, giants and a mountain the section cannot hold. Fix defects 1–3 on paper before blockout. Everything else can be tested in 3D.

## 2. Preserve

- **Squeeze and reveal at the entrance (§2, §8).** The brow is 2.85 m high and runs to z 9.5. A 4.3 m strip under the Loop slab follows. Then the void opens: Ø 28.4 m and about 18 m tall. The experience audit's ray check (first sight of the drop 3.9–6.0 m inside the door) holds up. Seen from outside, the brow hides the drop: at z −5 the ray to the drop passes the brow at 4.9 m, above its 2.85 m soffit.
- **One clear tall landmark at the centre**, with violet, brass and stone markings guiding guests back to it. This is reassurance architecture (§1).
- **Grin's choice before the scare.** There is a 4 m bright bypass, opaque returns and two baffles, and Astra blocked the end chord in S3. These screens are the right kind of spending (§15).
- **The pairing of S3 Goo and S7 Lagoon**, a noisy room followed by a quiet one (brief, §17), and the story of the sixth berth told across three decks.
- **The train passes over the arrival walk** with at least 4.01 m clear. That is the brief's "see the train disappear into planting" moment, and the best overhead experience in the whole submission.
- **The tilted wheel at (116, −42)** as a second, off-axis weenie in the park.
- **The worksheets** fill every §18 field for 48 areas, including night, sound, stills, wear and what to hide. They also include a usable acceptance walk.

## 3. Critical defects

**1. Critical: Grin Theatre has about 2.6–3.2 m of clear height.** L1 is on Loop at +6 (−39…−20, z 58…79, 396 m²). It lies entirely inside the north strip, z 56–82, where `transit.md:28` sets a **hard roof cap of +10.5** because the track runs at +12 overhead. That leaves 4.5 m gross. Astra's own span/12 rule (approvals L) gives 1.58 m of structure for a 19 m span. With about 0.3 m of roof build-up, the clear height is 2.6 m. A shallow 1.0 m structure would give 3.2 m. In the benchmark, the mouth curtain, Devoura's raised arms, her collar and the raised stage need about 9 m. The ceiling is lower than the 2.85 m entrance brow, which was meant to be the compression. The worksheet's "velvet vault" (worksheets.md:121) cannot be built here. L6 Vinyl Vault has the same problem: 196 of its 252 m² sit under the cap, so its "half dome / seven lunettes" (line 128, 140) cannot be built either. No audit checks this. Audit 01 and approvals L quote clear heights only for floor-0 rooms. *Document defect.*

**2. Major: Goo Sluice gets a label, not a gallery.** S3 measures −39…−22 by z 22…38 and sits under L2 on a 6 m floor-to-floor height. Clear height is about 4.2–5.0 m, depending on beam depth over a 17 m span. The longest straight dry walk is about 16 m (line on the diagram). The R9.5 bend is only 8.6 m along its centreline. Sheet 07 puts the slime trays overhead at 3.4 m, leaving roughly a 1 m band for pipes and Gloxnor's hand. The benchmark depends on depth: receding pipe arches, a giant above the channel and falls from overhead pipes. That needs at least 7 m of height and a 30 m vista, or forced perspective (§4) over a straight run. The plan also lets guests enter about 6.7 m from the void edge (door at (−20, 34)), straight off the spring reveal. *Document defect, not a 3D tuning issue.*

**3. Critical against decision 11: the mountain has no geometry.** `render.py` draws "BASALT RIDGE" as eight sine lines at z ≈ 104–126. `SITE` contains no landform. That ridge lies 24–42 m behind the freight apron, the air-freight cage and the dock, on the opposite side of the building from every guest arrival. In section at x = 0, from an eye at 1.65 m on the arrival walk (z −20), a roof at +16 hides any peak at z 108 lower than **93 m**. A roof at +20 hides anything lower than **119 m** (similar triangles, section B). The brief's "walkable shelf of rock" is `Shelf = (40, 44, 0, 55)`, a 4 × 55 m strip. Interior rock (the brow, Matt's lip, R2's bluff, the spring basalt) never meets exterior rock where a guest walks. The worksheets name seven rock types across the floors, plus slate and concrete. North Station alone runs shale, sandstone, basalt, ironstone and sandstone within 70 m, with no single bedding (§3 "follow the geology"). The ring of lush nature is also weak. By my count, about 144 of the 388 m perimeter (west face, south-west, north-west) is service yard or lanes.

**4. Major: the quiet lagoon is a stair corridor.** The 3.6 m east–west cross-aisle at z 40–43.6 (`plan.py` gates) cuts S7 in two (`rooms.tsv` components = 2): a 2 m sliver, then the main room at z 43.6–52. It does the same to L3 Clock Garden and A2. The benchmark's noisy-then-calm handover crosses public egress traffic, and the sofa reveal must fit in 8.4 m.

**5. Major: full-size guests stand right beside the forced-perspective village (§4).** The coil's inner edge is at r 11.2 (audit 01). The S9 show disk is at r 10.5, a gap of 0.7 m. The Attic landing is at +12, and the village's "first roof" is at +13.64. Adults on the top flight will have eyes at the village's roofline from 1–3 m away, next to full-scale guards. Audit 03 §4 says "keep full-scale railings out of that backdrop". The geometry does the opposite.

**6. Major: equal detail everywhere, with the wrong rooms in the low section (§17).** I took the 6,097 m² of public rooms by section class (`h.py`):
- 53% sit under a uniform 6 m storey;
- 10% sit under the 4.5 m north cap;
- 10% are double height (R2, R3);
- 6% is the void;
- 22% is Attic.

Every public room except S9 is a rectangle, chamfered or plain. The worksheets' crescents, forks and spirals exist only as finishes. Footprints stack almost exactly. The overlap ratio (intersection over union) is 0.73/0.92 for S3/L2/A3, 0.82/0.89 for S6/SHOW/A1, and 1.0 for the Pond rooms. So each deck repeats the same ceiling and outline. The only rooms with more than 6 m of section are both in the north-east and both vehicle rooms. The west half, which holds both benchmarks, has no vertical event and no secondary weenie.

**7. Major: the landmark is visible from almost everywhere (§17).** I sampled 1 m public cells and tested an unobstructed 2D line to S9 or the void edge, with rooms and cores treated as opaque. **75.6% of Station, 79.9% of Loop and 89.6% of Attic floor can see the spring.** The 685 "quiet" Station cells are mostly the north aisle and the cross-aisles. That leaves almost no dark ground between big moments (§12: "leave some areas dark"). It also means no secondary reveal exists on the public floor.

**8. Minor: palettes have no values, so §7's grayscale test cannot run.** The 60/30/10 swatches are names only. I picked representative hexes and estimated L\* values. Three neighbouring pairs likely collide:
- G1 cobalt (L\* ≈ 33) beside S5 charcoal (≈ 28);
- L1 black cherry (≈ 11), L6 dark plum (≈ 18) directly across, and S4 aubergine (≈ 16) under L6;
- L5 pale titanium (≈ 86) beside REST1 pale sage (≈ 83).

**9. Minor, test in 3D.** The train never enters the building. "Reappear high inside" happens only through the Attic north wall at TREE. The plan reserves 0 m² of interior planting. Every plant layer is a motif inside a tenant allowance, so decision 12's oversized edible landscape has no room yet. Water is deliberately local (audit 03 §6). As a result, no thread ties the exterior Dock and lagoon garden to the spring.

### Worksheet audit against §18

The six final checks per area:
- **Supported by the geometry:** the spring, R3 Skiffs, R2, Luna, the wheel, the entrance and the Pond stack.
- **Contradicted by the geometry:** L1 (height), L6 (dome), S3 (vault, giant and vista), S7 (stair aisle), Arrival (no shelf, mountain hidden) and the spiral (§4 conflict).
- **Unverifiable from the plan:** SD's long neck overhead (about 4.5 m under L6), A4's "high conservatory" (no daylight route, behind ST-NE) and the S9 village (no footprint). Test these in 3D.
- **Finish-dependent:** everything else, which is most areas. The "recognisable in grayscale" check is untestable for all areas until values are given.
- **"Always clear where to go next"** passes almost everywhere, because of defect 7.

## 4. Overlooked opportunities

- **Brief line 23: "put the audience in a recess."** A sunken Grin auditorium solves defect 1 and fulfils the brief.
- **Layered depth looking north.** The Loop overlook at the canyon, "open to skiffs", faces north. If the canyon's north wall were glazed above +6, a guest would see, from near to far:
  - planting in the canyon;
  - the train at SKY (z 86–90);
  - the mountain face.

  That is exactly the brief's near leaves, moving line of passengers and ridge. A 60 m face 35 m away fills a 58° view.
- **Wonka's working machinery between floors (decision 12).** Carry L3's marble run down through a slab slot to Station. Then a child has something real to "walk under" on the way to the tooth girl.
- **Let the spring overflow.** The water can run south under the brow and out to the Lantern Dock (20…38, z −40…−27). That makes one gravity-true thread from interior to exterior (§6), and the arrival can follow it back in.

## 5. Recommended changes

- **R1 Grin.** Pick one:
  - (a) Sink L1 to a stage floor at about +1.5. Guests enter at +6, and the audience steps down in a recess. The Station area below (S5, part of G1, about 360 m²) moves, and the proscenium gets about 7 m clear.
  - (b) Move TREE off the north face so the cap over x −40…−20 can rise to at least +16. Approvals B already says "relocate the crossing before raising the roof".
  - (c) Rebuild L1 on Station at −39…−20, z 56…79, with the Loop slab removed above it. That gives about 8.5 m under the +10.5 cap.

  Give L6 a flat vault or move it under the Attic.
- **R2 Goo.** Remove the Loop slab over the channel strip x −39…−33, z 22…38 (96 m²; L2 shrinks to about 100 m² or moves east). That creates a 6 × 16 m double-height slot about 10 m tall for Gloxnor, the pipe arches and the overhead falls.
  - Straighten the dry walk to run north along x ≈ −30. Shrink the arches toward the far end so 16 m reads as 30 m or more (§4).
  - Keep the opaque turn at the north end.
  - Move the entry to the south face, z 22, so a 6–8 m plain stretch separates the spring and the Goo.
- **R3 Mountain.** Give the mountain a footprint and a height in `SITE` before blockout. Move its shoulder to the north-east and east (diagram):
  - foot within 15 m of the SKY and RAIL platforms;
  - the Shelf grown to at least 20 m deep;
  - a rock arch carrying the train over the arrival walk, continuing into the interior brow on one bedding angle.

  Keep the ridge as a screen over freight (§15), but don't count it as the close mountain. Berm the west service frontage.
- **R4 Lagoon.** Move the cross-aisle to z 52–55.6, between S7 and the ST-NW/FL-NW cores, or give it a solid lined buffer. Then S7 becomes one 13 × 14 m room.
- **R5 Coil.** Hold at least 3 m between the show edge and the coil at +9 and above, or drop the village crown to +16 or higher, out of eye range at the top landing. Screen the guards behind the crown.
- **R6 Section variety.** Give each of the four public spokes one place with more than 6 m of height: R2's slot, the marble-run slot, Grin and the existing canyon. Break the stacked identical rooms on the west and east bands.
- **R7 Palettes.** Publish L\* targets per area, with at least 20 L\* between neighbours. Recolour one room in each pair from defect 8.

## 6. Decisions for Steven and Astra

1. **Grin volume:** sunken auditorium (R1a), raise the north roof by moving TREE (R1b), or rebuild Grin on Station (R1c).
2. **Close mountain:** move the mass to the north-east and east facing arrivals (R3), or keep it north behind freight and accept that guests never see it on arrival.
3. **Goo:** spend 96 m² of Loop on a double-height slot, or accept a 4.5 m low-ceiling version and rewrite the benchmark.
4. **Water:** reinstate one visible thread from spring to Dock, or confirm that local-only water is final.
5. **Lagoon quiet versus stair cross-aisle placement.**
6. **Village scale:** keep the forced perspective and move the coil, or make the village full scale.

**Document defects:** 1, 2, 3, 4, 5, 6 and 8.
**Test during 3D blockout:** 7, 9, the SD neck, the A4 daylight and the night version of every area (§12). Tune the spring's brightness so quiet rooms can stay dark.
