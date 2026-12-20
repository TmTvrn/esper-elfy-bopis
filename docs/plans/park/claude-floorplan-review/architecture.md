# Architecture and spatial composition · Spring Arcade R2 (a7f16655)

Seat: architecture. Diagram: [architecture.svg](architecture.svg), the Loop deck plus a north-wing section. My measurement scripts are in `fpr/architecture-run/` (measure.py, ring.py, lines.py, vis.py, grid.py). They import Astra's `plan.py` read-only and use a 0.1 m distance transform, radial rays from the void edge, orthogonal line sweeps and best-fit column grids.

## 1. Verdict: not ready

**Not ready for 3D development as a fixed footprint.** Two things are good: the plan is internally consistent, and its central move is strong (a low entry soffit, then the spring void). Even so, the geometry does not yet deliver the guide's spatial ambitions, and one benchmark room cannot physically fit. Grin Theatre sits under a roof capped at +10.5 m on a +6 m floor. That leaves about 3.4 m of clear height for the Devoura proscenium. The hub ring narrows to 3.8 m at every lift landing. Between the pods, 44–58% of each public deck is undifferentiated floor, and there are no dense aisles to contrast with it. The submission has no building sections, so every room on L0 and on L1 south of z 54 has the same 5.65 m ceiling. The mountain has no geometry at all. A massing-only blockout to test sections is fine. Fixing the footprint is not.

## 2. Preserve

- **The entry squeeze and reveal.** The entry court is 10 m wide between IMP (x −7) and S1F (x 3). It runs 13.8 m from the door to the void edge, under the DIN slab and a 2.85 m brow (sheet 07). This is the guide's §2 squeeze-and-reveal and decision 12's "small door, vast room" done properly, in section. The spring is the one clear tall landmark the brief asks for.
- **Stacking discipline.** Cores, Pond WCs (22–34, 1–12 on all three decks) and the band rooms (x ±22…±39) align vertically. Structure, risers and plumbing all benefit.
- **The stepped plates:** 82 m deep, then 80, then 54, with the 26 × 24 m canyon open to Skiffs. This is the start of §4 shrinking floors and an honest second overlook.
- **The helix itself.** The numbers are honest: 1:12.25, 1.85 m flats and 4.186 m minimum headroom (verify.py). It is the spiral ramp the brief asked to try.
- **The service bar and the Underway.** The west staff bar and the 1,600 m² Underway keep the machinery off the public floor, as §15 asks.
- **Full void accounting** and the compact 388 m perimeter.

## 3. Critical defects

**1 · Critical · Grin and the north Loop have no height. (Document defect.)** transit.py:129 caps the north roof (x −40…40, z 56…82) at +10.5 m. transit.md confirms the cap is hard, with 0.39 m left under the train. L1 is at +6, so Grin (L1, −39…−20, 58…79) gets 4.5 m from floor to the top of the roof. I assumed 8–9 m bays with 0.75 m roof beams and 0.35 m of build-up, which leaves **≈3.4 m clear**. A column-free 19 m theatre at span/12 leaves **≈2.6 m**. The benchmark proscenium reads at three to four performer heights, roughly 6–7 m, and needs rigging for a mechanical stage. Approvals row L checks headroom only at Skiffs and receiving. L6 (z 53–66) and the 4 m bypass share the same ceiling. The guest result is a horror theatre with an office ceiling, and the art cannot be built at the drawn height.

**2 · Major · The hub ring is the narrowest route in the building. (Document defect.)** Radial rays from r 14.2 give clear widths of **3.80 m** at PL-W and PL-E on all three decks, **4.05 m** at PL-N and **3.80 m** at DIN on L1. Each pinch is also a lift landing with a 4 × 4 m queue lobby (plan.py `lobbies`). Astra's own requirement in approvals row N is 4.1 m for two carts plus a stopped party. Meanwhile 52% of L0 commons lies within a clear width of 8 m or more. The hierarchy is inverted: the main loop is narrower than the leftover space. Queues, through traffic and void-edge viewing all meet in the same 3.8 m.

**3 · Major · A field of pods instead of a composed plan. (Document defect.)** Commons are **44.0% of L0, 56.2% of L1 and 57.7% of L2** public plate. Neon's own README condemned Study 03 for 46.3% dead gaps. There are 28 public rooms with a median of 174 m², and 16 of them have aspect ratios of 1.6 or less. They are chamfered boxes on a common grain, and fixture footprint is 1.4% of room area (91.94 of 6,356.77 m²). The largest clearings are 14–14.6 m across. They are the four lift and freight-lift corners at (±15, 43) and (±18, 18), so the "breathing space" doubles as service and queue space. Straight vistas run **60 m** at x −21.5 on L0, **80 m** wall to wall at z 43.5 on L1 and **70 m** at z 49.75 on L2. The spring has a 2D line of sight from **61% / 60% / 73%** of commons cells on L0 / L1 / L2 (§17, "landmark visible from everywhere").

Steven's "leave room to breathe" note asks for a contrast: walk from a dense toy aisle into a broad clearing. Here there are no dense aisles, and the clearings are residue. §2 hide and show, loops and secondary landmarks need bends and enclosure that the plan does not draw.

**4 · Major · One ceiling everywhere, no sections. (Document defect.)** Double-height area at L0 is only the spring (633.5 m²) plus the canyon (624 m²), **19% of 6,560 m²**. Everything else on L0, and everything on L1 south of z 54, has the same 5.65 m clear height. There is no reflected ceiling plan or building section, only two sightline sketches on sheet 07. The brief says "sketch each transition in section", and §8 asks for the ceiling to change at each threshold. Without sections, §17's "same ground, light and skyline" is the default outcome.

**5 · Major · The mountain and berm have no footprint, and the train never comes inside. (Document defect.)** Sheet 02 shows the basalt ridge as hatching about 30–60 m north, beyond the track. No landform, height or interior rock mass appears anywhere, so decision 11 exists only in worksheets.md prose. Arrival from the south faces the motor court and parking, with no §2 berm. SKY (z 84–88) and TREE (z 54–58 at +12, on the north roof) both lie outside every enclosed plate. The brief asks the train to "reappear high inside the building". Here it is seen only through roof glazing over Skiffs.

**6 · Major · The helix and the overlook compete for one annulus. (Partly a document defect, partly a blockout test.)** The helix makes 2.6 coils in r 11.2–14.2, 184 m of ramp from L0 to L2, which takes 204 s at 0.9 m/s. Between slabs it needs a support ring: about 12 columns at ≤8 m on r ≈ 14.4, or columns in the S9 pool. Neither is drawn, though verification.md says "no supports inferred". At the L1 and L2 void edges a coil passes at a different height at every angle. With opaque guards, about 32% of the perimeter puts a guard band at standing eye height (a 1.45 m band in a 4.6 m pitch). On §4 scale: full-size people on the coil pass the +9.1 drop and the +13.64 village. The village sits exactly at L2 eye height (12 + 1.65), so from L2 it is read level, not overhead. That contradicts "a village overhead".

**7 · Minor · No structural grid. (Blockout test.)** I swept grid offsets for the best fit. An 8 m grid still puts **23 of 90** interior columns in L0 commons and 8 in the spring void. A 9 m grid gives 18 of 72, and a 12 m grid gives 9 of 42. The largest clear circle on L0 is 18 m at (5.1, 57.8). "Keep columns off all checked paths" (approvals L) cannot hold, because the checked paths cover the whole commons.

**8 · Minor · The Goo Sluice is too short. (Document defect.)** The dry walk is a 52° arc at R9.5, which is **8.6 m**, inside a 17 × 16 m room. The benchmark gets its force from a long tunnel of receding pipe arches, a §4 depth trick that needs 25–40 m of length.

**9 · Minor · Freight lifts open into the public clearings.** FL-SW (−29, 20), FL-SE (29, 20), FL-NW (−17.2, 51.75) and FL-NE (18.5, 51.75) land on public commons at every deck, inside the clearings listed in defect 3. The operations seat should confirm the stocking cost.

## 4. Overlooked opportunities

- **Grin as the "audience in a recess".** The brief asks for exactly this. A theatre sunk from L1 into L0 gets about 9 m of height and turns defect 1 into the plan's second vertical event.
- **Columns as trunks.** Defect 7's unavoidable columns can carry the walk-under canopy over the paths, which is what Steven's Rainforest Cafe note and §5 layered biomes need. §3 "Making rock float" suggests disguising each support as a hanging root.
- **One mountain, many jobs (§16, DisneySea).** The canyon's east wall (x 40, z 56–80) could be the inside face of the exterior mountain, with the train tunnelling through it at +12.
- **The 18 m L0 pocket at (5, 58)** could be the designed "broad clearing": planted, with borrowed light from a slot in the L1 slab.
- **Shrinking floors.** L2 could use a smaller grain (smaller pods, lower soffits) rather than repeating L0's 17 m bands, so the top floor reads farther away.

## 5. Recommended changes

1. **Sink Grin.** Keep the L1 entrance at z 58, open the L0 slab under −39…−20, 58…79, and put the stage at L0+0.6 under the +10.5 cap, about 8.5 m clear. The rake descends from the bypass, so the scare is entered downward. This displaces S5 and G1 (362 m²). Re-home them in the L0 north pocket (−4…14, 56…69) and in a thinned GX. Alternatively, swap Grin into the canyon (8.1 m clear) and move Skiffs to the old Grin footprint on L1 (396 m², more than R3's 317 m²).
2. **Widen the ring to at least 6 m.** Move PL-W and PL-E from x ±19.6 to ±22.4 and recess their lobbies into the S3/L2/A3 and S6/SHOW/A1 bands, about 32 m² per room per deck. Move PL-N north to z 50.5 and nudge S2/S4. Pull DIN's north edge back to z 8.4 (−37 m²) for 5.4 m, and re-row the tables.
3. **Compose the commons.** On each deck, name three deliberate clearings of at least 14 m. Tighten the rest into 4.5–6 m streets lined with denser fixtures. Stagger the band pods by ±3 m so the z 40–43.6 crossing and the x ±21.5 north–south lines bend every 20–25 m. Each bend should reveal a secondary landmark (§2).
4. **Draw four sections and a reflected ceiling plan per deck:** north–south at x 0 and x −29, east–west at z 28 and z 68. Use three ceiling classes: compressed thresholds of 2.6–3.2 m over 3–5 m, the standard 5.65 m, and tall rooms (spring, canyon, Grin).
5. **Give the mountain a contour plan.** Bring a mass of at least 24 m against the north wall (z 82–110), and add a berm on the south-west arrival edge. Enclose TREE in a rock-cut station (z 54–62, roof about +17) so the train surfaces inside.
6. **Draw the helix support** as about 12 root-like columns on r 14.4. Add one void-edge balcony on the PL-N sector where the coil passes at least 2.3 m below. Specify glass guards throughout.
7. **Fix an 8.4 m grid** aligned to the x ±22 bands now, and theme the commons columns.
8. **Merge S3 and S7 into one 30 m linear sluice** (z 22–52) with pipe arches at 3–4 m pitch that shrink toward the far end (§4).
9. **Move the four freight shafts** into the band rooms, behind back-of-house vestibules.

## 6. Decisions for Steven and Astra (priority order)

1. **Grin:** sink it into L0 (−362 m² of L0 sales), swap it into the canyon (lose the Skiffs overlook), or raise the north roof and move the train crossing (affects grade and cost).
2. **Ring:** a 6 m hub ring at the cost of about 100 m² per deck, or keep 3.8 m and rely on timed lift calls.
3. **Commons:** keep the open-hall "field of pods", or consolidate into denser streets plus a few named clearings. I recommend consolidating.
4. **Village:** a forced-perspective town overhead (raise it to at least +16 and screen the helix from it), or a full-detail diorama at L2 eye level.
5. **Helix:** keep it wrapped around the Tidekeeper with a drawn support ring, or move it to a secondary void and free a clean overlook.
6. **Mountain:** enclose TREE inside a rock mass now, or accept a train that stays outside the building.
7. **Storeys:** keep a uniform 6 m, or give the north wing an 8 m band, as in Study 03.
