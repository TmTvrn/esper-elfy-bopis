// How a thing comes apart once it has been hit: its frame, the lumps that stood on it, its packs and what spills out of it, as
// bodies with a push. All the taste of a crash is in here; where it comes from and where it goes back to is in falling.mjs.
import * as T from 'three'
import {GROUPS} from './pile.mjs'
import {spillOf} from './spills.mjs'

export const FALL = {
  lean: [1.1, 3.4], // a tipping thing goes over at least this fast: rad/s at first, and how much faster each second
  over: 1.05, // until it leans this far, in radians, and is left to itself
  back: 0.24, // a shelf on a wall first knocks against it for so long, then comes down on you
  toss: 0.34, // the share of the cart's speed that packs take with them
  late: [0.35, 0.75], // seconds of silence before the last pack, which had held on, lets go
  arc: 0.85, // seconds it takes to hop to the middle of your view ...
  ahead: 3, // ... which is so many meters before you
}
const LOOSE = new Set(['bursts', 'slides', 'bounces'])
const UP = new T.Vector3(0, 1, 0),
  ONE = new T.Vector3(1, 1, 1),
  A = new T.Vector3(),
  B = new T.Vector3(),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  M = new T.Matrix4()
const rnd = (a, b) => a + Math.random() * (b - a) // only looks: nothing in the day depends on it

export function createLauncher({pile, dress, levels, still}) {
  /** state: {b, pieces, bodies}. Fills bodies, each with `home` (its matrix when all is well) and take(). */
  function launch(state, blow) {
    const b = state.b,
      p = state.pieces,
      y = levels[b.l]
    const push = LOOSE.has(b.how) ? open(b, blow, state.pieces.place) : new T.Vector3(blow.dx, 0, -blow.dz),
      front = new T.Vector3(0, 0, 1).applyQuaternion(Q.setFromAxisAngle(UP, b.turn)),
      // a shelf on a wall can only come down on you
      way = b.wall ? front.clone().addScaledVector(push, 0.12).normalize() : push.clone(),
      light = Math.min(1, 38 / b.mass),
      hard = Math.min(12, blow.speed),
      turn = new T.Quaternion().setFromAxisAngle(UP, b.turn)
    const add = o => {
      const body = pile.add(o)
      state.bodies.push(body)
      return body
    }
    // ---- the frame ----
    if (p.frame.length) {
      const d = dress(p.frame, b.l),
        lean = new T.Vector3().crossVectors(UP, way).normalize()
      const v =
        b.how === 'slides'
          ? push.clone().multiplyScalar(hard * (0.45 + 0.5 * light)).setY(1.1)
          : b.how === 'bounces'
            ? push.clone().multiplyScalar(hard).setY(rnd(3.4, 4.6))
            : b.how === 'floats'
              ? push.clone().multiplyScalar(hard * 0.2)
              : push.clone().multiplyScalar(hard * 0.42 * light)
      const spin =
        b.how === 'slides'
          ? [0, rnd(2, 5) * (Math.random() < 0.5 ? -1 : 1), 0]
          : b.how === 'bounces'
            ? [rnd(-7, 7), rnd(-4, 4), rnd(-7, 7)]
            : [0, rnd(-0.5, 0.5), 0]
      const body = add({
        shapes: p.plates,
        at: new T.Vector3().setFromMatrixPosition(p.place),
        turn,
        v: v.toArray(),
        spin,
        mass: b.mass,
        bounce: b.how === 'bounces' ? 0.62 : 0.14,
        grip: b.how === 'slides' ? 0.22 : 0.55,
        drag: b.how === 'floats' ? 0.9 : 0.05,
        lift: b.how === 'floats' ? -0.16 : 1,
        wear: d.wear,
        tag: {b, what: 'frame', size: b.mass > 60 ? 'L' : 'M'},
      })
      body.take = d.take
      body.home = p.place
      if (b.how === 'tips') tip(body, b, p, way, lean)
      else if (b.how === 'slides' || b.how === 'bounces' || b.how === 'bursts')
        slipBy(body, b.how === 'bursts' ? GROUPS.burst : GROUPS.slip)
      else if (b.how === 'floats') {
        const top = y + 4.6
        body.think = () => {
          const r = body.rb,
            q = r.linvel()
          if (body.p1.y > top) r.setLinvel({x: q.x * 0.98, y: (top - body.p1.y) * 1.5, z: q.z * 0.98}, true)
        }
      }
    }
    // ---- what stood on it ----
    const throwIt = at => {
      const near = Math.max(0.25, 1 - Math.hypot(at.x - blow.x, -at.z - blow.z) / 3),
        k = hard * FALL.toss * near
      return [way.x * k + rnd(-0.5, 0.5), rnd(0.6, 1.8) + near * hard * 0.16, way.z * k + rnd(-0.5, 0.5)]
    }
    for (const g of p.lumps) {
      const d = dress(g.parts, b.l),
        at = g.at.clone().applyMatrix4(p.place),
        burst = b.how === 'bursts'
      const v = throwIt(at)
      if (burst) {
        // each goes its own way, the top ones farthest: together they would land as the same stack
        const fan = rnd(-0.9, 0.9),
          k = hard * rnd(0.1, 0.4) * (0.6 + (0.8 * g.at.y) / Math.max(0.5, b.h))
        v[0] += (push.x * Math.cos(fan) - push.z * Math.sin(fan)) * k
        v[1] += rnd(0.4, 1.8)
        v[2] += (push.z * Math.cos(fan) + push.x * Math.sin(fan)) * k
      }
      const body = add({
        shapes: [g.round ? {ball: Math.min(g.size.x, g.size.y, g.size.z) / 2} : {box: g.size.toArray().map(s => Math.max(0.03, s * 0.94))}],
        at: at.clone(),
        turn,
        v,
        spin: burst ? [rnd(-8, 8), rnd(-4, 4), rnd(-8, 8)] : [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)],
        mass: Math.max(0.2, Math.min(14, g.size.x * g.size.y * g.size.z * 160)),
        bounce: g.round ? 0.66 : 0.34,
        grip: 0.5,
        wear: d.wear,
        tag: {b, what: g.round ? 'ball' : 'lump', size: g.size.length() > 0.6 ? 'M' : 'S'},
      })
      body.take = d.take
      body.home = new T.Matrix4().compose(at, turn, ONE)
      if (burst) slipBy(body, GROUPS.burst)
    }
    // ---- its packs ----
    const last = p.packs.length > 6 ? p.packs[(Math.random() * p.packs.length) | 0] : null
    p.packs.forEach((g, i) => {
      const {q, shape} = g,
        wear = matrix => q.mesh.setMatrixAt(q.inst, M.multiplyMatrices(matrix, shape))
      const body = add({
        shapes: [{box: g.size.toArray().map(s => Math.max(0.02, s * 0.95))}],
        at: g.at,
        turn: g.turn,
        v: throwIt(g.at),
        spin: [rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)],
        mass: Math.max(0.15, g.size.x * g.size.y * g.size.z * 220),
        bounce: 0.3,
        wear,
        tag: {b, what: 'pack', size: 'S', last: g === last},
      })
      body.take = () => {}
      body.home = new T.Matrix4().compose(g.at, g.turn, ONE)
    })
    // One pack holds on after everything else has landed, thinks about it, and drops.
    if (last && !still) {
      const body = state.bodies.at(-1 - (p.packs.length - 1 - p.packs.indexOf(last)))
      hang(body, p, state)
    }
    if (!still) spill(state, way, hard)
  }
  /** Loose things fly where you push them, or past the wall that stands there: a stack must not land as the same stack. */
  function open(b, blow, place) {
    const from = new T.Vector3().setFromMatrixPosition(place),
      yaw = Math.atan2(blow.dx, blow.dz),
      side = Math.random() < 0.5 ? 1 : -1,
      ways = [0, 0.7 * side, -0.7 * side, 1.4 * side, -1.4 * side].map(a => ({
        yaw: yaw + a,
        far: pile.clearAhead(b.l, {x: from.x, z: from.z, yaw: yaw + a}, 2.6),
      })),
      best = ways.reduce((p, q) => (q.far > p.far + 0.5 ? q : p))
    return new T.Vector3(Math.sin(best.yaw), 0, -Math.cos(best.yaw))
  }
  /** Slips by what stands around it at first, or a bench next to a stack would hold the whole stack in place. */
  function slipBy(body, group = GROUPS.slip) {
    pile.meet(body, group)
    let t = 0
    body.think = () => {
      t += 1 / 60
      if (t > 0.25) pile.solidify(body)
    }
  }
  /**
   * Helps a body over its lower edge. Boards wedged between boards and a hundred packs would hold a real shelf up; this one
   * has made up its mind. On a wall it first knocks against that.
   */
  function tip(body, b, p, way, lean) {
    const wait = b.wall ? FALL.back : 0,
      foot = new T.Vector3(),
      deep =
        Math.abs(way.x * Math.cos(b.turn) - way.z * Math.sin(b.turn)) * (b.w / 2) +
        Math.abs(way.x * Math.sin(b.turn) + way.z * Math.cos(b.turn)) * (b.d / 2)
    const first = body.p1.clone()
    let t = 0,
      slips = false
    foot.copy(first).addScaledVector(way, deep)
    body.think = () => {
      t += 1 / 60
      if (t < wait) return
      const tilt = Math.acos(Math.min(1, B.copy(UP).applyQuaternion(body.q1).y))
      if (tilt > FALL.over || t > 2.4) {
        body.think = null
        if (slips) pile.solidify(body)
        return
      }
      if (!slips && t - wait > 0.3 && tilt < 0.2) {
        slips = true
        pile.meet(body, GROUPS.slip)
      }
      const w = body.rb.angvel(),
        have = w.x * lean.x + w.z * lean.z,
        want = FALL.lean[0] + FALL.lean[1] * (t - wait)
      if (have >= want) return
      A.set(w.x + lean.x * (want - have), w.y * 0.9, w.z + lean.z * (want - have))
      body.rb.setAngvel(A, true)
      // the middle swings round the foot
      const c = body.rb.worldCom()
      B.set(c.x - foot.x, c.y - foot.y, c.z - foot.z)
      A.copy(lean).multiplyScalar(want).cross(B)
      body.rb.setLinvel(A, true)
    }
  }

  /** A pack that hangs in the air on the tipped shelf's edge for a moment, then falls. */
  function hang(body, p, state) {
    const frame = state.bodies[0]
    if (!p.frame.length) return
    body.rb.setBodyType(pile.R.RigidBodyType.KinematicPositionBased, true)
    body.rb.collider(0).setCollisionGroups(0) // or it would hold the whole shelf up
    const local = new T.Matrix4().compose(frame.p1, frame.q1, ONE).invert().multiply(new T.Matrix4().compose(body.p1, body.q1, ONE)),
      until = rnd(...FALL.late)
    let t = 0,
      quiet = 0
    body.think = () => {
      t += 1 / 60
      const w = frame.rb.angvel()
      quiet = Math.hypot(w.x, w.y, w.z) < 0.6 ? quiet + 1 / 60 : 0
      M.compose(frame.p1, frame.q1, ONE).multiply(local).decompose(A, Q, B)
      if (quiet > until || t > 3.2) {
        body.think = null
        body.rb.setBodyType(pile.R.RigidBodyType.Dynamic, true)
        pile.solidify(body)
        body.rb.collider(0).setCollisionGroups(GROUPS.slip)
        body.rb.setLinvel(hop(body, state.b), true)
        body.rb.setAngvel({x: rnd(3, 7), y: rnd(-2, 2), z: rnd(-3, 3)}, true)
        return
      }
      // it teeters a little before it goes
      const s = quiet > 0.1 ? Math.sin(quiet * 26) * 0.06 : 0
      Q.multiply(Q2.setFromAxisAngle(B.set(1, 0, 0), s))
      body.rb.setNextKinematicTranslation(A)
      body.rb.setNextKinematicRotation(Q)
    }
  }

  /** The speed that takes the last pack to the floor in the middle of what the player sees, or just off the edge from afar. */
  function hop(body, b) {
    const eye = pile.eye,
      g = pile.gravity
    if (!eye || Math.hypot(eye.x - body.p1.x, eye.z - body.p1.z) > 7) return {x: rnd(-0.3, 0.3), y: 0.9, z: rnd(-0.3, 0.3)}
    const far = pile.clearAhead(b.l, eye, FALL.ahead),
      s = FALL.arc
    return {
      x: (eye.x + Math.sin(eye.yaw) * far - body.p1.x) / s,
      y: (levels[b.l] + 0.2 - body.p1.y) / s + (g * s) / 2,
      z: (eye.z - Math.cos(eye.yaw) * far - body.p1.z) / s,
    }
  }

  /** Leaves, capsules, paper: what a thing had in it. It is swept up and not put back. */
  function spill({b, bodies}, way, hard) {
    for (const s of spillOf(b)) {
      const d = dress([s.part], b.l),
        at = new T.Vector3(b.x + rnd(-0.3, 0.3) * b.w, levels[b.l] + s.high * b.h + rnd(0, 0.25), -b.z + rnd(-0.3, 0.3) * b.d),
        body = pile.add({
          shapes: [s.shape],
          at,
          turn: new T.Quaternion().setFromAxisAngle(UP, rnd(0, 6)),
          v: [way.x * hard * 0.3 + rnd(-1.6, 1.6), rnd(1.5, 4.2), way.z * hard * 0.3 + rnd(-1.6, 1.6)],
          spin: [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)],
          mass: s.mass,
          bounce: s.bounce,
          drag: s.drag,
          lift: s.lift,
          wear: d.wear,
          tag: {b, what: s.shape.ball ? 'ball' : 'crumb', size: 'S'},
        })
      body.take = d.take
      bodies.push(body)
    }
  }
  return launch
}
