// The south of the park, from the front door to the spring: calls each builder in drawing order.
// Coordinates here are the plan's own (layout.json), so relocation does not move them.
import {buildKeelEntrance} from '../lands/tide-court/keel-entrance.mjs'
import {buildPostOffice} from '../lands/star-post/post-office.mjs'
import {buildCareCourt} from '../lands/star-post/care-court.mjs'
import {buildRoadFrontWindows} from '../outdoors/road-front-windows.mjs'
import {buildWayToCars} from '../outdoors/way-to-the-cars.mjs'
import {buildLagoonMural} from '../lands/tide-court/lagoon-mural.mjs'
import {buildFigureNamePlates} from '../people/figure-name-plates.mjs'
import {buildLostAndFound} from '../lands/star-post/lost-and-found.mjs'
import {buildSouthEastStairHall} from '../building/south-east-stair-hall.mjs'
import {buildCliffSpring} from '../outdoors/front-cliff-spring.mjs'
import {buildWaterGauges} from '../lands/pipe-row/clean-water-gauges.mjs'
import {buildPickupCounter} from '../lands/star-post/pickup-counter.mjs'
import {buildSettlingRun} from '../lands/pipe-row/settling-run.mjs'
import {buildFirstAidRoom} from '../lands/star-post/first-aid-room.mjs'
import {buildDriveUpGuestSide} from '../outdoors/drive-up-guests.mjs'
import {buildGreenery} from '../building/greenery.mjs'
import {buildGeodeGate} from '../outdoors/geode-gate.mjs'

export function buildStationSouth() {
  buildKeelEntrance()
  buildPostOffice()
  buildSettlingRun()
  buildRoadFrontWindows()
  buildCareCourt()
  buildWayToCars()
  buildLagoonMural()
  buildFigureNamePlates()
  buildLostAndFound()
  buildSouthEastStairHall()
  buildPickupCounter()
  buildWaterGauges()
  buildCliffSpring()
  buildGeodeGate()
  buildFirstAidRoom()
  buildDriveUpGuestSide()
  buildGreenery()
}
