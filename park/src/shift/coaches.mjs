// Riding the drawn trains on a walk: which coach stands at the platform, getting in, and going along with it.
import {Vector3} from 'three'
import {wrapAngle} from '../core/math.mjs'

export function createCoaches({scene, levels, stops, eyeHeight}) {
  let cars = null
  // The drawn coaches, if the trains are running. A coach counts as standing once it has not moved for a moment.
  function coach() {
    cars ??= (l => {
      scene.traverse(o => {
        if (/^express \d+ car \d+$/.test(o.name)) l.push({o, p: new Vector3(), was: new Vector3(1e6, 0, 0), still: 0, ry: 0})
      })
      return l
    })([])
    return cars
  }
  function trains(dt) {
    for (const c of coach()) {
      c.o.getWorldPosition(c.p)
      c.still = c.p.distanceTo(c.was) < 0.004 ? c.still + dt : 0
      c.was.copy(c.p)
    }
  }
  const ride = new Vector3()
  function carry(roam, head) {
    // sitting in a coach: go where it goes, and turn with it
    const a = roam.aboard,
      c = a.car,
      o = c.o,
      m = roam.me
    o.updateWorldMatrix(true, false)
    ride.set(0, 1.86, 0).applyMatrix4(o.matrixWorld)
    const e = o.matrixWorld.elements,
      h = Math.atan2(e[0], -e[2])
    if (a.h != null) head.yaw += wrapAngle(h - a.h)
    a.h = h
    Object.assign(m, {x: ride.x, z: -ride.z, y: ride.y - eyeHeight, yaw: head.yaw})
    m.l = Object.keys(levels)
      .filter(l => '012'.includes(l))
      .sort((p, q) => Math.abs(m.y - levels[p]) - Math.abs(m.y - levels[q]))[0]
    a.at =
      c.still > 0.6
        ? Object.keys(stops).find(k => Math.hypot(stops[k][0] - m.x, stops[k][1] - m.z) < 14 && Math.abs(stops[k][2] - m.y) < 3) || null
        : null
  }
  /** The coach to board: one, 'wait' if none stands here, or null if there are no trains or this is no stop. */
  function atPlatform(roam) {
    const m = roam.me
    if (!roam.stop() || roam.aboard || roam.link() || !coach().length) return null
    const c = coach()
      .filter(c => c.still > 0.6 && Math.abs(c.p.y - m.y) < 3)
      .map(c => [Math.hypot(c.p.x - m.x, -c.p.z - m.z), c])
      .sort((a, b) => a[0] - b[0])[0]
    return c && c[0] < 7 ? c[1] : 'wait'
  }
  return {watch: trains, carry, atPlatform, seat: ride}
}
