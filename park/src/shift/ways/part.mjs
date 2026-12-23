// The ways: lines in the floor, crew doors, the lift, the parcel tube, the scooter dock, and what only crew know.
import {rideLines} from './plain.mjs'
import {createLineView} from './view/lines.mjs'
import {createLineGlow} from './view/line-glow.mjs'

export function createWaysPart(kit) {
  let lines = null,
    view = null,
    glow = null
  const shown = new Set()

  function begin(day) {
    lines = rideLines(kit.layout, day.world)
    view = createLineView(day.world, lines)
    kit.scene.add(view.root)
    glow = createLineGlow(kit.scene, day.world, lines, {still: kit.still})
  }
  function frame(day, eye, dt, now) {
    const {me} = day,
      // the round court looks up and down through three floors
      court = Math.hypot(me.x - day.world.eye.x, me.z - day.world.eye.z) < day.world.eye.r + 15
    shown.clear()
    shown.add(me.l)
    if (court && '012'.includes(me.l)) for (const l of '012') shown.add(l)
    view.show(shown)
    glow.frame(me, now)
  }
  function end() {
    view?.dispose()
    glow?.dispose()
    view = glow = lines = null
  }
  return {name: 'ways', begin, frame, end, lines: () => lines}
}
