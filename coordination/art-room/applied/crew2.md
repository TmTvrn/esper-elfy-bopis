# Art Room applied: crew2 seat (crew working rooms, back-of-house service read)

Owned files: `docs/plans/park/spring-arcade/crewfit.mjs`, `art-staff2.mjs` (its seat has finished) and this note plus [`crew2/`](crew2/). Nothing in `coordination/art-room/` outside `applied/` was touched, and `crew.mjs`, `dock.mjs`, `underway.mjs`, `art-crew.mjs`, `layout.json` and every layout fixture are unchanged. Rough blockout only: flat colours and primitives. Coordinates are x, height, north in plan metres (levels: 0 at y 0, 1 at y 6.08, B at y -4.5, B floor top -4.42). Checked with `node build.mjs` and a clean load (0 page errors) across every shot taken. All screenshots are 800 x 450 before and after pairs from the same camera in [`crew2/`](crew2/), named `<id>-before.jpg` and `<id>-after.jpg`; `_g` is grayscale and `_n` is night. The guiding light is `theme-park-visual-design.md`: the machinery hides, the crew side is still a designed place, one colour per job, one soft or striking form that tells you where to look first.

## 1. Studio #88, RH access panels in the rooms staff2 skipped

`art-staff2.mjs` already had one `accessPanel()`; I added a second placement block that calls the same function, so the 29 earlier panels and these 14 cannot drift apart. All 14 sit on a solid wall face, above that face's dressing and clear of doors, lifts, equipment and the crew tea annex (x -52.4..-51.5, z 14.1..16.27). Face = direction the panel front points. Bottom edge heights are absolute.

| Room | Wall | Panels (x, z, face, bottom edge) | Why there |
|---|---|---|---|
| MEP Power (L0) | west wall, inner face x -69.84 | (-69.84, 17.05) and (-69.84, 21.85), east, 2.7 | above switchgear tops (2.38), below the cable tray (4.2), between the cabinet drops |
| OPS Stock control (L0) | west face of the OPS1 cart lift core, x -44.15 | (-44.15, 47.2), west, 3.45 | above the lift's light rings, door is on the south face, 2.2 m rack aisle in front |
| FIRE Fire pumps (L0) | east partition, west face x -40.15 | (-40.15, 2.0) and (-40.15, 7.8), west, 2.5 | above the controllers (top 1.95) and the pump set (motor top about 1.0) |
| LOCK Changing hall (L1) | west wall, inner face x -69.96 | (-69.96, 22.3) and (-69.96, 28.4), east, 8.97 (2.9 above floor) | above the drying cupboards (2.3) and their "Drying" plate (to 2.75) |
| CAFE Free kitchen (L1) | east partition, west face x -40.15 | (-40.15, 1.9) and (-40.15, 7.75), west, 8.53 (2.45 above floor) | above the booth backs (top 1.55); lanterns hang 1 m off the wall |
| CTRL Show control (L1) | back (west) face of the monitor wall, x -57.5 | (-57.5, 32.5) and (-57.5, 35.4), west, 8.18 | the monitor wall's screens face east, so the service side gets the plant |
| LAUN Laundry (B) | west wall, face x -69.83 | (-69.83, 33.1) and (-69.83, 38.9), east, -2.35 | mid-bay between pilasters (z 30, 36, 42), under the frieze, same as the Underway runs |
| MAINT Maintenance (B) | north wall, face z 40.83 | (-57, 40.83) and (-51, 40.83), south, -2.35 | mid-bay between pilasters, above the red tool chests (top -3.3) |

Notes: CAFE panels hang on the partition the booths and serving line back onto, nowhere near the tea annex. CTRL's panels are on the back of the show wall, which is also why the screens stay clean. Duct stubs are 0.3 m for the tall L0 and L1 spots and 0.2 m under the Underway frieze, 0 on the CTRL back (the wall top leaves no room). Groups: `crewfit0`, `crewfit1`, `crew1`, `crewfitB`, so the level cut shows them with their rooms. Shots: `06_mep`, `21_ops_panel` (grazing, the panel is on the lift's side face), `04_fire_pumps`, `12_lock` and `19_lock_panel`, `13_cafe` and `18_cafe_panel`, `08_ctrl_back`, `10_laun_west`, `11_maint`.

## 2. Working rooms: one identity piece each, plus clutter that tells you the job

All in `crewfit.mjs` as one block before the night lamps, using the module's own helpers and palette (slate, hazard yellow, fire red, laundry aqua). Aisles stay at least 1.2 m. The cart route (x -58..-45.25 along z 42, 1.8 m swept strip from `service.md`), the Freight lift door faces and the fire lane (x -45..-43, z 0..4) are clear.

### OPS Stock control (L0, x -57..-44.2): the room had nothing, only black prep blocks and racks
- **Identity: the scan gate.** An RFID arch over the cart route at x -55.2: slate posts at z 40.1 and 43.0 with hazard feet, reader faces lit cyan, lintel at 3.3 to 3.78 with a lit cyan scan strip underneath and "Scan in" plates facing both ways. It reads as a doorway from either end of the 12 m cross aisle. Opening 2.5 m, headroom 3.3 m.
- **Receiving desk** on the QA block's north face (x -53.4..-49.8, z 37.62..38.5, top 1.04..1.1): two low monitors with lit data bars, three yellow hand scanners in ink cradles with red lamps, a label printer with a paper tongue, a "Stock control" plate on the block above.
- **Tote scale** (x -49.7..-48.8, z 37.95..38.85) with an orange tote on it and an amber readout.
- **Blade sign** "Stock control" hung over the desk aisle (x -51.6, 3.55..4.05, z 38.2..40.2), both faces.
- **Cage bay**: four loaded roll cages (teal, orange, plum, sky; wire sides, castors, yellow label cards) at x -48, -47.1, -46.2, -45.3, z 38.45, inside a taped outline against the Totes block, "Cage bay" plate. Two nested empty cages by the cold block (x -56.3, -56.15), a red pallet jack with a yellow grip (x -54.2, forks toward the aisle), a white and teal cold tote stack (x -55.65..-55.15) and a "Cold stock" plate.
- **Marked cart route**: dashed yellow edge lines at z 41.04 and 42.88 and yellow chevrons every 2.6 m along z 42, x -57.6..-45.6.
- Shots: `01_ops_desk`, `02_ops_gate`, `03_ops_cages` plus `01_ops_desk_g` (grayscale) and `01_ops_desk_n` (night). Night adds one cool lamp over the desk.

### FIRE Fire pumps (L0, x -49.5..-40.15, z 0..11): empty floor before, a pump house now (the "Fire pumps" pylon already pointed here)
- **Identity: two red fire pumps** on skids against the east partition (x -43.05..-40.25, z 4.45..5.55 and 6.45..7.55), each a motor with six cooling ribs, a volute disc, a gauge, and a name plate ("Pump 1", "Pump 2"). Blue water supply stubs run in from a blue header at x -44.3 (z 4.4..9.0, up to a riser at 4.6), red discharge risers up to a manifold at y 2.2, then a red main along the wall side at y 4.1 on hangers.
- Plus: a small blue jockey pump (z 8.25..8.95), two tall red controller cabinets with lit window and green, amber and red lamps (z 0.5..2.3, against the wall), a hose reel cabinet (z 3.05..3.95) and a red keep-clear floor border with hatching.
- **Sightlines**: a wall plate "Fire pumps" over the pumps and a red blade "Fire pumps" at z 3.6 over the fire lane that the south door sees first.
- Fire lane x -45..-43 from the south exit stays empty up to z 4. Walk gap between header and skid is 1.45 m.
- Shots: `04_fire_pumps`, `05_fire_lane`, `04_fire_pumps_g`, `04_fire_pumps_n` (night adds a warm red lamp).

### MEP Power (L0, x -70..-66, z 14..26): the switchgear row already read well
- **Identity strengthened: feeds.** Four black cable drops from the overhead tray into each cabinet top at x -69.55 (z 15.85, 18.25, 20.65, 23.05) with yellow tags, so the room reads as "power comes in here".
- Black insulating floor mat with a yellow edge in front of the cabinets, a red lockout locker with six padlocks, a hard-hat dome and a "Lockout" plate (z 24.35..25.15), an extinguisher at the south end, two cable drums (orange wrap) by the north tape.
- Shots: `06_mep`, `06_mep_g`.

### CTRL Show control (L1, x -57.5..-54, z 31..37): already a lit console bank and 15 screens
- **Identity strengthened: a show clock.** Amber seven-segment "19:30" over the monitor wall (z 32.7..35.3, 4.1 to 4.6 above the floor) hung from the ceiling on two rods, "Show clock" plate above, readable from the glazed gallery on the Loop.
- Flight cases (black, chrome corners, yellow stencil bar) stacked in the south-west corner, kept off the console wings.
- Shots: `07_ctrl_front`, `07_ctrl_front_n`, `20_ctrl_overview`, and `08_ctrl_back` for the panels.

### LAUN Laundry (B, x -70..-63.6): costume rail and folding table were already there
- **Costume rail made a landmark**: hat shelf above it (x -69.4..-64, y 2.14) with nine round hat boxes in jewel colours, a plum "Costume rail" plate with gold letters on two posts, six white garment covers hung between the costumes.
- **Pressing counter** (x -69.6..-67.9, z 35.95..36.65): steam press with a lever and four status lamps, ironing board beside it (x -67.6..-66, z 35.85..36.25), two woven laundry baskets with linen at the folding table's west end. 1.5 m left between the table and the pressing counter.
- Shots: `09_laun`, `09_laun_n`, `14_laun_rail`, `15_laun_press`, `10_laun_west` (panels).

### MAINT Maintenance (B, x -59.4..-48): parts wall, benches, hoist and tool shadow boards were already there
- **Work-order board** on the east face of the parts locker (z 33.0..35.6, 1.1 to 2.1 above the floor): hazard-yellow frame, "To do / Doing / Done" columns with pinned coloured cards, header plate. It sits where the walk from the door ends, not behind the shadow boards.
- Two tyre stacks (4 and 3 high) in the south-west corner, a yellow-railed rolling parts cart with orange and teal bins (x -56.9..-56.0, z 35.6..36.2, 1.5 m from the locker board).
- Shots: `11_maint`, `11_maint_g`, `11_maint_n`, `16_maint_board`, `17_maint_wide`.

### CAFE and LOCK
Panels only (table above). No dressing changes: both rooms are the crew seat's and were already full.

## Before and after at a glance
Grayscale reads: the yellow-on-slate OPS desk, gate and cages and the red pump set stay distinct in `01_ops_desk_g` and `04_fire_pumps_g`. Night: `01_ops_desk_n`, `04_fire_pumps_n`, `07_ctrl_front_n`, `09_laun_n`, `11_maint_n`.

## Flags for Steven and the director
- **Clock time is a placeholder.** The show clock reads 19:30, a typical first-show time. Change `digit(...)` calls in `crewfit.mjs` if you want another.
- **Lift core panel (OPS) is on a fixture face.** OPS has no solid wall of its own (it is an open hall of racks), so its one panel is on the west face of the OPS1 lift core. If the lift is later re-skinned, move it.
- **CAFE and LOCK still have no free solid wall near their open frontages**, so each got two panels on the partition or west wall only. The CAFE north wall (z 16.3) and the Locker hall south face are not solid in the blockout.
- **FIRE faces the yard.** The room's south side is open to the apron in the blockout; the pumps live on the east partition so they do not sit in the line of the fire lane door. If the south wall gets built, the controllers could move to it.
- **Underway frieze height assumption**: the LAUN and MAINT panels use the same 2.15 m bottom edge as the Underway runs (staff2). The north wall's shadow boards hide the MAINT panels from the bench side by design; they read from the back corridor and the cart bay.
- No brand marks, no humans, and no crew figures were added.
