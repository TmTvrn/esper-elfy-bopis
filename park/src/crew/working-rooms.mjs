// The working crew rooms, one file per room. This file builds them in drawing order.
// One colour per job so a new starter can read the building from the lift: orange clock-in and briefing,
// teal, sky and indigo lockers, aqua showers and laundry, plum, rose and gold wardrobe, indigo and cyan
// show control, hazard yellow and ink maintenance. The crew side is square and stepped, with one round form
// per room to say where to look first. Coordinates are x, height, north (plan metres).
import {ctx} from '../core/scene-context.mjs'
import {createRoomKit} from './room-kit.mjs'
import {buildClockInRoom} from './clock-in-room.mjs'
import {buildSwitchgear, buildSwitchgearFeeds} from './switchgear-room.mjs'
import {buildLockerRoom} from './lockers/index.mjs'
import {buildShowers, buildReadyWalk} from './lockers/showers.mjs'
import {buildWardrobeRoom} from './wardrobe-room.mjs'
import {buildShowControlRoom, buildShowControlClock} from './show-control/index.mjs'
import {buildBriefingArea} from './briefing-corner.mjs'
import {buildLaundryRoom, buildPressingCorner} from './underway/laundry-room.mjs'
import {buildMaintenanceShop, buildMaintenanceBoard} from './underway/maintenance-shop.mjs'
import {buildStockControlRoom} from './stock-control/index.mjs'
import {buildFirePumpRoom} from './fire-pump-room.mjs'
import {buildRoomNightLights} from './room-night-lights.mjs'

export function buildWorkingRooms() {
  const {put, box, beam, tube, sign, group} = ctx
  const {bx, cyl, dot, discX, discZ, chevron, rect, mirror, mirrorX} = createRoomKit()
  buildClockInRoom({group, bx, sign, box, put, discX, beam, rect, chevron})
  buildSwitchgear({bx, dot, put, rect, tube, sign})
  const {Y} = buildLockerRoom({group, bx, sign, box, beam, rect, mirror, discZ, dot})
  buildShowers({Y, rect, bx, sign, cyl, beam, put, dot, box, discZ, mirrorX})
  buildReadyWalk({group, rect, Y, bx, chevron, mirror, sign, put, dot, beam})
  buildWardrobeRoom({put, Y, mirror, box, dot, sign, beam, cyl, bx, tube, rect})
  buildShowControlRoom({rect, Y, bx, dot, cyl, put, sign, box, beam})
  buildBriefingArea({group, bx, discZ, sign, cyl, beam, dot, box, rect, put})
  const {SB, CB} = buildLaundryRoom({group, rect, bx, discZ, dot, cyl, beam, put, sign, tube})
  buildMaintenanceShop({rect, SB, box, bx, put, sign, beam, dot, cyl, CB})
  // Second pass: one identity piece per room, plus clutter that tells you the job. Aisles stay 1.2 m or more;
  // the cart route (x -58 to -45.25 along z 42, 1.8 m swept) and the fire lane (x -45..-43, z 0..4) stay open.
  buildStockControlRoom({bx, cyl, discX, group, rect, chevron, sign, put, dot, beam})
  buildFirePumpRoom({group, rect, put, bx, dot, discX, discZ, beam, sign})
  buildSwitchgearFeeds({group, rect, tube, bx, sign, put, cyl})
  buildShowControlClock({group, bx, dot, sign, beam})
  buildPressingCorner({group, bx, SB, put, sign, beam, dot})
  buildMaintenanceBoard({group, bx, SB, sign, box, put, beam, discX})
  buildRoomNightLights({group})
}
