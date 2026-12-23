// One thing falls: its part of the park is folded away, loose copies stand in its place, and the pile takes them from there.
// Later the pieces go home one by one, and at the end the park is exactly what it was.
import * as T from 'three'
import {createLooseCopies} from './loose-copies.mjs'
import {piecesOf} from './pieces.mjs'
import {GROUPS} from './pile.mjs'

export const FALL = {
  lean: [1.1, 3.4], // a tipping thing goes over at least this fast: rad/s at first, and how much faster each second
  over: 1.05, // until it leans this far, in radians, and is left to itself
  back: 0.24, // a shelf on a wall first knocks against it for so long, then comes down on you
  toss: 0.34, // the share of the cart's speed that packs take with them
  late: [0.9, 2.1], // seconds until the last pack, which had held on, lets go
  home: 0.55, // seconds a piece takes to fly home
}
const UP = new T.Vector3(0, 1, 0),
  ONE = new T.Vector3(1, 1, 1),
  A = new T.Vector3(),
  B = new T.Vector3(),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  M = new T.Matrix4(),
  N = new T.Matrix4()
const rnd = (a, b) => a + Math.random() * (b - a) // only looks: nothing in the day depends on it

export function createFalling({scene, ctx, pile, census, levels, folding, still}) {
  const floors = new Map(),
    cache = new Map(),
    cuts = new Map(), // runs that have been cut into sections
    down = new Map()

  /** What stands on one level is drawn when that level is. */
  function floor(l) {
    let f = floors.get(l)
    if (!f) {
      const root = new T.Group()
      root.name = 'crash' + l
      root.userData.moving = true
      scene.add(root)
      floors.set(l, (f = {root, copies: createLooseCopies(root)}))
    }
    return f
  }
  const yOf = b => levels[b.l]
  /** Works the pieces out ahead of time, for something the cart is heading for. */
  function prepare(b) {
    let p = cache.get(b)
    if (!p) {
      p = piecesOf(b, census, yOf(b))
      cache.set(b, p)
      if (cache.size > 48) for (const [k, q] of cache) if (!down.has(k) && k !== b) return (drop(k, q), p)
    }
    return p
  }
  function drop(b, p) {
    cache.delete(b)
    for (const q of [...p.frame, ...p.lumps.flatMap(l => l.parts)]) if (q.own) q.geometry.dispose()
  }

  /** Puts parts in the picture at a place; the returned wear(matrix) moves them all, and take() removes them. */
  function dress(parts, l) {
    const {root, copies} = floor(l),
      slots = [],
      meshes = []
    for (const p of parts)
      if (p.matrix) slots.push([copies.take(p.geometry, p.material, p.color), p.matrix])
      else {
        const m = new T.Mesh(p.geometry, p.material)
        m.matrixAutoUpdate = false
        m.frustumCulled = false
        m.userData.shared = true
        root.add(m)
        meshes.push(m)
      }
    return {
      wear(matrix) {
        for (const [slot, local] of slots) copies.set(slot, N.multiplyMatrices(matrix, local))
        for (const m of meshes) {
          m.matrix.copy(matrix)
          m.matrixWorldNeedsUpdate = true
        }
      },
      take() {
        for (const [slot] of slots) copies.free(slot)
        for (const m of meshes) root.remove(m)
      },
    }
  }

  /** The first fall in a run cuts its long boards: every section that still stands gets its own length of them. */
  function cut(b) {
    if (b.of < 2) return null
    let c = cuts.get(b.run)
    if (c) return c
    c = {undo: folding.fold(census.along(b.run), scene), standing: new Map()}
    cuts.set(b.run, c)
    return c
  }
  function stand(b, c, list) {
    // sections of this run that stand and have no lengths of their own yet
    for (let i = 0; i < b.of; i++) {
      const q = list.section(b.run, i)
      if (!q || down.has(q) || c.standing.has(q)) continue
      const only = {of: () => ({copies: [], faces: new Map(), packs: []}), along: census.along},
        p = piecesOf(q, only, yOf(q)),
        parts = [
          ...p.frame,
          ...p.lumps.flatMap(l =>
            l.parts.map(s => ({...s, matrix: s.matrix && s.matrix.clone().premultiply(M.makeTranslation(l.at.x, l.at.y, l.at.z))})),
          ),
        ],
        d = dress(parts, q.l)
      d.wear(p.place)
      c.standing.set(q, d)
    }
  }

  /** Brings b down now. blow: {dx, dz, speed, x, z} in plan meters. */
  function fall(b, list, blow) {
    if (down.has(b)) return down.get(b)
    const p = prepare(b),
      y = yOf(b),
      state = {b, pieces: p, bodies: [], t: 0, undo: null, home: 0}
    pile.around(b.l, b.x, b.z, 6)
    pile.free(b)
    const c = cut(b)
    down.set(b, state)
    state.undo = folding.fold(census.of(b), scene)
    if (c) {
      c.standing.get(b)?.take()
      c.standing.delete(b)
      stand(b, c, list)
    }
    const push = new T.Vector3(blow.dx, 0, -blow.dz),
      front = new T.Vector3(0, 0, 1).applyQuaternion(Q.setFromAxisAngle(UP, b.turn)),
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
    const throwIt = (at, m) => {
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
        v[0] += push.x * hard * 0.3
        v[2] += push.z * hard * 0.3
      }
      const body = add({
        shapes: [g.round ? {ball: Math.min(g.size.x, g.size.y, g.size.z) / 2} : {box: g.size.toArray().map(s => Math.max(0.03, s * 0.94))}],
        at: at.clone(),
        turn,
        v,
        spin: [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)],
        mass: Math.max(0.2, Math.min(14, g.size.x * g.size.y * g.size.z * 160)),
        bounce: g.round ? 0.66 : 0.34,
        grip: 0.5,
        wear: d.wear,
        tag: {b, what: g.round ? 'ball' : 'lump', size: g.size.length() > 0.6 ? 'M' : 'S'},
      })
      body.take = d.take
      body.home = new T.Matrix4().compose(at, turn, ONE)
    }
    // ---- its packs ----
    const last = p.packs.length > 6 ? p.packs[(Math.random() * p.packs.length) | 0] : null
    p.packs.forEach((g, i) => {
      const {q, shape} = g,
        wear = matrix => q.mesh.setMatrixAt(q.inst, N.multiplyMatrices(matrix, shape))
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
    pile.stir = true
    return state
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
    let t = 0,
      first = body.p1.clone()
    foot.copy(first).addScaledVector(way, deep)
    body.think = () => {
      t += 1 / 60
      if (t < wait) return
      const tilt = Math.acos(Math.min(1, B.copy(UP).applyQuaternion(body.q1).y))
      if (tilt > FALL.over || t > 2.4) return (body.think = null)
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
      if (quiet > until * 0.6 || t > 5) {
        body.think = null
        body.rb.setBodyType(pile.R.RigidBodyType.Dynamic, true)
        body.rb.collider(0).setCollisionGroups(GROUPS.thing)
        body.rb.setLinvel({x: rnd(-0.3, 0.3), y: 0.9, z: rnd(-0.3, 0.3)}, true)
        body.rb.setAngvel({x: rnd(-4, 4), y: 0, z: rnd(-4, 4)}, true)
        return
      }
      // it teeters a little before it goes
      const s = quiet > 0.1 ? Math.sin(quiet * 26) * 0.06 : 0
      Q.multiply(Q2.setFromAxisAngle(B.set(1, 0, 0), s))
      body.rb.setNextKinematicTranslation(A)
      body.rb.setNextKinematicRotation(Q)
    }
  }

  const homing = new Set()
  /** Sends pieces home until only `left` (0 to 1) of them still lie about. At 0 the thing stands as it was. */
  function clear(b, left) {
    const s = down.get(b)
    if (!s) return
    const n = s.bodies.length
    while (s.home < n && (n - s.home) / n > left) {
      // the frame first, so that there is a shelf to fly to
      const body = s.bodies[s.home++]
      homing.add({body, s, t: 0, from: body.p1.clone(), turn: body.q1.clone()})
      pile.drop(body)
    }
    s.over = left <= 0
  }
  function flyHome(dt) {
    for (const h of homing) {
      h.t += dt / (still ? 0.01 : FALL.home)
      const k = Math.min(1, h.t),
        e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2
      h.body.home.decompose(A, Q, B)
      const lift = Math.sin(Math.PI * k) * 0.5,
        pop = 1 + 0.12 * Math.sin(Math.PI * Math.max(0, (k - 0.8) / 0.2))
      A.lerpVectors(h.from, A, e).y += lift
      h.body.wear(M.compose(A, Q.slerpQuaternions(h.turn, Q, e), B.setScalar(pop)))
      if (k >= 1) {
        homing.delete(h)
        if (h.s.over && ![...homing].some(o => o.s === h.s)) restore(h.s.b)
      }
    }
  }
  /** Back to how it was, at once. */
  function restore(b) {
    const s = down.get(b)
    if (!s) return
    for (const h of [...homing]) if (h.s === s) homing.delete(h)
    for (const q of s.bodies) {
      pile.drop(q)
      q.take()
    }
    s.undo()
    down.delete(b)
    drop(b, s.pieces)
    const c = cuts.get(b.run)
    if (!c) return
    if ([...down.keys()].some(q => q.run === b.run)) return
    for (const d of c.standing.values()) d.take()
    c.undo()
    cuts.delete(b.run)
  }

  return {
    prepare,
    ready: b => cache.has(b),
    dress,
    floor,
    down,
    cuts,
    fall,
    clear,
    restore(b, list) {
      restore(b)
      const c = cuts.get(b.run)
      if (c) stand(b, c, list)
    },
    /** After a clear: a section that stands again beside a fallen one needs its lengths of the long boards. */
    frame(dt, list) {
      if (homing.size) flyHome(dt)
      for (const [run, c] of cuts) {
        const any = [...c.standing.keys()][0] || [...down.keys()].find(q => q.run === run)
        if (any && c.standing.size + [...down.keys()].filter(q => q.run === run).length < any.of) stand(any, c, list)
      }
      for (const [l, f] of floors) f.root.visible = ctx.groups['props' + l]?.visible ?? true
    },
    end() {
      for (const b of [...down.keys()]) restore(b)
      for (const [b, p] of [...cache]) drop(b, p)
      for (const f of floors.values()) {
        f.copies.end()
        scene.remove(f.root)
      }
      floors.clear()
    },
  }
}
