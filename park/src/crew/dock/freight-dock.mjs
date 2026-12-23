// The freight dock, one file per area: the apron with the landing pad, the dock hall, the waste bay
// and the Drive Up yard. Coordinates are x, height, north (plan metres).
import {createDockKit} from './dock-kit.mjs'
import {buildApron} from './apron.mjs'
import {buildDockHall} from './dock-hall.mjs'
import {buildWasteBay} from './waste-bay.mjs'
import {buildDriveUp} from './drive-up.mjs'
import {buildDockNightLights} from './dock-night.mjs'

export function buildFreightDock() {
  const env = createDockKit()
  buildApron(env)
  buildDockHall(env)
  buildWasteBay(env)
  buildDriveUp(env)
  buildDockNightLights(env)
}
