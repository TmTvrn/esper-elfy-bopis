// On the hour. When the wave of the Turn passes, each crew corner does one thing of its own: the pump whistle blows and the
// tanks boil up, the dock lamp turns, the mountain on the garden wall yawns, the shift clocks flip. Every act lasts 8 to 15 s
// and hides its parts between shows. The sorting wheel (crew-hall) and the sleeping float (crew-rooms) read since() themselves.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {every} from '../core/clock.mjs'
import {since} from '../motion/turn-of-the-tide.mjs'
import {TANKS} from './underway/goo-plant-gallery.mjs'
import {smoothstep} from '../core/math.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  BRASS = '#e2b45c'

const bump = (s, a, b, c, d) => (s < 0 ? 0 : smoothstep(a, b, s) * (1 - smoothstep(c, d, s)))
const flat = (c, o = {}) => new T.MeshBasicMaterial({color: c, ...o})
const add = (group, mesh, name) => {
  mesh.name = name
  mesh.userData.plan = mesh.userData.moving = true
  ctx.group(group).add(mesh)
  return mesh
}

/** The whistle over the plant window and the three tanks behind it. */
export function buildPumpWhistle({level = 'B', y = 0}) {
  const X = -28.3,
    Z = 19.5,
    H = 2.62
  fit(
    'hour|whistle',
    b => {
      b.bar([[0, 1.24, 0.2], [0, 0.95, 0.1], [0, 0.3, 0]], 0.07, {c: '#c9763f', n: 7})
      b.lathe([[0.09, 0], [0.2, 0.04], [0.2, 0.1], [0.13, 0.14]], 0, 0.22, 0, {c: BRASS, n: 12})
      b.lathe([[0.15, 0], [0.16, 0.02], [0.16, 0.46], [0.12, 0.54], [0.03, 0.6]], 0, 0.42, 0, {c: ['#b9822e', BRASS], n: 12})
      b.box(0.2, 0.06, 0.04, 0, 0.46, -0.15, {c: INK})
      b.ring(0.2, 0.035, 0, 0.2, 0, {c: ORANGE, rx: PI / 2, n: 12})
      b.bar([[0.12, 0.6, 0], [0.42, 0.52, 0], [0.5, 0.1, 0]], 0.02, {c: INK, n: 5})
      b.ball(0.07, 0.5, 0.06, 0, {c: '#ff5a4d', detail: 0})
    },
    'under',
    level,
    X,
    y + H - 0.3,
    Z,
    0,
    false,
  )
  const puff = add(
    'walls' + level,
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), flat('#eafffb', {transparent: true, opacity: 0.55, depthWrite: false}), 22),
    'whistle steam',
  )
  const cols = TANKS.map(([x, c, , hot]) => {
    const m = add('water' + level, new T.Mesh(new T.CylinderGeometry(1, 1, 2.1, 16, 1), flat(mix(c, hot, 0.45))), 'boil')
    m.position.copy(V(x, y + 1.72, 22.7))
    return m
  })
  const n = 54,
    bub = add('water' + level, new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), flat('#ffffff'), n), 'boil bubbles'),
    o = new T.Object3D(),
    q = new T.Color()
  for (let i = 0; i < n; i++) bub.setColorAt(i, q.set(TANKS[i % 3][3]))
  for (const m of [puff, bub]) m.frustumCulled = false
  every(t => {
    const s = since(X, Z),
      k = bump(s, 0.1, 1.2, 9, 12)
    puff.visible = bub.visible = k > 0.01
    for (const m of cols) m.visible = k > 0.01
    if (k <= 0.01) return
    const blow = bump(s, 0.1, 0.5, 5.5, 7)
    for (let i = 0; i < 22; i++) {
      const u = (t * 0.8 + i / 22) % 1,
        a = i * 2.4
      o.position.copy(V(X - 0.2 - u * 1.5 + 0.1 * sin(a), y + H + 0.18 + u * 0.75 + 0.14 * cos(a + t), Z - 0.25 - u * 0.7))
      o.scale.setScalar(Math.max(0.001, blow * (0.06 + 0.3 * u) * (1 - u * u)))
      o.updateMatrix()
      puff.setMatrixAt(i, o.matrix)
    }
    puff.instanceMatrix.needsUpdate = true
    cols.forEach((m, i) => {
      const r = 0.5 + k * (0.95 + 0.12 * sin(t * 7 + i * 2))
      m.scale.set(r, 1 + 0.05 * sin(t * 9 + i), r)
    })
    for (let i = 0; i < n; i++) {
      const u = (t * (0.5 + 0.12 * (i % 5)) + i * 0.37) % 1,
        a = i * 2.4 + t * 0.6,
        r = 0.5 + 1.5 * ((i * 0.618) % 1),
        top = u > 0.92 ? (u - 0.92) * 5 : 0
      o.position.copy(V(TANKS[i % 3][0] + r * cos(a), y + 0.8 + u * 2.15 + top, 22.7 + r * sin(a)))
      o.scale.setScalar(Math.max(0.001, k * (0.07 + 0.13 * u)))
      o.updateMatrix()
      bub.setMatrixAt(i, o.matrix)
    }
    bub.instanceMatrix.needsUpdate = true
  })(0)
}

/** A horn and a turning lamp between doors 1 and 2: the yard knows the hour without a clock. */
export function buildDockHorn({level = '0', y = 0}) {
  const X = -71.75,
    Z = 69.35,
    H = 5.3
  fit(
    'hour|horn',
    b => {
      b.chamfer(1.5, 0.3, 0.5, 0, -0.2, 0.1, {c: [INK, NAVY], r: 0.05})
      b.lathe([[0.34, 0], [0.36, 0.08], [0.26, 0.14]], 0, -0.05, 0, {c: ORANGE, n: 12})
      b.cyl(0.1, 0.34, 0, 0.2, 0, {c: '#ffb03a', glow: true, n: 8})
      b.lathe([[0.2, 0.38], [0.08, 0.5], [0.001, 0.54]], 0, -0.05, 0, {c: ORANGE, n: 12})
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6
        b.bar([[0.27 * cos(a), 0.05, 0.27 * sin(a)], [0.2 * cos(a), 0.34, 0.2 * sin(a)]], 0.014, {c: INK, n: 4})
      }
      for (const s of [-1, 1]) {
        b.lathe(
          [[0.06, 0], [0.09, 0.16], [0.27, 0.42], [0.3, 0.44]],
          s * 0.56,
          -0.6,
          -0.05,
          {c: ['#b9822e', BRASS], n: 12, rx: PI / 2 + 0.25},
        )
        b.cyl(0.1, 0.18, s * 0.56, -0.5, 0.12, {c: NAVY, n: 8})
      }
    },
    'crew',
    level,
    X,
    y + H,
    Z,
    -PI / 2,
    false,
  )
  const g = new T.BufferGeometry(),
    p = [],
    c = []
  for (const d of [1, -1]) {
    const a = [0, 0, 0],
      L = 6.5,
      w = 1.0
    for (const [u, v] of [[[L * d, w, 0], [L * d, -w, 0]], [[L * d, 0, w], [L * d, 0, -w]]]) {
      p.push(...a, ...u, ...v)
      c.push(1, 0.75, 0.3, 0, 0, 0, 0, 0, 0)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  const m = add(
    'walls' + level,
    new T.Mesh(
      g,
      new T.MeshBasicMaterial({vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide}),
    ),
    'dock lamp beam',
  )
  m.position.copy(V(X, y + H + 0.2, Z))
  every(t => {
    const s = since(X, Z),
      k = bump(s, 0, 0.6, 10, 12)
    m.visible = k > 0.01
    m.rotation.y = t * 2.6
    m.scale.setScalar(Math.max(k, 0.001))
  })(0)
}

/** Drive Up: a ring of light in the bay's own colour rolls out on every pad, bay after bay, as the wave goes by. */
export function buildBayRings({level = '0', y = 0}) {
  const m = add(
      'floor' + level,
      new T.InstancedMesh(
        new T.RingGeometry(0.82, 1, 28),
        new T.MeshBasicMaterial({transparent: true, blending: T.AdditiveBlending, depthWrite: false}),
        24,
      ),
      'bay rings',
    ),
    o = new T.Object3D(),
    q = new T.Color(),
    BAY = ['#3fd0c0', '#ffb845', '#ff7f6e', '#6fb6ff']
  m.frustumCulled = false
  for (let i = 0; i < 24; i++) m.setColorAt(i, q.set(BAY[(i % 8) >> 1]))
  every(t => {
    const s = since(-78, 16)
    m.visible = s >= 0 && s < 12
    if (!m.visible) return
    for (let i = 0; i < 24; i++) {
      const bay = i % 8,
        ring = (i / 8) | 0,
        u = (s - bay * 0.35) / 1.9 - ring * 0.33,
        k = u - Math.floor(u),
        on = u > 0 && s < 11 - ring * 0.3
      o.position.copy(V(-77.6, y + 0.09 + ring * 0.004, bay * 4 + 2))
      o.rotation.x = -PI / 2
      const r = on ? 0.3 + 1.6 * k : 0.001
      o.scale.set(r * 1.35, r, 1)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, q.set(BAY[bay >> 1]).multiplyScalar(on ? 1.4 * (1 - k) : 0))
    }
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true
  })(0)
}

/** The mountain painted on the garden wall opens its eyes, yawns, looks both ways and goes back to sleep. */
export function buildMountainYawn({level = '2', y = 0}) {
  const G = add('walls' + level, new T.Group(), 'mountain face')
  G.position.copy(V(-40.98, y, 32.6))
  G.rotation.y = -PI / 2
  const ball = new T.SphereGeometry(1, 18, 10),
    white = flat('#fff8e8'),
    ink = flat('#1c1826'),
    mouth = flat('#6e2544'),
    lid = flat('#3f7490'),
    tongue = flat('#ff7f9f'),
    M = (m, u, h, v, w, t, d = 0.08) => {
      const o = new T.Mesh(ball, m)
      o.position.set(u, h, -v)
      o.scale.set(w, t, d)
      o.userData.moving = true
      G.add(o)
      return o
    }
  const eyes = [-1, 1].map(s => ({
    w: M(white, 1.1 + s * 0.62, 4.74, -0.1, 0.32, 0.3),
    p: M(ink, 1.1 + s * 0.62, 4.74, -0.17, 0.13, 0.15),
    l: M(lid, 1.1 + s * 0.62, 4.9, -0.12, 0.36, 0.2, 0.13),
    s,
  }))
  const mo = M(mouth, 1.12, 4.12, -0.12, 0.3, 0.3),
    to = M(tongue, 1.12, 4.0, -0.17, 0.16, 0.12)
  every(t => {
    const s = since(-41, 31.5)
    G.visible = s >= 0 && s < 13
    if (!G.visible) return
    const yawn = bump(s, 2.6, 4.4, 6.4, 7.8),
      shut = 1 - smoothstep(11.2, 12.8, s)
    for (const e of eyes) {
      const open = smoothstep(e.s > 0 ? 0 : 0.9, (e.s > 0 ? 0 : 0.9) + 1.1, s) * shut * (1 - 0.75 * yawn),
        look = 0.12 * sin(Math.max(0, s - 7.8) * 1.9)
      e.w.scale.y = Math.max(0.02, 0.3 * open)
      e.p.scale.y = Math.max(0.01, 0.15 * open)
      e.p.position.x = 1.1 + e.s * 0.62 + look
      e.l.position.y = 4.74 + 0.34 * open + 0.02
      e.l.scale.y = 0.1 + 0.05 * (1 - open)
    }
    mo.scale.set(0.18 + 0.2 * yawn, 0.02 + 0.4 * yawn, 0.08)
    to.scale.set(0.13 + 0.06 * yawn, 0.01 + 0.13 * yawn, 0.06)
    mo.position.y = 4.12 - 0.05 * yawn
    to.position.y = 4.02 - 0.2 * yawn
    mo.visible = to.visible = yawn > 0.03
  })(0)
}

// ---- Shift clocks. One face is drawn and every clock wears it. The hour turns over with the tide.
const PLACES = []
let tex = null,
  shown = '',
  face = null
const two = n => String(n).padStart(2, '0')
/** Park time: it is always on the hour when the tide turns, every four minutes, first at 45 s. */
const parkTime = t => {
  const u = (t - 45) / 240,
    h = Math.floor(u),
    m = Math.floor((u - h) * 60)
  return two((((h + 16) % 24) + 24) % 24) + ':' + two(m)
}

function paint(text) {
  if (shown === text) return
  shown = text
  // lean.mjs empties every canvas once the card has it; this one is painted again, so it takes its size back
  if (face.width !== 512 || tex.image !== face) {
    face.width = 512
    face.height = 200
    tex.dispose()
    tex.source.data = face
  }
  const g = face.getContext('2d'),
    W = 512,
    H = 200
  g.fillStyle = '#141019'
  g.fillRect(0, 0, W, H)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  ;[0, 1, 3, 4].forEach((i, k) => {
    const x = W * (0.035 + k * 0.232 + (k > 1 ? 0.03 : 0)),
      w = W * 0.205
    g.fillStyle = '#2b2438'
    g.beginPath()
    g.roundRect(x, H * 0.1, w, H * 0.8, H * 0.07)
    g.fill()
    g.fillStyle = '#ffe9b8'
    g.font = `900 ${H * 0.74}px "Arial Black",Arial,sans-serif`
    g.fillText(text[i], x + w / 2, H * 0.54, w * 0.88)
    g.fillStyle = '#141019'
    g.fillRect(x, H * 0.488, w, H * 0.024)
  })
  g.fillStyle = '#ff9a52'
  for (const h of [0.36, 0.64]) {
    g.beginPath()
    g.arc(W * 0.5, H * h, H * 0.045, 0, 7)
    g.fill()
  }
  tex.needsUpdate = true
}

export function buildFlipClock({level = '0', y = 0, x, z, h = 3.6, ang = 0, both = true, rod = 0.9}) {
  if (!tex) {
    face = document.createElement('canvas')
    face.width = 512
    face.height = 200
    tex = new T.CanvasTexture(face)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    paint(parkTime(0))
  }
  fit(
    'hour|clock' + both + rod,
    b => {
      b.chamfer(1.86, 0.84, 0.3, 0, 0, 0, {c: [INK, NAVY], r: 0.1})
      for (const s of [-1, 1]) {
        b.box(1.7, 0.05, 0.34, 0, s * 0.4, 0, {c: ORANGE, bevel: 0.02})
        b.cyl(0.13, 0.1, s * 0.97, 0, 0, {c: BRASS, rz: PI / 2, n: 12})
        if (rod) b.cyl(0.022, rod, s * 0.6, 0.42 + rod / 2, 0, {c: INK, n: 5})
      }
      b.lathe([[0.13, 0], [0.24, 0.07], [0.2, 0.2], [0.05, 0.27]], 0, 0.42, 0, {c: ['#b9822e', BRASS], n: 12})
      b.ball(0.045, 0, 0.72, 0, {c: '#ff5a4d', gem: 1})
    },
    'crew',
    level,
    x,
    y + h,
    z,
    ang,
    false,
  )
  const faces = both ? [0, PI] : [0],
    mat = (PLACES.mat ??= new T.MeshBasicMaterial({map: tex})),
    card = (PLACES.card ??= flat('#ffe9b8', {side: T.DoubleSide})),
    pl = (PLACES.geo ??= new T.PlaneGeometry(1.62, 0.633)),
    half = (PLACES.half ??= new T.PlaneGeometry(1.5, 0.26).translate(0, 0.13, 0))
  const flaps = []
  for (const f of faces) {
    const a = ang + f,
      m = add('walls' + level, new T.Mesh(pl, mat), 'shift clock')
    m.position.copy(V(x + 0.158 * sin(a), y + h, z - 0.158 * cos(a)))
    m.rotation.y = a
    const w = add('walls' + level, new T.Mesh(half, card), 'clock flap')
    w.position.copy(V(x + 0.17 * sin(a), y + h, z - 0.17 * cos(a)))
    w.rotation.order = 'YXZ'
    w.rotation.y = a
    w.visible = false
    flaps.push(w)
  }
  PLACES.push({x, z, flaps})
}
every(t => {
  if (!tex) return
  let any = false
  for (const p of PLACES) {
    const s = since(p.x, p.z),
      on = s >= 0 && s < 8
    any ||= on
    for (const w of p.flaps) {
      w.visible = on && s < 7.4
      if (on) w.rotation.x = ((s * (s < 5 ? 3.2 : 1.2)) % 1) * PI
    }
  }
  const k = Math.floor(t * 9)
  paint(any ? two((k * 7) % 24) + ':' + two((k * 13) % 60) : parkTime(t))
})
