// Shared by the freight dock parts: its colours, floor layer heights and drawing helpers.
// Coordinates are x, height, north (plan metres).
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {ANCHOR} from '../../core/anchors.mjs'

// One working palette. Dark violet ground is the 60, freight colours are the 30, hazard and quarantine are the 10.
const K = {
  ink: '#221d3a',
  ink2: '#332c55',
  slate: '#575c7e',
  slateD: '#434766',
  conc: '#8b92a4',
  concL: '#b4b9c9',
  cream: '#fff1c4',
  paper: '#f4ead2',
  teal: '#2fc4b2',
  tealD: '#1b7f8a',
  tealX: '#145a66',
  sky: '#5aa9ff',
  skyD: '#2d63b8',
  amber: '#ffb845',
  amberD: '#c78417',
  orange: '#ff8a3d',
  mag: '#ff3d85',
  magD: '#b3185c',
  magX: '#6e1040',
  lime: '#a6e05b',
  limeD: '#5d9e3a',
  ice: '#8fdcff',
  frost: '#7b6cff',
  frostD: '#4a3fb8',
  brown: '#b9773f',
  brownD: '#6b4a2d',
  card: '#d9a468',
  wood: '#8a6a52',
  steel: '#9aa3b8',
  steelD: '#6a7390',
  red: '#ff5a4a',
  green: '#44d08a',
  coral: '#ff7583',
}
// Temperature classes carry one colour from the pallet tape to the Drive Up staging wall.
const CLS = {amb: K.amber, chill: K.ice, froz: K.frost}
const SKIN = ['#55babb', '#b58cf0', '#8fd36a', '#f08aa8', '#f2c35e']
// Layer tops. Spacing is at least 25 mm so the 24-bit depth buffer holds at yard distances.
const TOP = {A: 0.04, Z1: 0.065, Z2: 0.09, Z3: 0.115, B1: 0.08, B2: 0.105, B3: 0.13, I1: 0.105, I2: 0.13, I3: 0.155}
export const disc = (e, x, z, r, top, col, t = 0.025) => e.put('post', x, top - t / 2, z, r, t, r, col)
export const outline = (e, x, z, w, d, top, col, th = 0.1) => {
  const {slab} = e
  slab([x, z, w, th], top, col, 0.02)
  slab([x, z + d - th, w, th], top, col, 0.02)
  slab([x, z, th, d], top, col, 0.02)
  slab([x + w - th, z, th, d], top, col, 0.02)
}

// The dock's drawing helpers. Parts receive them together as one object, `e`.
export function createDockKit() {
  const {put, box, pad, beam, tube, sign, group} = ctx
  const H = ANCHOR.hover
  let G
  const slab = (r, top, c, t = 0.025, lit = false) => pad(r, top - t, t, c, lit)
  // Local frame: x forward, z left, plan angle a (counter clockwise in plan, same as put's ry).
  function frame(cx, cz, a = 0) {
    const c = cos(a),
      s = sin(a),
      P = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c]
    const B = (lx, y, lz, w, h, d, col, lit = false) => {
      const [x, z] = P(lx, lz)
      put('box', x, y, z, w, h, d, col, 0, a, 0, lit)
    }
    const Kd = (kind, lx, y, lz, w, h, d, col, lit = false, rx = 0, rz = 0) => {
      const [x, z] = P(lx, lz)
      put(kind, x, y, z, w, h, d, col, rx, a, rz, lit)
    }
    const M = (p, q, r, col, lit = false) => {
      const [x1, z1] = P(p[0], p[2]),
        [x2, z2] = P(q[0], q[2])
      beam([x1, p[1], z1], [x2, q[1], z2], r, col, lit)
    }
    return {P, B, K: Kd, M, a}
  }
  // Flat shapes lie on the ground: arrows and chevrons point along dir (radians in plan, 0 = east, pi/2 = north).
  const qx = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0))
  function flat(kind, x, top, z, w, len, c, dir = 0, lit = false, t = 0.02) {
    const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dir - Math.PI / 2).multiply(qx)
    put(kind, x, top - t / 2, z, w, len, t, c, q, 0, 0, lit)
  }
  const arrow = (x, top, z, dir, c, s = 1, lit = false) => flat('tri', x, top, z, 0.95 * s, 1.25 * s, c, dir, lit)
  const chevron = (x, top, z, dir, c, s = 1) => {
    const L = 1.0 * s,
      tx = x + cos(dir) * L * 0.32,
      tz = z + sin(dir) * L * 0.32
    for (const k of [-1, 1]) {
      const ph = dir + Math.PI + k * 0.72
      box(tx + (cos(ph) * L) / 2, top - 0.01, tz + (sin(ph) * L) / 2, L, 0.02, 0.2 * s, c, 0, ph, 0)
    }
  }
  // Diagonal hazard band along x (axis 0) or along z (axis 1).
  function hazard(x, z, w, d, top, a = K.amber, b = K.ink, axis = 0) {
    slab([x, z, w, d], top, b, 0.02)
    const run = axis ? d : w,
      across = axis ? w : d,
      n = Math.max(1, Math.floor(run / 0.5))
    for (let i = 0; i < n; i += 2) {
      const t = ((i + 0.5) * run) / n
      box(axis ? x + w / 2 : x + t, top + 0.008, axis ? z + t : z + d / 2, 0.2, 0.016, across * 1.2, a, 0, Math.PI / 4, 0)
    }
  }
  const bollard = (x, z, c = K.amber, h = 0.95) => {
    put('post', x, h / 2, z, 0.16, h, 0.16, c)
    put('post', x, h * 0.72, z, 0.17, 0.12, 0.17, K.ink)
    put('seed', x, h + 0.02, z, 0.13, 0.09, 0.13, K.cream, 0, 0, 0, true)
  }
  function rail(ax, az, bx, bz, {h = 1.05, c = K.orange, step = 1.9, r = 0.045, y0 = 0} = {}) {
    const L = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.round(L / step))
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n
      beam([x, y0, z], [x, y0 + h, z], r, c)
    }
    beam([ax, y0 + h, az], [bx, y0 + h, bz], r * 0.8, c)
    beam([ax, y0 + h * 0.55, az], [bx, y0 + h * 0.55, bz], r * 0.6, c)
  }
  function lamp(x, z, h = 7, {dir = 0, col = '#e8f6ff', arms = 1, aim = null} = {}) {
    beam([x, 0, z], [x, h, z], 0.1, K.ink)
    put('post', x, 0.18, z, 0.28, 0.36, 0.28, K.ink2)
    for (let i = 0; i < arms; i++) {
      const sx = cos(dir + i * Math.PI) * 1.1,
        sz = sin(dir + i * Math.PI) * 1.1
      beam([x, h, z], [x + sx, h + 0.12, z + sz], 0.07, K.ink)
      box(x + sx * 1.1, h + 0.1, z + sz * 1.1, 0.9, 0.16, 0.55, K.ink2, 0, dir + i * Math.PI, 0)
      box(x + sx * 1.1, h + 0.02, z + sz * 1.1, 0.78, 0.06, 0.44, col, 0, dir + i * Math.PI, 0, true)
    }
  }
  const tote = (x, y, z, col = K.teal, a = 0, w = 0.6, d = 0.4) => {
    box(x, y + 0.15, z, w, 0.3, d, col, 0, a, 0)
    box(x, y + 0.31, z, w * 0.92, 0.04, d * 0.92, K.ink2, 0, a, 0)
  }
  function pallet(cx, cz, a, {y = 0, cls = K.amber, h = 1.6, seed = 1, wrap = true} = {}) {
    const f = frame(cx, cz, a)
    f.B(0, y + 0.08, 0, 1.2, 0.06, 1, K.wood)
    for (const z of [-0.4, 0, 0.4]) f.B(0, y + 0.025, z, 1.2, 0.05, 0.1, '#6b5240')
    const n = Math.max(1, Math.round(h / 0.42)),
      pal = ['#d9a468', '#c98f55', '#e6c08a', '#9fc0d6', '#d8b27c']
    for (let l = 0; l < n; l++)
      for (const s of [-1, 1]) {
        f.B(s * 0.29, y + 0.1 + 0.42 * l + 0.21, 0, 0.56, 0.4, 0.92, pal[(seed + l * 2 + (s > 0 ? 1 : 0)) % pal.length])
      }
    f.B(0, y + 0.1 + 0.42 * n * 0.55, 0, 1.22, 0.07, 1.02, cls) // class tape
    if (wrap) f.B(0, y + 0.1 + 0.42 * n + 0.02, 0, 1.18, 0.03, 0.96, '#eaf7ff')
    f.B(0.61, y + 0.1 + 0.42 * n * 0.55, 0, 0.02, 0.22, 0.36, K.cream, true) // label
  }
  // Alien crew: no humans. Three-eyed, tall, wide-stance, with a hi-vis sash and two feeler stalks.
  function crew(x, z, a, sash = K.amber, {y = 0, skin = 0, tool = 0} = {}) {
    const f = frame(x, z, a),
      sk = SKIN[skin % SKIN.length]
    for (const s of [-1, 1]) {
      f.K('post', 0, y + 0.27, s * 0.11, 0.065, 0.54, 0.065, K.ink)
      f.B(0.06, y + 0.04, s * 0.11, 0.2, 0.08, 0.12, K.ink)
    }
    f.K('flute', 0, y + 0.92, 0, 0.28, 0.78, 0.21, sash)
    f.K('post', 0, y + 0.86, 0, 0.29, 0.06, 0.22, K.cream)
    f.K('round', 0, y + 1.48, 0, 0.21, 0.2, 0.2, sk)
    for (const s of [-1, 0, 1]) f.K('seed', 0.17, y + 1.52 + (s === 0 ? 0.07 : 0), s * 0.075, 0.05, 0.055, 0.05, K.cream, true)
    for (const s of [-1, 1]) {
      f.M([0, y + 1.64, s * 0.07], [-0.04, y + 1.98, s * 0.19], 0.018, K.ink)
      f.K('seed', -0.04, y + 2.0, s * 0.19, 0.04, 0.04, 0.04, K.amber, true)
    }
    for (const s of [-1, 1]) {
      f.M([0, y + 1.15, s * 0.26], [0.22, y + 0.98, s * 0.33], 0.045, sk)
      f.M([0.22, y + 0.98, s * 0.33], [0.4, y + 1.12, s * 0.27], 0.04, sk)
    }
    if (tool === 1) {
      f.M([0.4, y + 1.12, -0.27], [0.62, y + 1.3, -0.27], 0.03, K.amber, true)
      f.M([0.4, y + 1.12, 0.27], [0.62, y + 1.3, 0.27], 0.03, K.amber, true)
    }
    if (tool === 2) {
      f.B(0.5, y + 1.12, 0, 0.04, 0.34, 0.26, K.cream)
      f.B(0.5, y + 1.2, 0, 0.045, 0.1, 0.2, K.sky, true)
    }
  }
  function cart(x, z, a, {cls = K.amber, y = 0, load = 1} = {}) {
    // pick or tote cart: three shelves, handle, four wheels
    const f = frame(x, z, a)
    f.B(0, y + 0.22, 0, 0.8, 0.04, 0.55, K.steel)
    for (const px of [-0.36, 0.36]) for (const pz of [-0.24, 0.24]) f.M([px, y + 0.06, pz], [px, y + 1.5, pz], 0.022, K.steelD)
    for (const l of [0.6, 1.0, 1.4]) {
      f.B(0, y + l, 0, 0.78, 0.035, 0.54, K.steel)
    }
    for (const [l, q] of [[0.22, 0], [0.62, 1], [1.02, 2]])
      if (load) {
        f.B(-0.12, y + l + 0.12, 0, 0.34, 0.22, 0.46, [cls, K.teal, K.card][q % 3])
        f.B(0.24, y + l + 0.1, 0, 0.3, 0.18, 0.44, K.card)
      }
    f.M([-0.4, y + 1.4, -0.26], [-0.62, y + 1.52, -0.26], 0.022, K.ink)
    f.M([-0.4, y + 1.4, 0.26], [-0.62, y + 1.52, 0.26], 0.022, K.ink)
    f.M([-0.62, y + 1.52, -0.26], [-0.62, y + 1.52, 0.26], 0.022, K.ink)
    f.B(0, y + 1.53, 0, 0.76, 0.07, 0.05, cls)
    for (const px of [-0.34, 0.34])
      for (const pz of [-0.24, 0.24]) f.K('post', px, y + 0.08, pz, 0.06, 0.05, 0.06, K.ink, false, 0, Math.PI / 2)
  }
  function tugger(x, z, a, {body = K.amber, carts = 0, cls = [K.amber, K.ice, K.frost], y = 0} = {}) {
    const f = frame(x, z, a)
    f.B(0, y + 0.42, 0, 1.9, 0.46, 0.95, body)
    f.B(0.55, y + 0.8, 0, 0.7, 0.4, 0.88, K.ink2)
    f.K('half', 0.72, y + 0.78, 0, 0.6, 0.5, 0.88, K.sky) // nose cowl and canopy
    f.B(-0.25, y + 0.72, 0, 0.7, 0.1, 0.8, K.ink)
    for (const px of [-0.65, 0.7])
      for (const pz of [-0.5, 0.5]) {
        f.K('post', px, y + 0.2, pz, 0.2, 0.14, 0.2, K.ink, false, 0, Math.PI / 2)
      }
    for (const pz of [-0.38, 0.38]) {
      f.M([-0.5, y + 0.8, pz], [-0.5, y + 1.75, pz], 0.035, K.steelD)
      f.M([0.45, y + 0.8, pz], [0.45, y + 1.75, pz], 0.035, K.steelD)
    }
    f.B(0, y + 1.78, 0, 1.1, 0.07, 0.92, K.ink2)
    f.K('seed', 0, y + 1.9, 0, 0.11, 0.1, 0.11, K.amber, true)
    for (const pz of [-0.3, 0.3]) f.K('seed', 0.98, y + 0.48, pz, 0.1, 0.09, 0.09, K.cream, true)
    f.B(1.0, y + 0.28, 0, 0.1, 0.2, 0.9, K.ink)
    let px = -1
    for (let i = 0; i < carts; i++) {
      f.M([px, y + 0.28, 0], [px - 0.55, y + 0.28, 0], 0.03, K.ink)
      const cx = px - 1.3
      f.B(cx, y + 0.3, 0, 1.3, 0.07, 0.85, K.steel)
      f.B(cx, y + 0.58, -0.42, 1.3, 0.5, 0.04, K.steelD)
      f.B(cx, y + 0.58, 0.42, 1.3, 0.5, 0.04, K.steelD)
      for (const wx of [-0.45, 0.45])
        for (const wz of [-0.4, 0.4]) f.K('post', cx + wx, y + 0.12, wz, 0.1, 0.07, 0.1, K.ink, false, 0, Math.PI / 2)
      f.B(cx, y + 0.62, 0, 1.1, 0.4, 0.7, cls[i % cls.length])
      f.B(cx, y + 0.84, 0, 1.12, 0.05, 0.72, K.cream)
      px = cx - 0.7
    }
  }
  function rollCage(cx, cz, a, {cls = K.teal, n = 3} = {}) {
    const f = frame(cx, cz, a)
    f.B(0, 0.12, 0, 0.84, 0.06, 0.72, K.steelD)
    for (const [px, pz] of [[-0.4, -0.34], [0.4, -0.34], [-0.4, 0.34], [0.4, 0.34]]) {
      f.M([px, 0.12, pz], [px, 1.7, pz], 0.022, K.steel)
      f.K('post', px, 0.07, pz, 0.05, 0.06, 0.05, K.ink)
    }
    for (const y of [0.5, 0.95, 1.4, 1.7])
      (f.B(0, y, -0.34, 0.8, 0.02, 0.02, K.steel),
        f.B(0, y, 0.34, 0.8, 0.02, 0.02, K.steel),
        f.B(-0.4, y, 0, 0.02, 0.02, 0.68, K.steel),
        f.B(0.4, y, 0, 0.02, 0.02, 0.68, K.steel))
    for (let i = 0; i < n; i++) {
      f.B(-0.12, 0.3 + i * 0.38, -0.1, 0.5, 0.3, 0.4, cls)
      f.B(-0.12, 0.46 + i * 0.38, -0.1, 0.46, 0.03, 0.36, K.ink2)
      f.B(0.2, 0.3 + i * 0.38, 0.1, 0.4, 0.3, 0.36, i % 2 ? K.card : cls)
    }
  }
  const tex = new Map()
  function flatLabel(str, x, top, z, w, h, bg, fg, yaw = 0) {
    const key = str + bg + fg + w + h
    if (!tex.has(key)) {
      const cv = document.createElement('canvas')
      cv.width = 512
      cv.height = Math.max(64, Math.round((512 * h) / w))
      const a = cv.getContext('2d')
      a.fillStyle = bg
      a.fillRect(0, 0, cv.width, cv.height)
      a.fillStyle = fg
      a.font = `bold ${Math.round(cv.height * 0.66)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(str.toUpperCase(), 256, cv.height / 2 + 3, 470)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      tex.set(key, new T.MeshBasicMaterial({map: t}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), tex.get(key))
    m.rotation.order = 'YXZ'
    m.rotation.x = -Math.PI / 2
    m.rotation.y = yaw
    m.position.copy(V(x, top + 0.004, z))
    G.add(m)
    return m
  }
  // Additive work-light pool; the colour sets the mood (guide section 12: base, path, feature, accent, landmark).
  const pools = new Map(),
    poolDisc = new T.CircleGeometry(1, 28)
  function poolMat(rgb) {
    if (!pools.has(rgb)) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 128
      const a = cv.getContext('2d'),
        g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, `rgba(${rgb},0.7)`)
      g.addColorStop(0.5, `rgba(${rgb},0.28)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      a.fillStyle = g
      a.fillRect(0, 0, 128, 128)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      pools.set(
        rgb,
        new T.MeshBasicMaterial({
          map: t,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      )
    }
    return pools.get(rgb)
  }
  function pool(g, x, y, z, r, rgb = '255,190,110', sx = 1, sz = 1) {
    if (ctx.P.streets) return // the park's own light does this now
    const m = new T.Mesh(poolDisc, poolMat(rgb))
    m.rotation.x = -Math.PI / 2
    m.position.copy(V(x, y + 0.05, z))
    m.scale.set(r * sx, r * sz, 1)
    m.name = 'pool'
    g.add(m)
  }
  const to = n => {
    G = group(n)
    return G
  }
  const ctxk = {put, box, pad, beam, tube, sign, group, H}
  const ctxh = {
    K,
    CLS,
    SKIN,
    rnd: randomAt,
    TOP,
    slab,
    frame,
    flat,
    arrow,
    chevron,
    hazard,
    bollard,
    rail,
    lamp,
    tote,
    pallet,
    crew,
    cart,
    tugger,
    rollCage,
    flatLabel,
    pool,
    poolMat,
  }
  const env = {...ctxk, ...ctxh, to}
  return env
}
