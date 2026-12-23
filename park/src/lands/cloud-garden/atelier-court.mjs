// The Opal Atelier court, the jewelry cluster around the counter on level 2. The call order is the drawing order.
import {courtKit} from './atelier-court-kit.mjs'
import {buildPinWall} from './atelier-pin-wall.mjs'
import {buildBroochCounter} from './atelier-brooch.mjs'
import {buildCourtCanopy} from './atelier-canopy.mjs'
import {buildJewelBays} from './atelier-jewel-bays.mjs'
import {buildWandDrum} from './atelier-wand-drum.mjs'
import {buildCourtFloor} from './atelier-court-floor.mjs'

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
