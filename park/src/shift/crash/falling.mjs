// One thing falls: its part of the park is folded away, loose copies stand in its place, and the pile takes them from there.
// Later the pieces go home one by one, and at the end the park is exactly what it was.
import * as T from 'three'
import {createLooseCopies} from './loose-copies.mjs'
import {forgetSolids} from './cutting.mjs'
import {piecesOf} from './pieces.mjs'
import {createLauncher} from './launch.mjs'
import {forgetSpills} from './spills.mjs'

export const HOME = 0.55 // seconds a piece takes to fly home
const KEEP = 24 // things made ready to fall and kept so; the oldest are let go
const RATTLE = {time: 0.6, lean: 0.035, fast: 34} // seconds, radians, and how quick
const A = new T.Vector3(),
  B = new T.Vector3(),
  Q = new T.Quaternion(),
  M = new T.Matrix4(),
  N = new T.Matrix4(),
  N2 = new T.Matrix4()

export function createFalling({scene, ctx, pile, census, levels, folding, unhide, still}) {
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
  const yOf = b => levels[b.l],
    launch = createLauncher({pile, dress, levels, still})
  /** Works the pieces out ahead of time, for something the cart is heading for. */
  function prepare(b) {
    let p = cache.get(b)
    if (!p) {
      p = piecesOf(b, census, yOf(b))
      cache.set(b, p)
      if (cache.size > KEEP) for (const [k, q] of cache) if (!down.has(k) && k !== b) return (drop(k, q), p)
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
        d = dress([...p.frame, ...p.lumps.flatMap(placed)], q.l)
      d.wear(p.place)
      c.standing.set(q, d)
    }
  }

  /** Brings b down now. blow: {dx, dz, speed, x, z} in plan meters. */
  function fall(b, list, blow) {
    if (down.get(b)?.shaking) restore(b, list)
    if (down.has(b)) return
    pile.around(b.l, b.x, b.z, 6)
    pile.free(b)
    if (b.what !== 'shelf') pile.unwedge(b)
    launch(loosen(b, list), blow)
    pile.stir = true
  }
  /** Takes b out of the park and gives back what it is made of, to be moved about. */
  function loosen(b, list) {
    const state = {b, pieces: prepare(b), bodies: [], home: 0},
      sight = unhide(b),
      c = cut(b)
    down.set(b, state)
    const back = folding.fold(census.of(b), scene)
    state.undo = () => {
      back()
      sight()
    }
    if (c) {
      c.standing.get(b)?.take()
      c.standing.delete(b)
      stand(b, c, list)
    }
    return state
  }
  /** Too slow to bring it down: it shakes in place, and everything on it with it. */
  function rattle(b, list, speed) {
    if (down.has(b) || still) return
    const state = loosen(b, list),
      p = state.pieces,
      parts = [...p.frame, ...p.lumps.flatMap(g => placed(g))],
      d = dress(parts, b.l),
      loose = p.packs.map(g => ({...g, part: Math.random() * 6}))
    let t = 0
    state.shaking = dt => {
      t += dt
      const k = Math.max(0, 1 - t / RATTLE.time),
        a = Math.sin(t * RATTLE.fast) * RATTLE.lean * k * k * Math.min(1.4, speed / 4)
      N2.multiplyMatrices(p.place, M.makeRotationX(a))
      d.wear(N2)
      N2.multiply(M.copy(p.place).invert())
      for (const g of loose) {
        // each pack hops to a time of its own
        const hop = Math.abs(Math.sin(t * 21 + g.part)) * 0.02 * k
        g.q.mesh.setMatrixAt(g.q.inst, M.makeTranslation(0, hop, 0).multiply(N2).multiply(g.home))
      }
      if (k) return
      d.take()
      state.shaking = null
      restore(b, list)
    }
    state.quiet = d.take
    state.shaking(0)
  }
  const placed = g =>
    g.parts.map(s => ({...s, matrix: s.matrix && s.matrix.clone().premultiply(M.makeTranslation(g.at.x, g.at.y, g.at.z))}))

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
    if (s.over && ![...homing].some(h => h.s === s)) restore(b)
  }
  function flyHome(dt) {
    for (const h of homing) {
      h.t += dt / (still ? 0.01 : HOME)
      const k = Math.min(1, h.t),
        e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2
      if (!h.body.home) {
        // swept up
        h.body.wear(M.compose(h.from, h.turn, B.setScalar(Math.max(0.001, 1 - e))))
        if (k >= 1) landed(h)
        continue
      }
      h.body.home.decompose(A, Q, B)
      const lift = Math.sin(Math.PI * k) * 0.5,
        pop = 1 + 0.12 * Math.sin(Math.PI * Math.max(0, (k - 0.8) / 0.2))
      A.lerpVectors(h.from, A, e).y += lift
      h.body.wear(M.compose(A, Q.slerpQuaternions(h.turn, Q, e), B.setScalar(pop)))
      if (k >= 1) landed(h)
    }
  }
  function landed(h) {
    homing.delete(h)
    if (h.s.over && ![...homing].some(o => o.s === h.s)) restore(h.s.b)
  }
  /** Back to how it was, at once. */
  function restore(b, list) {
    const s = down.get(b)
    if (!s) return
    if (s.shaking) s.quiet()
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
    if ([...down.keys()].some(q => q.run === b.run)) return list && stand(b, c, list)
    for (const d of c.standing.values()) d.take()
    c.undo()
    cuts.delete(b.run)
  }

  return {
    prepare,
    ready: b => cache.has(b),
    dress,
    down,
    fall,
    rattle,
    clear,
    /** After a clear: a section that stands again beside a fallen one needs its lengths of the long boards. */
    frame(dt, list) {
      if (homing.size) flyHome(dt)
      for (const s of down.values()) s.shaking?.(dt)
      for (const [run, c] of cuts) {
        const any = [...c.standing.keys()][0] || [...down.keys()].find(q => q.run === run)
        if (any && c.standing.size + [...down.keys()].filter(q => q.run === run).length < any.of) stand(any, c, list)
      }
      for (const [l, f] of floors) f.root.visible = ctx.groups['props' + l]?.visible ?? true
    },
    end() {
      for (const b of [...down.keys()]) restore(b)
      forgetSpills()
      forgetSolids()
      for (const [b, p] of [...cache]) drop(b, p)
      for (const f of floors.values()) {
        f.copies.end()
        scene.remove(f.root)
      }
      floors.clear()
    },
  }
}
