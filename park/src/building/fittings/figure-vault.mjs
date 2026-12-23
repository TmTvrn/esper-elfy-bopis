import {ctx, cos, sin} from '../../core/scene-context.mjs'
import * as THREE from 'three'
import {eachPairAround} from '../../core/lists.mjs'
import {vaultLining} from '../../style/land-paintings.mjs'
import stock from '../../../data/stock.json'
import vaultEnamelUrl from '../../../assets/materials/vault-lining/m08-vault-enamel-base-512x64.webp?inline'
import {tau} from '../../core/math.mjs'
import {mixHex} from '../../core/colors.mjs'
import {loadMap} from '../../core/textures.mjs'
import {default as D} from '../../../data/modelled-rooms.json'

// Brass fan vault above the seven collector bays at L6.
export function figureVault() {
  const {group, box} = ctx
  // Bay centres: the hero takes a wide middle bay and the six flanks step outward.
  const bayX = [-3.75, -2.66, -1.57, 0, 1.57, 2.66, 3.75]
  // Local +Z points out of the cabinet. Bake the spots, brass glints and underside
  // bounce into the surfaces so the case shares a single opaque vertex-color mesh,
  // paired with one soft floor-shadow penumbra mesh and one additive museum-light mesh.
  const pos = [],
    rgb = [],
    shPos = [],
    glPos = [],
    glRgb = [],
    colors = new Map(),
    sides = [-1, 1],
    night = '#231333',
    wine = '#62173f',
    plum = '#341745',
    velvet = '#c52b54',
    red = '#f63239',
    gold = '#ffb735',
    bronze = '#a74b2a',
    glint = '#fff29a',
    mint = '#55ffea',
    sea = '#08626a',
    peacock = '#073546',
    ice = '#93eeff',
    blue = '#3476ba',
    chalk = '#fffae1',
    coal = '#15122b',
    lilac = '#ba79ff',
    lime = '#e3f936',
    petrol = '#18617a',
    umbra = '#231031',
    halos = ['#ff402d', '#00d6c8', '#a051ed', '#ffaf22', '#ef286e', '#3177ef', '#00b881']
  let origin, scale, yaw
  function at(x, y, z, r = 1, angle = 0) {
    origin = [x, y, -z]
    scale = r
    yaw = angle
  }
  function colOf(color) {
    if (!colors.has(color)) colors.set(color, new THREE.Color(color))
    return colors.get(color)
  }
  function pushV(pArr, cArr, [x, y, z], color, f = 1) {
    pArr.push(origin[0] + scale * (x * cos(yaw) + z * sin(yaw)), origin[1] + scale * y, origin[2] + scale * (z * cos(yaw) - x * sin(yaw)))
    if (cArr) {
      const c = colOf(color)
      cArr.push(c.r * f, c.g * f, c.b * f)
    }
  }
  function vertex(pt, color, f = 1) {
    pushV(pos, rgb, pt, color, f)
  }
  function tri(a, b, c, p, q = p, r = p, f = 1) {
    vertex(a, p, f)
    vertex(b, q, f)
    vertex(c, r, f)
  }
  function quad(a, b, c, d, p, q = p, r = q, s = p, f = 1) {
    tri(a, b, c, p, q, r, f)
    tri(c, d, a, r, s, p, f)
  }
  function glTri(a, b, c, p, q = p, r = p, f = 1) {
    pushV(glPos, glRgb, a, p, f)
    pushV(glPos, glRgb, b, q, f)
    pushV(glPos, glRgb, c, r, f)
  }
  function glQuad(a, b, c, d, p, q = p, r = q, s = p, f = 1) {
    glTri(a, b, c, p, q, r, f)
    glTri(c, d, a, r, s, p, f)
  }
  function floorQuad(arr, x0, x1, z0, z1, y) {
    arr.push(x0, y, -z0, x1, y, -z0, x1, y, -z1, x1, y, -z1, x0, y, -z1, x0, y, -z0)
  }
  const ring = (n, fn) => Array.from({length: n}, (_, i) => fn((i * tau) / n, i))

  function panel(x, y, z, w, h, c, top = c, a = 0) {
    const p = (i, j) => [x + (i * w * cos(a) - j * h * sin(a)) / 2, y + (j * h * cos(a) + i * w * sin(a)) / 2, z]
    quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), c, c, top, top)
  }
  function oval(x, y, z, w, h, c, hi = c, n = 9, a = 0) {
    const rim = ring(n, t => [x + w * cos(t) * cos(a) - h * sin(t) * sin(a), y + w * cos(t) * sin(a) + h * sin(t) * cos(a), z])
    eachPairAround(rim, (p, q) => tri([x, y, z], p, q, hi, c, c))
  }
  function discXZ(x, y, z, rx, rz, c, hi = c, n = 12) {
    const rim = ring(n, t => [x + rx * cos(t), y, z + rz * sin(t)])
    eachPairAround(rim, (p, q) => tri([x, y, z], p, q, hi, c, c))
  }
  function bezel(x, y, z, w, h, thick, c, hi, n = 12, a = 0) {
    const p = (t, r) => [
      x + (w - r) * cos(t) * cos(a) - (h - r) * sin(t) * sin(a),
      y + (w - r) * cos(t) * sin(a) + (h - r) * sin(t) * cos(a),
      z + r * 0.22,
    ]
    eachPairAround(
      ring(n, t => t),
      (t, u) => quad(p(t, 0), p(u, 0), p(u, thick), p(t, thick), c, c, hi, hi, 0.66 + 0.34 * cos(t * 3 + 0.8)),
    )
  }
  // Flat-sided turned forms. Each row specifies height, two radii and enamel.
  function turn(x, y, z, rows, n = 8) {
    let last, col
    for (const [b, w, d, c] of rows) {
      const row = ring(n, t => [x + w * sin(t), y + b, z + d * cos(t)])
      if (last)
        eachPairAround(last, (p, q, i) => {
          const j = (i + 1) % n,
            f = 0.77 + 0.22 * cos(((i + 1) * tau) / n)
          if (!w) tri(p, q, row[i], col, col, c, f)
          else if (p[0] === q[0] && p[2] === q[2]) tri(p, row[j], row[i], col, c, c, f)
          else quad(p, q, row[j], row[i], col, col, c, c, f)
        })
      last = row
      col = c
    }
  }
  function bulb(x, y, z, w, h, d, c, hi = c, n = 7) {
    turn(
      x,
      y,
      z,
      [
        [-h, 0, 0, mixHex(c, night, 0.62)],
        [-0.34 * h, w * 0.95, d * 0.95, c],
        [0.42 * h, w * 0.9, d * 0.9, hi],
        [h, 0, 0, mixHex(hi, chalk, 0.34)],
      ],
      n,
    )
  }
  function shaft(a, b, r, c, end = r, n = 6, cap = true) {
    const axis = new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize()
    const u = axis.clone().cross(new THREE.Vector3(0, 0, 1))
    if (u.lengthSq() < 0.01) u.set(1, 0, 0)
    u.normalize()
    const v = axis.clone().cross(u)
    const row = (p, w) => ring(n, t => p.map((k, i) => k + w * (cos(t) * u.getComponent(i) + sin(t) * v.getComponent(i))))
    const lo = row(a, r),
      hi = row(b, end)
    eachPairAround(lo, (p, q, i) => {
      const j = (i + 1) % n,
        f = 0.69 + 0.31 * sin(((i + 0.5) * tau) / n)
      if (end) quad(p, q, hi[j], hi[i], c, c, c, c, f)
      else tri(p, q, b, c, c, c, f)
      if (cap && end) tri(hi[i], hi[j], b, c)
    })
  }
  function stroke(x, y, u, v, z, w, c) {
    panel((x + u) / 2, (y + v) / 2, z, Math.hypot(u - x, v - y) + w * 0.35, w, c, c, Math.atan2(v - y, u - x))
  }
  function star(x, y, z, w, h, c, n = 8) {
    const r = ring(2 * n, (t, i) => [x + w * cos(t) * (i % 2 ? 0.61 : 1), y + h * sin(t) * (i % 2 ? 0.61 : 1), z])
    eachPairAround(r, (p, q) => tri([x, y, z], p, q, c))
  }
  function eye(x, y, z, r, dir = 0, iris = coal) {
    oval(x, y, z, r, r, chalk, glint, 10)
    oval(x + dir * r, y + 0.03 * r, z + 0.006, r * 0.65, r * 0.71, iris, coal)
    oval(x + (dir - 0.22) * r, y + 0.34 * r, z + 0.012, r * 0.21, r * 0.21, '#ffffff', chalk, 6)
  }
  function key(x, y, z, r) {
    bezel(x, y, z, r, r, r * 0.34, gold, glint, 8)
    oval(x, y, z - 0.002, r * 0.52, r * 0.52, coal, night, 6)
    panel(x, y - 1.82 * r, z, 0.39 * r, 2 * r, bronze, glint)
    panel(x + 0.27 * r, y - 2.5 * r, z + 0.003, 0.78 * r, 0.38 * r, gold, glint)
    panel(x + 0.2 * r, y - 1.95 * r, z + 0.003, 0.54 * r, 0.24 * r, gold, glint)
  }
  // Seven distinct collector sculpts. The loose shelf editions keep the identifying
  // silhouettes and face paint, while the seven hero moulds carry full sculpted detail.
  function figure(j, full, trial = false) {
    if (j === 0) {
      // 1. Chalkfiend: beveled dark-slate wedge golem with chalk stick, spiral eyes & neon doodles.
      const outline = [[-0.41, 0.23], [-0.32, 0.15], [0.35, 0.18], [0.43, 0.3], [0.11, 1.03], [-0.11, 1.0]]
      const face = outline.map(([x, y]) => [x, y, 0.165])
      const back = outline.map(([x, y]) => [x * 0.82, y * 0.96 + 0.03, -0.21])
      eachPairAround(face, (a, b, i) => {
        const ba = back[i],
          bb = back[(i + 1) % back.length]
        tri([0, 0.53, 0.168], a, b, '#24314c', '#415568', '#26374b')
        quad(a, b, bb, ba, i % 2 ? '#364a60' : '#1e2a3c', i % 2 ? '#4f667d' : '#283a4e', coal, night)
        tri([0, 0.5, -0.22], bb, ba, coal)
      })
      // Sticking-out white chalk stick with red/gold paper sleeve at base.
      shaft([0.01, 0.93, 0.01], [0.19, 1.25, 0.02], 0.074, chalk, 0.068)
      shaft([0.01, 0.93, 0.01], [0.075, 1.045, 0.014], 0.082, red, 0.08)
      if (full) shaft([0.065, 1.025, 0.013], [0.085, 1.06, 0.015], 0.085, gold, 0.084)
      for (const s of sides) {
        // Chunky legs + stone feet with golden toe-bars.
        shaft([s * 0.22, 0.19, 0], [s * 0.26, 0.012, 0.02], 0.082, coal, 0.14)
        bulb(s * 0.26, 0.06, 0.05, 0.135, 0.068, 0.125, '#253348', '#425870', 6)
        // Raised blocky rock arms with sculpted 3-claw fists.
        shaft([s * 0.28, 0.47, 0], [s * 0.45, 0.79, 0.05], 0.078, '#354d66', 0.112)
        bulb(s * 0.45, 0.79, 0.055, 0.108, 0.102, 0.092, '#3c5772', '#587690', 6)
        if (full)
          for (let i = -1; i <= 1; i++) {
            shaft([s * 0.45 + i * 0.056, 0.8, 0.04], [s * 0.48 + i * 0.068, 0.92 + 0.045 * cos(i * 2), 0.092], 0.045, '#45627d', 0.032, 5)
            panel(s * 0.26 + i * 0.068, 0.062, 0.152, 0.02, 0.092, gold, glint)
          }
        // Asymmetric chalk-drawn spiral eyes over dark obsidian sockets for high contrast.
        const er = s < 0 ? 0.098 : 0.066
        oval(s * 0.11, 0.765, 0.173, er * 1.08, er * 1.08, coal, night, 10)
        bezel(s * 0.11, 0.765, 0.177, er, er, 0.026, chalk, '#ffffff', 10)
        oval(s * 0.11 + 0.014, 0.765, 0.186, 0.024, 0.024, '#ffffff', chalk, 6)
      }
      // Dark recessed zigzag grin framed by crisp bright chalk teeth-strokes.
      oval(0, 0.495, 0.174, 0.205, 0.12, coal, night, 10)
      const grin = [
        [-0.2, 0.6],
        [-0.1, 0.52],
        [-0.03, 0.615],
        [0.035, 0.51],
        [0.125, 0.625],
        [0.21, 0.585],
        [0.125, 0.375],
        [0.06, 0.43],
        [0, 0.34],
        [-0.095, 0.45],
      ]
      eachPairAround(grin, ([a, b], [c, d]) => stroke(a, b, c, d, 0.185, 0.03, chalk))
      // Vibrant neon chalk doodles on the slate chest.
      star(-0.25, 0.39, 0.183, 0.072, 0.072, '#ff6ac1', 5)
      star(0.255, 0.3, 0.183, 0.064, 0.064, lime, 5)
      if (full) {
        for (let i = 0; i < 3; i++) stroke(-0.09 + i * 0.08, 0.875, -0.12 + i * 0.11, 0.955, 0.183, 0.028, [red, gold, mint][i])
        // Chalk rainbow swirl & cyan mini-star on lower slab.
        for (let i = 0; i < 3; i++) stroke(-0.28, 0.22 + i * 0.028, -0.14, 0.28 + i * 0.024, 0.181, 0.019, [mint, gold, '#ff6ac1'][i])
        star(0.24, 0.68, 0.182, 0.042, 0.042, mint, 4)
        stroke(-0.38, 0.25, -0.1, 0.99, 0.175, 0.018, '#6084a0')
        stroke(0.4, 0.31, 0.1, 1.01, 0.175, 0.018, '#6084a0')
      }
    }
    if (j === 1) {
      // 2. Honeyknuckle: golden clockwork bumblebee-bot with huge cyan compound eyes & skeleton key.
      bulb(0, 0.44, -0.04, 0.325, 0.325, 0.22, bronze, gold, 8)
      bulb(0.03, 0.82, 0.04, 0.295, 0.275, 0.19, bronze, glint, 8)
      if (full) {
        // Segmented dark-amber bumblebee torso stripes & brass chest collar.
        for (let i = 0; i < 3; i++)
          shaft([-0.24, 0.28 + i * 0.115, 0.06], [0.24, 0.28 + i * 0.115, 0.06], 0.045, i % 2 ? coal : bronze, 0.045, 6, false)
        turn(0.02, 0.61, 0.01, [[0, 0.24, 0.16, coal], [0.045, 0.25, 0.17, gold], [0.08, 0.22, 0.15, glint]], 8)
      }
      for (const s of sides) {
        const x = s * 0.142 + 0.03
        shaft([s * 0.14, 0.33, 0], [s * 0.255, 0.04, 0.03], 0.076, coal, 0.108)
        bulb(s * 0.255, 0.08, 0.075, 0.148, 0.098, 0.134, gold, chalk, 6)
        // Swept translucent honey-gold bee wings with amber ribs & bright leading edge.
        shaft([s * 0.15, 0.52, -0.09], [s * 0.54, 1.08, -0.15], 0.155, glint, 0.032)
        shaft([s * 0.17, 0.49, -0.07], [s * 0.45, 0.95, -0.095], 0.075, '#ff9741', 0.016, 5)
        if (full) {
          tri([s * 0.14, 0.56, -0.11], [s * 0.53, 1.08, -0.15], [s * 0.36, 0.64, -0.18], glint, chalk, gold)
          stroke(s * 0.22, 0.64, s * 0.47, 0.97, -0.12, 0.024, '#ff9a2e')
        }
        // Jointed bronze/gold shoulder pauldrons.
        bulb(s * 0.265, 0.58, 0.04, 0.138, 0.16, 0.15, gold, chalk, 7)
        // Oversized glowing turquoise/cyan compound goggles with bold specular glints.
        oval(x, 0.85, 0.236, 0.156, 0.182, bronze, gold, 10)
        oval(x, 0.86, 0.244, 0.128, 0.154, sea, mint, 10)
        oval(x + 0.012, 0.845, 0.249, 0.092, 0.11, '#14969e', '#7afff0', 8)
        oval(x - 0.042, 0.918, 0.255, 0.038, 0.048, '#ffffff', chalk, 6)
        oval(x + 0.035, 0.815, 0.254, 0.018, 0.022, chalk, mint, 5)
        if (full) {
          // Curled golden antennae with coral-amber tips.
          shaft([x, 0.98, 0.01], [x + s * 0.07, 1.17, 0.07], 0.026, gold, 0.012)
          bulb(x + s * 0.07, 1.17, 0.07, 0.044, 0.046, 0.042, red, glint, 6)
          for (let i = 0; i < 2; i++) bulb(s * 0.105, 0.365 + i * 0.118, 0.145, 0.115, 0.094, 0.092, '#dc5907', gold, 6)
        }
      }
      // Ribbed mechanical forearm & oversized brass skeleton key held proudly forward.
      shaft([-0.25, 0.6, 0.09], [-0.25, 0.34, 0.225], 0.076, peacock)
      shaft([-0.25, 0.34, 0.225], [0.17, 0.49, 0.265], 0.108, gold, 0.082)
      bulb(0.21, 0.488, 0.265, 0.162, 0.135, 0.092, bronze, glint, 7)
      key(0.405, 0.765, 0.27, 0.105)
      if (full)
        for (let i = 0; i < 3; i++) {
          shaft([0.155, 0.41 + 0.065 * i, 0.318], [0.348, 0.442 + 0.066 * i, 0.325], 0.037, chalk, 0.032)
          shaft([0.348, 0.442 + 0.066 * i, 0.325], [0.396, 0.468 + 0.066 * i, 0.295], 0.034, gold, 0.025)
          panel(-0.248, 0.385 + 0.056 * i, 0.298, 0.15, 0.024, glint)
        }
    }
    if (j === 2) {
      // 3. Spiral Reef: porcelain-white & ice-blue coral spirit with dramatic branching crown.
      turn(0, 0, 0, [[0.04, 0.305, 0.135, blue], [0.28, 0.168, 0.16, ice], [0.56, 0.202, 0.165, chalk], [0.8, 0.072, 0.09, blue]], 8)
      bulb(0, 0.86, 0.055, 0.252, 0.228, 0.174, ice, '#ffffff', 8)
      // Five core pierced coral-antler crown branches (+2 lower side fronds at hero scale).
      const span = full ? 3 : 2
      for (let i = -span; i <= span; i++) {
        const a = i * (full ? 0.46 : 0.56),
          len = full && Math.abs(i) === 3 ? 0.31 : 0.39
        const x = len * sin(a),
          y = 0.82 + len * cos(a)
        shaft([0.075 * i, 0.86, -0.015], [x, y, -0.055], 0.065, ice, 0.032, 5)
        bezel(x, y, 0.008, 0.066, 0.115, 0.034, ice, '#ffffff', 8, -a)
        oval(x, y, 0.004, 0.034, 0.062, '#142d6e', peacock, 6, -a)
        if (full) {
          bulb(x + 0.115 * sin(a), y + 0.115 * cos(a), 0.012, 0.034, 0.044, 0.032, lilac, chalk, 5)
          if (Math.abs(i) <= 1) shaft([x, y, -0.02], [x + 0.12 * sin(a + 0.32), y + 0.13 * cos(a + 0.32), 0.015], 0.028, chalk, 0.014, 4)
        }
      }
      for (const s of sides) {
        bulb(0.165 * s, 0.062, 0.052, 0.118, 0.098, 0.138, ice, chalk, 6)
        // Large glossy obsidian alien eyes with crisp white catchlights.
        oval(s * 0.098, 0.878, 0.226, 0.068, 0.088, coal, '#11244d', 8)
        oval(s * 0.098 - 0.018, 0.908, 0.234, 0.02, 0.028, '#ffffff', chalk, 5)
        oval(s * 0.098 + 0.016, 0.845, 0.233, 0.01, 0.013, ice, chalk, 5)
        const h = s < 0 ? 0.635 : 0.295
        shaft([s * 0.13, 0.648, 0], [s * 0.348, h + 0.07, 0.045], 0.078, ice, 0.052)
        shaft([s * 0.295, h + 0.11, 0.035], [s * 0.395, h + 0.04, 0.072], 0.07, '#8445da', 0.116)
        shaft([s * 0.38, h + 0.04, 0.065], [s * 0.49, h - 0.026, 0.128], 0.054, '#ffffff', 0.028)
        if (full) {
          // Lace cobalt gown perforations & lilac sleeve cuff trim.
          for (let i = 0; i < 4; i++) oval(s * (0.055 + i * 0.042), 0.35 - i * 0.078, 0.145, 0.03, 0.042, '#132e6c', blue, 6)
          bezel(s * 0.39, h + 0.045, 0.075, 0.075, 0.08, 0.024, lilac, chalk, 7)
        }
      }
      // Luminous spiral heart core on chest.
      star(0, 0.505, 0.168, 0.175, 0.195, blue, 12)
      oval(0, 0.505, 0.173, 0.098, 0.118, peacock, mint, 10)
      oval(0, 0.505, 0.178, 0.044, 0.052, chalk, mint, 6)
    }
    if (j === 3) {
      // 4. Zippermaw (CENTERPIECE HERO): cobalt-teal striped cyclops kaiju, 5 candy-striped horns,
      // roaring toothy crimson maw, blazing molten belly furnace & brass back zipper.
      const hide = trial ? '#fca029' : petrol,
        trim = trial ? gold : red,
        shade = trial ? bronze : peacock
      turn(
        0,
        0,
        0,
        [
          [0.158, 0, 0, shade],
          [0.29, 0.345, 0.245, shade],
          [0.51, 0.395, 0.288, hide],
          [0.8, 0.318, 0.208, hide],
          [1.072, 0.318, 0.205, hide],
          [1.245, 0.226, 0.184, trial ? glint : '#3b98b0'],
          [1.285, 0, 0, hide],
        ],
        full ? 12 : 8,
      )
      // Sculpted horizontal body stripes at hero scale for unmistakable kaiju volume.
      if (full && !trial) {
        for (const [ry, rw, rd] of [[0.36, 0.378, 0.268], [0.62, 0.372, 0.26], [0.74, 0.335, 0.226]]) {
          turn(0, ry, 0, [[0, rw, rd, peacock], [0.045, rw * 1.01, rd * 1.01, '#104358'], [0.065, rw * 0.98, rd * 0.98, hide]], 12)
        }
      }
      // Five bold candy-striped horns radiating around the crown.
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.665,
          t = r => [r * sin(a), 1.032 + r * cos(a), 0.012]
        shaft(t(0.21), t(0.48), 0.114, trial ? glint : chalk, 0.02)
        shaft(t(0.39), t(0.495), 0.056, trim, 0.016)
        if (full) {
          shaft(t(0.285), t(0.35), 0.092, trim, 0.074)
          shaft(t(0.22), t(0.265), 0.108, trial ? gold : gold, 0.098)
        }
      }
      for (const s of sides) {
        shaft([s * 0.21, 0.36, 0], [s * 0.34, 0.105, 0.018], 0.144, hide, 0.104)
        shaft([s * 0.3, 0.195, 0.024], [s * 0.342, 0.078, 0.034], 0.136, trim, 0.126)
        bulb(s * 0.342, 0.068, 0.082, 0.156, 0.096, 0.168, shade, hide)
        shaft([s * 0.208, 0.712, 0.012], [s * 0.418, 0.558 + 0.082 * s, 0.225], 0.134, shade, 0.092)
        shaft([s * 0.352, 0.58 + 0.082 * s, 0.162], [s * 0.42, 0.554 + 0.082 * s, 0.23], 0.118, trim, 0.114)
        bulb(s * 0.435, 0.576 + 0.082 * s, 0.248, 0.108, 0.112, 0.118, shade, hide)
        if (full)
          for (let i = -1; i <= 1; i++) {
            shaft(
              [s * 0.435 + 0.055 * i, 0.59 + 0.082 * s + 0.045 * cos(3 * i), 0.316],
              [s * 0.45 + 0.084 * i, 0.57 + 0.082 * s + 0.048 * cos(3 * i), 0.415],
              0.042,
              glint,
              0.01,
              5,
            )
            bulb(s * 0.342 + 0.08 * i, 0.062, 0.206, 0.042, 0.045, 0.074, gold, chalk, 5)
          }
      }
      if (!trial) {
        // Blazing molten sunburst furnace on the belly.
        star(0, 0.478, 0.292, 0.345, 0.268, trim, 12)
        star(0, 0.478, 0.296, 0.278, 0.242, glint, 12)
        oval(0, 0.478, 0.302, 0.166, 0.168, '#ed3816', '#fff518', 12)
        oval(-0.024, 0.49, 0.31, 0.092, 0.112, '#ff9e00', '#fffde0', 10)
        // Giant emerald cyclops eye with spiky crimson/gold brow.
        star(0, 1.086, 0.222, 0.325, 0.23, trim, 11)
        if (full) star(0, 1.086, 0.226, 0.255, 0.185, gold, 11)
        eye(0, 1.106, 0.232, 0.162, -0.04, '#16b888')
        oval(0, 1.108, 0.253, 0.068, 0.068, coal, night, 8)
        oval(-0.042, 1.164, 0.262, 0.028, 0.028, '#ffffff', chalk, 6)
        // Wide roaring crimson maw packed with gleaming ivory fangs & pink tongue.
        oval(0, 0.858, 0.242, 0.322, 0.168, red, wine, 14)
        oval(0, 0.85, 0.254, 0.285, 0.134, night, coal, 14)
        oval(0.03, 0.788, 0.262, 0.155, 0.058, velvet, '#ff8a80', 10)
        for (const s of sides)
          for (let i = 0; i < 4; i++) {
            const x = (i - 1.5) * 0.114,
              y = 0.852 + s * (0.138 - x * x)
            shaft([x, y, 0.274], [x * 0.93, y - s * 0.074, 0.288], 0.04, '#ffffff', 0.011, 5)
          }
      }
      if (full || trial) {
        const teeth = [[0.296, -0.235], [0.43, -0.28], [0.525, -0.292], [0.655, -0.26], [0.81, -0.219], [1.034, -0.215], [1.198, -0.195]]
        teeth.slice(1).forEach(([h, z], i) => {
          const [b, d] = teeth[i]
          shaft([0, b, d], [0, h, z], 0.038, bronze, 0.038, 5, false)
          for (let k = 0; k < 3; k++)
            panel(k === 1 ? 0.012 : -0.012, b + ((h - b) * k) / 3, d + ((z - d) * k) / 3 - 0.04, 0.078, 0.022, glint)
        })
        bezel(0.038, 1.054, -0.27, 0.048, 0.1, 0.022, gold, chalk, 8, 0.32)
      }
    }
    if (j === 4) {
      // 5. Thumbsquish: vibrant chartreuse-lime 3-eyed eyestalk slug with violet caps & spiral tail.
      bulb(-0.058, 0.288, 0, 0.33, 0.325, 0.208, '#7c9808', lime, 10)
      for (let i = -1; i <= 1; i++) {
        const x = -0.066 + 0.275 * i,
          y = i ? 0.775 - i * 0.03 : 0.985
        shaft([i * 0.095 - 0.053, 0.41, 0], [x, y, 0], 0.068, lime, 0.042)
        bulb(x, y, 0, 0.172, 0.175, 0.118, '#8c2eb0', lilac, 8)
        if (full) bezel(x, y, 0.095, 0.142, 0.146, 0.032, '#a842d4', lilac, 8)
        eye(x, y, 0.122, 0.124, -0.22)
      }
      // Worried wide plum mouth with bright square ivory buck teeth & tongue hint.
      oval(-0.059, 0.402, 0.212, 0.198, 0.112, wine, coal, 10)
      oval(-0.059, 0.352, 0.218, 0.11, 0.04, velvet, '#ff7ca8', 8)
      panel(-0.105, 0.458, 0.22, 0.072, 0.085, glint, '#ffffff', 0.14)
      panel(-0.015, 0.456, 0.22, 0.07, 0.082, glint, '#ffffff', 0.06)
      for (const s of sides) {
        shaft([s * 0.236 - 0.06, 0.175, 0.096], [s * 0.062 - 0.06, 0.246, 0.242], 0.068, lime, 0.06)
        bulb(s * 0.06 - 0.06, 0.248, 0.24, 0.082, 0.072, 0.056, '#9eb612', lime, 6)
        oval(-0.058 + s * 0.142, 0.108, 0.162, 0.056, 0.05, lilac, velvet, 6)
        if (full) oval(-0.058 + s * 0.21, 0.44, 0.182, 0.042, 0.034, '#c658e8', lilac, 6)
      }
      // Bold purple-and-lime curled snail tail on the right.
      const coil = t => [0.345 + (0.202 - 0.02 * t) * sin(t), 0.315 - (0.202 - 0.02 * t) * cos(t), -0.016]
      for (let i = 0; i < 12; i++)
        shaft(coil(i * 0.632), coil((i + 1) * 0.632), 0.066 - i * 0.0015, i % 2 ? '#9b3ee0' : lime, 0.062 - i * 0.0015, 5, false)
      if (full) bulb(...coil(12 * 0.632), 0.046, 0.046, 0.042, lilac, chalk, 6)
    }
    if (j === 5) {
      // 6. Coralhammer: chunky crimson-red & bone-ivory mech-bot with diagonal visor & giant hammer arm.
      shaft([0.049, 0.3, 0], [-0.024, 0.72, 0], 0.168, wine, 0.256)
      bulb(-0.068, 0.818, 0.055, 0.242, 0.21, 0.162, red, '#ff9762', 8)
      // Bone-white brow visor shield + glowing gold cyclops optic slit + antenna.
      if (full) {
        panel(-0.072, 0.948, 0.228, 0.335, 0.058, chalk, '#ffffff', 0.19)
        shaft([0.09, 0.96, 0.04], [0.16, 1.16, 0.02], 0.022, gold, 0.012)
        bulb(0.16, 1.16, 0.02, 0.034, 0.034, 0.034, red, glint, 5)
        for (let i = 0; i < 3; i++) panel(0.02, 0.52 + i * 0.065, 0.22, 0.16, 0.024, coal, gold)
      }
      panel(-0.09, 0.842, 0.238, 0.33, 0.098, coal, night, 0.19)
      panel(-0.115, 0.851, 0.246, 0.182, 0.052, glint, '#ffffff', 0.19)
      for (const s of sides) {
        const z = 0.089 - s * 0.085
        shaft([s * 0.124, 0.43, 0], [s * 0.24, 0.312, z], 0.114, red, 0.112)
        shaft([s * 0.24, 0.312, z], [s * 0.252, 0.084, z], 0.078, peacock, 0.058)
        shaft([s * 0.246, 0.22, z], [s * 0.26, 0.069, z], 0.084, red, 0.138)
        bulb(s * 0.264, 0.062, z + 0.048, 0.14, 0.092, 0.142, red, chalk, 6)
        oval(s * 0.24, 0.308, z + 0.108, 0.09, 0.082, gold, red, 6)
        if (full) oval(s * 0.24, 0.308, z + 0.116, 0.042, 0.038, coal, glint, 5)
      }
      // Bone-ivory dorsal armour fins.
      for (let i = 0; i < 4; i++)
        shaft([0.19, 0.48 + i * 0.099, -0.076], [0.465 - 0.068 * i, 0.65 + i * 0.142, -0.077], 0.082, chalk, 0.016, 5)
      shaft([0.172, 0.645, 0], [0.368, 0.428, 0.085], 0.118, red, 0.082)
      shaft([0.368, 0.43, 0.085], [0.282, 0.335, 0.222], 0.112, bronze, 0.078)
      // Raised boxy red-and-gold pneumatic hammer arm.
      shaft([-0.142, 0.62, 0], [-0.332, 0.668, 0.158], 0.116, red, 0.098)
      shaft([-0.332, 0.612, 0.16], [-0.362, 0.94, 0.18], 0.068, peacock, 0.058)
      shaft([-0.268, 1.13, 0.14], [-0.395, 0.906, 0.226], 0.174, red, 0.168, 6)
      shaft([-0.382, 0.93, 0.222], [-0.438, 0.845, 0.252], 0.182, glint, 0.188, 6)
      oval(-0.402, 0.882, 0.408, 0.098, 0.074, red, bronze, 6)
      if (full) {
        bezel(-0.402, 0.882, 0.404, 0.14, 0.11, 0.024, gold, chalk, 6)
        shaft([-0.29, 1.08, 0.16], [-0.34, 1.01, 0.195], 0.178, chalk, 0.176, 6, false)
      }
    }
    if (j === 6) {
      // 7. Twinhead Keybot: gleaming brass clockwork cauldron, giant side wind-up key & twin purple heads.
      bulb(-0.052, 0.34, 0, 0.325, 0.234, 0.222, bronze, gold, 10)
      shaft([-0.052, 0.342, 0], [-0.052, 0.402, 0], 0.332, glint, 0.32, 10, false)
      if (full) {
        // Stepped brass rim & riveted waist band.
        turn(-0.052, 0.505, 0, [[0, 0.24, 0.18, bronze], [0.04, 0.26, 0.195, gold], [0.065, 0.22, 0.17, glint]], 10)
        for (let i = -2; i <= 2; i++) oval(-0.052 + i * 0.11, 0.372, 0.232 - Math.abs(i) * 0.024, 0.018, 0.018, chalk, gold, 5)
      }
      for (let i = -1; i <= 1; i++) shaft([-0.052 + i * 0.155, 0.27, 0], [-0.052 + i * 0.265, 0.006, i ? 0 : 0.13], 0.068, gold, 0.036)
      for (const s of sides) {
        const x = -0.052 + s * 0.212,
          y = 0.825 + s * 0.068
        shaft([-0.052 + s * 0.048, 0.49, 0], [x, y, 0], 0.065, lilac, 0.042)
        if (full)
          turn(-0.052 + s * 0.065, 0.545, 0, [[0, 0.09, 0.08, lilac], [0.045, 0.075, 0.07, '#9d52c4']], 7)
        bulb(x, y, 0, 0.216, 0.212, 0.15, '#9848c4', '#f8c2ff', 9)
        // Enlarged expressive twin eyes + wide toothy grin on both lavender heads.
        for (const k of sides) eye(x + 0.068 * k + 0.018 * s, y + 0.064, 0.154, 0.054, s * 0.2)
        oval(x + s * 0.022, y - 0.052, 0.154, 0.145, 0.068, coal, wine, 8, 0.16 * s)
        for (let i = -1; i <= 1; i++) panel(x + 0.064 * i + s * 0.02, y - 0.025 + 0.01 * i * s, 0.162, 0.038, 0.045, glint, '#ffffff')
      }
      // Front keyhole-eye medallion on the brass cauldron belly.
      oval(-0.052, 0.36, 0.234, 0.112, 0.092, coal, peacock, 10)
      bezel(-0.052, 0.36, 0.238, 0.112, 0.092, 0.022, gold, glint, 10)
      key(-0.052, 0.38, 0.246, 0.052)
      // Oversized gleaming brass wind-up butterfly key on the right flank.
      shaft([0.21, 0.335, 0], [0.445, 0.335, 0.03], 0.044, gold, 0.042)
      for (let i = 0; i < 2; i++) bezel(0.448, 0.235 + i * 0.198, 0.07, 0.105, 0.11, 0.034, gold, glint, 10)
    }
  }

  // Architectural dark plum-velvet gallery arch-wall & overhanging brass cove behind the 7 lunettes.
  // Sits cleanly at north=55.555 (in front of shelve() rear discs at 55.565, behind the lunette bowls).
  at(10.5, 8.28, 55.555)
  {
    const wallL = -4.36,
      wallR = 4.36,
      hSide = 1.9,
      hMid = 2.36
    // Main stepped gallery backing wall with warm overhead cove gradient.
    quad([wallL, -0.08, 0], [-1.05, -0.08, 0], [-1.05, hSide, 0], [wallL + 0.18, hSide, 0], night, night, night, plum)
    quad([1.05, -0.08, 0], [wallR, -0.08, 0], [wallR - 0.18, hSide, 0], [1.05, hSide, 0], night, night, plum, night)
    quad([-1.05, -0.08, 0], [1.05, -0.08, 0], [1.05, hMid, 0], [-1.05, hMid, 0], night, night, plum, plum)
    // Side architectural wing cheeks & depth return (north=55.555..55.66).
    for (const s of sides) {
      const xb = s * 4.36,
        xt = s * 4.18
      quad([xb, -0.08, 0], [xt, hSide, 0], [xt, hSide, -0.12], [xb, -0.08, -0.12], wine, plum, night, night)
      quad([xb, -0.08, 0.06], [xt, hSide, 0.06], [xt, hSide, 0], [xb, -0.08, 0], bronze, gold, wine, plum)
      // Sloped gold cheek trim edge.
      shaft([xb, -0.08, 0.07], [xt, hSide, 0.07], 0.032, gold, 0.028, 6)
    }
    // Warm overhanging gallery cornice cove along the top of the arch wall.
    for (const [x0, x1, y0, y1] of [[wallL + 0.18, -1.05, hSide, hSide], [-1.05, 1.05, hMid, hMid], [1.05, wallR - 0.18, hSide, hSide]]) {
      quad([x0, y0, 0], [x1, y1, 0], [x1, y1 + 0.09, 0.15], [x0, y0 + 0.09, 0.15], wine, wine, gold, gold)
      quad([x0, y0 + 0.09, 0.15], [x1, y1 + 0.09, 0.15], [x1, y1 + 0.14, 0.16], [x0, y0 + 0.14, 0.16], bronze, bronze, glint, glint)
      quad(
        [x0, y0 + 0.01, 0.02],
        [x1, y1 + 0.01, 0.02],
        [x1, y1 + 0.07, 0.13],
        [x0, y0 + 0.07, 0.13],
        plum,
        plum,
        mixHex(gold, wine, 0.35),
        mixHex(gold, wine, 0.35),
      )
    }
    // Dark fluted inter-bay pilasters dividing the 7 lunettes.
    for (let i = 0; i < 6; i++) {
      const px = (bayX[i] + bayX[i + 1]) / 2 + (i === 2 ? -0.19 : i === 3 ? 0.19 : 0),
        ph = i === 2 || i === 3 ? 2.1 : 1.86
      panel(px, ph / 2, 0.015, 0.08, ph, night, plum)
      panel(px, ph / 2, 0.024, 0.024, ph - 0.08, bronze, gold)
    }
  }

  // Continuous luxury upper showcase gallery rail & deck supporting the 7 hero pedestals (y=8.12..8.28).
  at(10.5, 8.28, 54.88)
  {
    const hw = 4.38
    // Top showcase deck with dark rear shading & warm front gold lip.
    quad([-hw, 0, 0], [hw, 0, 0], [hw, 0, -0.68], [-hw, 0, -0.68], plum, plum, night, night)
    // Front beveled brass cornice, mint-cyan luminous accent groove & plum fascia.
    panel(0, -0.016, 0.012, hw * 2, 0.034, gold, glint)
    panel(0, -0.048, 0.006, hw * 2, 0.028, mint, chalk)
    panel(0, -0.102, 0.004, hw * 2, 0.088, night, wine)
    panel(0, -0.152, 0.01, hw * 2, 0.026, bronze, gold)
    // Brass rivet studs evenly spaced along the upper showcase fascia.
    for (let i = -6; i <= 6; i++) oval(i * 0.68, -0.102, 0.012, 0.026, 0.026, bronze, glint, 6)
  }

  vaultLining(
    bayX.map((b, j) =>
      j === 3
        ? {x: 10.5 + b, y: 8.02 + 1.288, z: 55.375, w: 0.96, h: 1.27}
        : {x: 10.5 + b, y: 8.28 + 0.928, z: 55.485, w: 0.53, h: 0.91, lift: j ? 1 : 1.5},
    ),
  ) // the sizes of the loop below
  // The 7 collector lunette arches, deep jewel-box coves, lit brass/velvet pedestal risers,
  // 7 hero collector figures & overhead fan-vault museum spotlights.
  for (let j = 0; j < 7; j++) {
    const s = j - 3,
      x = 10.5 + bayX[j],
      hero = !s,
      c = halos[j],
      w = hero ? 0.96 : 0.53,
      h = hero ? 1.27 : 0.91
    const zFwd = hero ? 0.11 : 0 // Hero centerpiece arch steps proudly proud of flanking bays.
    at(x, hero ? 8.02 : 8.28, 55.51 - zFwd)
    const cy = h + 0.018
    // Deep multi-stepped brass/gold vault moulding + recessed scalloped jewel-box alcove.
    const nRim = 24
    const outer = ring(nRim, t => [w * 1.03 * cos(t), cy + h * 1.02 * sin(t), 0.095])
    const crown = ring(nRim, t => [w * 0.97 * cos(t), cy + h * 0.97 * sin(t), 0.138])
    const groove = ring(nRim, t => [w * 0.905 * cos(t), cy + h * 0.905 * sin(t), 0.075])
    const fillet = ring(nRim, t => [w * 0.865 * cos(t), cy + h * 0.865 * sin(t), 0.092])
    const cove1 = ring(nRim, t => [w * 0.76 * cos(t), cy + h * 0.76 * sin(t), 0.012])
    const cove2 = ring(nRim, t => [w * 0.52 * cos(t), cy + h * 0.52 * sin(t), -0.022])
    const deepShadow = mixHex(c, night, 0.86),
      midShadow = mixHex(c, night, 0.6),
      brightCore = hero ? mixHex(c, chalk, 0.62) : mixHex(c, chalk, 0.2)
    eachPairAround(outer, (a, b, i) => {
      const k = (i + 1) % nRim,
        ang = (i * tau) / nRim
      const backA = [a[0], a[1], -0.048 - zFwd],
        backB = [b[0], b[1], -0.048 - zFwd]
      const spec = 0.72 + 0.28 * sin(ang + 1.1)
      // Outer dark bronze casing wall back to the gallery wall.
      quad(a, b, backB, backA, bronze, bronze, night, night)
      // Bold convex stepped outer brushed-gold vault moulding.
      quad(a, b, crown[k], crown[i], bronze, bronze, gold, glint, spec)
      // Dark recessed moulding shadow groove between outer and inner brass steps.
      quad(crown[i], crown[k], groove[k], groove[i], gold, bronze, night, night)
      // Inner champagne-gold stepped fillet rim.
      quad(groove[i], groove[k], fillet[k], fillet[i], bronze, bronze, glint, gold, 0.76 + 0.24 * cos(ang * 2))
      // Deep concave jewel-box cove with warm overhead museum spotlight gradation & scalloped pleat ribs.
      const topSpot = Math.max(0, sin(ang)) * (hero ? 0.5 : 0.22)
      const pleat = 0.82 + 0.18 * cos(i * 4)
      const rimCol = topSpot > 0.25 ? mixHex(midShadow, gold, topSpot * 0.65) : deepShadow
      const midCol = hero ? mixHex(c, glint, topSpot) : mixHex(c, night, 0.45)
      const inCol = hero ? mixHex(c, chalk, 0.24 + topSpot * 0.55) : mixHex(c, night, 0.12)
      quad(fillet[i], fillet[k], cove1[k], cove1[i], rimCol, rimCol, midCol, midCol, pleat)
      quad(cove1[i], cove1[k], cove2[k], cove2[i], midCol, midCol, inCol, inCol, 0.86 + 0.14 * cos(i * 4))
      tri([0, cy + 0.08 * h, -0.034], cove2[i], cove2[k], brightCore, inCol, inCol)
    })
    // Pass-3 painted sunburst rays inside each cove, so every medallion carries its own colour and depth.
    {
      const rr = ring(28, t => [w * 0.5 * cos(t), cy + h * 0.5 * sin(t), -0.014])
      eachPairAround(rr, (a, b, i) => {
        if (i % 2 === 0)
          tri(
            [0, cy + 0.04 * h, -0.014],
            a,
            b,
            hero ? chalk : mixHex(c, chalk, 0.16),
            hero ? gold : mixHex(c, night, 0.2),
            hero ? gold : mixHex(c, night, 0.2),
          )
        else
          tri(
            [0, cy + 0.04 * h, -0.014],
            a,
            b,
            mixHex(c, night, hero ? 0.15 : 0.3),
            mixHex(c, night, hero ? 0.25 : 0.55),
            mixHex(c, night, hero ? 0.25 : 0.55),
          )
      })
    }
    // Decorative gold keystone crown finial at the apex of each lunette arch.
    oval(0, cy + h * 0.97, 0.148, 0.075, 0.058, gold, glint, 8)
    oval(0, cy + h * 0.97, 0.154, 0.032, 0.028, c, chalk, 6)

    // Lit museum pedestal riser: painted deck shadow + dark bronze plinth + warm edge-glow groove
    // + fluted velvet/brass drum + beveled gold top ring + dark contact shadow pool under figure feet.
    at(x, hero ? 8.02 : 8.28, hero ? 55.1 : 55.51)
    const rad = hero ? 0.84 : 0.49
    // Painted contact shadow directly on the upper showcase deck under the pedestal.
    discXZ(0, 0.003, 0.264, rad * 1.12, 0.325, umbra, night, 14)
    turn(
      0,
      0,
      0.264,
      [
        [0, rad * 1.03, 0.29, night],
        [0.014, rad * 1.02, 0.288, bronze],
        [0.03, rad * 0.97, 0.272, glint], // Warm recessed uplight groove
        [0.046, rad * 0.99, 0.278, gold],
        [0.088, rad * 0.93, 0.258, velvet],
        [0.106, rad * 0.97, 0.272, gold],
        [0.116, rad * 0.95, 0.264, glint],
        [0.119, rad * 0.86, 0.238, velvet],
        [0.121, 0, 0, wine],
      ],
      14,
    )
    // Crisp vertical gold pilaster ribs & jewel rivets around the front velvet drum.
    for (let k = -3; k <= 3; k++) {
      const u = k * 0.26,
        ang = u * 1.15
      const rx = rad * 0.94 * sin(ang),
        rz = 0.264 + 0.262 * cos(ang)
      panel(rx, 0.068, rz + 0.004, 0.022, 0.056, bronze, glint)
      oval(rx, 0.068, rz + 0.009, 0.015, 0.017, gold, chalk, 5)
    }
    // Painted dark contact shadow pool on top of the velvet turntable pad under the figure's feet.
    const lift = j === 4 ? 0.218 : 0
    if (lift) {
      turn(
        -0.061,
        0.119,
        0.278,
        [
          [0, 0.37, 0.23, bronze],
          [0.022, 0.36, 0.224, glint],
          [0.04, 0.372, 0.232, gold],
          [0.172, 0.318, 0.208, wine],
          [0.198, 0.356, 0.222, gold],
          [0.212, 0.345, 0.216, glint],
          [lift, 0, 0, velvet],
        ],
        12,
      )
      for (let k = -2; k <= 2; k++) panel(-0.061 + k * 0.11, 0.22, 0.496 - Math.abs(k) * 0.015, 0.02, 0.09, bronze, gold)
      discXZ(-0.061, 0.121 + lift, 0.278, 0.24, 0.15, umbra, night, 12)
    } else {
      discXZ(0, 0.124, 0.264, rad * 0.62, 0.18, umbra, night, 12)
    }

    // Hero collector character mould.
    at(
      x - (lift ? 0.07 : 0),
      (hero ? 8.14 : 8.399) + lift,
      hero ? 54.86 : 55.15,
      hero ? 1.62 : [1.16, 1.19, 1.14, 1, 1.17, 1.13, 1.19][j],
      -s * 0.09 + (hero ? 0.081 : -0.105),
    )
    figure(j, true)
    // Pass-3 silhouette crests: each collector gets one oversized, unmistakable alien appendage that breaks
    // the lunette outline (all flat low-poly shapes, no new materials).
    {
      const spoke = (cx, cy2, r, n, pa, pb, z) =>
        eachPairAround(
          ring(2 * n, (t, i) => [cx + r * cos(t), cy2 + r * 1.12 * sin(t), z]),
          (a, b, i) => {
            if (i % 2 === 0) tri([cx, cy2, z], a, b, pa, pb, pb)
          },
        )
      if (j === 0) {
        // Orbiting chalk-star halo and two raw slate shoulder crystals.
        spoke(0, 0.74, 0.78, 9, '#1e2a3c', '#415568', -0.3)
        for (let i = 0; i < 9; i++) {
          const t = (i * tau) / 9 + 0.3
          star(0.66 * cos(t), 0.74 + 0.74 * sin(t), -0.27, 0.07, 0.07, [mint, '#ff6ac1', lime, gold, chalk][i % 5], 4)
        }
        for (const s of sides) {
          shaft([s * 0.3, 0.66, -0.01], [s * 0.58, 1.12 + 0.05 * s, -0.04], 0.085, '#4f667d', 0.01, 5)
          bulb(s * 0.58, 1.12 + 0.05 * s, -0.04, 0.04, 0.05, 0.04, s < 0 ? mint : '#ff6ac1', chalk, 5)
        }
      }
      if (j === 1) {
        // Huge toothed brass clock-cog wings fanned behind the shoulders with a turquoise jewel hub.
        star(0, 0.68, -0.3, 0.66, 0.7, '#5a2a1c', 12)
        star(0, 0.68, -0.28, 0.5, 0.54, bronze, 12)
        bezel(0, 0.68, -0.27, 0.36, 0.36, 0.03, glint, chalk, 12)
        oval(0, 0.68, -0.26, 0.24, 0.24, sea, mint, 10)
        for (let i = 0; i < 6; i++) {
          const t = (i * tau) / 6
          shaft([0, 0.68, -0.25], [0.34 * cos(t), 0.68 + 0.34 * sin(t), -0.25], 0.026, bronze, 0.02, 4, false)
        }
      }
      if (j === 2) {
        // Large pierced ice-lace ring halo with lilac gem sockets.
        bezel(0, 0.9, -0.16, 0.48, 0.52, 0.035, lilac, ice, 16)
        for (let i = 0; i < 10; i++) {
          const t = (i * tau) / 10
          oval(0.43 * cos(t), 0.9 + 0.43 * sin(t), -0.12, 0.05, 0.06, i % 2 ? lilac : '#142d6e', i % 2 ? chalk : peacock, 5, t)
        }
        spoke(0, 0.9, 0.34, 8, '#4a1c86', lilac, -0.19)
      }
      if (j === 3) {
        // Flaming fin-ears and a gold-and-crimson sunburst behind the star of the vault.
        spoke(0, 0.72, 0.72, 14, red, gold, -0.2)
        spoke(0, 0.72, 0.54, 14, gold, glint, -0.19)
        for (const s of sides) {
          shaft([s * 0.24, 1.16, 0], [s * 0.58, 1.46, -0.02], 0.09, red, 0.012, 5)
          shaft([s * 0.28, 1.2, 0.01], [s * 0.46, 1.38, -0.01], 0.05, gold, 0.01, 4)
        }
      }
      if (j === 4) {
        // Fan of five violet-and-pink frill petals around the eyestalks.
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.5
          oval(
            -0.06 + 0.4 * sin(a),
            0.78 + 0.42 * cos(a),
            -0.09,
            0.1,
            0.26,
            i % 2 ? '#9b3ee0' : '#e04fb0',
            i % 2 ? lilac : '#ff9ad8',
            6,
            -a,
          )
        }
        for (let i = 0; i < 3; i++) bulb(0.34 + i * 0.1, 0.2 + i * 0.13, 0.02, 0.05, 0.05, 0.05, lilac, chalk, 5)
      }
      if (j === 5) {
        // Tall red beacon lamp with a three-ring brass cage and a half-cog backplate.
        shaft([-0.07, 0.96, 0], [-0.07, 1.15, 0], 0.055, coal, 0.05)
        bulb(-0.07, 1.28, 0, 0.115, 0.14, 0.115, red, '#ffd6a0', 7)
        for (let i = 0; i < 3; i++)
          turn(
            -0.07,
            1.18 + i * 0.06,
            0,
            [[0, 0.12 - 0.01 * i, 0.12 - 0.01 * i, gold], [0.014, 0.12 - 0.01 * i, 0.12 - 0.01 * i, glint]],
            7,
          )
        star(0, 0.7, -0.34, 0.55, 0.62, '#122a66', 10)
        star(0, 0.7, -0.32, 0.4, 0.46, '#2456b8', 10)
      }
      if (j === 6) {
        // Spring-coil chimney sprouting from the cauldron with a star-tipped signal rod.
        for (let i = 0; i < 10; i++) {
          const t = i * 0.95
          shaft(
            [-0.05 + 0.14 * sin(t), 0.9 + i * 0.075, 0.02 + 0.1 * cos(t)],
            [-0.05 + 0.14 * sin(t + 0.95), 0.9 + (i + 1) * 0.075, 0.02 + 0.1 * cos(t + 0.95)],
            0.032,
            i % 2 ? gold : mint,
            0.03,
            4,
            false,
          )
        }
        bulb(-0.05, 1.72, 0.02, 0.07, 0.09, 0.07, mint, chalk, 6)
        star(-0.05, 1.84, 0.02, 0.12, 0.12, glint, 5)
        star(0, 0.7, -0.32, 0.58, 0.58, '#5a2a8a', 9)
        star(0, 0.7, -0.3, 0.45, 0.45, lilac, 9)
      }
    }
    if (hero) {
      // Glowing amber honey trial casting beside Zippermaw on a grounded lit mini brass pedestal.
      at(x + 0.74, 8.28, 54.87)
      discXZ(0, 0.003, 0, 0.19, 0.19, umbra, night, 10)
      turn(
        0,
        0,
        0,
        [
          [0, 0.16, 0.16, bronze],
          [0.03, 0.155, 0.155, glint],
          [0.06, 0.145, 0.145, velvet],
          [0.118, 0.158, 0.158, gold],
          [0.136, 0.14, 0.14, glint],
          [0.14, 0, 0, chalk],
        ],
        10,
      )
      at(x + 0.74, 8.42, 54.87, 0.34, 2.83)
      figure(3, false, true)
    }

    // Brass fan-vault overhead conduit pipes & flared museum spotlight hoods.
    at(10.5, 0, 52.5)
    const X = x - 10.5,
      Y = hero ? 10.6 : 10.047
    const path = [
      [0, 10.294, 0],
      [0.67 * X, 10.427, -1.41],
      [0.947 * X, 10.443, -2.094],
      [X, 10.414, -2.331],
      [X, Y + 0.113, -2.407],
      [X, Y, -2.407],
    ]
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i]
      shaft(p, q, 0.076, gold, 0.076, 8, false)
      if (i === 2 || i === 4) {
        const band = t => p.map((a, k) => a + (q[k] - a) * t)
        shaft(band(0.16), band(0.58), 0.098, bronze, 0.098, 8, false)
        shaft(band(0.21), band(0.53), 0.106, c, 0.106, 8, false)
        shaft(band(0.49), band(0.58), 0.109, glint, 0.109, 8, false)
      }
    }
    // Flared museum spotlight shade with colored enamel collar, bright inner reflector & glowing dome.
    turn(
      X,
      Y,
      -2.407,
      [
        [0.088, 0.115, 0.115, bronze],
        [0.045, 0.124, 0.124, c],
        [0.014, 0.105, 0.105, glint],
        [-0.035, 0.155, 0.155, bronze],
        [-0.085, 0.192, 0.192, gold],
        [-0.102, 0.186, 0.186, glint],
        [-0.108, 0, 0, '#ffffff'],
      ],
      10,
    )
    bulb(X, Y - 0.112, -2.407, 0.108, 0.048, 0.102, glint, '#ffffff', 7)

    // Soft additive museum spotlight cone pouring down from the hood onto the lunette & hero figure.
    const coneTopY = Y - 0.115,
      coneBotY = hero ? 8.1 : 8.36,
      coneTopR = 0.13,
      coneBotR = hero ? 0.95 : 0.56
    const coneTopZ = -2.41,
      coneBotZ = -2.78
    const spotTint = mixHex(glint, c, 0.28)
    const cTop = ring(10, t => [X + coneTopR * cos(t), coneTopY, coneTopZ + coneTopR * 0.8 * sin(t)])
    const cBot = ring(10, t => [X + coneBotR * cos(t), coneBotY, coneBotZ + coneBotR * 0.55 * sin(t)])
    eachPairAround(cTop, (a, b, i) => {
      const k = (i + 1) % 10
      glQuad(a, b, cBot[k], cBot[i], spotTint, spotTint, '#000000', '#000000', hero ? 0.04 : 0.022)
    })
  }

  // Underside of the vault. Recessed opal spirals are picked out in decreasing
  // sizes over the graduating green panels. The original beams remain fluted.
  at(10.5, 0, 52.5)
  for (let i = 0; i < 4; i++) {
    const a = -4 + i * 3
    box(a + 10.5, 10.604, 52, 0.216, 0.067, 7.4, wine)
    // Amber inset glass between the mahogany ribs.
    for (let j = 0; j < 21; j++) {
      const z = -3.2 + j * 0.352
      quad(
        [a - 0.063, 10.555, z],
        [a + 0.063, 10.555, z],
        [a + 0.063, 10.555, z + 0.326],
        [a - 0.063, 10.555, z + 0.326],
        gold,
        glint,
        '#ff8515',
        gold,
      )
    }
    for (const s of sides) box(a + 10.5 + s * 0.134, 10.62, 52, 0.039, 0.099, 7.4, bronze)
  }
  for (let k = 0; k < 5; k++) {
    const x0 = [-5.5, -4, -1, 2, 5][k],
      x1 = [-4, -1, 2, 5, 5.5][k],
      x = (x0 + x1) / 2
    quad([x0, 10.698, 4.44], [x1, 10.698, 4.44], [x1, 10.698, -3.41], [x0, 10.698, -3.41], peacock, sea, '#389226', peacock)
    if (k === 4) continue
    for (let r = 0; r < 3; r++) {
      const z = 2.97 - 2.51 * r,
        rad = Math.min(1.195, (x1 - x0) * 0.443)
      for (let m = 0; m < 2; m++) {
        let last
        for (let i = 0; i <= 23; i++) {
          const a = i * 0.334 + m * Math.PI,
            t = 0.059 + (0.94 * i) / 23
          const p = (d, y) => [x + rad * cos(a) * (t + d), y, z + 1.154 * sin(a) * (t + d)]
          const row = [p(-0.174 * t, 10.674), p(0.171 * t, 10.674)]
          if (last) quad(last[0], last[1], row[1], row[0], sea, '#80cd35', '#b6df2a', sea)
          if (i % 2 === 1) {
            const aperture = ring(10, b => [
              x + rad * (cos(a) * (t + 0.098 * t * cos(b)) - sin(a) * 0.245 * t * sin(b)),
              10.657,
              z + 1.154 * (sin(a) * (t + 0.098 * t * cos(b)) + cos(a) * 0.245 * t * sin(b)),
            ])
            const inner = aperture.map(([px, , pz]) => [px * 0.74 + p(0, 0)[0] * 0.26, 10.649, pz * 0.74 + p(0, 0)[2] * 0.26])
            eachPairAround(aperture, (u, v, j) => {
              const k = (j + 1) % inner.length
              quad(u, v, inner[k], inner[j], '#aad737', '#7cab14', peacock, sea)
              tri(p(0, 10.644), inner[j], inner[k], chalk, i % 4 === 1 ? glint : '#cbfa4e', gold)
            })
          }
          last = row
        }
      }
    }
  }
  // Three nested ceiling roses. The lateral lobes sit above the swept
  // elbows, with the centre boss proud of both turquoise undercuts.
  // Isolate the three vertical outer enamel skirts into a UV-mapped mesh (M08a).
  const skPos = [],
    skRgb = [],
    skUv = [],
    skIdx = [],
    skSeams = []
  function addRoseSkirt(cx, cz, rx, rz, yBot, yTop, n, repeats) {
    const base = skPos.length / 3
    // Start at local -Z (plan +Z, rear seam) and advance clockwise toward +X viewed
    // from underneath: px = cx + rx*sin(t), pz = cz - rz*cos(t).
    const pts = [],
      arc = [0]
    for (let i = 0; i <= n; i++) {
      const t = (i * tau) / n
      const px = cx + rx * sin(t),
        pz = cz - rz * cos(t)
      pts.push([px, pz, t])
      if (i) arc.push(arc[i - 1] + Math.hypot(px - pts[i - 1][0], pz - pts[i - 1][1]))
    }
    const total = arc[n]
    for (let i = 0; i <= n; i++) {
      const [px, pz, t] = pts[i]
      const u = (arc[i] / total) * repeats
      // Lightened/neutralized vertex pigment preserving front-bright/rear-shaded and
      // top-bright/bottom-shaded gradient without double-darkening teal or brass pinstripes.
      const f = 0.86 + 0.14 * -cos(t)
      const wx = origin[0] + scale * (px * cos(yaw) + pz * sin(yaw))
      const wz = origin[2] + scale * (pz * cos(yaw) - px * sin(yaw))
      skPos.push(wx, origin[1] + scale * yBot, wz)
      skRgb.push(0.76 * f, 0.8 * f, 0.82 * f)
      skUv.push(u, 0)
      skPos.push(wx, origin[1] + scale * yTop, wz)
      skRgb.push(f, f, f)
      skUv.push(u, 1)
    }
    for (let i = 0; i < n; i++) {
      const b0 = base + i * 2,
        t0 = b0 + 1,
        b1 = b0 + 2,
        t1 = b0 + 3
      skIdx.push(b0, t0, t1, b0, t1, b1)
    }
    skSeams.push([base, base + n * 2])
  }
  for (const side of sides) {
    addRoseSkirt(side * 1.66, -0.75, 1.25, 1.02, 10.592, 10.69, 24, 7)
    turn(
      side * 1.66,
      0,
      -0.75,
      [
        [10.592, 1.25, 1.02, peacock],
        [10.553, 1.18, 0.94, '#48b494'],
        [10.543, 1.08, 0.88, peacock],
        [10.528, 0.94, 0.75, night],
        [10.526, 0.91, 0.72, mint],
        [10.524, 0.866, 0.68, mint],
        [10.522, 0.84, 0.65, peacock],
        [10.52, 0, 0, night],
      ],
      24,
    )
  }
  addRoseSkirt(0, 0, 2.12, 1.34, 10.58, 10.708, 32, 11)
  turn(
    0,
    0,
    0,
    [
      [10.58, 2.12, 1.34, peacock],
      [10.545, 2.04, 1.282, '#408e83'],
      [10.533, 1.96, 1.23, night],
      [10.489, 1.9, 1.2, peacock],
      [10.462, 1.68, 1.06, night],
      [10.451, 1.63, 1.02, mint],
      [10.451, 1.55, 0.964, mint],
      [10.442, 1.5, 0.93, sea],
      [10.43, 0.64, 0.64, night],
    ],
    32,
  )
  turn(
    0,
    0,
    0,
    [
      [10.52, 0.61, 0.61, bronze],
      [10.386, 0.65, 0.65, gold],
      [10.333, 0.61, 0.61, bronze],
      [10.324, 0.53, 0.53, night],
      [10.29, 0.51, 0.51, gold],
      [10.27, 0.484, 0.484, bronze],
    ],
    20,
  )
  // Staggered rows of triangular amber facets and a pointed glass drop.
  const tiers = [[10.27, 0.484], [10.117, 0.436], [9.98, 0.298], [9.92, 0.149]]
  const facets = tiers.map(([y, r], i) => ring(12, t => [r * cos(t + (i * tau) / 24), y, r * sin(t + (i * tau) / 24)]))
  for (let j = 1; j < facets.length; j++)
    eachPairAround(facets[j - 1], (a, b, i) => {
      const p = facets[j][i],
        q = facets[j][(i + 11) % 12]
      tri(a, b, p, bronze, i % 3 ? gold : '#ff7111', glint)
      tri(a, p, q, gold, j === 3 ? chalk : '#ff9212', i % 2 ? glint : gold)
    })
  turn(
    0,
    0,
    0,
    [
      [9.925, 0.158, 0.158, gold],
      [9.88, 0.17, 0.17, bronze],
      [9.862, 0.117, 0.117, glint],
      [9.827, 0.098, 0.098, chalk],
      [9.704, 0, 0, gold],
    ],
    12,
  )
  // Soft warm chandelier underside glow aura.
  {
    const hubRing = ring(14, t => [1.15 * cos(t), 10.05, 1.15 * sin(t)])
    eachPairAround(hubRing, (a, b) => glTri([0, 9.92, 0], a, b, glint, '#000000', '#000000', 0.1))
  }
  // Angled, gold-edged fascia. Stroke lettering gives the crest room in the centre.
  at(10.09, 10.18, 51.15, 1, -0.332)
  const edge = (t, h, z) => [t * 1.769, h + 0.144 * (1 - t * t), z - 0.308 * t * t + h * 0.26]
  for (let i = -6; i < 6; i++) {
    const a = i / 6,
      b = (i + 1) / 6
    for (const [bottom, top, c, d] of [[-0.328, -0.25, bronze, glint], [-0.25, 0.208, night, peacock], [0.208, 0.26, gold, glint]])
      quad(edge(a, bottom, 0), edge(b, bottom, 0), edge(b, top, 0), edge(a, top, 0), c, c, d, d)
    quad(edge(a, -0.328, 0), edge(b, -0.328, 0), edge(b, -0.328, -0.18), edge(a, -0.328, -0.18), gold, bronze, peacock, peacock)
    quad(edge(a, 0.26, -0.18), edge(b, 0.26, -0.18), edge(b, -0.328, -0.18), edge(a, -0.328, -0.18), peacock, peacock, sea, sea)
    quad(edge(a, 0.26, 0), edge(a, 0.26, -0.18), edge(b, 0.26, -0.18), edge(b, 0.26, 0), glint, sea, sea, gold)
  }
  const letters = {
    F: ['602', '34'],
    I: ['02', '17', '68'],
    G: ['20685', '54'],
    U: ['0682'],
    R: ['60253', '48'],
    E: ['2068', '34'],
    V: ['072'],
    A: ['618', '35'],
    L: ['068'],
    T: ['02', '17'],
  }
  for (const [word, start] of [['FIGURE', -1.576], ['VAULT', 0.391]])
    [...word].forEach((letter, i) => {
      const point = n =>
        edge((start + i * (start < 0 ? 0.238 : 0.27) + ((n % 3) - 1) * 0.079) / 1.769, 0.122 - Math.floor(n / 3) * 0.157, 0.04)
      for (const path of letters[letter])
        for (let k = 1; k < path.length; k++) shaft(point(+path[k - 1]), point(+path[k]), 0.03, chalk, 0.03, 5)
    })
  // Enamel end returns and raised eye-and-keyhole escutcheon.
  for (const side of sides) {
    quad(edge(side, -0.328, 0), edge(side, 0.26, 0), edge(side, 0.26, -0.18), edge(side, -0.328, -0.18), bronze, gold, sea, night)
    for (const h of [-0.259, 0.219]) shaft(edge(side * 0.937, h, 0.016), edge(side, 0, 0.016), 0.026, gold)
    bulb(...edge(side * 0.977, 0, 0.035), 0.043, 0.043, 0.035, bronze, glint)
  }
  bulb(0, 0.146, 0.084, 0.249, 0.287, 0.093, bronze, gold, 16)
  oval(0, 0.146, 0.174, 0.222, 0.252, night, plum, 16)
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.56
    tri(
      [0.167 * sin(a - 0.22), 0.146 + 0.127 * cos(a - 0.22), 0.18],
      [0.167 * sin(a + 0.22), 0.146 + 0.127 * cos(a + 0.22), 0.18],
      [0.225 * sin(a), 0.146 + 0.236 * cos(a), 0.18],
      gold,
      bronze,
      glint,
    )
  }
  quad([-0.119, -0.174, 0.182], [0.119, -0.174, 0.182], [0.057, 0.078, 0.182], [-0.057, 0.078, 0.182], bronze, gold, glint, gold)
  quad([-0.069, -0.137, 0.19], [0.069, -0.137, 0.19], [0.027, 0.079, 0.19], [-0.027, 0.079, 0.19], night, night, coal, coal)
  for (const side of sides) {
    const lid = ring(12, t => [0.212 * cos(t), 0.141 + side * 0.112 * sin(t) ** 2, 0.2])
    for (let i = 0; i < 6; i++) {
      tri([0, 0.141, 0.195], lid[i], lid[i + 1], glint, gold, bronze)
      shaft(lid[i], lid[i + 1], 0.014, glint, 0.014, 5, false)
    }
  }
  oval(0, 0.14, 0.217, 0.099, 0.099, bronze, glint, 12)
  oval(0, 0.14, 0.222, 0.062, 0.078, coal, night, 12)
  oval(-0.031, 0.175, 0.225, 0.022, 0.022, chalk, chalk, 7)

  // The island is a second fixture, three metres closer to the low camera.
  // Stock addresses, shelf pitch and pick direction come strictly from the L6/I manifest (30 packs).
  const {b: [ix, iz, iw, id]} = D.items.find(item => item.tag === 'L6/I')
  const iy = D.levels['1'] + 0.08
  const packs = stock.L6.find(run => run.id === 'L6/I').faces
  for (const f of packs) {
    if (!f.key.startsWith('brief/')) continue
    const col = Math.round(f.x / 0.4 - 0.5),
      j = Math.floor((col - (col > 7 ? 1 : 0)) / 2)
    const top = f.y > 0.6,
      window = (col % 2 === 1) !== col > 7,
      c = halos[j],
      dark = mixHex(c, night, 0.718)
    const x = ix + f.x,
      y = iy + f.y
    at(x, y, iz)
    const w = f.w * 0.488
    // Wraps extend to the rear. The printed side spines sit behind the raised face.
    const depth = window ? 0.124 : 0.087
    for (const s of sides) {
      const a = s * w
      quad([a, 0.01, -f.d], [a, 0.01, -depth], [a, 0.477, -depth], [a, 0.477, -f.d], night, dark, c, dark)
      tri([a, 0.164, -depth], [a, 0.322, -depth], [a, 0.411, -f.d], gold, glint, c)
      // Crisp dark bay divider contact shadows flanking each pack.
      panel(s * (w + 0.009), 0.24, -0.006, 0.016, 0.47, coal, umbra)
    }
    quad([-w, 0.477, -depth], [w, 0.477, -depth], [w, 0.477, -f.d], [-w, 0.477, -f.d], c, c, dark, dark)
    panel(0, 0.242, -f.d, w * 2, 0.469, dark, c)
    panel(0, 0.241, -depth, w * 2, 0.469, window ? night : dark, window ? night : c)
    if (window) {
      // Arched capsule niche: lit velvet inside a rounded gold rim, black corners above.
      const arch = [
        [-w * 0.9, 0.085],
        [-w * 0.9, 0.3],
        ...Array.from({length: 7}, (_, i) => [-w * 0.9 * cos((i * Math.PI) / 6), 0.3 + 0.165 * sin((i * Math.PI) / 6)]),
        [w * 0.9, 0.085],
      ]
      for (let i = 0; i < arch.length - 1; i++) {
        const [a, b] = [arch[i], arch[i + 1]]
        tri(
          [0, 0.25, -depth + 0.002],
          [a[0], a[1], -depth + 0.002],
          [b[0], b[1], -depth + 0.002],
          mixHex(c, chalk, 0.5),
          mixHex(c, night, 0.25),
          mixHex(c, night, 0.25),
        )
        stroke(a[0], a[1], b[0], b[1], 0.008, 0.018, glint)
      }
    } else {
      // Carton art: one repeat motif per collector, so no two neighbouring editions match.
      const ink2 = mixHex(c, chalk, 0.4),
        z = -depth + 0.003
      if (j === 0)
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 4; k++)
            stroke(
              -w + (k * w) / 2,
              0.12 + r * 0.1 + (k % 2) * 0.05,
              -w + ((k + 1) * w) / 2,
              0.12 + r * 0.1 + ((k + 1) % 2) * 0.05,
              z,
              0.026,
              r % 2 ? '#ff6ac1' : mint,
            )
      if (j === 1)
        for (let r = 0; r < 5; r++)
          for (let k = 0; k < 3; k++)
            oval((k - 1) * w * 0.62 + (r % 2) * w * 0.3 - w * 0.15, 0.11 + r * 0.085, z, 0.043, 0.043, r % 2 ? gold : bronze, glint, 6)
      if (j === 2)
        for (let r = 4; r > 0; r--) oval(0, 0.26, z - r * 0.0004 + 0.002, w * 0.23 * r, 0.055 * r, r % 2 ? ice : '#4a1c86', chalk, 14)
      if (j === 3) star(0, 0.26, z, w * 1.02, 0.23, gold, 11)
      if (j === 4)
        for (let r = 0; r < 5; r++)
          for (let k = 0; k < 3; k++)
            oval((k - 1) * w * 0.66 + (r % 2 ? w * 0.3 : -w * 0.05), 0.12 + r * 0.083, z, 0.028, 0.028, r % 2 ? lime : ink2, chalk, 7)
      if (j === 5)
        for (let k = 0; k < 4; k++)
          quad([-w, 0.1 + k * 0.09, z], [w, 0.18 + k * 0.09, z], [w, 0.215 + k * 0.09, z], [-w, 0.135 + k * 0.09, z], k % 2 ? gold : chalk)
      if (j === 6)
        for (let r = 0; r < 4; r++)
          for (const e of sides) {
            stroke(e * w * 0.95, 0.13 + r * 0.1, 0, 0.19 + r * 0.1, z, 0.024, r % 2 ? mint : lilac)
          }
    }
    // Recessed velvet plinth riser with dark bottom contact shadow & beveled gold front trim lip.
    panel(0, 0.008, -0.002, w * 2 + 0.01, 0.018, coal, umbra)
    panel(0, 0.046, -0.001, w * 2, 0.072, night, velvet)
    panel(0, 0.082, 0.003, w * 2, 0.014, bronze, glint)
    quad([-w, 0.084, -0.001], [w, 0.084, -0.001], [w, 0.084, -depth], [-w, 0.084, -depth], velvet, red, velvet, wine)
    // Crisp brass corner standoff pins anchoring each display bay.
    for (const s of sides) oval(s * (w - 0.018), 0.044, 0.005, 0.011, 0.011, gold, glint, 5)
    if (!window) oval(0, 0.26, -depth + 0.004, 0.13, 0.165, night, mixHex(c, night, 0.3), 12)
    if (window) {
      // Gold puck under the capsule figure.
      turn(0, 0.082, -0.05, [[0, w * 0.8, 0.066, bronze], [0.02, w * 0.76, 0.062, gold], [0.026, 0, 0, glint]], 10)
      // Painted dark contact shadow pool on the crimson velvet deck beneath the loose figure/hand.
      discXZ(0, 0.086, -0.054, w * 0.68, 0.052, umbra, night, 10)
      // Crisp 3D beveled blister/clamshell bay frame & top inner warm cove light splash.
      for (const s of sides) {
        quad(
          [s * w, 0.085, -depth],
          [s * w, 0.472, -depth],
          [s * w, 0.472, 0.006],
          [s * w, 0.085, 0.006],
          night,
          dark,
          mixHex(c, chalk, 0.3),
          bronze,
        )
        // Clear acrylic shell edge bevel glints, leaving an unobstructed view of the mini sculpt.
        quad([s * w, 0.118, -depth], [s * w, 0.428, -depth], [s * 0.152, 0.386, 0.01], [s * 0.152, 0.086, 0.01], dark, ice, '#fff3e6', c)
        stroke(s * 0.15, 0.394, s * 0.112, 0.434, 0.014, 0.016, chalk)
      }
      // Curved acrylic blister top arch glint.
      stroke(-0.112, 0.434, 0.112, 0.434, 0.014, 0.012, ice)
      if (top) bezel(0, 0.488, -depth, 0.058, 0.043, 0.019, bronze, glint, 8)
    } else {
      // Crisp beveled collector-box frame & embossed standoff drop-shadow for printed card packs.
      for (const s of sides) {
        panel(s * (w - 0.012), 0.28, -depth + 0.006, 0.02, 0.39, bronze, gold)
        tri([s * w, 0.465, -depth + 0.01], [s * w, 0.332, -depth + 0.01], [s * 0.058, 0.452, -depth + 0.01], gold, glint, c)
        star(0.13 * s, 0.17, -depth + 0.012, 0.038, 0.044, glint, 4)
      }
      panel(0, 0.468, -depth + 0.008, w * 2, 0.022, gold, glint)
    }
    if (top && col === 7) {
      // Articulated collector hand on the center sample station, directly under the ruby handwheel.
      at(x, y, iz + 0.052)
      turn(0, 0.082, 0, [[0, 0.168, 0.092, bronze], [0.036, 0.16, 0.09, gold], [0.045, 0, 0, peacock]], 10)
      shaft([-0.037, 0.112, 0], [0, 0.23, 0.009], 0.065, peacock, 0.052)
      bulb(0, 0.254, 0.012, 0.112, 0.088, 0.052, gold, chalk)
      for (let i = -1; i < 3; i++) {
        shaft([i * 0.048 - 0.024, 0.258, 0.02], [i * 0.047 - 0.021, 0.372 + 0.016 * cos(i * 2), 0.025], 0.026, glint, 0.026)
        shaft([i * 0.047 - 0.021, 0.372 + 0.016 * cos(i * 2), 0.025], [i * 0.047 - 0.029, 0.326, 0.068], 0.026, gold, 0.02)
      }
      shaft([-0.09, 0.232, 0.038], [-0.044, 0.295, 0.084], 0.031, chalk)
    } else if (window) {
      const trial = col === 7
      const size = [0.273, 0.274, 0.276, 0.229, 0.292, 0.259, 0.286][j]
      if (top || trial) {
        at(x, y + 0.082, iz + 0.048, size, trial ? Math.PI : Math.sin(col * 2) * 0.176)
        figure(j, false, trial)
      } else
        for (const [dx, dz, k] of [[-0.118, 0.012, 0.66], [0.118, 0.012, 0.66], [0, 0.075, 0.74]]) {
          at(x + dx, y + 0.084, iz + dz, size * k, -dx * 1.8)
          figure(j, false)
        }
    } else {
      // Die-cut box art with oversize character portraits. The bottom editions
      // reverse the colour blocks and keep crisp eye/key registration marks.
      const main = ['#304454', gold, ice, petrol, lime, red, lilac][j]
      at(x, y + 0.244, iz + depth - 0.021, 1, 0)
      star(0, 0, 0, 0.128, 0.158, top ? night : chalk, 9)
      if (j === 0) {
        tri([-0.127, -0.102, 0.008], [0.127, -0.102, 0.008], [0, 0.162, 0.008], coal, petrol, night)
        eye(-0.032, 0.026, 0.016, 0.03)
        eye(0.03, 0.026, 0.016, 0.019)
        for (let i = 0; i < 4; i++)
          stroke(-0.063 + i * 0.032, -0.036 - 0.042 * (i % 2), -0.031 + i * 0.032, -0.078 + 0.042 * (i % 2), 0.027, 0.012, chalk)
        panel(0.014, 0.136, 0.016, 0.03, 0.072, chalk, chalk, -0.31)
      } else if (j === 3) {
        star(0, 0.033, 0.008, 0.145, 0.154, red, 7)
        oval(0, 0.011, 0.013, 0.118, 0.126, peacock, petrol)
        eye(0, 0.061, 0.022, 0.066, 0, '#16b888')
        oval(0, -0.05, 0.022, 0.09, 0.045, red, coal)
        for (let i = -1; i < 2; i++) panel(0.041 * i, -0.029, 0.025, 0.018, 0.027, chalk)
      } else if (j === 4) {
        oval(0, -0.061, 0.007, 0.11, 0.085, '#869e04', lime)
        for (let i = -1; i < 2; i++) {
          stroke(0.04 * i, -0.061, i * 0.086, i ? 0.06 : 0.115, 0.011, 0.025, lime)
          eye(i * 0.086, i ? 0.06 : 0.115, 0.026, 0.041)
        }
        oval(0, -0.056, 0.025, 0.058, 0.032, wine, coal)
        panel(-0.006, -0.046, 0.031, 0.03, 0.024, chalk)
      } else {
        if (j === 2) star(0, 0.064, 0.009, 0.144, 0.112, ice, 9)
        oval(0, -0.046, 0.011, 0.112, 0.082, bronze, j === 6 ? gold : main)
        if (j === 6) {
          for (const s of sides) {
            oval(s * 0.067, 0.063 + 0.016 * s, 0.017, 0.065, 0.07, '#7e54c2', lilac)
            eye(0.067 * s, 0.071 + 0.016 * s, 0.023, 0.036, s * 0.22)
          }
        } else {
          oval(0, 0.037, 0.018, 0.114, 0.092, main, chalk)
          if (j === 5) {
            panel(0, 0.057, 0.024, 0.21, 0.048, coal, night, 0.173)
            panel(-0.01, 0.061, 0.03, 0.132, 0.015, glint, chalk, 0.173)
            panel(-0.094, -0.017, 0.031, 0.074, 0.132, red, gold, -0.543)
          } else
            for (const s of sides) {
              oval(s * 0.055, 0.033, 0.027, j === 1 ? 0.053 : 0.028, 0.058, j === 1 ? sea : peacock, j === 1 ? mint : night)
              oval(s * 0.055 - 0.009, 0.053, 0.032, 0.013, 0.016, chalk, chalk, 5)
            }
        }
      }
    }
  }

  // Continuous piped showcase rails with luminous mint under-trim, scalloped brass key medallions
  // & ivory-and-gold collector edition plaques centred on each character pair.
  at(ix + iw / 2, iy, iz)
  for (const y of [0.325, 0.925, 1.62]) {
    // Under-rail drop shadow reveal for crisp tier separation.
    panel(0, y - 0.056, 0.004, iw, 0.026, coal, umbra)
    panel(0, y, 0.009, iw, 0.096, night, wine)
    panel(0, y + 0.032, 0.014, iw, 0.018, mint, chalk)
    panel(0, y - 0.032, 0.016, iw, 0.022, bronze, glint)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.823
      tri([x - 0.364, y - 0.025, 0.018], [x + 0.363, y - 0.025, 0.018], [x, y - 0.124, 0.018], bronze, gold, glint)
      oval(x, y - 0.038, 0.02, 0.086, 0.082, gold, glint, 8)
      oval(x, y - 0.038, 0.024, 0.065, 0.062, peacock, night, 8)
      key(x, y - 0.024, 0.03, 0.022)
      // Beveled brass-and-ivory edition number plaque on the middle & lower rails (flanking the key).
      if (y < 1.2 && i !== 0) {
        const px = x + 0.245
        panel(px, y - 0.036, 0.022, 0.265, 0.072, bronze, gold)
        panel(px, y - 0.036, 0.026, 0.232, 0.05, chalk, '#ffffff')
        // Crisp ink edition bar-glyphs reading cleanly from the approach view.
        for (let b = -1; b <= 1; b++) panel(px + b * 0.058, y - 0.036, 0.029, 0.026, 0.028, coal, night)
      }
    }
  }
  // Grounded dark plum toe-kick plinth & beveled gold base shoe on the island front.
  panel(0, 0.156, 0.006, iw, 0.205, coal, wine)
  panel(0, 0.028, 0.012, iw + 0.04, 0.044, bronze, gold)
  // Sculpted brass-rimmed sloped end-cheek flanks on left & right of the island cabinet.
  for (const s of sides) {
    for (const h of [0.212, 0.925, 1.6]) panel(s * 2.968, h, 0.033, 0.086, 0.204, bronze, glint)
    const ex = s * (iw / 2 + 0.014)
    quad([ex, 0.01, 0.02], [ex, 1.66, 0.02], [ex, 1.66, -id], [ex, 0.01, -id], night, wine, plum, night)
    quad([ex + s * 0.018, 0.01, 0.026], [ex + s * 0.018, 1.66, 0.026], [ex, 1.66, 0.026], [ex, 0.01, 0.026], gold, glint, bronze, bronze)
    for (let r = 0; r < 5; r++) {
      oval(ex + s * 0.009, 0.24 + r * 0.32, 0.031, 0.015, 0.015, bronze, glint, 6)
      bulb(ex + s * 0.005, 0.24 + r * 0.32, -0.18, 0.012, 0.018, 0.018, bronze, glint, 5)
    }
  }

  // Keep the original glyph on the reverse of the ratchet. The ruby vault handwheel follows
  // its centre, set back from the front lip where it cannot obscure the hero.
  at(10.5, iy + 1.97, 52)
  shaft([0, -0.263, 0], [0, -0.233, 0.338], 0.072, bronze, 0.072)
  oval(0, 0, 0.052, 0.298, 0.298, umbra, night, 20)
  oval(0, 0, 0.058, 0.282, 0.282, bronze, gold, 20)
  bezel(0, 0, 0.066, 0.282, 0.282, 0.044, gold, glint, 20)
  oval(0, 0, 0.078, 0.216, 0.216, night, wine, 20)
  bezel(0, 0, 0.114, 0.215, 0.215, 0.04, red, '#ff9190', 18)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16
    panel(0.252 * cos(a), 0.252 * sin(a), 0.082, 0.034, 0.014, bronze, glint, a)
    if (i % 4 === 0) stroke(0, 0, 0.192 * cos(a), 0.192 * sin(a), 0.126, 0.038, red)
  }
  oval(0, 0, 0.136, 0.086, 0.086, gold, glint, 10)
  oval(0, 0.014, 0.143, 0.026, 0.026, night)
  panel(0, -0.013, 0.144, 0.026, 0.05, night)

  // The key rack is carried on the end return of the rear case, out of the aisle.
  at(14.526, 7.628, 55.036, 1, -0.332)
  panel(0, 0, 0, 0.325, 1.22, night, wine)
  for (const s of sides) panel(s * 0.166, 0, 0.01, 0.028, 1.26, bronze, glint)
  for (let i = 0; i < 4; i++) for (const s of sides) key(s * 0.072, 0.487 - i * 0.272, 0.033, 0.052)

  // Painted multi-tier floor shadows grounding EVERY showcase in L6 (island, rear vault wall & east case)
  // plus warm dappled gallery floor light pools echoing the vault skylights.
  at(0, 0, 0)
  for (const item of D.items) {
    if (item.p !== 'L6') continue
    const [bx, bz, bw, bd] = item.b
    // Tight dark contact umbra directly around each showcase kick plinth (baked into main opaque mesh).
    const uPad = 0.11
    quad(
      [bx - uPad, iy + 0.003, -(bz - uPad)],
      [bx + bw + uPad, iy + 0.003, -(bz - uPad)],
      [bx + bw + uPad, iy + 0.003, -(bz + bd + uPad)],
      [bx - uPad, iy + 0.003, -(bz + bd + uPad)],
      umbra,
      umbra,
      night,
      night,
    )
    // Two-step soft translucent plum penumbra skirt (inner mid-shadow + wider outer ambient falloff).
    const mPad = 0.26,
      oPad = 0.5
    floorQuad(shPos, bx - mPad, bx + bw + mPad, bz - mPad, bz + bd + mPad, iy + 0.0045)
    floorQuad(shPos, bx - oPad, bx + bw + oPad, bz - oPad, bz + bd + oPad, iy + 0.004)
  }
  // Warm dappled golden skylight floor pools along the Figure Vault approach & gallery aisle.
  for (const [px, pz, rw, rd] of [
    [8.2, 50.3, 0.68, 0.46],
    [10.4, 50.1, 0.85, 0.52],
    [12.7, 50.4, 0.72, 0.48],
    [6.4, 52.8, 0.62, 0.48],
    [14.1, 52.9, 0.64, 0.5],
    [8.4, 53.9, 0.76, 0.46],
    [10.5, 53.8, 0.95, 0.54],
    [12.6, 53.9, 0.76, 0.46],
  ]) {
    const pr = ring(8, t => [px + rw * cos(t), iy + 0.007, -(pz + rd * sin(t))])
    eachPairAround(pr, (a, b) => glTri([px, iy + 0.007, -pz], a, b, gold, '#000000', '#000000', 0.16))
  }

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3))
  const vault = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}))
  vault.name = 'Figure Vault · the seven moulds'
  group('details1').add(vault)

  const skGeo = new THREE.BufferGeometry()
  skGeo.setAttribute('position', new THREE.Float32BufferAttribute(skPos, 3))
  skGeo.setAttribute('color', new THREE.Float32BufferAttribute(skRgb, 3))
  skGeo.setAttribute('uv', new THREE.Float32BufferAttribute(skUv, 2))
  skGeo.setIndex(skIdx)
  skGeo.computeVertexNormals()
  const skN = skGeo.getAttribute('normal')
  for (const [a, b] of skSeams)
    for (const o of [0, 1]) {
      const nx = skN.getX(a + o) + skN.getX(b + o),
        ny = skN.getY(a + o) + skN.getY(b + o),
        nz = skN.getZ(a + o) + skN.getZ(b + o)
      const len = Math.hypot(nx, ny, nz) || 1
      skN.setXYZ(a + o, nx / len, ny / len, nz / len)
      skN.setXYZ(b + o, nx / len, ny / len, nz / len)
    }
  const vaultSkirts = new THREE.Mesh(
    skGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: loadMap(vaultEnamelUrl, THREE.SRGBColorSpace, THREE.RepeatWrapping, THREE.ClampToEdgeWrapping),
      roughness: 0.38,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),
  )
  vaultSkirts.name = 'Figure Vault · rose enamel skirts'
  group('details1').add(vaultSkirts)

  const shGeo = new THREE.BufferGeometry()
  shGeo.setAttribute('position', new THREE.Float32BufferAttribute(shPos, 3))
  const vaultShadow = new THREE.Mesh(
    shGeo,
    new THREE.MeshBasicMaterial({
      color: '#1d0d2c',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  )
  vaultShadow.name = 'Figure Vault · showcase floor shadows'
  group('details1').add(vaultShadow)

  const glGeo = new THREE.BufferGeometry()
  glGeo.setAttribute('position', new THREE.Float32BufferAttribute(glPos, 3))
  glGeo.setAttribute('color', new THREE.Float32BufferAttribute(glRgb, 3))
  const vaultGlow = new THREE.Mesh(
    glGeo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  )
  vaultGlow.name = 'Figure Vault · museum spotlights and floor caustics'
  group('details1').add(vaultGlow)
}
