import {word, rig, PI, STEEL, star} from './toy-display-kit.mjs'
import * as T from 'three'
import {cos, sin, V, ctx} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {skiffDeck} from './painted-surfaces.mjs'
import cloudRacersMark from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cloud-racers.webp?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {thin} from '../../core/thin-mesh.mjs'

const logoArcForge = (g, w, h) => {
  g.fillStyle = '#16161c'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#b8ff2a'
  g.lineWidth = 10
  g.beginPath()
  g.moveTo(w * 0.05, h * 0.7)
  g.lineTo(w * 0.36, h * 0.3)
  g.stroke()
  star(g, w * 0.1, h * 0.5, h * 0.22, '#b8ff2a', 4, 0.25)
  word(g, 'ARC', w * 0.3, h * 0.55, h * 0.5, '#b8ff2a', '#16161c', 6, 'italic 800')
  word(g, 'FORGE', w * 0.7, h * 0.55, h * 0.5, '#f1f1ea', '#16161c', 6, '700')
  g.fillStyle = '#ff5a1f'
  for (let i = 0; i < 6; i++) g.fillRect(w * 0.56 + i * w * 0.04, h * 0.88, w * 0.025, h * 0.05)
}
const logoZoomkin = (g, w, h) => {
  g.fillStyle = '#0b1c66'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#2a6cff'
  g.beginPath()
  g.moveTo(0, h * 0.2)
  g.lineTo(w * 0.8, h * 0.2)
  g.lineTo(0, h * 0.8)
  g.fill()
  g.fillStyle = '#ff5a1f'
  g.beginPath()
  g.moveTo(w, h * 0.1)
  g.lineTo(w * 0.5, h * 0.9)
  g.lineTo(w, h * 0.9)
  g.fill()
  word(g, 'Zoomkin', w * 0.5, h * 0.5, h * 0.62, '#2a8cff', '#ff5a1f', 0, 'italic 900')
  g.lineWidth = 5
  g.strokeStyle = '#0b1c66'
  g.strokeText('Zoomkin', w * 0.5, h * 0.5)
  word(g, 'Zoomkin', w * 0.5, h * 0.5, h * 0.62, '#3a9cff', '#0b1c66', 10, 'italic 900')
}

export function hoverGear(g) {
  const CX = 33,
    CZ = 63.4,
    GL = '#50e8ff',
    HULL = '#202d4a',
    CHINE = '#172036'
  const ink = '#18152d',
    petrol = '#0c4660',
    teal = '#13859e',
    blue = '#2657b6',
    violet = '#9451ec',
    orange = '#ff7218',
    red = '#ef263f',
    cream = '#fff2d5',
    ice = '#c5fffd',
    gold = '#ffb02b',
    lime = '#caff23'
  const f = rig(CX, 0, CZ),
    top = 0.36,
    B = rig(CX, top, CZ),
    {K, M} = B
  const pos = [],
    rgb = [],
    idx = [],
    palette = new Map(),
    sides = [-1, 1],
    tau = 2 * PI
  const paint = c => {
    if (c.isColor) return c
    if (!palette.has(c)) palette.set(c, new T.Color(c))
    return palette.get(c)
  }
  const mix = (a, b, k) => paint(a).clone().lerp(paint(b), k)
  const dim = (a, k) => paint(a).clone().multiplyScalar(k)
  function face(pts, ...colors) {
    const o = pos.length / 3
    pts.forEach(([x, y, z], i) => {
      const c = paint(colors[i] ?? colors[0])
      pos.push(x, y, -z)
      rgb.push(c.r, c.g, c.b)
      if (i > 1) idx.push(o, o + i - 1, o + i)
    })
  }
  const quad = (a, b, c, d, ...cols) => face([a, b, c, d], ...cols)

  // Additive glow strips (one merged mesh): colour fades to black, so rings, cones and floor pools read as light without any sorting.
  const gp = [],
    gc = [],
    gi = []
  const glowQuad = (a, b, c, d, ca, cb) => {
    const o = gp.length / 3,
      A = paint(ca),
      B = paint(cb)
    for (const [q, k] of [[a, A], [b, A], [c, B], [d, B]]) {
      gp.push(q[0], q[1], -q[2])
      gc.push(k.r, k.g, k.b)
    }
    gi.push(o, o + 1, o + 2, o, o + 2, o + 3)
  }
  const halo = (P, r0, r1, col, n = 22, y = 0) => {
    const at = (r, t) => P(r * cos(t), y, r * sin(t))
    for (let i = 0; i < n; i++) {
      const t = (tau * i) / n,
        u = (tau * (i + 1)) / n
      glowQuad(at(r0, t), at(r0, u), at(r1, u), at(r1, t), col, '#000000')
    }
  }
  const cone = (x, y0, z, r0, y1, r1, col, n = 10) => {
    for (let i = 0; i < n; i++) {
      const t = (tau * i) / n,
        u = (tau * (i + 1)) / n
      glowQuad(
        [x + r0 * cos(t), y0, z + r0 * sin(t)],
        [x + r0 * cos(u), y0, z + r0 * sin(u)],
        [x + r1 * cos(u), y1, z + r1 * sin(u)],
        [x + r1 * cos(t), y1, z + r1 * sin(t)],
        col,
        '#000000',
      )
    }
  }
  function belt(a, b, col, hi = col, shine = 0) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        m = 1 - shine * (1 + cos((tau * (i + 0.5)) / a.length)) * 0.5
      const c = shine ? dim(col, m) : col,
        d = shine ? dim(hi, m) : hi
      quad(a[i], a[j], b[j], b[i], c, c, d, d)
    }
  }
  // Low-sided sections with painted edge lighting. Round details use two rings and two poles.
  const lens = (p, x, y, z, w, h, d, c, n = 7, glint = cream) => {
    const a = aroundCircle(n, t => p(x + 0.86 * w * cos(t), y - 0.42 * h, z + 0.86 * d * sin(t)))
    const b = aroundCircle(n, t => p(x + 0.85 * w * cos(t + 0.23), y + 0.44 * h, z + 0.85 * d * sin(t + 0.23)))
    const base = mix(dim(c, 0.29), petrol, 0.14),
      light = mix(c, glint, 0.27)
    belt(a, b, c, light, 0.48)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      face([p(x, y - h, z), a[i], a[j]], base, dim(c, 0.72), c)
      face([p(x, y + h, z), b[i], b[j]], light, c, light)
    }
  }
  const world = (x, y, z) => [x, y, z]
  function bar(a, b, r, c, r2 = r, n = 5) {
    const u = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const v = new T.Vector3(...(Math.abs(u.y) > 0.95 ? [1, 0, 0] : [0, 1, 0])).cross(u).normalize()
    const w = v.clone().cross(u)
    const end = (at, r) =>
      aroundCircle(n, t =>
        new T.Vector3(...at).addScaledVector(v, r * cos(t)).addScaledVector(w, r * sin(t)).toArray(),
      )
    const l = end(a, r),
      h = end(b, r2)
    belt(l, h, dim(c, 0.76), c, 0.48)
    face(l, c)
    face(h, mix(c, cream, 0.18))
  }
  const path = (points, r, col) => points.slice(1).forEach((q, i) => bar(points[i], q, r, col))
  function starlet(P, n = 5, c = gold) {
    const pt = i => P(sin((i * PI) / n) * (i % 2 ? 0.41 : 1), cos((i * PI) / n) * (i % 2 ? 0.41 : 1), 0)
    for (let i = 0; i < 2 * n; i++) face([P(0, 0, 0.1), pt(i), pt(i + 1)], i % 2 ? cream : c, c, i % 2 ? c : dim(c, 0.62))
  }
  function cuboid(P, x, y, z, w, h, d, cSide, cTop = mix(cSide, cream, 0.24), cBot = dim(cSide, 0.52)) {
    const hw = w * 0.5,
      hh = h * 0.5,
      hd = d * 0.5
    const b = [P(x - hw, y - hh, z - hd), P(x + hw, y - hh, z - hd), P(x + hw, y - hh, z + hd), P(x - hw, y - hh, z + hd)]
    const t = [P(x - hw, y + hh, z - hd), P(x + hw, y + hh, z - hd), P(x + hw, y + hh, z + hd), P(x - hw, y + hh, z + hd)]
    belt(b, t, cBot, cSide, 0.28)
    face(t, cTop)
    face(b.slice().reverse(), cBot)
  }
  function rim(P, profiles, n = 14) {
    let last
    for (const [r, h, c, hi] of profiles) {
      const row = aroundCircle(n, t => P(r * cos(t), h, r * sin(t)))
      if (last) belt(last, row, c, hi)
      last = row
    }
  }
  // Two recessed gold catches on each side of the indigo stage. Keep the SW step open.
  const ring = (r, y, n = 32) => aroundCircle(n, t => f.W(r * cos(t), y, r * sin(t)))
  rim(
    f.W,
    [
      [2.44, 0.086],
      [2.38, 0.094, '#9242e8', '#ff5ce6'],
      [2.32, 0.116, '#3a2268', ink],
      [2.29, 0.122, ink],
      [2.31, 0.163, '#433963', '#9d80bb'],
      [2.31, 0.286, '#201d46', '#514a86'],
      [2.35, 0.312, '#192348', blue],
      [2.33, 0.346, '#52b8ff', ice],
      [2.28, 0.364, GL, ice],
      [2.04, 0.364, GL, ice],
      [1.98, 0.352, blue, '#2d4a96'],
      [1.42, 0.352, '#362f64', CHINE],
    ],
    32,
  )
  face(ring(1.42, 0.352), CHINE)
  skiffDeck(CX, CZ, 1.5, 0.3625) // painted planks inside the raised ring
  // Inner stepped glowing showroom deck tier, radial wing-rib grooves & neon magenta/cyan deck rim reflections.
  rim(f.W, [[1.96, 0.353], [1.91, 0.366, '#8d46e8', '#ff66ea'], [1.84, 0.366, '#2b2554', CHINE], [1.52, 0.366, CHINE, '#1e2748']], 32)
  for (let i = 0; i < 12; i++) {
    const t = (i * PI) / 6,
      t2 = t + 0.045
    quad(
      f.W(1.46 * cos(t), 0.368, 1.46 * sin(t)),
      f.W(1.86 * cos(t), 0.368, 1.86 * sin(t)),
      f.W(1.86 * cos(t2), 0.368, 1.86 * sin(t2)),
      f.W(1.46 * cos(t2), 0.368, 1.46 * sin(t2)),
      '#181c36',
      '#384d78',
      '#48d0f2',
      '#181c36',
    )
  }
  // Painted neon reflection pools on the plinth deck under Arc Forge (lime/aqua) and Zoomkin (cyan/magenta).
  rim(
    (u, h, v) => f.W(-1.31 + u, h, -0.55 + v),
    [[0.62, 0.356], [0.42, 0.358, '#25344f', '#50d490'], [0.18, 0.359, '#86ff62', '#caff23']],
    14,
  )
  rim(
    (u, h, v) => f.W(1.346 + u, h, -0.55 + v),
    [[0.66, 0.356], [0.46, 0.358, '#3a2564', '#4ad4ff'], [0.18, 0.359, GL, ice]],
    14,
  )
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) * PI) / 8
    const r = (u, y, d = 2.319) => f.W(d * cos(t + u), y, d * sin(t + u))
    quad(r(-0.122, 0.175), r(0.126, 0.175), r(0.152, 0.262), r(-0.096, 0.262), '#653cc4', '#8c52f2', '#f28cff', '#9e62f4')
    quad(
      r(-0.098, 0.205, 2.326),
      r(0.102, 0.205, 2.326),
      r(0.114, 0.234, 2.326),
      r(-0.084, 0.234, 2.326),
      '#b86eff',
      '#ff94f6',
      '#ffffff',
      '#d99cff',
    )
    if (i % 2 && i !== 9) {
      f.K('box', 2.313 * cos(t), 0.226, 2.313 * sin(t), 0.09, 0.264, 0.125, gold, false, 0, t)
      f.K('box', 2.291 * cos(t), 0.365, 2.291 * sin(t), 0.145, 0.051, 0.17, '#ffc349', false, 0, t)
      f.K('box', 2.345 * cos(t), 0.226, 2.345 * sin(t), 0.032, 0.14, 0.052, '#261e3e', false, 0, t)
      f.K('seed', 2.362 * cos(t), 0.226, 2.362 * sin(t), 0.022, 0.038, 0.022, GL, true)
      f.K('seed', 2.291 * cos(t), 0.395, 2.291 * sin(t), 0.03, 0.022, 0.03, cream)
    }
  }
  // Stage-lamp bollards along the back half of the deck (front stays clear for Chrome Fang, the SW step stays open): faceted gem on a brass collar.
  for (let k = 0; k < 5; k++) {
    const t = (k * PI) / 4 + 0.0,
      rr = 2.16,
      bx = rr * cos(t),
      bz = rr * sin(t),
      gem = [GL, '#ff5ce6', gold, lime, '#9451ec'][k]
    bar(f.W(bx, 0.364, bz), f.W(bx, 0.6, bz), 0.065, CHINE, 0.05, 6)
    bar(f.W(bx, 0.58, bz), f.W(bx, 0.64, bz), 0.085, gold, 0.07, 6)
    lens(f.W, bx, 0.74, bz, 0.095, 0.1, 0.095, gem, 6, cream)
    halo((u, h, v) => f.W(bx + u, 0.372, bz + v), 0.12, 0.62, gem, 12)
  }
  // Wide soft pools of light on the floor ring the stage, so it reads as the big lit centre of the room.
  halo((u, h, v) => f.W(u, 0.1, v), 2.46, 3.5, '#0e3a44', 40)
  halo((u, h, v) => f.W(u, 0.1, v), 3.5, 4.3, '#2a1c0c', 40)
  // Chunky faceted metallic shield surround cleanly BEHIND Chrome Fang (z >= 61.38, leaving z = 61.35 logo 100% unobstructed!).
  {
    const cf = (u, v, d) => [CX + u, 0.79 + v, 61.385 + d]
    const sh = (sc, d) =>
      [
        [-0.62, 0.37],
        [-0.52, 0.45],
        [0.52, 0.45],
        [0.62, 0.37],
        [0.58, -0.3],
        [0.42, -0.44],
        [-0.42, -0.44],
        [-0.58, -0.3],
      ].map(([a, b]) => cf(a * sc, b * sc, d))
    const f0 = sh(1, 0),
      f1 = sh(1.04, 0.028),
      f2 = sh(1.01, 0.11)
    belt(f0, f1, '#8c98b8', cream, 0.25)
    belt(f1, f2, '#292646', ink, 0.35)
    face(f0, '#171526', '#272b48', '#171526')
    face(f2.slice().reverse(), ink)
    for (const s of sides) {
      bar(cf(s * 0.58, 0.24, 0.02), cf(s * 0.58, -0.18, 0.02), 0.024, gold, 0.024, 6)
      lens(cf, s * 0.58, 0.28, 0.02, 0.032, 0.032, 0.024, cream, 6)
      lens(cf, s * 0.58, -0.22, 0.02, 0.032, 0.032, 0.024, orange, 6)
    }
    quad(
      cf(-0.36, -0.415, -0.004),
      cf(0.36, -0.415, -0.004),
      cf(0.3, -0.365, -0.004),
      cf(-0.3, -0.365, -0.004),
      orange,
      '#ff4a2a',
      gold,
      orange,
    )
  }
  const TZ = 0.44,
    CY = 3.24
  K('post', 0, 0.06, TZ, 0.34, 0.12, 0.34, CHINE)
  K('post', 0, 0.14, TZ, 0.25, 0.05, 0.25, gold)
  K('post', 0, 1.65, TZ, 0.132, 3.3, 0.132, ink)
  for (let i = 0; i < 6; i++) {
    const ry = 0.27 + i * 0.535
    K('post', 0, ry, TZ, 0.158, 0.056, 0.158, GL, true)
    K('post', 0, ry + 0.042, TZ, 0.148, 0.022, 0.148, '#2c3862')
    K('post', 0, ry - 0.042, TZ, 0.148, 0.022, 0.148, '#2c3862')
  }
  for (const s of sides) {
    bar(B.W(s * 0.142, 0.18, TZ - 0.04), B.W(s * 0.142, 3.15, TZ - 0.04), 0.018, '#42547c', 0.018, 4)
  }
  const badge = (x, y, z, w, h, lean = 0) => {
    const p = (u, v, d) => B.W(x + u * cos(lean) - d * sin(lean), y + v, z + u * sin(lean) + d * cos(lean))
    const row = (scale, d) =>
      [
        [-1, 0.79],
        [-0.93, 1],
        [0.93, 1],
        [1, 0.79],
        [0.82, -0.81],
        [0.73, -1],
        [-0.73, -1],
        [-0.82, -0.81],
      ].map(([a, b]) => p(w * a * scale * 0.5, h * b * scale * 0.5, d))
    const front = row(0.965, 0),
      edge = row(1, 0.026),
      rear = row(1, 0.132)
    belt(front, edge, '#7182c0', '#eae9ff')
    belt(edge, rear, blue, ink)
    face(front, ink, petrol, CHINE, ink, ink, ink, ink, ink)
    face(rear, CHINE)
  }
  badge(0, 2.6, -0.05, 2.3, 0.702)
  const map = new T.TextureLoader().load(cloudRacersMark, requestRedraw)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const sign = new T.Mesh(new T.PlaneGeometry(1.96, 0.66), new T.MeshBasicMaterial({map, alphaTest: 0.25}))
  sign.position.copy(V(...B.W(0, 2.6, -0.065)))
  g.add(sign)
  for (const s of sides) {
    M([0, 2.5, TZ], [s * 1.28, 2.55, 0.16], 0.044, petrol)
    for (let j = 0; j < 3; j++) {
      const y = 2.74 - j * 0.127,
        a = 1.76 - j * 0.144
      quad(
        B.W(s * 0.92, y, 0.055),
        B.W(s * a, y, 0.055),
        B.W(s * (a - 0.11), y - 0.118, 0.055),
        B.W(s * 0.92, y - 0.118, 0.055),
        blue,
        '#747de6',
        '#182965',
        '#203979',
      )
      quad(
        B.W(s * 0.92, y - 0.03, 0.047),
        B.W(s * (a - 0.13), y - 0.03, 0.047),
        B.W(s * (a - 0.2), y - 0.092, 0.047),
        B.W(s * 0.92, y - 0.092, 0.047),
        gold,
        cream,
        orange,
        orange,
      )
    }
    const yaw = -s * 0.16
    // Outboard badges sit below the swept fins, with enough gap for the scooter grips.
    const y = 2.091
    badge(s * 1.13, y, 0.12, 1.16, 0.339, yaw)
    B.PL(g, s < 0 ? 'arcforge' : 'zoomkin', 512, 128, s < 0 ? logoArcForge : logoZoomkin, s * 1.13, y, 0.107, 0.966, 0.245, -PI / 2 + yaw)
    M([0, y, TZ], [s * 1.1, y, 0.244], 0.036, STEEL)
  }
  for (const [x, y, z, r] of [
    [0, CY, TZ, 0.303],
    [0.28, CY - 0.07, TZ + 0.08, 0.199],
    [-0.26, CY - 0.05, TZ - 0.08, 0.222],
    [0.05, CY - 0.1, TZ + 0.26, 0.18],
    [-0.08, CY + 0.1, TZ - 0.18, 0.165],
    [0.14, CY + 0.12, TZ - 0.04, 0.145],
    [-0.18, CY + 0.08, TZ + 0.12, 0.14],
  ]) {
    lens(B.W, x, y, z, r, r * 0.724, r, '#fff8f0', 8, '#ffffff')
  }
  rim(
    (x, y, z) => B.W(x, CY + y, TZ + z * 0.78),
    [[1.175, 0.024], [1.248, 0.024, '#ff8a96'], [1.248, -0.028, '#ff143b'], [1.175, -0.028, '#ff5768'], [1.175, 0.024, '#ff143b']],
    32,
  )
  rim(
    (x, y, z) => B.W(x, CY + y, TZ + z * 0.78),
    [[1.13, 0.01], [1.168, 0.01, '#ff66b2', '#ffc2d4'], [1.168, -0.01, '#ff2658', '#ff85a8']],
    32,
  )
  // White shells share a foil section with the two outriders and the little shelf toys.
  function fuselage(P, deck, bottom) {
    let prev
    for (const [x, y, r, w] of [
      [-1.15, 0, 0.091, 0.188],
      [-0.91, 0.012, 0.193, 0.371],
      [-0.37, 0, 0.288, 0.505],
      [0.36, 0.006, 0.246, 0.454],
      [0.95, 0.048, 0.158, 0.29],
      [1.177, 0.082, 0.103, 0.207],
    ]) {
      const row = [
        [-0.61, 0.97],
        [0.58, 0.97],
        [1, 0.39],
        [0.98, -0.24],
        [0.56, -1],
        [-0.56, -1],
        [-0.98, -0.24],
        [-1, 0.39],
      ].map(([z, h]) => P(x, y + h * r, z * w))
      if (prev)
        for (let i = 0; i < 8; i++) {
          const a = [deck, dim(deck, 0.76), deck, bottom, dim(bottom, 0.59), bottom, deck, deck][i],
            j = (i + 1) % 8
          quad(prev[i], row[i], row[j], prev[j], a, dim(a, 0.8), i === 5 ? teal : a, mix(a, i === 4 ? blue : cream, 0.23))
        }
      else face(row, deck)
      prev = row
    }
    face(prev, bottom)
  }
  function jet(p, coat, visor, accent = orange) {
    fuselage(p, coat, petrol)
    lens(p, -0.28, 0.256, 0, 0.47, 0.251, 0.348, visor, 7, ice)
    // Nose racing stripe & rear dual exhaust pods on every companion & shelf skiff.
    quad(p(-1.1, 0.11, -0.08), p(-1.1, 0.11, 0.08), p(-0.68, 0.24, 0.1), p(-0.68, 0.24, -0.1), accent, accent, cream, cream)
    bar(p(1.06, 0.08, 0), p(1.26, 0.08, 0), 0.125, gold, 0.085, 7)
    bar(p(1.25, 0.08, 0), p(1.3, 0.08, 0), 0.072, GL, 0.06, 7)
    for (const s of sides) {
      quad(p(-0.52, 0.012, s * 0.32), p(0.08, 0.01, s * 1.07), p(0.54, 0.01, s * 1.12), p(0.4, 0, s * 0.23), cream, coat, accent, coat)
      quad(p(0.44, 0.12, s * 0.188), p(0.85, 0.59, s * 0.24), p(1.12, 0.59, s * 0.24), p(0.99, 0.095, s * 0.19), red, accent, gold, accent)
      lens(p, 0.28, 0.02, s * 1.11, 0.06, 0.04, 0.06, GL, 5, ice)
    }
  }
  for (const s of sides) {
    bar(B.W(0, CY, TZ), B.W(s * 1.43, CY, TZ), 0.012, STEEL)
    jet(rig(CX + s * 1.48, top + CY, CZ + TZ, s < 0 ? PI + 0.19 : -0.19, 0.313, {roll: s * 0.34, pitch: -0.06}).W, cream, blue, orange)
  }
  // Number seven banks just south of the gas cells. Fan ducts remain open all the way through.
  const plane = rig(33, 3.76, 62.42, 0.216, 1, {roll: 0.081, pitch: -0.078}),
    P = plane.W
  fuselage(P, cream, petrol)
  // Two-tone sculpted canopy: sapphire front windscreen + iconic emerald-mint dorsal blister + cream ribs & glints.
  lens(P, -0.4, 0.235, 0, 0.56, 0.285, 0.385, '#145ad6', 10, '#7cf6ff')
  lens(P, 0.02, 0.275, 0, 0.38, 0.235, 0.325, '#2ad996', 8, '#baffdf')
  bar(P(-0.918, 0.18, 0), P(-0.791, 0.302, 0), 0.022, ice)
  quad(P(-0.76, 0.34, -0.11), P(-0.52, 0.45, -0.13), P(-0.46, 0.46, -0.04), P(-0.72, 0.35, -0.04), '#ffffff', ice, ice, '#ffffff')
  // Sculpted dorsal spine fairing + metallic nose cone cap + twin copper/orange rear exhaust nozzles.
  quad(P(0.28, 0.33, -0.11), P(0.28, 0.33, 0.11), P(1.06, 0.24, 0.09), P(1.06, 0.24, -0.09), cream, cream, orange, orange)
  lens(P, -1.17, 0.005, 0, 0.14, 0.1, 0.17, gold, 8, cream)
  bar(P(-1.02, -0.135, 0), P(-0.74, -0.195, 0), 0.062, CHINE, 0.054, 6)
  for (const s of sides) {
    const p = (x, y, z) => P(x, y, z * s)
    // Rear thruster nozzle pods.
    bar(p(1.04, 0.07, 0.125), p(1.29, 0.085, 0.125), 0.095, '#d47338', 0.072, 8)
    bar(p(1.27, 0.085, 0.125), p(1.33, 0.085, 0.125), 0.064, orange, 0.052, 8)
    lens(p, 1.33, 0.085, 0.125, 0.022, 0.048, 0.048, ink, 6, ink)
    // Padded cockpit arch, lightning bolt, amber vent louvers, hand-sized service latches & two service stars.
    path([p(-0.105, 0.217, 0.362), p(-0.114, 0.44, 0.208), p(-0.12, 0.52, 0)], 0.024, cream)
    path([p(0.19, 0.24, 0.32), p(0.21, 0.41, 0.17), p(0.22, 0.46, 0)], 0.019, cream)
    quad(p(-0.934, 0.095, 0.36), p(-0.343, 0.234, 0.444), p(-0.16, 0.21, 0.456), p(-0.547, 0.097, 0.5), red, orange, red, red)
    quad(p(-0.49, 0.014, 0.503), p(-0.293, 0.201, 0.464), p(0.735, 0.158, 0.376), p(-0.019, 0.086, 0.504), red, '#b91736', orange, red)
    for (let j = 0; j < 3; j++)
      quad(
        p(-0.4 + j * 0.085, -0.03, 0.502),
        p(-0.345 + j * 0.085, -0.03, 0.502),
        p(-0.345 + j * 0.085, 0.028, 0.496),
        p(-0.4 + j * 0.085, 0.028, 0.496),
        gold,
        '#ffe637',
        orange,
        gold,
      )
    for (let j = 0; j < 2; j++)
      starlet((u, v, d) => p(0.031 + 0.191 * j + u * 0.093, -0.062 + 0.085 * v, 0.492 - 0.017 * j - 0.01 * u + 0.087 * d), 5)
    for (const lx of [-0.66, 0.34]) cuboid(p, lx, -0.02, 0.465, 0.072, 0.028, 0.024, gold, cream, orange)
    quad(
      p(0.414, 0.023, 0.478),
      p(0.756, 0.056, 0.376),
      p(0.835, -0.063, 0.338),
      p(0.541, -0.12, 0.454),
      cream,
      cream,
      '#edaf8d',
      '#cd8665',
    )
    bar(p(-0.982, -0.116, 0.246), p(-0.661, -0.209, 0.246), 0.041, gold)
    for (let j = 0; j < 4; j++) bar(p(-0.382 + j * 0.164, -0.279, 0.282), p(-0.444 + j * 0.164, -0.257, 0.404), 0.023, j % 2 ? GL : orange)
    // Split orange tail with chunky 3D chamfer thickness and painted racing numeral 7.
    const fin = (x, y, d = 0) => p(x, y, 0.213 + 0.39 * y + d)
    const fOut = [fin(0.349, 0.15), fin(0.963, 0.674), fin(1.422, 0.662), fin(1.124, 0.147)]
    const fIn = [fin(0.349, 0.15, -0.052), fin(0.963, 0.674, -0.052), fin(1.422, 0.662, -0.052), fin(1.124, 0.147, -0.052)]
    quad(...fOut, orange, red, orange, orange)
    quad(...fIn.slice().reverse(), orange, orange, red, gold)
    belt(fOut, fIn, cream, gold, 0.2)
    quad(fin(0.511, 0.186, 0.01), fin(0.98, 0.607, 0.01), fin(1.342, 0.607, 0.01), fin(1.102, 0.191, 0.01), blue, petrol, teal, petrol)
    quad(fin(0.965, 0.535, 0.018), fin(1.242, 0.535, 0.018), fin(1.208, 0.465, 0.018), fin(0.921, 0.465, 0.018), cream)
    quad(fin(1.111, 0.475, 0.018), fin(1.204, 0.475, 0.018), fin(0.967, 0.242, 0.018), fin(0.831, 0.242, 0.018), cream)
    // Notched roots wrap only the outside of each fan case.
    const wing = [
      [-0.297, 0.02, 0.566],
      [-0.315, 0.078, 1.224],
      [0.351, 0.025, 1.244],
      [0.83, 0.064, 1.151],
      [0.593, 0.062, 0.957],
      [0.527, 0.084, 0.294],
    ]
    const foil = (x, y, z) => P(s * z, y, x - 0.15 * s * z)
    const a = wing.map(q => foil(...q)),
      b = wing.map(([x, y, z]) => foil(x, y - 0.125, z))
    belt(a, b, cream, orange)
    face(a, cream)
    face(b, teal, petrol, blue, petrol, petrol, ink)
    const rotor = (x, y, z) => foil(0.07 + x, y, 1.936 + z)
    rim(
      rotor,
      [
        [0.558, -0.042],
        [0.558, 0.072, ice, GL],
        [0.598, 0.11, cream],
        [0.732, 0.078, orange, red],
        [0.762, 0.032, red],
        [0.758, -0.044, '#cb1c40', red],
        [0.695, -0.09, orange, red],
        [0.644, -0.098, '#e02030'],
        [0.59, -0.088, ice, GL],
        [0.558, -0.042, GL, ice],
      ],
      20,
    )
    for (let j = 0; j < 3; j++) {
      const t = (j * tau) / 3 + 0.72
      const arm = (u, v, h) => rotor(u * cos(t) - v * sin(t), h, u * sin(t) + v * cos(t))
      quad(
        arm(0.063, -0.041, -0.039),
        arm(0.537, -0.073, -0.043),
        arm(0.52, 0.122, 0.04),
        arm(0.098, 0.043, 0.022),
        blue,
        '#f2b2ff',
        violet,
        '#754cff',
      )
      quad(
        arm(0.063, -0.041, -0.039),
        arm(0.537, -0.073, -0.043),
        arm(0.51, -0.018, -0.052),
        arm(0.082, 0.004, -0.06),
        violet,
        ice,
        '#c692ff',
        '#753bce',
      )
      // Slender radial gold stator strut under the open duct (preserves crisp negative space!).
      bar(arm(0.12, 0, -0.088), arm(0.56, 0, -0.072), 0.015, gold, 0.013, 4)
    }
    bar(rotor(0, 0.073, 0), rotor(0, -0.103, 0), 0.117, gold, 0.127, 8)
    bar(rotor(0, 0.073, 0), rotor(0, 0.128, 0), 0.096, cream, 0.022, 8)
    bar(rotor(0, -0.102, 0), rotor(0, -0.146, 0), 0.084, orange, 0.028, 8)
    halo((u, h, v) => rotor(u, h - 0.03, v), 0.56, 1.1, s < 0 ? '#ff3cc8' : '#2cd8ff', 24)
    // Second pair of glowing rings: two smaller lift fans out on each side of the cockpit, so the racer reads as a four-ring flyer.
    {
      const q = (u, h, v) => P(0.12 + u, h - 0.03, s * 1.02 + v)
      rim(
        q,
        [
          [0.2, -0.03],
          [0.2, 0.05, ice, GL],
          [0.25, 0.085, cream],
          [0.37, 0.065, orange, red],
          [0.395, 0, red],
          [0.35, -0.06, '#cb1c40', red],
          [0.2, -0.03, GL, ice],
        ],
        16,
      )
      for (let j = 0; j < 3; j++) {
        const t = (j * tau) / 3 + 0.4
        quad(
          q(0.05 * cos(t), 0.02, 0.05 * sin(t)),
          q(0.2 * cos(t - 0.12), 0.015, 0.2 * sin(t - 0.12)),
          q(0.2 * cos(t + 0.12), 0.015, 0.2 * sin(t + 0.12)),
          q(0.05 * cos(t + 0.4), 0.02, 0.05 * sin(t + 0.4)),
          violet,
          '#f2b2ff',
          blue,
          violet,
        )
      }
      bar(q(0, 0.07, 0), q(0, -0.08, 0), 0.06, gold, 0.065, 8)
      bar(P(0.12, -0.02, s * 0.3), q(-0.22 * 0, -0.0, -s * 0.2), 0.034, STEEL, 0.03, 5)
      bar(P(0.12, 0.02, s * 0.26), P(0.12, 0.02, s * 0.66), 0.026, gold, 0.022, 5)
      halo(q, 0.33, 0.72, s < 0 ? '#2cd8ff' : '#ff3cc8', 18)
    }
    const [x, y, z] = foil(0.09, 0.07, 1.117)
    bar([x, y, z], [x, 8.18, z], 0.015, '#97a1b2')
    bar([x, y - 0.055, z], [x, y + 0.087, z], 0.051, gold)
    for (let k = 0; k < 5; k++) lens(world, x, y + 0.18 + k * 0.22, z, 0.026, 0.042, 0.026, k % 2 ? STEEL : gold, 5)
  }
  bar(P(-1.16, -0.067, -0.16), P(-1.16, -0.067, 0.16), 0.055, gold)

  // Flared cradles, with each polished rail picked out in its vehicle's colour.
  function cradle(R, x, light) {
    for (const s of sides) {
      const a = B.W(x + s * 0.53, 0.022, -0.55),
        b = B.W(x + s * 0.279, 0.146, -0.55),
        c = R(s * 0.367, -0.109, 0)
      path([a, b, c], 0.053, CHINE)
      path([a, [b[0], b[1], b[2] - 0.052], [c[0], c[1], c[2] - 0.052]], 0.014, light)
      bar(R(s * 0.367, -0.102, -0.168), R(s * 0.367, -0.102, 0.168), 0.041, STEEL)
    }
    K('box', x, 0.026, -0.55, 1.15, 0.052, 0.39, ink)
  }
  const A = rig(CX - 1.31, top + 1.015, CZ - 0.55, 0.18, 1, {roll: 0.78, pitch: 0.165}).W
  cradle(A, -1.31, lime)
  // Arc Forge: silver edge along a carbon swallowtail, kicked up behind the heel.
  const board = [
    [-1, 0, 0.014],
    [-0.79, 0, 0.274],
    [-0.473, 0, 0.354],
    [0.22, 0, 0.32],
    [0.473, 0, 0.163],
    [0.64, 0.062, 0.198],
    [0.94, 0.189, 0.165],
    [1, 0.211, 0.077],
  ]
  const outline = (y, t) => sides.flatMap(s => (s === 1 ? board : board.slice().reverse()).map(([x, h, w]) => A(x * t, h + y, s * w * t)))
  let prev
  for (const [y, t, c] of [[-0.113, 0.92], [-0.038, 1, CHINE], [0, 1, cream], [0.032, 0.972, STEEL]]) {
    const row = outline(y, t)
    if (prev) belt(prev, row, c, mix(c, cream, 0.28), 0.35)
    for (let i = 0; i < 7; i++) quad(row[i], row[i + 1], row[14 - i], row[15 - i], i % 2 ? '#202037' : '#24243d', ink, CHINE, ink)
    prev = row
  }
  const pad = (x, y, w, d, rise) => {
    const p = (u, v, h) => A(x + u * w, y + rise * w * u + h, v * d)
    const row = aroundCircle(8, t => p(cos(t), sin(t), 0.058))
    belt(
      row,
      aroundCircle(8, t => p(cos(t), sin(t), 0.036)),
      orange,
      '#962725',
    )
    face(row, orange, orange, '#ffab29', orange, '#df4413', orange, orange, '#df4413')
    starlet((u, v, h) => p(u * 0.713, v * 0.711, 0.064 + h * 0.012), 4, '#992918')
  }
  pad(-0.084, 0, 0.355, 0.269, 0)
  pad(0.752, 0.111, 0.168, 0.145, 0.38)
  starlet((u, v, h) => A(-0.598 + 0.36 * u, 0.051 + h * 0.32, 0.328 * v), 4, STEEL)
  for (const s of sides) {
    face([A(-0.988, 0.064, 0), A(-0.581, 0.112, 0), A(-0.574, 0.073, s * 0.077)], lime, '#fcffad', lime)
    // Anodized lime underside rail glow + compact twin tail-thruster fin pods under the kicked heel.
    path([A(-0.76, -0.07, s * 0.25), A(-0.2, -0.08, s * 0.3), A(0.42, -0.06, s * 0.16)], 0.016, lime)
    bar(A(0.64, 0.02, s * 0.13), A(0.92, 0.13, s * 0.11), 0.042, STEEL, 0.032, 6)
    bar(A(0.91, 0.13, s * 0.11), A(0.96, 0.15, s * 0.11), 0.028, GL, 0.024, 6)
    for (const x of [-0.65, 0.215, 0.914]) lens(A, x, x > 0.9 ? 0.236 : 0.044, s * (x > 0.9 ? 0.113 : 0.272), 0.024, 0.012, 0.024, cream, 4)
  }
  // Zoomkin: amber headlamp, throttle sleeve, sculpted nose shroud, dash speed-bar and two blue lift fields.
  const Z = rig(CX + 1.346, top + 0.797, CZ - 0.55, PI + 0.343, 1, {roll: 0.387, pitch: 0.09}).W
  cradle(Z, 1.346, GL)
  const deck = (y, k) =>
    [
      [-0.808, 0.145],
      [-0.69, 0.219],
      [0.532, 0.224],
      [0.85, 0.105],
      [0.85, -0.105],
      [0.532, -0.224],
      [-0.69, -0.219],
      [-0.808, -0.145],
    ].map(([x, z]) => Z(x * k, y + Math.max(-x - 0.64, 0) * 0.57, z * k))
  belt(deck(-0.084, 0.95), deck(0.041, 1), ink, '#344559')
  belt(deck(0.041, 1), deck(0.072, 1), red, orange)
  face(deck(0.072, 1), ink)
  // Sculpted orange-and-indigo deck grip center rib & glowing handlebar telemetry bar.
  cuboid(Z, -0.05, 0.095, 0, 0.86, 0.024, 0.18, '#262c44', '#3d4c70', ink)
  cuboid(Z, 0.22, 0.93, 0, 0.09, 0.062, 0.17, CHINE, blue, ink)
  quad(Z(0.17, 0.945, -0.065), Z(0.17, 0.945, 0.065), Z(0.17, 0.915, 0.065), Z(0.17, 0.915, -0.065), GL, ice, GL, ice)
  for (const s of sides) {
    const x = s * 0.476
    rim(
      (u, h, v) => Z(x + u, h, v),
      [
        [0.224, -0.033],
        [0.241, -0.105, CHINE],
        [0.219, -0.155, petrol],
        [0.182, -0.174, blue, GL],
        [0.15, -0.177, ice],
        [0.106, -0.145, teal, ink],
      ],
      14,
    )
    const [a, , b] = Z(x, 0, 0)
    rim(
      (u, h, v) => [a + u, h, b + v],
      [[0.42, 0.356], [0.268, 0.358, CHINE, blue], [0.248, 0.359, GL, ice], [0.11, 0.357, blue, CHINE]],
      12,
    )
    bar(Z(0.207, 0.902, s * 0.196), Z(0.207, 0.902, s * 0.374), 0.061, blue, 0.069)
    bar(Z(0.207, 0.902, s * 0.355), Z(0.207, 0.902, s * 0.377), 0.074, GL)
    for (let i = 0; i < 4; i++) bar(Z(0.463 + i * 0.06, 0.07, s * 0.185), Z(0.406 + i * 0.06, 0.174, s * 0.169), 0.015, orange)
    for (let i = 0; i < 3; i++)
      quad(
        Z(-0.38 + i * 0.22, 0.02, s * 0.228),
        Z(-0.24 + i * 0.22, 0.02, s * 0.228),
        Z(-0.26 + i * 0.22, -0.035, s * 0.222),
        Z(-0.4 + i * 0.22, -0.035, s * 0.222),
        orange,
        gold,
        red,
        orange,
      )
  }
  bar(Z(0.527, 0.026, 0), Z(0.207, 0.902, 0), 0.052, CHINE)
  bar(Z(0.487, 0.055, 0.043), Z(0.182, 0.9, 0.043), 0.021, orange)
  bar(Z(0.207, 0.902, -0.338), Z(0.207, 0.902, 0.338), 0.041, STEEL)
  bar(Z(0.447, 0.113, 0), Z(0.813, 0.161, 0), 0.168, CHINE, 0.14, 8)
  bar(Z(0.801, 0.161, 0), Z(0.838, 0.161, 0), 0.136, gold, 0.123, 8)
  bar(Z(0.834, 0.161, 0), Z(0.85, 0.161, 0), 0.095, '#fffcc7', 0.095, 8)
  for (const s of sides) bar(Z(0.856, 0.083, 0.04 * s), Z(0.856, 0.237, 0.04 * s), 0.008, orange)

  // Little pilots sit on the two existing fixtures. Faces are local -z, controls sit in the hands.
  const mint = '#3de7cc',
    coral = '#ff775f',
    plum = '#7c2f76',
    lilac = '#ce8dff',
    lemon = '#ffe637'
  function helmet(p, c, visor = ink) {
    lens(p, 0, 0.117, 0.037, 0.394, 0.337, 0.355, c, 9)
    lens(p, 0, 0.015, -0.172, 0.332, 0.245, 0.203, visor, 8, ice)
    // Glossy specular visor glint & bold center crown racing stripe.
    quad(p(-0.16, 0.11, -0.32), p(-0.02, 0.15, -0.34), p(0.02, 0.08, -0.35), p(-0.12, 0.04, -0.33), '#ffffff', ice, ice, '#ffffff')
    path([p(0, 0.39, -0.18), p(0, 0.46, 0.04), p(0, 0.35, 0.27)], 0.028, c === cream ? violet : cream)
    for (const s of sides) {
      bar(p(0.32 * s, 0.018, 0), p(0.391 * s, 0.018, 0), 0.122, orange, 0.105, 8)
      bar(p(0.393 * s, 0.018, 0), p(0.411 * s, 0.018, 0), 0.071, petrol)
      for (let i = 0; i < 2; i++) {
        quad(
          p(0.321 * s, 0.071 - 0.078 * i, 0.018),
          p(0.65 * s - 0.055 * s * i, 0.23 - 0.115 * i, 0.117),
          p(0.56 * s, 0.112 - 0.089 * i, 0.103),
          p(0.322 * s, -0.012 - 0.076 * i, 0.021),
          gold,
          cream,
          c,
          orange,
        )
      }
      path([p(0.134 * s, 0.349, -0.159), p(0.123 * s, 0.429, 0.043), p(0.122 * s, 0.324, 0.253)], 0.023, cream)
    }
  }
  function goggles(p, frame = gold, glass = orange) {
    bar(p(-0.14, 0, 0), p(0.14, 0, 0), 0.022, ink, 0.022, 5)
    for (const s of sides) {
      lens(p, s * 0.095, 0, -0.02, 0.072, 0.058, 0.045, frame, 8, cream)
      lens(p, s * 0.095, 0, -0.048, 0.054, 0.044, 0.026, glass, 7, lemon)
      lens(p, s * 0.082, 0.015, -0.068, 0.018, 0.014, 0.01, '#ffffff', 4)
    }
  }
  function pilot(x, y, z, yaw, k, kind) {
    const isCoach = kind === 2,
      coralKid = kind === 1
    const skin = [mint, coral, '#b065ec'][kind],
      suit = [violet, '#9cd967', '#13718e'][kind]
    const p = rig(x, y, z, yaw, k, {pitch: [0.169, -0.085, 0.128][kind], roll: [-0.018, -0.121, 0.094][kind]}).W
    const o = (...q) => lens(p, ...q)
    o(0, -0.491, 0.022, 0.293, 0.362, 0.235, suit, 8)
    o(0, -0.32, 0.016, 0.213, 0.106, 0.193, kind ? cream : lemon)
    if (!kind) helmet((u, h, d) => p(u, h + 0.025, d + 0.068), lemon)
    o(0, 0, -0.047, 0.33, 0.32, 0.316, skin, 10)
    if (isCoach) {
      for (let j = -1; j <= 1; j++) {
        const a = j * 0.182
        bar(p(a, 0.146, 0.056), p(a * 1.53, 0.32, 0.223), 0.117, skin, 0.139)
        bar(p(a * 1.53, 0.32, 0.223), p(a * 1.74, 0.378, 0.549), 0.139, lilac, 0.012)
      }
      bar(p(-0.241, 0.222, -0.115), p(0.241, 0.222, -0.115), 0.046, ink)
      // Brass chest pocket zip & gold shoulder wing patches on the outfitter's teal overalls.
      cuboid(p, 0, -0.46, -0.22, 0.22, 0.05, 0.04, gold, cream, orange)
      for (const s of sides) starlet((u, v, h) => p(s * 0.21 + u * 0.055, -0.38 + v * 0.055, -0.13 - h * 0.03), 4, gold)
    }
    if (coralKid)
      for (const s of sides) {
        bar(p(0, 0.242, -0.011), p(0.142 * s, 0.376, 0.182), 0.106, coral, 0.008)
        bar(p(0.021 * s, 0.285, 0.026), p(0.115 * s, 0.365, 0.142), 0.023, cream)
        // Padded flight-suit shoulder guards on the coral kid customer.
        o(s * 0.25, -0.36, -0.01, 0.095, 0.075, 0.095, gold, 6)
      }
    for (const s of sides) {
      if (!isCoach) {
        for (let i = 0; i < 2; i++) {
          const a = 0.312 * s,
            b = (0.703 - 0.076 * i) * s,
            h = 0.076 - 0.094 * i
          face(
            [p(a, h, -0.03), p(b, h + 0.149 - 0.073 * i, 0.179), p(0.483 * s, h - 0.049, 0.087), p(a, h - 0.084, 0)],
            skin,
            cream,
            skin,
            skin,
          )
        }
      } else {
        o(s * 0.128, 0.233, -0.218, 0.135, 0.107, 0.084, ink)
        o(s * 0.128, 0.238, -0.262, 0.115, 0.092, 0.074, orange)
        o(s * 0.102, 0.27, -0.309, 0.051, 0.031, 0.025, lemon, 5)
        lens(p, s * 0.22, 0.235, -0.23, 0.024, 0.024, 0.024, gold, 5)
      }
      o(0.184 * s, -0.092, -0.238, 0.109, 0.064, 0.082, coralKid ? '#ff5269' : '#ff9f94', 6)
      o(0.13 * s, 0.018, -0.309, 0.092, 0.114, 0.063, cream, 8)
      const dx = 0.13 * s + (isCoach ? -0.012 : 0.019),
        dy = coralKid ? 0.046 : 0.02
      o(dx, dy, -0.338, 0.078, 0.1, 0.049, ink, 8)
      o(dx + 0.014, dy - 0.035, -0.376, 0.052, 0.046, 0.013, coralKid ? '#b34220' : petrol, 6)
      o(dx - 0.019, dy + 0.044, -0.374, 0.026, 0.029, 0.017, '#ffffff', 5)
      o(dx + 0.033, dy - 0.024, -0.382, 0.014, 0.014, 0.009, cream, 4)
      bar(p(s * 0.06, 0.136, -0.297), p(s * 0.175, 0.167, -0.245), 0.021, isCoach ? plum : petrol, 0.01)
      const strap = kind ? petrol : '#eaaaff'
      path([p(0.165 * s, -0.292, -0.071), p(0.126 * s, -0.388, -0.185), p(0.079 * s, -0.634, -0.167)], 0.039, strap)
      bar(p(s * 0.13, -0.427, -0.179), p(s * 0.122, -0.487, -0.177), 0.049, gold)
      const hand = isCoach ? [s * 0.247, -0.612, -0.561] : coralKid ? [s * 0.144, -0.467, -0.246] : [s * 0.274, -0.393, -0.518]
      const elbow = [s * 0.32, -0.615, -0.194]
      bar(p(0.204 * s, -0.376, 0), p(...elbow), 0.111, suit, 0.098)
      bar(p(...elbow), p(...hand), 0.094, suit, 0.073)
      bar(p(...elbow), p(...elbow.map((a, i) => a * 0.55 + hand[i] * 0.45)), 0.1, kind ? gold : blue, 0.095)
      if (!kind) {
        bar(p(hand[0], -0.818, hand[2] - 0.061), p(hand[0], hand[1] + 0.104, hand[2]), 0.036, ink)
        o(hand[0], hand[1] + 0.118, hand[2], 0.034, 0.028, 0.034, red, 6)
      }
      const handCol = isCoach ? violet : skin
      o(...hand, 0.096, 0.1, 0.085, handCol)
      if (isCoach) bar(p(hand[0], hand[1] + 0.06, hand[2] + 0.06), p(hand[0], hand[1] + 0.02, hand[2] + 0.11), 0.088, gold, 0.082, 7)
      for (let j = -1; j <= 1; j++) o(hand[0] + 0.013 * s, hand[1] + j * 0.042, hand[2] - 0.061, 0.069, 0.028, 0.033, handCol, 5)
    }
    o(0, -0.137, -0.305, 0.115, isCoach ? 0.046 : 0.079, 0.038, '#611633')
    o(0, -0.169, -0.331, 0.063, 0.024, 0.016, '#ff6764', 6)
    o(0, -0.111, -0.338, 0.088, 0.02, 0.009, cream, 6)
    o(0, -0.592, -0.197, 0.092, 0.072, 0.047, gold, 6)
    if (isCoach) {
      helmet((u, h, d) => p(0.05 + u * 0.853, -0.508 + h * 0.85, -0.692 + d * 0.851), cream, violet)
      for (const s of sides) {
        const foot = [39.054 + s * 0.037, 1.24, z + s * 0.225]
        const hip = p(0.14 * s, -0.712, 0)
        const knee = [38.673, 1.354, z + s * 0.19]
        bar(hip, knee, 0.151, petrol, 0.14)
        bar(knee, foot, 0.138, petrol, 0.115)
        lens(world, foot[0] - 0.043, 1.245, foot[2], 0.202, 0.148, 0.157, ink)
        bar(p(0.241 * s, -0.674, 0.047), p(0.244 * s, -0.793, 0.026), 0.107, '#b15927')
        bar(p(0.252 * s, -0.655, 0.03), p(0.244 * s, -0.694, 0.027), 0.117, gold)
      }
    } else {
      for (const s of sides) {
        bar(p(0.105 * s, -0.741, 0), p(0.153 * s, -0.681, -0.353), 0.116, suit, 0.084)
        bar(p(0.153 * s, -0.681, -0.353), p(0.146 * s, -0.935, -0.329), 0.079, petrol)
        o(0.141 * s, -0.933, -0.391, 0.101, 0.091, 0.147, cream)
      }
    }
  }
  function trainer(x, y, z, yaw, left) {
    const r = rig(x, y, z, yaw, 1, {pitch: left ? 0.169 : 0.047, roll: left ? 0.113 : 0}),
      p = r.W
    const base = left ? '#932a67' : '#33318c',
      trim = left ? '#ff6536' : lime
    // Brass tilting gimbal hub & twin hydraulic tilt cylinders linking #24 solidly to the fitting bench.
    if (left) {
      cuboid(world, 27.74, 1.11, z, 0.44, 0.14, 0.62, CHINE, gold, ink)
      bar([27.74, 1.16, z], p(0.06, -0.24, 0), 0.095, gold, 0.082, 8)
      for (const s of sides) bar([27.74, 1.14, z + s * 0.22], p(s * 0.36, -0.18, 0), 0.032, STEEL, 0.024, 6)
    }
    for (const s of sides) {
      const mount = [left ? 27.717 + s * 0.144 : 39.057 + s * 0.149, left ? 1.063 : 1.109, z + s * 0.274]
      bar(mount, p(s * 0.507, -0.174, 0), 0.077, petrol)
      bar(p(0.321, -0.203, s * 0.181), p(0.321, -0.203, s * 0.398), 0.127, gold, 0.104, 8)
      bar(p(0.321, -0.203, s * 0.396), p(0.321, -0.203, s * 0.427), 0.061, ink)
      const profile = [[-1.02, 0.021, 0.166], [-0.76, -0.034, 0.347], [-0.018, -0.05, 0.423], [0.686, 0.064, 0.347], [1, 0.155, 0.073]]
      for (let j = 1; j < profile.length; j++) {
        const section = ([a, b, c]) => [p(a, b + 0.226, s * c), p(a, b + 0.017, s * c), p(a, b - 0.157, s * c * 0.718), p(a, b - 0.189, 0)]
        const a = section(profile[j - 1]),
          b = section(profile[j])
        quad(a[0], b[0], b[1], a[1], j === 1 ? cream : trim, base, base, j === 3 ? trim : cream)
        quad(a[1], b[1], b[2], a[2], base, base, ink, petrol)
        quad(a[2], b[2], b[3], a[3], petrol, ink, ink, ink)
        bar(a[0], b[0], 0.019, cream)
      }
      quad(
        p(-0.987, 0.096, 0.165 * s),
        p(-0.951, 0.39, 0.333 * s),
        p(-0.688, 0.376, 0.33 * s),
        p(-0.418, 0.136, 0.321 * s),
        base,
        trim,
        base,
        base,
      )
      if (!left) {
        quad(
          p(-0.45, 0.055, 0.342 * s),
          p(-0.657, 0.066, 0.645 * s),
          p(-0.36, 0.101, 0.617 * s),
          p(0.12, 0.02, 0.37 * s),
          trim,
          blue,
          trim,
          base,
        )
        bar(p(-0.48, 0.07, 0.54 * s), p(-0.66, 0.07, 0.54 * s), 0.036, GL, 0.028, 6)
      }
      starlet((u, v, h) => p(-0.498 + 0.123 * u, 0.046 + 0.123 * v, (0.41 + h * 0.11) * s), 5)
      for (let i = 0; i < 3; i++) bar(p(-0.86 + i * 0.06, 0.199, 0.353 * s), p(-0.81 + i * 0.06, 0.225, 0.372 * s), 0.012, gold)
      if (left) {
        // Stencilled 24, on both chines, follows the angle of the old hull + victory star ring & cream nose stripe.
        quad(p(0.66, 0.26, s * 0.16), p(0.96, 0.29, s * 0.07), p(0.96, 0.22, s * 0.07), p(0.66, 0.19, s * 0.16), cream, gold, orange, cream)
        for (const [i, segments] of ['abged', 'fgbc'].entries()) {
          const digit = (u, v) => p(0.176 + i * 0.189 + u * 0.123, 0.014 + v * 0.196, s * (0.418 - 0.102 * (0.176 + i * 0.189 + u * 0.123)))
          const strokes = {
            a: [0, 1, 1, 1],
            b: [1, 1, 1, 0.5],
            c: [1, 0.5, 1, 0],
            d: [0, 0, 1, 0],
            e: [0, 0, 0, 0.5],
            f: [0, 1, 0, 0.5],
            g: [0, 0.5, 1, 0.5],
          }
          for (const seg of segments) {
            const [x, y, a, b] = strokes[seg]
            bar(digit(x, y), digit(a, b), 0.021, cream, 0.021, 4)
          }
        }
        // Glowing cockpit dash gauge pips & amber nose headlamp.
        lens(p, 0.54, 0.27, s * 0.1, 0.028, 0.024, 0.024, s > 0 ? GL : lemon, 5)
      }
    }
    if (left) lens(p, 1.01, 0.23, 0, 0.045, 0.055, 0.065, lemon, 6, cream)
    r.K('box', -0.369, 0.21, 0, 0.178, 0.566, 0.538, ink, false, 0, 0, 0.21)
    r.K('box', -0.034, 0.023, 0, 0.802, 0.14, 0.543, petrol)
    r.K('box', 0.634, 0.177, 0, 0.376, 0.168, 0.51, base, false, 0, 0, 0.123)
    for (const s of sides) lens(p, 0.78, 0.277, 0.129 * s, 0.151, 0.079, 0.089, cream)
    bar(p(0.722, 0.259, 0.196), p(0.681, 0.788, 0.237), 0.012, STEEL)
    quad(p(0.68, 0.781, 0.237), p(0.981, 0.832, 0.29), p(1.137, 0.707, 0.31), p(0.689, 0.661, 0.237), gold, lemon, orange, red)
  }
  // West cradle stays above the existing stock slots. East gantry carries the training tub.
  trainer(27.807, 1.597, 64.361, 1.32, true)
  pilot(27.894, 2.417, 64.156, 0.818, 1.092, 0)
  trainer(38.92, 1.366, 64.91, -1.35, false)
  pilot(38.781, 2.143, 65.076, -0.198, 1.038, 1)
  pilot(38.755, 2.328, 62.992, -1.692, 1.151, 2)

  // Warm sealed tile floor. Paint long diagonal sunlight and pools of reflected colour
  // into its shared corners, then lay the lane markings and the projected wing silhouette.
  const {box} = ctx
  const tile = (x, z) => {
    const r = Math.hypot(x - CX, z - CZ),
      k = Math.max(0, Math.min(1, r - 2.01))
    const ray = Math.max(0, sin(x * 2.143 - z * 1.033)) ** 4
    const shade = mix('#8e4038', '#e8925a', 0.5 + 0.16 * sin(x * 0.811 + z) + 0.34 * ray)
    const rimBounce = Math.exp(-(((r - 2.65) * 1.8) ** 2)) * 0.18
    return mix('#533550', mix(shade, GL, rimBounce), k)
  }
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 12; i++) {
      const x = 24 + i * 1.32,
        z = 56.24 + j * 1.36
      const a = [[x, 0.086, z], [x + 1.309, 0.086, z], [x + 1.309, 0.086, z + 1.348], [x, 0.086, z + 1.348]]
      face(a, ...a.map(([x, , z]) => tile(x, z)))
    }
  const arc = (a, b, x, z, r, w, c) => {
    const at = (t, v) => [x + cos(t) * (r + v), 0.092, z + sin(t) * (r + v)]
    for (let i = 0; i < 42; i++) {
      const t = a + ((b - a) * i) / 42,
        u = a + ((b - a) * (i + 1)) / 42
      quad(at(t, 0), at(u, 0), at(u, w), at(t, w), c, c, mix(c, cream, 0.116), c)
    }
  }
  arc(-PI * 0.896, PI * 0.543, CX, CZ, 3.661, 0.207, '#186278')
  arc(-PI * 0.896, PI * 0.543, CX, CZ, 3.893, 0.051, cream)
  arc(-0.371, 1.256, 24.94, 58.09, 4.842, 0.118, petrol)
  arc(-0.371, 1.256, 24.94, 58.09, 5.024, 0.031, cream)
  // Embedded gold directional chevrons along the petrol floor ring (left & right flanks) + foreground center chevrons.
  for (const ang of [-PI * 0.74, -PI * 0.71, -PI * 0.29, -PI * 0.26]) {
    const r0 = 3.7,
      r1 = 3.84
    const pt = (r, dt) => [CX + cos(ang + dt) * r, 0.098, CZ + sin(ang + dt) * r]
    quad(pt(r0, 0), pt((r0 + r1) * 0.5, 0.028), pt(r1, 0), pt((r0 + r1) * 0.5, -0.012), gold, lemon, gold, orange)
  }
  for (const x of [31.4, 33, 34.6])
    for (const z of [59.438, 59.648])
      for (const s of sides) {
        quad(
          [x, 0.106, z],
          [x + s * 0.274, 0.106, z - 0.132],
          [x + s * 0.274, 0.106, z - 0.048],
          [x, 0.106, z + 0.095],
          gold,
          orange,
          gold,
          lemon,
        )
      }
  // Projected twin-rotor hero skiff floor shadow with clear sunlit open rotor donut holes.
  for (const s of sides) {
    const shadow = (u, v) => [32.788 + u * s, 0.097, 60.272 + v + 0.093 * u * s]
    quad(shadow(0, -0.248), shadow(1.36, -0.118), shadow(1.52, 0.228), shadow(0, 0.479), '#783d4a', '#984b44', '#ae5b48', '#7e3b52')
    quad(shadow(0, -0.52), shadow(0.24, -0.248), shadow(0, 0.479), shadow(-0.24, -0.248), '#783d4a', '#8a434a', '#7e3b52', '#8a434a')
    rim(
      (u, h, v) => shadow(1.76 + u, v * 0.72),
      [[0.36, 0], [0.54, 0, '#9e4f46', '#864148']],
      14,
    )
  }
  // Flush clipped brushed-steel starting-light inset with corner rivets and bright lens glints (lower-right foreground).
  box(35.487, 0.106, 59.469, 0.76, 0.024, 0.305, STEEL)
  box(35.487, 0.116, 59.469, 0.698, 0.026, 0.257, ink)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) lens(world, 35.487 + sx * 0.355, 0.121, 59.469 + sz * 0.125, 0.016, 0.012, 0.016, gold, 4)
  for (let i = 0; i < 3; i++) {
    const lx = 35.28 + i * 0.204
    rim(
      (u, h, v) => [lx + u, 0.128 + h, 59.465 + v],
      [[0.098, 0], [0.086, 0.014, CHINE, STEEL]],
      10,
    )
    lens(world, lx, 0.134, 59.465, 0.076, 0.032, 0.084, [red, lemon, lime][i], 8, '#ffffff')
    lens(world, lx - 0.024, 0.155, 59.442, 0.02, 0.012, 0.02, '#ffffff', 4)
  }
  // Laminated sandstone & purple-cliff service bays. Small pilots can inspect the jets from either side.
  const miniThruster = (P, c1, c2) => {
    bar(P(-0.16, 0, 0), P(0.14, 0, 0), 0.082, c1, 0.066, 8)
    bar(P(0.13, 0, 0), P(0.2, 0, 0), 0.062, gold, 0.052, 8)
    bar(P(0.19, 0, 0), P(0.23, 0, 0), 0.044, c2, 0.04, 8)
    for (const s of sides) quad(P(-0.12, 0, s * 0.07), P(0.06, 0, s * 0.16), P(0.12, 0, s * 0.14), P(0.02, 0, s * 0.06), c2, cream, c1, c1)
  }
  for (const s of sides) {
    const west = s < 0,
      x = west ? 27.166 : 39.388,
      z = west ? 65.078 : 63.341
    const material = west ? '#b34836' : '#5a366f',
      edge = west ? '#ff8350' : '#ad5d9d'
    const wall = (u, h, d) => [x - s * d, h, z + u]
    const W = west ? 1.786 : 2.456
    for (let j = 0; j < 5; j++) {
      const p = (j / 5) * 2 * W - W,
        q = p + (2 * W) / 5
      quad(wall(p, 1.091, 0.015), wall(q, 1.091, 0.015), wall(q, 3.834, 0.015), wall(p, 3.834, 0.015), ink, material, ink, CHINE)
      const A = wall(p, 3.791, 0.362),
        B = wall(q, 3.824, 0.356),
        C = wall(q, 4.364 + 0.33 * sin(j), 0.145),
        D = wall(p, 4.364 + 0.33 * sin(j - 1), 0.145)
      const E = wall((p + q) * 0.5, 4.033, 0.411)
      face([A, B, E], material, edge, material)
      face([B, C, E], material, material, edge)
      quad(C, D, A, E, material, edge, material, material)
    }
    for (const h of [2.921, 3.781]) {
      box(...wall(0, h, 0.241), 0.536, 0.092, 2 * W, material)
      bar(wall(-W, h - 0.02, 0.498), wall(W, h - 0.02, 0.498), 0.026, '#ffda83', 0.026, 4)
      for (let j = 0; j < 4; j++) {
        const u = (j - 1.5) * W * 0.485
        bar(wall(u - 0.283, h - 0.054, 0.344), wall(u + 0.283, h - 0.054, 0.344), 0.023, '#fff6ae')
      }
    }
    const coats = [mint, lemon, cream, '#fb4261', violet, orange]
    const liveries = [blue, lime, red, orange]
    for (let j = 0; j < 4; j++) {
      if (!west && j >= 2) continue // East upper north bay hosts the dedicated high pit-mechanic mezzanine!
      const u = (j - 1.5) * W * 0.494,
        coat = west ? [cream, '#c8ff2e', '#ff4454', orange][j] : coats[j + 2]
      const [a, b, c] = wall(u, 3.215, 0.307)
      jet(
        rig(a, b, c, PI / 2 - s * 0.295, west ? 0.345 : 0.42, {roll: 0.16 * s, pitch: 0.065 * j - 0.07}).W,
        coat,
        j % 2 ? blue : teal,
        liveries[j],
      )
      bar(wall(u, 2.96, 0.295), wall(u, 3.137, 0.295), 0.041, petrol)
      cuboid(world, ...wall(u, 2.97, 0.3), 0.22, 0.03, 0.22, CHINE, gold, ink)
    }
    if (west) {
      // Sculpted curved red sandstone canyon arch ribs & craggy strata pillars framing the left alcove.
      for (const end of [-1, 1]) {
        const uz = end * (W + 0.06)
        for (let tier = 0; tier < 4; tier++) {
          const h0 = 1.08 + tier * 0.68,
            d0 = 0.44 + 0.14 * sin(tier * 1.3)
          cuboid(world, ...wall(uz, h0 + 0.32, d0 * 0.52), d0, 0.66, 0.42, '#b84735', '#ff9860', '#4d213d')
        }
      }
      // Middle amber-lit alcove helmet shelf (y = 2.14, clear of the leaning kickboards at u > +1.05).
      box(...wall(-0.38, 2.14, 0.24), 0.48, 0.075, 2.68, '#8f382e')
      bar(wall(-1.72, 2.12, 0.47), wall(0.94, 2.12, 0.47), 0.022, '#ffda83', 0.022, 4)
      bar(wall(-1.6, 2.08, 0.33), wall(0.82, 2.08, 0.33), 0.02, '#fff6ae', 0.02, 4)
      const hCols = [lemon, violet, '#ff4a58', mint, orange],
        hVis = [ink, GL, gold, blue, petrol]
      for (let j = 0; j < 5; j++) {
        const [a, b, c] = wall(-1.42 + j * 0.55, 2.3, 0.28)
        bar([a, 2.18, c], [a, 2.28, c], 0.032, CHINE, 0.026, 6)
        helmet(rig(a, b, c, 1.18, 0.44).W, hCols[j], hVis[j])
      }
      // Spare twin-thruster booster pods & wing kit nestled between upper-shelf miniature race skiffs.
      for (let j = 0; j < 3; j++) {
        const u = (j - 1) * W * 0.494
        miniThruster(rig(...wall(u, 3.06, 0.34), PI / 2 + 0.22, 0.92, {pitch: 0.18}).W, j % 2 ? orange : teal, j % 2 ? GL : lemon)
      }
      // Lower leaning kickboard fan + dark slotted retainer rail.
      bar(wall(0.96, 1.38, 0.48), wall(1.74, 1.38, 0.48), 0.026, CHINE, 0.026, 5)
      for (let j = 0; j < 4; j++) {
        const p = (u, h, d) => wall(1.413 + 0.06 * j + 0.314 * u - 0.201 * j * h, 1.078 + h * (1.062 + 0.13 * j), 0.23 + j * 0.119 + d)
        const a = coats[j + 1]
        quad(p(-0.29, 0, 0), p(0.25, 0, 0), p(0.29, 0.79, 0), p(-0.347, 0.9, 0), a, material, a, a)
        face([p(-0.347, 0.9, 0), p(-0.194, 1.05, 0), p(0.29, 0.79, 0)], a, cream, a)
        starlet((u, v, h) => p(0.245 * u, 0.69 + v * 0.104, 0.018 + h * 0.043), 4, lemon)
      }
      // Glowing coral-pink alien crystal/succulent bloom on the sunlit front-left sandstone ledge.
      {
        const px = 27.42,
          py = 1.08,
          pz = 62.66
        cuboid(world, px, py - 0.08, pz, 0.44, 0.16, 0.44, '#a84232', '#ff945e', '#4a1f38')
        for (let k = 0; k < 7; k++) {
          const ang = (k * tau) / 7,
            tilt = 0.45 + 0.18 * (k % 2)
          bar(
            [px, py, pz],
            [px + cos(ang) * tilt * 0.38, py + 0.36 - 0.04 * (k % 2), pz + sin(ang) * tilt * 0.38],
            0.068,
            '#ff5aa8',
            0.014,
            5,
          )
        }
        lens(world, px, py + 0.14, pz, 0.09, 0.07, 0.09, '#ffe8f8', 6)
      }
      // Sturdy magenta-plum & brass fitting table framing + north benchtop spare thruster/toolkit.
      box(27.62, 1.005, 64.96, 0.68, 0.062, 3.82, '#7c2c52')
      box(27.62, 1.042, 64.96, 0.58, 0.014, 3.7, '#c97e4a')
      for (const lz of [63.16, 64.96, 66.76]) {
        box(27.86, 0.5, lz, 0.11, 0.98, 0.11, '#7c2c52')
        box(27.86, 0.08, lz, 0.14, 0.1, 0.14, gold)
      }
      cuboid(world, 27.68, 1.11, 66.22, 0.3, 0.12, 0.42, teal, GL, petrol)
      miniThruster(rig(27.7, 1.24, 66.22, 0.4, 0.82).W, orange, GL)
      for (let j = 0; j < 4; j++) {
        const [a, b, c] = wall(-1.304 + j * 0.692, 0.536, 0.397)
        box(a, 0.35, c, 0.53, 0.088, 0.665, material)
        helmet(rig(a, b, c, 1.008, 0.477).W, coats[j + 2])
      }
      box(27.929, 0.966, 64.96, 0.051, 0.056, 3.791, orange, 0, 0, 0, true)
    } else {
      // Right timber-and-brass diamond-faced gear counter, tethered drill recess, linked brass wing charm & counter-top micro-props.
      box(39.125, 1.056, 63, 0.67, 0.105, 5.949, plum)
      box(39.04, 1.112, 63, 0.54, 0.014, 5.88, '#c88450')
      box(39.198, 0.553, 63, 0.292, 0.943, 5.916, material)
      for (let j = 0; j < 6; j++) {
        const a = 60.544 + j * 0.98
        box(39.041, 0.55, a, 0.015, 0.816, 0.93, j === 1 ? ink : '#bc7151')
        // Warm cream-oak vertical stiles & brass corner trim framing each panel.
        box(39.028, 0.55, a - 0.46, 0.024, 0.84, 0.055, '#e8b882')
        box(39.028, 0.12, a, 0.024, 0.065, 0.94, '#e8b882')
        if (j !== 1) {
          box(39.027, 0.537, a, 0.02, 0.312, 0.312, CHINE, PI / 4)
          box(39.015, 0.537, a, 0.014, 0.16, 0.16, blue, PI / 4)
        }
        bar([39.011, 0.981, a - 0.412], [39.011, 0.981, a + 0.406], 0.019, gold)
        if (j === 1) {
          bar([38.94, 0.91, a - 0.36], [38.94, 0.91, a + 0.36], 0.02, '#ffde78', 0.02, 4)
          bar([38.824, 0.668, a - 0.118], [38.824, 0.668, a + 0.171], 0.089, orange)
          bar([38.823, 0.668, a + 0.167], [38.823, 0.668, a + 0.291], 0.029, STEEL)
          bar([38.817, 0.652, a], [38.817, 0.396, a - 0.025], 0.063, teal)
          path(
            [[38.817, 0.396, a - 0.025], [38.813, 0.274, a - 0.016], [38.816, 0.264, a + 0.163], [38.815, 0.564, a + 0.057]],
            0.013,
            gold,
          )
        }
      }
      bar([38.787, 1.081, 62.416], [38.783, 0.681, 62.416], 0.013, gold)
      for (let k = 0; k < 4; k++) lens(world, 38.785, 1.0 - k * 0.082, 62.416, 0.022, 0.032, 0.016, k % 2 ? cream : gold, 5)
      for (const sign of sides)
        for (let j = 0; j < 3; j++) {
          const a = 0.67 - j * 0.058
          face(
            [[38.751, a, 62.416], [38.756, a + 0.149, 62.416 + sign * (0.328 - 0.054 * j)], [38.756, a - 0.08, 62.416 + sign * 0.071]],
            orange,
            cream,
            gold,
          )
        }
      starlet((u, v, h) => [38.723 - h * 0.14, 0.615 + v * 0.147, 62.416 + u * 0.147])
      // Counter-top micro-stories (clear of outfitter at z=62.99 & kid at z=65.08): tiny model skiff, velvet goggle tray, wing plaque!
      cuboid(world, 38.94, 1.135, 63.84, 0.24, 0.03, 0.32, CHINE, gold, ink)
      bar([38.94, 1.15, 63.84], [38.94, 1.25, 63.84], 0.018, gold, 0.014, 6)
      jet(rig(38.94, 1.3, 63.84, -1.85, 0.17, {roll: -0.18, pitch: 0.14}).W, orange, GL, mint)
      cuboid(world, 38.92, 1.132, 62.18, 0.26, 0.026, 0.34, plum, '#a2489a', ink)
      goggles(rig(38.92, 1.19, 62.18, -1.55, 1.05, {pitch: 0.25}).W, gold, GL)
      // Lower & upper lit helmet/goggles shelves on right wall (z = 60.6..63.4).
      for (const sh of [1.61, 2.24]) {
        box(39.18, sh, 62.0, 0.46, 0.072, 2.8, '#4f2c68')
        bar([38.96, sh - 0.02, 60.62], [38.96, sh - 0.02, 63.38], 0.02, '#ffda83', 0.02, 4)
        bar([39.1, sh - 0.05, 60.8], [39.1, sh - 0.05, 63.2], 0.018, '#fff6ae', 0.018, 4)
      }
      for (let j = 0; j < 5; j++) helmet(rig(39.147, 1.793, 60.83 + j * 0.56, -1.315, 0.5).W, coats[j % 6], j % 2 ? GL : ink)
      for (let j = 0; j < 3; j++)
        helmet(rig(39.147, 2.42, 61.08 + j * 0.62, -1.28, 0.47).W, [cream, lemon, orange][j], [blue, violet, teal][j])
      goggles(rig(39.12, 2.39, 62.94, -1.45, 1.12).W, gold, orange)
      // Near-right vertical kickboard display tucked cleanly beside the lower shelves.
      for (let j = 0; j < 3; j++) {
        const pz = 60.56 + j * 0.26
        quad(
          [39.26, 1.12, pz - 0.09],
          [39.26, 1.12, pz + 0.09],
          [39.18, 1.88, pz + 0.08],
          [39.18, 1.88, pz - 0.08],
          [mint, lemon, violet][j],
          material,
          [mint, lemon, violet][j],
          cream,
        )
      }
      // Glowing tool & flight-medal pegboard wall rack behind the counter characters (z = 63.6..65.4, y = 1.64..2.52).
      cuboid(world, 39.32, 2.08, 64.52, 0.07, 0.86, 1.84, CHINE, '#353d64', ink)
      bar([39.28, 2.52, 63.62], [39.28, 2.52, 65.42], 0.022, gold, 0.022, 4)
      bar([39.28, 1.64, 63.62], [39.28, 1.64, 65.42], 0.022, GL, 0.022, 4)
      for (let j = 0; j < 3; j++) {
        const tz = 63.84 + j * 0.32
        bar([39.26, 1.78, tz], [39.26, 2.28, tz], 0.024, STEEL, 0.024, 6)
        cuboid(world, 39.25, 2.3, tz, 0.05, 0.09, 0.11, j % 2 ? orange : GL, cream, CHINE)
        cuboid(world, 39.25, 1.78, tz, 0.04, 0.07, 0.07, gold, lemon, orange)
      }
      for (let j = 0; j < 3; j++) {
        const mz = 64.78 + j * 0.28,
          my = 2.24 - 0.22 * (j % 2)
        bar([39.26, 2.46, mz], [39.26, my + 0.08, mz], 0.012, [red, blue, mint][j], 0.012, 4)
        starlet((u, v, h) => [39.24 - h * 0.06, my + v * 0.11, mz + u * 0.11], 5, gold)
      }
      // Stepped purple cliff outcrop & glowing emerald-green beacon lantern at north-east corner (z = 66.15).
      cuboid(world, 39.06, 2.38, 66.15, 0.64, 0.72, 0.68, '#4e2a66', '#8d4ba4', '#261438')
      bar([38.94, 2.74, 66.15], [38.94, 3.04, 66.15], 0.055, CHINE, 0.048, 6)
      lens(world, 38.94, 3.12, 66.15, 0.11, 0.13, 0.11, '#3eff9c', 8, '#d8ffe8')
      // Upper-right gold-railed service mezzanine with a purple/cyan repair skiff & tiny mint alien pit mechanic!
      cuboid(world, 39.04, 2.94, 64.72, 0.78, 0.11, 2.14, '#53306b', '#9654b0', '#29173c')
      for (const rz of [63.72, 64.38, 65.06, 65.72]) bar([38.68, 2.98, rz], [38.68, 3.46, rz], 0.022, gold, 0.022, 5)
      bar([38.68, 3.46, 63.72], [38.68, 3.46, 65.72], 0.026, gold, 0.026, 6)
      bar([38.68, 3.24, 63.72], [38.68, 3.24, 65.72], 0.016, cream, 0.016, 5)
      // Repair skiff on service cradle + tiny mint alien pit mechanic leaning in with a wrench!
      bar([38.96, 2.98, 64.52], [38.96, 3.22, 64.52], 0.045, CHINE, 0.038, 6)
      jet(rig(38.96, 3.34, 64.52, PI / 2 - 0.24, 0.44, {roll: 0.12, pitch: 0.08}).W, violet, GL, orange)
      {
        const mk = rig(39.02, 3.02, 65.28, -2.15, 0.72).W
        for (const ms of sides) bar(mk(ms * 0.08, 0, 0), mk(ms * 0.08, 0.34, 0), 0.058, petrol, 0.052, 6)
        lens(mk, 0, 0.46, 0, 0.15, 0.18, 0.12, teal, 7)
        lens(mk, 0, 0.74, 0, 0.15, 0.15, 0.14, mint, 8, cream)
        lens(mk, -0.06, 0.76, -0.12, 0.032, 0.038, 0.024, ink, 5)
        lens(mk, 0.06, 0.76, -0.12, 0.032, 0.038, 0.024, ink, 5)
        // Wild yellow-orange hair crest & extended arm holding a silver wrench toward the repair skiff!
        for (let c = 0; c < 3; c++)
          bar(mk(0, 0.84, -0.02 + c * 0.05), mk(0, 1.02 - 0.04 * c, 0.06 + c * 0.08), 0.042, c ? orange : lemon, 0.012, 5)
        bar(mk(-0.14, 0.52, 0), mk(-0.22, 0.46, -0.26), 0.044, mint, 0.036, 6)
        bar(mk(0.14, 0.52, 0), mk(0.18, 0.44, -0.24), 0.044, mint, 0.036, 6)
        bar(mk(-0.22, 0.46, -0.26), mk(-0.24, 0.58, -0.42), 0.02, STEEL, 0.02, 5)
      }
    }
  }
  // Faceted 3-tier jewel gas-cell ceiling lanterns with ivory keel straps, brass crowns & glowing warm amber light wells.
  for (let j = 0; j < 4; j++) {
    const x = 20 + 5.3 * j,
      c = ['#ff3956', '#1cded3', '#b652f2', '#ffbb1f'][j],
      hi = ['#ff8aa0', '#86fff4', '#e29eff', '#ffe678'][j],
      dp = ['#a61c38', '#0f8b92', '#6925a8', '#c97414'][j]
    const bulb = (u, h, v) => [x + u, h, 64 + v * 1.231]
    rim(
      bulb,
      [
        [0.24, 5.64, gold],
        [0.92, 5.56, hi, cream],
        [1.56, 5.24, hi, c],
        [1.84, 4.82, c, hi],
        [1.52, 4.48, c, dp],
        [1.034, 3.997, dp, c],
        [0.879, 3.936, cream, '#bd6a39'],
        [0.711, 3.913, '#a9522c', gold],
        [0.58, 3.902, orange, lemon],
        [0.188, 3.901, '#ffda60', '#fffdd4'],
      ],
      12,
    )
    face(
      aroundCircle(12, t => bulb(0.192 * cos(t), 3.901, 0.192 * sin(t))),
      '#fffdd4',
    )
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      const knee = (r, t, y) => bulb(r * cos(a + t), y, r * sin(a + t))
      quad(
        knee(0.88, -0.051, 3.921),
        knee(0.88, 0.051, 3.921),
        knee(1.855, 0.033, 4.82),
        knee(1.855, -0.033, 4.82),
        gold,
        cream,
        cream,
        '#d38159',
      )
      quad(knee(1.855, -0.028, 4.82), knee(1.855, 0.028, 4.82), knee(0.92, 0.042, 5.56), knee(0.92, -0.042, 5.56), cream, hi, gold, cream)
    }
    bar([x, 5.581, 64], [x, 8.185, 64], 0.053, petrol)
    bar([x, 5.52, 64], [x, 5.74, 64], 0.26, gold, 0.22, 8)
    // Faceted crystal drop under each lamp (amber core above, jewel tint below), plus a warm falling cone of light.
    for (let i = 0; i < 8; i++) {
      const a0 = (i * PI) / 4,
        a1 = a0 + PI / 4
      face(
        [bulb(0, 3.52, 0), bulb(0.2 * cos(a0), 3.9, 0.2 * sin(a0)), bulb(0.2 * cos(a1), 3.9, 0.2 * sin(a1))],
        '#ffffff',
        i % 2 ? hi : cream,
        i % 2 ? cream : c,
      )
    }
    cone(x, 3.88, 64, 0.3, 0.4, 1.5, j % 2 ? '#3a2410' : '#34200e', 10)
    if (j > 1) halo((u, h, v) => [x + u, 0.4, 64 + v], 0.4, 1.5, j % 2 ? '#2c1a0a' : '#34200c', 16, 0)
  }
  // Rear roof truss, angled flank rafters & colorful racing pennants (center x 30.8..35.2 stays 100% open for CRAWLER CANYON!).
  for (const h of [4.71, 5.021]) box(32.87, h, 68.626, 13.8, 0.084, 0.133, petrol)
  for (const sx of sides) {
    bar([CX + sx * 4.8, 4.98, 68.6], [CX + sx * 6.6, 5.85, 63.2], 0.095, '#256578', 0.085, 6)
    bar([CX + sx * 3.6, 5.04, 68.6], [CX + sx * 6.2, 6.05, 65.0], 0.075, '#c46842', 0.068, 6)
  }
  for (let j = 0; j < 26; j++) {
    const x = 26.24 + j * 0.517
    bar([x, 4.714, 68.627], [x + 0.28, 5.033, 68.627], 0.017, teal)
    if (j > 8 && j < 17) continue
    face(
      [[x, 4.69, 68.64], [x + 0.405, 4.69, 68.64], [x + 0.263, 4.176 - 0.317 * sin(j), 68.517]],
      [orange, blue, cream, mint][j % 4],
      gold,
      [red, blue, ink, teal][j % 4],
    )
  }
  // Central low maritime skiff demo hull-cradle deck pad (lx in [-0.58, +0.58], lz in [-1.44, -0.44], clear of Chrome Fang & totem)
  {
    const TU = (pts, r, c) =>
      path(
        pts.map(q => B.W(...q)),
        r,
        c,
      )
    K('round', 0, 0.028, -0.94, 0.46, 0.032, 0.52, HULL) // sculpted maritime hull-floor deck base
    K('box', 0, 0.052, -0.94, 0.56, 0.014, 0.64, '#171b28') // non-slip stand-on skiff demo pad
    for (let i = 0; i < 3; i++) K('box', 0, 0.062, -1.14 + i * 0.2, 0.38 - i * 0.04, 0.008, 0.026, GL, true) // aqua deck grip stripes
    for (const sx of [-1, 1]) {
      // curved twin keel gunwales sweeping from pointed south prow (-1.44) to stern (-0.44)
      TU(
        [[0, 0.055, -1.44], [sx * 0.3, 0.12, -1.28], [sx * 0.46, 0.16, -0.94], [sx * 0.36, 0.13, -0.58], [sx * 0.16, 0.07, -0.44]],
        0.032,
        STEEL,
        false,
        true,
      )
      TU(
        [[0, 0.035, -1.42], [sx * 0.28, 0.07, -1.26], [sx * 0.42, 0.1, -0.94], [sx * 0.33, 0.08, -0.6], [sx * 0.14, 0.04, -0.46]],
        0.014,
        GL,
        true,
        true,
      )
      // flared port & starboard maritime chine bolster pads
      K('box', sx * 0.47, 0.12, -0.94, 0.16, 0.042, 0.54, CHINE, false, 0, 0, sx * 0.42)
      K('box', sx * 0.53, 0.155, -0.94, 0.03, 0.02, 0.5, GL, true, 0, 0, sx * 0.42)
    }
  }
  // Child climb-on step & grab-rail landing on the SW skiff demo edge (-132 deg):
  // Strictly inside drum bounding envelope (X: 31.05..31.75 inside 30.66..35.34; Z: 61.28..61.96 inside 61.06..65.74 & 0.27 m north of front sign).
  // Step height = 0.18 m (w = 0.68 m, d = 0.30 m), splitting the 0.36 m stage into two equal 0.18 m child steps with zero aisle encroachment!
  {
    const ST = rig(CX, 0, CZ, (-132 * PI) / 180, 1)
    ST.K('box', 2.39, 0.09, 0, 0.3, 0.18, 0.68, HULL) // 0.18 m low maritime boarding step
    ST.K('box', 2.39, 0.185, 0, 0.28, 0.012, 0.64, '#171b28') // dark non-slip grip tread
    ST.K('box', 2.53, 0.188, 0, 0.028, 0.018, 0.68, GL) // bright aqua bullnose front edge
    ST.K('box', 2.542, 0.165, 0, 0.012, 0.016, 0.62, GL, true) // lit aqua under-nosing guide light
    for (let i = 0; i < 4; i++) ST.K('box', 2.3 + i * 0.062, 0.192, 0, 0.022, 0.008, 0.56, i % 2 ? '#b8ff2a' : GL) // high-contrast non-slip tread stripes
    // Matching stage-top non-slip landing mat guiding children straight onto the skiff demo deck
    ST.K('box', 2.1, 0.365, 0, 0.36, 0.01, 0.64, '#171b28')
    ST.K('box', 2.27, 0.368, 0, 0.028, 0.016, 0.66, GL)
    for (let i = 0; i < 3; i++) ST.K('box', 2.0 + i * 0.09, 0.372, 0, 0.022, 0.008, 0.54, i === 1 ? '#b8ff2a' : GL)
    // Twin low child-height curved grab-rail handhold loops (y = 0.72..0.90 m, 0.78 m clear of Arc Forge & 0.65 m clear of Chrome Fang)
    for (const sz of [-1, 1]) {
      ST.K('post', 2.48, 0.2, sz * 0.31, 0.042, 0.04, 0.042, HULL)
      ST.K('post', 2.02, 0.38, sz * 0.31, 0.042, 0.04, 0.042, HULL)
      path(
        [
          [2.48, 0.18, sz * 0.31],
          [2.48, 0.68, sz * 0.31],
          [2.42, 0.73, sz * 0.31],
          [2.08, 0.89, sz * 0.31],
          [2.02, 0.87, sz * 0.31],
          [2.02, 0.36, sz * 0.31],
        ].map(q => ST.W(...q)),
        0.022,
        GL,
      )
      ST.M([2.48, 0.44, sz * 0.31], [2.02, 0.6, sz * 0.31], 0.014, STEEL)
      ST.M([2.34, 0.77, sz * 0.31], [2.16, 0.85, sz * 0.31], 0.028, '#b8ff2a') // high-vis lime child grip sleeve
    }
  }
  // Grounded front stage sign with backing bar, glowing cyan end-cap ticks & mounting brackets into the drum
  const sg = rig(CX, 0, CZ - 2.36, 0, 1)
  sg.K('box', 0, 0.2, 0.035, 3.28, 0.245, 0.04, '#1b182e')
  for (const sx of [-1, 1]) {
    sg.M([sx * 1.12, 0.17, 0.05], [sx * 1.12, 0.17, 0.42], 0.028, '#3a3560')
    sg.K('box', sx * 1.615, 0.2, -0.018, 0.038, 0.175, 0.025, GL, true)
  }
  ctx.sign('Hover gear  ·  Arc Forge · Zoomkin · Cloud Racers', CX, 0.2, CZ - 2.385, 3.142, 0.213, '#26233b', 0, '#fff2cd')
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(idx)
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true}))
  mesh.name = 'R3 · Skiff Works · banking school'
  thin(mesh)
  g.add(mesh)
  {
    const ggeo = new T.BufferGeometry()
    ggeo.setAttribute('position', new T.Float32BufferAttribute(gp, 3))
    ggeo.setAttribute('color', new T.Float32BufferAttribute(gc, 3))
    ggeo.setIndex(gi)
    const glow = new T.Mesh(
      ggeo,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
    glow.name = 'R3 · Skiff Works · lamp and rotor glow'
    g.add(glow)
  }
  // One merged translucent additive mesh (+1 draw call) for warm apricot diagonal skylight sun-shafts from upper right.
  {
    const sp = [],
      sc = [],
      si = []
    const ray = (p0, p1, p2, p3, topCol, botCol) => {
      const o = sp.length / 3,
        cT = paint(topCol),
        cB = paint(botCol)
      for (const [pt, col] of [[p0, cT], [p1, cT], [p2, cB], [p3, cB]]) {
        sp.push(pt[0], pt[1], -pt[2])
        sc.push(col.r, col.g, col.b)
      }
      si.push(o, o + 1, o + 2, o, o + 2, o + 3)
    }
    for (const [x0, z0, w] of [[39.6, 62.8, 0.48], [39.5, 64.2, 0.56], [39.3, 65.7, 0.52], [38.4, 66.8, 0.44]]) {
      ray([x0, 6.2, z0], [x0, 6.2, z0 + w], [x0 - 2.6, 3.1, z0 + w - 0.3], [x0 - 2.6, 3.1, z0 - 0.3], '#ffd68a', '#5c2d18')
    }
    const sgeo = new T.BufferGeometry()
    sgeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3))
    sgeo.setAttribute('color', new T.Float32BufferAttribute(sc, 3))
    sgeo.setIndex(si)
    const shafts = new T.Mesh(
      sgeo,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
    shafts.name = 'R3 · Skiff Works · sun shafts'
    g.add(shafts)
  }
}
