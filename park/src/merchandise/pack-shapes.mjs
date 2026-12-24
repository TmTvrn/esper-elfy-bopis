// Twenty-six pack shapes for the shelf fill, plus the dim carton that stands behind a front pack.
// Every shape fills a unit cell: x -0.5..0.5, y 0..1, z -0.5..0.5 with the printed front at +z.
// Attributes: position, normal, front (print uv) and paint (r,g,b,mode).
//   mode 0 product ground colour x r | 1 printed front | 2 fixed linear colour | 3 ground colour washed pale
import * as T from 'three'
const lin = h => new T.Color(h).toArray()
const PRINT = [0, 0, 0, 1],
  PALE = [0, 0, 0, 3],
  tint = (k = 1) => [k, 0, 0, 0],
  fix = h => [...lin(h), 2]
const INK = fix('#1d1834'),
  CREAM = fix('#f6ecd2'),
  METAL = fix('#c9ced8'),
  BRASS = fix('#e8b864'),
  DARK = fix('#251d3c'),
  KRAFT = fix('#b98d5c')

function maker() {
  const pos = [],
    uv = [],
    paint = []
  // front uv is the planar projection of the whole cell, so chamfers and bulges carry the print round the edge
  // A print on the far side is turned over, so a bottle or a can reads properly from behind too.
  const back = (a, b, c) => {
    const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
      ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
      nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    return nz < -0.2 * Math.hypot(nx, ny, nz)
  }
  const tri = (a, b, c, p, map) => {
    const over = p[3] === 1 && back(a, b, c)
    for (const v of [a, b, c]) {
      pos.push(...v)
      const m = map ? map(v) : [v[0] + 0.5, v[1]]
      uv.push(over ? 1 - m[0] : m[0], m[1])
      paint.push(...p)
    }
  }
  const quad = (a, b, c, d, p, map) => {
    tri(a, b, c, p, map)
    tri(a, c, d, p, map)
  }
  // plain box; faces: f front, b back, s sides, t top, u under. null leaves a face off.
  function box(x0, x1, y0, y1, z0, z1, f, s = f, t = s, b = s, u = s, map) {
    if (f) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], f, map)
    if (b) quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], b, map)
    if (s) {
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], s, map)
      quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], s, map)
    }
    if (t) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], t, map)
    if (u) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], u, map)
  }
  // chamfered carton, 44 triangles: six faces, twelve folded edges, eight corners
  function chamfer(x0, x1, y0, y1, z0, z1, cx, cy, cz, f = PRINT, s = tint(0.82), t = tint(1.04), map) {
    const P = (i, j, k, ax) => {
      // corner (i,j,k in 0/1) pulled in along the two axes other than ax
      const x = i ? x1 : x0,
        y = j ? y1 : y0,
        z = k ? z1 : z0,
        dx = i ? -cx : cx,
        dy = j ? -cy : cy,
        dz = k ? -cz : cz
      return ax === 'x' ? [x, y + dy, z + dz] : ax === 'y' ? [x + dx, y, z + dz] : [x + dx, y + dy, z]
    }
    const face = (ax, side, p) => {
      const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => (ax === 'x' ? P(side, a, b, 'x') : ax === 'y' ? P(a, side, b, 'y') : P(a, b, side, 'z')))
      quad(...c, p, map)
    }
    face('z', 1, f)
    face('z', 0, s)
    face('x', 0, s)
    face('x', 1, s)
    face('y', 1, t)
    face('y', 0, s)
    for (const k of [0, 1]) {
      // edges round front and back
      const p = k ? f : s
      for (const i of [0, 1]) quad(P(i, 0, k, 'z'), P(i, 1, k, 'z'), P(i, 1, k, 'x'), P(i, 0, k, 'x'), p, map)
      for (const j of [0, 1]) quad(P(0, j, k, 'z'), P(1, j, k, 'z'), P(1, j, k, 'y'), P(0, j, k, 'y'), p, map)
    }
    for (const i of [0, 1]) for (const j of [0, 1]) quad(P(i, j, 0, 'x'), P(i, j, 1, 'x'), P(i, j, 1, 'y'), P(i, j, 0, 'y'), j ? t : s, map)
    for (const i of [0, 1])
      for (const j of [0, 1]) for (const k of [0, 1]) tri(P(i, j, k, 'x'), P(i, j, k, 'y'), P(i, j, k, 'z'), k ? f : s, map)
  }
  // turned body: profile [[radius,y],...], n sides, one paint per band
  // A round pack shows its whole picture on the band that is painted PRINT, narrowed as much as the band is low,
  // so the front facet keeps the name in one piece and the sides carry the edges round.
  function lathe(prof, n, paints, {top = null, bottom = null, sz = 1} = {}) {
    const band = prof.filter((_, k) => paints[k] === PRINT || paints[k - 1] === PRINT).map(q => q[1]),
      low = band.length ? Math.min(...band) : 0,
      high = band.length ? Math.max(...band) - low : 1,
      wide = v => Math.hypot(v[0], v[2] / sz) || 1, // a tapered tub keeps its picture straight
      side = Math.max(0.57 / high, n === 6 ? 0.9 : 0),
      map = v => [0.5 + (v[0] * side) / wide(v), (v[1] - low) / high]
    const at = ([r, y], i) => {
      const a = ((i + 0.5) / n) * Math.PI * 2
      return [r * Math.sin(a), y, r * Math.cos(a) * sz]
    }
    for (let k = 0; k < prof.length - 1; k++)
      for (let i = 0; i < n; i++) {
        const a = at(prof[k], i),
          b = at(prof[k], i + 1),
          c = at(prof[k + 1], i + 1),
          d = at(prof[k + 1], i)
        if (prof[k + 1][0] === 0) tri(a, b, c, paints[k], map)
        else quad(a, b, c, d, paints[k], map)
      }
    for (const [ring, p] of [[prof[prof.length - 1], top], [prof[0], bottom]])
      if (p) for (let i = 1; i < n - 1; i++) tri(at(ring, 0), at(ring, i), at(ring, i + 1), p, map)
  }
  // loft of six-sided lens sections [y, half width, half depth]: bags and pouches
  function loft(rings, paints, cap) {
    const map = v => [0.5 + v[0] * 1.24, v[1]] // keeps the name on the broad front facet
    const ring = ([y, w, d]) => [[-w, y, 0], [-w * 0.72, y, d], [w * 0.72, y, d], [w, y, 0], [w * 0.72, y, -d], [-w * 0.72, y, -d]]
    for (let k = 0; k < rings.length - 1; k++) {
      const a = ring(rings[k]),
        b = ring(rings[k + 1])
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6
        quad(a[i], a[j], b[j], b[i], i < 3 ? paints[k] : tint(0.7), map)
      }
    }
    const c = ring(rings[0])
    for (let i = 1; i < 5; i++) tri(c[0], c[i], c[i + 1], cap)
  }
  // a prism standing in the front plane (axis z) from an outline in x,y
  function slab(pts, z0, z1, f, side, b = side, map) {
    for (let i = 1; i < pts.length - 1; i++) {
      tri([...pts[0], z1], [...pts[i], z1], [...pts[i + 1], z1], f, map)
      if (b) tri([...pts[0], z0], [...pts[i + 1], z0], [...pts[i], z0], b, map)
    }
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]
      quad([...p, z0], [...q, z0], [...q, z1], [...p, z1], side, map)
    })
  }
  const gem = (cx, cy, cz, rx, ry, rz, p) => {
    // octahedron
    const X = [[cx - rx, cy, cz], [cx, cy, cz + rz], [cx + rx, cy, cz], [cx, cy, cz - rz]]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      tri(X[i], X[j], [cx, cy + ry, cz], p)
      tri(X[j], X[i], [cx, cy - ry, cz], p)
    }
  }
  const done = () => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('front', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('paint', new T.Float32BufferAttribute(paint, 4))
    g.computeVertexNormals()
    return g
  }
  return {tri, quad, box, chamfer, lathe, loft, slab, gem, done}
}
const oct = (cx, cy, rx, ry, n = 8) =>
  Array.from({length: n}, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2
    return [cx + rx * Math.sin(a), cy - ry * Math.cos(a)]
  })

const CARD = v => [v[0] + 0.5, v[1] / 0.93] // the whole print on a card that ends below its hanging tab
const BUILD = {
  carton: m => m.chamfer(-0.5, 0.5, 0, 1, -0.5, 0.5, 0.035, 0.028, 0.08),
  tall: m => {
    m.chamfer(-0.5, 0.5, 0, 0.94, -0.5, 0.5, 0.05, 0.02, 0.08)
    m.quad([-0.4, 0.94, 0.42], [0.4, 0.94, 0.42], [0.3, 1, 0.3], [-0.3, 1, 0.3], tint(1.1))
    m.quad([-0.3, 1, 0.3], [0.3, 1, 0.3], [0.4, 0.94, -0.3], [-0.4, 0.94, -0.3], tint(0.9))
  },
  gamebox: m => {
    m.box(-0.47, 0.47, 0, 0.97, -0.5, 0.12, null, tint(0.45))
    m.chamfer(-0.5, 0.5, 0.0, 1, 0.05, 0.5, 0.025, 0.022, 0.1, PRINT, tint(0.95), tint(1.15))
  },
  window: m => m.chamfer(-0.5, 0.5, 0, 1, -0.5, 0.5, 0.035, 0.028, 0.08),
  blister: m => {
    // the card stands at the front; the clear cover is only a low rim at the edge, so the picture stays open
    m.box(-0.5, 0.5, 0, 0.93, -0.02, 0.2, PRINT, tint(0.8), tint(0.8), tint(0.8), tint(0.8), CARD)
    m.slab([[-0.2, 0.93], [0.2, 0.93], [0.13, 1], [-0.13, 1]], -0.02, 0.2, tint(1), tint(0.8), null)
    m.quad([-0.06, 0.945, 0.21], [0.06, 0.945, 0.21], [0.06, 0.975, 0.21], [-0.06, 0.975, 0.21], INK)
    for (const [x0, x1, y0, y1] of [[-0.49, -0.47, 0.01, 0.92], [0.47, 0.49, 0.01, 0.92], [-0.49, 0.49, 0.905, 0.92]])
      m.box(x0, x1, y0, y1, 0.2, 0.3, METAL, METAL, METAL, null, null)
  },
  card: m => {
    m.box(-0.5, 0.5, 0, 0.95, -0.5, 0.5, PRINT, tint(0.85))
    m.box(-0.14, 0.14, 0.95, 1, -0.5, 0.3, tint(1), tint(0.8), tint(1), null, null)
  },
  tube: m =>
    m.lathe(
      [[0.5, 0], [0.5, 0.07], [0.47, 0.075], [0.47, 0.93], [0.5, 0.93], [0.5, 1]],
      8,
      [METAL, METAL, PRINT, METAL, METAL],
      {top: METAL},
    ),
  headerbag: m => {
    m.loft(
      [[0, 0.44, 0.04], [0.1, 0.49, 0.34], [0.45, 0.5, 0.5], [0.72, 0.47, 0.28], [0.8, 0.45, 0.04]],
      [PRINT, PRINT, PRINT, PRINT],
      tint(0.7),
    )
    m.box(-0.46, 0.46, 0.8, 1, -0.07, 0.07, PRINT, tint(0.9), tint(1), tint(0.8), null, v => [v[0] + 0.5, v[1]])
    m.quad([-0.07, 0.965, 0.08], [0.07, 0.965, 0.08], [0.07, 0.99, 0.08], [-0.07, 0.99, 0.08], INK)
  },
  pouch: m => {
    m.loft(
      [[0, 0.47, 0.44], [0.09, 0.5, 0.5], [0.55, 0.46, 0.3], [0.88, 0.48, 0.05], [1, 0.5, 0.03]],
      [PRINT, PRINT, PRINT, tint(1.1)],
      tint(0.6),
    )
    m.quad([-0.46, 0.9, 0.07], [0.46, 0.9, 0.07], [0.46, 0.925, 0.07], [-0.46, 0.925, 0.07], CREAM)
  },
  jar: m =>
    m.lathe([[0.5, 0], [0.5, 0.72], [0.36, 0.8], [0.44, 0.81], [0.44, 1]], 8, [PRINT, METAL, BRASS, BRASS], {top: BRASS}),
  bottle: m =>
    m.lathe(
      [[0.45, 0], [0.5, 0.04], [0.5, 0.68], [0.21, 0.83], [0.18, 0.91], [0.24, 0.915], [0.22, 1]],
      6,
      [tint(0.8), PRINT, tint(1.1), PALE, INK, INK],
      {top: INK},
    ),
  can: m => {
    m.lathe([[0.43, 0], [0.5, 0.04], [0.5, 0.95], [0.43, 0.985], [0.43, 1]], 8, [METAL, PRINT, METAL, METAL], {top: METAL})
    m.box(-0.1, 0.1, 1, 1.015, -0.05, 0.18, null, null, INK, null, null)
  },
  tin: m => {
    const o = (k, c) => [
      [-k + c, 0.5 - k],
      [k - c, 0.5 - k],
      [k, 0.5 - k + c],
      [k, 0.5 + k - c],
      [k - c, 0.5 + k],
      [-k + c, 0.5 + k],
      [-k, 0.5 + k - c],
      [-k, 0.5 - k + c],
    ]
    m.slab(o(0.5, 0.09), -0.5, 0.38, METAL, tint(0.85), tint(0.6))
    m.slab(o(0.47, 0.08), 0.38, 0.5, PRINT, METAL, null)
  },
  book: m => {
    m.box(-0.5, 0.5, 0, 1, 0.3, 0.5, PRINT, tint(0.9))
    m.box(-0.5, 0.5, 0, 1, -0.5, -0.3, tint(0.7), tint(0.7))
    m.box(-0.5, -0.42, 0, 1, -0.3, 0.3, tint(0.85), tint(0.85), tint(0.85), null, null)
    m.box(-0.42, 0.46, 0.025, 0.975, -0.3, 0.3, null, CREAM, CREAM, null, CREAM)
  },
  plush: m => m.chamfer(-0.5, 0.5, 0, 1, -0.5, 0.5, 0.05, 0.04, 0.1),
  bucket: m => {
    m.lathe([[0.38, 0], [0.47, 0.72], [0.5, 0.72], [0.5, 0.78]], 6, [PRINT, METAL, METAL], {bottom: tint(0.6)})
    m.lathe([[0.47, 0.74], [0, 0.74]], 6, [DARK])
    m.gem(-0.18, 0.8, 0.1, 0.16, 0.12, 0.16, fix('#ffb53d'))
    m.gem(0.17, 0.82, -0.02, 0.14, 0.15, 0.14, fix('#46d6c8'))
    m.gem(0, 0.78, 0.24, 0.13, 0.1, 0.13, fix('#f2607f'))
    for (const [x0, x1, y0, y1] of [[-0.5, -0.44, 0.74, 0.97], [0.44, 0.5, 0.74, 0.97], [-0.5, 0.5, 0.95, 1]])
      m.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], METAL)
  },
  wheel: m => {
    m.slab(oct(0, 0.54, 0.5, 0.46, 12), -0.3, 0.3, PRINT, tint(0.75), tint(0.6))
    m.slab(oct(0, 0.54, 0.13, 0.12, 6), 0.3, 0.5, BRASS, METAL, null)
    m.box(-0.34, 0.34, 0, 0.14, -0.5, 0.5, tint(0.9), tint(0.7), tint(1.1), null, null)
  },
  drum: m =>
    m.lathe(
      [[0.5, 0], [0.5, 0.08], [0.47, 0.085], [0.47, 0.84], [0.5, 0.845], [0.5, 0.95]],
      8,
      [BRASS, BRASS, PRINT, BRASS, tint(1.1)],
      {top: tint(1.2)},
    ),
  hex: m =>
    m.lathe([[0.54, 0], [0.54, 0.8], [0.4, 0.88], [0, 1]], 6, [PRINT, tint(1.15), BRASS], {bottom: tint(0.6)}),
  gable: m => {
    m.chamfer(-0.5, 0.5, 0, 0.76, -0.5, 0.5, 0.06, 0.02, 0.06)
    m.quad([-0.5, 0.76, 0.5], [0.5, 0.76, 0.5], [0.5, 0.93, 0], [-0.5, 0.93, 0], PRINT, v => [v[0] + 0.5, v[1]])
    m.quad([0.5, 0.76, -0.5], [-0.5, 0.76, -0.5], [-0.5, 0.93, 0], [0.5, 0.93, 0], tint(0.9))
    for (const s of [-0.5, 0.5]) m.tri([s, 0.76, 0.5], [s, 0.76, -0.5], [s, 0.93, 0], tint(0.75))
    m.box(-0.5, 0.5, 0.92, 1, -0.04, 0.04, PALE, PALE)
  },
  // a flat gift box: a raised rim round the picture and its black pull tab, nothing in front of the art
  clam: m => {
    m.chamfer(-0.5, 0.5, 0, 1, -0.5, 0.2, 0.035, 0.028, 0.08)
    for (const [x0, x1, y0, y1] of [
      [-0.235, 0.23, 0.372, 0.392],
      [-0.235, 0.23, 0.91, 0.93],
      [-0.235, -0.215, 0.392, 0.91],
      [0.21, 0.23, 0.392, 0.91],
    ])
      m.box(x0, x1, y0, y1, 0.2, 0.44, METAL, METAL, METAL, METAL, null)
    m.box(0.135, 0.21, 0.65, 0.693, 0.2, 0.5, INK, INK, INK, INK, null)
  },
  garment: m => {
    const o = [
      [-0.2, 0.84],
      [0, 0.79],
      [0.2, 0.84],
      [0.5, 0.66],
      [0.4, 0.5],
      [0.31, 0.57],
      [0.35, 0.02],
      [-0.35, 0.02],
      [-0.31, 0.57],
      [-0.4, 0.5],
      [-0.5, 0.66],
    ]
    // outline is concave: front and back are built from a centre fan
    for (const [z, p] of [[0.35, tint(1)], [-0.35, tint(0.7)]])
      o.forEach((a, i) => m.tri([0, 0.45, z], [...a, z], [...o[(i + 1) % o.length], z], p))
    o.forEach((a, i) => {
      const b = o[(i + 1) % o.length]
      m.quad([...a, -0.35], [...b, -0.35], [...b, 0.35], [...a, 0.35], tint(0.82))
    })
    m.box(-0.34, 0.34, 0.84, 0.865, -0.15, 0.15, KRAFT, KRAFT, KRAFT, null, null)
    m.box(-0.018, 0.018, 0.865, 1, -0.1, 0.1, METAL, METAL, METAL, null, null)
    m.box(-0.19, 0.19, 0.2, 0.6, 0.35, 0.5, PRINT, CREAM, CREAM, null, null, v => [(v[0] + 0.19) / 0.38, (v[1] - 0.2) / 0.4])
  },
  // a backpack on its own feet: a soft body, a lid over the top, a pocket with the print on it, straps back and front
  backpack: m => {
    m.loft(
      [[0, 0.37, 0.24], [0.06, 0.43, 0.33], [0.48, 0.42, 0.36], [0.74, 0.38, 0.3], [0.86, 0.27, 0.16]],
      [tint(0.9), tint(1), tint(1), tint(1)],
      tint(0.6),
    )
    m.loft(
      [[0.62, 0.4, 0.4], [0.66, 0.43, 0.42], [0.8, 0.4, 0.36], [0.9, 0.25, 0.16]],
      [tint(0.62), tint(0.7), tint(0.74)],
      tint(0.5),
    ) // the lid
    m.chamfer(-0.31, 0.31, 0.07, 0.5, 0.3, 0.5, 0.05, 0.035, 0.05, PRINT, tint(0.8), tint(1.1), v => [
      (v[0] + 0.31) / 0.62,
      (v[1] - 0.07) / 0.43,
    ])
    for (const s of [-1, 1]) {
      m.box(s * 0.45 - 0.05, s * 0.45 + 0.05, 0.05, 0.34, -0.17, 0.17, tint(0.7), tint(0.62), tint(0.45)) // side pockets
      m.box(s * 0.2 - 0.032, s * 0.2 + 0.032, 0.44, 0.74, 0.39, 0.44, CREAM, DARK, DARK, null, null)
      m.box(s * 0.2 - 0.055, s * 0.2 + 0.055, 0.56, 0.62, 0.43, 0.48, BRASS, BRASS, BRASS, null, null)
      m.box(s * 0.22 - 0.06, s * 0.22 + 0.06, 0.1, 0.8, -0.5, -0.36, DARK, tint(0.55), tint(0.5), tint(0.5))
      m.box(s * 0.11 - 0.022, s * 0.11 + 0.022, 0.86, 0.97, -0.06, 0.04, DARK, DARK, DARK, DARK, null)
    }
    m.box(-0.132, 0.132, 0.955, 1, -0.06, 0.04, DARK, DARK, DARK, DARK, DARK)
  },
  crate: m => {
    m.box(-0.46, 0.46, 0, 0.8, -0.5, -0.4, KRAFT, KRAFT)
    m.box(-0.46, 0.46, 0.04, 0.72, 0.38, 0.46, PRINT, KRAFT, KRAFT, KRAFT, KRAFT, v => [(v[0] + 0.46) / 0.92, (v[1] - 0.04) / 0.68])
    for (const x of [-0.5, 0.44]) m.box(x, x + 0.06, 0, 0.8, 0.36, 0.5, KRAFT, KRAFT, KRAFT, null, null)
    m.box(-0.5, 0.5, 0, 0.05, -0.4, 0.42, null, null, DARK, null, null)
    m.gem(-0.2, 0.68, 0, 0.2, 0.26, 0.24, PALE)
    m.gem(0.2, 0.64, 0.05, 0.18, 0.24, 0.22, tint(1.1))
  },
  capsule: m =>
    m.lathe(
      [[0.44, 0], [0.5, 0.05], [0.5, 0.68], [0.4, 0.82], [0.22, 0.95], [0, 1]],
      8,
      [tint(0.85), PRINT, PALE, PALE, PALE],
      {bottom: tint(0.6)},
    ),
  // the carton standing behind: front, top and sides only, always in shade
  back: m => m.box(-0.5, 0.5, 0, 1, -0.5, 0.5, tint(0.34), tint(0.24), tint(0.42), null, null),
}
export const SHAPES = Object.keys(BUILD)
// What a pack is from 16 m: a plain box that keeps its print.
BUILD.brick = m => m.box(-0.5, 0.5, 0, 1, -0.5, 0.5, PRINT, tint(0.82), tint(1.04), null, null)
export const ROUND = new Set(['tube', 'jar', 'bottle', 'can', 'drum', 'hex', 'capsule', 'bucket'])
export const STACKS = new Set(['carton', 'tin', 'can', 'gamebox'])
export const HANGS = new Set(['blister', 'card', 'headerbag'])

export function packGeometry(name) {
  const m = maker()
  BUILD[name](m)
  return m.done()
}
