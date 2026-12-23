// The ways: lines in the floor, crew doors, the parcel tube, the scooter dock, and what only crew know.
import {rideLines} from './plain.mjs'
import {DOORS, lockDoors, lockedWords} from './doors.mjs'
import {openTube} from './tube.mjs'
import {openDock} from './dock.mjs'
import {openDiscoveries} from './discoveries.mjs'
import {createLineView} from './view/lines.mjs'
import {createLineGlow} from './view/line-glow.mjs'
import {createDoorView} from './view/doors.mjs'
import {createTubeView} from './view/tube.mjs'
import {createDockView} from './view/dock.mjs'
import {createBoardView} from './view/boards.mjs'

export function createWaysPart(kit) {
  let lines = null,
    lineView = null,
    found = null,
    open = [], // what changed the day's floor, to be put back
    seen = [] // what draws: {frame(day, dt, now), event?, dispose()}
  const shown = new Set()

  function begin(day) {
    const {world} = day
    lines = rideLines(kit.layout, world) // laid first: they run through doorways whether or not you can open them yet
    lineView = createLineView(world, lines)
    kit.scene.add(lineView.root)
    const glow = createLineGlow(kit.scene, world, lines, {still: kit.still})
    const tube = openTube(day, lines),
      dock = openDock(day, lines),
      boards = openDiscoveries(day, lines),
      locks = lockDoors(world, day.keys)
    lockedSpots(day, locks.locked)
    found = boards
    open = [tube, dock, found, locks].filter(Boolean)
    seen = [
      lineView,
      {frame: (day, dt, now) => glow.frame(day.me, now), dispose: glow.dispose},
      createDoorView(kit, world, locks.locked),
      createTubeView(kit, world, tube),
      dock && createDockView(kit, world, dock),
      createBoardView(kit, world, found, lines),
    ].filter(Boolean)
  }
  function lockedSpots(day, locked) {
    for (const d of DOORS.filter(d => locked.has(d.id)))
      for (const side of [-1, 1]) {
        const words = lockedWords(d.key),
          use = () => day.say(`${d.name}. ${words.text}.`, 'warn')
        day.spots.push({l: d.l, x: d.x + side * 0.9, z: d.z, r: 1.3, ...words, use})
      }
  }
  function frame(day, eye, dt, now) {
    const {me, world} = day,
      // the round court looks up and down through three floors
      court = '012'.includes(me.l) && Math.hypot(me.x - world.eye.x, me.z - world.eye.z) < world.eye.r + 15
    shown.clear()
    for (const l of court ? '012' : me.l) shown.add(l)
    lineView.show(shown)
    for (const s of seen) s.frame?.(day, dt, now)
  }
  function event(e) {
    for (const s of seen) s.event?.(e)
  }
  function end() {
    for (const s of seen) s.dispose()
    for (const o of open.reverse()) o.close?.()
    seen = []
    open = []
    lines = lineView = found = null
  }
  return {name: 'ways', begin, frame, event, end, lines: () => lines, found: () => found}
}
