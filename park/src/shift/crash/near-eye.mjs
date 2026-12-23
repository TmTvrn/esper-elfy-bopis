// Nothing that has fallen may hang in your face; what lies at your feet is a meter away and stays. A piece closer than that to
// the eye shrinks away, and is back in full size when you have moved on. What is still flying past in the first moment may come
// as close as it likes.
import {Quaternion, Vector3} from 'three'

export const NEAR = {gone: 0.4, full: 0.85, fresh: 0.7, fast: 7} // meters, meters, seconds, and the share it changes each second
const P = new Vector3(),
  Q = new Quaternion()

/** How far the eye is from the nearest of a body's boxes. */
function gap(b, eye) {
  P.copy(eye).sub(b.p1).applyQuaternion(Q.copy(b.q1).invert())
  let best = Infinity
  for (const {box, ball, can, at = [0, 0, 0]} of b.shapes) {
    const [w, h, d] = box || (ball ? [ball * 2, ball * 2, ball * 2] : [can[0] * 2, can[1], can[0] * 2])
    best = Math.min(
      best,
      Math.hypot(
        Math.max(0, Math.abs(P.x - at[0]) - w / 2),
        Math.max(0, Math.abs(P.y - at[1]) - h / 2),
        Math.max(0, Math.abs(P.z - at[2]) - d / 2),
      ),
    )
  }
  return best
}

export function keepClear(pile, eye, dt) {
  for (const b of pile.bodies) {
    if (b.tag?.doll || !b.shapes || !b.wear) continue
    b.age = (b.age || 0) + dt
    if (b.age < NEAR.fresh) continue
    if (b.size === 1 && P.copy(eye).distanceToSquared(b.p1) > 25) continue
    const want = Math.min(1, Math.max(0.001, (gap(b, eye) - NEAR.gone) / (NEAR.full - NEAR.gone)))
    if (Math.abs(want - b.size) < 0.004) {
      if (b.size !== want && want === 1) pile.resize(b, 1)
      continue
    }
    pile.resize(b, b.size + (want - b.size) * Math.min(1, dt * NEAR.fast))
  }
}
