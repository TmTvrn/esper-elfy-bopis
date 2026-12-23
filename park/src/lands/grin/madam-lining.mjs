// Madam Lining and her trinket cupboard in the cabinet 13 nook of the Grin Theatre.
import * as T from 'three'
import {ctx, V, cos, sin} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'
import {G} from './theatre-plinth.mjs'
import {PI} from '../../people/figure-frame.mjs'
import cabinetLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cabinet-13.webp?url&inline'
import {requestRedraw} from '../../core/redraw.mjs'
import liningJacquard from '../../../assets/materials/vault-lining/m08-lining-jacquard-mod-256.webp?inline'

// Cabinet 13. The original GLB carries the eleven eye settings, vacant socket,
// pendant and embroidered reverse. Bake a theatrical peach-gold brow key, cool
// iris-turquoise velvet rim, saffron silk glow and warm footlight up-bounce into
// this instance only. Its geometry attributes and all four maps stay shared.
function lightLining({child}) {
  child.traverse(o => {
    if (!o.isMesh) return
    const source = o.geometry,
      {position: p, normal: n} = source.attributes
    const geo = new T.BufferGeometry(),
      rgb = new Float32Array(3 * p.count)
    for (const [name, attribute] of Object.entries(source.attributes)) geo.setAttribute(name, attribute)
    geo.setIndex(source.index)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        u = n.getX(i),
        v = n.getY(i),
        w = n.getZ(i)
      const edge = (1 - Math.abs(w)) ** 2
      const key = Math.max(0, 0.68 * w + 0.54 * v - 0.24 * u)
      const amber = Math.max(0, 1 - Math.hypot(x + 0.04, y - 0.594, z - 0.205) * 10.5)
      const brow = y > 0.805 ? Math.min(1, (y - 0.805) * 10) : 0
      const upBounce = Math.max(0, -v) * (0.85 + Math.max(0, 1 - y * 1.15) * 1.15)
      const silk = x > 0.11 && y < 0.79 && z > -0.018
      // Sharpen the folds in the velvet with a narrow violet grazing light
      // from the stage rim and warm reflected light along the open seam.
      const rim = silk ? 0 : Math.max(0, 0.91 * Math.abs(u) + 0.41 * v - 0.18 * w) ** 4
      const seam = silk ? 0 : Math.max(0, 1 - Math.abs(x - 0.1) * 8) * Math.max(0, u) * Math.min(1, y * 4)
      const fill = silk ? 1.44 : 0.78
      const r = fill + 1.45 * key + edge * (silk ? 1.45 : 1.55) + amber * 5.2 + brow * 0.52 + upBounce * 1.55
      const g = fill + 1.04 * key + edge * (silk ? 0.95 : 1.05) + amber * 2.85 + brow * 0.34 + upBounce * 0.92
      const b = fill + 1.26 * key + edge * (silk ? 0.68 : 4.85) + amber * 0.45 + brow * 0.48 + upBounce * 0.45 + Math.max(0, -v) * 0.85
      rgb.set([r + 2.8 * rim + 3 * seam, g + 1.1 * rim + 1.48 * seam, b + 6.2 * rim + 0.46 * seam], 3 * i)
    }
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    o.geometry = geo
    o.material = o.material.clone()
    o.material.vertexColors = true
  })
}

// One opaque painted mesh (+1 additive theatrical glow mesh) for the cabinet,
// island, plush onlooker, drapes, sconces, lamps and floor. Local +Z faces the
// spectator. Frames turn the same little fittings into the wall run.
export function liningCounter() {
  const group = ctx.groups.detailsG,
    figure = new T.Group()
  figure.addEventListener('childadded', lightLining)
  group.add(figure)
  placeCast(figure, 'madam_lining', V(-36.97, G + 0.244, 68.62), [1.14, 1.25, 0.88], 0.1)
  const pos = [],
    rgb = [],
    index = [],
    colors = new Map(),
    sides = [-1, 1]
  const gPos = [],
    gRgb = [],
    gIdx = []
  const cPos = [],
    cRgb = [],
    cUv = [],
    cIdx = []
  const gold = 0xffb940,
    light = 0xffec9e,
    bronze = 0x9e4122,
    ink = 0x170b22,
    berry = 0x8f1543,
    wine = 0x47112d,
    red = 0xd32f46,
    plum = 0x712050,
    iris = 0xe26fff,
    night = 0x080415,
    crimson = 0x9e1c42,
    velvet = 0x5c1031,
    teal = 0x45c2bd,
    tealHi = 0x77ece0,
    tealLo = 0x23757f,
    butter = 0xf5cf6e,
    cream = 0xfff4d4,
    lilac = 0xb98ee8,
    emerald = 0x58e88c
  function shade(c, f = 1) {
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    return colors.get(c).clone().multiplyScalar(f)
  }
  function face(points, c, tones) {
    const j = pos.length / 3
    points.forEach((p, i) => {
      pos.push(...p)
      const t = Array.isArray(c) ? c[i] : c
      rgb.push(...(t.isColor ? t : shade(t, tones?.[i] ?? 1)).toArray())
      if (i > 1) index.push(j, j + i - 1, j + i)
    })
  }
  function glowFace(points, c, tones) {
    const j = gPos.length / 3
    points.forEach((p, i) => {
      gPos.push(...p)
      const t = Array.isArray(c) ? c[i] : c
      gRgb.push(...(t.isColor ? t : shade(t, tones?.[i] ?? 1)).toArray())
      if (i > 1) gIdx.push(j, j + i - 1, j + i)
    })
  }
  function clothFace(points, c, tones) {
    const j = cPos.length / 3
    points.forEach((p, i) => {
      cPos.push(...p)
      cUv.push(p[0] / 0.55, p[1] / 0.55)
      const t = Array.isArray(c) ? c[i] : c
      cRgb.push(...(t.isColor ? t : shade(t, tones?.[i] ?? 1)).toArray())
      if (i > 1) cIdx.push(j, j + i - 1, j + i)
    })
  }
  const base = (x, y, z) => [x, y, z]
  function local(p, x, y, z, turn = 0, tilt = 0) {
    const c = cos(turn),
      s = sin(turn),
      a = cos(tilt),
      b = sin(tilt)
    return (u, v, w) => {
      const h = a * u - b * v
      return p(x + c * h + s * w, y + b * u + a * v, z + c * w - s * h)
    }
  }
  function panel(p, x, y, z, w, h, c, t = [0.48, 0.72, 1.18, 1]) {
    const a = w / 2,
      b = h / 2
    face([p(x - a, y - b, z), p(x + a, y - b, z), p(x + a, y + b, z), p(x - a, y + b, z)], c, t)
  }
  // Fluted, bevelled carcases. The same profile gives the plinth its cut corners.
  function slab(p, x, y, z, w, h, d, c, b = 0, cap = true) {
    const a = w / 2,
      r = d / 2
    const ring = b
      ? [[a - b, r], [-a + b, r], [-a, r - b], [-a, b - r], [b - a, -r], [a - b, -r], [a, b - r], [a, r - b]]
      : [[a, r], [-a, r], [-a, -r], [a, -r]]
    const lower = ring.map(([u, v]) => p(x + u, y - h / 2, z + v)),
      upper = ring.map(([u, v]) => p(x + u, y + h / 2, z + v))
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length,
        s = i % 2 && b ? 1.15 : i === 0 ? 0.9 : 0.58
      face([lower[i], lower[j], upper[j], upper[i]], c, [s * 0.6, s * 0.4, s, s * 1.4])
    }
    if (cap) face(upper, c)
  }
  function cut(p, x, y, z, w, h, d, c) {
    const l = p(x - w, y, z),
      r = p(x + w, y, z),
      a = p(x, y + h, z),
      b = p(x, y - h, z)
    for (const s of sides) {
      const center = p(x, y, z + s * d)
      face([a, l, center], c, [1.32, 1, 1.55])
      face([a, r, center], c, [1.25, 0.5, 0.87])
      face([b, l, center], c, [0.22, 0.7, 0.95])
      face([b, r, center], c, [0.27, 0.41, 0.57])
      if (!d) break
    }
  }
  // Tapered faceted prism/cylinder for apothecary bottles, tassels, sconces & plush body.
  function prism(p, x, y, z, rBot, rTop, h, n, c, capTop = true, capBot = false) {
    const lo = [],
      hi = []
    for (let i = 0; i < n; i++) {
      const a = (i * PI * 2) / n,
        ca = cos(a),
        sa = sin(a)
      lo.push(p(x + rBot * ca, y - h / 2, z + rBot * sa))
      hi.push(p(x + rTop * ca, y + h / 2, z + rTop * sa))
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        ang = ((i + 0.5) * PI * 2) / n,
        lit = 0.74 + 0.42 * sin(ang) + 0.22 * cos(ang)
      face([lo[i], lo[j], hi[j], hi[i]], c, [lit * 0.66, lit * 0.58, lit * 1.08, lit * 1.2])
    }
    if (capTop && rTop > 0)
      face(
        hi,
        c,
        hi.map((_, i) => 1.12 + 0.18 * sin((i * PI * 2) / n)),
      )
    if (capBot && rBot > 0)
      face(
        lo.slice().reverse(),
        c,
        lo.map(() => 0.45),
      )
  }
  function stroke(p, pts, w, c) {
    for (let i = 1; i < pts.length; i++) {
      const [x, y, z] = pts[i - 1],
        [a, b, d] = pts[i],
        len = Math.hypot(a - x, b - y) || 0.001,
        t = w / len,
        u = (y - b) * t,
        v = (a - x) * t
      face([p(x - u, y - v, z), p(a - u, b - v, d), p(a + u, b + v, d), p(x + u, y + v, z)], c, [0.54, 0.78, 1.6, 1.25])
    }
  }
  function eye(p, x, y, z, r, col) {
    cut(p, x, y, z, r, r * 0.94, 0.47 * r, gold)
    cut(p, x, y, z + r * 0.28, r * 0.86, r * 0.76, 0.45 * r, col)
    cut(p, x, y, z + r * 0.72, 0.145 * r, 0.63 * r, 0.05 * r, night)
    cut(p, x - r * 0.3, y + r * 0.32, z + r * 0.62, 0.13 * r, 0.16 * r, 0, 0xffffff)
  }
  // Miniature ornate jewel-pin eye brooch for Madam's open lining & curio stands.
  function brooch(p, x, y, z, r, col) {
    cut(p, x, y, z, r * 1.12, r * 1.05, 0.38 * r, gold)
    for (const s of sides) cut(p, x, y + s * r * 1.08, z + 0.14 * r, 0.24 * r, 0.26 * r, 0.18 * r, light)
    cut(p, x, y, z + r * 0.24, r * 0.84, r * 0.78, 0.42 * r, col)
    cut(p, x, y, z + r * 0.66, 0.15 * r, 0.62 * r, 0.07 * r, night)
    cut(p, x - r * 0.28, y + r * 0.3, z + r * 0.6, 0.15 * r, 0.17 * r, 0, 0xffffff)
    cut(p, x + r * 0.22, y - r * 0.24, z + r * 0.56, 0.08 * r, 0.09 * r, 0, 0xfff3b5)
  }
  // Tiny stoppered apothecary curio bottle with glowing core inside.
  function bottle(p, x, y, z, s, glassCol, glowCol) {
    prism(p, x, y + 0.045 * s, z, 0.034 * s, 0.038 * s, 0.09 * s, 6, glassCol, true, false)
    prism(p, x, y + 0.102 * s, z, 0.036 * s, 0.016 * s, 0.028 * s, 6, glassCol, true, false)
    prism(p, x, y + 0.126 * s, z, 0.016 * s, 0.018 * s, 0.024 * s, 6, gold, true, false)
    cut(p, x, y + 0.146 * s, z, 0.018 * s, 0.016 * s, 0.018 * s, bronze)
    cut(p, x, y + 0.048 * s, z + 0.024 * s, 0.02 * s, 0.028 * s, 0.014 * s, glowCol)
    cut(p, x - 0.009 * s, y + 0.062 * s, z + 0.036 * s, 0.006 * s, 0.014 * s, 0.003 * s, 0xffffff)
    const q = local(p, x, y + 0.05 * s, z + 0.045 * s)
    glowFace(
      [q(-0.042 * s, -0.042 * s, 0), q(0.042 * s, -0.042 * s, 0), q(0.042 * s, 0.042 * s, 0), q(-0.042 * s, 0.042 * s, 0)],
      glowCol,
      [0.1, 0.1, 0.65, 0.65],
    )
  }
  // Gilded ogee arch trim inside Cabinet 13 shelf bays.
  function archTrim(p, x, yTop, z, w, drop, c = gold) {
    const hw = w / 2
    for (const s of sides) {
      const a = p(x + s * hw, yTop, z),
        b = p(x + s * hw, yTop - drop, z),
        m = p(x + s * hw * 0.62, yTop - drop * 0.38, z),
        t = p(x, yTop - 0.014, z)
      face([a, b, m], berry, [0.7, 0.5, 1.1])
      face([a, m, t], wine, [0.6, 0.95, 1.15])
      stroke(
        p,
        [
          [x + s * hw, yTop - drop, z + 0.006],
          [x + s * hw * 0.62, yTop - drop * 0.38, z + 0.006],
          [x + s * hw * 0.22, yTop - 0.025, z + 0.006],
          [x, yTop - 0.012, z + 0.006],
        ],
        0.0085,
        c,
      )
    }
    cut(p, x, yTop - 0.022, z + 0.009, 0.022, 0.028, 0.012, light)
  }
  // Hanging theater cord + gold bullion tassel.
  function tassel(p, x, yTop, z, drop, cordCol = bronze, goldCol = gold) {
    slab(p, x, yTop - drop / 2, z, 0.012, drop, 0.012, cordCol)
    const yb = yTop - drop
    cut(p, x, yb + 0.025, z, 0.024, 0.028, 0.024, light)
    prism(p, x, yb - 0.045, z, 0.054, 0.02, 0.11, 6, goldCol, true, true)
    prism(p, x, yb - 0.11, z, 0.016, 0.052, 0.04, 6, bronze, false, true)
  }
  function peep(p, x, y, z, r) {
    for (const s of sides) {
      const q = local(p, x + s * r * 1.37, y + s * r * 0.28, z, 0, s * 0.58)
      face(
        [q(-r, 0, 0), q(-r * 0.42, 0.48 * r, 0), q(0.35 * r, 0.47 * r, 0), q(r, 0, 0), q(0.1 * r, -0.49 * r, 0)],
        0xfffa18,
        [0.74, 1.1, 1.1, 0.75, 1.3],
      )
    }
  }
  function loop(p, x, y, z, r, w, c) {
    const points = Array.from({length: 9}, (_, i) => [x + r * cos((i * PI) / 4), y + r * sin((i * PI) / 4), z])
    stroke(p, points, w, c)
  }
  function hinge(p, x, y, z, r) {
    slab(p, x, y, z, 0.46 * r, r, 0.34 * r, gold)
    for (const s of sides) slab(p, x, y + s * r * 0.42, z, 0.59 * r, 0.1 * r, 0.47 * r, light)
  }
  function pull(p, x, y, z, r) {
    cut(p, x, y, z, r, r * 0.74, 0.42 * r, bronze)
    for (const s of sides) cut(p, x + s * r * 0.65, y + 0.1 * r, z + 0.38 * r, r * 0.37, r * 0.46, r * 0.25, gold)
    cut(p, x, y, z + 0.54 * r, r * 0.35, r * 0.55, r * 0.23, light)
  }

  // ---- 1. GILDED MADAM LINING PLINTH & RECESSED BRASS FOOTLIGHTS ----
  // Low base remains within the original 1.26 m square. Skirt reaches the
  // actual Grin floor (76 mm below the common shop-fitting datum).
  const floor = -0.073
  slab(base, 0, 0.07, 0, 1.19, 0.28, 1.19, wine, 0.05, false)
  for (const [y, w, h, c] of [
    [-0.036, 1.224, 0.069, berry],
    [0.006, 1.213, 0.011, bronze],
    [0.195, 1.216, 0.018, bronze],
    [0.216, 1.25, 0.026, gold],
    [0.2365, 1.218, 0.015, 0xac5536],
  ]) {
    slab(base, 0, y, 0, w, h, w, c, 0.057)
  }
  // Sculpted gilded corner caps on all four bevelled plinth corners.
  for (const sx of sides)
    for (const sz of sides) {
      const cap = local(base, sx * 0.585, 0.104, sz * 0.585, Math.atan2(sx, sz))
      slab(cap, 0, 0, 0, 0.076, 0.22, 0.028, gold, 0.012)
      panel(cap, 0, 0, 0.016, 0.054, 0.175, berry)
      cut(cap, 0, 0.056, 0.019, 0.018, 0.024, 0.012, light)
      cut(cap, 0, -0.056, 0.019, 0.018, 0.024, 0.012, light)
      cut(cap, 0, 0, 0.02, 0.022, 0.032, 0.014, gold)
    }
  // Satin diamonds pick up the three footlights, with dark contact under the heels.
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      if ((i + j) % 2) continue
      const x = i * 0.105,
        z = j * 0.105
      const corners = [[x - 0.104, z], [x, z - 0.104], [x + 0.104, z], [x, z + 0.104]].map(([a, b]) => [Math.max(-0.576, Math.min(0.576, a)), Math.max(-0.576, Math.min(0.576, b))])
      const tones = corners.map(([a, b]) => {
        const spot = Math.exp(-16 * (b - 0.45) ** 2) * (1.35 + 0.7 * cos(a * 15))
        const ao = Math.min(1, 0.22 + 2.7 * Math.hypot(a + 0.06, b + 0.09), 0.14 + 3.2 * Math.hypot(a + 0.47, b - 0.34))
        return ao * (0.72 + 0.24 * cos(8 * a + 6 * b) + spot)
      })
      face(
        corners.map(([a, b]) => [a, 0.245, b]),
        i % 2 ? 0xe89038 : 0xbd5e2c,
        tones,
      )
    }
  for (const [x, z, w, d] of [
    [-0.445, 0.354, 0.134, 0.106],
    [-0.064, -0.043, 0.069, 0.049],
    [0.026, -0.16, 0.06, 0.045],
    [-0.218, -0.049, 0.086, 0.07],
    [0.445, 0.34, 0.082, 0.072],
  ]) {
    face(
      Array.from({length: 8}, (_, i) => [x + w * cos((i * PI) / 4), 0.246, z + d * sin((i * PI) / 4)]),
      0x4a1c31,
    )
  }
  for (let i = 0; i < 4; i++) {
    const p = local(base, 0, 0, 0, (i * PI) / 2)
    if (i === 0) {
      panel(p, 0, 0.104, 0.597, 1.064, 0.192, bronze)
      panel(p, 0, 0.104, 0.599, 1.044, 0.178, gold)
      panel(p, 0, 0.104, 0.602, 1.018, 0.154, ink)
      ctx.sign('Madam Lining', -37, G + 0.104, 67.896, 0.994, 0.147, '#380e2a', 0, '#ffdc81')
      // Proud faceted gold lozenges flanking the MADAM LINING enamel plaque + corner scrolls.
      for (const s of sides) {
        cut(p, s * 0.448, 0.104, 0.607, 0.022, 0.034, 0.012, light)
        cut(p, s * 0.538, 0.105, 0.601, 0.026, 0.074, 0.016, gold)
        for (const t of sides) cut(p, s * 0.505, 0.104 + t * 0.072, 0.604, 0.016, 0.016, 0.009, light)
      }
    } else {
      for (const x of [-0.347, 0, 0.347]) {
        panel(p, x, 0.104, 0.598, 0.324, 0.148, berry)
        panel(p, x, 0.104, 0.601, 0.301, 0.13, wine)
        pull(p, x, 0.106, 0.603, 0.037)
      }
      for (const s of sides) cut(p, s * 0.536, 0.105, 0.599, 0.024, 0.072, 0.014, gold)
    }
  }
  // Three hooded recessed brass footlights + soft additive golden light fans rising toward Madam.
  for (const x of [-0.37, 0, 0.37]) {
    slab(base, x, 0.254, 0.51, 0.118, 0.02, 0.084, bronze, 0.024)
    slab(base, x, 0.27, 0.51, 0.096, 0.018, 0.07, gold, 0.021)
    prism(base, x, 0.284, 0.512, 0.048, 0.034, 0.026, 6, gold, true, false)
    cut(base, x, 0.284, 0.506, 0.042, 0.028, 0.034, 0xfffcd4)
    for (const s of sides) cut(base, x + s * 0.05, 0.268, 0.514, 0.009, 0.009, 0.009, light)
    glowFace(
      [[x - 0.055, 0.275, 0.49], [x + 0.055, 0.275, 0.49], [x + 0.19, 0.98, 0.12], [x - 0.19, 0.98, 0.12]],
      0xffcf70,
      [0.55, 0.55, 0.04, 0.04],
    )
    glowFace(
      [[x - 0.08, 0.25, 0.48], [x + 0.08, 0.25, 0.48], [x + 0.14, 0.25, 0.24], [x - 0.14, 0.25, 0.24]],
      0xffda78,
      [0.48, 0.48, 0.05, 0.05],
    )
  }
  // Low miniature velvet brooch cushion & brass jeweler's showcase tray on the right deck corner (well below cloak hem).
  {
    const tray = local(base, 0.445, 0.246, 0.34, -0.42)
    slab(tray, 0, 0.016, 0, 0.15, 0.032, 0.118, gold, 0.018)
    slab(tray, 0, 0.034, 0, 0.13, 0.016, 0.098, plum, 0.014)
    slab(tray, 0, 0.044, 0, 0.114, 0.006, 0.082, berry, 0.01)
    brooch(local(tray, -0.03, 0.06, 0.008, 0.12), 0, 0, 0, 0.02, emerald)
    brooch(local(tray, 0.032, 0.06, -0.006, -0.12), 0, 0, 0, 0.02, 0x38d9ff)
    // Tiny tilted brass jeweler's monocle easel at rear of tray.
    const eas = local(tray, 0, 0.066, -0.026, 0, 0.22)
    loop(eas, 0, 0.02, 0, 0.024, 0.006, gold)
    cut(eas, 0, 0.02, 0.004, 0.016, 0.016, 0.004, 0xffe69c)
    slab(eas, 0, -0.016, 0, 0.008, 0.036, 0.008, bronze)
  }

  // ---- 2. INTRICATE LIVING TRINKET CUPBOARD CO-STAR (left corner of plinth) ----
  // An S-shaped stack of drawers leans across the left front corner. The feet,
  // open spare-eye drawer and hinge pins are solid on the return walk too.
  const toy = local(base, -0.458, 0.245, 0.344, 0.24)
  for (const s of sides)
    for (const t of sides) {
      const q = local(toy, 0.089 * s, 0, 0.063 * t, 0, 0.3 * s)
      cut(q, 0, 0.039, 0, 0.022, 0.044, 0.019, gold)
      slab(q, 0, 0.012, 0, 0.04, 0.018, 0.038, bronze, 0.007)
      cut(q, s * 0.014, 0.008, t * 0.014, 0.012, 0.011, 0.012, light)
    }
  function drawer(x, y, tilt, open) {
    const p = local(toy, x, y, 0, 0, tilt)
    slab(p, 0, 0, 0, 0.218, 0.116, 0.16, berry, 0.014)
    for (const s of sides) {
      slab(p, 0, s * 0.055, 0, 0.23, 0.014, 0.168, s > 0 ? red : plum, 0.012)
      slab(p, 0, s * 0.06, 0, 0.225, 0.005, 0.171, s > 0 ? gold : iris, 0.012)
    }
    panel(p, 0, 0, 0.081, 0.178, 0.092, night)
    const z = open ? 0.174 : 0.092
    if (open) {
      slab(p, 0, -0.034, 0.128, 0.164, 0.013, 0.104, plum)
      for (const s of sides) {
        slab(p, s * 0.081, -0.004, 0.127, 0.012, 0.069, 0.09, red)
        slab(p, s * 0.081, 0.031, 0.127, 0.013, 0.007, 0.092, gold)
      }
      eye(p, 0, 0.024, 0.106, 0.046, 0x38d9ff)
      const gq = local(p, 0, 0.026, 0.145)
      glowFace([gq(-0.06, -0.06, 0), gq(0.06, -0.06, 0), gq(0.06, 0.06, 0), gq(-0.06, 0.06, 0)], 0x38d9ff, [0.12, 0.12, 0.55, 0.55])
    }
    slab(p, 0, -0.004, z, 0.189, 0.085, 0.015, gold)
    panel(p, 0, -0.004, z + 0.009, 0.177, 0.074, berry)
    pull(p, 0, 0, z + 0.012, 0.026)
    for (const s of sides) {
      cut(p, s * 0.074, 0, z + 0.011, 0.006, 0.014, 0.004, light)
      stroke(p, [[s * 0.082, -0.03, z + 0.01], [s * 0.082, 0.03, z + 0.01], [s * 0.055, 0.03, z + 0.01]], 0.0032, gold)
    }
  }
  drawer(0.012, 0.114, 0.1, true)
  drawer(-0.019, 0.26, 0.023, false)
  // Glowing violet seam links & faceted brass joints between the staggered drawers.
  for (const [x, y] of [[-0.012, 0.19], [0.006, 0.352]]) {
    cut(toy, x, y, 0, 0.086, 0.075, 0.062, bronze)
    cut(toy, x, y, 0.035, 0.046, 0.048, 0.046, red)
    cut(toy, x, y, 0.066, 0.062, 0.012, 0.014, iris)
  }
  const head = local(toy, 0.024, 0.482, 0, 0, 0.204)
  slab(head, 0, 0, 0, 0.218, 0.228, 0.165, wine, 0.012)
  panel(head, 0, 0.002, 0.083, 0.194, 0.208, night)
  for (const s of sides) {
    slab(head, s * 0.102, 0, 0.085, 0.02, 0.222, 0.024, berry)
    slab(head, 0, s * 0.11, 0, 0.248, 0.019, 0.208, red, 0.012)
    slab(head, 0, s * 0.118, 0, 0.251, 0.006, 0.209, s > 0 ? gold : iris, 0.012)
  }
  peep(head, 0.032, 0.016, 0.087, 0.024)
  // Subtle lemon glow inside the dark cupboard cavity around its peeking eyes.
  {
    const gq = local(head, 0.032, 0.016, 0.092)
    glowFace([gq(-0.065, -0.038, 0), gq(0.065, -0.038, 0), gq(0.065, 0.038, 0), gq(-0.065, 0.038, 0)], 0xffe940, [0.15, 0.15, 0.45, 0.45])
  }
  const door = local(head, -0.104, -0.002, 0.097, -0.69)
  slab(door, 0.055, 0, 0, 0.11, 0.208, 0.022, gold)
  panel(door, 0.055, 0, 0.013, 0.098, 0.196, berry)
  // Carved golden keyhole escutcheon & double filigree curls on the ajar door.
  cut(door, 0.084, 0.006, 0.016, 0.014, 0.021, 0.016, light)
  cut(door, 0.084, -0.014, 0.016, 0.009, 0.016, 0.012, gold)
  cut(door, 0.084, 0.003, 0.024, 0.004, 0.01, 0.004, night)
  for (const s of sides) {
    hinge(head, -0.107, s * 0.074, 0.096, 0.05)
    stroke(
      door,
      [[0.022, s * 0.03, 0.015], [0.017, s * 0.078, 0.015], [0.066, s * 0.082, 0.015], [0.056, s * 0.058, 0.015], [0.041, s * 0.07, 0.015]],
      0.0038,
      gold,
    )
  }
  for (const s of sides) {
    const crest = [[0, 0.196], [0.054, 0.144], [0.106, 0.156], [0.138, 0.116]]
    for (let j = 1; j < crest.length; j++) {
      const [a, b] = crest[j - 1],
        [u, v] = crest[j]
      face([head(s * a, b, 0.095), head(s * u, v, 0.095), head(s * u, v, -0.086), head(s * a, b, -0.086)], red)
      for (const z of [-0.086, 0.095]) {
        const rim = [head(s * a, b, z), head(s * u, v, z)]
        if (v > 0.116) rim.push(head(s * u, 0.116, z))
        face([...rim, head(s * a, 0.116, z)], berry)
      }
    }
    stroke(head, [[0, 0.172, 0.098], [s * 0.052, 0.131, 0.098], [s * 0.099, 0.141, 0.098], [s * 0.124, 0.12, 0.098]], 0.0055, gold)
  }
  // Ruby cabochon finial crowning the cupboard pediment.
  cut(head, 0, 0.154, 0.1, 0.02, 0.034, 0.014, gold)
  cut(head, 0, 0.154, 0.111, 0.013, 0.022, 0.01, 0xff305a)
  cut(head, -0.004, 0.161, 0.12, 0.004, 0.006, 0.002, 0xffffff)
  // Articulated brass arm with spring collar & trefoil skeleton key reaching shy of the pendant.
  const arm = [[-0.373, 0.642, 0.379], [-0.293, 0.56, 0.36], [-0.193, 0.63, 0.323], [-0.153, 0.836, 0.289], [-0.108, 0.903, 0.255]]
  stroke(base, arm, 0.01, gold)
  for (const [idx, [x, y, z]] of arm.entries()) {
    cut(base, x, y, z, idx === 0 ? 0.024 : 0.019, idx === 0 ? 0.024 : 0.02, idx === 0 ? 0.022 : 0.018, idx === 0 ? bronze : light)
    if (idx === 0) loop(base, x, y, z + 0.012, 0.022, 0.005, gold)
  }
  // Trefoil double-loop key bow + tiny bit teeth.
  for (const s of sides) loop(base, -0.108 + s * 0.017, 0.903, 0.26, 0.017, 0.0045, gold)
  loop(base, -0.108, 0.92, 0.26, 0.013, 0.004, light)
  slab(base, -0.132, 0.878, 0.274, 0.018, 0.01, 0.006, gold)

  // ---- 3. MADAM LINING COUTURE SCULPT (brow crest, 3x4 jewel brooches, scroll hem & pendant) ----
  const cast = local(base, 0.03, 0.244, -0.12, 0.1)
  // A freestanding scalloped velvet shell behind the open mantle. Its
  // folded face stays behind z=-.52 (the rotated GLB reaches z=-.497).
  // Both reverse and front attach to the rear shoe on the plinth.
  {
    slab(base, 0, 0.27, -0.554, 1.146, 0.054, 0.112, bronze, 0.025)
    slab(base, 0, 0.294, -0.554, 1.12, 0.018, 0.103, gold, 0.021)
    const rib = (i, t, back = false) => {
      const a = (i * PI) / 32,
        x = -0.55 * cos(a)
      const y = 0.299 + t * (0.93 + 0.426 * sin(a) + 0.021 * cos(a * 16))
      return [x, y, back ? -0.601 : -0.549 - 0.022 * cos(a * 16)]
    }
    const levels = [0, 0.12, 0.53, 0.87, 1]
    for (let i = 0; i < 32; i++) {
      const c = i % 4 === 0 || i % 4 === 3 ? 0x452461 : 0x241737
      const gradient = [night, 0x522045, c, 0x3c2c65, 0x13102c]
      for (let j = 1; j < levels.length; j++) {
        const a = levels[j - 1],
          b = levels[j]
        clothFace([rib(i, a), rib(i + 1, a), rib(i + 1, b), rib(i, b)], [gradient[j - 1], gradient[j - 1], gradient[j], gradient[j]])
      }
      face([rib(i, 0, true), rib(i + 1, 0, true), rib(i + 1, 1, true), rib(i, 1, true)], wine, [0.28, 0.28, 0.73, 0.73])
      face([rib(i, 1), rib(i + 1, 1), rib(i + 1, 1, true), rib(i, 1, true)], bronze, [1.28, 1.6, 0.8, 0.65])
      for (const [t, r, col] of [[1, 0.013, gold], [0.973, 0.006, iris]]) {
        stroke(
          base,
          [i, i + 1].map(k => {
            const [x, y, z] = rib(k, t)
            return [x, y, z + 0.005]
          }),
          r,
          col,
        )
      }
    }
    for (const i of [0, 32]) {
      face([rib(i, 0), rib(i, 1), rib(i, 1, true), rib(i, 0, true)], wine)
      stroke(base, [rib(i, 0), rib(i, 1)], 0.014, bronze)
    }
  }
  // Graduated glossy obsidian pearl-bead crest along her tilted pale lilac brow (GLB-calibrated).
  for (let i = 0; i < 13; i++) {
    const t = i / 12,
      bx = -0.345 + t * 0.505,
      by = 1.168 + t * 0.092 - 0.018 * (t - 0.55) ** 2,
      bz = 0.232 + t * 0.024
    const r = 0.012 + 0.006 * sin(t * PI)
    cut(cast, bx, by, bz, r, r * 1.12, r, ink)
    cut(cast, bx - 0.003, by + 0.005, bz + r * 0.85, r * 0.36, r * 0.42, r * 0.2, 0xf6e6ff)
  }
  // Crisp twin white eye glints & gold rim ticks at her two distant outer brow eyes.
  for (const [ex, ey, ez] of [[-0.354, 1.103, 0.324], [0.154, 1.182, 0.322]]) {
    cut(cast, ex - 0.008, ey + 0.01, ez + 0.004, 0.006, 0.008, 0.003, 0xffffff)
    cut(cast, ex + 0.006, ey - 0.008, ez + 0.003, 0.0035, 0.0045, 0.002, 0xfff2c2)
  }
  // Delicate mulberry-and-gold filigree collar clasp at her high neckline.
  brooch(cast, -0.032, 0.935, 0.152, 0.019, 0xe6294a)
  // Braided golden pendant thread + sculpted faceted amber glass eye pendant with filigree bezel.
  stroke(cast, [[-0.198, 0.857, 0.268], [-0.132, 0.812, 0.267], [-0.061, 0.758, 0.265]], 0.004, light)
  loop(cast, -0.056, 0.778, 0.267, 0.011, 0.0035, gold)
  brooch(cast, -0.054, 0.744, 0.267, 0.034, 0xff9c1e)
  {
    const gp = local(cast, -0.054, 0.744, 0.285)
    for (let i = 0; i < 10; i++) {
      const ray = k => gp(0.11 * cos((k * PI) / 5), 0.13 * sin((k * PI) / 5), 0)
      glowFace([gp(0, 0, 0), ray(i), ray(i + 1)], 0xffa82b, [0.95, 0, 0])
    }
  }
  // Dazzling 3x4 golden-satin interior lining studded with distinct faceted jewel eye brooches
  // (exact colour order: lime/ruby/pearl, cobalt/EMPTY/amber, ruby/lime/cobalt, honey/pearl/ruby).
  const liningGems = [
    0xa9ee32, 0xe6294a, 0xf7efd8, 0x2e82f5, 0x000000, 0xffad28, 0xe6294a, 0x8be63a, 0x3a94ff, 0xffc642, 0xf7efd8, 0xe6294a,
  ]
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const idx = j * 3 + i
      const x = 0.221 + 0.104 * i - 0.011 * j,
        y = 0.767 - 0.11 * j + 0.013 * i,
        z = 0.022 + 0.024 * i + 0.012 * j
      if (i === 1 && j === 1) {
        // Single dark vacant socket with proud gold bezel ring & four tiny empty claw prongs.
        cut(cast, x, y, z + 0.006, 0.028, 0.028, 0.004, night)
        loop(cast, x, y, z + 0.012, 0.031, 0.007, gold)
        for (const a of [PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4])
          cut(cast, x + 0.03 * cos(a), y + 0.03 * sin(a), z + 0.015, 0.006, 0.006, 0.005, light)
      } else {
        brooch(cast, x, y, z + 0.008, 0.03, liningGems[idx])
      }
    }
  // Gold quilted diamond trim & scalloped scroll hem framing her open golden-satin lining.
  stroke(
    cast,
    [[0.165, 0.825, 0.018], [0.495, 0.845, 0.095], [0.465, 0.365, 0.126], [0.138, 0.348, 0.058], [0.165, 0.825, 0.018]],
    0.0065,
    gold,
  )
  for (let k = 0; k < 4; k++) {
    const t = k / 3
    cut(cast, 0.155 + t * 0.31, 0.352 + t * 0.014, 0.062 + t * 0.064, 0.012, 0.014, 0.008, light)
  }
  // Gold scroll piping tracing the hollow bell sleeve rim on viewer left.
  stroke(cast, [[-0.35, 0.82, 0.18], [-0.3, 0.72, 0.22], [-0.21, 0.68, 0.21], [-0.16, 0.76, 0.19]], 0.006, gold)

  // ---- 4. CABINET 13 ORNATE ARMOIRE SHOP (aligned at z = +0.6 on L1/W!) ----
  // The final 1.54 m of L1/W (plan z 67.93..69.46) is empty beyond the last portrait.
  // With z = +0.6, u=0.42 wraps the existing brass stile at plan z 68.32 and u=0.768
  // aligns directly behind the Cabinet 13 enamel badge at plan z 68.688.
  const wall = local(base, -2.05, 0, 0.6, PI / 2)
  function rail(x, y, w, c = wine) {
    slab(wall, x, y, -0.343, w, 0.047, 0.672, c, 0.023)
    panel(wall, x, y, -0.003, w - 0.028, 0.036, [bronze, bronze, gold, light])
    // Scalloped gold shelf-lip studs + brass tag clips.
    for (let i = 0; i < 3; i++) {
      const a = x + (i - 1) * w * 0.315
      panel(wall, a, y - 0.01, -0.001, 0.086, 0.024, 0xffcb7b)
      panel(wall, a, y - 0.011, 0.002, 0.054, 0.006, berry)
      cut(wall, a, y + 0.014, 0.003, 0.014, 0.01, 0.008, light)
    }
  }
  // Luminous peacock-blue diamond-quilted satin interiors with warm under-shelf lamp pools.
  function recess(x, y, w, h) {
    panel(wall, x, y, -0.62, w, h, [0x1c1444, 0x140e2d, 0x154d60, 0x2d8fa3])
    // Subtle quilted teal-indigo lozenge pattern across the cabinet back.
    const cols = Math.max(2, Math.round(w / 0.18)),
      rows = Math.max(2, Math.round(h / 0.24))
    for (let ci = 0; ci < cols; ci++)
      for (let ri = 0; ri < rows; ri++) {
        const cx = x - w * 0.46 + ((ci + 0.5) * w * 0.92) / cols,
          cy = y - h * 0.46 + ((ri + 0.5) * h * 0.92) / rows
        const dw = (w * 0.42) / cols,
          dh = (h * 0.42) / rows
        face(
          [wall(cx - dw, cy, -0.616), wall(cx, cy - dh, -0.616), wall(cx + dw, cy, -0.616), wall(cx, cy + dh, -0.616)],
          (ci + ri) % 2 ? 0x22687e : 0x173252,
          [0.72, 0.58, 1.18, 0.95],
        )
      }
    for (let i = 0; i < 3; i++) {
      const a = x + (i - 1) * w * 0.316
      face(
        [
          wall(a - w * 0.15, y - h * 0.46, -0.614),
          wall(a + w * 0.15, y - h * 0.46, -0.614),
          wall(a + 0.03, y + h * 0.46, -0.614),
          wall(a - 0.03, y + h * 0.46, -0.614),
        ],
        [0x13112e, 0x1a1239, 0x3ca0b0, 0x246b84],
      )
      slab(wall, a, y + h * 0.5 - 0.026, -0.18, 0.08, 0.015, 0.088, 0xfff0a4)
    }
    // Ornate gold-rimmed ogee valance arch at the top of each cabinet bay.
    archTrim(wall, x, y + h * 0.5 - 0.01, -0.026, w - 0.02, Math.min(0.14, h * 0.22), gold)
  }
  const shelves = [
    [0.218, 0.92, 0.355, 1.24],
    [0.757, 0.731, 0.619, 0.86],
    [1.334, 0.665, 0.403, 0.65],
    [1.334, 1.285, 0.403, 0.53],
    [0.757, 1.36, 0.619, 0.383],
  ]
  for (const [x, y, w] of [[0.764, 0.297, 1.47], [0.757, 1.16, 0.643], [1.334, 1.01, 0.446], [0.764, 1.58, 1.47]])
    rail(x, y, w)
  for (const [x, y, w, h] of shelves) recess(x, y, w, h)
  for (const x of [0.031, 0.42, 1.094, 1.561]) {
    // First stile at near edge (z 67.93), second wraps existing brass rod (z 68.32),
    // outer cheek closes north return (z 69.46).
    slab(wall, x, 1.06, -0.319, 0.064, 2.006, 0.632, berry, 0.014)
    panel(wall, x, 1.06, -0.001, 0.04, 1.91, [wine, plum, red, wine])
    stroke(wall, [[x, 0.12, 0.003], [x, 1.98, 0.003]], 0.0055, gold)
    for (const y of [0.32, 1.38, 1.859]) hinge(wall, x, y, 0.004, 0.106)
  }
  // Flaring three-lobe crown pediment with gilt scrollwork, hanging miniature key & Cabinet 13 enamel.
  slab(wall, 0.768, 1.839, -0.229, 1.506, 0.502, 0.45, wine, 0.027)
  const scroll = [
    [-0.039, 2.099, -0.009],
    [0.035, 2.178, -0.009],
    [0.163, 2.122, -0.009],
    [0.399, 2.116, -0.009],
    [0.623, 2.192, -0.009],
    [0.791, 2.25, -0.009],
    [1.024, 2.128, -0.009],
    [1.235, 2.094, -0.009],
    [1.459, 2.132, -0.009],
    [1.55, 2.2, -0.009],
  ]
  for (let i = 1; i < scroll.length; i++) {
    const [a, b] = scroll[i - 1],
      [x, y] = scroll[i]
    face([wall(a, 2.015, -0.003), wall(x, 2.015, -0.003), wall(x, y, -0.003), wall(a, b, -0.003)], [wine, wine, berry, red])
    face([wall(a, b, -0.003), wall(x, y, -0.003), wall(x, y, -0.43), wall(a, b, -0.43)], plum)
  }
  for (const [s, w, c] of [[0.025, 0.044, berry], [0.002, 0.013, gold]])
    stroke(
      wall,
      scroll.map(([x, y]) => [x, y - s, 0.01 - s * 0.25]),
      w,
      c,
    )
  // Crown gold fleuron finial + tiny hanging brass key under the "13".
  cut(wall, 0.791, 2.275, 0.006, 0.042, 0.06, 0.022, gold)
  cut(wall, 0.791, 2.275, 0.022, 0.018, 0.028, 0.012, 0x95ec61)
  stroke(wall, [[1.22, 1.65, 0.014], [1.22, 1.54, 0.014]], 0.006, gold)
  loop(wall, 1.22, 1.66, 0.014, 0.02, 0.005, light)
  slab(wall, 1.235, 1.555, 0.014, 0.024, 0.014, 0.008, gold)
  const enamel = new T.TextureLoader().load(cabinetLogo, requestRedraw)
  enamel.colorSpace = T.SRGBColorSpace
  enamel.anisotropy = 4
  const badge = new T.Mesh(new T.PlaneGeometry(1.456, 0.511), new T.MeshBasicMaterial({map: enamel, alphaTest: 0.36}))
  badge.position.copy(V(-39.036, G + 1.842, 68.688))
  badge.rotation.y = PI / 2
  badge.name = 'Cabinet 13'
  group.add(badge)
  // Small apothecary drawers along the base. Drawer 1 pops open to reveal watching lemon-yellow eyes.
  for (let i = 0; i < 5; i++) {
    const a = 0.16 + i * 0.301
    slab(wall, a, 0.166, -0.198, 0.294, 0.216, 0.358, wine, 0.009)
    panel(wall, a, 0.157, -0.017, 0.282, 0.162, gold)
    panel(wall, a, 0.157, -0.015, 0.268, 0.15, berry)
    if (i === 1) {
      panel(wall, a, 0.19, -0.011, 0.24, 0.118, night)
      peep(wall, a, 0.201, -0.008, 0.031)
      slab(wall, a, 0.126, 0.004, 0.252, 0.091, 0.064, red)
      panel(wall, a, 0.126, 0.038, 0.236, 0.076, berry)
      stroke(wall, [[a - 0.118, 0.168, 0.039], [a + 0.118, 0.168, 0.039]], 0.006, gold)
      const gd = local(wall, a, 0.201, 0)
      glowFace([gd(-0.09, -0.045, 0), gd(0.09, -0.045, 0), gd(0.09, 0.045, 0), gd(-0.09, 0.045, 0)], 0xfff240, [0.1, 0.1, 0.38, 0.38])
    }
    cut(wall, a, i === 1 ? 0.126 : 0.154, i === 1 ? 0.042 : -0.011, 0.038, 0.046, 0.017, gold)
    cut(wall, a, i === 1 ? 0.126 : 0.154, i === 1 ? 0.054 : -0.001, 0.015, 0.02, 0.008, light)
  }
  // Scalloped reveal theatre carton with inset miniature Madam Lining, tiny peeking cupboard & foil seal.
  function theatrePack(q) {
    slab(q, 0, 0.39, -0.13, 0.604, 0.784, 0.06, 0x47133b)
    panel(q, 0, 0.39, -0.098, 0.554, 0.718, [0x421d47, 0x2b1732, 0x402047, 0x5a3975])
    for (const s of sides) {
      slab(q, s * 0.286, 0.39, 0, 0.04, 0.784, 0.286, berry)
      slab(q, 0, 0.384 + s * 0.369, 0, 0.582, 0.048, 0.286, plum)
      panel(q, s * 0.276, 0.386, 0.144, 0.019, 0.756, gold)
      panel(q, 0, 0.386 + s * 0.373, 0.144, 0.546, 0.014, light)
      const profile = local(q, s * 0.307, 0.41, 0, (s * PI) / 2)
      cut(profile, 0, 0.14, 0, 0.11, 0.116, 0.01, 0x341733)
      cut(profile, 0, 0.14, 0.009, 0.096, 0.04, 0.008, 0xe9a0de)
      for (const k of sides) eye(profile, k * 0.066, 0.14, 0.017, 0.019, light)
      for (const k of sides) {
        face([q(s * 0.278, 0.39 + k * 0.368, 0.149), q(s * 0.165, 0.39 + k * 0.368, 0.149), q(s * 0.278, 0.39 + k * 0.25, 0.149)], gold)
        cut(q, s * 0.25, 0.39 + k * 0.334, 0.15, 0.016, 0.024, 0.008, berry)
      }
    }
    // Scalloped proscenium crown arch inside the reveal carton window.
    archTrim(q, 0, 0.735, 0.138, 0.52, 0.085, gold)
    const tiny = local(q, 0.054, 0.056, 0.003, 0, 0.042)
    slab(tiny, 0, 0.281, 0, 0.348, 0.452, 0.126, ink, 0.032)
    slab(tiny, -0.054, 0.278, 0.041, 0.066, 0.429, 0.067, red)
    slab(tiny, 0.098, 0.271, 0.076, 0.174, 0.366, 0.035, gold)
    for (let i = 0; i < 12; i++) {
      const x = 0.048 + (i % 3) * 0.051,
        y = 0.394 - 0.072 * Math.floor(i / 3)
      cut(
        tiny,
        x,
        y,
        0.097,
        0.024,
        0.024,
        0.012,
        [0xa7eb35, red, light, 0x3381ed, night, bronze, red, 0xa7eb35, 0x3381ed, bronze, light, red][i],
      )
    }
    const brow = local(tiny, -0.031, 0.547, 0.08, 0, 0.154)
    slab(brow, 0, 0, 0, 0.354, 0.086, 0.089, 0xe99be4, 0.026)
    for (let bi = 0; bi < 7; bi++) cut(brow, -0.13 + bi * 0.043, 0.048, 0.038, 0.012, 0.012, 0.01, ink)
    for (const s of sides) {
      eye(brow, s * 0.139, 0.002, 0.047, 0.031, light)
      slab(tiny, -0.047 + s * 0.027, 0.027, 0.021, 0.031, 0.065, 0.053, ink)
    }
    const mini = local(q, -0.17, 0.189, 0.061, 0, 0.096)
    slab(mini, 0, 0, 0, 0.13, 0.234, 0.101, red)
    panel(mini, 0, 0.044, 0.052, 0.11, 0.106, night)
    peep(mini, 0, 0.046, 0.055, 0.017)
    pull(mini, 0, -0.055, 0.053, 0.019)
    // Embossed foil collector seal medallion on lower-right front corner.
    cut(q, 0.225, 0.095, 0.152, 0.06, 0.076, 0.025, gold)
    cut(q, 0.225, 0.095, 0.179, 0.034, 0.05, 0.01, light)
    // Two crisp diagonal window glare streaks.
    for (const x of [0.119, 0.158])
      stroke(q, [[x, 0.707, 0.15], [x + 0.081, 0.603, 0.15]], 0.0045, 0xffe4c4)
  }
  theatrePack(local(wall, 0.757, 0.321, -0.215, -0.078))
  // Die-cut pendant blister cards on lavender, poison-green, ruby & aqua cards.
  function card(p, w, h, col, jewelCol) {
    const q = (u, v, z) => p(u * w, v * h, z)
    slab(q, 0, 0.46, 0, 0.96, 0.84, 0.022, col)
    slab(q, 0, 0.922, 0, 0.61, 0.133, 0.02, col)
    panel(q, 0, 0.932, 0.012, 0.31, 0.042, night)
    panel(q, 0, 0.429, 0.013, 0.811, 0.663, [wine, plum, ink, berry])
    for (const s of sides)
      stroke(q, [[s * 0.23, 0.759, 0.015], [0, 0.568, 0.019]], 0.014, gold)
    eye(p, 0, h * 0.406, 0.021, w * 0.375, jewelCol)
    cut(q, 0, 0.079, 0.017, 0.145, 0.045, 0.011, light)
  }
  const jewel = [0xffa92e, 0x70eeff, 0xea3e70, 0x95ec61, 0xbf83ff]
  for (let i = 0; i < 3; i++) card(local(wall, 1.194 + i * 0.14, 1.034, -0.086, -0.12), 0.128, 0.45, i % 2 ? 0xdcef60 : 0xca8eee, jewel[i])
  for (let i = 0; i < 5; i++) card(local(wall, 0.51 + i * 0.124, 1.186, -0.091, -0.13), 0.113, 0.311, i % 2 ? red : 0x8fdbe8, jewel[4 - i])
  rail(0.228, 0.91, 0.354)
  archTrim(wall, 0.228, 0.886, -0.026, 0.33, 0.078, gold)
  for (let i = 0; i < 2; i++) card(local(wall, 0.146 + i * 0.163, 0.934, -0.083, -0.145), 0.147, 0.51, i ? 0xafe76f : 0xa671de, jewel[i])
  // Nearest bay lower shelf: coiled-spring mint chattering mouths creature with red wind-up key + bottled glow + brooch cushion.
  const chatter = local(wall, 0.238, 0.32, -0.215, -0.14)
  slab(chatter, 0, 0.027, 0, 0.228, 0.054, 0.15, bronze, 0.022)
  // Visible golden coiled spring helix spine connecting the stacked jaws.
  for (let si = 0; si < 5; si++) {
    const sy = 0.075 + si * 0.082,
      sx = (si % 2 ? 1 : -1) * 0.032
    stroke(chatter, [[sx, sy, -0.01], [-sx, sy + 0.042, 0.015]], 0.011, gold)
  }
  for (let i = 0; i < 3; i++) {
    const q = local(chatter, 0, 0.094 + i * 0.164, 0, 0, 0.035 * (i - 1))
    for (const s of sides) {
      const lip = local(q, -0.096, 0.051, 0, 0, s * 0.31)
      slab(lip, 0.105, 0, 0, 0.238, 0.047, 0.123, 0x76edbb, 0.016)
      panel(lip, 0.105, -s * 0.016, 0.063, 0.222, 0.016, red)
      for (let j = 0; j < 5; j++) cut(lip, 0.058 + 0.035 * j, -s * 0.033, 0.05, 0.015, 0.02, 0.016, cream)
    }
  }
  slab(chatter, -0.134, 0.089, 0.018, 0.126, 0.013, 0.024, gold)
  for (const s of sides) loop(chatter, -0.206, 0.089 + 0.028 * s, 0.018, 0.031, 0.01, red)
  // Tiny bottled glowing aqua curio & velvet brooch stand beside the chattering spring creature.
  bottle(local(wall, 0.095, 0.32, -0.14, -0.08), 0, 0, 0, 1.08, 0x49b2d8, 0x76ffea)
  bottle(local(wall, 0.368, 0.32, -0.14, -0.22), 0, 0, 0, 0.92, 0xa250e8, 0xff96f0)
  // Tiny glowing apothecary bottles & miniature brooch stands tucked into the upper & middle bays.
  bottle(local(wall, 0.472, 1.186, -0.28, -0.1), 0, 0, 0, 0.95, 0xff9238, 0xffe878)
  bottle(local(wall, 1.045, 1.186, -0.28, -0.16), 0, 0, 0, 0.88, 0x48c4e8, 0x94ffee)
  // Far bay lower shelf: pink three-lidded hinged jewel cradle on gilded claw feet + tiny curio bottles.
  const cradle = local(wall, 1.325, 0.32, -0.185, -0.235)
  slab(cradle, 0, 0.058, 0, 0.276, 0.082, 0.2, berry, 0.028)
  slab(cradle, 0, 0.104, 0, 0.278, 0.017, 0.204, gold, 0.024)
  slab(cradle, 0, 0.208, -0.088, 0.268, 0.205, 0.046, 0xef629c, 0.016)
  panel(cradle, 0, 0.212, -0.064, 0.226, 0.162, plum)
  for (const s of sides) {
    cut(cradle, 0.088 * s, 0.022, 0.05, 0.026, 0.022, 0.034, gold)
    cut(cradle, 0.088 * s, 0.022, -0.05, 0.024, 0.02, 0.032, bronze)
  }
  for (let i = 0; i < 3; i++) {
    const q = local(cradle, (i - 1) * 0.074, 0.144 + 0.038 * (i % 2), 0.034)
    cut(q, 0, 0, 0, 0.055, 0.066, 0.052, 0xff75c4)
    brooch(q, 0, 0, 0.048, 0.027, jewel[i])
  }
  bottle(local(wall, 1.168, 0.32, -0.14, -0.18), 0, 0, 0, 0.96, 0x66e89a, 0xd8ff64)
  bottle(local(wall, 1.488, 1.034, -0.22, -0.22), 0, 0, 0, 0.86, 0xe84a86, 0xffb4d8)
  // Continuation above & below the two existing portrait rows (plan z 66.77..67.88), leaving portraits clear.
  for (const [x, y, h] of [[-0.57, 0.403, 0.383], [-0.57, 1.504, 0.497]]) {
    recess(x, y, 1.112, h)
    rail(x, y - h / 2, 1.135)
    for (let j = 0; j < 6; j++) {
      const q = local(wall, -1.04 + j * 0.176, y - h / 2 + 0.024, -0.124, -0.17)
      if (y < 1) {
        if (j % 3 === 1) bottle(q, 0, 0, 0, 1.25, [0x48c4e8, 0xe84a86, 0x9864f0][j % 3], jewel[j % 5])
        else card(q, 0.149, 0.304, j % 2 ? 0x94d8f4 : 0xcf80d8, jewel[j % 5])
      } else {
        slab(q, 0, 0.193, 0, 0.157, 0.386, 0.192, j % 2 ? plum : berry)
        panel(q, 0, 0.209, 0.098, 0.126, 0.268, ink)
        eye(q, 0, 0.228, 0.102, 0.053, jewel[(j + 2) % 5])
        panel(q, 0, 0.081, 0.102, 0.112, 0.014, gold)
      }
    }
  }

  // ---- 5. CHARMING WIDE-EYED TURQUOISE ALIEN PLUSH ONLOOKER HOLDING A LITTLE BAG ----
  // Stands tucked beside the back-right of the plinth (plan x -36.15, z 69.5),
  // leaving >1.25 m clear walkway to the theatre seats on the right.
  {
    const kid = local(base, 0.85, floor, -1.0, -0.34)
    // Soft dark contact shadow grounding both little boots onto the parquet.
    face(
      Array.from({length: 8}, (_, i) => kid(0.22 * cos((i * PI) / 4), 0.003, 0.16 * sin((i * PI) / 4))),
      0x180920,
    )
    // Dark plum legs & chunky little shoes.
    for (const s of sides) {
      slab(kid, s * 0.075, 0.16, 0, 0.086, 0.32, 0.092, 0x251438, 0.012)
      slab(kid, s * 0.078, 0.034, 0.022, 0.096, 0.068, 0.142, ink, 0.016)
    }
    // Flared butter-yellow smock tunic with pleated hem & warm ivory collar.
    prism(kid, 0, 0.605, 0, 0.235, 0.152, 0.58, 8, butter, true, true)
    prism(kid, 0, 0.34, 0, 0.242, 0.232, 0.042, 8, 0xd99e3e, false, false)
    prism(kid, 0, 0.9, 0, 0.156, 0.11, 0.055, 8, cream, true, false)
    // Butter-yellow smock sleeves reaching smoothly forward to lilac paws clutching the shopping bag.
    for (const s of sides) {
      const sh = [s * 0.15, 0.82, 0.02],
        el = [s * 0.17, 0.68, 0.11],
        hw = [0.055 + s * 0.055, 0.61, 0.185]
      stroke(kid, [sh, el, hw], 0.044, butter)
      cut(kid, el[0], el[1], el[2], 0.052, 0.054, 0.052, 0xe6b554)
      cut(kid, hw[0], hw[1], hw[2], 0.044, 0.04, 0.044, lilac)
    }
    // Claret-crimson Cabinet 13 shopping bag with golden cord handles & peeking-eye cupboard emblem!
    const bag = local(kid, 0.055, 0.4, 0.19, 0.14, 0.04)
    slab(bag, 0, 0, 0, 0.22, 0.245, 0.11, crimson, 0.012)
    panel(bag, 0, 0, 0.057, 0.195, 0.218, [velvet, berry, crimson, berry])
    // Golden cupboard logo outline + twin yellow peeking eyes on front of shopping bag.
    panel(bag, 0, 0.008, 0.059, 0.104, 0.132, gold)
    panel(bag, 0, 0.008, 0.061, 0.086, 0.114, night)
    peep(bag, 0, 0.016, 0.063, 0.015)
    for (const s of sides) {
      stroke(bag, [[s * 0.055, 0.12, 0.04], [s * 0.048, 0.195, 0.02], [0, 0.21, 0.01]], 0.0085, gold)
      stroke(bag, [[s * 0.055, 0.12, -0.04], [s * 0.048, 0.195, -0.02], [0, 0.21, -0.01]], 0.0085, bronze)
    }
    // Sculpted faceted turquoise alien head tilted slightly up-left toward Madam Lining & the cupboard!
    const kHead = local(kid, 0, 1.16, 0.02, -0.18, 0.08)
    prism(kHead, 0, -0.06, 0, 0.135, 0.22, 0.16, 8, tealLo, false, true)
    prism(kHead, 0, 0.08, 0, 0.22, 0.175, 0.18, 8, teal, true, false)
    cut(kHead, 0, 0.03, 0.08, 0.215, 0.155, 0.145, tealHi)
    // Cute slightly chamfered snout facet & subtle blush cheeks.
    cut(kHead, 0, -0.032, 0.19, 0.068, 0.042, 0.042, tealHi)
    // Two folded prismatic turquoise sensory ear-fins jutting proudly from the crown.
    for (const s of sides) {
      const fin = local(kHead, s * 0.215, 0.145, -0.01, s * 0.28, -s * 0.58)
      prism(fin, 0, 0.08, 0, 0.072, 0.028, 0.22, 5, tealHi, true, false)
      cut(fin, 0, 0.06, 0.022, 0.082, 0.135, 0.042, teal)
      cut(fin, s * 0.015, 0.02, 0.04, 0.045, 0.075, 0.02, tealLo)
    }
    // Huge shiny midnight-obsidian eyes with luminous twin white catchlights!
    for (const s of sides) {
      cut(kHead, s * 0.098, 0.012, 0.178, 0.064, 0.068, 0.042, night)
      cut(kHead, s * 0.098 - 0.018, 0.032, 0.218, 0.017, 0.021, 0.005, 0xffffff)
      cut(kHead, s * 0.098 + 0.016, -0.01, 0.215, 0.008, 0.009, 0.004, 0x8ef7f0)
    }
  }

  // ---- 6. ATMOSPHERIC VELVET THEATER DRAPES, WARM BRASS SCONCES & HANGING JEWEL LAMPS ----
  // Warm brass wall sconces high above the Cabinet 13 stiles (clear of head height).
  for (const [u, sy] of [[0.04, 2.14], [1.56, 2.18], [2.42, 2.32]]) {
    const sc = local(wall, u, sy, 0.03, 0)
    slab(sc, 0, 0, 0, 0.065, 0.18, 0.032, bronze, 0.012)
    slab(sc, 0, 0.01, 0.055, 0.024, 0.024, 0.095, gold)
    prism(sc, 0, 0.065, 0.11, 0.028, 0.062, 0.055, 6, gold, true, true)
    prism(sc, 0, 0.15, 0.11, 0.06, 0.042, 0.13, 6, 0xffe48a, true, false)
    prism(sc, 0, 0.225, 0.11, 0.058, 0.016, 0.04, 6, gold, true, false)
    glowFace([sc(-0.16, 0.02, 0.12), sc(0.16, 0.02, 0.12), sc(0.16, 0.3, 0.12), sc(-0.16, 0.3, 0.12)], 0xffc662, [0.1, 0.1, 0.52, 0.52])
  }
  // Overhead scalloped crimson-plum velvet theater valance swags framing the Cabinet 13 nook
  // (high at y 2.55..3.35, clear of Madam Lining & dark arch opening).
  {
    const swags = [
      [[-2.02, 2.78, -1.18], [-1.62, 2.62, -1.48], [-1.18, 2.82, -1.65]],
      [[1.12, 2.88, -1.92], [1.52, 2.62, -1.88], [1.98, 2.82, -1.72]],
      [[1.98, 2.82, -1.72], [2.42, 2.56, -1.48], [2.82, 2.78, -1.15]],
    ]
    for (const [a, m, b] of swags) {
      const topA = [a[0], a[1] + 0.68, a[2]],
        topM = [m[0], m[1] + 0.82, m[2]],
        topB = [b[0], b[1] + 0.68, b[2]]
      face([a, m, topM, topA], [velvet, crimson, wine, velvet])
      face([m, b, topB, topM], [crimson, velvet, velvet, wine])
      stroke(base, [a, m, b], 0.028, gold)
      tassel(base, m[0], m[1] - 0.02, m[2] + 0.02, 0.18, bronze, gold)
    }
    // Dramatic hanging theater curtain cords & gold bullion tassels flanking the dark arch right side.
    tassel(base, 1.38, 3.25, -1.88, 0.84, bronze, gold)
    tassel(base, 1.68, 3.25, -1.85, 1.12, gold, light)
    tassel(base, -1.42, 3.25, -1.48, 0.86, bronze, gold)
  }
  // Upgraded faceted hanging crystal jewel lamps high above the aisle with brass crowns & halos.
  for (const [i, x] of [1.48, 1.961, 2.571, 3.464].entries()) {
    const y = [2.38, 2.19, 2.621, 2.48][i]
    const p = local(wall, x, y, 0.31 + i * 0.083, -0.71)
    const gemCol = [0x45d5fb, 0xff4899, 0xffb845, 0x68f0d4][i]
    slab(p, 0, (7.48 - y) * 0.5, 0, 0.014, 7.48 - y, 0.014, bronze)
    prism(p, 0, 0.155, 0, 0.095, 0.042, 0.052, 6, gold, true, false)
    cut(p, 0, 0, 0, 0.112, 0.188, 0.108, gemCol)
    prism(p, 0, -0.185, 0, 0.01, 0.045, 0.055, 6, gold, false, true)
    cut(p, 0, 0.01, 0.106, 0.024, 0.078, 0.018, 0xfffbe0)
    glowFace([p(-0.24, -0.26, 0.08), p(0.24, -0.26, 0.08), p(0.24, 0.26, 0.08), p(-0.24, 0.26, 0.08)], gemCol, [0.08, 0.08, 0.48, 0.48])
  }

  // ---- 7. DAMSON HARLEQUIN PARQUET FLOOR, DOUBLE BRASS INLAY & GLOWING EYE-MOTIF GOBO ----
  // Declare reflected pools before tile() to keep declaration order strict (zero TDZ).
  const pools = [
    [-1.79, 0.12, 0.44, 2.35, 0x8d3556],
    [-1.25, -0.27, 0.26, 1.8, 0x36307e],
    [0.12, 1.08, 0.42, 0.62, 0x94382c],
    [0.925, -1.02, 1.18, 0.68, 0xa61d44],
    [1.25, 0.38, 0.52, 0.62, 0x492272],
    [0.92, 1.22, 0.42, 0.34, 0xb85828],
    [-0.35, 0.88, 0.34, 0.36, 0x964b26],
  ]
  const tile = (x, z, even) => {
    const col = shade(even ? 0x351730 : 0x25122c)
    for (const [a, b, w, h, c] of pools) {
      const strength = Math.exp(-(((a - x) / w) ** 2 + ((b - z) / h) ** 2))
      col.add(shade(c, strength))
    }
    const edge = Math.max(Math.abs(x), Math.abs(z))
    return col.multiplyScalar(Math.min(1, 0.18 + Math.max(0, edge - 0.55) * 2.95))
  }
  const step = 0.215
  for (let j = -11; j <= 12; j++)
    for (let i = -9; i <= 9; i++)
      if (!((i + j) % 2)) {
        const x = i * step,
          z = j * step
        const verts = [[x - step, floor, z], [x, floor, z + step], [x + step, floor, z], [x, floor, z - step]]
        face(
          verts,
          verts.map(([a, , b]) => tile(a, b, i % 2)),
        )
      }
  // Sweeping double brass floor inlay rings with specular shine.
  for (const r of [1.445, 1.506]) {
    for (let i = 0; i < 44; i++) {
      const arc = (k, u) => [u * cos((k * PI) / 22), floor + 0.0016, u * sin((k * PI) / 22)]
      const shine = 0.58 + 0.56 * cos(i * 0.43) ** 4
      face([arc(i, r), arc(i + 1, r), arc(i + 1, r + 0.019), arc(i, r + 0.019)], 0xd88c48, [shine, 0.72 * shine, 0.5 * shine, 0.7 * shine])
    }
  }
  // Dramatic glowing golden eye-motif floor gobo projection with radiating upper lashes!
  const gobo = (x, y, z) => [0.934 + x + 0.34 * y, floor + 0.0022 + z, 1.185 - 0.34 * x + y]
  const line = [[-0.325, 0, 0], [-0.15, 0.148, 0], [0.032, 0.178, 0], [0.18, 0.116, 0], [0.325, 0, 0]]
  // Outer warm golden aura ring & inner almond sclera glow.
  for (const s of sides)
    stroke(
      gobo,
      line.map(([x, y, z]) => [x, s * y, z]),
      0.019,
      0xf2a64f,
    )
  cut(gobo, 0, 0, 0.0008, 0.25, 0.135, 0, 0xdf823c)
  cut(gobo, 0, 0, 0.0014, 0.128, 0.152, 0, 0xffc05e)
  cut(gobo, 0, 0, 0.002, 0.031, 0.128, 0, 0x521830)
  cut(gobo, -0.045, -0.04, 0.0024, 0.024, 0.026, 0, 0xfff2be)
  // Radiating golden theatre-projection upper eyelashes along the top rim (-y = toward plinth).
  for (let li = -3; li <= 3; li++) {
    const lx = li * 0.078,
      ly = -(0.145 - 0.016 * li * li),
      ang = li * 0.28
    stroke(gobo, [[lx, ly, 0.001], [lx + 0.065 * sin(ang), ly - 0.088 * cos(ang), 0.001]], 0.012, 0xefa04b)
  }
  for (let i = 0; i < 16; i++) {
    const ray = k => gobo(0.51 * cos((k * PI) / 8), 0.35 * sin((k * PI) / 8), 0.004)
    glowFace([gobo(0, 0, 0.004), ray(i), ray(i + 1)], 0xffa845, [0.7, 0, 0])
  }

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(index)
  const shop = new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  shop.name = 'Cabinet 13 • trinket shop'
  shop.position.copy(V(-37, G, 68.5))
  group.add(shop)

  // M08b: scalloped midnight-iris velvet jacquard backing cloth (+1 draw call total).
  const cGeo = new T.BufferGeometry()
  cGeo.setAttribute('position', new T.Float32BufferAttribute(cPos, 3))
  cGeo.setAttribute('color', new T.Float32BufferAttribute(cRgb, 3))
  cGeo.setAttribute('uv', new T.Float32BufferAttribute(cUv, 2))
  cGeo.setIndex(cIdx)
  cGeo.computeVertexNormals()
  const jacquard = new T.TextureLoader().load(liningJacquard, requestRedraw)
  jacquard.colorSpace = T.SRGBColorSpace
  jacquard.wrapS = jacquard.wrapT = T.RepeatWrapping
  jacquard.anisotropy = 4
  const cloth = new T.Mesh(
    cGeo,
    new T.MeshStandardMaterial({map: jacquard, vertexColors: true, roughness: 0.92, metalness: 0, side: T.DoubleSide}),
  )
  cloth.name = 'Cabinet 13 • velvet backing'
  cloth.position.copy(V(-37, G, 68.5))
  group.add(cloth)

  // Single batched additive theatrical light & glow pass (+1 draw call total).
  const gGeo = new T.BufferGeometry()
  gGeo.setAttribute('position', new T.Float32BufferAttribute(gPos, 3))
  gGeo.setAttribute('color', new T.Float32BufferAttribute(gRgb, 3))
  gGeo.setIndex(gIdx)
  const glow = new T.Mesh(
    gGeo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.32,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  glow.name = 'Cabinet 13 • theatre glow'
  glow.position.copy(V(-37, G, 68.5))
  group.add(glow)
}
