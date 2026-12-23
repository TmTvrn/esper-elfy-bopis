// Where the ride is drawn: between its last two steps, just as far as the eye is.
import {wrapAngle} from '../../../core/math.mjs'

/** eye is the drawn place of the player. Returns {x, y, z, heading, slip, lean, at}, at being the share of the step gone by. */
export function drawnRide(me, eye) {
  const r = me.ride,
    dx = me.x - r.at0[0],
    dz = me.z - r.at0[1],
    d = dx * dx + dz * dz,
    a = d > 1e-7 && d < 4 ? Math.min(1, Math.max(0, ((eye.x - r.at0[0]) * dx + (eye.z - r.at0[1]) * dz) / d)) : 1,
    mix = (from, to) => from + (to - from) * a
  return {
    x: eye.x,
    y: eye.y,
    z: eye.z,
    at: a,
    heading: r.was.heading + wrapAngle(r.heading - r.was.heading) * a,
    slip: mix(r.was.slip, r.slip),
    lean: mix(r.was.lean, r.lean),
  }
}
