// The crowd on the move. Walkers stroll along street paths in the traveller-figures.mjs people: one instanced model per people,
// with the legs, arms and head driven in the shader, so a planted foot stays put and nothing is swapped between frames.
//
// How it stays tidy: every path is turned into closed one-way lanes (keep right; an open path loops back at its ends).
// Groups on a lane never overtake, so they cannot walk through each other. The lanes are simulated in fixed steps of
// 1/30 s and drawn in between, so the result does not depend on the frame rate.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {geometry, define, mix, PI, sin, cos, clamp} from '../core/prop-kit.mjs'
import {every} from '../core/clock.mjs'
import {passing} from '../motion/lantern-march.mjs'
import {dresser} from './travellers.mjs'
import {TINTS, STRIDE} from './traveller-figures.mjs'
import {walkerMaterial} from './person-shaders.mjs'
import {seededRandom} from '../core/random.mjs'

const DT = 1 / 30,
  STEP = 0.1,
  MAXSTEPS = 5400
const sims = [],
  pools = new Map(),
  holds = new Map()

// The player's position, park metres. Call whenever it moves; hold(null,null,level) lets go.
export function hold(x, z, level = '0') {
  x == null ? holds.delete(String(level)) : holds.set(String(level), [x, z])
}

// ---- lanes ----
const hyp = Math.hypot

// Round each corner of the centre line so a lane beside it never folds over itself.
function rounded(P, closed) {
  const out = [],
    n = P.length
  for (let i = 0; i < n; i++) {
    const b = P[i]
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(b)
      continue
    }
    const a = P[(i + n - 1) % n],
      c = P[(i + 1) % n],
      la = hyp(a[0] - b[0], a[1] - b[1]),
      lc = hyp(c[0] - b[0], c[1] - b[1]),
      L = Math.min(1.8, la * 0.5, lc * 0.5)
    const p = [b[0] + ((a[0] - b[0]) * L) / la, b[1] + ((a[1] - b[1]) * L) / la],
      q = [b[0] + ((c[0] - b[0]) * L) / lc, b[1] + ((c[1] - b[1]) * L) / lc]
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        u = 1 - t
      out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]])
    }
  }
  return out
}

// Even samples along a polyline.
function resample(P, closed) {
  const Q = closed ? [...P, P[0]] : P,
    len = [0]
  for (let i = 1; i < Q.length; i++) len.push(len[i - 1] + hyp(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]))
  const total = len.at(-1),
    n = Math.max(2, Math.round(total / STEP)),
    out = []
  for (let k = 0, i = 1; k < (closed ? n : n + 1); k++) {
    const s = (total * k) / n
    while (i < Q.length - 1 && len[i] < s) i++
    const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1)
    out.push([Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * t, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * t])
  }
  return out
}

// Shift a line d metres to the right of the way it runs (x east, z north).
function beside(P, d, closed) {
  const n = P.length
  return P.map((p, i) => {
    const a = P[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
      b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
      x = b[0] - a[0],
      z = b[1] - a[1],
      l = hyp(x, z) || 1
    return [p[0] + (z / l) * d, p[1] - (x / l) * d]
  })
}

function turn(end, from, d) {
  // half circle about the end of an open path, from one side to the other
  const a0 = Math.atan2(from[1] - end[1], from[0] - end[0])
  return Array.from({length: 11}, (_, i) => {
    const a = a0 + (PI * (i + 1)) / 12
    return [end[0] + d * cos(a), end[1] + d * sin(a)]
  })
}

function lane(points) {
  const P = resample(points, true),
    n = P.length,
    X = new Float32Array(n),
    Z = new Float32Array(n)
  let len = 0
  P.forEach((p, i) => {
    X[i] = p[0]
    Z[i] = p[1]
    const q = P[(i + 1) % n]
    len += hyp(q[0] - p[0], q[1] - p[1])
  })
  return {X, Z, n, len, groups: []}
}

function lanes(path, closed, d) {
  const C = resample(rounded(path, closed), closed),
    R = [...C].reverse()
  if (closed) return [lane(beside(C, d, true)), lane(beside(R, d, true))]
  const a = beside(C, d, false),
    b = beside(R, d, false)
  return [lane([...a, ...turn(C.at(-1), a.at(-1), d), ...b, ...turn(C[0], b.at(-1), d)])]
}
const at = (l, s, out) => {
  let u = s / l.len
  u = (u - Math.floor(u)) * l.n
  const i = u | 0,
    j = (i + 1) % l.n,
    t = u - i
  out[0] = l.X[i % l.n] + (l.X[j] - l.X[i % l.n]) * t
  out[1] = l.Z[i % l.n] + (l.Z[j] - l.Z[i % l.n]) * t
  return out
}

// ---- instanced pools, one per model and level ----
function pool(level, name, geo) {
  const key = level + '|' + name
  let p = pools.get(key)
  if (!p) {
    p = {level, name, geo, cap: 0, count: 0, mesh: null}
    pools.set(key, p)
  }
  return p
}

function slot(p, tint) {
  if (p.count === p.cap) {
    const cap = p.cap ? p.cap * 2 : 16,
      g = p.geo.clone(),
      gait = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3)
    gait.setUsage(T.DynamicDrawUsage)
    g.setAttribute('aGait', gait)
    const m = new T.InstancedMesh(g, walkerMaterial, cap)
    m.name = 'walkers ' + p.name
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3)
    if (p.mesh) {
      m.instanceMatrix.array.set(p.mesh.instanceMatrix.array)
      m.instanceColor.array.set(p.mesh.instanceColor.array)
      gait.array.set(p.mesh.geometry.attributes.aGait.array)
      p.mesh.parent.remove(p.mesh)
      p.mesh.geometry.dispose()
    }
    p.mesh = m
    p.cap = cap
    ctx.group('props' + p.level).add(m)
  }
  const i = p.count++
  p.mesh.count = p.count
  p.mesh.setColorAt(i, new T.Color(tint))
  p.mesh.instanceColor.needsUpdate = true
  return i
}
const peopleGeo = name => geometry(name).solid

// A small market trolley; its handle sits where the push pose puts the hands (y 1.0, 0.42 m ahead).
function cartModel(name, body, trim) {
  define(name, b => {
    const dark = '#241636',
      steel = '#9aa6b8',
      bodyDark = mix(body, dark, 0.32),
      bodyInner = mix(body, dark, 0.48),
      bodyHi = mix(body, '#ffffff', 0.16),
      trimDark = mix(trim, dark, 0.25)
    // Outward-facing quad helper (park coords, accounting for prop-kit z flip)
    const outTri = (p, q, r, out, c) => {
      const ax = q[0] - p[0],
        ay = q[1] - p[1],
        az = -(q[2] - p[2]),
        bx = r[0] - p[0],
        by = r[1] - p[1],
        bz = -(r[2] - p[2])
      if ((ay * bz - az * by) * out[0] + (az * bx - ax * bz) * out[1] + (ax * by - ay * bx) * -out[2] >= 0) b.tri(p, q, r, {c})
      else b.tri(p, r, q, {c})
    }
    const quad = (p, q, r, s, out, c) => {
      outTri(p, q, r, out, c)
      outTri(p, r, s, out, c)
    }
    // 8-corner rounded tapered basket loop at height y, rear z0, front z1, rear half-width w0, front half-width w1
    const loop = (y, w0, w1, z0, z1, cr = 0.085, liftRear = 0) => [
      [-w0 + cr, y + liftRear, z0],
      [w0 - cr, y + liftRear, z0],
      [w0, y + liftRear * 0.65, z0 - cr],
      [w1, y, z1 + cr],
      [w1 - cr, y, z1],
      [-w1 + cr, y, z1],
      [-w1, y, z1 + cr],
      [-w0, y + liftRear * 0.65, z0 - cr],
    ]
    const loft = (A, B, col, inward = false) => {
      const m = A.length,
        cz = -0.78,
        cy = (A[0][1] + B[0][1]) * 0.5
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m,
          mx = (A[i][0] + A[j][0] + B[i][0] + B[j][0]) * 0.25,
          my = (A[i][1] + A[j][1] + B[i][1] + B[j][1]) * 0.25,
          mz = (A[i][2] + A[j][2] + B[i][2] + B[j][2]) * 0.25
        const out = inward ? [-mx, cy - my, cz - mz] : [mx, (my - cy) * 0.15, mz - cz]
        quad(A[i], A[j], B[j], B[i], out, typeof col === 'function' ? col(i) : col)
      }
    }
    const cap = (R, yDir, c) => {
      let cx = 0,
        cy = 0,
        cz = 0
      for (const p of R) {
        cx += p[0]
        cy += p[1]
        cz += p[2]
      }
      const mid = [cx / R.length, cy / R.length, cz / R.length]
      for (let i = 0; i < R.length; i++) outTri(mid, R[i], R[(i + 1) % R.length], [0, yDir, 0], c)
    }

    // 1. Curved double-walled shell basket with contrasting rolled trim rim
    const r0 = loop(0.45, 0.21, 0.185, -0.56, -0.97, 0.065, 0)
    const r1 = loop(0.58, 0.268, 0.238, -0.525, -1.015, 0.08, 0.016)
    const r2 = loop(0.775, 0.286, 0.256, -0.51, -1.035, 0.085, 0.05)
    const r3 = loop(0.815, 0.296, 0.266, -0.502, -1.042, 0.088, 0.052)
    const ri2 = loop(0.805, 0.256, 0.23, -0.532, -1.008, 0.074, 0.046)
    const ri0 = loop(0.495, 0.195, 0.172, -0.575, -0.955, 0.06, 0)
    loft(r0, r1, bodyDark)
    loft(r1, r2, i => (i === 0 || i === 4 ? bodyHi : body))
    loft(r2, r3, trim)
    for (let i = 0; i < r3.length; i++) {
      const j = (i + 1) % r3.length
      quad(r3[i], r3[j], ri2[j], ri2[i], [0, 1, 0], trim)
    }
    loft(ri2, ri0, bodyInner, true)
    cap(r0, -1, bodyDark)
    cap(ri0, 1, bodyInner)

    // 2. Handle at y=1.0, z=-0.42 (0.42 m ahead of pusher) with ergonomic grips & end collars
    b.bar([[-0.265, 1.0, -0.42], [0.265, 1.0, -0.42]], 0.015, {c: steel, n: 6, smooth: false})
    for (const x of [-0.155, 0.155]) {
      b.cyl(0.025, 0.165, x, 1.0, -0.42, {c: trim, n: 6, rz: PI / 2})
      b.box(0.018, 0.052, 0.052, x + (x < 0 ? -0.088 : 0.088), 1.0, -0.42, {c: dark})
    }

    // 3. Tubular frame sweeping from handle down to chassis, front supports tucked cleanly into basket belly
    for (const x of [-0.255, 0.255]) {
      b.bar(
        [[x, 1.0, -0.42], [x, 0.81, -0.505], [x, 0.48, -0.55], [x, 0.23, -0.56], [x, 0.23, -1.0], [x * 0.72, 0.49, -0.93]],
        0.016,
        {c: steel, n: 4, smooth: false},
      )
    }
    b.bar([[-0.255, 0.23, -0.56], [0.255, 0.23, -0.56]], 0.015, {c: steel, n: 4, smooth: false})
    b.bar([[-0.255, 0.23, -1.0], [0.255, 0.23, -1.0]], 0.017, {c: trimDark, n: 4, smooth: false})
    // Low shelf deck with raised front bumper lip
    b.box(0.47, 0.024, 0.41, 0, 0.238, -0.78, {c: bodyDark})
    b.box(0.49, 0.036, 0.025, 0, 0.255, -0.985, {c: trim})

    // 4. Four casters with fork cheeks, swivel plate, bright hub caps, and wheels touching y = 0
    for (const x of [-0.24, 0.24])
      for (const f of [0.57, 0.97]) {
        const r = 0.068
        b.cyl(r, 0.036, x, r, -f, {c: dark, n: 8, rz: PI / 2})
        // Compact 4-tri diamond hub caps on outer & inner wheel faces
        for (const s of [-1, 1]) {
          const hx = x + s * 0.02,
            hr = 0.032
          quad([hx, r - hr, -f], [hx, r, -f + hr], [hx, r + hr, -f], [hx, r, -f - hr], [s, 0, 0], trim)
        }
        for (const s of [-1, 1]) b.box(0.009, 0.135, 0.038, x + s * 0.025, 0.138, -f, {c: steel})
        b.box(0.06, 0.022, 0.06, x, 0.208, -f, {c: trimDark})
      }

    // 5. Crisp goods nestled in the basket
    b.box(0.2, 0.24, 0.19, -0.1, 0.66, -0.68, {c: '#c98a4a'})
    b.box(0.038, 0.244, 0.194, -0.1, 0.66, -0.68, {c: '#f0d8a8'})
    b.box(0.17, 0.3, 0.15, 0.1, 0.69, -0.84, {c: '#5fe0e8', ry: 0.3})
    b.ball(0.09, 0.09, 0.81, -0.66, {c: '#ff77a8', detail: 0})
    b.ball(0.08, -0.1, 0.82, -0.88, {c: '#ffd94a', detail: 0})
  })
  const g = geometry(name).solid,
    n = g.attributes.position.count,
    k = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) k[3 * i] = 1 // keeps its own colours
  g.setAttribute('aPerson', new T.BufferAttribute(k, 3))
  g.setAttribute('aLimb', new T.BufferAttribute(new Float32Array(n * 2), 2))
  return g
}
const carts = {}
const cartGeo = crew =>
  (carts[crew] ??= crew ? cartModel('walk_cart_crew', '#7fa3bf', '#ff8a32') : cartModel('walk_cart', '#8a4fb0', '#f2bb4c'))

// Each model is a draw call, so only some peoples push, carry or point; with crew on the same level it stays under 40.
const CREW_STAND = ['picker', 'stocker', 'cleaner', 'host'],
  CREW_PUSH = ['picker', 'stocker']
const CARRY = ['finn', 'frill', 'trine'],
  PUSH = ['shell', 'pod', 'plume'],
  LOOKERS = ['finn', 'frill'] // every child points

// ---- building a crowd ----
// path: [[x,z],...] centre line of the street. width: metres between the two streams' centres, roughly.
export function walkers({level = '0', y = 0, path, closed = true, n = 20, seed = 1, width = 1.2, crew = false, speed = 0.95, live = true}) {
  level = String(level)
  const rnd = seededRandom(seed),
    dress = dresser(rnd),
    d = Math.max(0.72, width / 2 + 0.12),
    L = lanes(path, closed, d)
  const sim = {level, y, lanes: L, t: 0, prevT: 0, steps: 0, groups: [], people: [], speed, frozen: !live, asked: n}
  const person = (G, lat, back, child, mode, sp, tint) => {
    const s = mode === 'push' ? 1 : 0.96 + rnd() * 0.06,
      m = {lat, back, child, mode, s, phase: rnd(), prevPhase: 0}
    if (crew) {
      const role = mode === 'push' ? CREW_PUSH[(rnd() * CREW_PUSH.length) | 0] : CREW_STAND[(rnd() * CREW_STAND.length) | 0]
      m.name = `crew_${role}_${mode === 'push' ? 'push' : 'stand'}`
      tint = '#ffffff'
    } else {
      m.name = `guest_${sp}_${child ? 'child' : 'adult'}_${mode}`
      if (mode === 'stand' && (child || LOOKERS.includes(sp))) m.lookName = `guest_${sp}_${child ? 'child' : 'adult'}_look`
      tint = TINTS[tint]
    }
    m.pool = pool(level, m.name, peopleGeo(m.name))
    m.i = slot(m.pool, tint)
    m.stride = STRIDE[m.name] * s
    if (m.lookName) {
      m.lookPool = pool(level, m.lookName, peopleGeo(m.lookName))
      m.li = slot(m.lookPool, tint)
    }
    if (mode === 'push') {
      const g = cartGeo(crew)
      m.cartPool = pool(level, crew ? 'walk_cart_crew' : 'walk_cart', g)
      m.ci = slot(m.cartPool, '#ffffff')
    }
    m.prevPhase = m.phase
    G.members.push(m)
    sim.people.push(m)
  }
  let left = n
  while (left > 0) {
    const r = rnd(),
      kind = left >= 3 && r < (crew ? 0 : 0.14) ? 'family' : left >= 2 && r < (crew ? 0.3 : 0.46) ? 'pair' : 'single'
    const G = {
      members: [],
      kind,
      pref: speed * (0.86 + rnd() * 0.24),
      v: 0,
      s: 0,
      prev: 0,
      turn: 0,
      prevTurn: 0,
      head: 0,
      prevHead: 0,
      amp: 1,
      prevAmp: 1,
      side: 0,
      prevSide: 0,
      stopped: false,
      rnd: seededRandom(seed * 977 + sim.groups.length + 1),
    }
    // species, age and tint first, so neighbours in the queue differ
    const who = child => dress(sim.groups.length * 1.3, 0, child ? G.sp : undefined, undefined)
    if (kind === 'single') {
      const [sp, tint] = who(),
        push = crew ? rnd() < 0.35 : PUSH.includes(sp) && rnd() < 0.3,
        mode = push ? 'push' : !crew && CARRY.includes(sp) && rnd() < 0.45 ? 'carry' : 'stand'
      person(G, (rnd() - 0.5) * 0.16, 0, false, mode, sp, tint)
    } else if (kind === 'pair') {
      for (const lat of [-0.38, 0.38]) {
        const [sp, tint] = who()
        person(G, lat, (rnd() - 0.5) * 0.14, false, !crew && CARRY.includes(sp) && rnd() < 0.5 ? 'carry' : 'stand', sp, tint)
      }
    } else {
      const [sp, t1] = who()
      G.sp = sp
      person(G, -0.38, 0, false, CARRY.includes(sp) && rnd() < 0.6 ? 'carry' : 'stand', sp, t1)
      person(G, 0.38, 0.06, false, 'stand', sp, who(true)[1])
      person(G, (rnd() - 0.5) * 0.3, 0.78, true, 'stand', sp, who(true)[1])
    }
    G.front = G.members.some(m => m.mode === 'push') ? 1.12 : 0.42
    G.rear = Math.max(...G.members.map(m => m.back)) + 0.42
    left -= G.members.length
    sim.groups.push(G)
  }
  // share the groups over the lanes and space them out; drop what does not fit
  const used = L.map(() => 0),
    kept = []
  for (const G of sim.groups) {
    const need = G.front + G.rear + 0.25,
      room = L.map((l, i) => l.len - used[i]),
      i = room.indexOf(Math.max(...room))
    if (need > room[i]) {
      for (const m of G.members) {
        m.hidden = true
      }
      continue
    }
    used[i] += need
    G.lane = L[i]
    L[i].groups.push(G)
    kept.push(G)
  }
  sim.groups = kept
  sim.placed = sim.people.filter(m => !m.hidden).length
  for (const l of L) {
    const spare = (l.len - l.groups.reduce((a, G) => a + G.front + G.rear, 0)) / (l.groups.length || 1),
      shift = rnd() * l.len
    let s = shift,
      last = null
    for (const G of [...l.groups]) {
      // front of the queue has the largest s
      if (last) s += last.front + G.rear + spare
      G.s = G.prev = s
      last = G
      G.next = 2 + G.rnd() * 20
      G.until = 0
      G.amp = G.prevAmp = 1
      G.v = G.pref * clamp((spare - 0.1) / 0.9)
      if (G.rnd() < 0.14) {
        G.stopped = true
        G.until = 1 + G.rnd() * 4
        G.look = (G.rnd() < 0.5 ? -1 : 1) * (0.7 + G.rnd() * 0.6)
        G.turn = G.prevTurn = G.look * 0.7
        G.head = G.prevHead = G.look * 0.3
        G.v = 0
        G.amp = G.prevAmp = 0
      }
    }
  }
  for (const m of sim.people) {
    m.phase0 = m.phase
    if (m.hidden) hideAll(m)
  }
  sim.groups.forEach((g, i) => {
    g.seed = seed * 977 + i + 5003
    g.rnd = seededRandom(g.seed)
    const {s, prev, v, turn, prevTurn, head, prevHead, amp, prevAmp, side, prevSide, stopped, next, until, look} = g
    g.start = {s, prev, v, turn, prevTurn, head, prevHead, amp, prevAmp, side, prevSide, stopped, next, until, look, watch: false}
  })
  sims.push(sim)
  write(sim, 1)
  return sim
}

// ---- simulation ----
const tmp = [0, 0],
  tmp2 = [0, 0]

function step(sim) {
  const t = sim.steps * DT,
    player = holds.get(sim.level)
  for (const l of sim.lanes) {
    const G = l.groups,
      n = G.length
    for (let i = 0; i < n; i++) {
      const g = G[i]
      g.ahead = G[(i + 1) % n]
      g.prev = g.s
    }
    for (let i = 0; i < n; i++) {
      const g = G[i],
        a = g.ahead
      let gap = l.len - g.front - g.rear
      if (a !== g) {
        let d = (a.prev - g.prev) % l.len
        if (d < 0) d += l.len
        gap = d - a.rear - g.front
      }
      g.prevTurn = g.turn
      g.prevHead = g.head
      g.prevAmp = g.amp
      g.prevSide = g.side
      if (g.stopped) {
        if (t >= g.until) {
          g.stopped = false
          g.next = t + 9 + g.rnd() * 18
        }
      } else if (t >= g.next) {
        g.stopped = true
        g.until = t + 2.5 + g.rnd() * 3.5
        g.look = (g.rnd() < 0.5 ? -1 : 1) * (0.7 + g.rnd() * 0.6)
      }
      // the player: stop short of them, and edge aside if close
      let held = false,
        side = 0,
        glance = 0
      if (player) {
        at(l, g.prev, tmp)
        const dx = player[0] - tmp[0],
          dz = player[1] - tmp[1],
          dist = hyp(dx, dz)
        if (dist < 1.1 + g.front - 0.42) {
          at(l, g.prev + 0.25, tmp2)
          const fx = tmp2[0] - tmp[0],
            fz = tmp2[1] - tmp[1],
            fl = hyp(fx, fz) || 1
          const ahead = (dx * fx + dz * fz) / fl,
            right = (dx * fz - dz * fx) / fl
          if (ahead > -0.2) {
            held = true
            if (dist < 0.85) side = right > 0 ? -0.32 : 0.32
            glance = clamp(Math.atan2(-right, ahead), -0.8, 0.8)
          }
        }
      }
      // the Lantern March: move out of its way, turn to watch it go by, then walk on
      let watch = null
      if (sim.level === '1') {
        at(l, g.prev, tmp)
        const m = passing(tmp[0], tmp[1])
        if (m) {
          at(l, g.prev + 0.25, tmp2)
          const fx = tmp2[0] - tmp[0],
            fz = tmp2[1] - tmp[1],
            fl = hyp(fx, fz) || 1
          // how far to the march's side of its own line this group is, and how far it has to be
          const off = (tmp[0] - m.x) * m.dz - (tmp[1] - m.z) * m.dx,
            near = Math.abs((tmp[0] - m.x) * m.dx + (tmp[1] - m.z) * m.dz) < 6
          const dot = (m.dz * fz + m.dx * fx) / fl,
            sgn = off < -0.25 ? -1 : 1,
            want_ = g.members.length > 1 ? 1.55 : 1.35 // each to its own side, never across
          // somebody crossing its way and already on it walks on out of it; everybody else stops to watch
          if (Math.abs(dot) >= 0.55 || Math.abs(off) >= want_) {
            if (near && Math.abs(off) < want_) side = clamp((sgn * want_ - off) * dot, -1.25, 1.25)
            const turnTo = Math.atan2(m.x - tmp[0], -(m.z - tmp[1])) - Math.atan2(fx, -fz)
            watch = Math.atan2(Math.sin(turnTo), Math.cos(turnTo))
            held = true
            glance = 0
          }
        }
      }
      if (g.stare) {
        at(l, g.prev, tmp)
        at(l, g.prev + 0.25, tmp2)
        const turnTo = Math.atan2(g.stare[0] - tmp[0], -(g.stare[1] - tmp[1])) - Math.atan2(tmp2[0] - tmp[0], -(tmp2[1] - tmp[1]))
        watch = Math.atan2(Math.sin(turnTo), Math.cos(turnTo))
        held = true
        glance = 0
      }
      if (g.aside) side = g.aside
      if (g.away) held = true // waits for whoever was knocked out of the group
      g.watch = watch != null
      const want = g.stopped || held ? 0 : g.pref * clamp((gap - 0.1) / 0.9)
      g.v += clamp(want - g.v, -2.6 * DT, 1.1 * DT)
      const ds = Math.max(0, Math.min(g.v * DT, gap - 0.03))
      g.s = g.prev + ds
      const aim = watch ?? (held ? 0 : g.stopped ? g.look * 0.7 : 0),
        gaze = held ? glance : g.stopped ? g.look * 0.35 : 0
      g.turn += clamp(aim - g.turn, -1.6 * DT, 1.6 * DT)
      g.head += clamp(gaze - g.head, -2.2 * DT, 2.2 * DT)
      const pace = watch != null ? 1 : 0.7
      g.side += clamp(side - g.side, -pace * DT, pace * DT)
      const shuffle = g.watch ? Math.abs(g.side - g.prevSide) : 0 // sidling out of the way still moves the feet
      const amp = ds > 1e-4 ? clamp(ds / DT / g.pref, 0.4, 1) : shuffle > 1e-4 ? 0.45 : 0
      g.amp += clamp(amp - g.amp, -3 * DT, 3 * DT)
      for (const m of g.members) {
        m.prevPhase = m.phase
        if (ds + shuffle > 0) m.phase += (ds + shuffle) / (4 * m.stride * Math.max(g.amp, 0.4))
      }
    }
  }
  sim.steps++
}

// ---- drawing ----
function matrix(p, i, x, y, z, a, s) {
  const e = p.mesh.instanceMatrix.array,
    o = i * 16,
    c = cos(a) * s,
    n = sin(a) * s
  e[o] = c
  e[o + 1] = 0
  e[o + 2] = -n
  e[o + 3] = 0
  e[o + 4] = 0
  e[o + 5] = s
  e[o + 6] = 0
  e[o + 7] = 0
  e[o + 8] = n
  e[o + 9] = 0
  e[o + 10] = c
  e[o + 11] = 0
  e[o + 12] = x
  e[o + 13] = y
  e[o + 14] = -z
  e[o + 15] = 1
}

function gait(p, i, u, amp, head) {
  const g = p.mesh.geometry.attributes.aGait.array
  g[i * 3] = u
  g[i * 3 + 1] = amp
  g[i * 3 + 2] = head
}

function hideAll(m) {
  matrix(m.pool, m.i, 0, -50, 0, 0, 0)
  if (m.lookPool) matrix(m.lookPool, m.li, 0, -50, 0, 0, 0)
  if (m.cartPool) matrix(m.cartPool, m.ci, 0, -50, 0, 0, 0)
}

function write(sim, k) {
  const y = sim.y
  for (const g of sim.groups) {
    const s = g.prev + (g.s - g.prev) * k,
      turnBy = g.prevTurn + (g.turn - g.prevTurn) * k,
      head = g.prevHead + (g.head - g.prevHead) * k
    const amp = g.prevAmp + (g.amp - g.prevAmp) * k,
      side = g.prevSide + (g.side - g.prevSide) * k
    for (const m of g.members) {
      const u = s - m.back
      at(g.lane, u - 0.3, tmp2)
      const bx = tmp2[0],
        bz = tmp2[1]
      at(g.lane, u + 0.3, tmp2)
      const fx = tmp2[0] - bx,
        fz = tmp2[1] - bz,
        l = hyp(fx, fz) || 1
      at(g.lane, u, tmp)
      const off = m.lat + side,
        x = (m.x = tmp[0] + (fz / l) * off),
        z = (m.z = tmp[1] - (fx / l) * off)
      // park heading: 0 faces south; a turn to the walker's left is positive
      const a = (m.a = Math.atan2(fx, -fz) + (m.mode === 'push' ? 0 : turnBy)),
        ph = m.prevPhase + (m.phase - m.prevPhase) * k
      if (m.away) {
        hideAll(m)
        continue
      }
      const look = m.lookPool && (g.stopped || g.watch) && amp < 0.05 && (m.child || g.members.length === 1)
      const P = look ? m.lookPool : m.pool,
        I = look ? m.li : m.i
      matrix(P, I, x, y + (m.hop || 0), z, a, m.s)
      gait(P, I, ph - Math.floor(ph), amp, m.mode === 'push' ? head * 1.4 : head)
      if (m.lookPool) matrix(look ? m.pool : m.lookPool, look ? m.i : m.li, 0, -50, 0, 0, 0)
      if (m.cartPool) matrix(m.cartPool, m.ci, x, y, z, a, 1)
    }
  }
}

function flush() {
  for (const p of pools.values())
    if (p.mesh) {
      p.mesh.instanceMatrix.needsUpdate = true
      p.mesh.geometry.attributes.aGait.needsUpdate = true
    }
}

// Bring one crowd to time t (seconds). The clock does this for live crowds.
function update(sim, t) {
  const f = Math.max(0, t) / DT
  let want = Math.floor(f + 1e-6) + 1 // one step ahead, so that drawing sits between two states
  if (want < sim.steps - 1) {
    reset(sim)
  }
  if (want - sim.steps > MAXSTEPS) {
    sim.steps = want - MAXSTEPS
  }
  while (sim.steps < want) step(sim)
  write(sim, sim.steps ? clamp(f - (sim.steps - 1)) : 1)
}

function reset(sim) {
  sim.steps = 0
  for (const g of sim.groups) {
    Object.assign(g, g.start, {rnd: seededRandom(g.seed)})
  }
  for (const m of sim.people) {
    m.phase = m.prevPhase = m.phase0
  }
}
every(t => {
  let any = false
  for (const s of sims)
    if (!s.frozen) {
      update(s, t)
      any = true
    }
  if (any) flush()
})

/**
 * Everybody who walks on a level, as [person, group, height of the floor]. For whoever meets them: person.x, .z and .a say where
 * they are; person.away takes one out of the crowd and .hop lifts one off the floor; group.stare = [x, z] makes a group stop and
 * look there, .aside steps it over by so many metres, .away holds it. All of these are nothing unless somebody sets them.
 */
export function* strolling(level) {
  for (const s of sims) if (s.level === level) for (const g of s.groups) for (const m of g.members) yield [m, g, s.y]
}
/** Lets go of everybody. */
export function letStroll() {
  for (const s of sims)
    for (const g of s.groups) {
      g.stare = null
      g.aside = g.away = 0
      for (const m of g.members) m.away = m.hop = 0
    }
}

// How many walkers are within r metres, for the crowd's murmur.
export function headcount(level, x, z, r) {
  let n = 0
  for (const s of sims)
    if (s.level === String(level))
      for (const m of s.people)
        if (!m.hidden) {
          const e = m.pool.mesh.instanceMatrix.array,
            o = m.i * 16,
            q = e[o + 13] < -10 && m.lookPool ? m.lookPool.mesh.instanceMatrix.array : e,
            i = q === e ? o : m.li * 16
          if (Math.hypot(q[i + 12] - x, -q[i + 14] - z) < r) n++
        }
  return n
}
