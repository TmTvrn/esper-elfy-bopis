// The giant toy vehicle displays of the Switchyard rooms (Cycles x 15..23, Crawler Canyon x 23..40, both z 70..82; Skiff Works
// x 15..40, z 56..70) and one small table in the High Orchard on level 2. Toys are about two metres so they read at cart height.
// Coordinates: x, height, north (plan metres). The hover pads match the VEYR cars in the guest lot (outdoors/guest-lot-cars.mjs).
import {ctx} from '../../core/scene-context.mjs'
import {rig, slab} from './toy-display-kit.mjs'
import {dirtAngel} from './dirt-angel-bike.mjs'
import {launchPits} from './launch-pits.mjs'
import {radbug} from './radbug-crawler.mjs'
import {turboShift} from './turbo-shift.mjs'
import {hoverGear} from './hover-gear.mjs'
import {updraft} from './updraft-table.mjs'

const Y2 = ctx.D.levels['2'] + 0.08

export function buildVehicleDisplays() {
  const {group} = ctx
  // Level 0 pieces share one group so the deck cutaways show them with the floor.
  const g0 = group('vehicles0')
  dirtAngel(g0)
  launchPits(g0)
  radbug(g0)
  turboShift(g0)
  hoverGear(g0)
  // A4 (level 2): one small display table at the south end of the Moon Buddies island, beside the existing run.
  const g2 = group('vehicles2')
  const f = rig(30.8, Y2, 40.9, 0, 1)
  const top = slab(f, 0, 0, 3.0, 1.4, 0.46, '#2b2540', '#f4ecd8', '#8ee32e')
  // Updraft is authored front at +lz and shown facing south, the walk-in side of the table.
  updraft(rig(31.75, Y2 + top, 40.9, 0, 1.0, {mirror: true}), g2)
  ctx.sign('Updraft Sky Seeds', 30.8, Y2 + 0.2, 40.9 - 0.76, 2.4, 0.2, '#2b2540', 0, '#f4ecd8')
}
