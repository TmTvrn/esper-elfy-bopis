// Level 1 and the Grin hall: builds every part in order, then lines the plain walls and puts a frieze over the open shopfronts.
// Coordinates are those of data/layout.json.
import {buildSkyGate} from '../lands/collectors-quarter/sky-gate.mjs'
import {buildCastParade} from '../lands/collectors-quarter/cast-parade.mjs'
import {buildShowground} from '../lands/midway/showground.mjs'
import {buildSmallRooms} from '../lands/loop/small-rooms.mjs'
import {buildGrinHouse} from '../lands/grin/theatre-house.mjs'
import {buildTesselMorrow} from '../lands/grin/tessel-morrow.mjs'
import {buildSignsOfUse} from '../lands/loop/signs-of-use.mjs'
import {buildHushedCove} from '../lands/clockwork-garden/hushed-cove.mjs'
import {TOP} from '../core/place-model.mjs'
import {buildShopfrontFrieze, buildWallLining} from '../style/shopfronts.mjs'
import {gatherStillModel, flushMergedModels} from '../motion/merged-models.mjs'
import {buildHourShows} from '../lands/loop/hour-show.mjs'
import {buildGlassMovement} from '../lands/clockwork-garden/glass-movement.mjs'
import {buildOpenOven} from '../lands/canopy-market/open-oven.mjs'
import {buildGrinTourCanvas} from '../lands/midway/grin-tour-canvas.mjs'
import {buildListeningRoomFront} from '../lands/collectors-quarter/listening-room-front.mjs'
import {buildOverheadWonders} from '../lands/loop/overhead-wonders.mjs'
import {buildBackstageWalls} from '../lands/grin/backstage-walls.mjs'
import {buildGrinFoyer} from '../lands/grin/foyer.mjs'
import {buildPuppetStage} from '../lands/midway/puppet-stage.mjs'
import {buildStairOpenings} from '../building/stair-openings.mjs'
import {buildBigTickPendulum} from '../lands/clockwork-garden/big-tick-pendulum.mjs'
import {buildListeningCeiling} from '../lands/collectors-quarter/listening-ceiling.mjs'
import {LANDS} from '../core/lands.mjs'

export function buildLoopLevel() {
  buildSkyGate()
  buildCastParade()
  buildShowground()
  buildSmallRooms()
  buildGrinHouse()
  buildTesselMorrow()
  buildSignsOfUse()
  buildHushedCove()
  buildHourShows()
  buildGlassMovement()
  buildOpenOven()
  buildGrinFoyer()
  buildPuppetStage()
  buildStairOpenings()
  buildBigTickPendulum()
  buildListeningCeiling()
  gatherStillModel('Loop · wall linings', 'props1', b => {
    const Q = ['#3b2a58', '#7a2340', LANDS.collect.metal[0]],
      M = ['#2c4560', '#5d7f9a', '#ff9a52'],
      h = 3.4
    for (const [p, q] of [[[-7, 60.2], [-7, 69.4]], [[-7, 72.6], [-7, 80]], [[-7, 80], [-19, 80]]])
      buildWallLining(b, p, q, h, ['#2b3759', '#4a3c78', LANDS.clock.metal[0]])
    for (const [p, q] of [
      [[-2.4, 76.1], [-2.4, 71.5]],
      [[-2.4, 67.5], [-2.4, 63]],
      [[-2.4, 63], [7, 63]],
      [[7, 63], [7, 71.2]],
      [[7, 74.2], [7, 76.1]],
    ])
      buildWallLining(b, p, q, h, Q)
    buildWallLining(b, [5, 60], [5, 56], h, Q)
    for (const [p, q] of [[[7, 76.2], [2.2, 76.2]], [[0.6, 76.2], [-2.4, 76.2]]])
      buildWallLining(b, q, p, h, Q)
    for (const [p, q] of [[[-2.4, 78.25], [-2.4, 76.1]], [[4.75, 78.25], [-2.4, 78.25]]])
      buildWallLining(b, p, q, h, M)
    for (const [p, q] of [
      [[26, 51.95], [26, 51.05]],
      [[26, 47.95], [26, 46.7]],
      [[26, 44.6], [26, 43.05]],
      [[35.4, 51.95], [26, 51.95]],
      [[35.4, 43.05], [35.4, 51.95]],
    ])
      buildWallLining(b, p, q, 5.5, M)
    // the metre behind the Listening Room's screen leads nowhere: one panel carries the screen on to the north wall, one shuts the south end
    b.box(0.14, 3.3, 2.06, -18.95, TOP + 1.65, 79, {c: ['#4b2f74', '#6d4a9a']})
    b.box(0.2, 0.14, 2.06, -18.92, TOP + 0.1, 79, {c: '#2b3759'})
    b.box(0.17, 0.05, 2.06, -18.93, TOP + 2.9, 79, {c: '#ff9a52'})
    b.box(1.06, 3.3, 0.14, -19.5, TOP + 1.65, 60.08, {c: ['#3b2a58', '#5e4379']})
    buildWallLining(b, [-40, 20.6], [-37.1, 20.6], 5.5, M)
    buildWallLining(b, [-37.1, 38.6], [-40, 38.6], 5.5, M)
  })
  // The Attic floor ends at z 55.5 and the lower north roof starts at 56: one beam closes the slot, a frieze faces it on the street.
  gatherStillModel('Loop · step in the ceiling', 'props1', b => {
    b.box(80, 2.4, 1, 0, 10.98, 56.05, {c: '#241d38'})
    buildShopfrontFrieze(b, 'clock', [-40, 55.5], [-7, 55.5], 9.42, 11.62)
    for (const [p, q] of [[-7, 6.2], [14.8, 16.3]])
      buildShopfrontFrieze(b, 'collect', [p, 55.5], [q, 55.5], 9.42, 11.62) // open between: the seven bays of the Figure Vault stand here, the beam closes the slot above them
  })
  gatherStillModel('Loop · shopfront friezes', 'props1', b => {
    const Z = 11.62
    buildShopfrontFrieze(b, 'clock', [-35.5, 39], [-26, 39], 10.72, Z)
    buildShopfrontFrieze(b, 'market', [20.5, 7.55], [-13.5, 7.55], 10, Z)
    buildShopfrontFrieze(b, 'market', [-13.55, 7.5], [-13.55, 12.1], 10.8, Z)
    buildShopfrontFrieze(b, 'market', [20.55, 0], [20.55, 7.5], 10, Z)
    buildShopfrontFrieze(b, 'collect', [5, 48], [16, 48], 10.8, Z)
    buildShopfrontFrieze(b, 'clock', [-24.75, 25], [-24.75, 35], 9.8, Z)
    buildShopfrontFrieze(b, 'clock', [-24.8, 35.05], [-28.1, 35.05], 9.8, Z)
    buildShopfrontFrieze(b, 'clock', [-30.8, 24.95], [-24.8, 24.95], 9.8, Z)
    buildShopfrontFrieze(b, 'midway', [35.5, 11.55], [26.5, 11.55], 10, Z)
    buildShopfrontFrieze(b, 'clock', [-16.3, 52.05], [-18.7, 52.05], 10, Z, false) // Reed Baths stands here: nothing hangs before its name
  })
  buildListeningRoomFront()
  buildGrinTourCanvas()
  buildOverheadWonders()
  buildBackstageWalls()
  flushMergedModels()
}
