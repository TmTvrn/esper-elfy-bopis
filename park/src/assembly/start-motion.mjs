// Everything that moves by itself in the park, in the order it starts. Machines take their parts out of the finished park,
// so this runs after the park is built, and the order decides who takes a part first.
// All of it follows the one clock in core/clock.mjs, and at t = 0 stands in the pose the still scene had.
import {report} from '../motion/near-camera.mjs'
import {runTrains} from '../motion/sky-trains.mjs'
import {runSpringBoats} from '../motion/spring-boats.mjs'
import {runSwayAndSteam} from '../motion/sway-and-steam.mjs'
import {runAfterDark} from '../motion/after-dark.mjs'
import {runClock, runClockStrike} from '../lands/clockwork-garden/clock-machines.mjs'
import {runMidway} from '../lands/midway/midway-machines.mjs'
import {runStarPost} from '../lands/star-post/star-post-machines.mjs'
import {runGooSluice} from '../lands/pipe-row/goo-machines.mjs'
import {runSkyway} from '../lands/switchyard/skyway/racers-motion.mjs'
import {runChoir, runMoonLanterns} from '../lands/cloud-garden/choir-and-moon-lanterns.mjs'
import {runGrinEyes} from '../lands/grin/blinking-eyes.mjs'
import {runTuggers} from '../crew/machines/tote-tuggers.mjs'
import {runFreightDrop} from '../crew/machines/freight-drop.mjs'
import {runOrderFlow} from '../crew/machines/order-flow.mjs'
import {runWasteLine} from '../crew/machines/waste-line.mjs'
import {runLifts} from '../crew/machines/lift-doors.mjs'
import {runHosts} from '../people/hosts.mjs'
import {buildHourlyActs} from '../lands/star-post/hourly-acts.mjs'

// The freight drop waits for the trains, so it comes after them.
const MACHINES = [
  runTrains,
  runSpringBoats,
  runClock,
  runClockStrike,
  runMidway,
  runStarPost,
  runGooSluice,
  runSkyway,
  runChoir,
  runMoonLanterns,
  runGrinEyes,
  runTuggers,
  runFreightDrop,
  runOrderFlow,
  runWasteLine,
  runLifts,
  runHosts,
  runSwayAndSteam,
  runAfterDark,
  buildHourlyActs,
]

/** What runs, for window.study and the checks: the trains, the freight, the tuggers and which machines found their parts. */
const moves = {machines: report}

export function startMoves() {
  for (const start of MACHINES) start(moves)
  return moves
}
