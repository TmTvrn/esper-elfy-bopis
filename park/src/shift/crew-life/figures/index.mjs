// Makes a figure by id and keeps its state: where it stands, how it walks there, its mood and whether it is talking.
import {ottaline} from './ottaline.mjs'
import {pim} from './pim.mjs'
import {gutter} from './gutter.mjs'
import {pell} from './pell.mjs'
import {desk} from './desk.mjs'
import {brightly} from './brightly.mjs'
import {medic} from './medic.mjs'
import {wrapAngle} from '../../../core/math.mjs'

const MAKERS = {ottaline, pim, gutter, pell, desk, brightly, medic}
const turnTo = (from, to) => wrapAngle(to - from)

export function createFigure(id, {still = false, seed = 0} = {}) {
  const f = MAKERS[id](seed),
    g = f.group
  g.name = 'crew-' + id
  const s = {t: seed * 2.7, dist: 0, speed: 0, talk: 0, mood: 'calm', look: 0, act: 'idle', who: 0, still},
    at = {x: 0, z: 0, y: 0, yaw: Math.PI},
    path = []
  let talkFor = 0,
    face = Math.PI,
    home = Math.PI
  const self = {
    id,
    group: g,
    height: f.height,
    faceHeight: f.face,
    at,
    state: s,
    /** Plan meters: x east, z north, y up. yaw 0 looks north. */
    place(x, z, yaw = at.yaw, y = at.y) {
      Object.assign(at, {x, z, y, yaw})
      face = home = yaw
      path.length = 0
      sync()
    },
    /** Walks through these plan points at `pace` meters a second, then faces `yaw` if given. */
    walk(points, pace = 1.3, yaw) {
      path.length = 0
      path.push(...points)
      path.pace = pace
      path.yaw = yaw
    },
    get walking() {
      return path.length > 0
    },
    say(seconds) {
      talkFor = seconds
    },
    get talking() {
      return talkFor > 0
    },
    turn(yaw) {
      face = home = yaw
    },
    set(next) {
      Object.assign(s, next)
    },
    /** eye: {x, z} of whoever it may look at, in plan meters. */
    frame(dt, eye) {
      s.t += dt
      talkFor -= dt
      s.talk = talkFor > 0
      let moved = 0
      if (path.length) {
        let step = path.pace * dt
        while (step > 0 && path.length) {
          const [px, pz] = path[0],
            d = Math.hypot(px - at.x, pz - at.z)
          if (d <= step) {
            at.x = px
            at.z = pz
            step -= d
            moved += d
            path.shift()
          } else {
            face = Math.atan2(px - at.x, pz - at.z)
            at.x += ((px - at.x) / d) * step
            at.z += ((pz - at.z) / d) * step
            moved += step
            step = 0
          }
        }
        if (!path.length) face = home = path.yaw ?? face
      }
      s.dist += moved
      s.speed = dt > 0 ? moved / dt : 0
      let look = 0
      if (eye && !path.length) {
        const bearing = turnTo(home, Math.atan2(eye.x - at.x, eye.z - at.z)),
          near = Math.hypot(eye.x - at.x, eye.z - at.z) < 7
        // the head turns first, and only a long look turns the feet
        if (near) {
          face = Math.abs(bearing) > 0.9 || s.talk ? home + bearing : home
          look = -Math.max(-1, Math.min(1, turnTo(at.yaw, Math.atan2(eye.x - at.x, eye.z - at.z))))
        } else face = home
      }
      s.look = look
      at.yaw += turnTo(at.yaw, face) * Math.min(1, dt * 7)
      f.pose(dt, s)
      sync()
    },
    dispose() {
      g.removeFromParent()
      f.dispose()
    },
  }
  function sync() {
    g.position.set(at.x, at.y, -at.z)
    g.rotation.y = Math.PI - at.yaw
  }
  sync()
  return self
}
