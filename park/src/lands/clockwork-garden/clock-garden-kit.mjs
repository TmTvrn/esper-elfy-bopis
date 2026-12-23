// Shared drawing helpers of the Clock Garden: enamel and brass solids, additive glows, gear shadows and the marble paths.
import * as T from 'three'
import m07LipBaseUrl from '../../../assets/materials/clock-garden/m07-brass-lip-base-512x64.webp?inline'
import m07LipRoughUrl from '../../../assets/materials/clock-garden/m07-brass-lip-roughness-512x64.webp?inline'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {orientation} from '../../core/orientation.mjs'
const FL = 6.08 // level-1 floor finish
const PI = Math.PI
const BR = '#e6b64a',
  BR2 = '#b98524',
  TIM = '#8a5530',
  TIM2 = '#c48a52',
  PLUM = '#2b1636',
  PLUM2 = '#55306a'
const TEAL = '#4cd6c5',
  CORAL = '#ff7583',
  CREAM = '#fff1c4',
  AMB = '#ffb845',
  GLASS = '#8fe9dc'
const Y = h => FL + h
const add = (name, m) => ctx.groups[name].add(m)
const vec = a => new T.Vector3(a[0], a[1], a[2])
// Orientation from two plan-space axis directions (local X, local Y); local Z follows the right-hand rule in scene space.

// A flat disc of radius r and thickness t whose face looks along the plan-space normal n.
function disc(x, y, z, r, t, n, c, lit = false, kind = 'post') {
  const N = vec(n).normalize(),
    p = new T.Vector3().crossVectors(N, new T.Vector3(0, 1, 0))
  if (p.lengthSq() < 1e-4) p.set(1, 0, 0)
  ctx.put(kind, x, y, z, r, t, r, c, orientation(p.toArray(), N.toArray()), 0, 0, lit)
}
// A single baked mesh for the foundry, with height in metres above the finish.
// All curves are strips with counted sides, including little clock keys and coils.
const TAU = 2 * PI,
  ink = '#251831',
  gold = '#ffa53c',
  hot = '#ffe08c',
  ivory = '#fff7cf',
  wine = '#8b2647',
  jade = '#0d7879'
const plus = ([x, y, z], [i, j, k]) => [x + i, y + j, z + k]
const polar = (a, r) => [r * cos(a), r * sin(a)]
const sample = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n, i))

function foundry() {
  const xyz = [],
    rgb = [],
    col = new T.Color()
  function point([x, h, z], c, l) {
    xyz.push(x, Y(h), -z)
    col.set(c).multiplyScalar(l).toArray(rgb, rgb.length)
  }
  function tri(a, b, c, t, i = 1, j = i, k = i) {
    point(a, t, i)
    point(b, t, j)
    point(c, t, k)
  }
  function quad(a, b, c, d, t, i = 1, j = i, k = j, l = k) {
    tri(a, b, c, t, i, j, k)
    tri(a, c, d, t, i, k, l)
  }
  function finish(group = 'clock1') {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    const m = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    m.name = 'Clock Garden · ' + group
    ctx.group(group).add(m)
  }
  // profile is a set of [height, radius, enamel, brightness] knots
  function lathe(p, profile, n = 10, map = (u, y, v) => plus(p, [u, y, v])) {
    let prev, prevR
    for (const [h, r, t, k = 1] of profile) {
      const a = sample(n, s => map(r * cos(s * TAU), h, r * sin(s * TAU)))
      if (prev)
        for (let i = 0; i < n; i++) {
          const f = 0.48 + 0.45 * Math.max(0, cos(((i + 0.5) * TAU) / n + 0.7)) + 0.35 * (i === n - 2 || i === n / 2)
          if (r === 0) tri(prev[i], prev[i + 1], a[i], t, f * 0.65, f * 0.65, f * k)
          else if (!prevR) tri(prev[i], a[i + 1], a[i], t, f * 0.65, f * k, f * k)
          else quad(prev[i], prev[i + 1], a[i + 1], a[i], t, f * 0.62, f * 0.62, f * k, f * k)
        }
      prev = a
      prevR = r
    }
  }
  function line(pts, r, t, n = 4) {
    let prev, normal
    pts.forEach((p, i) => {
      const axis = vec(pts[Math.min(i + 1, pts.length - 1)]).sub(vec(pts[Math.max(0, i - 1)])).normalize()
      normal ??= Math.abs(axis.y) > 0.96 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
      const side = new T.Vector3().crossVectors(axis, normal).normalize()
      normal.crossVectors(side, axis).normalize()
      const ring = sample(n, s =>
        vec(p).addScaledVector(normal, r * cos(TAU * s)).addScaledVector(side, r * sin(TAU * s)).toArray(),
      )
      if (prev)
        for (let j = 0; j < n; j++) {
          const light = 0.7 + 0.46 * cos((TAU * j) / n)
          quad(prev[j], prev[j + 1], ring[j + 1], ring[j], t, light, light * 0.87, light * 0.87, light)
        }
      prev = ring
    })
  }
  // Two sides of each blade fold around a raised central rib.
  function blade(p, q, w, t, normal = [1, 0, 0], curl = 0.15) {
    const d = vec(q).sub(vec(p)).normalize(),
      s = vec(normal).cross(d).normalize(),
      f = d.cross(s)
    const at = (u, v, h) =>
      vec(mixPoints(p, q, u)).addScaledVector(s, v * w).addScaledVector(f, h * w).toArray()
    for (const dir of [-1, 1]) {
      let a = at(0.38, dir, 0.05),
        b = at(0.71, 0.76 * dir, curl),
        m = at(0.54, 0, 0.64)
      const k = dir > 0 ? 0.75 : 1.26
      tri(p, a, m, t, 0.18, 0.59 * k, k)
      tri(a, b, m, t, 0.59 * k, k, k * 1.18)
      tri(b, q, m, t, k, 1.52, k)
    }
  }
  function gem(p, w, h, d, c, lit = true) {
    ctx.put('stone', p[0], Y(p[1]), p[2], w, h, d, c, 0, 0, 0, lit)
  }
  const rod = (p, q, r, c = gold, n) => line([p, q], r, c, n)
  const block = (x, h, z, w, k, d, c, lit = true) => ctx.box(x, Y(h), z, w, k, d, c, 0, 0, 0, lit)
  const foot = (p, r, c = ink, stretch = 1) => {
    const [x, h, z] = p
    for (let i = 0; i < 12; i++) {
      const a = j => [x + cos((j * PI) / 6) * r, h, z + sin((j * PI) / 6) * r * stretch]
      tri(p, a(i), a(i + 1), c, 0.34, 1, 1)
    }
  }
  function hoop(f, r, w, t, n = 16, from = 0, to = TAU) {
    const a = (i, u) => f(...polar(from + ((to - from) * i) / n, u))
    for (let i = 0; i < n; i++) {
      const k = 0.75 + 0.19 * sin((3 * i * TAU) / n) + 0.22 * cos((i * TAU) / n)
      quad(a(i, r - w), a(i + 1, r - w), a(i + 1, r), a(i, r), t, 0.53 * k, 0.72 * k, k * 1.38, k * 1.35)
    }
  }
  const face =
    ([x, h, z]) =>
    (u, v, f = 0) => [x + f, h + v, z + u]
  const dial =
    ([x, h, z]) =>
    (u, v, f = 0) => [x + u, h + v, z - f]
  function key(f, s) {
    for (const j of [-1, 1]) hoop((u, v) => f(u + j * s, v + j * s * 0.32), s * 1.1, s * 0.48, hot, 8)
    rod(f(0, 0), f(s * 0.35, -s * 1.6), s * 0.27, gold)
  }
  function marble(p, r, c, s = hot) {
    const [x, h, z] = p
    // Spiral enamel trapped under a cut-glass skin, two opposing glints.
    function at(i, j) {
      const a = (i * PI) / 7 - PI / 2,
        b = (j * TAU) / 12 + a * 1.1
      return [x + r * cos(a) * cos(b), h + r * sin(a), z + r * cos(a) * sin(b)]
    }
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 12; j++) {
        const k = 0.36 + 0.56 * sin((i * PI) / 7) + 0.2 * cos(j * 0.65),
          t = j % 6 < 2 ? s : j % 6 === 5 ? '#76e6fd' : c
        if (i > 0) tri(at(i, j), at(i, j + 1), at(i + 1, j + 1), t, k * 0.88, k, k + 0.26)
        if (i < 6) tri(at(i, j), at(i + 1, j + 1), at(i + 1, j), t, k * 0.88, k + 0.26, k + 0.18)
      }
    for (const a of [-0.66, 2.48]) {
      gem([x + 0.74 * r * cos(a), h + 0.62 * r, z + 0.74 * r * sin(a)], 0.23 * r, 0.19 * r, 0.22 * r, '#ffffff')
      gem([x + 0.93 * r * cos(a + 0.42), h + 0.36 * r, z + 0.93 * r * sin(a + 0.42)], 0.096 * r, 0.1 * r, 0.1 * r, ivory)
    }
  }
  function bloom(p, r, n = 7) {
    lathe(p, [[-0.68 * r, 0.14 * r], [0, 0.44 * r, gold], [0.1 * r, 0.47 * r, hot]], 8)
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n
      blade(plus(p, [0, -0.35 * r, 0]), plus(p, [r * cos(a), r * 0.58, r * sin(a)]), r * 0.35, j % 2 ? '#ff7152' : '#ff9f60', [0, 1, 0])
    }
  }
  function wheel(f, r, n = 14, phase = 0) {
    const at = (a, b, d = 0) => f(...polar(a, b * r), d)
    hoop((u, v) => f(u, v, -0.04), r, r * 0.14, '#963d26', n * 2)
    hoop(f, r, 0.12 * r, BR, n * 2)
    hoop(f, r * 0.918, 0.025 * r, hot, n * 2)
    for (let i = 0; i < n; i++) {
      const a = phase + (i * TAU) / n,
        b = 1.4 / n
      quad(at(a - b, 0.98), at(a + b, 0.98), at(a + b * 0.81, 1.13), at(a - b * 0.81, 1.13), gold, 0.65, 0.46, 0.94, 1.35)
      // Cut brass return on the outer rim and tooth edges catches oblique light.
      const next = a + TAU / n
      quad(at(a, 1), at(next, 1), at(next, 1, -0.04), at(a, 1, -0.04), BR2, 0.85, 0.8, 0.28, 0.32)
      for (const sign of [-1, 1]) {
        const edge = (u, d) => at(a + sign * b * (1 - 0.19 * u), 0.98 + 0.15 * u, d)
        quad(edge(0, 0), edge(1, 0), edge(1, -0.04), edge(0, -0.04), BR, 0.62, 1, 0.38, 0.22)
      }
      quad(
        at(a - b * 0.81, 1.13),
        at(a + b * 0.81, 1.13),
        at(a + b * 0.81, 1.13, -0.04),
        at(a - b * 0.81, 1.13, -0.04),
        hot,
        1,
        0.87,
        0.42,
        0.4,
      )
      if (i % 2 === 0) {
        rod(at(a, 0.09), at(a, 0.91), r * 0.062, BR)
        gem(at(a, 0.942, 0.02), r * 0.041, r * 0.041, r * 0.041, hot)
      }
    }
    hoop((a, b) => f(a, b, 0.038), r * 0.19, r * 0.162, hot, 10)
    gem(f(0, 0, 0.06), r * 0.104, r * 0.104, r * 0.104, '#fd4c62')
  }
  function escWheel(f, r, n = 12, phase = 0, tone = BR) {
    const at = (a, b, d = 0) => f(...polar(a, b * r), d)
    hoop(f, r * 0.88, r * 0.11, tone, n * 2)
    hoop((u, v) => f(u, v, 0.01), r * 0.42, r * 0.07, gold, n)
    for (let i = 0; i < n; i++) {
      const a = phase + (i * TAU) / n,
        da = TAU / n
      tri(at(a, 0.86), at(a + da * 0.42, 0.86), at(a + da * 0.68, 1.14), hot, 0.55, 0.85, 1.25)
      if (i % 3 === 0) rod(at(a, 0.12), at(a, 0.84), r * 0.038, tone)
    }
    hoop((u, v) => f(u, v, 0.024), r * 0.17, r * 0.14, hot, 8)
    gem(f(0, 0, 0.038), r * 0.085, r * 0.085, r * 0.085, CORAL)
  }
  function archPanel(f, w, h, core = '#ffa948', edge = '#2e1538') {
    const hw = w * 0.5,
      hh = h * 0.5
    const c = [f(-hw, -hh), f(hw, -hh), f(hw, hh), f(-hw, hh)]
    const mid = f(0, hh * 0.08, 0.006)
    for (let i = 0; i < 4; i++) tri(mid, c[i], c[(i + 1) % 4], i % 2 ? core : '#a34261', 0.19, 0.042, 0.042)
    for (let i = 0; i < 4; i++) rod(c[i], c[(i + 1) % 4], 0.014, BR2)
    const iw = hw * 0.82,
      ih = hh * 0.82
    const ic = [f(-iw, -ih, 0.009), f(iw, -ih, 0.009), f(iw, ih, 0.009), f(-iw, ih, 0.009)]
    for (let i = 0; i < 4; i++) rod(ic[i], ic[(i + 1) % 4], 0.009, gold)
    hoop((u, v) => f(u, v + hh * 0.06, 0.012), Math.min(iw, ih) * 0.72, 0.016, BR, 14)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3,
        rr = Math.min(iw, ih) * 0.68
      rod(f(0, hh * 0.06, 0.011), f(rr * cos(a), hh * 0.06 + rr * sin(a), 0.011), 0.008, BR2)
    }
    quad(f(-hw, -hh, -0.004), f(hw, -hh, -0.004), f(hw, hh, -0.004), f(-hw, hh, -0.004), edge, 0.7, 0.7, 0.9, 0.9)
  }
  function brassKey(f, s, ang = 0) {
    const rot = (u, v, d = 0) => f(u * cos(ang) - v * sin(ang), u * sin(ang) + v * cos(ang), d)
    for (const j of [-1, 1]) hoop((u, v) => rot(u + j * s * 0.95, v + s * 0.36), s * 1.04, s * 0.42, hot, 8)
    hoop((u, v) => rot(u, v - s * 0.12, 0.01), s * 0.42, s * 0.24, gold, 8)
    rod(rot(0, 0), rot(0, -s * 1.65), s * 0.24, gold)
    gem(rot(0, -s * 0.12, 0.02), s * 0.24, s * 0.24, s * 0.24, ivory)
  }
  function shadowPatch(p, rx, rz, c = '#2b1734', n = 12) {
    const [x, h, z] = p
    for (let i = 0; i < n; i++) {
      const a = j => [x + cos((j * TAU) / n) * rx, h, z + sin((j * TAU) / n) * rz]
      tri(p, a(i), a(i + 1), c, 0.42, 1, 1)
    }
  }
  return {
    tri,
    quad,
    finish,
    lathe,
    line,
    rod,
    blade,
    gem,
    block,
    foot,
    hoop,
    face,
    dial,
    key,
    marble,
    bloom,
    wheel,
    escWheel,
    archPanel,
    brassKey,
    shadowPatch,
  }
}

// Merged additive vertex-colored glow builder (outer vertices fade cleanly to 0,0,0).
function glow() {
  const xyz = [],
    rgb = [],
    col = new T.Color()
  function pt([x, h, z], c, l) {
    xyz.push(x, Y(h), -z)
    col.set(c).multiplyScalar(l).toArray(rgb, rgb.length)
  }
  function tri(a, b, c, t, i, j, k) {
    pt(a, t, i)
    pt(b, t, j)
    pt(c, t, k)
  }
  function halo(f, r, c, intensity = 0.32, n = 14) {
    const o = f(0, 0)
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        b = ((i + 1) * TAU) / n
      tri(o, f(r * cos(a), r * sin(a)), f(r * cos(b), r * sin(b)), c, intensity, 0, 0)
    }
  }
  function shaft(topA, topB, botA, botB, c, intensity = 0.16) {
    const tMid = mixPoints(topA, topB, 0.5),
      bMid = mixPoints(botA, botB, 0.5)
    tri(tMid, topA, botA, c, intensity, 0, 0)
    tri(tMid, botA, bMid, c, intensity, 0, 0)
    tri(tMid, bMid, botB, c, intensity, 0, 0)
    tri(tMid, botB, topB, c, intensity, 0, 0)
  }
  function finish(group = 'clock1') {
    if (!xyz.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide}),
    )
    m.name = 'Clock Garden Glow · ' + group
    ctx.group(group).add(m)
  }
  return {halo, shaft, finish}
}
// Soft gear-shaped light, additive: the "gear shadow" thrown by the Loopworks wheels at night.
let gearMat

function gearLight() {
  if (gearMat) return gearMat
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const a = cv.getContext('2d')
  a.translate(128, 128)
  a.fillStyle = 'rgba(255,196,110,.62)'
  const N = 14
  a.beginPath()
  for (let i = 0; i < N * 4; i++) {
    const ang = (i / (N * 4)) * PI * 2,
      r = i % 4 < 2 ? 122 : 98
    i ? a.lineTo(r * cos(ang), r * sin(ang)) : a.moveTo(r * cos(ang), r * sin(ang))
  }
  a.closePath()
  a.fill()
  a.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * PI * 2 + 0.2,
      a1 = a0 + (PI * 2) / 5 - 0.42
    a.beginPath()
    a.arc(0, 0, 82, a0, a1)
    a.arc(0, 0, 34, a1, a0, true)
    a.closePath()
    a.fill()
  }
  a.beginPath()
  a.arc(0, 0, 14, 0, PI * 2)
  a.fill()
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return (gearMat = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }))
}
const plane = new T.PlaneGeometry(1, 1)

function shadow(x, y, z, r, spin, kind) {
  // kind 'floor' | 'west' | 'north'
  const m = new T.Mesh(plane, gearLight())
  m.position.copy(V(x, y, z))
  m.scale.setScalar(r * 2)
  if (kind === 'floor') m.rotation.set(-PI / 2, 0, spin)
  else if (kind === 'west') m.rotation.set(0, PI / 2, spin)
  else m.rotation.set(0, 0, spin)
  add('night1', m)
}
export const marbleRuns = []

export function clockGardenKit() {
  const {put, box, beam, sign, group} = ctx
  group('clock1')
  const texLoader = new T.TextureLoader()
  const loadTex = (url, colorSpace, wrapS, wrapT) => {
    const t = texLoader.load(url, requestRedraw)
    t.colorSpace = colorSpace
    t.wrapS = wrapS
    t.wrapT = wrapT
    t.anisotropy = 4
    return t
  }
  // Merged UV-mapped antique brushed brass lip/rail geometry (+1 draw call, U along length, V across height/width).
  const brassLip = (() => {
    const xyz = [],
      uv = []
    const tri = (a, b, c, ua, ub, uc) => {
      xyz.push(...a, ...b, ...c)
      uv.push(...ua, ...ub, ...uc)
    }
    const faceQuad = (a, b, c, d, ua, ub, uc, ud) => {
      tri(a, b, c, ua, ub, uc)
      tri(a, c, d, ua, uc, ud)
    }
    function rail(cx, ch, cz, w, h, d) {
      const x0 = cx - w * 0.5,
        x1 = cx + w * 0.5,
        y0 = Y(ch) - h * 0.5,
        y1 = Y(ch) + h * 0.5,
        z0 = -cz - d * 0.5,
        z1 = -cz + d * 0.5
      const alongX = w >= d,
        len = alongX ? w : d,
        thick = alongX ? d : w,
        rep = Math.max(h * 8, 0.4),
        uL = len / rep,
        uT = thick / rep
      const uZ = alongX ? uL : uT,
        uX = alongX ? uT : uL
      // +Y top & -Y bottom
      if (alongX) {
        faceQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0], [uL, 0], [uL, 1], [0, 1])
        faceQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 0], [uL, 0], [uL, 1], [0, 1])
      } else {
        faceQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0], [0, 1], [uL, 1], [uL, 0])
        faceQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 0], [0, 1], [uL, 1], [uL, 0])
      }
      // +Z south, -Z north, +X east, -X west (V=0 bottom, V=1 top)
      faceQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0], [uZ, 0], [uZ, 1], [0, 1])
      faceQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0], [uZ, 0], [uZ, 1], [0, 1])
      faceQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, 0], [uX, 0], [uX, 1], [0, 1])
      faceQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, 0], [uX, 0], [uX, 1], [0, 1])
    }
    function finish() {
      if (!xyz.length) return
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.computeVertexNormals()
      const m = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          map: loadTex(m07LipBaseUrl, T.SRGBColorSpace, T.RepeatWrapping, T.ClampToEdgeWrapping),
          roughnessMap: loadTex(m07LipRoughUrl, T.NoColorSpace, T.RepeatWrapping, T.ClampToEdgeWrapping),
          roughness: 1,
          metalness: 0.2,
        }),
      )
      m.name = 'Clock Garden · brassLips'
      ctx.group('clock1').add(m)
    }
    return {rail, finish}
  })()

  // ====================================================================================================================
  // MARBLE WALL: three timber and plum gallery panels (the stair block gives the west face; the north return gives the north
  // face; the east face floats above the L3/W run). The panels carry the run, the Loopworks gearing and the toy ledges.
  // ====================================================================================================================
  const TOP = 4.34
  const metal = foundry(),
    aura = glow()
  const {
    tri,
    quad,
    lathe,
    line,
    rod,
    blade,
    gem,
    block,
    foot,
    hoop,
    face,
    dial,
    key,
    marble: orb,
    bloom,
    wheel,
    escWheel,
    archPanel,
    brassKey,
    shadowPatch,
  } = metal
  const CX = -33.6,
    CZ = 40.5,
    WX = -35.16,
    NZ = 51.5
  const jewel = (p, r, c) => gem(p, r, r, r, c)
  const ring = (p, r, w, c, n = 12) => hoop((u, v) => plus(p, [u, 0, v]), r, w, c, n)

  // ====================================================================================================================
  // MID-DISTANCE & BACKGROUND WALL HOROLOGY (strictly flush against walls, well behind marble tracks & automata)
  // ====================================================================================================================

  // Continuous brass guard bands with a dark return edge, cherry bed and ties.
  function run(pts, {spacing = 0.95, balls = [], bank = 0, hang = false} = {}) {
    marbleRuns.push(pts) // motion/land-machines.mjs rolls marbles along these
    const cv = new T.CatmullRomCurve3(pts.map(vec)),
      len = cv.getLength(),
      n = Math.ceil(len / 0.24)
    const points = cv.getSpacedPoints(n)
    // The high return carries oversized glass. Follow the local tangent for
    // both arches and brackets so each one wraps cleanly around the S bend.
    const bridge = bank !== 0
    const along = (u, offset, h) => {
      const p = cv.getPointAt(u),
        t = cv.getTangentAt(u)
      const lateral = new T.Vector3(-t.z, 0, t.x).normalize()
      return p.addScaledVector(lateral, offset).add(new T.Vector3(0, h + bank * offset * sin(PI * u), 0)).toArray()
    }
    if (bridge) {
      for (const side of [-1, 1]) {
        const rail = h => sample(n, u => along(u, 0.212 * side, h))
        line(rail(0.013), 0.037, gold, 6)
        line(rail(0.207), 0.026, hot, 6)
        for (let j = 0; j <= n; j += 2) {
          const p = h => along(j / n, 0.212 * side, h)
          rod(p(-0.063), p(0.21), 0.03, gold, 6)
          jewel(p(0.211), 0.042, hot)
        }
      }
      for (const [u, c] of balls) {
        if (u > 0.58) break
        const side = -0.214,
          span = 0.545 / len
        const crown = t => along(u + span * cos(PI * t), side, 0.205 + 0.318 * sin(PI * t))
        line(sample(14, crown), 0.028, gold, 6)
        const tip = crown(0.5)
        gem(tip, 0.075, 0.115, 0.075, hot)
        gem(plus(tip, [0.042, 0, 0]), 0.05, 0.076, 0.05, c)
        for (const t of [0, 1]) rod(crown(t), plus(crown(t), [0, -0.227, 0]), 0.038, gold)
      }
    }
    let prev
    for (let i = 0; i <= n; i++) {
      const p = points[i],
        t = cv.getTangentAt(i / n),
        lat = new T.Vector3(-t.z, 0, t.x).normalize(),
        k = bank * sin((i * PI) / n)
      const at = (x, h) => {
        const w = bridge ? x * 1.49 : x
        return [p.x + w * lat.x, p.y + h + w * k, p.z + w * lat.z]
      }
      if (i) {
        quad(prev(-0.143, 0), prev(0.143, 0), at(0.143, 0), at(-0.143, 0), '#b63336', 0.55, 0.91, 0.94, 0.61)
        if (bridge) quad(prev(-0.143, -0.086), prev(0.143, -0.086), at(0.143, -0.086), at(-0.143, -0.086), wine, 0.53, 0.76, 0.81, 0.56)
        for (const s of [-1, 1]) {
          for (const [x, y, w, c] of bridge
            ? [[0.143, 0, -0.086, wine]]
            : [[0.14, 0, -0.055, wine], [0.14, 0.008, -0.018, gold], [0.115, 0.1, -0.075, gold], [0.115, 0.122, -0.024, ivory]]) {
            quad(prev(x * s, y), prev(x * s, y + w), at(x * s, y + w), at(x * s, y), c, 1.14, 0.64, 0.76, 1.25)
          }
          if (!bridge) quad(prev(0.094 * s, 0.122), prev(0.134 * s, 0.122), at(0.134 * s, 0.122), at(0.094 * s, 0.122), hot)
        }
      }
      if (i % 2 === 0 || i === n) {
        rod(at(-0.154, -0.038), at(0.154, -0.038), bridge ? 0.049 : 0.034, gold)
        if (!bridge) for (const s of [-1, 1]) rod(at(0.116 * s, -0.05), at(0.116 * s, 0.122), 0.03, hot)
      }
      if (i % Math.round(spacing / 0.24) === 1) {
        if (bridge) {
          for (const d of [-1, 1]) {
            const start = at(0.142 * d, 0.21)
            rod(start, [start[0], 4.55, start[2]], 0.016, BR)
          }
        } else if (hang) {
          line(
            sample(8, u => at(0.215 * cos(PI * u), 0.035 + 0.381 * sin(PI * u))),
            0.022,
            hot,
          )
          // Forked stem: one brass trunk off the hoop crown splits into two arms that foot on a ceiling collar plate.
          const top = 4.655 - p.y,
            gap = top - 0.414
          if (gap > 0.7) {
            const J = at(0, 0.414 + gap * 0.42)
            rod(at(0, 0.414), J, 0.024, gold)
            for (const s of [-1, 1]) {
              const ceil = [p.x + s * (0.1 + gap * 0.1) * lat.x, 4.655, p.z + s * (0.1 + gap * 0.1) * lat.z]
              rod(J, ceil, 0.018, BR)
              gem(ceil, 0.07, 0.025, 0.07, hot)
              blade(J, plus(J, [s * lat.x * 0.27, 0.15, s * lat.z * 0.27]), 0.065, s < 0 ? '#9be34a' : '#2fc98f', [0, 1, 0])
            }
            jewel(J, 0.04, CORAL)
          } else {
            rod(at(0, 0.414), at(0, top), 0.022, gold)
            gem(at(0, top), 0.09, 0.025, 0.09, hot)
          }
          jewel(at(0, 0.415), 0.056, hot)
        } else if (p.x < -34.75) {
          rod(at(0, -0.025), [-35.4, p.y - 0.27, p.z], 0.021)
          rod(at(0, -0.025), [-35.4, p.y - 0.05, p.z], 0.027)
        }
      }
      prev = at
    }
    for (const [u, c, s] of balls) {
      const p = cv.getPointAt(u).toArray()
      const r = bridge && u < 0.58 ? 0.29 : 0.17
      orb(plus(p, [0, r, 0]), r, c, s)
    }
  }
  return {
    put,
    box,
    beam,
    sign,
    group,
    texLoader,
    loadTex,
    brassLip,
    TOP,
    metal,
    aura,
    tri,
    quad,
    lathe,
    line,
    rod,
    blade,
    gem,
    block,
    foot,
    hoop,
    face,
    dial,
    key,
    orb,
    bloom,
    wheel,
    escWheel,
    archPanel,
    brassKey,
    shadowPatch,
    CX,
    CZ,
    WX,
    NZ,
    jewel,
    ring,
    run,
    FL,
    PI,
    BR,
    BR2,
    TIM,
    TIM2,
    PLUM,
    PLUM2,
    TEAL,
    CORAL,
    CREAM,
    AMB,
    GLASS,
    Y,
    add,
    vec,
    qOrient: orientation,
    disc,
    TAU,
    ink,
    gold,
    hot,
    ivory,
    wine,
    jade,
    plus,
    polar,
    sample,
    foundry,
    glow,
    gearMat,
    gearLight,
    plane,
    shadow,
    marbleRuns,
  }
}
