// Fitted surfaces from Local Astra's NB3 worlds. Coordinates are metres in plan.
// Each fabric or mineral is one opaque batch. Keep the stock and signs independent.
import * as T from 'three'
import {ctx, cos, sin, V} from '../core/scene-context.mjs'
import checks from '../../assets/materials/painted-worlds/02-06-256.webp?inline'
import clinker from '../../assets/materials/painted-worlds/02-09-256.webp?inline'
import paisley from '../../assets/materials/painted-worlds/03-05-256.webp?inline'
import chevrons from '../../assets/materials/painted-worlds/03-07-256.webp?inline'
import {tau} from '../core/math.mjs'

const surfaces = []
// Short square brass strips use the existing instanced boxes. A round post
// for every fold would spend four times the triangles at this distance.
const up = new T.Vector3(0, 1, 0)

function beam(a, b, r, color) {
  const axis = V(...b).sub(V(...a)),
    length = axis.length()
  const rot = new T.Quaternion().setFromUnitVectors(up, axis.normalize())
  ctx.put('box', ...a.map((x, i) => (x + b[i]) * 0.5), r * 2, length, r * 2, color, rot)
}
const brass = '#ec9d36',
  cream = '#fff3a6',
  plum = '#471635',
  cyan = '#66efff',
  blue = '#273590'

function skin(name, src, repeatU = false) {
  const pos = [],
    uv = [],
    rgb = [],
    idx = []
  // Use the same vertex-lit look as the adjacent enamel. RGB gains are linear.
  function quad(points, u0, v0, u1, v1, gains) {
    const i = pos.length / 3
    for (let j = 0; j < 4; j++) {
      const [x, y, z] = points[j],
        g = gains[j]
      pos.push(x, y, -z)
      rgb.push(g, g, g)
    }
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1)
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function finish(group) {
    const geo = new T.BufferGeometry()
    for (const [attr, data, size] of [['position', pos, 3], ['color', rgb, 3], ['uv', uv, 2]])
      geo.setAttribute(attr, new T.Float32BufferAttribute(data, size))
    geo.setIndex(idx)
    const map = new T.TextureLoader().load(src, () => globalThis.study?.draw())
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = repeatU ? T.RepeatWrapping : T.ClampToEdgeWrapping
    map.anisotropy = 2
    const mat = new T.MeshBasicMaterial({map, vertexColors: true, side: T.DoubleSide})
    const mesh = new T.Mesh(geo, mat)
    mesh.name = name
    ctx.groups[group].add(mesh)
    surfaces.push(mat)
  }
  return {quad, finish}
}

// The generated checker has irregular outer half tiles. Frame each square
// with a metal mullion and sample a single continuous window within it.
function pantry() {
  const {box, put} = ctx
  ctx.group('details1')
  const tile = skin('Pantry Row · blossom tile and market hood', checks)
  const floor = 6.08
  for (const x of [-17.959, -25.441]) {
    const side = x > -20 ? 1 : -1
    for (const [h, b] of [[0.345, 0.808], [0.889, 1.381], [1.46, 1.743]]) {
      const pt = (z, y) => [x, floor + y, 16.25 + z]
      tile.quad([pt(-0.243, h), pt(0.243, h), pt(0.243, b), pt(-0.243, b)], 0.11, 0.12, 0.89, 0.12 + (b - h) * 1.5, [0.48, 0.78, 1, 0.7])
      for (const z of [-0.25, 0.25]) box(x, floor + (b + h) / 2, 16.25 + z, 0.017, b - h, 0.018, brass)
      for (const y of [b, h]) box(x + side * 0.005, floor + y, 16.25, 0.014, 0.012, 0.51, cream)
    }
  }
  // The cookie and drinks cabinets sit side by side. A folded awning
  // springs from the existing header posts, high enough for both aisles.
  const x0 = -26,
    pitch = 8.3 / 9
  const p = (i, t) => [x0 + pitch * i, 9.08 + 0.54 * cos(t * 1.32), 15.85 + 0.99 * sin(t * 1.32)]
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 6; j++) {
      const a = j / 6,
        b = (j + 1) / 6
      tile.quad([p(i, a), p(i + 1, a), p(i + 1, b), p(i, b)], 0.07, 0.08 + 0.82 * a, 0.93, 0.08 + 0.82 * b, [
        0.77,
        0.96,
        0.9 - 0.46 * b,
        0.66 - 0.3 * b,
      ])
    }
    for (let j = 0; j < 8; j++) {
      const hem = (t, k) => [x0 + pitch * (i + t), p(i, 1)[1] - k * (0.095 + 0.135 * sin(t * Math.PI)), p(i, 1)[2] + k * 0.035]
      const a = j / 8,
        b = (j + 1) / 8
      tile.quad([hem(a, 1), hem(b, 1), hem(b, 0), hem(a, 0)], 0.07 + 0.86 * a, 0.1, 0.07 + 0.86 * b, 0.31, [0.74, 0.78, 1, 1])
      beam(hem(a, 1), hem(b, 1), 0.012, brass)
    }
    put('stone', ...p(i + 0.5, 1), 0.055, 0.064, 0.055, cream, 0, 0, 0, true)
  }
  for (let i = 0; i <= 9; i++) for (let j = 0; j < 6; j++) beam(p(i, j / 6), p(i, (j + 1) / 6), 0.018, brass)
  for (const x of [x0, -22.3, -17.7]) {
    beam([x, 9.08, 15.85], [x, 9.62, 15.85], 0.026, plum)
    beam([x, 9.08, 15.85], [x, p(0, 1)[1], p(0, 1)[2]], 0.019, brass)
  }
  tile.finish('details1')
}

function scent() {
  const {put} = ctx
  ctx.group('blends2')
  const velvet = skin('Bohemian Blends · paisley theatre fans', paisley)
  // Bracket the lettering at x=33 +/- 2.05 and keep the testers visible.
  for (const s of [-1, 1]) {
    const anchor = [33 + s * 2.06, 15.86, 28.855]
    const petal = (i, t) => {
      const a = -0.12 + i * 1.85
      return [
        anchor[0] + s * t * 1.16 * sin(a),
        anchor[1] + t * (1.31 + 0.09 * sin(i * 12)) * cos(a),
        anchor[2] - 0.094 * t * (1 + cos(12 * i * Math.PI)),
      ]
    }
    for (let j = 0; j < 24; j++) {
      const a = j / 24,
        b = (j + 1) / 24
      const g = k => 1.03 + 0.61 * cos(12 * k * Math.PI)
      velvet.quad([petal(a, 0.08), petal(b, 0.08), petal(b, 1), petal(a, 1)], a, 0.04, b, 0.94, [0.36, 0.36, g(b), g(a)])
      beam(petal(a, 1), petal(b, 1), 0.021, brass)
      if (j % 4 === 0) beam(anchor, petal(a, 1), 0.016, brass)
    }
    beam(anchor, petal(1, 1), 0.02, brass)
    put('stone', ...anchor, 0.175, 0.17, 0.12, brass)
    put('stone', anchor[0], anchor[1], anchor[2] - 0.086, 0.115, 0.123, 0.08, '#ea4277', 0, 0, 0, true)
    // Twin hanging tails, angled away from the perfume counter sightlines.
    for (let j = 0; j < 2; j++) {
      const edge = (u, t) => [
        anchor[0] + s * (u * (0.075 + 0.115 * t) + t * (0.23 + j * 0.48)),
        anchor[1] - (1.02 - j * 0.23) * t + 0.095 * Math.abs(u) * t,
        28.83 - 0.15 * sin(Math.PI * t) - 0.043 * u,
      ]
      for (const k of [-1, 1]) {
        for (let m = 0; m < 6; m++) {
          const a = m / 6,
            b = (m + 1) / 6
          velvet.quad([edge(0, a), edge(k, a), edge(k, b), edge(0, b)], 0.5, a, 0.5 + k * 0.23, b, [1.1, 0.5, 0.48, 1])
          beam(edge(k, a), edge(k, b), 0.009, brass)
        }
        beam(edge(k, 1), edge(0, 1), 0.016, brass)
      }
    }
  }
  velvet.finish('blends2')
}

function relay() {
  const {box, put} = ctx
  ctx.group('toys40')
  const race = skin('Relay Works · slotted track and hoist cheeks', chevrons, true)
  // Wrapped hoist cheeks on the two sides of the visor. Keep all four
  // suspension bearings in front of the pattern and the display face clear.
  for (const s of [-1, 1]) {
    const station = (d, y) => [-12 + s * d, y, 74.727]
    for (const [u, v] of [[1, 2.15], [2.46, 3.25], [3.55, 4.8]]) {
      race.quad([station(u, 5.07), station(v, 5.07), station(v, 5.24), station(u, 5.24)], 0, 0.31, (v - u) / 0.86, 0.51, [0.62, 0.78, 1, 1])
      for (const h of [5.055, 5.25]) beam(station(u, h), station(v, h), 0.014, cyan)
    }
    // A pair of suspended magnetic pickup heads flank the suspended rover.
    // Their short coils hang from the existing bridge, above the display.
    const hub = -12 + s * 3.42,
      z = 74.8
    box(hub, 4.96, z, 0.54, 0.13, 0.5, blue)
    const p = t => [hub + 0.172 * cos(t * 3 * tau), 4.94 - t * 0.72, z + 0.172 * sin(t * 3 * tau)]
    for (let j = 0; j < 30; j++) beam(p(j / 30), p((j + 1) / 30), 0.034, j % 10 < 5 ? brass : cream)
    box(hub, 4.58, z, 0.105, 0.74, 0.11, blue)
    for (const [y, r, h, c] of [[4.27, 0.19, 0.18, blue], [4.16, 0.28, 0.16, '#ed445f'], [4.06, 0.24, 0.066, cyan]])
      put('post', hub, y, z, r, h, r, c, 0, 0, 0, c === cyan)
    for (const k of [-1, 1]) {
      const elbow = [hub + k * 0.364, 3.92, z]
      beam([hub + k * 0.17, 4.16, z], elbow, 0.065, blue)
      beam(elbow, [hub + k * 0.253, 3.71, z], 0.054, brass)
      put('stone', ...elbow, 0.095, 0.095, 0.105, cream)
    }
    // Deep folded corner caps on the stock island, with a faceted beacon
    // over each end. The open centre still gives a view of the model kits.
    const x = -12 + s * 2.99
    const cheek = (u, y) => [x + s * (0.025 + 0.115 * sin(Math.PI * u)), y, 75.59 + 0.82 * u]
    for (const [a, b] of [[0.23, 1.15], [1.28, 1.58]]) {
      for (let j = 0; j < 6; j++) {
        const u = j / 6,
          v = (j + 1) / 6
        race.quad([cheek(u, a), cheek(v, a), cheek(v, b), cheek(u, b)], u, 0.04, v, 0.04 + (b - a), [0.57, 0.86, 0.92, 0.75])
        for (const h of [a, b]) beam(cheek(u, h), cheek(v, h), 0.018, blue)
      }
    }
    for (const h of [0.23, 1.15, 1.58]) put('stone', x + s * 0.14, h, 76, 0.042, 0.052, 0.054, cyan, 0, 0, 0, true)
    const end = x - s * 0.105
    box(end, 1.786, 75.99, 0.236, 0.16, 0.734, blue)
    for (let j = 0; j < 3; j++) put('box', end, 1.91, 75.75 + 0.232 * j, 0.169, 0.114, 0.175, j === 1 ? cream : cyan, 0, 0, 0, true)
  }
  // Inset stripes inside the two controller uprights with recessed bolts.
  for (const s of [-1, 1]) {
    const x = -14 + s * 1.881
    const pt = (d, y) => [x + s * 0.109, y, 72.143 + d]
    race.quad([pt(-0.15, 1.06), pt(0.15, 1.06), pt(0.15, 1.8), pt(-0.15, 1.8)], 0.2, 0.04, 0.56, 0.93, [0.7, 0.94, 1, 0.8])
    for (const y of [1.06, 1.8]) {
      beam(pt(-0.158, y), pt(0.158, y), 0.02, blue)
      for (const k of [-1, 1]) put('stone', ...pt(k * 0.13, y), 0.031, 0.029, 0.029, cream)
    }
  }
  // Wide racing stripe between the light bars on the lower kickplate.
  const z = 75.536
  race.quad([[-14.9, 0.118, z], [-9.1, 0.118, z], [-9.1, 0.21, z], [-14.9, 0.21, z]], 0, 0.55, 5, 0.63, [0.44, 0.49, 0.82, 0.7])
  race.finish('toys40')
}

// Called from Ember Peak's mesh builder so the clinker replaces the original
// faces exactly. Unwrap each column by angle, with the wrap in a lava seam.
export function basaltSkin() {
  const mat = skin('Ember Peak · clinker shoulders', clinker, true)
  return {
    course(points, k, count, gain) {
      const u = ((k + 0.18) / count) * 7
      const v = p => p[1] / 3.5 + 0.04
      const toWorld = ([x, y, z]) => [x, y + 12.08, z]
      mat.quad(points.map(toWorld), u, v(points[0]), u + (7 * 0.59) / count, v(points[2]), [gain * 0.62, gain * 0.86, gain * 1.24, gain])
    },
    column(bottom, mid, top, seed) {
      const up = l => l.map(([x, y, z]) => [x, y + 12.08, z])
      bottom = up(bottom)
      mid = up(mid)
      top = up(top)
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6,
          u = i / 6 + seed * 0.23,
          k = 0.84 + 0.43 * sin((tau * (i + 0.4)) / 6)
        mat.quad([bottom[i], bottom[j], mid[j], mid[i]], u, 0.01, u + 1 / 6, 0.63, [0.31, 0.44, k, k])
        mat.quad([mid[i], mid[j], top[j], top[i]], u, 0.63, u + 1 / 6, 0.82, [k, k, k * 1.7, k * 1.35])
      }
    },
    finish() {
      mat.finish('volcano2')
    },
  }
}

export function buildFittedFabrics() {
  pantry()
  scent()
  relay()
}

export function surfaceLighting(night) {
  for (const mat of surfaces) mat.color.set(night ? '#afa7c9' : '#ffffff')
}
