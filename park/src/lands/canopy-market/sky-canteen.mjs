// The Sky Canteen on Canopy Market (floor 1, x -35.5..-13.5, z 0..12, floor y 6): the Dripburger, Melt House and Jelly Milk
// counters face east at x -17.55 with their queue lane beside them; pickup is at the table to the north.
import {skyCanteenKit} from './sky-canteen-kit.mjs'
import {buildKitchenLine} from './kitchen-line.mjs'
import {buildBurgerCounter} from './burger-counter.mjs'
import {buildMeltHouseAndJellyMilk} from './melt-house-counter.mjs'
import {buildMenuGantry} from './menu-gantry.mjs'
import {buildSourceGarden} from './source-garden.mjs'
import {buildQueueAndPickup, buildTrayReturn, buildCanteenNightGlow} from './canteen-queue.mjs'

export function buildSkyCanteen() {
  const kit = skyCanteenKit()
  buildKitchenLine(kit)
  buildBurgerCounter(kit)
  buildMeltHouseAndJellyMilk(kit)
  buildMenuGantry(kit)
  buildSourceGarden(kit)
  buildQueueAndPickup(kit)
  buildTrayReturn(kit)
  buildCanteenNightGlow(kit)
}
