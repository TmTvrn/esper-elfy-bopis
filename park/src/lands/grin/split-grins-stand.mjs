// The lit Split Grins counter and its six retail figures, Grin Theatre.
import {cos, sin, ctx, V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {G} from './theatre-plinth.mjs'
import {PI} from '../../people/figure-frame.mjs'
import grinLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/split-grins.webp?url&inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'

// Split Grins. The six cast clones retain the authored maps and normal detail.
// Add a theatrical overhead portrait key, signature coloured rim and pedestal
// up-bounce in the model frame so every real GLB face stays crisp and readable.
// Cast copies outside this case continue to use their unmodified material.
function grinLight(child, turn, colour, fill) {
  const c = cos(turn),
    s = sin(turn),
    lamp = new T.Color(colour)
  child.traverse(o => {
    if (!o.isMesh) return
    const g = o.geometry,
      {position: p, normal: n} = g.attributes
    const geo = new T.BufferGeometry(),
      rgb = new Float32Array(p.count * 3)
    for (const [k, v] of Object.entries(g.attributes)) geo.setAttribute(k, v)
    geo.setIndex(g.index)
    for (let i = 0; i < p.count; i++) {
      const u = n.getX(i) * c + n.getZ(i) * s,
        v = n.getY(i),
        w = n.getZ(i) * c - n.getX(i) * s
      const key = Math.max(0, 0.78 * w + 0.52 * v - 0.32 * u),
        crown = Math.max(0, v) ** 1.7
      const rim = (1 - Math.abs(w)) ** 2.7
      const pool = Math.max(0, 1 - p.getY(i) * 2.35) * (0.32 + Math.max(0, -v) * 0.92 + Math.max(0, 0.45 - v) * 0.45)
      const bounce = fill * (rim * 2.65 + pool * 2.35)
      rgb.set(
        [
          fill * (1.02 + key * 1.36 + crown * 0.38) + bounce * lamp.r,
          fill * (0.92 + key * 1.16 + crown * 0.32) + bounce * lamp.g,
          fill * (1.06 + key * 1.26 + crown * 0.26 + rim * 0.78) + bounce * lamp.b,
        ],
        3 * i,
      )
    }
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    o.geometry = geo
    const m = (o.material = o.material.clone())
    m.vertexColors = true
    if (m.emissiveMap) m.emissiveIntensity *= 1.62
    // Keep a little of the stage light when the gallery switches to night.
    m.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += .26 * diffuseColor.rgb;',
      )
    }
  })
}

export function grinCounter() {
  const cx = -25.25,
    wall = 60.4,
    group = ctx.groups.detailsG,
    stage = new T.Group()
  stage.position.copy(V(cx, G, wall))
  stage.rotation.y = PI // Right and forward from the guest's point of view.
  group.add(stage)
  const ink = 0x17071d,
    plum = 0x501338,
    wine = 0x8d113a,
    crimson = 0xb81442,
    berry = 0xdf1642,
    gold = 0xffb23a,
    gilt = 0xffe07d,
    amber = 0xba501c,
    bronze = 0x8c391b,
    ivory = 0xffedb0,
    opal = 0xfff8e1,
    peacock = 0x164a66,
    sides = [-1, 1],
    floor = -0.073
  const order = [
    // Cast, inscription, sculpt yaw, footlight, velvet, window height, fill.
    ['ribcage_brute', 'Gorehusk', 0, 0xff631f, 0x62233d, 0.817, 1.35],
    ['maw_maiden', 'Madame Devoura', 0, 0xfe1d59, 0x82104d, 0.961, 1.29],
    ['apron_ghoul', 'Tallowgob', 0, 0xbb4cff, 0x531876, 1.035, 1.19],
    ['mab_milktooth', 'Mab Milktooth', 0, 0xffb236, 0xc44b60, 0.974, 0.83],
    ['frill_gulper', 'Mirebelly', -1.18, 0x34ef7d, 0x0c5d58, 0.89, 1.42],
    ['seam_stalker', 'Hushlurk', -1.15, 0x24cced, 0x133969, 1.012, 1.4],
  ]
  const batch = () => ({pos: [], rgb: [], ix: []}),
    paint = batch(),
    glass = batch(),
    glow = batch(),
    colours = new Map()
  function tint(c, f = 1) {
    if (!colours.has(c)) colours.set(c, new T.Color(c))
    return colours.get(c).clone().multiplyScalar(f)
  }
  function face(pts, col, light, alpha) {
    const {pos, rgb, ix} = alpha ? glass : paint,
      first = pos.length / 3
    pts.forEach((p, i) => {
      pos.push(...p)
      const c = Array.isArray(col) ? col[i] : col
      const base = c.isColor ? (light ? c.clone().multiplyScalar(light[i] ?? 1) : c) : tint(c, light?.[i] ?? 1)
      rgb.push(...base.toArray())
      if (alpha) rgb.push(alpha[i])
      if (i >= 2) ix.push(first, first + i - 1, first + i)
    })
  }
  function glowFace(pts, col, tones) {
    const {pos, rgb, ix} = glow,
      first = pos.length / 3
    pts.forEach((p, i) => {
      pos.push(...p)
      const c = Array.isArray(col) ? col[i] : col
      rgb.push(...(c.isColor ? c : tint(c, tones?.[i] ?? 1)).toArray())
      if (i >= 2) ix.push(first, first + i - 1, first + i)
    })
  }
  const ring = (n, f) => Array.from({length: n}, (_, j) => f((2 * PI * j) / n, j))
  const oval = (x, y, z, w, h, n = 10) => ring(n, a => [x + w * cos(a), y + h * sin(a), z])
  function join(a, b, c, tones, alpha) {
    a.forEach((p, i) => {
      const j = (i + 1) % a.length
      face([p, a[j], b[j], b[i]], c, tones, alpha)
    })
  }
  function line(a, b, r, c) {
    const [x, y, z] = a,
      [u, v, w] = b,
      len = Math.hypot(u - x, v - y) || 0.0001,
      t = r / len,
      h = (v - y) * t,
      k = (x - u) * t
    face([[x - h, y - k, z], [u - h, v - k, w], [u + h, v + k, w], [x + h, y + k, z]], c, [0.48, 0.76, 1.15, 1.55])
  }
  function gem(x, y, z, w, h, c) {
    const tip = [x - w * 0.24, y + h * 0.19, z + w * 0.42],
      p = oval(x, y, z, w, h, 4)
    p.forEach((a, i) => face([a, p[(i + 1) % 4], tip], c, [0.65, 0.46, [1.35, 2.45, 0.88, 0.5][i]]))
  }
  function slab(x, y, z, w, h, d, c) {
    const row = t =>
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * w) / 2, y + (t * h) / 2, z + (v * d) / 2])
    const cap = row(1)
    join(row(-1), cap, c, [0.28, 0.54, 1.35, 0.95])
    face(cap, c, [0.44, 0.66, 1.36, 1.08])
  }
  function prism(x, y, z, rBot, rTop, h, n, c, capTop = true) {
    const lo = ring(n, a => [x + rBot * cos(a), y - h / 2, z + rBot * sin(a)])
    const hi = ring(n, a => [x + rTop * cos(a), y + h / 2, z + rTop * sin(a)])
    join(lo, hi, c, [0.38, 0.64, 1.26, 0.94])
    if (capTop && rTop > 0)
      face(
        hi,
        c,
        hi.map((_, i) => 1.12 + 0.2 * sin((i * PI * 2) / n)),
      )
  }
  // Faceted cut-opal crystal fang with brass-trimmed root cuff and specular ridge.
  function tooth(x, y, z, w, h, lean, c = opal, collar = false) {
    const crown = (t, r) => ring(6, a => [x + lean * t * t + w * r * cos(a), y - h * t, z + w * r * sin(a) * 0.84])
    const root = crown(-0.05, 0.96),
      a = crown(0, 0.92),
      b = crown(0.3, 1.03),
      d = crown(0.72, 0.54),
      tip = crown(1, 0.07)
    if (collar) join(root, a, gold, [0.5, 0.85, 1.45, 0.92])
    join(a, b, 0xffcfa0, [0.48, 0.34, 1.08, 1.22])
    join(b, d, c, [0.82, 1.26, 1.02, 0.58])
    join(d, tip, c, [0.92, 0.66, 1.32, 0.96])
    face(tip, ivory)
    gem(x - w * 0.25 + lean * 0.2, y - h * 0.44, z + w * 0.76, w * 0.12, Math.abs(h) * 0.13, 0xffffff)
  }
  // Warm carnival marquee bulb in a tiny brass bezel cup.
  function bulb(x, y, z, r = 0.026, col = 0xfff3b8) {
    const rim = oval(x, y, z - 0.006, r * 1.28, r * 1.28, 6),
      front = oval(x, y, z + 0.006, r * 0.92, r * 0.92, 6)
    join(rim, front, gold, [0.5, 0.85, 1.35, 0.95])
    face(
      front,
      col,
      front.map((_, i) => 1.1 + 0.25 * sin((i * PI) / 3)),
    )
    gem(x, y, z + 0.012, r * 0.65, r * 0.65, 0xffffff)
    const g = r * 3.4
    glowFace(
      [[x - g, y - g, z + 0.014], [x + g, y - g, z + 0.014], [x + g, y + g, z + 0.014], [x - g, y + g, z + 0.014]],
      0xffd268,
      [0.02, 0.02, 0.46, 0.46],
    )
  }

  // ---- 1. LOWER JAW STAGE FRONT, GOLD COUNTERTOP & GLOWING BITE-ARCHES ----
  slab(0, 0.134, 0.595, 4.51, 0.308, 1.19, plum)
  slab(0, 0.008, 0.621, 4.545, 0.048, 1.242, 0xab2947)
  slab(0, 0.028, 0.626, 4.568, 0.014, 1.254, gold)
  slab(0, 0.286, 0.631, 4.585, 0.026, 1.264, amber)
  slab(0, 0.312, 0.638, 4.612, 0.026, 1.278, gold)
  // Brushed bevel highlight lip along the golden countertop nose + painted bounce pools under each dais.
  face([[-2.306, 0.326, 1.278], [2.306, 0.326, 1.278], [2.295, 0.326, 1.175], [-2.295, 0.326, 1.175]], gilt, [0.75, 0.85, 1.2, 1.1])
  for (let i = 0; i < 6; i++) {
    const sx = (i - 2.5) * 0.75,
      col = order[i][3]
    const pool = ring(10, a => [sx + 0.35 * cos(a), 0.327, 0.76 + 0.46 * sin(a)])
    face(pool, tint(col, 0.48).add(tint(gold, 0.52)))
  }
  // Recessed dark-plum nameplate fascia with slim champagne piping above & below and slim gold dividers.
  slab(0, 0.205, 1.224, 4.44, 0.168, 0.056, bronze)
  slab(0, 0.28, 1.252, 4.45, 0.012, 0.022, gilt)
  slab(0, 0.13, 1.252, 4.45, 0.012, 0.022, gold)
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * 0.75
    slab(dx, 0.205, 1.264, 0.013, 0.136, 0.014, gold)
    gem(dx, 0.205, 1.273, 0.01, 0.026, gilt)
  }
  // Sturdy turned brass bun feet, corner gold jaw pilasters, and twin clusters of stubby lilac bottom teeth.
  for (const s of sides) {
    for (const z of [0.14, 1.13]) {
      prism(s * 2.09, -0.036, z, 0.12, 0.145, 0.074, 8, amber)
      prism(s * 2.09, -0.054, z, 0.14, 0.128, 0.026, 8, gold, false)
    }
    for (let i = 0; i < 3; i++) tooth(s * (2.186 - 0.064 * i), 0.038, 1.208, 0.043, -0.146 + 0.032 * i, -s * 0.015, 0xf2a6ff, true)
    slab(s * 2.238, 0.174, 1.196, 0.068, 0.292, 0.102, gold)
    gem(s * 2.238, 0.205, 1.25, 0.024, 0.065, gilt)
    gem(s * 2.238, 0.082, 1.25, 0.022, 0.028, 0xf09aff)
  }
  // Luminous magenta-lilac scalloped bite-arches + hooded recessed brass footlights along the bottom lip.
  for (let i = -2; i <= 2; i++) {
    const bx = i * 0.75
    const arch = (r, j) => [bx + r * cos((j * PI) / 8), 0.032 + r * 0.62 * sin((j * PI) / 8), 1.23]
    for (let j = 0; j < 8; j++) {
      face([[bx, 0.032, 1.23], arch(0.156, j), arch(0.156, j + 1)], [0xfff2ff, 0xb822d8, 0xf068ff])
      line(arch(0.164, j), arch(0.164, j + 1), 0.009, gold)
    }
    // Hooded miniature brass footlight brow over each lilac bite-arch.
    slab(bx, 0.024, 1.242, 0.24, 0.018, 0.044, bronze)
    slab(bx, 0.036, 1.248, 0.21, 0.01, 0.032, gilt)
    glowFace(
      [[bx - 0.22, 0.01, 1.245], [bx + 0.22, 0.01, 1.245], [bx + 0.18, 0.15, 1.245], [bx - 0.18, 0.15, 1.245]],
      0xf058ff,
      [0.58, 0.58, 0.08, 0.08],
    )
  }

  // ---- 2. DEEPENING RIBBED AMETHYST & PEACOCK-BLUE PALATE WITH 6 THEATER ALCOVE HALOS ----
  // Bake 6 localized warm-vs-cool theater halo gradients right onto the ribbed mouth back wall!
  function palateHalo(x, y) {
    const col = tint(0x1b0b2d)
    for (let i = 0; i < 6; i++) {
      const sx = (i - 2.5) * 0.75,
        dy = (y - 0.92) / 0.68,
        dx = (x - sx) / 0.46
      const s = Math.exp(-(dx * dx + dy * dy))
      col.add(tint(order[i][3], s * 0.38))
    }
    // Warm apricot theatre core behind center-right + peacock-teal depth wash toward outer ribs.
    const ty = (y - 1.05) / 0.72,
      tealS = Math.exp(-ty * ty) * Math.max(0, 1 - Math.abs(x) / 2.35)
    col.add(tint(peacock, tealS * 0.36))
    return col
  }
  // Recessed curved palate back plane painted with the 6 alcove halos.
  for (let ix = 0; ix < 24; ix++)
    for (let iy = 0; iy < 8; iy++) {
      const x0 = -2.26 + (ix * 4.52) / 24,
        x1 = -2.26 + ((ix + 1) * 4.52) / 24
      const y0 = 0.32 + (iy * 1.82) / 8,
        y1 = 0.32 + ((iy + 1) * 1.82) / 8
      const pts = [[x0, y0, 0.034], [x1, y0, 0.034], [x1, y1, 0.034], [x0, y1, 0.034]]
      face(
        pts,
        pts.map(([px, py]) => palateHalo(px, py)),
      )
    }
  // 6 receding architectural arch ribs transitioning amethyst -> deep peacock-teal with beveled luminous rims.
  const rib = (t, r, zOff = 0) => [r * 2.275 * cos(t), 0.32 + r * 2.04 * sin(t) ** 0.53, 0.046 + r * 0.095 + zOff]
  for (let k = 0; k < 6; k++)
    for (let j = 0; j < 28; j++) {
      const a = (j * PI) / 28,
        b = ((j + 1) * PI) / 28,
        r = 1 - k * 0.105
      const rimCol = k % 2 ? 0x46b0c8 : 0xb44496
      const bodyCol = k < 2 ? 0x3a1c52 : k < 4 ? 0x26295c : 0x173e57
      // Proud sculpted rib lip catching the stage bounce.
      face([rib(a, r, 0.022), rib(b, r, 0.022), rib(b, r - 0.024, 0.002), rib(a, r - 0.024, 0.002)], rimCol, [0.55, 0.72, 1.25, 1.42])
      // Recessed fluted arch wall tinted by the nearest figure's alcove light.
      const pts = [rib(a, r - 0.024, 0), rib(b, r - 0.024, 0), rib(b, r - 0.105, -0.012), rib(a, r - 0.105, -0.012)]
      face(
        pts,
        pts.map(([px, py]) => tint(bodyCol, 0.85).add(palateHalo(px, py).multiplyScalar(0.55))),
      )
    }

  // ---- 3. SCULPTED FANGED MONSTER-MOUTH PROSCENIUM ARCH, FILIGREE BROW & STARING EYES ----
  // Keep hem & all inner fangs strictly clear of the 6 real GLB faces!
  function hem(u) {
    return 1.872 - 0.052 * cos(13 * u) - 0.365 * Math.max(0, Math.min(1, (u - 1.21) * 1.36))
  }
  for (const s of sides) {
    const fold = (i, t) => {
      const u = (2.285 * i) / 48
      return [s * u, hem(u) + t * (0.47 + 0.095 * sin(u * 5)), 1.024 - 0.054 * (i % 2) - 0.16 * t * t + 0.032 * cos(u * 9)]
    }
    for (let i = 0; i < 48; i++) {
      for (const [a, b, c] of [[0, 0.18, wine], [0.18, 0.4, plum], [0.4, 0.78, crimson], [0.78, 1, wine]]) {
        face([fold(i, a), fold(i + 1, a), fold(i + 1, b), fold(i, b)], c, i % 2 ? [0.32, 1.65, 0.84, 0.18] : [0.92, 0.22, 0.28, 1.24])
      }
      const p = fold(i, 0),
        q = fold(i + 1, 0)
      // Braided bevel-gold filigree lip cord + weighted gold bullion fringe along the lower velvet arch.
      line(p, q, 0.016, gold)
      line([p[0], p[1] + 0.018, p[2] + 0.006], [q[0], q[1] + 0.018, q[2] + 0.006], 0.006, gilt)
      const drop = 0.052 + (i % 2) * 0.016
      face([p, q, [q[0], q[1] - drop, q[2]], [p[0], p[1] - drop + 0.008, p[2]]], i % 2 ? gold : gilt, [0.48, 0.82, 1.45, 0.72])
      // Upper arched crown piping + velvet return roof.
      const a = fold(i, 1),
        b = fold(i + 1, 1)
      line(a, b, 0.011, gold)
      face([a, b, [b[0], b[1], 0.03], [a[0], a[1], 0.03]], plum, [0.99, 0.5, 0.12, 0.22])
    }
    // Glossy diamond-cut opal fangs framing the upper brow without blocking any figure's face.
    for (const [x, w, h] of [
      [0.184, 0.076, 0.148],
      [0.355, 0.088, 0.172],
      [0.941, 0.112, 0.225],
      [1.193, 0.116, 0.245],
      [1.456, 0.106, 0.232],
      [1.732, 0.114, 0.185],
      [2.104, 0.154, 0.442],
    ]) {
      tooth(x * s, hem(x) + 0.042, 0.892, w, h, -s * w * 0.39, opal, x > 1.9)
    }
    // Warm carnival marquee bulbs tucked rhythmically along the arched brow lip.
    for (const u of [0.58, 1.08, 1.58, 1.98]) {
      bulb(s * u, hem(u) + 0.028, 1.032, 0.024)
    }
    // Lush crimson draped inner wing curtains flanking the stage edges (behind outer canines, clear of figures).
    for (let j = 0; j < 10; j++) {
      const edge = (k, y) => [s * (2.28 - k * (0.015 + 0.018 * Math.abs(y - 0.98))), y, 0.16 + 0.032 * k + 0.038 * (k % 2)]
      for (const [a, b] of [[0.325, 0.98], [0.98, 1.92]]) {
        face(
          [edge(j, a), edge(j + 1, a), edge(j + 1, b), edge(j, b)],
          j % 3 ? wine : crimson,
          j % 2 ? [1.06, 0.22, 0.1, 1.6] : [0.26, 1.52, 1.02, 0.16],
        )
      }
    }
    // Gold cord edge running down the inner edge of each wing curtain.
    line([s * 2.14, 0.33, 0.46], [s * 2.24, 1.52, 0.44], 0.012, gold)
    // Three staring amber glass eyes per velvet wing with sculpted bevel-gold filigree lids & lashes!
    for (const [i, u] of [1.393, 1.711, 2.038].entries()) {
      const x = s * u,
        y = [2.012, 1.898, 1.762][i]
      const lid = (r, z) => ring(12, a => [x + 0.196 * r * cos(a), y + 0.112 * r * sin(a) * (1 - 0.44 * Math.abs(cos(a))), z])
      // Dark velvet recessed socket + sculpted double bevel-gold filigree bezel.
      face(lid(1.24, 1.026), ink)
      join(lid(1.14, 1.038), lid(0.94, 1.092), gold, [0.34, 0.72, 1.46, 0.68])
      join(lid(1.16, 1.056), lid(1.06, 1.076), gilt, [0.6, 1.1, 1.5, 0.85])
      face(lid(0.94, 1.09), ink)
      // Layered fiery amber-to-lemon glowing iris + crisp slit pupil + twin specular catchlights.
      join(lid(0.86, 1.094), lid(0.56, 1.116), 0xff8a18, [0.46, 0.78, 1.62, 1.12])
      face(lid(0.56, 1.116), 0xffe64d)
      const px = x + s * [0.024, -0.034, 0.003][i]
      gem(px, y, 1.12, 0.019, 0.082, 0x14061a)
      gem(x - 0.042, y + 0.034, 1.132, 0.019, 0.021, 0xffffff)
      gem(x + 0.032, y - 0.024, 1.128, 0.009, 0.011, 0xfff3b8)
      // Sculpted gold corner finials & delicate filigree eyelash rays along upper brow.
      for (const cs of sides) gem(x + cs * 0.215, y, 1.065, 0.022, 0.016, gilt)
      for (let li = -2; li <= 2; li++) {
        const lx = x + li * 0.054,
          ly = y + 0.092 - 0.012 * li * li
        line([lx, ly, 1.088], [lx + li * 0.022, ly + 0.038, 1.078], 0.005, gold)
      }
      glowFace(
        [[x - 0.18, y - 0.12, 1.134], [x + 0.18, y - 0.12, 1.134], [x + 0.18, y + 0.12, 1.134], [x - 0.18, y + 0.12, 1.134]],
        0xffae2e,
        [0.06, 0.06, 0.34, 0.34],
      )
    }
    // Exposed brass spring pillars, jewelled end caps & 3D helical coils bolting the SPLIT GRINS marquee.
    slab(s * 1.338, 2.176, 1.045, 0.072, 0.305, 0.082, amber)
    slab(s * 1.338, 2.176, 1.088, 0.044, 0.258, 0.018, gold)
    for (const y of [2.046, 2.306]) {
      prism(s * 1.338, y, 1.06, 0.056, 0.056, 0.042, 8, gold)
      gem(s * 1.338, y, 1.096, 0.046, 0.042, gilt)
    }
    for (let j = 0; j < 6; j++) {
      const sx0 = s * (1.124 + j * 0.033),
        sx1 = s * (1.154 + j * 0.033)
      line([sx0, 2.118, 1.082], [sx1, 2.23, 1.086], 0.011, ivory)
      line([sx0, 2.118, 1.074], [sx1, 2.23, 1.072], 0.009, bronze)
    }
  }
  // Raised illuminated SPLIT GRINS logo mark (exact asset, crisp & unobstructed).
  const logo = new T.TextureLoader().load(grinLogo, requestRedraw)
  logo.colorSpace = T.SRGBColorSpace
  const badge = new T.Mesh(new T.PlaneGeometry(2.376, (2.376 * 376) / 1254), new T.MeshBasicMaterial({map: logo, alphaTest: 0.4}))
  badge.position.set(0, 2.075, 1.146)
  stage.add(badge)
  // Scalloped dark-plum & gold-beveled marquee shadowbox backing behind the logo.
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.207
    join(oval(x, 2.052, 0.987, 0.178, 0.285), oval(x, 2.052, 1.131, 0.171, 0.281), 0x561537, [0.25, 0.63, 0.95, 1.12])
    join(oval(x, 2.052, 1.126, 0.174, 0.284), oval(x, 2.052, 1.132, 0.166, 0.276), gold, [0.5, 0.9, 1.4, 0.9])
    face(oval(x, 2.052, 1.131, 0.166, 0.276), ink)
  }

  // ---- 4. CHUNKY SPRING-LOADED LUMINOUS JEWEL BUTTONS (EXACT ORDER & PICTOGRAMS) ----
  function button(x, i, c) {
    const y = 0.082
    // Wide beveled antique-gold base collar anchored into the plinth lip.
    const baseRing = (r, z) => ring(12, a => [x + r * 0.152 * cos(a), y - 0.038 + r * 0.045 * sin(a), z])
    join(baseRing(1.06, 1.198), baseRing(0.96, 1.224), amber, [0.32, 0.65, 1.15, 0.85])
    join(baseRing(0.96, 1.224), baseRing(0.78, 1.228), gold, [0.55, 1.05, 1.5, 0.9])
    // Dark recessed plunger column + 4 sculpted golden coiled spring rings visibly lifting the button!
    slab(x, 0.05, 1.214, 0.098, 0.086, 0.032, ink)
    for (let k = 0; k < 4; k++) {
      const sy = 0.034 + k * 0.019
      line([x - 0.076, sy, 1.226], [x + 0.076, sy + 0.01, 1.229], 0.0085, gold)
      line([x - 0.07, sy + 0.004, 1.23], [x + 0.07, sy + 0.013, 1.232], 0.0038, gilt)
    }
    // Faceted octagonal beveled brass bezel + luminous domed jewel press face.
    const cap = (r, z) =>
      ring(8, a => {
        const t = a + PI / 8
        return [x + r * 0.142 * cos(t), y + r * 0.088 * sin(t), z - r * 0.018 * sin(t)]
      })
    join(cap(1.02, 1.204), cap(1.02, 1.234), amber, [0.26, 0.55, 1.04, 0.96])
    join(cap(1.02, 1.234), cap(0.865, 1.246), gold, [0.52, 1.15, 1.72, 0.78])
    join(cap(0.865, 1.246), cap(0.69, 1.258), c, [0.38, 0.74, 1.22, 1.45])
    face(cap(0.69, 1.258), c, [1.25, 1.72, 1.35, 1.52, 1.42, 1.08, 0.82, 0.74])
    // Glossy inner rim specular crescent + soft colored additive button glow halo.
    const sheen = cap(0.58, 1.26)
    face([sheen[1], sheen[2], sheen[3], [x, y + 0.016, 1.26]], tint(c, 0.55).add(tint(0xffffff, 0.45)))
    glowFace(
      [[x - 0.17, y - 0.11, 1.266], [x + 0.17, y - 0.11, 1.266], [x + 0.17, y + 0.11, 1.266], [x - 0.17, y + 0.11, 1.266]],
      c,
      [0.08, 0.08, 0.48, 0.48],
    )
    // Raised crisp ivory pictograms in exact invariant order (0 rib, 1 eye, 2 glove, 3 tooth, 4 bubbles, 5 claws).
    const p = (u, v) => [x + 0.056 * u, y + 0.045 * v, 1.263 - 0.01 * v]
    const mark = (a, b, r = 0.0065) => line(p(...a), p(...b), r, opal)
    const disc = (a, b, r, col = opal) =>
      face(
        ring(8, t => p(a + r * cos(t), b + r * sin(t))),
        col,
      )
    if (i === 0) {
      mark([0, -0.67], [0, 0.72])
      for (let j = 0; j < 3; j++)
        for (const s of sides) {
          const v = 0.77 - j * 0.57
          mark([0, v], [s * (0.55 + j * 0.14), v - 0.13])
          mark([s * (0.55 + j * 0.14), v - 0.13], [s * (0.69 + j * 0.14), v - 0.38])
        }
    } else if (i === 1) {
      face([p(-1.11, 0), p(-0.47, 0.68), p(0.47, 0.68), p(1.11, 0), p(0.47, -0.68), p(-0.47, -0.68)], opal)
      face([p(-0.24, 0), p(0, 0.67), p(0.24, 0), p(0, -0.67)], wine)
    } else if (i === 2) {
      disc(0, -0.14, 0.61)
      for (let j = 0; j < 5; j++) mark([(j - 2) * 0.21, 0], [(j - 2) * 0.398, 0.96 - 0.155 * (j - 2) ** 2], 0.0068)
    } else if (i === 3) {
      for (const s of sides)
        face([p(0, 0.63), p(0.42 * s, 0.87), p(0.82 * s, 0.62), p(0.56 * s, -0.91), p(0.32 * s, -0.79), p(0, -0.08)], opal)
    } else if (i === 4) {
      for (const [a, b, r] of [[-0.54, -0.27, 0.51], [0.47, -0.35, 0.38], [0.21, 0.54, 0.47]]) {
        disc(a, b, r)
        disc(a + 0.033, b - 0.071, r * 0.55, c)
      }
    } else {
      for (const d of [-0.6, 0, 0.6]) face([p(d - 0.42, -0.83), p(d - 0.2, 0.28), p(d + 0.37, 0.86), p(d + 0.1, 0.1)], opal)
    }
  }

  // ---- 5. SIX ORIGINAL RETAIL GLBS, INDIVIDUALLY LIT PORTRAIT ALCOVES & CRAFTED PEDESTALS ----
  const foot = 0.421,
    dz = 0.75
  const haloCols = [0xff8c38, 0xff3a78, 0xc968ff, 0xffd678, 0x46ff96, 0x42e4ff]
  order.forEach(([id, name, turn, c, cloth, h, fill], i) => {
    const x = (i - 2.5) * 0.75
    const mount = new T.Group()
    mount.addEventListener('childadded', ({child}) => grinLight(child, turn, c, fill))
    group.add(mount)
    placeCast(mount, id, V(cx - x, G + foot, wall + dz), [0.69, 1.04, 0.84], PI, false, turn)
    ctx.sign(name, cx - x, G + 0.205, wall + 1.266, 0.722, 0.137, '#30102b', PI, '#fff0bc')
    button(x, i, c)

    // Opened foil-bordered take-home carton forming a dramatic lit portrait alcove behind each figure.
    const carton = (u, y, z) => [x + u, y, z + 0.196 + u * (i - 2.5) * 0.057]
    const low = 0.333,
      top = foot + h - 0.072
    const card = (w, base, roof, z) => [
      carton(-w, base, z),
      carton(-w, roof - 0.102, z),
      carton(0, roof, z),
      carton(w, roof - 0.102, z),
      carton(w, base, z),
    ]
    const a = card(0.322, low, top, 0),
      b = card(0.308, low, top - 0.016, 0.008),
      d = card(0.254, low, top - 0.086, 0.014)
    join(a, b, gold, [0.32, 0.68, 1.45, 0.66])
    join(b, d, cloth, [1.62, 1.08, 0.38, 0.56])
    const inset = card(0.242, low + 0.008, top - 0.101, 0.018)
    join(d, inset, gilt, [0.58, 0.42, 0.92, 0.44])
    // Multi-zone lit portrait window gradient: warm-vs-cool theater halo radiating behind the silhouette!
    const midY = low + (top - low) * 0.52,
      cxPt = carton(0, midY, 0.02)
    const coreCol = tint(haloCols[i], 0.72).add(tint(0xfff0d4, 0.32))
    const edgeCol = tint(cloth, 0.38).add(tint(c, 0.26))
    const topCol = tint(cloth, 0.24)
    const rimPts = inset
    for (let k = 0; k < rimPts.length; k++) {
      const p0 = rimPts[k],
        p1 = rimPts[(k + 1) % rimPts.length]
      const c0 = k === 0 || k === 4 ? tint(c, 0.55).add(tint(0xffd2a0, 0.14)) : k === 2 ? topCol : edgeCol
      const c1 = k === 4 || k === 3 ? tint(c, 0.55).add(tint(0xffd2a0, 0.14)) : k === 1 ? topCol : edgeCol
      face([cxPt, p0, p1], [coreCol, c0, c1])
    }
    // Crest diamond finial & top corner gold filigree accents on each portrait carton.
    const peak = carton(0, top + 0.006, 0.016)
    gem(peak[0], peak[1], peak[2], 0.028, 0.042, gilt)
    gem(peak[0], peak[1], peak[2] + 0.012, 0.014, 0.022, c)
    for (const s of sides) {
      const wing = carton(s * 0.364, low, 0.078),
        end = carton(s * 0.364, top - 0.168, 0.078)
      face([carton(s * 0.322, low, 0), wing, end, carton(s * 0.322, top - 0.102, 0)], cloth, [0.24, 0.72, 0.98, 0.46])
      line(wing, end, 0.0055, gold)
      // Crisp cutaway clear-blister edge sheen strictly on the opened side wings (NEVER blocking the GLB face!).
      const bl0 = carton(s * 0.366, low + 0.02, 0.082),
        bl1 = carton(s * 0.366, top - 0.172, 0.082)
      const bl2 = carton(s * 0.344, top - 0.162, 0.128),
        bl3 = carton(s * 0.344, low + 0.02, 0.128)
      face([bl0, bl1, bl2, bl3], opal, null, [0.14, 0.42, 0.28, 0.08])
      const [u, , v] = carton(0.278 * s, 0, 0.024)
      line([u, low, v], [u, top - 0.104, v], 0.0026, gold)
      for (const f of [0.31, 0.76]) {
        const y = low + (top - low) * f
        gem(u, y, v + 0.006, 0.04, 0.046, gold)
        gem(u, y, v + 0.022, 0.01, 0.034, ink)
      }
    }
    // Soft additive portrait backdrop halo + overhead milk-tooth spotlight shaft BEHIND the figure (z <= 0.56)
    // so every silhouette pops without ever hazing or washing out the real GLB face at z = 0.75!
    const spotX = x,
      spotY = hem(Math.abs(x)) - 0.035,
      spotZ = 0.62
    gem(spotX, spotY + 0.015, spotZ + 0.06, 0.024, 0.032, 0xfff6cf)
    glowFace(
      [[spotX - 0.045, spotY, spotZ], [spotX + 0.045, spotY, spotZ], [x + 0.34, foot, 0.36], [x - 0.34, foot, 0.36]],
      haloCols[i],
      [0.42, 0.42, 0.08, 0.08],
    )
    glowFace(
      [[x - 0.26, low + 0.06, 0.24], [x + 0.26, low + 0.06, 0.24], [x + 0.24, top - 0.12, 0.24], [x - 0.24, top - 0.12, 0.24]],
      haloCols[i],
      [0.32, 0.32, 0.14, 0.14],
    )

    // Individually crafted glowing pedestal dais (softened square footprint clearing all claws & feet).
    const sq = v => Math.sign(v) * Math.sqrt(Math.abs(v))
    const lip = (y, r, depth = 0.437) => ring(16, a => [x + 0.36 * r * sq(cos(a)), y, dz + depth * r * sq(sin(a))])
    const trim = [0xff8d32, 0xffdb74, 0xffb725, 0xfff5bb, 0x96ff64, 0x91ffea][i]
    const base = lip(0.325, 0.976),
      rim = lip(0.351, 1.005),
      edge = lip(0.398, 1.005),
      topEdge = lip(0.418, 0.988)
    join(base, rim, amber, [0.32, 0.66, 1.24, 0.88])
    join(rim, edge, cloth, [0.64, 0.24, 1.72, 0.88])
    join(edge, topEdge, trim, [0.72, 0.98, 1.58, 0.9])
    const core = lip(foot, 0.874),
      innerRing = lip(foot + 0.0008, 0.56)
    join(topEdge, core, c, [1.72, 0.96, 0.68, 1.25])
    // Luminous radial dais top surface (bright glowing center disk fading to rich tinted outer ring).
    join(core, innerRing, tint(c, 0.62).add(tint(cloth, 0.38)), [0.85, 0.92, 1.28, 1.22])
    face(innerRing, tint(c, 0.65).add(tint(0xfff5d6, 0.35)))
    // Handcrafted per-character front dais ornaments (rivets, opera scallops, honey drips, pearls, bubbles, cyan pips).
    for (let j = 0; j < 8; j++) {
      const [u, , z] = rim[j],
        [v, , w] = rim[j + 1],
        a = (u + v) / 2,
        b = (z + w) / 2
      if (i === 1 || i === 2 || i === 5) {
        const size = i === 1 ? 0.042 : i === 2 ? 0.024 + 0.022 * (j % 2) : 0.018
        face([[u, 0.401, z + 0.002], [v, 0.401, w + 0.002], [a, 0.392 - size, b + 0.007]], trim, [0.58, 1.35, 0.88])
      }
      if (i === 3) {
        // Mab Milktooth: gleaming champagne pearl studs around her music-box base.
        gem(a, 0.376, b + 0.01, 0.022, 0.022, 0xfff6d2)
      } else if (i === 4) {
        // Mirebelly: round glowing chartreuse-emerald bubbles around the jade base.
        gem(a, 0.375, b + 0.012, 0.028, 0.026, 0x9eff52)
      } else {
        gem(a, 0.374, b + 0.009, i === 0 ? 0.02 : 0.019, i === 0 ? 0.02 : 0.026, i % 2 === 0 ? trim : gold)
      }
    }
    // Crisp elliptical baked contact shadows directly under each figure's real feet/claws.
    const shadow = (u, v, w, d) =>
      face(
        ring(9, t => [x + u + w * cos(t), foot + 0.0016, dz + v + d * sin(t)]),
        ink,
      )
    if (i === 0) {
      for (const s of sides) shadow(0.244 * s, 0.126, 0.102, 0.118)
    } else if (i === 2 || i === 3) {
      for (const s of sides) shadow(i === 2 ? s * 0.197 - 0.029 : s * 0.052 - 0.027, i === 2 ? s * 0.087 : 0, 0.085, 0.089)
    } else if (i === 5) {
      shadow(-0.112, 0.012, 0.121, 0.095)
      shadow(0.253, 0.169, 0.101, 0.123)
    } else shadow(0, 0.004, 0.338, 0.342)
  })

  // ---- 6. FAR-LEFT SWEPT CRIMSON VELVET CURTAIN, 3D ZIPPER TIEBACK & WINDUP TEETH RACK ----
  // Sweep cleanly past the left frame edge (x = -4.55..-3.22, inside the solid south wall before x = -5.42).
  const pleat = (j, y) => [-4.55 + j * (0.084 + 0.042 * Math.abs(y - 1.284)), y, 0.11 + 0.064 * (j % 2)]
  for (let j = 0; j < 13; j++) {
    for (const [a, b] of [[0.048, 1.284], [1.284, 2.74]]) {
      face(
        [pleat(j, a), pleat(j + 1, a), pleat(j + 1, b), pleat(j, b)],
        j % 3 ? wine : crimson,
        j % 2 ? [1.62, 0.18, 0.28, 1.12] : [0.18, 1.08, 1.82, 0.22],
      )
    }
    const b0 = pleat(j, 0.048),
      b1 = pleat(j + 1, 0.048)
    line(b0, b1, 0.021, gold)
    // Weighted gold bullion fringe along the sweeping bottom hem.
    face([b0, b1, [b1[0], b1[1] - 0.095, b1[2]], [b0[0], b0[1] - 0.085, b0[2]]], j % 2 ? gold : gilt, [0.55, 0.9, 1.42, 0.72])
  }
  // Diagonal gold bullion fringe along the swept upper-right swag edge of the left curtain.
  const diagTop = pleat(13, 2.74),
    diagMid = pleat(13, 1.284)
  line(diagMid, diagTop, 0.02, gold)
  for (let k = 0; k < 8; k++) {
    const t0 = k / 8,
      t1 = (k + 1) / 8
    const p0 = [diagMid[0] + (diagTop[0] - diagMid[0]) * t0, diagMid[1] + (diagTop[1] - diagMid[1]) * t0, diagMid[2] + 0.01]
    const p1 = [diagMid[0] + (diagTop[0] - diagMid[0]) * t1, diagMid[1] + (diagTop[1] - diagMid[1]) * t1, diagMid[2] + 0.01]
    face(
      [p0, p1, [p1[0] + 0.055, p1[1] - 0.052, p1[2]], [p0[0] + 0.055, p0[1] - 0.052, p0[2]]],
      k % 2 ? gold : gilt,
      [0.5, 0.85, 1.4, 0.75],
    )
  }
  // Chunky sculpted 3D golden zipper-pull tieback cinching the curtain!
  slab(-3.72, 1.284, 0.195, 0.72, 0.068, 0.034, gold)
  slab(-3.72, 1.284, 0.215, 0.68, 0.024, 0.014, gilt)
  slab(-3.36, 1.284, 0.225, 0.095, 0.115, 0.046, amber)
  slab(-3.36, 1.284, 0.248, 0.076, 0.092, 0.024, gold)
  // Fat beveled teardrop zipper pull-tab with dark cutout slot hanging below the slider.
  const pullPts = [
    [-3.36, 1.23, 0.246],
    [-3.435, 1.145, 0.252],
    [-3.415, 1.035, 0.256],
    [-3.36, 1.005, 0.258],
    [-3.305, 1.035, 0.256],
    [-3.285, 1.145, 0.252],
  ]
  const pullBk = pullPts.map(([u, v, w]) => [u, v, w - 0.028])
  join(pullBk, pullPts, amber, [0.45, 0.75, 1.3, 0.9])
  face(pullPts, gold, [1.35, 1.15, 0.95, 0.85, 1.05, 1.25])
  face(oval(-3.36, 1.095, 0.26, 0.024, 0.044, 6), ink)
  // Three-tier brass rack of translucent windup chattering-teeth novelties on the left wall.
  for (let j = 0; j < 3; j++) {
    const x = -2.76,
      y = 0.496 + j * 0.477
    slab(x, y + 0.168, 0.124, 0.532, 0.026, 0.038, amber)
    for (const s of sides) {
      prism(x + s * 0.274, y + 0.168, 0.134, 0.024, 0.024, 0.026, 6, gold)
      line([x + s * 0.078, y + 0.174, 0.144], [x + s * 0.078, y + 0.092, 0.149], 0.006, gold)
      // Inner dark jaw mouth + glossy red/wine gums + translucent pale-rose acrylic novelty shell.
      slab(x, y + s * 0.058, 0.154, 0.29, 0.052, 0.118, j === 1 ? wine : berry)
      face(
        [
          [x - 0.14, y + s * 0.085, 0.216],
          [x + 0.14, y + s * 0.085, 0.216],
          [x + 0.14, y + s * 0.032, 0.216],
          [x - 0.14, y + s * 0.032, 0.216],
        ],
        0xffd4e4,
        null,
        [0.18, 0.34, 0.22, 0.12],
      )
      for (let k = -2; k <= 2; k++) {
        const u = x + k * 0.052,
          v = y + s * (0.026 + 0.004 * (k % 2))
        face(oval(u, v, 0.215, 0.024, 0.025, 6), opal, [0.88, 0.98, 1.15, 1.06, 0.56, 0.64])
      }
      // Gleaming twin-loop brass windup key jutting to the right.
      join(
        oval(x + 0.232, y + 0.035 * s, 0.176, 0.038, 0.038, 8),
        oval(x + 0.232, y + 0.035 * s, 0.182, 0.02, 0.02, 8),
        gold,
        [0.58, 1.32, 0.88, 0.54],
      )
    }
    slab(x, y, 0.148, 0.268, 0.038, 0.08, ink)
    line([x + 0.13, y, 0.17], [x + 0.224, y, 0.174], 0.013, gold)
  }

  // ---- 7. RIGHT-WALL HINGED BRASS LAMP & CROPPED CURIO MERCH POLISH ON L1/W ----
  // Hinged brass wall lamp mounted on west wall (x = 2.54) above the dark recess right of Split Grins.
  {
    const wx = 2.54,
      wy = 2.16,
      wz = 1.64,
      sx = 2.14,
      sy = 2.01,
      sz = 1.78
    slab(wx, wy, wz, 0.024, 0.095, 0.095, gold)
    slab(wx - 0.014, wy, wz, 0.016, 0.056, 0.056, gilt)
    line([wx, wy, wz], [2.34, wy + 0.06, 1.72], 0.014, gold)
    line([2.34, wy + 0.06, 1.72], [sx, sy + 0.11, sz], 0.013, amber)
    gem(2.34, wy + 0.06, 1.72, 0.024, 0.024, gilt)
    // Flared antique-bronze conical lampshade with glowing warm filament core.
    prism(sx, sy + 0.08, sz, 0.048, 0.026, 0.056, 8, gold)
    prism(sx, sy, sz, 0.155, 0.046, 0.115, 10, bronze, false)
    const rim = ring(10, a => [sx + 0.155 * cos(a), sy - 0.056, sz + 0.155 * sin(a)])
    const inner = ring(10, a => [sx + 0.136 * cos(a), sy - 0.052, sz + 0.136 * sin(a)])
    join(rim, inner, gold, [0.7, 1.1, 1.5, 0.9])
    face(inner, 0xfff4bd)
    gem(sx, sy - 0.042, sz, 0.038, 0.038, 0xffffff)
    // Soft warm golden light shaft beaming down onto the right-hand merch fixture!
    glowFace(
      [[sx - 0.09, sy - 0.05, sz], [sx + 0.09, sy - 0.05, sz], [sx + 0.36, sy - 1.18, sz + 0.52], [sx - 0.48, sy - 1.18, sz - 0.08]],
      0xffcf70,
      [0.46, 0.46, 0.04, 0.04],
    )
  }
  // Right-hand curio polish along the cropped near bay of L1/W (x = 1.58..1.622, z = 2.15..2.84, clear of Madam Lining).
  {
    const fx = 1.616
    // Slim gilded corner trim + recessed dark-plum backing framing the upper foil tooth-charm cards.
    slab(fx - 0.006, 1.02, 2.116, 0.032, 1.98, 0.032, gold)
    face([[fx, 0.88, 2.15], [fx, 0.88, 2.85], [fx, 1.68, 2.85], [fx, 1.68, 2.15]], plum, [0.52, 0.42, 0.95, 0.82])
    // Two horizontal brass hanging rods with plum-and-gold foil blister cards & pearlescent molar tooth charms!
    for (const ry of [1.56, 1.18]) {
      slab(fx - 0.022, ry, 2.5, 0.018, 0.018, 0.68, gold)
      for (let ci = 0; ci < 4; ci++) {
        const cz = 2.23 + ci * 0.18
        // Hook peg + plum-and-gold foil blister card facing -X toward the aisle/camera.
        slab(fx - 0.024, ry - 0.016, cz, 0.01, 0.032, 0.01, gilt)
        const cw = 0.066,
          ch = 0.132,
          cy = ry - 0.152,
          cx0 = fx - 0.026
        face(
          [[cx0, cy - ch, cz - cw], [cx0, cy - ch, cz + cw], [cx0, cy + ch, cz + cw], [cx0, cy + ch, cz - cw]],
          gold,
          [0.75, 0.55, 1.35, 1.1],
        )
        face(
          [
            [cx0 - 0.004, cy - ch * 0.88, cz - cw * 0.86],
            [cx0 - 0.004, cy - ch * 0.88, cz + cw * 0.86],
            [cx0 - 0.004, cy + ch * 0.88, cz + cw * 0.86],
            [cx0 - 0.004, cy + ch * 0.88, cz - cw * 0.86],
          ],
          ci % 2 ? plum : wine,
          [0.65, 0.48, 1.25, 1.05],
        )
        // Sculpted pearly-ivory molar tooth charm inside the card window!
        const tcx = cx0 - 0.014
        for (const s of sides) {
          face(
            [
              [tcx, cy + 0.052, cz],
              [tcx, cy + 0.072, cz + s * 0.026],
              [tcx, cy + 0.048, cz + s * 0.042],
              [tcx, cy - 0.07, cz + s * 0.03],
              [tcx, cy - 0.06, cz + s * 0.014],
              [tcx, cy - 0.012, cz],
            ],
            opal,
            [1.25, 1.42, 1.1, 0.85, 0.92, 1.15],
          )
        }
        gem(tcx - 0.005, cy + 0.032, cz - 0.012, 0.008, 0.014, 0xffffff)
      }
    }
    // Open honey-ochre display tray brimming with gleaming pearlescent & brass windup keys!
    slab(fx - 0.048, 0.58, 2.5, 0.11, 0.036, 0.68, amber)
    slab(fx - 0.098, 0.64, 2.5, 0.018, 0.11, 0.68, gold)
    slab(fx - 0.048, 0.61, 2.16, 0.11, 0.09, 0.024, gold)
    for (let ki = 0; ki < 7; ki++) {
      const kz = 2.22 + ki * 0.092,
        ky = 0.655 + (ki % 2) * 0.032,
        kx = fx - 0.056 + (ki % 3) * 0.012
      slab(kx, ky, kz, 0.028, 0.012, 0.014, gilt)
      for (const s of sides) {
        const loopPts = ring(7, a => [kx - 0.018, ky + 0.024 * s + 0.022 * cos(a), kz + 0.022 * sin(a)])
        face(loopPts, ki % 2 ? opal : gilt, [1.1, 1.35, 1.2, 0.8, 0.7, 0.95, 1.15])
      }
    }
  }

  // ---- 8. RICH PLUM/WINE DIAMOND-CHECKER THEATRICAL CARPET & REFLECTED FOOTLIGHT POOLS ----
  function reflection(x, z, even) {
    const a = tint(even ? 0x36122e : 0x5a1c42)
    const dist = Math.max(0, z - 1.24)
    const t = (x + 0.038 * sin(78 * z + 6 * x)) / 0.75 + 2.5,
      i = Math.max(0, Math.min(5, Math.round(t)))
    // Crisp colored pools reflecting all 6 glowing buttons & pedestals across the checkered carpet.
    const patch = Math.exp(-((t - i) ** 2 * 9.5 + dist ** 2 * 2.25)) * (0.56 + 0.24 * cos(54 * z + 11 * x))
    a.add(tint(order[i][3], patch))
    // Magenta-lilac bite-arch underglow leaking between stations.
    a.add(tint(0xf44cd4, 0.36 * Math.exp(-dist * dist * 2.4) * sin(t * PI) ** 6))
    // Warm golden bounce near the sweeping floor inlay ribbon & right lamp drop.
    const lampD = Math.hypot(x - 1.75, z - 2.15)
    a.add(tint(0xffb852, 0.22 * Math.exp(-lampD * lampD * 1.8)))
    // Baked ambient occlusion under the counter base and along the left/right edges.
    if (Math.abs(x) < 2.34) a.multiplyScalar(Math.min(1, 0.17 + dist * 3.65))
    if (x > 2.25) a.multiplyScalar(0.68)
    return a
  }
  // True 45-degree diamond-checker carpet spanning the full visible aisle foreground cleanly.
  const step = 0.245,
    xMin = -4.45,
    xMax = 2.54,
    zMin = 0.016,
    zMax = 3.45
  const clampX = v => Math.max(xMin, Math.min(xMax, v)),
    clampZ = v => Math.max(zMin, Math.min(zMax, v))
  for (let j = -1; j <= 15; j++)
    for (let i = -19; i <= 11; i++) {
      if ((i + j) & 1) continue
      const cx0 = i * step,
        cz0 = zMin + j * step
      if (cx0 + step < xMin || cx0 - step > xMax || cz0 + step < zMin || cz0 - step > zMax) continue
      const raw = [[cx0 - step, cz0], [cx0, cz0 + step], [cx0 + step, cz0], [cx0, cz0 - step]]
      const verts = raw.map(([u, v]) => [clampX(u), floor, clampZ(v)])
      const even = (i & 1) === 0
      face(
        verts,
        verts.map(([px, , pz], k) => reflection(px, pz, even).multiplyScalar([0.92, 1.08, 0.96, 0.88][k])),
      )
    }
  // Soft additive reflected light gleam bands directly in front of each glowing button on the carpet.
  for (let i = 0; i < 6; i++) {
    const bx = (i - 2.5) * 0.75,
      col = order[i][3]
    glowFace(
      [
        [bx - 0.34, floor + 0.003, 1.26],
        [bx + 0.34, floor + 0.003, 1.26],
        [bx + 0.46, floor + 0.003, 2.35],
        [bx - 0.46, floor + 0.003, 2.35],
      ],
      col,
      [0.38, 0.38, 0.02, 0.02],
    )
  }
  // Sweeping beveled gold inlay ribbon curving out across the foreground left carpet.
  for (let k = 0; k < 38; k++) {
    const curve = (i, d) => [-2.43 + 0.055 * i - 0.368 * sin(0.179 * i) + d, floor + 0.0022, 0.511 + 0.078 * i]
    const shine = 0.72 + 0.48 * cos(k * 0.35) ** 2
    face([curve(k, 0), curve(k, 0.056), curve(k + 1, 0.056), curve(k + 1, 0)], gold, [
      0.45 * shine,
      1.35 * shine,
      0.78 * shine,
      0.35 * shine,
    ])
  }

  // ---- 9. FINALIZE BATCHED GEOMETRIES (OPAQUE + BLISTER GLINTS + ADDITIVE THEATRE GLOW) ----
  for (const [b, name, mode] of [
    [paint, 'Split Grins • Devoura counter', 'opaque'],
    [glass, 'Split Grins • blister glints', 'alpha'],
    [glow, 'Split Grins • theatre glow', 'add'],
  ]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(b.rgb, mode === 'alpha' ? 4 : 3))
    g.setIndex(b.ix)
    const m =
      mode === 'opaque'
        ? new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
        : mode === 'alpha'
          ? new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false})
          : new T.MeshBasicMaterial({
              vertexColors: true,
              side: T.DoubleSide,
              transparent: true,
              opacity: 0.42,
              blending: T.AdditiveBlending,
              depthWrite: false,
            })
    if (mode === 'alpha') m.forceSinglePass = true
    const shop = new T.Mesh(g, m)
    shop.name = name
    stage.add(shop)
  }
}
