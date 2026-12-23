// Shift change at Spine Street: the scene at the middle junction of the crew level. All of it is merged vertex colour
// (two extra draw calls for the glass, no sprites), and tugger and walking lanes stay clear.
import {createJunctionKit} from './kit.mjs'
import {buildTankAndGantry} from './tank-and-gantry.mjs'
import {buildServiceBays} from './service-bays.mjs'
import {buildCrewLounge} from './lounge.mjs'

export function shiftChange() {
  const kit = createJunctionKit()
  buildTankAndGantry(kit)
  buildServiceBays(kit)
  buildCrewLounge(kit)
  kit.flush()
}
