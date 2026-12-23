// The Tuggle telekinesis shopping toy on its plinth in the High Orchard. Product sheet #400.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {imgLoader, word, star, rr, BLACK, FONT, glow, rig, lamp, pool} from '../../props/posed-display-kit.mjs'
import tuggleRimTex from '../../../assets/materials/skyway/m09-tuggle-rim-padded-256x32.webp?inline'

const PI = Math.PI
const F2 = ctx.D.levels['2'] + 0.08
const X3 = new T.Vector3(1, 0, 0)
const Y3 = new T.Vector3(0, 1, 0)
const Z3 = new T.Vector3(0, 0, 1)
const tuggleHeader = (a, W, H) => {
  const grad = (top, bottom) => {
    const g = a.createLinearGradient(0, 0, 0, H * 0.66)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    return g
  }
  a.fillStyle = grad('#ffd366', '#fc6516')
  rr(a, 0, 0, W, H, 45)
  a.fill()
  a.fillStyle = grad('#31305b', '#121129')
  rr(a, 13, 14, W - 26, H - 26, 37)
  a.fill()
  // Fit the full name inside the arch even on browsers without Arial Black.
  a.save()
  a.font = '900 158px ' + BLACK
  a.transform((W - 115) / a.measureText('TUGGLE').width, 0, -0.14, 1, W / 2 + 10, 0)
  for (let i = 13; i >= 0; i--)
    word(
      a,
      'TUGGLE',
      i,
      102 + i,
      158,
      i ? '#bc350d' : grad('#fff384', '#ff6300'),
      i > 1 ? '#5f1723' : i ? '#ffe0a2' : '#ff8510',
      i > 1 ? 14 : 5,
    )
  a.restore()
  word(a, 'telekinesis toy', W * 0.42, H * 0.805, 45, '#cdff45', '#141431', 6, '900', FONT)
  a.save()
  a.translate(W * 0.833, H * 0.79)
  a.rotate(-0.31)
  a.strokeStyle = '#ffdb64'
  a.lineWidth = 4
  a.beginPath()
  a.ellipse(0, 0, 65, 18, 0, 0, 2 * PI)
  a.stroke()
  star(a, 63, 0, 13, 4, 4, 0, '#fffba8')
  star(a, -60, -8, 10, 3, 4, 0, '#fffba8')
  a.rotate(0.58)
  a.fillStyle = '#fff3b3'
  a.fillRect(-18, -19, 36, 40)
  a.fillRect(-14, -26, 28, 9)
  a.fillStyle = '#ff6747'
  a.fillRect(-18, 9, 36, 12)
  a.restore()
}

const tuggleFront = (a, W, H) => {
  a.fillStyle = '#241839'
  rr(a, 0, 0, W, H, 23)
  a.fill()
  a.fillStyle = '#ffe276'
  rr(a, 7, 7, W - 14, H - 14, 19)
  a.fill()
  const ink = '#161634'
  for (let i = 0; i < 3; i++) {
    const x = [0.205, 0.505, 0.8][i] * W
    word(a, ['PULL BACK', 'AIM', 'RELEASE'][i], x, H * 0.73, 42, ink)
    if (i < 2) word(a, '›', (0.37 + 0.25 * i) * W, H * 0.4, 63, '#277764')
    a.save()
    a.translate(x, 45)
    a.lineWidth = 5
    a.lineCap = 'round'
    a.strokeStyle = ink
    a.fillStyle = '#ff7512'
    if (i === 1) {
      a.beginPath()
      a.arc(0, 0, 21, 0, PI * 2)
      a.stroke()
      star(a, 0, 0, 32, 4, 4, 0, '#df4421')
    } else {
      a.beginPath()
      a.arc(33, 0, 22, -PI / 2, PI / 2)
      a.closePath()
      a.fill()
      a.stroke()
      if (!i) {
        a.beginPath()
        a.moveTo(-33, -15)
        a.lineTo(-60, 0)
        a.lineTo(-33, 15)
        a.moveTo(-60, 0)
        a.lineTo(24, 0)
        a.stroke()
      }
      for (let j = 0; j < 4; j++) {
        a.beginPath()
        a.arc(0 - j * (i ? 15 : 7), 0, 11 + j * 2, -1.25, 1.25)
        a.stroke()
      }
    }
    a.restore()
  }
}

//  #400 TUGGLE, the telekinesis shopping toy (working name). Built from Astra's proof A6 (geometry reference only): a navy disc body
//  with a ribbed lid ring and a lime clasp, two navy U-arms ending in fat ribbed orange rubber grips, an extended pull-back plunger
//  (chrome rod, orange ribbed bellows, orange mushroom cap), lime lamps, a clear emitter on the face with a lime lift helix and a loose
//  miniature carton floating in the curl of light. The old junk-removal emblem is only the starting point: its disc and orange arch
//  survive as colour and form, nothing else. Level 2, A4 High Orchard, on its own plinth just east of the Updraft Sky Seeds table
//  (#398), south of the toys3 Cloud Stack sample table. Demo pose: the disc faces the A4/W trail wall, plunger drawn back toward the aisle
//  side, helix curling toward a carton 0.8 m out. The proposed shopping interaction is written up in applied/toys4.md.
export function buildTuggleToy() {
  const g = rig('toys42', 33, F2, 42.12),
    {K, plate, mesh} = g
  const ink = '#14132f',
    blue = '#39427c',
    lapis = '#676ab4',
    navy = '#232550',
    plum = '#573069',
    hot = '#ff6a11',
    peach = '#ffb14b',
    red = '#d93613',
    lime = '#bbff13',
    ice = '#78fffc',
    gold = '#f69e21',
    brass = '#ffd147',
    butter = '#fff094',
    teal = '#19bfbe',
    cream = '#fff0b9',
    pink = '#ff4fa0',
    rose = '#ff92cf',
    jade = '#47b85e',
    moss = '#8fd13b',
    marigold = '#ff9d12'
  const by = 0.918,
    tau = 2 * PI
  // Local (east, up, north). Three shared vertex-color batches (+1 draw call):
  //  0: opaque enamel/rubber/foil/courier   1: RGBA haze & contact AO   2: additive emitter & sparkle glow
  const batches = [0, 1, 2].map(() => ({pos: [], rgb: [], idx: []})),
    inks = new Map()
  const identity = p => p
  let frame = identity
  const getInk = c => {
    if (!inks.has(c)) inks.set(c, new T.Color(c))
    return inks.get(c)
  }
  function face(v, c, k = 1, alpha) {
    const col = getInk(c),
      {pos, rgb, idx} = batches[alpha == null ? 0 : 1],
      start = pos.length / 3
    for (let i = 0; i < v.length; i++) {
      const [x, y, z] = frame(v[i]),
        b = Array.isArray(k) ? k[i] : k
      pos.push(x, y, -z)
      rgb.push(col.r * b, col.g * b, col.b * (0.18 + 0.82 * b) + 0.022 * Math.max(0, 1 - b))
      if (alpha != null) rgb.push(Array.isArray(alpha) ? alpha[i] : alpha)
      if (i > 1) idx.push(start, start + i - 1, start + i)
    }
  }
  function gFace(v, c, k = 1) {
    const col = getInk(c),
      {pos, rgb, idx} = batches[2],
      start = pos.length / 3
    for (let i = 0; i < v.length; i++) {
      const [x, y, z] = frame(v[i]),
        b = Array.isArray(k) ? k[i] : k
      pos.push(x, y, -z)
      rgb.push(col.r * b, col.g * b, col.b * b)
      if (i > 1) idx.push(start, start + i - 1, start + i)
    }
  }
  function gBurst(cx, cy, cz, rx, ry, c, k = 0.85, mode = 'cam', n = 10) {
    for (let i = 0; i < n; i++) {
      const a0 = (i * tau) / n,
        a1 = ((i + 1) * tau) / n
      const pt = a => {
        if (mode === 'flat') return [cx + rx * cos(a), cy, cz + ry * sin(a)]
        if (mode === 'x') return [cx, cy + ry * sin(a), cz + rx * cos(a)]
        if (mode === 'z') return [cx + rx * cos(a), cy + ry * sin(a), cz]
        const ca = rx * cos(a),
          sa = ry * sin(a)
        return [cx - 0.75 * ca, cy + sa, cz + 0.66 * ca]
      }
      gFace([[cx, cy, cz], pt(a0), pt(a1)], c, [k, 0, 0])
    }
  }
  // Crisp crossed low-poly 4-point retro sparkle star + additive halo (zero sprites).
  function spark4(cx, cy, cz, r, coreCol = '#ffffd4', haloCol = lime, haloK = 0.72) {
    for (const [ux, uz] of [[-0.75, 0.66], [0.66, 0.75]]) {
      const p = (u, v) => [cx + ux * u * r, cy + v * r, cz + uz * u * r]
      for (const d of [-1, 1])
        for (const s of [-1, 1]) {
          face([p(0, 0), p(d, 0), p(0.2 * d, 0.2 * s), p(0, s * 1.25)], coreCol, 1.15)
        }
    }
    gBurst(cx, cy, cz, r * 1.85, r * 1.95, haloCol, haloK, 'cam', 8)
  }
  function octa(cx, cy, cz, rx, ry, rz, topCol, botCol, rot = 0) {
    const cr = cos(rot),
      sr = sin(rot)
    const ring = Array.from({length: 4}, (_, i) => {
      const a = (i * PI) / 2 + 0.4,
        lx = rx * cos(a),
        lz = rz * sin(a)
      return [cx + lx * cr - lz * sr, cy, cz + lx * sr + lz * cr]
    })
    const top = [cx, cy + ry, cz],
      bot = [cx, cy - ry, cz]
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4
      face([ring[i], ring[n], top], topCol, [0.95, 1.15, 0.78, 1.02][i])
      face([ring[n], ring[i], bot], botCol, [0.62, 0.76, 0.5, 0.68][i])
    }
  }
  function shell(rows, cuts, shine = 0.2) {
    const rings = rows.map(([x, y, z, w, d]) => {
      const r = Math.min(cuts, w / 2, d / 2),
        a = w / 2,
        b = d / 2
      const corners = r
        ? [[a - r, b], [-a + r, b], [-a, b - r], [-a, r - b], [r - a, -b], [a - r, -b], [a, r - b], [a, b - r]]
        : [[a, b], [-a, b], [-a, -b], [a, -b]]
      return corners.map(([dx, dz]) => [x + dx, y, z + dz])
    })
    face(rings[0], rows[0][5], 0.37)
    for (let i = 1; i < rows.length; i++) {
      const A = rings[i - 1],
        B = rings[i]
      for (let j = 0; j < A.length; j++) {
        const n = (j + 1) % A.length,
          k = A.length === 4 ? [0.92, 0.51, 0.51, 0.79][j] : [0.97, 1.2, 0.51, 0.4, 0.49, 0.58, 0.78, 1.09][j]
        face([A[j], A[n], B[n], B[j]], rows[i - 1][5], [k - shine, k - shine, k, k])
      }
    }
    face(rings.at(-1), rows.at(-1)[5], 1.12)
  }
  const box = (x, y, z, w, h, d, c, r = 0) =>
    shell([[x, y - h / 2, z, w, d, c], [x, y + h / 2, z, w, d, c]], r)
  // Profile along the axle, or upright. A row's paint runs to the next row.
  function turn(x, y, z, profile, N = 12, up = false) {
    const point = ([h, r], a) => (up ? [x + r * sin(a), y + h, z + r * cos(a)] : [x + h, y + r * sin(a), z + r * cos(a)])
    for (let j = 0; j < N; j++) {
      const a = (j * tau) / N,
        b = ((j + 1) * tau) / N,
        k = 0.75 + 0.33 * sin(a + 0.27) + 0.16 * cos(a + 0.4)
      for (let i = 1; i < profile.length; i++) {
        const A = profile[i - 1],
          B = profile[i],
          s = A[3] ?? k
        const v = [point(A, a)]
        if (A[1]) v.push(point(A, b))
        v.push(point(B, b))
        if (B[1]) v.push(point(B, a))
        face(v, A[2], s)
      }
    }
  }
  const drop = (x, y, z, w, d, c, opacity) => {
    const p = a => [x + w * cos(a), y, z + d * sin(a)]
    for (let j = 0; j < 14; j++) face([[x, y, z], p((j * tau) / 14), p(((j + 1) * tau) / 14)], c, 1, [opacity, 0, 0])
  }
  // Variable-width curved sections. Transport the profile perpendicular to
  // each chord so the two open handles and their rubber sleeves stay joined.
  function pipe(rows, N, axis, opacity, additive = false) {
    let last
    for (let i = 0; i < rows.length; i++) {
      const [x, y, z, r] = rows[i],
        A = rows[Math.max(i - 1, 0)],
        B = rows[Math.min(i + 1, rows.length - 1)]
      const tangent = new T.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize()
      const ref = tangent.clone().cross(axis).lengthSq() > 1e-5 ? axis : axis === Y3 ? X3 : Y3
      const n = tangent.clone().cross(ref).normalize(),
        m = n.clone().cross(tangent)
      const next = Array.from({length: N}, (_, j) => {
        const a = (j * tau) / N,
          l = r * cos(a),
          h = r * sin(a)
        return [x + m.x * l + n.x * h, y + m.y * l + n.y * h, z + m.z * l + n.z * h]
      })
      if (last)
        for (let j = 0; j < N; j++) {
          const v = (j + 1) % N,
            a = ((j + 0.5) * tau) / N,
            k = 0.73 + 0.33 * (m.y * cos(a) + n.y * sin(a)) + 0.17 * (m.x * cos(a) + n.x * sin(a))
          const paint = rows[i - 1][4],
            col = Array.isArray(paint) ? paint[j] : paint,
            sh = rows[i - 1][5] ?? k
          if (additive) gFace([last[j], last[v], next[v], next[j]], col, sh)
          else face([last[j], last[v], next[v], next[j]], col, sh, opacity)
        }
      last = next
    }
  }
  const rod = (a, b, r, c, axis = Y3) =>
    pipe([[...a, r, c], [...b, r]], 5, axis)

  // ---- 1. Stepping-stone garden plaza (artTuggle footprint only, 100% unobstructed) ----
  // Subtle flush beveled peacock-jade tile seams & sunlit apricot dapples around plinth base.
  for (const z of [-0.98, -0.34, 0.34, 0.98])
    face([[-0.66, 0.004, z - 0.012], [1.14, 0.004, z - 0.012], [1.14, 0.004, z + 0.012], [-0.66, 0.004, z + 0.012]], '#195a63', 0.85, 0.34)
  for (const x of [-0.56, 0.06, 0.68, 1.12])
    face([[x - 0.012, 0.004, -1.04], [x + 0.012, 0.004, -1.04], [x + 0.012, 0.004, 1.04], [x - 0.012, 0.004, 1.04]], '#195a63', 0.85, 0.34)
  gBurst(0.55, 0.007, 0.62, 0.42, 0.26, butter, 0.24, 'flat', 10)
  gBurst(0.32, 0.007, -0.72, 0.38, 0.24, peach, 0.2, 'flat', 10)
  // Crown the 6 nearby east-aisle stepping pads from stillgrove-atrium.mjs (k=2..7) with crisp mossy-jade
  // faceted leaf inlays, golden chamfered rim highlights & leaf veins (flush at y = 0.022..0.056).
  for (let k = 2; k <= 7; k++) {
    const px = 33.75 + randomAt(k) * 0.5 - 33,
      pz = 38.2 + k * 0.7 - 42.12,
      rx = 0.22 + 0.12 * randomAt(k + 2),
      rz = 0.19 + 0.06 * randomAt(k + 5)
    const N = 12,
      outer = [],
      inner = [],
      topIn = []
    for (let j = 0; j < N; j++) {
      const a = (j * tau) / N,
        ca = cos(a),
        sa = sin(a)
      outer.push([px + rx * 1.03 * ca, 0.024, pz + rz * 1.03 * sa])
      inner.push([px + rx * 0.92 * ca, 0.053, pz + rz * 0.92 * sa])
      topIn.push([px + rx * 0.84 * ca, 0.056, pz + rz * 0.84 * sa])
    }
    for (let j = 0; j < N; j++) {
      const n = (j + 1) % N,
        sh = 0.78 + 0.32 * cos((j * tau) / N - 0.7)
      face([outer[j], outer[n], inner[n], inner[j]], gold, sh)
      face([inner[j], inner[n], topIn[n], topIn[j]], brass, sh * 1.06)
      const leafCol = j < N / 2 ? moss : jade
      face([[px, 0.057, pz], topIn[j], topIn[n]], leafCol, 0.88 + 0.2 * cos((j * tau) / N - 0.4))
    }
    // Golden central midrib & angled leaf veins flush on pad face.
    face(
      [
        [px - rx * 0.72, 0.058, pz - 0.011],
        [px + rx * 0.72, 0.058, pz - 0.011],
        [px + rx * 0.72, 0.058, pz + 0.011],
        [px - rx * 0.72, 0.058, pz + 0.011],
      ],
      butter,
      1.08,
    )
    for (const s of [-1, 1])
      for (const t of [-0.38, 0, 0.38]) {
        const x0 = px + rx * t,
          x1 = x0 + rx * 0.22,
          z1 = pz + s * rz * 0.56
        face([[x0 - 0.009, 0.058, pz], [x0 + 0.009, 0.058, pz], [x1 + 0.007, 0.058, z1], [x1 - 0.007, 0.058, z1]], brass, 1.02)
      }
  }

  // ---- 2. Vivid tangerine-and-navy demo table / carry case + recessed lower display shelf ----
  // Keep the exact .92 x 1.42 footprint and .49 deck height.
  drop(0, 0.007, 0, 0.8, 1.06, ink, 0.56)
  shell(
    [
      [0, 0, 0, 0.88, 1.37, ink],
      [0, 0.048, 0, 0.92, 1.42, blue],
      [0, 0.066, 0, 0.88, 1.38, plum],
      [0, 0.196, 0, 0.88, 1.38, lapis],
      [0, 0.211, 0, 0.86, 1.36, ink],
      [-0.024, 0.37, 0, 0.812, 1.36, blue],
      [-0.062, 0.407, 0, 0.736, 1.38, red],
      [-0.068, 0.473, 0, 0.752, 1.4, peach],
      [-0.068, 0.49, 0, 0.735, 1.37, hot],
    ],
    0.045,
  )
  for (const s of [-1, 1]) {
    box(0, 0.292, s * 0.683, 0.663, 0.152, 0.022, blue)
    // Luminous recessed green power window with brass cell dividers & additive lime glow!
    box(0.09, 0.294, s * 0.695, 0.284, 0.134, 0.016, ink, 0.01)
    box(0.09, 0.294, s * 0.702, 0.254, 0.106, 0.009, '#18391e')
    for (let j = 0; j < 3; j++) {
      box(0.015 + j * 0.075, 0.294, s * 0.706, 0.056, 0.082, 0.008, j === 2 ? '#92d62a' : lime)
      box(0.015 + j * 0.075, 0.308, s * 0.71, 0.032, 0.034, 0.005, butter)
    }
    for (const dx of [0.052, 0.128]) box(dx, 0.294, s * 0.708, 0.01, 0.096, 0.008, brass)
    gBurst(0.09, 0.294, s * 0.722, 0.2, 0.12, lime, 0.58, 'z', 10)
    // Tangerine corner guards with brass hex pins & coral clasps.
    for (const x of [-0.363, 0.355]) {
      box(x, 0.327, s * 0.664, 0.115, 0.193, 0.078, hot, 0.015)
      box(x, 0.35, s * 0.704, 0.092, 0.068, 0.01, red)
      box(x, 0.355, s * 0.707, 0.065, 0.026, 0.006, peach)
      box(x, 0.264, s * 0.706, 0.024, 0.024, 0.008, brass)
      box(x, 0.09, s * 0.659, 0.119, 0.11, 0.088, hot, 0.016)
      box(x, 0.09, s * 0.706, 0.024, 0.024, 0.008, brass)
    }
    box(0.433, 0.185, s * 0.497, 0.036, 0.125, 0.104, blue)
    box(0.452, 0.173, s * 0.497, 0.012, 0.063, 0.078, '#fb515b')
    // Recessed lower display shelf cubby tucked neatly on the plinth flank, stocked with tidy Tuggle boxes!
    box(-0.01, 0.136, s * 0.694, 0.535, 0.134, 0.008, ink)
    box(-0.01, 0.074, s * 0.71, 0.545, 0.014, 0.038, gold)
    box(-0.01, 0.199, s * 0.708, 0.545, 0.012, 0.034, navy)
    box(-0.01, 0.191, s * 0.709, 0.48, 0.006, 0.014, butter)
    gBurst(-0.01, 0.152, s * 0.726, 0.24, 0.065, butter, 0.3, 'z', 8)
    for (let b = 0; b < 4; b++) {
      const bx = -0.192 + b * 0.122,
        yawB = b === 2 ? 0.14 : b === 0 ? -0.1 : 0
      const boxPal = [hot, teal, pink, gold][b],
        trimPal = [butter, lime, cream, ice][b]
      frame = ([lx, ly, lz]) => [bx + lx * cos(yawB) - lz * sin(yawB), 0.136 + ly, s * (0.711 + lx * sin(yawB) + lz * cos(yawB))]
      box(0, 0, 0, 0.092, 0.106, 0.028, navy, 0.005)
      box(0, 0.034, 0.015, 0.082, 0.026, 0.004, boxPal)
      box(0, -0.012, 0.015, 0.074, 0.054, 0.004, ice)
      // Miniature Tuggle icon inside box window (tiny orange grips + glowing lime core ring)
      box(-0.018, -0.012, 0.018, 0.014, 0.032, 0.003, hot)
      box(0.018, -0.012, 0.018, 0.014, 0.032, 0.003, hot)
      box(0, -0.012, 0.018, 0.022, 0.022, 0.004, lime)
      box(0.028, 0.043, 0.017, 0.022, 0.012, 0.003, trimPal)
      frame = identity
    }
    // Recessed corner screw heads on the tangerine deck.
    for (const x of [-0.324, 0.294])
      turn(
        x,
        0.491,
        s * 0.622,
        [[0, 0.031, ink], [0.006, 0.027, '#b6b2df'], [0.012, 0.02, '#efe8ee'], [0.012, 0.01, ink], [0.012, 0]],
        8,
        true,
      )
  }
  // Sloping front instruction bevel ("PULL BACK • AIM • RELEASE") receding INTO deck to keep trail clear.
  const pitch = 0.603
  face([[0.45, 0.282, -0.58], [0.45, 0.282, 0.58], [0.309, 0.487, 0.58], [0.309, 0.487, -0.58]], blue)
  for (const s of [-1, 1])
    face([[0.45, 0.282, s * 0.58], [0.31, 0.487, s * 0.58], [0.31, 0.282, s * 0.58]], red)
  const steps = plate('tgfront', 768, 152, tuggleFront, 0.385, 0.392, 0, 1.116, 0.219, PI / 2)
  steps.quaternion.multiply(new T.Quaternion().setFromAxisAngle(X3, -pitch))
  box(0.431, 0.224, 0, 0.037, 0.085, 0.52, ink)
  box(0.452, 0.232, 0, 0.009, 0.022, 0.406, ice)
  gBurst(0.462, 0.222, 0, 0.28, 0.085, ice, 0.58, 'x', 10)

  // ---- 3. TUGGLE header signboard, chunky orange carry-handle arch & glowing marigold flower topper ----
  for (const s of [-1, 1]) {
    box(-0.423, 0.815, s * 0.586, 0.046, 0.66, 0.105, navy)
    box(-0.394, 0.808, s * 0.586, 0.016, 0.58, 0.035, blue)
    for (const ry of [0.56, 0.78, 1.02]) box(-0.384, ry, s * 0.586, 0.014, 0.024, 0.024, brass)
  }
  box(-0.426, 1.322, 0, 0.048, 0.542, 1.301, navy)
  box(-0.417, 1.614, 0, 0.073, 0.052, 1.34, hot)
  box(-0.378, 1.627, 0, 0.007, 0.009, 1.298, peach)
  plate('tghead', 768, 304, tuggleHeader, -0.394, 1.325, 0, 1.273, 0.515, PI / 2)
  plate('tghead', 768, 304, tuggleHeader, -0.454, 1.325, 0, 1.273, 0.515, -PI / 2)
  // Chunky tangerine carry-handle loop arch rising cleanly above the TUGGLE signboard (matching 08.png).
  for (const s of [-1, 1]) {
    box(-0.42, 1.646, s * 0.215, 0.088, 0.046, 0.088, navy, 0.012)
    box(-0.42, 1.671, s * 0.215, 0.074, 0.016, 0.074, brass, 0.008)
  }
  const handleArch = []
  for (let j = 0; j <= 14; j++) {
    const t = j / 14,
      a = PI * t,
      hz = -0.215 * cos(a),
      hy = 1.662 + 0.215 * sin(a)
    handleArch.push([-0.42, hy, hz, 0.038, j > 3 && j < 11 ? peach : hot])
  }
  pipe(handleArch, 10, X3)
  // Glowing orange-gold marigold flower topper rising behind the upper-right shoulder of the TUGGLE frame.
  {
    const fx = -0.52,
      fy = 1.96,
      fz = 0.58
    pipe([[-0.46, 1.58, 0.56, 0.022, jade], [-0.5, 1.74, 0.58, 0.02, moss], [-0.52, 1.9, 0.58, 0.017, brass]], 6, X3)
    // Two crisp folded emerald leaves framing the marigold stem.
    for (const s of [-1, 1]) {
      const lf = (u, v, w) => [fx + 0.04 * u - 0.05 * w, 1.73 + 0.11 * u + 0.03 * v, fz + s * (0.03 + 0.14 * u + 0.05 * v)]
      face([lf(0, 0, 0), lf(0.55, 0.85, 0.4), lf(1.15, 0.15, 0), lf(0.55, -0.45, -0.2)], jade, 1.06)
      face([lf(0, 0, 0), lf(0.55, 0.15, 0.08), lf(1.15, 0.15, 0), lf(0.55, -0.05, 0.08)], brass, 1.12)
    }
    // Marigold blossom oriented directly toward the artTuggle camera (+0.68, -0.05, +0.73).
    const bPt = (u, v, n) => [fx - 0.73 * u + 0.68 * n, fy + v - 0.05 * n, fz + 0.68 * u + 0.73 * n]
    for (let ring = 0; ring < 2; ring++) {
      const petals = 10,
        rOut = ring ? 0.155 : 0.245,
        rMid = ring ? 0.085 : 0.13,
        wPet = ring ? 0.042 : 0.062,
        zOff = ring ? 0.038 : 0.01
      for (let j = 0; j < petals; j++) {
        const a = (j * tau) / petals + ring * (PI / petals),
          ca = cos(a),
          sa = sin(a),
          pa = -sa,
          pb = ca
        const p0 = bPt(0.03 * ca, 0.03 * sa, zOff),
          pL = bPt(rMid * ca + wPet * pa, rMid * sa + wPet * pb, zOff + 0.018)
        const pR = bPt(rMid * ca - wPet * pa, rMid * sa - wPet * pb, zOff + 0.018),
          pTip = bPt(rOut * ca, rOut * sa, zOff - (ring ? -0.01 : 0.022))
        const col = ring ? brass : j % 2 ? marigold : gold
        face([p0, pL, pTip, pR], col, [0.78, 1.05, 1.22, 0.96])
      }
    }
    // Domed plum-brown seed button with golden pollen studs & warm sunlit glow.
    const cRing = Array.from({length: 10}, (_, j) => bPt(0.062 * cos((j * tau) / 10), 0.062 * sin((j * tau) / 10), 0.044))
    const cApex = bPt(0, 0, 0.082)
    for (let j = 0; j < 10; j++) {
      const n = (j + 1) % 10
      face([cRing[j], cRing[n], cApex], '#4e2135', 0.85 + 0.3 * sin((j * tau) / 10))
      if (j % 2 === 0) {
        const st = bPt(0.036 * cos((j * tau) / 10), 0.036 * sin((j * tau) / 10), 0.068)
        box(st[0], st[1], st[2], 0.016, 0.016, 0.016, butter)
      }
    }
    gBurst(fx + 0.04, fy, fz + 0.04, 0.34, 0.34, marigold, 0.48, 'cam', 12)
    gBurst(fx + 0.05, fy, fz + 0.05, 0.18, 0.18, butter, 0.55, 'cam', 10)
  }
  // Warm fairy-light sparks floating high above the TUGGLE frame & garden canopy (clear of text & helix).
  for (const [sx, sy, sz, sr, sc] of [
    [-0.34, 1.98, -0.44, 0.028, butter],
    [-0.16, 2.1, 0.14, 0.024, peach],
    [-0.58, 2.22, 0.34, 0.03, butter],
    [-0.46, 1.88, 0.84, 0.026, marigold],
    [-0.24, 1.76, -0.68, 0.024, butter],
    [0.18, 1.72, 0.78, 0.022, peach],
    [-0.62, 1.62, -0.62, 0.024, butter],
    [0.36, 1.66, -0.58, 0.02, butter],
    [-0.32, 2.14, 0.74, 0.026, butter],
  ])
    spark4(sx, sy, sz, sr, '#fffbe0', sc, 0.64)

  // ---- 4. Inset landing mat, pivoting demo cradle & hero Tuggle telekinesis launcher ----
  turn(0, 0.491, 0, [[0, 0.318, red], [0.004, 0.302, peach], [0.004, 0.282, hot], [0.004, 0.238, '#ff9234'], [0.004, 0]], 20, true)
  // Scalloped radial docking notches on the inset landing mat.
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8 + 0.39,
      tx = 0.268 * cos(a),
      tz = 0.268 * sin(a)
    box(tx, 0.496, tz, 0.024, 0.006, 0.024, j % 2 ? brass : butter)
  }
  drop(0.014, 0.496, 0.026, 0.321, 0.483, '#842034', 0.88)
  for (const s of [-1, 1]) drop(0.08, 0.496, s * 0.455, 0.16, 0.18, '#782440', 0.67)
  shell(
    [
      [0, 0.494, 0, 0.325, 0.308, navy],
      [0, 0.552, 0, 0.274, 0.282, lapis],
      [0, 0.568, 0, 0.228, 0.242, blue],
      [0, 0.571, 0, 0.174, 0.17, navy],
      [0, 0.657, 0, 0.175, 0.17, ink],
    ],
    0.021,
  )
  box(0.128, 0.54, 0, 0.035, 0.033, 0.068, ink)
  box(0.146, 0.54, 0, 0.008, 0.014, 0.044, ice)
  for (const s of [-1, 1]) {
    K('post', 0, 0.605, 0.104 * s, 0.032, 0.034, 0.032, gold, true, PI / 2)
    turn(0, 0.605, s * 0.098, [[0, 0.042, ink], [0.008, 0.038, brass], [0.014, 0.026, butter], [0.014, 0]], 10)
  }
  // Offset the axle on the saddle so the full pull stroke clears the header.
  frame = ([x, y, z]) => [x + 0.092, y, z]
  // Spring-loaded pull-back plunger: brass retaining ring, 5 crisp tangerine accordion bellows,
  // chrome piston rod with calibrated cyan/lime travel ticks & fluted orange mushroom cap.
  const axle = (rows, n = 14) => turn(0, by, 0, rows, n)
  axle(
    [
      [-0.458, 0, red],
      [-0.458, 0.055, '#9c2220'],
      [-0.45, 0.082, hot],
      [-0.436, 0.118, hot],
      [-0.405, 0.146, peach],
      [-0.375, 0.152, hot],
      [-0.358, 0.145, red],
      [-0.358, 0.118, '#94242b'],
      [-0.378, 0.092, brass],
      [-0.381, 0.058, gold],
      [-0.362, 0.05, '#eef4ff'],
      [-0.12, 0.05, ink],
      [-0.12, 0],
    ],
    16,
  )
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12,
      p = (x, r, t) => [x, by + r * sin(t), r * cos(t)]
    face([p(-0.445, 0.106, a), p(-0.405, 0.148, a - 0.03), p(-0.371, 0.154, a), p(-0.405, 0.148, a + 0.04)], j % 2 ? peach : red)
  }
  // Brass flange ring at bellows base & sliding dark collar with brass stop ring on chrome shaft.
  axle([[-0.126, 0.05, ink], [-0.124, 0.128, gold], [-0.116, 0.128, brass], [-0.114, 0.05]], 14)
  axle([[-0.314, 0.049, blue], [-0.31, 0.056, brass], [-0.303, 0.056, '#b4bafa'], [-0.296, 0.056, ink], [-0.292, 0.049]], 12)
  for (let i = 0; i < 5; i++) {
    const f = -0.129 - 0.031 * i,
      r = 0.118 - 0.006 * i
    axle([[f, 0.049, red], [f - 0.007, r - 0.013, hot], [f - 0.014, r, peach], [f - 0.021, r - 0.002, hot], [f - 0.032, 0.05]], 12)
  }
  for (let i = 0; i < 3; i++) box(-0.344 + 0.013 * i, by + 0.01, 0.05, 0.005, 0.02, 0.005, i === 1 ? ice : lime)
  // A6 saucer. Deep pressed flutes run from the piston seat to the rolled lip.
  axle([[-0.135, 0, ink], [-0.135, 0.142, blue], [-0.084, 0.307, navy], [-0.018, 0.322, ink], [-0.015, 0.348, lapis], [-0.005, 0.358]], 32)
  {
    const N = 32,
      R = 0.358,
      h0 = -0.005,
      h1 = 0.019,
      v0 = 5 / 32,
      v1 = 27 / 32
    const pos = [],
      nrm = [],
      uv = [],
      idx = []
    for (let j = 0; j <= N; j++) {
      const a = j === N ? 0 : (j * tau) / N,
        sa = sin(a),
        ca = cos(a),
        u = (8 * j) / N
      const [x0, y0, z0] = frame([h0, by + R * sa, R * ca]),
        [x1, y1, z1] = frame([h1, by + R * sa, R * ca])
      pos.push(x0, y0, -z0, x1, y1, -z1)
      nrm.push(0, sa, -ca, 0, sa, -ca)
      uv.push(u, v0, u, v1)
      if (j < N) {
        const r0 = 2 * j,
          f0 = r0 + 1,
          r1 = r0 + 2,
          f1 = r0 + 3
        idx.push(r0, r1, f1, r0, f1, f0)
      }
    }
    const rimGeo = new T.BufferGeometry()
    rimGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    rimGeo.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3))
    rimGeo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    rimGeo.setIndex(idx)
    const rimTex = imgLoader.load(tuggleRimTex, requestRedraw)
    rimTex.colorSpace = T.SRGBColorSpace
    rimTex.wrapS = T.RepeatWrapping
    rimTex.wrapT = T.ClampToEdgeWrapping
    rimTex.anisotropy = 4
    const rimMat = new T.MeshStandardMaterial({map: rimTex, roughness: 0.42, metalness: 0.05})
    mesh(rimGeo, rimMat, 0, 0, 0, 1, 1, 1).name = 'Tuggle • rolled lid navy rim'
  }
  axle(
    [
      [0.019, 0.358, navy],
      [0.029, 0.349, ink],
      [0.029, 0.319, navy],
      [0.044, 0.317, blue],
      [0.079, 0.314, navy],
      [0.099, 0.298, ink],
      [0.105, 0.287, blue],
      [0.118, 0.279, ink],
      [0.118, 0.253, navy],
      [0.097, 0.245, ink],
      [0.097, 0],
    ],
    32,
  )
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16
    const row = (x, r, w) => [a - w, a + w].map(t => [x, by + r * sin(t), r * cos(t)])
    const A = row(-0.137, 0.135, 0.11),
      B = row(-0.094, 0.312, 0.101),
      C = row(-0.078, 0.338, 0.098),
      D = row(-0.014, 0.345, 0.099)
    const k = 0.82 + 0.39 * sin(a + 0.29)
    face([...A, B[1], B[0]], blue, k)
    face([...B, C[1], C[0]], lapis, k)
    face([...C, D[1], D[0]], blue, k)
    for (const i of [0, 1]) face([A[i], B[i], C[i], D[i], row(-0.014, 0.312, 0.099)[i]], i ? navy : ink)
  }
  // Hinged citron clasp straddling the rolled edge.
  box(0.019, by + 0.349, 0, 0.136, 0.052, 0.123, ink, 0.016)
  box(0.023, by + 0.372, 0, 0.112, 0.031, 0.085, '#98cf11', 0.009)
  box(0.084, by + 0.341, 0, 0.033, 0.089, 0.085, lime, 0.008)
  box(0.103, by + 0.342, 0, 0.009, 0.039, 0.051, '#638314')
  box(0.109, by + 0.322, 0, 0.012, 0.017, 0.046, butter)
  // Chunky ribbed orange dual grip-claws with stepped brass shoulder flanges & brass grip-joint collars!
  for (const s of [-1, 1]) {
    const path = (rows, N = 8) =>
      pipe(
        rows.map(([z, y, r, c]) => [0.048, by + y, s * z, r, c]),
        N,
        X3,
      )
    // Upper U-arm + brass shoulder bolt collar + brass upper grip joint!
    path([
      [0.191, 0.094, 0.09, brass],
      [0.216, 0.098, 0.092, gold],
      [0.232, 0.101, 0.084, navy],
      [0.349, 0.117, 0.08, blue],
      [0.403, 0.146, 0.066, blue],
      [0.47, 0.15, 0.062, navy],
      [0.523, 0.128, 0.059, blue],
      [0.548, 0.098, 0.07, gold],
      [0.555, 0.082, 0.072, brass],
      [0.555, 0.07, 0.064, ink],
    ])
    const grip = []
    for (let j = 0; j < 5; j++) {
      const profile = (t, r, c) => {
        const a = (j + t) / 5
        grip.push([0.55 + 0.038 * sin(PI * a) - 0.019 * a, 0.084 - 0.29 * a, r, c])
      }
      profile(0, 0.065, '#c9340e')
      profile(0.22, 0.081, peach)
      profile(0.54, 0.082, hot)
      profile(0.82, 0.069, '#df420b')
    }
    grip.push([0.531, -0.206, 0.066])
    path(grip, 10)
    // Lower U-arm + brass lower grip joint + brass lower disc mount collar!
    path([
      [0.534, -0.196, 0.07, brass],
      [0.526, -0.214, 0.068, gold],
      [0.514, -0.236, 0.064, blue],
      [0.473, -0.261, 0.052, navy],
      [0.412, -0.266, 0.049, navy],
      [0.358, -0.245, 0.047, blue],
      [0.32, -0.155, 0.062, navy],
      [0.222, -0.096, 0.072, gold],
      [0.196, -0.074, 0.074, brass],
      [0.188, -0.068, 0.066],
    ])
    // Raised twin switch pods with brass bezel collars, glowing chartreuse lamp eyes & cyan status bars.
    const z = s * 0.361
    turn(
      0,
      by + 0.078,
      z,
      [
        [-0.04, 0, navy],
        [-0.04, 0.069, blue],
        [0.05, 0.088, lapis],
        [0.104, 0.084, navy],
        [0.132, 0.072, gold],
        [0.138, 0.065, brass],
        [0.138, 0],
      ],
      10,
    )
    turn(
      0,
      by + 0.094,
      z,
      [[0.139, 0.049, ink], [0.143, 0.041, '#8ece10', 1], [0.151, 0.034, lime, 1], [0.162, 0.023, '#ffffb4', 1], [0.166, 0]],
      10,
    )
    gBurst(0.174, by + 0.094, z, 0.085, 0.085, lime, 0.72, 'x', 10)
    box(0.14, by + 0.05, z, 0.012, 0.028, 0.102, ink)
    box(0.149, by + 0.052, z, 0.01, 0.013, 0.088, ice)
    gBurst(0.16, by + 0.052, z, 0.07, 0.025, ice, 0.52, 'x', 8)
    for (let j = 0; j < 3; j++) box(0.144, by + 0.081 + 0.011 * j, z + s * 0.051, 0.013, 0.005, 0.011, ink)
  }
  // A flush annular emitter with a dark radial well. Leave the rim legible under glow.
  axle(
    [
      [0.098, 0.247, '#325664'],
      [0.108, 0.237, '#67952e'],
      [0.111, 0.222, lime, 1],
      [0.112, 0.205, '#faff91', 1],
      [0.109, 0.194, '#548820'],
      [0.102, 0.181, '#1f3a44'],
      [0.102, 0.117, '#81ba15'],
      [0.111, 0.101, lime, 1],
      [0.112, 0.09, '#dbff3e', 1],
      [0.12, 0.053, '#fffdb2', 1],
      [0.124, 0],
    ],
    32,
  )
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24,
      p = (r, t) => [0.104, by + r * sin(t), r * cos(t)]
    face([p(0.126, a), p(0.174, a + 0.05), p(0.174, a + 0.074), p(0.126, a + 0.02)], j % 3 ? teal : butter, 0.83)
  }
  gBurst(0.127, by, 0, 0.205, 0.205, lime, 0.42, 'x', 20)
  frame = identity

  // ---- 5. Crisp double-helix glowing lime-and-buttercream telekinetic wave stream ----
  for (const s of [-1, 1]) {
    const pts = []
    const edge = s > 0 ? '#c8ff17' : '#ffe866',
      mid = s > 0 ? '#e6ff66' : '#fff6a0'
    for (let j = 0; j <= 48; j++) {
      const t = j / 48,
        a = t * PI * 4,
        r = (0.107 - 0.036 * t) * (1 - 0.62 * t ** 9)
      pts.push([
        0.214 + 0.613 * t,
        by - 0.024 * t + s * r * sin(a),
        s * 0.34 * r * cos(a),
        0.0085 - 0.002 * t,
        ['#ffffea', edge, mid, edge],
        1.08,
      ])
    }
    pipe(pts, 4, Z3)
    pipe(
      pts.map(([x, y, z, r]) => [x, y, z, r * 2.15, s > 0 ? lime : butter, 0.31]),
      4,
      Z3,
      null,
      true,
    )
  }
  // Three delicate additive cyan-lime pulse rings & orbiting sparkle motes along the wave stream.
  for (const [t, rad, col] of [[0.2, 0.122, ice], [0.5, 0.104, lime], [0.78, 0.084, butter]]) {
    const rx = 0.214 + 0.613 * t,
      ry = by - 0.024 * t
    const loop = Array.from({length: 17}, (_, j) => {
      const a = (j * tau) / 16
      return [rx, ry + rad * sin(a), rad * 0.55 * cos(a), 0.004, col, 0.36]
    })
    pipe(loop, 4, X3, null, true)
  }
  for (const [tx, ty, tz, tr, tc] of [
    [0.34, by + 0.09, 0.06, 0.024, butter],
    [0.5, by - 0.08, -0.05, 0.026, lime],
    [0.66, by + 0.07, 0.05, 0.024, ice],
    [0.74, by - 0.06, 0.04, 0.022, butter],
    [0.43, by + 0.02, -0.08, 0.02, lime],
  ])
    spark4(tx, ty, tz, tr, '#ffffde', tc, 0.68)
  g.cone([0.231, by, 0], [0.897, by - 0.028, 0], 0.148, glow(lime, 0.039))

  // ---- 6. Tumbling pink ribbon-wrapped gable parcel + floating packing slip ----
  const parcel = (x, y, z) => {
    const u = y * cos(0.29) - z * sin(0.29),
      v = z * cos(0.29) + y * sin(0.29)
    return [0.85 + x * cos(0.53) - v * sin(0.53), by - 0.03 + u, x * sin(0.53) + v * cos(0.53)]
  }
  frame = p => parcel(...p)
  box(0, 0, 0, 0.143, 0.179, 0.134, cream)
  // Lime under-bounce glow rim along the bottom edge of the lifted carton.
  box(0, -0.09, 0, 0.145, 0.006, 0.136, lime)
  for (const s of [-1, 1]) {
    const x = 0.072 * s
    face([[x, 0.089, -0.068], [x, 0.089, 0.068], [x, 0.138, 0]], '#c47c41')
    face([[-0.074, 0.09, s * 0.069], [0.074, 0.09, s * 0.069], [0.074, 0.138, 0], [-0.074, 0.138, 0]], s === 1 ? '#fffbcb' : '#e7b459')
    for (let j = 0; j < 7; j++) {
      const a = j / 7,
        b = (j + 1) / 7
      const wave = (t, base) => [x, base ? -0.089 : -0.032 + 0.013 * sin(t * tau), 0.134 * (t - 0.5)]
      face([wave(a, 1), wave(b, 1), wave(b), wave(a)], '#ff6147', [0.79, 0.79, 1, 1])
    }
    face([[-0.072, -0.089, s * 0.068], [0.072, -0.089, s * 0.068], [0.072, -0.032, s * 0.068], [-0.072, -0.032, s * 0.068]], '#fa483b')
    for (const side of [-1, 1]) {
      const swirl = []
      for (let j = 0; j <= 10; j++) {
        const a = -0.68 + j * 0.398
        swirl.push([x * 1.063, 0.024 + side * 0.022 * sin(a), side * (0.023 + 0.022 * cos(a)), 0.008, '#af35cb', 1])
      }
      pipe(swirl, 4, X3)
    }
  }
  // Crisp pink satin ribbon collar, gable-hugging top strap & sculpted twin-loop bow (clear of swirl & barcode)!
  box(0, 0.074, 0, 0.15, 0.018, 0.14, pink)
  box(0, 0.074, 0, 0.152, 0.007, 0.142, rose)
  for (const s of [-1, 1]) {
    face(
      [[-0.012, 0.083, s * 0.071], [0.012, 0.083, s * 0.071], [0.012, 0.141, s * 0.006], [-0.012, 0.141, s * 0.006]],
      pink,
      [0.92, 0.92, 1.12, 1.12],
    )
    face([[-0.005, 0.083, s * 0.072], [0.005, 0.083, s * 0.072], [0.005, 0.141, s * 0.007], [-0.005, 0.141, s * 0.007]], rose, 1.15)
    const lp = [
      [0, 0.156, 0.008, 0.008, pink],
      [s * 0.026, 0.178, 0.018, 0.011, rose],
      [s * 0.042, 0.169, 0.028, 0.012, pink],
      [s * 0.024, 0.152, 0.014, 0.009, rose],
      [0, 0.156, 0.008, 0.008],
    ]
    pipe(lp, 5, Y3)
    pipe([[0, 0.152, 0.01, 0.007, pink], [s * 0.022, 0.135, 0.036, 0.008, rose], [s * 0.038, 0.114, 0.054, 0.006, pink]], 4, Y3)
  }
  box(0, 0.158, 0.01, 0.02, 0.02, 0.02, butter, 0.004)
  box(0, 0.15, 0, 0.148, 0.026, 0.014, '#ffeab2')
  box(0, 0.147, 0.008, 0.138, 0.002, 0.002, '#d6a552')
  box(0.005, -0.023, 0.07, 0.083, 0.049, 0.004, cream)
  for (let j = 0; j < 10; j++) box(-0.029 + j * 0.0075, -0.022, 0.073, j % 3 ? 0.003 : 0.006, 0.035, 0.002, ink)
  frame = identity
  drop(0.84, 0.009, 0, 0.17, 0.118, ink, 0.57)
  gBurst(0.85, by - 0.03, 0, 0.22, 0.22, lime, 0.42, 'cam', 12)
  for (const [x, y, z, r] of [
    [0.955, 0.948, 0.014, 0.048],
    [0.856, 0.716, 0.039, 0.04],
    [0.758, 1.024, 0.085, 0.032],
    [0.982, 0.818, 0.053, 0.026],
  ]) {
    spark4(x, y, z, r, '#ffffb0', lime, 0.74)
  }
  // Fluttering loose paper packing slip caught in the green updraft.
  frame = ([x, y, z]) => [0.724 - x, 0.676 + y + 0.48 * z - 0.31 * x, 0.036 + z + 0.28 * x]
  box(0, 0, 0, 0.094, 0.003, 0.105, cream)
  for (let j = 0; j < 4; j++) box(-0.006, 0.0025, -0.033 + j * 0.019, j % 2 ? 0.037 : 0.056, 0.001, 0.007, '#c24d86')
  frame = identity

  // ---- 7. Right-corner miniature shipment tray + sparkling floating crystal/cube targets ----
  box(-0.177, 0.508, 0.548, 0.396, 0.034, 0.172, gold, 0.021)
  box(-0.177, 0.525, 0.548, 0.368, 0.01, 0.149, '#763241', 0.016)
  for (const side of [-1, 1]) box(-0.177, 0.536, 0.548 + 0.074 * side, 0.355, 0.017, 0.011, butter)
  for (const sx of [-0.355, 0.002]) for (const sz of [0.476, 0.62]) box(sx, 0.528, sz, 0.014, 0.014, 0.014, brass)
  // Rose holographic faceted pyramid
  const tip = [-0.045, 0.715, 0.544]
  const base = [[-0.105, 0.53, 0.493], [0.014, 0.53, 0.493], [0.014, 0.53, 0.605], [-0.105, 0.53, 0.605]]
  for (let j = 0; j < 4; j++) {
    const A = base[j],
      B = base[(j + 1) % 4],
      P = A.map((n, i) => (B[i] + n) * 0.35 + tip[i] * 0.3)
    face([A, B, P], '#cc3c97')
    face([A, P, tip], '#ff8ed1')
    face([B, P, tip], '#953bc5')
    rod(A, tip, 0.0045, gold, X3)
  }
  K('stone', -0.043, 0.589, 0.592, 0.021, 0.021, 0.012, gold, true)
  // Strapped aqua gift cube
  box(-0.174, 0.59, 0.549, 0.105, 0.116, 0.106, '#35dacc', 0.012)
  box(-0.174, 0.641, 0.549, 0.111, 0.026, 0.114, '#81f6df', 0.01)
  box(-0.174, 0.595, 0.549, 0.019, 0.123, 0.116, gold)
  box(-0.174, 0.595, 0.549, 0.115, 0.124, 0.017, peach)
  K('stone', -0.174, 0.668, 0.55, 0.03, 0.014, 0.018, butter, true)
  // Translucent purple seed vial with 6-prong brass crown
  turn(
    -0.297,
    0.53,
    0.546,
    [
      [0, 0.047, gold],
      [0.014, 0.047, '#6425ac'],
      [0.024, 0.04, '#c951ef'],
      [0.129, 0.04, plum],
      [0.142, 0.042, gold],
      [0.155, 0.048, butter],
      [0.155, 0],
    ],
    9,
    true,
  )
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3
    K('stone', -0.297 + 0.033 * cos(a), 0.69, 0.546 + 0.033 * sin(a), 0.011, 0.026, 0.013, gold, true)
    K('stone', -0.297 + 0.039 * cos(a), 0.599 + 0.014 * cos(a * 3), 0.546 + 0.039 * sin(a), 0.014, 0.029, 0.013, '#ffacc8', true, 0.43)
  }
  // Sparkling floating geometric crystal & cube targets hovering cleanly over the right corner tray!
  gBurst(-0.175, 0.535, 0.548, 0.19, 0.085, ice, 0.32, 'flat', 12)
  // 1) Floating faceted rose-magenta crystal octahedron
  octa(-0.075, 0.792, 0.562, 0.032, 0.052, 0.032, rose, '#a62288', 0.42)
  spark4(-0.048, 0.828, 0.578, 0.024, '#fff8e6', pink, 0.68)
  // 2) Floating tilted aqua-and-gold target cube with glowing core rim
  frame = ([lx, ly, lz]) => [-0.196 + lx * 0.86 - lz * 0.51, 0.764 + ly * 0.9 + lz * 0.43, 0.536 + lx * 0.51 + lz * 0.86 - ly * 0.24]
  box(0, 0, 0, 0.052, 0.052, 0.052, ice, 0.007)
  box(0, 0, 0, 0.056, 0.013, 0.056, brass)
  box(0, 0, 0, 0.013, 0.056, 0.056, gold)
  frame = identity
  gBurst(-0.196, 0.722, 0.536, 0.048, 0.048, ice, 0.58, 'flat', 10)
  spark4(-0.172, 0.798, 0.558, 0.022, '#ffffdc', ice, 0.66)
  // 3) Floating buttercream-lime prism crystal shard above the seed tube
  octa(-0.302, 0.776, 0.556, 0.024, 0.044, 0.024, butter, lime, -0.35)
  spark4(-0.318, 0.808, 0.568, 0.022, '#ffffd8', butter, 0.65)

  // ---- 8. Foreground-left wheeled alien parcel courier cart/bot (Busling 07) ----
  // Narrow enough to stand under the hovering parcel in the clear gap between leaf inlays at z 41.70 and 42.40.
  const bus = (x, y, z) => [0.79 + z, y, -0.069 + x]
  frame = p => bus(...p)
  // Preserve grounded contact shadow AND courier's defined lime bounce pool!
  drop(0, 0.008, 0, 0.277, 0.209, '#260e39', 0.77)
  drop(0.022, 0.01, 0, 0.202, 0.176, lime, 0.24)
  // Four splayed articulated wheel-legs with chunky navy-and-gold striped wheels!
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const lift = d > 0 ? 0 : 0.048,
        wx = d * 0.162,
        wy = 0.044 + lift,
        wz = 0.138 * s
      const knee = [d * 0.118, wy + 0.068, 0.138 * s]
      rod([d * 0.09, 0.128, 0.081 * s], knee, 0.02, peach, X3)
      rod(knee, [wx, wy + 0.016, wz], 0.017, teal, Z3)
      // Curved wheel fork guard & brass axle pin.
      box(wx, wy + 0.034, wz, 0.064, 0.016, 0.058, navy, 0.006)
      box(wx, wy + 0.043, wz, 0.044, 0.008, 0.046, gold)
      // Chunky 12-stripe faceted tire (alternating ink-navy & sunflower-gold treads + brass hubcap).
      const wRad = 0.044,
        wHalf = 0.025
      for (let j = 0; j < 12; j++) {
        const a0 = (j * tau) / 12,
          a1 = ((j + 1) * tau) / 12,
          tCol = j % 2 ? gold : ink,
          sh = 0.78 + 0.32 * sin(a0 + 0.4)
        const p0 = [wx + wRad * cos(a0), wy + wRad * sin(a0), wz - wHalf],
          p1 = [wx + wRad * cos(a1), wy + wRad * sin(a1), wz - wHalf]
        const q0 = [wx + wRad * cos(a0), wy + wRad * sin(a0), wz + wHalf],
          q1 = [wx + wRad * cos(a1), wy + wRad * sin(a1), wz + wHalf]
        face([p0, p1, q1, q0], tCol, sh)
        const sideZ = wz + s * wHalf,
          inZ = wz - s * wHalf
        face(
          [[wx, wy, sideZ], [wx + wRad * cos(a0), wy + wRad * sin(a0), sideZ], [wx + wRad * cos(a1), wy + wRad * sin(a1), sideZ]],
          j % 2 ? navy : plum,
          0.82,
        )
        face([[wx, wy, inZ], [wx + wRad * cos(a1), wy + wRad * sin(a1), inZ], [wx + wRad * cos(a0), wy + wRad * sin(a0), inZ]], ink, 0.55)
      }
      // Gleaming brass hubcap on outer wheel face.
      const hz = wz + s * (wHalf + 0.006)
      box(wx, wy, hz, 0.038, 0.038, 0.01, brass, 0.008)
      box(wx, wy, hz + s * 0.005, 0.018, 0.018, 0.006, butter, 0.004)
      if (d === 1) drop(wx, 0.009, wz, 0.068, 0.048, ink, 0.65)
    }
  // Adorable yellow-and-navy faceted chassis with teal accent band & coral racing trim.
  shell(
    [
      [0, 0.082, 0, 0.22, 0.172, navy],
      [0, 0.118, 0, 0.324, 0.23, teal],
      [0, 0.181, 0, 0.344, 0.254, gold],
      [0, 0.198, 0, 0.346, 0.256, '#0b5965'],
      [-0.005, 0.267, 0, 0.304, 0.234, butter],
      [-0.012, 0.293, 0, 0.266, 0.196, '#ffbd28'],
    ],
    0.044,
  )
  // Expressive custard-yellow porthole eyes swiveled up toward the hovering parcel + warm eye-glints.
  function eye(x, z, a, r) {
    frame = ([f, u, l]) => bus(x + f * cos(a) - l * sin(a), 0.233 + u, z + l * cos(a) + f * sin(a))
    turn(
      0,
      0,
      0,
      [
        [-0.021, 1.12 * r, ink],
        [0.006, 1.1 * r, brass],
        [0.008, r, '#482031'],
        [0.012, 0.89 * r, '#ffbf54'],
        [0.019, 0.72 * r, cream, 1.08],
        [0.023, 0],
      ],
      8,
    )
    turn(0, 0.009, 0.003, [[0.018, r * 0.54, '#9f3525'], [0.026, r * 0.44, '#371329'], [0.027, 0]], 8)
    turn(0, 0.015, 0.008, [[0.028, 0.006, '#fffef1', 1.15], [0.028, 0]], 5)
    gBurst(0.03, 0.006, 0, r * 0.9, r * 0.9, butter, 0.32, 'x', 8)
    frame = p => bus(...p)
  }
  eye(0.162, 0, 0, 0.034)
  for (const s of [-1, 1]) {
    eye(0.16, s * 0.061, s * 0.15, 0.029)
    eye(0.141, s * 0.097, s * 0.77, 0.028)
    for (let j = 0; j < 3; j++) eye(0.073 - 0.069 * j, s * 0.122, (s * PI) / 2, 0.028)
    // Glowing round headlamps & coral wraparound bumper trim.
    turn(
      0,
      0.15,
      0.089 * s,
      [[0.148, 0.027, ink], [0.169, 0.029, gold], [0.18, 0.021, butter, 1], [0.183, 0.013, '#ffffef', 1.1], [0.185, 0]],
      9,
    )
    gBurst(0.192, 0.15, 0.089 * s, 0.045, 0.045, butter, 0.45, 'x', 8)
    box(-0.036, 0.145, s * 0.125, 0.157, 0.018, 0.009, '#ff5c4a')
    box(-0.103, 0.162, s * 0.123, 0.06, 0.007, 0.009, cream)
    turn(0, 0.165, s * 0.087, [[-0.199, 0, '#ff3640'], [-0.192, 0.024, gold], [-0.184, 0.031, red], [-0.14, 0.031]], 8)
  }
  // Smiling bumper grille with separately cut teeth & crisp "07" fleet badge.
  box(0.167, 0.151, 0, 0.026, 0.067, 0.126, peach, 0.009)
  box(0.182, 0.151, 0, 0.009, 0.061, 0.116, ink)
  for (let i = -2; i <= 2; i++) {
    const h = 0.046 - 0.004 * i * i
    for (const d of [-1, 1]) box(0.187, 0.15 + 0.0017 * i * i + d * 0.26 * h, 0.021 * i, 0.005, 0.44 * h, 0.017, cream)
  }
  box(-0.013, 0.15, 0.131, 0.084, 0.059, 0.008, ink)
  box(-0.013, 0.15, 0.136, 0.079, 0.054, 0.005, cream)
  for (const s of [-1, 1]) {
    box(-0.031, 0.15 + s * 0.017, 0.14, 0.021, 0.006, 0.004, ink)
    box(-0.031 + s * 0.009, 0.15, 0.14, 0.006, 0.036, 0.004, ink)
  }
  box(0.002, 0.167, 0.14, 0.023, 0.006, 0.004, ink)
  rod([0.013, 0.167, 0.142], [0.001, 0.131, 0.142], 0.004, ink, Z3)
  // Brass roof cargo rail with corner finials & stacked pastel parcels on rear half!
  for (const s of [-1, 1]) {
    for (const x of [-0.116, 0.006, 0.082]) {
      box(x, 0.312, 0.082 * s, 0.014, 0.06, 0.014, gold)
      box(x, 0.346, 0.082 * s, 0.018, 0.014, 0.018, brass, 0.004)
    }
    box(-0.017, 0.338, 0.082 * s, 0.228, 0.013, 0.013, butter)
    box(-0.083, 0.331, 0.04 * s, 0.11, 0.064, 0.015, plum)
  }
  for (let j = 0; j < 4; j++) box(-0.115 + 0.065 * j, 0.312, 0, 0.014, 0.012, 0.176, gold)
  // Strapped plum overnight case
  box(-0.077, 0.363, 0.017, 0.099, 0.099, 0.117, '#8025b5', 0.016)
  box(-0.077, 0.362, 0.017, 0.106, 0.013, 0.121, '#d96bf6')
  for (const x of [-0.103, -0.056]) {
    box(x, 0.366, 0.017, 0.009, 0.099, 0.126, gold)
    box(x, 0.364, 0.081, 0.013, 0.014, 0.004, butter)
  }
  rod([-0.101, 0.432, 0.01], [-0.052, 0.432, 0.01], 0.008, '#792f24')
  for (const x of [-0.101, -0.052]) box(x, 0.422, 0.01, 0.011, 0.025, 0.012, gold)
  // Mint-aqua star-stamped cylinder
  turn(0, 0.357, -0.078, [[-0.144, 0, gold], [-0.14, 0.031, '#46f6bf'], [-0.023, 0.031, peach], [-0.02, 0.03, butter], [-0.02, 0]], 8)
  for (const x of [-0.116, -0.043])
    turn(0, 0.357, -0.078, [[x, 0.033, gold], [x + 0.009, 0.033]], 8)
  for (let i = 0; i < 5; i++) {
    const p = (t, r) => [-0.019, 0.357 + r * cos(t), -0.078 + r * sin(t)],
      a = (i * tau) / 5
    face([p(a, 0.021), p(a + 1.96, 0.014), p(a - 1.96, 0.014)], teal)
  }
  // Cute pastel rose-pink & buttercream parcel tucked on top of the suitcase!
  box(-0.072, 0.444, 0.044, 0.064, 0.054, 0.068, rose, 0.008)
  box(-0.072, 0.444, 0.044, 0.068, 0.012, 0.072, butter)
  box(-0.072, 0.444, 0.044, 0.012, 0.058, 0.072, pink)
  box(-0.072, 0.475, 0.044, 0.022, 0.012, 0.022, butter, 0.004)
  // Snapped golden bungee cord curling upward from the conspicuously vacant front half of the roof rack!
  pipe([[0.042, 0.322, 0.055, 0.0045, gold], [0.048, 0.368, 0.044, 0.004, butter], [0.032, 0.405, 0.026, 0.0035, gold]], 4, X3)
  // Jaunty tilted magenta-purple courier visor cap with swirl badge.
  shell(
    [[0.117, 0.28, 0, 0.092, 0.133, ink], [0.131, 0.303, 0, 0.139, 0.156, '#ed2658'], [0.086, 0.321, 0, 0.077, 0.108, '#922888']],
    0.025,
  )
  box(0.2, 0.304, 0, 0.012, 0.008, 0.09, peach)
  turn(0, 0.312, 0, [[0.148, 0.021, gold], [0.156, 0.015, plum], [0.157, 0]], 8)
  // Comic surprise ticks beside Busling's visor.
  for (let j = 0; j < 3; j++) {
    const a = 0.48 + 0.43 * j
    face(
      [
        [0.189, 0.291, 0.093],
        [0.205 + 0.057 * cos(a), 0.291 + 0.079 * sin(a), 0.097],
        [0.211 + 0.065 * cos(a), 0.28 + 0.071 * sin(a), 0.095],
      ],
      butter,
    )
  }
  frame = identity
  // Tiny glowing lime-and-buttercream tether sparks & energy wisps rising from Busling's rack to the hovering parcel!
  for (const s of [-1, 1]) {
    const wisp = []
    for (let j = 0; j <= 12; j++) {
      const t = j / 12,
        a = t * PI * 3 + s * 1.1
      wisp.push([
        0.79 + 0.055 * t + 0.024 * cos(a),
        0.35 + 0.41 * t,
        -0.025 + 0.025 * t + 0.024 * sin(a),
        0.0045 * (1 - 0.3 * t),
        s > 0 ? lime : ice,
        0.52,
      ])
    }
    pipe(wisp, 4, Z3, null, true)
  }
  for (const [tx, ty, tz, tr, tc] of [
    [0.79, 0.39, -0.01, 0.02, butter],
    [0.82, 0.47, 0.018, 0.024, lime],
    [0.77, 0.54, -0.022, 0.018, ice],
    [0.83, 0.61, 0.012, 0.026, butter],
    [0.8, 0.69, -0.015, 0.022, lime],
    [0.85, 0.74, 0.02, 0.02, butter],
  ])
    spark4(tx, ty, tz, tr, '#ffffde', tc, 0.68)

  // ---- 9. 08.png's right-hand depth: a seed shelf over the A4/I end, a greenhouse vista and a hanging leaf garland ----
  // All three stay above the floor and the tallest A4/I stock (local x -2.3 is world 30.7), so routes and reach are unchanged.
  frame = identity
  {
    const deck = 1.42
    box(-2.3, deck, 0.9, 0.4, 0.045, 0.98, '#e7992f', 0.015)
    box(-2.095, deck, 0.9, 0.02, 0.065, 1, brass)
    for (const z of [0.82, 1.34]) rod([-2.55, 1, z], [-2.55, deck, z], 0.018, gold, X3)
    ;[
      [0.56, lime, '#2f9e3a', '#ff8a2a'],
      [0.9, '#a9f4ff', '#3f7be0', '#3f8cff'],
      [1.24, '#ff9ad6', '#c2267a', '#ff4fa0'],
    ].forEach(([z, hi, lo, crate], i) => {
      const x = -2.27,
        y = deck + 0.02
      box(x, y + 0.075, z, 0.29, 0.15, 0.29, crate, 0.02)
      box(x, y + 0.155, z, 0.31, 0.022, 0.31, brass)
      face(
        [
          [x + 0.148, y + 0.03, z - 0.07],
          [x + 0.148, y + 0.03, z + 0.07],
          [x + 0.148, y + 0.12, z + 0.07],
          [x + 0.148, y + 0.12, z - 0.07],
        ],
        cream,
        1.05,
      )
      const b = y + 0.165
      turn(x, b, z, [[0, 0.14, brass], [0.03, 0.13, '#5a321c'], [0.075, 0.06, '#4f9a34'], [0.085, 0]], 10, true)
      rod([x, b + 0.06, z], [x, b + 0.2, z], 0.012, lo, X3)
      if (i === 0)
        for (const d of [-1, 1])
          face(
            [[x, b + 0.16, z], [x + 0.03, b + 0.25, z + d * 0.09], [x, b + 0.23, z + d * 0.12], [x - 0.01, b + 0.17, z + d * 0.055]],
            hi,
            1.15,
          )
      else {
        octa(x, b + 0.21, z, 0.05, 0.08, 0.05, hi, lo, 0.4)
        for (const d of [-1, 1]) octa(x, b + 0.15, z + d * 0.058, 0.027, 0.043, 0.027, hi, lo, d)
      }
      gBurst(x, b + 0.19, z, 0.14, 0.14, hi, 0.5, 'x', 10)
      // Glass cloche: faint shell, one bright glint and a brass knob.
      const ring = (h, r) => Array.from({length: 12}, (_, j) => [x + r * sin((j * tau) / 12), b + h, z + r * cos((j * tau) / 12)])
      const rows = [ring(0.03, 0.135), ring(0.22, 0.132), ring(0.29, 0.095), ring(0.325, 0.032)]
      for (let k = 1; k < rows.length; k++)
        for (let j = 0; j < 12; j++) {
          const n = (j + 1) % 12,
            glint = j === 1
          face([rows[k - 1][j], rows[k - 1][n], rows[k][n], rows[k][j]], glint ? '#ffffff' : '#bfeaff', 1, glint ? 0.55 : 0.16)
        }
      turn(x, b + 0.32, z, [[0, 0.028, gold], [0.026, 0.033, brass], [0.055, 0]], 8, true)
    })
    // Glasshouse window at the atrium's west edge: the violet ranges and blossom terraces behind the Loamlight badge.
    const vx = -6.8
    plate(
      'tgvista',
      1280,
      512,
      (a, w, h) => {
        a.save()
        a.beginPath()
        for (let i = 0; i < 4; i++) {
          const x0 = i * 320
          a.moveTo(x0 + 6, h)
          a.lineTo(x0 + 6, 170)
          a.arc(x0 + 160, 170, 154, PI, 0)
          a.lineTo(x0 + 314, h)
          a.closePath()
        }
        a.clip()
        const sky = a.createLinearGradient(0, 0, 0, h)
        sky.addColorStop(0, '#6f86ee')
        sky.addColorStop(0.42, '#f7b6e4')
        sky.addColorStop(0.66, '#ffe6a8')
        a.fillStyle = sky
        a.fillRect(0, 0, w, h)
        a.fillStyle = '#fff3fb'
        for (const [x, y, r] of [
          [90, 110, 34],
          [135, 95, 46],
          [180, 115, 32],
          [520, 160, 30],
          [556, 148, 42],
          [900, 90, 38],
          [945, 105, 28],
          [1180, 170, 36],
        ]) {
          a.beginPath()
          a.arc(x, y, r, 0, 2 * PI)
          a.fill()
        }
        const range = (c, pts) => {
          a.fillStyle = c
          a.beginPath()
          a.moveTo(0, h)
          pts.forEach(([u, v]) => a.lineTo(u, v))
          a.lineTo(w, h)
          a.fill()
        }
        range('#a586e0', [[0, 290], [150, 160], [300, 285], [470, 195], [640, 300], [830, 150], [1010, 280], [1150, 200], [1280, 270]])
        range('#6f52b8', [[0, 330], [240, 240], [400, 350], [600, 265], [760, 360], [980, 250], [1280, 350]])
        range('#2f9a72', [[0, 385], [210, 345], [470, 405], [700, 350], [950, 400], [1280, 355]])
        for (let j = 0; j < 170; j++) {
          a.fillStyle = ['#ff5fa8', '#ffd23f', '#ff8ed1', '#b9ff5a', '#ff7a5c'][j % 5]
          a.beginPath()
          a.arc((j * 193) % w, 400 + ((j * 71) % 105), 7 + (j % 9), 0, 2 * PI)
          a.fill()
        }
        a.restore()
        for (let i = 0; i < 4; i++) {
          const x0 = i * 320
          for (const [c, lw] of [['#c9821f', 18], ['#ffe28a', 6]]) {
            a.strokeStyle = c
            a.lineWidth = lw
            a.beginPath()
            a.moveTo(x0 + 9, h)
            a.lineTo(x0 + 9, 170)
            a.arc(x0 + 160, 170, 151, PI, 0)
            a.lineTo(x0 + 311, h)
            a.moveTo(x0 + 160, 19)
            a.lineTo(x0 + 160, h)
            a.moveTo(x0 + 9, 185)
            a.lineTo(x0 + 311, 185)
            a.stroke()
          }
        }
      },
      vx,
      2.55,
      -1.02,
      5.8,
      2.5,
      PI / 2,
    )
    for (const z of [-3.9, 1.86]) {
      rod([vx - 0.03, 0, z], [vx - 0.03, 2.9, z], 0.05, gold, X3)
      box(vx - 0.03, 0.03, z, 0.2, 0.06, 0.2, brass)
    }
    box(vx - 0.02, 1.28, -1.02, 0.09, 0.09, 5.84, '#c9821f')
    // Garland of broad leaves and rose lantern crystals across the top of the view.
    const gx = -2.2,
      gy = 2.42
    rod([gx, gy, -2.4], [gx, gy, 1.2], 0.018, '#2f7a3c', X3)
    for (const z of [-2.4, 1.2]) rod([gx, gy, z], [gx, 6.2, z], 0.006, gold, X3)
    for (let i = 0; i < 20; i++) {
      const z = -2.35 + i * 0.185,
        d = i % 2 ? 1 : -1,
        y = gy + 0.04 * sin(i * 2.3)
      face(
        [[gx, y, z], [gx + 0.12, y - 0.06, z + d * 0.14], [gx + 0.06, y - 0.25, z + d * 0.19], [gx - 0.02, y - 0.08, z + d * 0.02]],
        i % 3 ? jade : moss,
        0.9 + 0.3 * (i % 2),
      )
    }
    for (const [z, y] of [[-1.85, 2.18], [-0.75, 2.26], [0.45, 2.14]]) {
      rod([gx, gy, z], [gx, y, z], 0.005, gold, X3)
      octa(gx, y - 0.08, z, 0.06, 0.1, 0.06, rose, '#b01f78')
      gBurst(gx, y - 0.08, z, 0.16, 0.18, pink, 0.45, 'x', 10)
    }
  }

  batches.forEach(({pos, rgb, idx}, i) => {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, i === 1 ? 4 : 3))
    geo.setIndex(idx)
    const mat =
      i === 2
        ? new T.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.68,
            depthWrite: false,
            blending: T.AdditiveBlending,
            side: T.DoubleSide,
          })
        : new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: i === 1, depthWrite: i === 0})
    if (i === 1) mat.forceSinglePass = true
    mesh(geo, mat, 0, 0, 0, 1, 1, 1).name = ['Tuggle • enamel and courier', 'Tuggle • lift scatter', 'Tuggle • emitter and sparkle glow'][i]
  })
  pool('night2', 33.0, F2 + 0.02, 42.1, 1.4, lime, 0.22)
  lamp('night2', 33.3, F2 + 1.4, 42.1, '#d8ff6a', 2.5, 4)
}
