// The Opal Atelier court, the jewelry cluster around the counter on level 2. The call order is the drawing order.
import {courtKit} from './court-kit.mjs'
import {buildPinWall} from './pin-wall.mjs'
import {buildBroochCounter} from './brooch.mjs'
import {buildCourtCanopy} from './canopy.mjs'
import {buildJewelBays} from './jewel-bays.mjs'
import {buildWandDrum} from './wand-drum.mjs'
import {buildCourtFloor} from './court-floor.mjs'

export function buildAtelierCourt(floor) {
  const kit = courtKit(floor)
  buildPinWall(kit)
  buildBroochCounter(kit)
  buildCourtCanopy(kit)
  buildJewelBays(kit)
  buildWandDrum(kit)
  buildCourtFloor(kit)
  kit.finish()
}
