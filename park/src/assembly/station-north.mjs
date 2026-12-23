// Station north of the spring and east of x 13: the north departments, Tumble Yard, Skyway, the Rail door: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {buildCanyonHall} from '../lands/switchyard/canyon-hall.mjs'
import {buildSoftPlay} from '../lands/tumble-yard/soft-play.mjs'
import {buildShopInteriorLinings} from '../lands/switchyard/shop-interior-linings.mjs'
import {buildTurntableCourt} from '../lands/switchyard/turntable-court.mjs'
import {buildSleepingMech} from '../lands/diggings/sleeping-mech.mjs'
import {buildPrintShop} from '../lands/ink-arcade/print-shop.mjs'
import {buildGameRoom} from '../lands/game-night/game-room.mjs'
import {buildEastGate} from '../lands/star-post/east-gate.mjs'
import {buildCanyonCorners} from '../lands/switchyard/canyon-corners.mjs'
import {buildStationNorthTideActs} from '../lands/station-north/turn-of-the-tide-acts.mjs'
import {buildWheelBenchAndDepartures} from '../lands/switchyard/wheel-bench-and-departures.mjs'
import {buildYardWallReliefs} from '../lands/switchyard/yard-wall-reliefs.mjs'
import {buildSignalBridge} from '../lands/switchyard/signal-bridge.mjs'
import {buildSurveyWall} from '../lands/diggings/survey-wall.mjs'
import {buildSignalKeeper} from '../lands/switchyard/signal-keeper.mjs'

export function buildStationNorth() {
  buildShopInteriorLinings()
  buildCanyonHall()
  buildTurntableCourt()
  buildSleepingMech()
  buildPrintShop()
  buildGameRoom()
  buildEastGate()
  buildSoftPlay()
  buildCanyonCorners()
  buildWheelBenchAndDepartures()
  buildYardWallReliefs()
  buildSignalBridge()
  buildSurveyWall()
  buildSignalKeeper()
  buildStationNorthTideActs()
}
