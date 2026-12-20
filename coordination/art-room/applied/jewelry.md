# Art Room applied: jewelry seat

Scope: Products #38-41 (Plume Shard) and the master ledger extension to Products 17-58 (documentation only, see [ledger.md](ledger.md)). The only scene file changed is `docs/plans/park/spring-arcade/art-jewelry.mjs`. Plan metres: x east, z north, y up. Level 1 floor is y 6. Source notes: [Products 27-43](../Products-027-043.md). Nothing was deleted or overwritten; every Plume Shard rendering stays in `art-source`.

## Plume Shard (#38-41)

Verdict: keep #38 and develop more small pins near the Calyx flower jewelry and wands. Retire #39 and #41. The comment on #40 also sounds like a retirement but is less clear.

| # | Image | Verdict | In the scene |
|---|---|---|---|
| 38 | Plume Shard (retail kiosk card) | Keep, preferred. Develop more small pins in its language | Hero card on the new spinner, plus 40 small pins |
| 39 | Plume Shard shoulder clasp (Neon) | Retire | Not modelled |
| 40 | Plume Shard Open | Unclear, reads like a retirement. Recorded as an inferred retire; **flagged for Steven** | Not modelled. Its wide open-fan wing idea survives only because #38's fan already carries it |
| 41 | Plume Shard Pack | Retire | Not modelled |

### What was already there

- Plume Shard stock exists only as a stock face on the Understone peg wall (`S5/W`, level 0, x -2 to 5, z 69.05, face centre x 1.416 m along the run, `placement-schedule.tsv` row `plume-shard`). It is a plain boxed face among others. No pins, no card, no display.
- Calyx has no art in the scene. The Calyx prisms (`calyx-dawn`, `calyx-tide`, `calyx-dusk`) stand in the Vinyl Vault's east release glass (`L6/E`, level 1, x 14.8 to 15.4, z 48.5 to 51.5, 3.0 m long, facing west). `art-jewelry.mjs` was an empty scaffold.

### Where "near Calyx" is

Calyx lives in three places in the park files. The scene models only one of them:

- **Calyx release glass (`L6/E`, Vinyl Vault, level 1).** The only Calyx fixture in the blockout. This is where I placed the pins.
- Calyx Orbit flower, the floor demo with the reversible wand (vendor brief `calyx-orbit-flower`, Understone `S5`, level 0). A set (`visit-cradle`) with no model yet in the blockout.
- Calyx Orbit pin, cuff and rings (`calyx-orbit-pin`, `-cuff`, `-rings`, Opal Atelier `A1`, level 2). Stock rows are vendor design files only, with no fixture.

So the nearest Calyx in the scene is the release glass, and that is where the "small pins near Calyx" now stand. See the open questions.

### What I placed

**Plume Shard pin spinner** at (15.1, 6, 53.3), level 1, group `jewelry1`. It stands on the east wall just north of the Calyx release glass: 1.4 m clear of the glass end (z 51.5), 1.35 m clear of the north run (`L6/W`, z 55.05), 1.2 m clear of the island (ends x 13.5). Overall height 3.0 m.

- **Plinth:** black drum, radius 0.4 m, 0.35 m high, with a silver band and a steel collar (to y 6.55).
- **Mast:** silver, through the four cards.
- **Four faces:** black cards 0.5 m wide, 1.32 m tall (y 6.58 to 7.9), turned 200, 290, 20 and 110 degrees so no face stares at the glass. Each card has a silver keyline, a lit jade header strip and five peg rows of two pins with a steel lip under each row. 40 pins in all.
- **Hero card (#38):** on a brushed silver foot above the cards at y 8.03 to 8.96, a black card with the fine silver triangle, the full fan with its pink triangular jewel inside it, and "PLUME SHARD" in a silver sign. Two-sided; the back repeats the fan without the sign.
- **Four colourways, one contrasting jewel each:** teal and pink (#38 itself), indigo-blue and amber, emerald and coral, violet-teal and mint. One colourway per card.

**Pin vocabulary.** Every part comes from #38: black card, silver triangle, overlapping iridescent vanes, a single tall opal vane, silver rivets, one jewel. Six originals, mixed across the rows:

1. **Fan:** #38 in miniature (three tiers of vanes cascading from a top jewel, one opal vane).
2. **Quill:** one tall opal vane on a silver shaft with a teal tip and two small base vanes.
3. **Triangle:** the card's silver triangle as a frame round a single teal vane.
4. **Orbit:** a silver crescent and bead, after the small crescent hook on the card, with three vanes hanging.
5. **Wing:** a wide spread of vanes, the open position of the reversible clasp.
6. **Clasp:** an inverted silver fan plate hanging three vanes, the pink stone set above.

No humans or Earth animals are drawn (the vanes are abstract alien forms), no real marks, and no Esper Elfy logo.

### Screenshots

Camera set through `window.study`; the viewer is `Sixth-Berth.html`, opened once with no page errors.

| View | Before | After |
|---|---|---|
| Looking east along the Vault, spinner at the end of the aisle | [before](jewelry/before-w.jpg) | [after](jewelry/after-w.jpg) |
| From the south-west, glass case on the right, spinner beyond | [before](jewelry/before-s.jpg) | [after](jewelry/after-s.jpg) |
| Close: hero card and two faces | [before](jewelry/before-c.jpg) | [after](jewelry/after-c.jpg) |
| Night, lit header strips and jewels | none | [after](jewelry/after-night.jpg) |

## Ledger extension (Products 17-58)

Added 43 rows to [ledger.tsv](ledger.tsv): one per position for Products #17 to #58, in the same columns and status rules, plus a placeholder row for #59 (marked unclear; the artwork table ends at #58). Totals are now 275 rows (Studio 149, Vehicles 67, Products 59). [ledger.md](ledger.md) carries the new counts, the applied-versus-pending table (now checked against the pushed seat branches), the new checklist items and Steven's food direction. The Studio #80 row is unchanged: a black goo rework for the Goo Sluice, with no outside names.

Applied as Steven's newer calls: retired #22, #26, #32, #37, #43, #48, #49, #51, #52, #56, #57; #42 is the preferred Prismmilk (keep-preferred); #58 is the main vegetarian burger counter (keep-preferred); #46 and #59 are unclear.

Choices I made that you may want to override, all in the tsv: #17 recorded unclear (no intelligible verdict, #16 stands); #23 keep-preferred ("approved as is") and #24 keep; #50 keep (candidate, to be compared with Studio #91); #55 keep with a typography rework; #27-28 reject ("pass on the displays"); #33-35 each salvage-element (combine into one Embercup).

## Open questions for Steven

1. **Where is Calyx for the pins?** I used the Calyx release glass in the Vault (the only Calyx in the blockout). If you meant the Understone flower with the wand (the floor demo) or the Opal Atelier jewelry (pin, cuff, rings), neither is modelled yet, and the spinner would move beside whichever you build.
2. **#40 Plume Shard Open.** Retired by inference only. Confirm, or keep it as the open-fan reference.
3. **Existing Plume Shard stock on the Understone peg wall** (`S5/W`) stays where the schedule has it. Should the schedule move Plume Shard to the new spinner so the product is not in two places? That is a plan-seat change; I did not touch the schedule.
4. **Pin count and scale.** The pins are drawn about 0.19 m tall so they read at cart height in blockout; real pins would be a third of that size. Say if you want them true to scale.
