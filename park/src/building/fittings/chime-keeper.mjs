// Sculpted low-poly Chime Keeper and its eight distinct crystal singing notes for the Crystal Choir table.
// Front faces +X (east, toward view artChimeKeeper); back faces -X (west). All geometry uses prop-kit's builder
// so shared ctx.put() shapes remain completely untouched.
import * as T from 'three'
import {builder, solid, lit, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'

const BRASS = '#f2b744',
  BRASS_D = '#b87d24',
  LAMP = '#fff2a8',
  VIOLET = '#2b1340',
  TEAL_D = '#0d756d',
  TEAL = '#18b0a0',
  TEAL_H = '#56dfd0',
  COPPER = '#e8781c',
  COPPER_D = '#a84712',
  GOLD_MEND = '#ffd25a'

export const NOTE_GEMS = ['#3f6bff', '#ffc21a', '#18b9a6', '#a05cff', '#ff4f8b', '#ff8a1f', '#2fd17a', '#e83a3a']
export const NOTE_HEIGHTS = [0.34, 0.3, 0.24, 0.2, 0.4, 0.34, 0.26, 0.22]

// Outward-oriented faceted loft in plan coordinates (x east/front, y up, z north; prop-kit mirrors z internally).
function loft(b, rings, colors, {capBot = true, capTop = true} = {}) {
  const n = rings[0].length
  const mid = [0, 0, 0]
  let cnt = 0
  for (const r of rings)
    for (const p of r) {
      mid[0] += p[0]
      mid[1] += p[1]
      mid[2] += p[2]
      cnt++
    }
  mid[0] /= cnt
  mid[1] /= cnt
  mid[2] /= cnt
  const outTri = (a, c, d, col) => {
    const bx = c[0] - a[0], by = c[1] - a[1], bz = -c[2] - -a[2]
    const cx = d[0] - a[0], cy = d[1] - a[1], cz = -d[2] - -a[2]
    const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx
    const mx = (a[0] + c[0] + d[0]) / 3 - mid[0]
    const my = (a[1] + c[1] + d[1]) / 3 - mid[1]
    const mz = -(a[2] + c[2] + d[2]) / 3 - -mid[2]
    if (nx * mx + ny * my + nz * mz >= 0) b.tri(a, c, d, {c: col})
    else b.tri(a, d, c, {c: col})
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const col = typeof colors === 'function' ? colors(k, i) : Array.isArray(colors) ? colors[Math.min(k, colors.length - 1)] : colors
      outTri(A[i], A[j], B[j], col)
      outTri(A[i], B[j], B[i], col)
    }
  }
  const cap = (ring, col, dy) => {
    const c = [0, 0, 0]
    for (const p of ring) {
      c[0] += p[0]
      c[1] += p[1]
      c[2] += p[2]
    }
    c[0] /= n
    c[1] = c[1] / n + dy
    c[2] /= n
    for (let i = 0; i < n; i++) outTri(ring[i], ring[(i + 1) % n], c, col)
  }
  const cBot = typeof colors === 'function' ? colors(0, 0) : Array.isArray(colors) ? colors[0] : colors
  const cTop = typeof colors === 'function' ? colors(rings.length - 2, 0) : Array.isArray(colors) ? colors.at(-1) : colors
  if (capBot) cap(rings[0], cBot, -0.004)
  if (capTop) cap(rings.at(-1), cTop, 0.004)
}

function polyRing(cx, cy, cz, rx, rz, n, {phase = 0, flute = 0} = {}) {
  return Array.from({length: n}, (_, i) => {
    const a = (tau * i) / n + phase,
      k = 1 + (i % 2 ? flute : 0)
    return [cx + cos(a) * rx * k, cy, cz + sin(a) * rz * k]
  })
}

// Sculpted faceted crystal horn (pointed hexagonal/pentagonal prism in a dark bezel).
function horn(b, x, y, z, r, h, c, rx = 0) {
  b.at(x, y, z, 0, () => {
    b.cyl(r * 1.15, 0.045, 0, 0.015, 0, {c: VIOLET, n: 6, rx})
    b.lathe(
      [[0.001, 0], [r * 0.95, 0.04], [r * 0.82, h * 0.52], [0.001, h]],
      0,
      0.02,
      0,
      {n: 5, c: [mix(c, '#ffffff', 0.1), c], glow: true, rx},
    )
  })
}

// Sculpted keeper hand (palm + thumb + 3 finger groups) oriented along +X (front).
function keeperHand(b, x, y, z, side, gripping) {
  b.chamfer(0.068, 0.064, 0.052, x, y, z, {c: [BRASS_D, LAMP], r: 0.014})
  if (gripping) {
    // Fingers curled firmly around the brass mallet shaft at (x, y, z)
    for (let i = 0; i < 3; i++)
      b.box(0.056, 0.018, 0.024, x + 0.02, y + (i - 1) * 0.022, z + side * 0.02, {c: LAMP})
    b.box(0.036, 0.02, 0.024, x + 0.015, y + 0.036, z - side * 0.02, {c: BRASS})
  } else {
    // Open welcoming singing-conductor hand gesturing toward the notes
    b.bar([[x, y + 0.018, z], [x + 0.035, y + 0.052, z - side * 0.025]], 0.014, {c: LAMP, n: 4, seg: 1})
    for (let i = 0; i < 3; i++) {
      const dy = (i - 1) * 0.024, dz = (i - 1) * 0.022 * side
      b.bar([[x + 0.024, y + dy, z + dz], [x + 0.075, y + dy * 1.4 + 0.01, z + dz * 1.5]], t => 0.014 * (1 - 0.35 * t), {
        c: LAMP,
        n: 4,
        seg: 1,
      })
    }
  }
}

// Build the Bell Keeper into builder `b` at table surface center (X, Y, Z), facing +X.
export function addBellKeeper(b, X, Y, Z) {
  // 1. Stepped plinth base (same footprint as original)
  b.box(0.62, 0.06, 0.62, X, Y + 0.03, Z, {c: '#211336'})
  b.box(0.5, 0.03, 0.5, X, Y + 0.075, Z, {c: BRASS, ry: 0.4})

  // 2. Clapper for feet: hanging bronze clapper stem + twin rounded clapper-ball feet clearly visible beneath the flared lip!
  b.cyl(0.28, 0.07, X, Y + 0.24, Z, {c: '#120a24', n: 10}) // dark resonant hollow bell interior
  b.cyl(0.052, 0.17, X, Y + 0.21, Z, {c: BRASS_D, n: 6}) // central clapper tongue shaft
  for (const s of [-1, 1]) {
    // Sculpted bronze & gleaming brass clapper feet planted on the plinth, peeking clearly under the flared bell mouth
    b.bar([[X, Y + 0.24, Z], [X + 0.07, Y + 0.15, Z + s * 0.105]], 0.036, {c: BRASS_D, n: 5, seg: 1})
    b.chamfer(0.17, 0.095, 0.125, X + 0.075, Y + 0.138, Z + s * 0.115, {c: [BRASS_D, BRASS], r: 0.032})
    b.ball(0.062, X + 0.155, Y + 0.135, Z + s * 0.115, {c: GOLD_MEND, s: [0.95, 0.85, 0.95], detail: 0})
  }

  // 3. Sculpted bell body with wide flared brass lip, copper resonance band, slender waist & domed crown
  const bellSpec = [
    [0.22, 0.365, 0.38],  // wide flared brass lip bottom (clearly reveals clapper feet below!)
    [0.265, 0.325, 0.34], // lip upper bevel
    [0.34, 0.278, 0.295], // copper resonance band
    [0.46, 0.24, 0.258],  // lower bell skirt
    [0.59, 0.222, 0.242], // bell waist / neck
    [0.73, 0.266, 0.296], // sculpted bell-head brow/cheeks
    [0.86, 0.242, 0.268], // upper head
    [0.95, 0.145, 0.16],  // domed crown cap
  ]
  const bellRings = bellSpec.map(([dy, rx, rz]) => polyRing(X, Y + dy, Z, rx, rz, 10))
  loft(
    b,
    bellRings,
    (k, i) => {
      if (k === 0) return i % 2 ? BRASS : BRASS_D
      if (k === 1) return i % 2 ? COPPER : COPPER_D
      if (k >= 5) return i % 2 ? TEAL_H : TEAL
      return i % 2 ? TEAL : TEAL_D
    },
    {capBot: false, capTop: true},
  )
  // Crisp flared brass lip collar ring + waist bead
  b.ring(0.37, 0.02, X, Y + 0.225, Z, {c: BRASS, rx: PI / 2, m: 3, n: 10, s: [1, 1.04, 1]})
  b.ring(0.232, 0.014, X, Y + 0.595, Z, {c: BRASS_D, rx: PI / 2, m: 3, n: 10, s: [1, 1.08, 1]})

  // Iconic decorative acoustic sound-slots along lower front skirt (+X)
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++)
      b.box(0.022, 0.09 + 0.04 * j, 0.024, X + 0.258 - 0.014 * j, Y + 0.365 + 0.015 * j, Z + s * (0.044 + 0.056 * j), {c: VIOLET})

  // 4. Face (facing +X): two expressive eyes with sculpted lids + small open singing "O" mouth!
  for (const s of [-1, 1]) {
    const ez = Z + s * 0.112,
      ey = Y + 0.79,
      ex = X + 0.242
    b.cyl(0.088, 0.042, ex, ey, ez, {c: VIOLET, rz: PI / 2, n: 8})
    b.cyl(0.068, 0.032, ex + 0.024, ey, ez, {c: LAMP, glow: true, rz: PI / 2, n: 8})
    b.ball(0.032, ex + 0.042, ey + 0.002, ez - s * 0.008, {c: '#3d0e4a', s: [0.45, 1.05, 0.95], detail: 0})
    b.ball(0.014, ex + 0.052, ey + 0.024, ez - s * 0.022, {c: '#ffffff', gem: true, glow: true})
    b.bar(
      [
        [ex + 0.015, ey + 0.068, ez - s * 0.075],
        [ex + 0.045, ey + 0.082, ez],
        [ex + 0.015, ey + 0.056, ez + s * 0.078],
      ],
      0.019,
      {c: TEAL_H, n: 4, seg: 2},
    )
    b.bar(
      [
        [ex + 0.018, ey - 0.064, ez - s * 0.068],
        [ex + 0.04, ey - 0.074, ez],
        [ex + 0.018, ey - 0.058, ez + s * 0.068],
      ],
      0.015,
      {c: TEAL, n: 4, seg: 2},
    )
  }
  b.ring(0.042, 0.014, X + 0.258, Y + 0.658, Z, {c: TEAL_H, ry: PI / 2, m: 3, n: 8, s: [0.85, 1.15, 1]})
  b.cyl(0.036, 0.028, X + 0.246, Y + 0.658, Z, {c: '#180929', rz: PI / 2, n: 8, s: [1.15, 1, 0.85]})

  // 5. Three crystal horns on the crown (tall magenta center + twin tilted amber side horns)
  horn(b, X - 0.015, Y + 0.94, Z, 0.078, 0.43, '#ff4f8b', 0)
  for (const s of [-1, 1]) horn(b, X - 0.015, Y + 0.91, Z + s * 0.145, 0.066, 0.31, '#ffc21a', -s * 0.4)

  // 6. Two articulated arms with elbows & sculpted hands — right hand grips the brass & faceted amethyst mallet!
  for (const s of [-1, 1]) {
    b.bar(
      [
        [X - 0.02, Y + 0.54, Z + s * 0.21],
        [X + 0.09, Y + 0.48, Z + s * 0.33],
        [X + 0.21, Y + 0.51, Z + s * 0.34],
      ],
      t => 0.044 - 0.01 * t,
      {c: [TEAL_D, TEAL], n: 6, seg: 3},
    )
    b.ring(0.04, 0.011, X + 0.19, Y + 0.505, Z + s * 0.34, {c: BRASS, ry: PI / 2, m: 3, n: 7})
    keeperHand(b, X + 0.228, Y + 0.51, Z + s * 0.34, s, s > 0)
  }
  b.cyl(0.02, 0.45, X + 0.225, Y + 0.5, Z + 0.34, {c: [BRASS_D, BRASS], n: 6})
  b.ball(0.03, X + 0.225, Y + 0.27, Z + 0.34, {c: GOLD_MEND, gem: true})
  // Faceted amethyst crystal mallet head (lit solid outer facets + bright glowing crown tip for crisp 3D read!)
  const mRings = [
    polyRing(X + 0.225, Y + 0.68, Z + 0.34, 0.036, 0.036, 6),
    polyRing(X + 0.225, Y + 0.74, Z + 0.34, 0.095, 0.095, 6),
    polyRing(X + 0.225, Y + 0.82, Z + 0.34, 0.082, 0.082, 6),
    polyRing(X + 0.225, Y + 0.88, Z + 0.34, 0.016, 0.016, 6),
  ]
  loft(b, mRings, (k, i) => (k === 2 ? '#d4a6ff' : i % 2 ? '#a05cff' : '#5e28b5'))
  b.ball(0.035, X + 0.225, Y + 0.86, Z + 0.34, {c: '#dfb8ff', gem: true, glow: true})

  // 7. THE BACK (-X face): Cracked and mended kintsugi seam in gleaming gold hugging the exact bell profile!
  const rxAt = dy => {
    for (let i = 1; i < bellSpec.length; i++) {
      const [y0, r0] = bellSpec[i - 1], [y1, r1] = bellSpec[i]
      if (dy <= y1) return r0 + ((r1 - r0) * (dy - y0)) / (y1 - y0)
    }
    return 0.16
  }
  const crackSpec = [
    [0.88, 0.035],
    [0.76, -0.05],
    [0.62, 0.032],
    [0.48, -0.042],
    [0.34, 0.038],
    [0.23, -0.02],
  ]
  const crackPts = crackSpec.map(([dy, dz]) => [X - rxAt(dy) * 0.96, Y + dy, Z + dz])
  b.bar(crackPts, 0.021, {c: '#14262e', n: 4, seg: 6, smooth: false})
  b.bar(
    crackPts.map(([px, py, pz]) => [px - 0.01, py, pz]),
    0.013,
    {c: GOLD_MEND, n: 4, seg: 6, smooth: false},
  )
  for (let i = 1; i <= 4; i++) {
    const [cx, cy, cz] = crackPts[i]
    b.box(0.018, 0.018, 0.088, cx - 0.012, cy, cz, {c: BRASS, rx: i % 2 ? 0.22 : -0.22})
    for (const q of [-0.034, 0.034]) b.ball(0.012, cx - 0.018, cy, cz + q, {c: GOLD_MEND, gem: true})
  }
}

// Build ONE of the eight crystal singing notes at its exact spot (x, Y, z), height h, color col, cut index j (0..7).
// Tall notes sing high (slender crystal + tight high "o" mouth); wide notes sing low (broad stout crystal + wide bass mouth)!
export function addCrystalNote(b, j, x, Y, z, h, col) {
  const dark = mix(col, '#160a2c', 0.42),
    light = mix(col, '#ffffff', 0.28),
    highPitch = h >= 0.3

  // Octagonal brass plinth disc on the table
  b.cyl(0.098, 0.028, x, Y + 0.014, z, {c: [BRASS_D, BRASS], n: 8})

  const y0 = Y + 0.028
  let faceX = x + 0.075,
    eyeY = y0 + h * 0.56,
    mouthY = y0 + h * 0.34

  // 8 genuinely distinct crystal cuts (one unique cut per note, each ~60-90 body tris, closed & faceted all round!)
  if (j === 0) {
    // 0: Tall slender 6-sided cathedral obelisk (Cobalt, h=0.34, high soprano)
    const r = [
      polyRing(x, y0, z, 0.078, 0.078, 6),
      polyRing(x, y0 + h * 0.7, z, 0.068, 0.068, 6),
      polyRing(x, y0 + h * 0.88, z, 0.044, 0.044, 6),
      polyRing(x, y0 + h, z, 0.004, 0.004, 6),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.068
    eyeY = y0 + h * 0.56
    mouthY = y0 + h * 0.36
  } else if (j === 1) {
    // 1: Twisted hexagonal prism (Gold, h=0.30, bright mezzo)
    const r = [
      polyRing(x, y0, z, 0.084, 0.084, 6, {phase: 0}),
      polyRing(x, y0 + h * 0.45, z, 0.086, 0.086, 6, {phase: 0.26}),
      polyRing(x, y0 + h * 0.82, z, 0.066, 0.066, 6, {phase: 0.52}),
      polyRing(x, y0 + h, z, 0.028, 0.028, 6, {phase: 0.52}),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.078
    eyeY = y0 + h * 0.56
    mouthY = y0 + h * 0.34
  } else if (j === 2) {
    // 2: Chunky octagonal cushion-cut gem (Teal, h=0.24, warm baritone)
    const r = [
      polyRing(x, y0, z, 0.092, 0.098, 8),
      polyRing(x, y0 + h * 0.46, z, 0.114, 0.12, 8),
      polyRing(x, y0 + h * 0.84, z, 0.086, 0.092, 8),
      polyRing(x, y0 + h, z, 0.052, 0.056, 8),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.106
    eyeY = y0 + h * 0.58
    mouthY = y0 + h * 0.32
  } else if (j === 3) {
    // 3: Broad squat stepped amethyst bass crystal with twin flanking crystal buds (h=0.20, deep bass!)
    const r = [
      polyRing(x, y0, z, 0.106, 0.116, 7),
      polyRing(x, y0 + h * 0.5, z, 0.122, 0.132, 7),
      polyRing(x, y0 + h * 0.86, z, 0.09, 0.098, 7),
      polyRing(x, y0 + h, z, 0.044, 0.048, 7),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    // Tiny side crystal buds on the bass cluster
    for (const s of [-1, 1])
      b.lathe([[0.001, 0], [0.036, 0.03], [0.001, 0.11]], x - 0.02, y0 + 0.02, z + s * 0.105, {n: 4, c: [dark, light], rx: -s * 0.35})
    faceX = x + 0.115
    eyeY = y0 + h * 0.62
    mouthY = y0 + h * 0.32
  } else if (j === 4) {
    // 4: Tallest slender double-terminated diamond needle (Rose, h=0.40, highest coloratura!)
    const r = [
      polyRing(x, y0, z, 0.056, 0.056, 6),
      polyRing(x, y0 + h * 0.36, z, 0.08, 0.08, 6),
      polyRing(x, y0 + h * 0.74, z, 0.054, 0.054, 6),
      polyRing(x, y0 + h, z, 0.004, 0.004, 6),
    ]
    loft(b, r, (k, i) => (k >= 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.072
    eyeY = y0 + h * 0.52
    mouthY = y0 + h * 0.34
  } else if (j === 5) {
    // 5: Fluted 8-rib star-crystal spire (Tangerine, h=0.34, bright tenor-alto)
    const r = [
      polyRing(x, y0, z, 0.074, 0.074, 8, {flute: 0.18}),
      polyRing(x, y0 + h * 0.56, z, 0.078, 0.078, 8, {flute: 0.22}),
      polyRing(x, y0 + h * 0.86, z, 0.042, 0.042, 8, {flute: 0.14}),
      polyRing(x, y0 + h, z, 0.004, 0.004, 8),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? light : col), {capBot: false})
    faceX = x + 0.08
    eyeY = y0 + h * 0.54
    mouthY = y0 + h * 0.35
  } else if (j === 6) {
    // 6: Emerald-cut stepped hexagonal barrel crystal (Emerald, h=0.26, resonant alto-baritone)
    const r = [
      polyRing(x, y0, z, 0.095, 0.105, 6),
      polyRing(x, y0 + h * 0.65, z, 0.102, 0.112, 6),
      polyRing(x, y0 + h * 0.9, z, 0.074, 0.082, 6),
      polyRing(x, y0 + h, z, 0.056, 0.062, 6),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.098
    eyeY = y0 + h * 0.58
    mouthY = y0 + h * 0.32
  } else {
    // 7: Broad squat ruby bipyramid (Crimson, h=0.22, deep low bass!)
    const r = [
      polyRing(x, y0, z, 0.094, 0.104, 6),
      polyRing(x, y0 + h * 0.44, z, 0.124, 0.134, 6),
      polyRing(x, y0 + h * 0.82, z, 0.074, 0.082, 6),
      polyRing(x, y0 + h, z, 0.008, 0.008, 6),
    ]
    loft(b, r, (k, i) => (k === 2 ? light : i % 2 ? col : dark), {capBot: false})
    faceX = x + 0.114
    eyeY = y0 + h * 0.56
    mouthY = y0 + h * 0.3
  }

  // Expressive eyes with dark pupil & bright pearl glint (facing +X)
  for (const side of [-1, 1]) {
    const ez = z + side * (highPitch ? 0.028 : 0.036)
    b.ball(0.017, faceX, eyeY, ez, {c: VIOLET, s: [0.55, 1.12, 1], gem: true})
    b.ball(0.009, faceX + 0.008, eyeY + 0.005, ez - side * 0.003, {c: LAMP, gem: true, glow: true})
  }
  // Open singing mouth: tall slender notes sing a tight high "o", wide squat notes sing a broad deep bass "O"!
  const mw = highPitch ? 0.014 : 0.028,
    mh = highPitch ? 0.02 : 0.024
  b.cyl(1, 0.016, faceX + 0.002, mouthY, z, {c: '#140826', rz: PI / 2, n: 6, s: [mh, 1, mw]})
  b.ring(1, 0.18, faceX + 0.007, mouthY, z, {c: light, ry: PI / 2, m: 3, n: 6, s: [mw, mh, 0.018]})
}

// Build combined Bell Keeper + Eight Notes geometry (for crystal-choir.mjs and full table turnaround).
export function buildChimeKeeperAndNotes(X, Y, Z) {
  const b = builder()
  addBellKeeper(b, X, Y, Z)
  NOTE_HEIGHTS.forEach((h, j) => {
    const nz = Z + (j < 4 ? 44.98 - 46.2 + 0.22 * j : 47 - 46.2 + 0.202 * (j - 4)),
      nx = j % 2 ? X - 0.195 : X + 0.195
    addCrystalNote(b, j, nx, Y, nz, h, NOTE_GEMS[j])
  })
  const d = b.done(false)
  return {solidGeo: d.solid, glowGeo: d.glow, tris: d.tris}
}

// Isolated builders for exact per-piece triangle audit & turnarounds.
export function buildBellKeeperOnly(X = 0, Y = 0, Z = 0) {
  const b = builder()
  addBellKeeper(b, X, Y, Z)
  const d = b.done(false)
  return {solidGeo: d.solid, glowGeo: d.glow, tris: d.tris}
}

export function auditChimeTriangles() {
  const keeper = buildBellKeeperOnly(0, 0, 0).tris
  const notes = NOTE_HEIGHTS.map((h, j) => {
    const b = builder()
    addCrystalNote(b, j, 0, 0, 0, h, NOTE_GEMS[j])
    return Math.round(b.done(false).tris)
  })
  return {keeper: Math.round(keeper), notes}
}

export function addChimeKeeperMeshes(group, X, Y, Z) {
  const {solidGeo, glowGeo} = buildChimeKeeperAndNotes(X, Y, Z)
  if (solidGeo) {
    const m = new T.Mesh(solidGeo, solid)
    m.name = 'chime keeper and notes'
    group.add(m)
  }
  if (glowGeo) {
    const m = new T.Mesh(glowGeo, lit)
    m.name = 'chime keeper and notes glow'
    group.add(m)
  }
}
