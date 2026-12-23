// Somebody gets hit: a flight with arms and legs everywhere, a bounce or two, a dizzy moment on the floor, a few sharp words
// without words, and back to what they were doing. Nobody is ever hurt; a hit is something that happens to their dignity.
import * as T from 'three'
import {GROUPS} from './pile.mjs'

export const TUMBLE = {
  far: 0.62, // share of the hit's speed that becomes flight
  high: [2.6, 0.42], // upwards: at least this, and this much more for each m/s
  most: 9, // no faster than this
  spin: 0.95, // turns come from the speed too
  rest: 0.32, // seconds lying still
  dizzy: 1.5,
  waits: 12, // seconds somebody stays dizzy at most when a stretcher is on its way
  cross: 1.25,
  walk: 2.3, // meters a second on the way back
}
const UP = new T.Vector3(0, 1, 0),
  A = new T.Vector3(),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  E = new T.Euler(),
  {sin, cos, PI, min, max, hypot, abs, atan2} = Math,
  ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)),
  over = t => (t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2), // a little too far, then back
  toward = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k

/**
 * figure: from createFigure, standing in a scene. from {x, y, z, yaw}: its feet, in scene meters; push {x, z}: the hit, m/s.
 * home() says where it belongs now, {x, z, yaw} in scene meters, or null to stay where it got up. me() is where whoever did
 * it stands, and done() hears the end. Returns {frame(dt), land(speed), end(), state, x, y, z, wait}.
 */
export function tumble({pile, figure: f, from, push, home, me, done, stars, sound, still}) {
  const {root, limbs} = f,
    seed = Math.random() * 9,
    hard = min(TUMBLE.most, hypot(push.x, push.z)),
    way = new T.Vector3(push.x, 0, push.z).normalize(),
    seat = f.half * 0.42, // how high the hips are when it sits
    head = new T.Vector3(),
    at = new T.Vector3(from.x, from.y + f.half, from.z),
    turn = new T.Quaternion().setFromAxisAngle(UP, from.yaw)
  let t = 0,
    clock = 0,
    calm = 0,
    yaw = from.yaw,
    speed = hard,
    squash = 1,
    jolt = 0,
    floor = from.y,
    walked = 0,
    lie = null
  const body = still
    ? null
    : pile.add({
        shapes: [{can: [0.21, f.tall * 0.62], at: [0, -f.tall * 0.1, 0]}, {ball: 0.22, at: [0, f.tall * 0.36, 0]}],
        at,
        turn,
        v: [way.x * hard * TUMBLE.far, TUMBLE.high[0] + hard * TUMBLE.high[1], way.z * hard * TUMBLE.far],
        // heels over head, away from the hit, with a twist
        spin: [way.z * hard * TUMBLE.spin, (Math.random() - 0.5) * 5, -way.x * hard * TUMBLE.spin],
        mass: 14,
        bounce: 0.52,
        grip: 0.45,
        drag: 0.12,
        group: GROUPS.limb,
        fast: true,
        wear(matrix, b) {
          at.lerpVectors(b.p0, b.p1, b.k)
          turn.slerpQuaternions(b.q0, b.q1, b.k)
        },
      })
  const doll = {
    state: 'fly',
    wait: false,
    figure: f,
    x: at.x,
    y: at.y,
    z: at.z,
    /** Landed with this speed: flatten, and a puff of stars. */
    land(v) {
      squash = max(0.55, 1 - v * 0.055)
      jolt = 0
      if (v > 3.4) stars.burst(at.x, at.y - 0.2, at.z, 5, 0.7)
    },
    frame(dt) {
      t += dt
      clock += dt
      steps[doll.state](dt)
      // a squashed thing springs back past itself
      jolt += ((1 - squash) * 210 - jolt * 11) * dt
      squash = max(0.5, min(1.4, squash + jolt * dt))
      f.squash(squash)
      doll.x = root.position.x
      doll.y = root.position.y
      doll.z = root.position.z
    },
    end() {
      if (doll.state === 'gone') return
      if (body) pile.drop(body)
      root.parent?.remove(root)
      f.free()
      doll.state = 'gone'
    },
  }
  if (body) {
    body.tag = {doll, size: 'M'}
    pile.stir = true
  }
  const go = next => {
      doll.state = next
      t = 0
    },
    stand = () => {
      doll.end()
      done()
    },
    limb = (k, x, z = 0, y = 0) => limbs[k]?.rotation.set(x, y, z),
    place = (x, y, z, q) => {
      root.position.set(x, y, z)
      root.quaternion.copy(q)
    }
  function flap(power) {
    const w = clock * 17 + seed
    limb('armR', -1.5 + sin(w) * 1.5 * power, 0.5 + 0.8 * power * abs(sin(w * 0.7)))
    limb('armL', -1.5 + sin(w + 2.4) * 1.5 * power, -0.5 - 0.8 * power * abs(cos(w * 0.7)))
    limb('legR', sin(w * 0.8) * 0.9 * power, 0.16 * power)
    limb('legL', sin(w * 0.8 + 2.7) * 0.9 * power, -0.16 * power)
    limb('head', sin(w * 0.9) * 0.3 * power, sin(w * 1.3) * 0.4 * power)
  }
  // Up on its seat, legs out in front, the head going round. k: how far it has come from lying to sitting.
  function sit(k) {
    const w = clock * 5
    Q.setFromAxisAngle(UP, yaw).multiply(Q2.setFromEuler(E.set(-0.2 + sin(w) * 0.09, 0, cos(w) * 0.13)))
    Q2.copy(lie.q).slerp(Q, max(0, min(1, k)))
    place(lie.at.x, lie.at.y + (floor + seat - lie.at.y) * k, lie.at.z, Q2)
    limb('legR', -1.45 * k, 0.24)
    limb('legL', -1.45 * k, -0.24)
    limb('armR', -0.5 * k, 0.5)
    limb('armL', -0.5 * k, -0.5)
    limb('head', sin(w) * 0.28, cos(w) * 0.34)
    head.set(0, f.tall * 0.54, 0).applyQuaternion(root.quaternion).add(root.position)
  }
  const steps = {
    fly(dt) {
      if (!body) return stand()
      const v = body.rb.linvel(),
        w = body.rb.angvel(),
        fast = hypot(v.x, v.y, v.z)
      speed += (fast - speed) * min(1, dt * 9)
      if (t < 0.12) squash = 1.22 // stretched as it is flung off
      flap(min(1, speed / 3.5 + 0.1))
      place(at.x, at.y, at.z, turn)
      calm = fast < 0.7 && hypot(w.x, w.y, w.z) < 2.4 ? calm + dt : 0
      if (calm < TUMBLE.rest && t < 3.6) return
      if (at.y > floor + 1.4) floor = at.y - 0.3 // it landed on top of something, and sits there
      lie = {at: at.clone(), q: turn.clone()}
      A.set(0, 0, 1).applyQuaternion(turn)
      yaw = atan2(A.x, A.z)
      pile.drop(body)
      go('sit')
      sound('dizzy', doll)
      stars.ring(() => (doll.state === 'sit' || doll.state === 'dizzy' ? head : null))
    },
    sit() {
      sit(over(min(1, t / 0.42)))
      if (t > 0.42) go('dizzy')
    },
    dizzy() {
      sit(1)
      if (t > (doll.wait ? TUMBLE.waits : TUMBLE.dizzy)) go('up')
    },
    up(dt) {
      const k = ease(t / 0.36),
        hop = sin(PI * min(1, t / 0.36)) * 0.28,
        to = me()
      yaw = toward(yaw, atan2(to.x - lie.at.x, to.z - lie.at.z), min(1, dt * 9))
      Q.setFromAxisAngle(UP, yaw).multiply(Q2.setFromEuler(E.set(-0.35 * (1 - k), 0, 0)))
      place(lie.at.x, floor + seat + (f.half - seat) * k + hop, lie.at.z, Q)
      for (const s of ['legR', 'legL']) limb(s, -1.45 * (1 - k))
      for (const s of ['armR', 'armL']) limb(s, -0.9 * (1 - k))
      if (t > 0.36) {
        squash = 0.8
        go('cross')
        sound('gasp', doll)
      }
    },
    // A fist in the air and a stamp of the foot.
    cross(dt) {
      const to = me(),
        shake = sin(t * 30),
        stamp = t % 0.42 < 0.12
      yaw = toward(yaw, atan2(to.x - lie.at.x, to.z - lie.at.z), min(1, dt * 6))
      place(lie.at.x, floor + f.half, lie.at.z, Q.setFromAxisAngle(UP, yaw + shake * 0.03))
      limb('armR', -2.5 + shake * 0.34, 0.12)
      limb('armL', 0.35, -0.85)
      limb('legR', stamp ? -0.7 : 0)
      limb('legL', 0)
      limb('head', -0.16, shake * 0.1)
      if (stamp && t % 0.42 > 0.1) squash = 0.93
      if (t > TUMBLE.cross) go('home')
    },
    home(dt) {
      const to = home()
      if (!to) return stand()
      const dx = to.x - root.position.x,
        dz = to.z - root.position.z,
        far = hypot(dx, dz)
      if (far < 0.12 || t > 9) return stand()
      const step = min(far, TUMBLE.walk * (1 + max(0, far - 4) * 0.3) * dt),
        w = (walked += step) * 7.5
      yaw = toward(yaw, far > 0.5 ? atan2(dx, dz) : to.yaw, min(1, dt * 8))
      floor += (from.y - floor) * min(1, dt * 6)
      place(
        root.position.x + (dx / far) * step,
        floor + f.half + abs(sin(w)) * 0.05,
        root.position.z + (dz / far) * step,
        Q.setFromAxisAngle(UP, yaw),
      )
      limb('legR', sin(w) * 0.7)
      limb('legL', -sin(w) * 0.7)
      limb('armR', -sin(w) * 0.6)
      limb('armL', sin(w) * 0.6)
      limb('head', 0)
    },
    gone() {},
  }
  place(at.x, at.y, at.z, turn)
  return doll
}
