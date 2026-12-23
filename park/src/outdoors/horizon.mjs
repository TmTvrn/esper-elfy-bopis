// Distant scenery is a single vertex-colored sky mesh. Four color bands,
// cloud banks and a folded ring of peaks share one draw and no textures.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'

export function buildHorizon() {
  const vertices = [],
    colors = [],
    kinds = [],
    palette = new Map()
  let kind = 0 // 0 sky, 1 cloud, 2 peak: park/sky.mjs paints each its own way
  function point(u, c) {
    if (!palette.has(c)) palette.set(c, new T.Color(c))
    const col = palette.get(c)
    vertices.push(...u)
    colors.push(col.r, col.g, col.b)
    kinds.push(kind)
  }
  const tri = (a, b, c, x, y = x, z = x) => {
    point(a, x)
    point(b, y)
    point(c, z)
  }
  const TAU = 2 * Math.PI
  const polar = (a, d, y) => [Math.sin(a) * d, y, -28 + Math.cos(a) * d]
  const rings = [
    [415, -190, '#f7d3a1'],
    [442, 22, '#ffebbd'],
    [421, 92, '#82d7f5'],
    [354, 222, '#4d96ec'],
    [211, 360, '#4460c3'],
    [0, 412, '#4848ae'],
  ]
  for (let j = 0; j < rings.length - 1; j++) {
    const [d, y, lo] = rings[j],
      [r, h, hi] = rings[j + 1]
    for (let i = 0; i < 48; i++) {
      const a = (TAU * i) / 48,
        b = (TAU * (i + 1)) / 48
      tri(polar(a, d, y), polar(b, d, y), polar(b, r, h), lo, lo, hi)
      if (r) tri(polar(a, d, y), polar(b, r, h), polar(a, r, h), lo, hi, hi)
    }
  }
  // Shallow banks of pink vapour split into paired facets as they approach
  // the backs of the peaks, with blue-violet undersides for the afternoon.
  kind = 1
  for (let k = 0; k < 23; k++) {
    const a = k * 0.273 + 0.1 * Math.sin(k),
      y = 66 + 44 * Math.cos(2.21 * k),
      width = 0.042 + 0.021 * Math.sin(k * 1.7)
    for (let j = 0; j < 5; j++) {
      const u = a + (j - 2) * width * 1.06,
        h = (10 + 8 * Math.sin(k * 3 + j)) * (j === 2 ? 1.64 : 1)
      const d = 362 - j * 2
      const left = polar(u - width * 1.66, d, y),
        right = polar(u + width * 1.64, d, y)
      const p = polar(u - 0.6 * width, d, y + 0.64 * h),
        q = polar(u + 0.24 * width, d, y + h)
      const m = polar(u, d - 3, y + h * 0.15)
      tri(left, p, m, '#ffe3d1', '#fff3da', '#ffdfd5')
      tri(m, p, q, '#ffedde', '#fff1cc', '#fff5df')
      tri(m, q, right, '#ffdfdc', '#fff2cf', '#fff7f1')
      tri(left, m, right, '#fae3e4', '#ffbed7', '#f6d7dd')
      tri(left, polar(u, d, y - h * 0.3), right, '#ffdeed', '#bdbae5', '#fed5df')
    }
  }
  kind = 2
  for (let layer = 0; layer < 2; layer++) {
    const n = layer ? 48 : 37,
      r = layer ? 284 : 327
    for (let i = 0; i < n; i++) {
      const t = (i * TAU) / n,
        s = TAU / n
      const h = (layer ? 41 : 70) + (layer ? 19 : 41) * Math.cos(i * 2.176 + layer) + 8 * Math.sin(i * 0.63)
      const base = polar(t, r, -22),
        end = polar(t + 1.95 * s, r, -22)
      const tip = polar(t + s * 0.87, r, h),
        fork = polar(t + s * 0.98, r - 7, h * 0.6)
      const foot = polar(t + 0.91 * s, r - 2, -22)
      const cool = layer ? '#4d6299' : '#8476ad',
        light = layer ? '#ce889b' : '#ffb69a'
      tri(base, tip, fork, '#9aa8ba', light, light)
      tri(base, fork, foot, '#93b1cd', cool, '#7fa4bd')
      tri(fork, tip, end, cool, light, '#8fa8c7')
      tri(foot, fork, end, '#7b9cbe', cool, '#91bbc5')
      if (!layer && h > 79) {
        const p = polar(t + 0.72 * s, r - 1, h * 0.78),
          q = polar(t + 1.04 * s, r - 1, h * 0.78)
        tri(p, tip, polar(t + 0.94 * s, r - 6, h * 0.68), '#ffb799', '#fff7dc', '#fff0c6')
        tri(tip, q, polar(t + 0.94 * s, r - 6, h * 0.68), '#fff7dc', '#ffeab6', '#ffce90')
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('kind', new T.Float32BufferAttribute(kinds, 1))
  const material = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, fog: false})
  const sky = new T.Mesh(geometry, material)
  sky.name = 'The far side of the ridge'
  sky.renderOrder = 5
  ctx.group('Site').add(sky)
  return sky
}
