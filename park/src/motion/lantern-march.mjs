// The Lantern March: a small parade out of the crew lane, once round the Loop ring above the spring, and home again.
// A leader with a staff, two drummers with drums lit from inside, six lantern carriers (stars, moons and wheels on poles)
// and one low float with a sleepy head that nods: little sister of the one asleep in the Underway's east street.
// The marchers are the park's own people, instanced; everything they carry and the float are two more draws.
//
//   march()          start it now. march(60) starts it sixty seconds in, for pictures. march(false) stops it.
//   marchOn()        whether it is out
//   passing(x,z)     for somebody on level 1: {d, x, z, dx, dz, face} when the march is near, or null
// By itself it sets out at 150 s and every eight minutes after, and six seconds after the hour turns to evening.
// It never sets out on top of the Turn of the Tide (turn-of-the-tide.mjs): it waits for the wave to pass.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {every, time} from '../core/clock.mjs'
import {builder, geometry, PI, sin, cos} from '../core/prop-kit.mjs'
import {STRIDE, TINTS} from '../people/traveller-figures.mjs'
import {walkerMaterial} from '../people/person-shaders.mjs'
import {turnOn} from './turn-of-the-tide.mjs'
import {source} from '../sound/index.mjs'

const FIRST = 150,
  EVERY = 480,
  SPEED = 1.1,
  LEVEL = '1',
  FLOOR = 6.08
// ---- the way: out of the lane's north door, along the Clockwork Garden, onto the top of the ring, once round, and back ----
const APPROACH = [
  [-37.9, 33],
  [-37.9, 36.6],
  [-27.9, 48.1],
  [-27.4, 49.6],
  [-17.9, 51.6],
  [-16.4, 53.1],
  [-10.1, 52.6],
  [-1.6, 44.1],
  [0, 44.2],
]
const RING = [...Array(73)].map((_, i) => {
  const a = PI / 2 - (i * PI * 2) / 72
  let x = 16.2 * cos(a),
    z = 28 + 16.2 * sin(a)
  if (z < 16.2 && Math.abs(x) < 11) {
    x *= 1.055
    z = 28 + (z - 28) * 1.055
  }
  return [x, z]
})
const PATH = [...APPROACH, ...RING.slice(1), ...APPROACH.slice(0, -1).reverse()]
const AT = [0]
for (let i = 1; i < PATH.length; i++) AT.push(AT[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]))
const LENGTH = AT.at(-1)

function at(s) {
  // [x, z] a distance along the way
  s = Math.max(0, Math.min(LENGTH, s))
  let lo = 1,
    hi = AT.length - 1
  while (lo < hi) {
    const m = (lo + hi) >> 1
    AT[m] < s ? (lo = m + 1) : (hi = m)
  }
  const a = PATH[lo - 1],
    b = PATH[lo],
    t = (s - AT[lo - 1]) / (AT[lo] - AT[lo - 1] || 1)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

// ---- who walks where: behind the leader, and to the side ----
const WHO = [
  {sp: 'frill', tint: 9, back: 0, lat: 0, prop: 'staff'},
  {sp: 'trine', tint: 0, back: 1.5, lat: -0.42, prop: 'drum'},
  {sp: 'trine', tint: 0, back: 1.5, lat: 0.42, prop: 'drum'},
  ...['star', 'moon', 'wheel', 'moon', 'wheel', 'star'].map((k, i) => ({
    sp: 'finn',
    tint: [1, 4, 6, 2, 7, 3][i],
    back: 2.9 + 1.15 * (i >> 1),
    lat: i % 2 ? 0.45 : -0.45,
    prop: k,
  })),
]
const FLOAT = 7.6,
  TAIL = FLOAT + 1,
  LASTS = (LENGTH + TAIL) / SPEED

// ---- what they carry, and the float. Local: forward is +z, as the people are built. ----
const INK = '#2b2740',
  BRASS = '#f2bb4c',
  CREAM = '#fff1cc',
  POP = '#ffd94a',
  WARM = '#ffc76b'
const PARTS = [] // {key, solid, glow}; each part has one matrix

function part(fn) {
  const b = builder()
  fn(b)
  const g = b.done(false),
    i = PARTS.length
  PARTS.push(g)
  return i
}
// The kit's builder faces -z, so things are drawn facing -z: forward of a carrier is -z here.
const pole = (b, h, f = 0.44) => {
  b.bar([[0, 0.72, -f], [0, h, -f]], 0.018, {c: '#6b4a34', n: 5, smooth: false})
  b.ball(0.03, 0, 0.72, -f, {c: BRASS, detail: 0})
  b.ring(0.035, 0.012, 0, 1.02, -f, {c: BRASS, rx: PI / 2, m: 3, n: 8})
}
const tassel = (b, y, c, f = 0.44) => {
  for (const s of [-1, 1])
    b.slab([[-0.03, 0], [0.03, 0], [0.015, -0.26], [-0.015, -0.2]], 0.008, s * 0.09, y, -f, {c})
}
const BUILD = {
  staff(b) {
    pole(b, 2.2)
    b.ring(0.17, 0.022, 0, 2.38, -0.44, {c: BRASS, m: 4, n: 20})
    b.ball(0.085, 0, 2.38, -0.44, {c: '#8ff6ff', glow: true, detail: 1})
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      b.ball(0.028, 0.17 * sin(a), 2.38 + 0.17 * cos(a), -0.44, {c: i % 2 ? POP : '#ff8fb8', glow: true, detail: 0})
    }
    tassel(b, 2.18, '#ff6fa0')
  },
  drum(b) {
    b.cyl(0.2, 0.24, 0, 0.86, -0.44, {c: '#ffb347', glow: true, n: 14})
    for (const y of [0.74, 0.98]) {
      b.ring(0.205, 0.022, 0, y, -0.44, {c: '#c22a5c', rx: PI / 2, m: 4, n: 14})
    }
    b.cyl(0.19, 0.012, 0, 0.99, -0.44, {c: CREAM, glow: true, n: 14})
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5,
        a2 = a + PI / 5,
        p = (q, y) => [0.212 * sin(q), y, -0.44 + 0.212 * cos(q)]
      b.bar([p(a, 0.75), p(a + PI / 10, 0.97)], 0.006, {c: INK, n: 3, smooth: false})
      b.bar([p(a + PI / 10, 0.97), p(a2, 0.75)], 0.006, {c: INK, n: 3, smooth: false})
    }
    for (const s of [-1, 1]) {
      b.bar([[s * 0.2, 1.0, -0.36], [s * 0.09, 1.04, -0.46]], 0.012, {c: '#6b4a34', n: 4, smooth: false})
      b.ball(0.028, s * 0.09, 1.04, -0.46, {c: CREAM, detail: 0})
    }
  },
  star(b) {
    pole(b, 1.98)
    const P = Array.from({length: 10}, (_, i) => {
      const a = (i * PI) / 5,
        r = i % 2 ? 0.16 : 0.36
      return [r * sin(a), r * cos(a)]
    })
    b.slab(P, 0.15, 0, 2.3, -0.44, {c: POP, glow: true})
    b.ball(0.075, 0, 2.3, -0.44, {c: CREAM, glow: true, detail: 0, s: [1, 1, 1.5]})
    tassel(b, 1.97, '#ff6fa0')
  },
  moon(b) {
    pole(b, 1.96)
    for (let i = 0; i < 11; i++) {
      const a = 0.75 + i * 0.475,
        r = 0.048 + 0.08 * sin((PI * i) / 10)
      b.ball(r, 0.24 * cos(a), 2.28 + 0.24 * sin(a), -0.44, {c: '#bfe8ff', glow: true, detail: 1, s: [1, 1, 0.7]})
    }
    b.ball(0.055, 0.09, 2.36, -0.44, {c: CREAM, glow: true, detail: 0})
    tassel(b, 1.95, '#79b8ff')
  },
  wheel(b) {
    pole(b, 1.98)
    b.ring(0.31, 0.034, 0, 2.31, -0.44, {c: '#ff8fb8', glow: true, m: 4, n: 18})
    b.ball(0.085, 0, 2.31, -0.44, {c: CREAM, glow: true, detail: 1})
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      b.bar([[0, 2.31, -0.44], [0.31 * sin(a), 2.31 + 0.31 * cos(a), -0.44]], 0.012, {c: BRASS, n: 3, smooth: false})
      b.ball(0.058, 0.31 * sin(a), 2.31 + 0.31 * cos(a), -0.44, {c: [POP, '#8ff6ff', '#a6f58a'][i % 3], glow: true, detail: 0})
    }
    tassel(b, 1.98, '#8ccf5c')
  },
}
const floatBody = b => {
  b.chamfer(0.86, 0.2, 1.5, 0, 0.3, 0, {c: '#2f6f8f', r: 0.07})
  b.chamfer(0.92, 0.06, 1.56, 0, 0.42, 0, {c: WARM, glow: true, r: 0.02})
  for (const s of [-1, 1]) {
    for (const z of [-0.5, 0.5]) {
      b.cyl(0.17, 0.1, s * 0.4, 0.17, z, {c: INK, rz: PI / 2, n: 12})
      b.cyl(0.075, 0.12, s * 0.4, 0.17, z, {c: '#ff8fb8', rz: PI / 2, n: 8})
    }
    for (let i = 0; i < 6; i++) {
      const z = -0.62 + i * 0.25
      b.slab(
        [[-0.11, 0], [0.11, 0], [0, -0.15]],
        0.016,
        s * 0.455,
        0.39,
        z,
        {c: [POP, '#ff7583', '#8ccf5c'][i % 3], glow: true, ry: PI / 2},
      )
      b.ball(0.045, s * 0.475, 0.45, z, {c: WARM, glow: true, detail: 0})
    }
    b.bar([[s * 0.36, 0.42, 0.66], [s * 0.36, 1.12, 0.7]], 0.016, {c: BRASS, n: 5, smooth: false})
    b.ball(0.11, s * 0.36, 1.2, 0.7, {c: '#8ff6ff', glow: true, detail: 1})
  }
  b.ball(0.4, 0, 0.55, 0.22, {c: ['#2f8a86', '#8fe4d8'], detail: 2, s: [0.98, 0.72, 1.3]}) // the body it sleeps on
  for (let i = 0; i < 4; i++)
    b.slab(
      [[-0.09, 0], [0.09, 0], [0, 0.24 - 0.03 * i]],
      0.05,
      0,
      0.76 - 0.035 * i,
      0.2 + i * 0.14,
      {c: ['#ff9a52', '#ff7583'][i % 2], ry: PI / 2},
    )
}
const floatHead = b => {
  // nods about the neck, which is at the origin
  b.ball(0.36, 0, 0.16, -0.12, {c: ['#2f8a86', '#a6efe0'], detail: 2, s: [1.12, 0.86, 0.92]})
  b.ball(0.21, 0, 0.04, -0.36, {c: ['#57b0a8', '#c9f7ea'], detail: 2, s: [1.3, 0.72, 0.85]})
  for (const s of [-1, 1]) {
    b.ball(0.028, s * 0.09, 0.09, -0.52, {c: INK, detail: 0})
    b.ball(0.11, s * 0.17, 0.3, -0.36, {c: '#ffe27a', glow: true, detail: 1})
    b.ball(0.118, s * 0.17, 0.335, -0.362, {c: '#4fa89e', detail: 1, s: [1, 0.72, 1]})
    b.box(0.17, 0.016, 0.02, s * 0.17, 0.262, -0.468, {c: INK, rz: s * 0.12})
    b.slab([[0, 0], [0.26, 0.3], [0.1, 0.37], [-0.06, 0.14]], 0.07, s * 0.3, 0.36, -0.04, {c: '#ff9a52',...(s < 0 ? {ry: PI} : {})})
    b.ball(0.05, s * 0.28, 0.07, -0.34, {c: '#ff9ac0', detail: 0, s: [1, 0.7, 0.5]})
  }
  for (let k = 0; k < 5; k++) b.ball(0.02, -0.1 + k * 0.05, -0.07 + 0.012 * Math.abs(k - 2), -0.52, {c: CREAM, glow: true, detail: 0})
}

// ---- building, the first time it is needed ----
let group,
  people = [],
  props,
  glows,
  matrices

function carried(mat) {
  mat.onBeforeCompile = s => {
    s.uniforms.uPart = {value: matrices}
    s.vertexShader =
      `attribute float aPart;\nuniform mat4 uPart[${PARTS.length}];\n` +
      s.vertexShader.replace('#include <beginnormal_vertex>', 'mat4 part=uPart[int(aPart+.5)];\nvec3 objectNormal=mat3(part)*normal;')
        .replace('#include <begin_vertex>', 'vec3 transformed=(uPart[int(aPart+.5)]*vec4(position,1.)).xyz;')
  }
  // the unlit program has no beginnormal chunk of its own unless it needs one, so only the position is moved there
  mat.customProgramCacheKey = () => 'march-' + mat.type
  return mat
}

function merge(kind) {
  const list = PARTS.map((g, i) => [g[kind], i]).filter(([g]) => g),
    out = new T.BufferGeometry()
  for (const name of ['position', 'normal', 'color']) {
    if (!list[0]?.[0].attributes[name]) continue
    const size = list[0][0].attributes[name].itemSize,
      a = new Float32Array(list.reduce((n, [g]) => n + g.attributes[name].count, 0) * size)
    let o = 0
    for (const [g] of list) {
      a.set(g.attributes[name].array, o)
      o += g.attributes[name].count * size
    }
    out.setAttribute(name, new T.BufferAttribute(a, size))
  }
  const id = new Float32Array(out.attributes.position.count)
  let o = 0
  for (const [g, i] of list) {
    id.fill(i, o, o + g.attributes.position.count)
    o += g.attributes.position.count
  }
  out.setAttribute('aPart', new T.BufferAttribute(id, 1))
  return out
}

function build() {
  group = new T.Group()
  group.name = 'lantern march'
  group.userData.moving = group.userData.plan = true
  for (const w of WHO) w.part = part(BUILD[w.prop])
  const body = part(floatBody),
    head = part(floatHead)
  WHO.float = body
  WHO.head = head
  matrices = PARTS.map(() => new T.Matrix4())
  const bySpecies = new Map()
  for (const w of WHO) (bySpecies.get(w.sp) || bySpecies.set(w.sp, []).get(w.sp)).push(w)
  for (const [sp, list] of bySpecies) {
    const name = `guest_${sp}_adult_push`,
      g = geometry(name).solid.clone(),
      gait = new T.InstancedBufferAttribute(new Float32Array(list.length * 3), 3)
    gait.setUsage(T.DynamicDrawUsage)
    g.setAttribute('aGait', gait)
    const m = new T.InstancedMesh(g, walkerMaterial, list.length)
    m.name = 'march ' + sp
    list.forEach((w, i) => {
      w.mesh = m
      w.i = i
      w.stride = STRIDE[name] || 0.3
      m.setColorAt(i, new T.Color(TINTS[w.tint % TINTS.length]))
    })
    people.push(m)
  }
  props = new T.Mesh(
    merge('solid'),
    carried(new T.MeshStandardMaterial({vertexColors: true, roughness: 0.55, metalness: 0.08, flatShading: true})),
  )
  props.name = 'march props'
  glows = new T.Mesh(merge('glow'), carried(new T.MeshBasicMaterial({vertexColors: true})))
  glows.name = 'march lamps'
  for (const o of [...people, props, glows]) {
    o.frustumCulled = false
    o.userData.moving = o.userData.plan = true
    group.add(o)
  }
  group.visible = false
  ctx.group('props' + LEVEL).add(group)
}

// ---- where everybody is ----
const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  P = new T.Vector3(),
  ONE = new T.Vector3(1, 1, 1),
  HIDE = new T.Vector3(0, 0, 0),
  UP = new T.Vector3(0, 1, 0),
  X = new T.Vector3(1, 0, 0),
  at_ = new T.Vector3(),
  Q2 = new T.Quaternion()
let start = null,
  spots = [],
  lead = 0,
  ahead = [] // spots: where the march is; ahead: the few metres in front of the leader
const AHEAD = [1.5, 3, 4.5, 6]

// place and heading for somebody s metres along the way and lat metres to the right of it
function stand(s, lat) {
  const p = at(s),
    b = at(s - 0.45),
    f = at(s + 0.45),
    dx = f[0] - b[0],
    dz = f[1] - b[1],
    l = Math.hypot(dx, dz) || 1
  return {x: p[0] + (dz / l) * lat, z: p[1] - (dx / l) * lat, a: Math.atan2(dx, -dz), dx: dx / l, dz: dz / l}
}

function pose(now) {
  lead = now * SPEED
  spots = []
  for (const w of WHO) {
    const s = lead - w.back,
      out = s > 0 && s < LENGTH,
      p = stand(s, w.lat),
      step = s / (4 * w.stride),
      bob = out ? 0.012 * (1 - cos(step * PI * 4)) : 0
    Q.setFromAxisAngle(UP, p.a)
    at_.set(p.x, FLOOR, -p.z)
    w.mesh.setMatrixAt(w.i, M.compose(at_, Q, out ? ONE : HIDE))
    const g = w.mesh.geometry.attributes.aGait.array
    g[w.i * 3] = step - Math.floor(step)
    g[w.i * 3 + 1] = out ? 1 : 0
    g[w.i * 3 + 2] = 0
    // what is carried rises and sways with the step
    P.copy(at_)
    P.y += bob
    Q2.setFromAxisAngle(X.set(0, 0, 1), w.prop === 'drum' ? 0 : 0.035 * sin(step * PI * 2))
    Q.multiply(Q2)
    matrices[w.part].compose(P, Q, out ? ONE : HIDE)
    if (out) spots.push(stand(s, 0)) // the middle of the march's line, whichever side they walk on
  }
  const s = lead - FLOAT,
    out = s > 0 && s < LENGTH,
    p = stand(s, 0)
  Q.setFromAxisAngle(UP, p.a)
  matrices[WHO.float].compose(at_.set(p.x, FLOOR, -p.z), Q, out ? ONE : HIDE)
  // two slow nods and then a little start, as if it had nearly dropped off
  const n = (now % 7) / 7,
    nod = n < 0.8 ? (0.2 * (1 - cos((n / 0.8) * PI * 4))) / 2 + n * 0.14 : 0.11 * (1 - (n - 0.8) / 0.2) ** 3
  M.makeRotationX(nod)
  M.setPosition(0, 0.72, 0.56)
  matrices[WHO.head].multiplyMatrices(matrices[WHO.float], M)
  if (out) spots.push(p, stand(s + 0.7, 0), stand(s - 0.7, 0))
  ahead = AHEAD.map(d => lead + d)
    .filter(s => s > 0 && s < LENGTH)
    .map(s => stand(s, 0))
  for (const m of people) {
    m.instanceMatrix.needsUpdate = true
    m.geometry.attributes.aGait.needsUpdate = true
  }
  group.visible = spots.length > 0
  // the tune walks with the drummers
  const d = stand(Math.max(0, Math.min(LENGTH, lead - 1.5)), 0)
  source('march', spots.length ? d.x : null, FLOOR + 1.2, d.z)
}

/** Start the march, start it some seconds in, or stop it with false. */
export function march(from = 0) {
  if (from === false) {
    start = null
    spots = []
    if (group) group.visible = false
    source('march', null)
    return false
  }
  if (!group) build()
  start = time.value - (from === true ? 0 : from)
  pose(time.value - start)
  return true
}
export const marchOn = () => start !== null

/** The nearest of the march to a spot on level 1, for those who must make way: null when it is not near. */
export function passing(x, z, reach = 5.5) {
  if (start === null) return null
  let best = null,
    d = reach
  for (const p of spots) {
    const q = Math.hypot(p.x - x, p.z - z)
    if (q < d) {
      d = q
      best = p
    }
  }
  // and whoever stands on the few metres just ahead of the leader makes way before it arrives
  for (const p of ahead) {
    const q = Math.hypot(p.x - x, p.z - z)
    if (q < d) {
      d = q
      best = p
    }
  }
  return best && {d, x: best.x, z: best.z, dx: best.dx, dz: best.dz}
}

// ---- when ----
let round = -1,
  due = null,
  wasNight = null,
  turned = -1e9
const clear = t => {
  if (turnOn() || t - turned < 8) return false
  const next = t < 45 ? 45 : 45 + 240 * Math.ceil((t - 45) / 240)
  return next - t > 8
}
every((t, dt, view = {}) => {
  if (turnOn()) turned = t
  const n = Math.floor((t - FIRST) / EVERY)
  if (t >= FIRST && n !== round) {
    round = n
    if (start === null && t - FIRST - n * EVERY < 2) due = t
  }
  const night = !!view.night
  if (wasNight === false && night && start === null) due = t + 6
  wasNight = night
  if (due !== null && start !== null) due = null
  if (due !== null && t >= due && clear(t)) {
    due = null
    march()
  }
  if (start === null) return
  const now = t - start
  if (now > LASTS || now < 0) {
    march(false)
    return
  }
  pose(now)
})
