// Star Post colors, its batched vertex-color mesh and the shapes built on it: faces, wings, turned profiles, globes, jars, gift boxes.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'

export const PI = Math.PI,
  TAU = PI * 2
export const Y = 0.08
export const XB = -7.92
export const W = -PI / 2
export const INK = '#231d40',
  PLUM = '#3b2554',
  GOLD = '#ffc83a',
  CREAM = '#fff1c4'
// Capsule colour sets (lit) and machine body colours (lit by the room): every machine gets one of each.
export const CAP = [
  ['#ff9ec0', '#ffe45a', '#6ef0d0', '#ffffff'],
  ['#c8a8ff', '#ffc070', '#8affc0', '#ffb0cc'],
  ['#8ad0ff', '#fff08a', '#ff9a9a', '#d4ff9a'],
  ['#ffb060', '#b4b8ff', '#7af0e0', '#ffe0f0'],
  ['#ffa0e0', '#b4f060', '#80e8ff', '#fff0c0'],
  ['#fff060', '#ff9a9a', '#a8c0ff', '#b8ffb8'],
]
export const BODY = ['#17857a', '#b8305c', '#5a35b0', '#b86a10', '#2455b0', '#37802a']
// Postal metalwork, glazing and pack prints each use one batch, in plan coordinates.
export const teal = '#0d6576',
  deep = '#092d42',
  bronze = '#8b3d23',
  amber = '#ee8a29',
  shine = '#ffe291'

export function batch(name) {
  const pos = [],
    rgb = [],
    uv = [],
    color = new T.Color()
  const point = ([x, y, z], c, k) => {
    pos.push(x, y, -z)
    color.set(c).multiplyScalar(k).toArray(rgb, rgb.length)
  }
  const tri = (a, b, c, col, l = 1, m = l, n = l) => {
    point(a, col, l)
    point(b, col, m)
    point(c, col, n)
  }
  const quad = (a, b, c, d, col, l = 1, m = l, n = m, o = n) => {
    tri(a, b, c, col, l, m, n)
    tri(a, c, d, col, l, n, o)
  }
  function finish(options = {}) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    if (uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const obj = new T.Mesh(g, new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true, ...options}))
    obj.name = name
    ctx.groups.starpost0.add(obj)
  }
  return {tri, quad, uv, finish}
}

export function face(x, y, z, yaw) {
  return (u, v, d = 0) => [x + u * cos(yaw) + d * sin(yaw), y + v, z + u * sin(yaw) - d * cos(yaw)]
}

// A pleated four-point star with raised ridges and a burnished edge.
export function compass(b, F, w, h, t) {
  const p = (i, s, d) => F(s * w * (i % 2 ? 0.335 : 1) * sin((i * PI) / 4), s * h * (i % 2 ? 0.335 : 1) * cos((i * PI) / 4), d)
  for (let i = 0; i < 8; i++) {
    b.quad(p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, 0.88, t * 0.16), p(i, 0.88, t * 0.16), i % 2 ? amber : shine)
    b.tri(
      F(0, 0, t),
      p(i, 0.88, t * 0.16),
      p(i + 1, 0.88, t * 0.16),
      [CREAM, GOLD, amber, '#bb5017', GOLD, amber, shine, GOLD][i],
      1.4,
      0.92,
      0.72,
    )
  }
}

export function wings(b, F, start, span, h) {
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const l = start,
        r = l + span * (1 - j * 0.18),
        y = (1.5 - j) * h
      const p = (s, v, d = 0) => F(side * s, y + v, d)
      b.quad(p(l, 0), p(r, 0), p(r - h * 0.6, -0.88 * h), p(l, -0.88 * h), bronze)
      b.quad(p(l, 0, 0.018), p(r, 0, 0.018), p(r - h * 0.6, -0.67 * h, 0.024), p(l, -0.67 * h, 0.024), amber, 1.5, 1.3, 0.62, 0.8)
      b.quad(p(l, 0, 0.02), p(r, 0, 0.02), p(r - 0.1 * h, -0.13 * h, 0.023), p(l, -0.13 * h, 0.023), shine)
    }
}

// Turn an axial profile, alternating the brightness of neighbouring facets.
export function turn(b, F, profile, n = 12) {
  const p = ([t, r], i) => F(t, r * cos((i * TAU) / n), r * sin((i * TAU) / n))
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < n; i++) {
      const a = profile[j - 1],
        c = profile[j],
        k = 0.86 + 0.14 * cos(i * 1.9) + 0.16 * sin((i * TAU) / n)
      if (a[1]) b.tri(p(a, i), p(a, i + 1), p(c, i + 1), c[2], k * 0.79, k, k * 1.16)
      if (c[1]) b.tri(p(a, i), p(c, i + 1), p(c, i), c[2], k * 0.79, k * 1.16, k)
    }
}

// Flat painted floor contact shadow (zero height / zero barrier, sits below queue pads).
export function shadow(b, x, z, w, d, skirt = 0.11) {
  const y = Y + 0.002,
    hw = w / 2,
    hd = d / 2,
    ow = hw + skirt,
    od = hd + skirt
  const ic = '#180e2c',
    oc = '#2e1c4c'
  const a = [x - hw, y, z - hd],
    c = [x + hw, y, z - hd],
    e = [x + hw, y, z + hd],
    g = [x - hw, y, z + hd]
  const A = [x - ow, y, z - od],
    C = [x + ow, y, z - od],
    E = [x + ow, y, z + od],
    G = [x - ow, y, z + od]
  b.quad(a, c, e, g, ic, 0.95, 0.95, 0.95, 0.95)
  b.quad(A, C, c, a, oc, 0.85, 0.85, 0.55, 0.55)
  b.quad(C, E, e, c, oc, 0.85, 0.85, 0.55, 0.55)
  b.quad(E, G, g, e, oc, 0.85, 0.85, 0.55, 0.55)
  b.quad(G, A, a, g, oc, 0.85, 0.85, 0.55, 0.55)
}

// Faceted translucent gacha dome/globe shell in the shared glass batch + crisp specular glints.
export function gachaGlobe(glass, b, cx, cy, cz, r, n = 10, stacks = 5) {
  const pt = (j, i) => {
    const ph = PI * (j / stacks - 0.5),
      t = (i * TAU) / n
    return [cx + r * cos(ph) * cos(t), cy + r * sin(ph), cz + r * cos(ph) * sin(t)]
  }
  const hues = ['#e8d4ff', '#a6eeff', '#fff0d4', '#c8b6ff', '#b4f8ec']
  for (let j = 0; j < stacks; j++)
    for (let i = 0; i < n; i++) {
      const p0 = pt(j, i),
        p1 = pt(j, i + 1),
        p2 = pt(j + 1, i + 1),
        p3 = pt(j + 1, i)
      glass.quad(p0, p1, p2, p3, hues[(i + j) % 5], 0.78, 1, 0.92, 1.15)
    }
  // Two slim west-facing specular glint ribbons so each dome reads as glossy acrylic.
  for (const [ang, w, col] of [[PI + 0.42, 0.08, '#ffffff'], [PI - 0.55, 0.055, '#d4f8ff']]) {
    for (let j = 1; j < stacks - 1; j++) {
      const p = (k, da) => {
        const ph = PI * (k / stacks - 0.5),
          a = ang + da
        return [cx + (r + 0.004) * cos(ph) * cos(a), cy + (r + 0.004) * sin(ph), cz + (r + 0.004) * cos(ph) * sin(a)]
      }
      b.quad(p(j, -w), p(j, w), p(j + 1, w), p(j + 1, -w), col, 1, 1, 0.95, 0.95)
    }
  }
}

// Translucent glass candy/capsule jar filled with colorful spheres and a fluted brass lid.
export function candyJar(b, glass, x, y, z, r, h, pal, seed, rx = r) {
  const {put} = ctx
  const jar = (t, a, c) => [x + a * (rx / r), y + t, z + c]
  // Brass base ring and fluted cap in solid metal batch; jar barrel in shared glass batch.
  turn(b, jar, [[0, r * 0.88], [0.03, r, teal], [0.055, r * 1.02, GOLD]], 9)
  turn(b, jar, [[h * 0.78, r * 0.82, teal], [h * 0.84, r * 0.98, GOLD], [h * 0.98, r * 0.98, amber], [h, 0, shine]], 9)
  turn(glass, jar, [[0.04, r * 0.99], [h * 0.8, r * 0.99, '#d4f4ff']], 10)
  for (let j = 0; j < 10; j++) {
    const a = j * 2.35 + seed,
      rr = r * (j % 3 === 0 ? 0.18 : 0.52),
      yy = y + h * (0.18 + Math.floor(j / 3) * 0.175)
    put(
      'stone',
      x + cos(a) * rr * (rx / r),
      yy,
      z + sin(a) * rr,
      rx * 0.35,
      r * 0.34,
      r * 0.35,
      pal[(j + seed) % pal.length],
      0,
      a,
      0,
      true,
    )
  }
  // Specular vertical glass glint facing west/south.
  b.quad(
    [x - rx * 0.72, y + 0.07, z - r * 0.68],
    [x - rx * 0.58, y + 0.07, z - r * 0.78],
    [x - rx * 0.58, y + h * 0.76, z - r * 0.78],
    [x - rx * 0.72, y + h * 0.76, z - r * 0.68],
    '#ffffff',
    1,
    1,
    0.92,
    0.92,
  )
}

// Wrapped star-ribbon gift box (used inside pneumatic tubes & at checkout bag wells).
export function giftBox(b, F, w, h, d, col, rib = GOLD) {
  const hw = w / 2,
    hh = h / 2,
    hd = d / 2
  const c = (sx, sy, sz) => F(sx * hw, sy * hh, sz * hd)
  b.quad(c(-1, -1, 1), c(1, -1, 1), c(1, 1, 1), c(-1, 1, 1), col, 1.05, 1.15, 1.25, 1.1)
  b.quad(c(1, -1, -1), c(-1, -1, -1), c(-1, 1, -1), c(1, 1, -1), col, 0.62, 0.68, 0.85, 0.8)
  b.quad(c(-1, -1, -1), c(-1, -1, 1), c(-1, 1, 1), c(-1, 1, -1), col, 0.74, 0.86, 1, 0.88)
  b.quad(c(1, -1, 1), c(1, -1, -1), c(1, 1, -1), c(1, 1, 1), col, 0.88, 0.76, 0.95, 1.08)
  b.quad(c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), c(-1, 1, -1), col, 1.15, 1.25, 1.1, 1.05)
  // Cross-ribbons on all sides + star emblem + twin bow loops on top.
  const rw = w * 0.17,
    rd = d * 0.17
  for (const s of [-1, 1]) {
    b.quad(
      F(-rw, -hh, s * (hd + 0.004)),
      F(rw, -hh, s * (hd + 0.004)),
      F(rw, hh, s * (hd + 0.004)),
      F(-rw, hh, s * (hd + 0.004)),
      rib,
      1,
      1.15,
      1.25,
      1.1,
    )
    b.quad(
      F(s * (hw + 0.004), -hh, -rd),
      F(s * (hw + 0.004), -hh, rd),
      F(s * (hw + 0.004), hh, rd),
      F(s * (hw + 0.004), hh, -rd),
      rib,
      0.9,
      1,
      1.15,
      1.05,
    )
  }
  b.quad(F(-rw, hh + 0.004, -hd), F(rw, hh + 0.004, -hd), F(rw, hh + 0.004, hd), F(-rw, hh + 0.004, hd), shine)
  b.quad(F(-hw, hh + 0.004, -rd), F(hw, hh + 0.004, -rd), F(hw, hh + 0.004, rd), F(-hw, hh + 0.004, rd), shine)
  for (const s of [-1, 1]) {
    b.tri(F(0, hh + 0.006, 0), F(s * w * 0.34, hh + h * 0.34, rd * 0.8), F(s * w * 0.34, hh + h * 0.34, -rd * 0.8), shine, 1.2, 1, 0.85)
    b.tri(F(0, hh + 0.006, 0), F(s * w * 0.34, hh + h * 0.34, -rd * 0.8), F(s * w * 0.2, hh + 0.01, 0), amber, 0.85, 1, 1.1)
  }
  compass(b, (u, v, t) => F(u, v, hd + 0.007 + t), w * 0.28, h * 0.28, 0.014)
}
