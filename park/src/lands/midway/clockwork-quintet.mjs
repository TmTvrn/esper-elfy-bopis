// The Midway (floor 1): the Clockwork Quintet bandstand against the north screen wall, three game cabinets by the east glass,
// Jinglebop's meeting ring and the performer door. Coordinates: x, height, north in plan metres.
// Lift lobby x 26..27.6, bandstand x 27.6..35.2 / z 31.1..34.9, host cordon x 29.05..31.75 / z 25.55..28.25, cabinets
// x 38.7..39.95 / z 25.2..28.8. The through route (x 35.5..40, z 29..35) is never built on.
import {quintetKit} from './quintet-kit.mjs'
import {buildMidwayFloor, buildBunting, buildMidwayNightLamps} from './midway-floor-bunting-and-lamps.mjs'
import {buildBandstand} from './quintet-bandstand.mjs'
import {buildMaestro, buildPulseGardenPlayer, buildTaffyPlayer, buildRiftPlayer, buildEchoMixPlayer} from './quintet-players.mjs'
import {buildBandBackdrop, buildStageDoorCallLamp, finishQuintetMeshes} from './quintet-backdrop.mjs'
import {buildGameCabinets} from './game-cabinets.mjs'
import {buildGreetingPocket} from './jinglebop-host.mjs'
import {buildPerformerDoor} from './performer-door.mjs'

export function buildClockworkQuintet() {
  const kit = quintetKit()
  buildMidwayFloor(kit)
  buildBandstand(kit)
  buildMaestro(kit)
  buildPulseGardenPlayer(kit)
  buildTaffyPlayer(kit)
  buildRiftPlayer(kit)
  buildEchoMixPlayer(kit)
  buildBandBackdrop(kit)
  buildStageDoorCallLamp(kit)
  finishQuintetMeshes(kit)
  buildGameCabinets(kit)
  buildGreetingPocket(kit)
  buildPerformerDoor(kit)
  buildBunting(kit)
  buildMidwayNightLamps(kit)
}
