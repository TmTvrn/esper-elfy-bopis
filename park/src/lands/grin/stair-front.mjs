// The front of the Grin stair seen from the south: admission curtain, ticket marquee and bells, then the blind arcade and the
// usher beside it. Local x = 0 is the middle of the stair. The moving fabric belongs to doorsG; fly, ticket fan and bells stay put.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {addScaled, cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {
  plum,
  dark,
  velvet,
  berry,
  rose,
  hot,
  navy,
  sea,
  jade,
  copper,
  brass,
  gold,
  lemon,
  ivory,
  cream,
  both,
  pi,
  mix,
  unit,
  offset,
} from './stair-front-palette.mjs'
import {buildBrightArcade} from './bright-arcade.mjs'
import {buildStairUsherAndLanterns} from './stair-usher-and-lanterns.mjs'
import {tau} from '../../core/math.mjs'
import {cachedTriple} from '../../core/colors.mjs'

export function buildGrinStairFront() {
  const shell = ctx.group('shellG'),
    doors = ctx.group('doorsG'),
    fit = ctx.group('fit0')
  const pos = [],
    col = [],
    palette = new Map()

  const shade = (c, k) => cachedTriple(c).map(v => v * k),
    blend = (a, b, t) => mix(cachedTriple(a), cachedTriple(b), t)
  // Folded paper, lamp filaments, velvet and enamel use the same baked paint.
  const paint = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
  let transform = p => p
  function local(origin, angle, scale, draw) {
    const outer = transform
    transform = ([x, y, z]) => outer(addScaled(origin, [x * cos(angle) - z * sin(angle), y, x * sin(angle) + z * cos(angle)], scale))
    draw()
    transform = outer
  }
  function tri(a, b, c, A, B = A, C = A) {
    pos.push(...transform(a), ...transform(b), ...transform(c))
    col.push(...cachedTriple(A), ...cachedTriple(B), ...cachedTriple(C))
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(a, c, d, A, C, D)
  }
  function flush(group, name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    const o = new T.Mesh(g, paint)
    o.position.x = -30
    o.scale.z = -1
    o.name = name
    group.add(o)
    pos.length = col.length = 0
  }
  function edge(a, b, c, d = c, gloss = 0) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        t = (tau * (i + 0.5)) / a.length
      const f = 0.72 + 0.3 * cos(t + 1) + gloss * Math.pow(Math.abs(sin(t + 0.27)), 12)
      quad(a[i], a[j], b[j], b[i], shade(c, f), shade(c, 0.9 * f), shade(d, f), shade(d, 1.1 * f))
    }
  }
  function box([x, y, z], w, h, d, c, top = c) {
    const a = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [x + (w * u) / 2, y - h / 2, z + (d * v) / 2]),
      b = a.map(p => addScaled(p, [0, h, 0]))
    edge(a, b, shade(c, 0.54), top)
    quad(...a, shade(c, 0.42))
    quad(...b, top)
  }
  function wire(pts, r, c, n = 4) {
    let last, v
    pts.forEach((p, i) => {
      const t = unit(addScaled(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)], -1))
      const u = unit(cross(t, v || (Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])))
      v = cross(u, t)
      const row = aroundCircle(n, a => addScaled(addScaled(p, u, r * cos(a)), v, r * sin(a)))
      if (last) edge(last, row, c, c, 0.8)
      last = row
    })
  }
  // Rings given as [station, radius, finish], lathed along y, z or x.
  function turned(p, rows, n = 8, axis = 1) {
    const at = (x, y, z) => addScaled(p, axis === 1 ? [x, y, z] : axis === 2 ? [x, z, y] : [y, x, z])
    let last, prev, base
    for (const [h, r, c] of rows) {
      const row = r ? aroundCircle(n, t => at(r * cos(t), h, r * sin(t))) : null
      const centre = at(0, h, 0)
      if (prev) {
        if (last && row) edge(last, row, prev, c, 0.95)
        else
          (last || row).forEach((a, i, ring) =>
            tri(a, ring[(i + 1) % n], last ? centre : base, last ? prev : c, shade(last ? prev : c, 0.8), last ? c : prev),
          )
      }
      last = row
      prev = c
      base = centre
    }
  }
  function jewel(p, r, h, c, t = lemon, n = 5) {
    turned(p, [[-h, 0, shade(c, 0.5)], [0, r, c], [h, 0, t]], n)
  }
  function star([x, y, z], w, h, c = gold, t = ivory) {
    const a = aroundCircle(8, (u, i) => [x + w * cos(u) * (i % 2 ? 0.33 : 1), y + h * sin(u) * (i % 2 ? 0.33 : 1), z])
    a.forEach((p, i) => tri(p, a[(i + 1) % 8], [x, y, z - w * 0.33], i % 2 ? c : shade(c, 0.66), c, t))
  }
  // Faceted relief bell emblem for marquee fan panels, bunting pennants and tickets.
  function bellEmblem([x, y, z], s, c = gold, t = ivory) {
    const p = (u, v, d = 0) => [x + u * s, y + v * s, z - d * s]
    quad(p(-0.52, -0.46), p(0.52, -0.46), p(0.36, 0.36, 0.14), p(-0.36, 0.36, 0.14), shade(c, 0.72), c, t, c)
    quad(p(-0.66, -0.62), p(0.66, -0.62), p(0.52, -0.46, 0.08), p(-0.52, -0.46, 0.08), copper, brass, t, c)
    tri(p(-0.36, 0.36, 0.14), p(0.36, 0.36, 0.14), p(0, 0.78, 0.08), c, t, lemon)
    tri(p(-0.18, -0.62), p(0.18, -0.62), p(0, -0.88, 0.1), brass, gold, lemon)
  }
  function bell(p, r, n = 8) {
    local(p, 0, r, () => {
      turned(
        [0, 0, 0],
        [
          [0.16, 0, copper],
          [0.04, 0.84, plum],
          [-0.08, 1.03, brass],
          [0, 1.06, lemon],
          [0.11, 0.91, gold],
          [0.33, 0.73, copper],
          [0.89, 0.58, gold],
          [1.08, 0.44, lemon],
          [1.17, 0.16, gold],
          [1.22, 0, brass],
        ],
        n,
      )
      wire([[0, 0.22, 0], [0, -0.2, 0]], 0.07, brass)
      jewel([0, -0.2, 0], 0.21, 0.24, gold, ivory, 6)
    })
  }
  // A new face on the original entrance plate and a companion blade on the arcade.
  // Keep the lettering on a curved mesh, with room for the fan under the 5.64 m slab.
  const arch = x => 4.27 - 0.067 * x * x
  function title(text, x, y, z, w, h, bend, base, source) {
    const cv = source?.material.map.image || document.createElement('canvas')
    cv.width = 768
    cv.height = 120
    const g = cv.getContext('2d'),
      bg = g.createLinearGradient(0, 0, 0, 120)
    bg.addColorStop(0, base)
    bg.addColorStop(0.42, bend ? '#59214d' : '#13687a')
    bg.addColorStop(1, base)
    g.fillStyle = bg
    g.fillRect(0, 0, 768, 120)
    // Subtle inner gilt enamel pinstripe for clean crisp framing.
    g.strokeStyle = bend ? '#f5b841' : '#ffcf6b'
    g.lineWidth = 4
    g.strokeRect(14, 10, 740, 100)
    if (bend) {
      g.fillStyle = '#ffcf6b'
      for (const cx of [38, 730]) {
        g.beginPath()
        g.moveTo(cx, 46)
        g.lineTo(cx + 11, 60)
        g.lineTo(cx, 74)
        g.lineTo(cx - 11, 60)
        g.closePath()
        g.fill()
      }
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = bend ? 'bold 88px Georgia, serif' : 'bold 82px Georgia, serif'
    for (const [dy, c] of [[6, '#160724'], [3, '#ee9329'], [0, ivory]]) {
      g.fillStyle = c
      g.fillText(text, 384, 62 + dy, 680)
    }
    const geo = new T.PlaneGeometry(w, h, bend ? 24 : 1, 1),
      p = geo.attributes.position
    if (bend) for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + arch(p.getX(i)) - y)
    const map = source?.material.map || new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
    const o = source || new T.Mesh(geo, new T.MeshBasicMaterial({map}))
    o.geometry = geo
    o.position.set(x - 30, y, -z)
    o.name = text
    shell.add(o)
  }
  const plate = doors.children.find(o => o.material?.map && o.position.x === -30 && o.position.y === 5.4)
  title('GRIN THEATRE', 0, arch(0), 58.808, 3.46, 0.47, true, '#241136', plate)
  title('FAMILY ROUTE  →', 4.82, 4.03, 59.24, 3.4, 0.47, false, '#083246')

  // Admission curtain. Deeply pleated velvet pipe folds and warm directional footlight spill.
  // The twelve original opaque folds remain behind this skin, including at the sealed center seam.
  for (const s of both) {
    const cols = [0, 0.17, 0.42, 0.78, 1],
      depth = [0, 0.076, 0.152, 0.118, 0],
      power = [0.18, 0.74, 1.06, 0.46, 0.18]
    for (let j = 0; j < 8; j++) {
      const v = (k, y) => [s * (j + cols[k]) * 0.256, y, 59.84 - depth[k] + 0.015 * sin(j * 2.1 + y)]
      const light = (k, y) => {
        const beam = Math.exp(-((j - 6.4) ** 2) / (1.1 + 1.6 * (y - 1.5)) - (y - 1.5) * 2.25)
        const glow = 0.46 + 0.36 * cos(0.62 * j + y * 1.9) + 0.12 * cos(j * 7)
        const base = blend(velvet, blend(berry, hot, glow * 0.74), power[k])
        return blend(shade(base, y > 3.32 ? 0.45 : 1), gold, beam * (0.32 + 0.62 * power[k]))
      }
      const rows = [1.51, 1.62, 1.76, 2.04, 2.56, 3.26, 3.76, 4.38, 5.59]
      for (let k = 0; k < 4; k++) {
        for (let i = 1; i < rows.length; i++) {
          const a = rows[i - 1],
            b = rows[i]
          quad(v(k, a), v(k + 1, a), v(k + 1, b), v(k, b), light(k, a), light(k + 1, a), light(k + 1, b), light(k, b))
        }
        // Double gold bullion hem bands & subtle fringed base trim.
        for (const [y, h, c1, c2] of [[1.51, 0.058, copper, brass], [1.62, 0.052, gold, lemon], [1.72, 0.018, brass, ivory]]) {
          const q = (a, b) => offset(v(a, b), -0.015)
          quad(
            q(k, y),
            q(k + 1, y),
            q(k + 1, y + h),
            q(k, y + h),
            shade(c1, power[k]),
            shade(c1, power[k + 1]),
            shade(c2, power[k + 1]),
            shade(c2, power[k]),
          )
        }
      }
      if (j < 7) {
        star([s * (j + 0.52) * 0.256, 2.14 + 0.22 * (j % 3), 59.655], 0.038, 0.092, gold, ivory)
        if (j % 2 === 1) star([s * (j + 0.52) * 0.256, 2.92 + 0.08 * j, 59.655], 0.026, 0.064, brass, lemon)
      }
    }
    wire([[s * 0.03, 1.56, 59.695], [s * 0.03, 4.16, 59.695]], 0.016, gold)
  }
  flush(doors, 'Admission · weighted silk and bullion')

  // Gathered velvet swags, braided gold tie-backs, valance tassels and scalloped marquee crown.
  for (const s of both) {
    const swag = (t, u) => [
      s * t * 2.19,
      4.17 - 0.27 * t - 0.65 * sin(pi * t) ** 0.8 + u * (0.55 + 0.58 * sin(pi * t)),
      59.32 + 0.042 * cos(17 * u) + 0.12 * t + 0.068 * cos(t * 9),
    ]
    for (let i = 0; i < 16; i++) {
      const a = i / 16,
        b = (i + 1) / 16
      for (let k = 0; k < 8; k++) {
        const c = [velvet, rose, plum, berry, hot, berry, velvet, rose, plum]
        quad(
          swag(a, k / 8),
          swag(b, k / 8),
          swag(b, (k + 1) / 8),
          swag(a, (k + 1) / 8),
          c[k],
          shade(c[k], 0.74),
          c[k + 1],
          shade(c[k + 1], 0.8),
        )
      }
      // Lush faceted golden bullion fringe tabs along the curved valance hem.
      for (let k = 0; k < 4; k++) {
        const p = swag(a + k / 64, 0),
          q = swag(a + (k + 1) / 64, 0),
          drop = 0.125 + 0.018 * (k % 2)
        quad(
          p,
          q,
          addScaled(q, [0, -drop, 0.012]),
          addScaled(p, [0, -drop, 0.012]),
          gold,
          brass,
          k % 2 ? lemon : gold,
          k % 2 ? copper : brass,
        )
      }
    }
    wire(
      Array.from({length: 17}, (_, i) => swag(i / 16, 0)),
      0.031,
      gold,
      5,
    )
    // Billowing side returns cinched at the brass rosette, outside the stair and refuge.
    const layers = [
      [1.51, 2.16, 0.24, 59.7],
      [1.97, 2.21, 0.27, 59.56],
      [2.46, 2.22, 0.31, 59.47],
      [3.15, 2.04, 0.22, 59.46],
      [3.66, 1.98, 0.14, 59.29],
      [4.07, 2.09, 0.34, 59.31],
      [4.58, 2.12, 0.22, 59.52],
    ]
    const side = (j, k) => {
      const [y, x, w, z] = layers[j],
        t = k / 12
      return [
        s * (x + (2 * t - 1) * w),
        y + 0.22 * sin(pi * t) * (j === 2 || j === 5 ? 1 : 0),
        z + 0.072 * cos(pi * k) + 0.13 * cos(t * tau),
      ]
    }
    for (let j = 0; j < layers.length - 1; j++)
      for (let k = 0; k < 12; k++) {
        const c = k % 2 ? shade(rose, 0.12) : blend(velvet, hot, 0.24 + 0.16 * cos(k + j))
        const d = k % 2 ? rose : plum
        quad(side(j, k), side(j, k + 1), side(j + 1, k + 1), side(j + 1, k), c, d, shade(d, 0.7), shade(c, 1.32))
      }
    wire(
      layers.map((_, i) => side(i, 0)),
      0.028,
      gold,
    )
    // Sunburst brass rosette medallion, wrapped braided tie-back cord & plump multi-tier tassel.
    const x = 1.98 * s
    turned(
      [x, 3.66, 59.13],
      [[-0.14, 0, ivory], [-0.11, 0.088, lemon], [-0.075, 0.142, copper], [-0.042, 0.184, gold], [0.048, 0.172, brass], [0.19, 0, copper]],
      10,
      2,
    )
    // Braided tie-back belt embracing the cinched velvet waist.
    wire(
      Array.from({length: 9}, (_, i) => {
        const a = (pi * i) / 8
        return [x + s * (0.18 * sin(a)), 3.66 - 0.11 * sin(a), 59.14 + 0.38 * (1 - cos(a)) * 0.5]
      }),
      0.032,
      gold,
      5,
    )
    wire([[x, 3.62, 59.06], [x, 3.21, 59.11]], 0.033, gold, 6)
    turned(
      [x, 3.21, 59.11],
      [
        [-0.34, 0, copper],
        [-0.34, 0.132, gold],
        [-0.24, 0.118, lemon],
        [-0.1, 0.078, brass],
        [-0.03, 0.086, gold],
        [0.03, 0.072, lemon],
        [0.07, 0, brass],
      ],
      10,
    )
    // Recessed brass shell-hood footlights mounted on the landing with warm floor glow.
    for (let j = 0; j < 2; j++) {
      const o = [s * (1.74 + j * 0.158), 1.59, 59.62]
      turned(o, [[0, 0.09, copper], [0.082, 0.102, brass], [0.096, 0.092, lemon], [0.114, 0, '#fffed8']], 8)
      quad(
        [o[0] - 0.11, 1.592, 59.54],
        [o[0] + 0.11, 1.592, 59.54],
        [o[0] + 0.15, 1.592, 59.72],
        [o[0] - 0.15, 1.592, 59.72],
        blend(cream, gold, 0.35),
        blend(cream, gold, 0.35),
        lemon,
        lemon,
      )
    }
  }
  // Seven scalloped theatrical ticket panels with marquee bulbs on all three outer edges
  // and alternating relief golden bells (center & ±2) and diamond stars (±1 & ±3).
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.387,
      r = 1.605 - 0.008 * Math.abs(i),
      c = [berry, '#e43939', '#ab2561', '#e34428'][Math.abs(i)]
    const fan = (u, v, d = 0) => [1.49 * (v * sin(a) + u * cos(a)), 4 + v * cos(a) - u * sin(a), 59.1 + d + 0.014 * Math.abs(i)]
    const contour = [
      [-0.093, 0.44],
      [-0.276, r - 0.08],
      [-0.222, r - 0.062],
      [-0.198, r + 0.008],
      [-0.122, r + 0.008],
      [-0.068, r - 0.044],
      [0, r - 0.022],
      [0.068, r - 0.044],
      [0.122, r + 0.008],
      [0.198, r + 0.008],
      [0.222, r - 0.062],
      [0.276, r - 0.08],
      [0.093, 0.44],
    ]
    const ring = (k, d) => contour.map(([u, v]) => fan(u * k, (v - 1) * k + 1, d))
    const p = ring(1, 0),
      q = ring(0.83, -0.018)
    edge(p, ring(1, 0.16), brass, plum)
    edge(p, q, lemon, gold)
    for (let j = 0; j < q.length; j++) {
      tri(q[j], q[(j + 1) % q.length], fan(0, 0.98, -0.052), shade(c, 0.76), c, shade(c, 1.42))
    }
    const back = ring(1, 0.16)
    back.forEach((b, j) => tri(b, back[(j + 1) % p.length], fan(0, 1, 0.16), plum, berry, plum))
    // Side marquee bulbs.
    for (const s of both)
      for (let j = 0; j < 5; j++) {
        const light = fan(s * (0.252 - 0.024 * j), r - 0.087 - 0.142 * j, -0.038)
        jewel(light, 0.047, 0.047, brass, ivory, 4)
        jewel(offset(light, -0.025), 0.033, 0.033, lemon, '#fffff6', 4)
      }
    // Top scalloped crown marquee bulbs matching 07.png's dazzling perimeter lights.
    for (const u of [-0.16, 0, 0.16]) {
      const light = fan(u, r - 0.028, -0.038)
      jewel(light, 0.044, 0.044, brass, ivory, 4)
      jewel(offset(light, -0.024), 0.03, 0.03, lemon, '#fffff6', 4)
    }
    if (Math.abs(i) % 2 === 0) bellEmblem(fan(0, 1.28, -0.068), 0.145, gold, ivory)
    else star(fan(0, 1.304, -0.068), 0.106, 0.162, gold, ivory)
  }
  // Deeply pleated golden sunburst collar & backstage brass house bell with striker and cord.
  for (let j = 0; j < 28; j++) {
    const pt = (k, rad) => [rad * cos((k * pi) / 28), 4.44 + 0.88 * rad * sin((k * pi) / 28), 59.03 - 0.088 * (k % 2)]
    tri(pt(j, 0.84), pt(j + 1, 0.84), [0, 4.44, 58.89], j % 2 ? brass : lemon, j % 2 ? copper : gold, j % 2 ? plum : ivory)
  }
  bell([0, 4.72, 58.81], 0.362, 14)
  wire(
    Array.from({length: 13}, (_, i) => [0.505 * cos((pi * i) / 12), 4.69 + 0.572 * sin((pi * i) / 12), 58.89]),
    0.048,
    gold,
    6,
  )
  wire([[0, 5.14, 58.81], [0, 5.23, 58.81], [0.75, 5.14, 58.8]], 0.042, gold, 6)
  jewel([0.75, 5.14, 58.8], 0.1, 0.108, gold, ivory, 6)
  wire([[0.75, 5.14, 58.8], [0.736, 4.82, 58.75], [0.768, 4.58, 58.78]], 0.024, gold, 5)
  turned([0.768, 4.58, 58.78], [[-0.11, 0, copper], [-0.11, 0.052, gold], [-0.03, 0.038, lemon], [0.03, 0, brass]], 6)
  // Double-spun-gold curved cornice arch framing GRIN THEATRE.
  for (let j = 0; j < 24; j++) {
    const point = (k, h, z) => {
      const x = (k - 12) * 0.161
      return [x, arch(x) + h, z]
    }
    const strip = (y, z, v, w, c, t) => quad(point(j, y, z), point(j + 1, y, z), point(j + 1, v, w), point(j, v, w), c, c, t, t)
    strip(-0.288, 58.85, 0.288, 58.85, dark, plum)
    strip(-0.288, 59.47, -0.288, 58.85, plum, copper)
    strip(0.288, 59.47, 0.288, 58.85, plum, brass)
    for (const s of both) {
      strip(s * 0.236, 58.814, s * 0.255, 58.814, brass, gold)
      strip(s * 0.274, 58.85, s * 0.298, 58.795, copper, gold)
      strip(s * 0.298, 58.795, s * 0.334, 58.798, gold, lemon)
      strip(s * 0.334, 58.798, s * 0.344, 58.92, brass, copper)
    }
  }
  for (const s of both) {
    star([1.816 * s, arch(1.816), 58.785], 0.076, 0.165, gold, ivory)
    box([1.928 * s, arch(1.928), 59.16], 0.052, 0.625, 0.7, brass, gold)
    jewel([1.94 * s, arch(1.94) + 0.34, 58.82], 0.055, 0.075, gold, ivory, 5)
  }
  flush(shell, 'Grin · seven ticket fan, valance and house bell')

  // The existing reveal flat has a tooth motif on its public face. A solid foil print
  // over that full band keeps the secret completely even when the admission curtain lifts.
  // Keep the original sides and the gold stitch leading around both ends.
  const print = (x, y) => [x, y, 61.737]
  for (let i = 0; i < 24; i++) {
    const x = (i - 12) * 0.222
    quad(
      print(x, 3.1),
      print(x + 0.222, 3.1),
      print(x + 0.222, 4.6),
      print(x, 4.6),
      navy,
      navy,
      i % 2 ? sea : '#126071',
      i % 2 ? jade : sea,
    )
  }
  for (const y of [3.16, 3.25, 4.468, 4.55])
    wire([[-2.66, y, 61.72], [2.66, y, 61.72]], 0.018, gold)
  for (const s of both) {
    for (let j = 0; j < 3; j++) {
      const x = s * (1.73 + j * 0.25)
      for (const k of both)
        quad(
          [x, 3.87 + 0.19 * k, 61.715],
          [x + 0.106 * s, 3.87 + 0.19 * k, 61.715],
          [x + 0.238 * s, 3.87, 61.715],
          [x + 0.132 * s, 3.87, 61.715],
          gold,
          lemon,
          ivory,
          gold,
        )
    }
    for (let j = 0; j < 5; j++) star([s * (0.47 + 0.205 * j), 3.82 + 0.264 * sin(j * 4.1 + s), 61.71], 0.042, j % 2 ? 0.078 : 0.141)
  }
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.213
    const p = (u, v) => [v * sin(a + u), 3.379 + v * cos(a + u), 61.702]
    quad(p(-0.096, 0.14), p(-0.096, 0.922), p(0.096, 0.922), p(0.096, 0.14), copper, j % 2 ? hot : lemon, j % 2 ? rose : brass, gold)
  }
  flush(shell, 'Opening night · foil print on the reveal flat')
  const {lantern} = buildBrightArcade({local, blend, tri, quad, turned, wire, jewel, shade, box, star, flush, shell, fit})
  buildStairUsherAndLanterns({local, box, jewel, wire, turned, edge, tri, quad, bellEmblem, bell, star, shade, flush, fit, lantern})
}
