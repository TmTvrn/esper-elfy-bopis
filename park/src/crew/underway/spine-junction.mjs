// Shift change at Spine Street: the scene at the middle junction of the crew level. All of it is merged vertex colour
// (two extra draw calls for the glass, no sprites), and tugger and walking lanes stay clear.
import {createJunctionKit} from './junction-kit.mjs'
import {buildTankAndGantry} from './junction-tank-and-gantry.mjs'
import {buildServiceBays} from './junction-service-bays.mjs'
import {buildCrewLounge} from './junction-lounge.mjs'

export function shiftChange() {
  const kit = createJunctionKit()
  buildTankAndGantry(kit)
  buildServiceBays(kit)
  buildCrewLounge(kit)
  kit.flush()
}
