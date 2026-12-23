// Freight Basin: quay fittings (walls, piles, cleats, pallets, crane) and the dock crew figures.
import {
  QY,
  R,
  pick,
  ST,
  box,
  put,
  TIM,
  H,
  CORAL,
  WY,
  AMB,
  CREAM,
  INK,
  GOLD,
  BRONZE,
  SUN,
  beam,
  shade,
  PLUM,
  jewel,
  turn,
  tint,
  sculptTube,
  fire,
} from './freight-basin-kit.mjs'
import {badge} from './freight-basin-boats.mjs'
import {cos, sin} from '../core/scene-context.mjs'
import {reed} from './freight-basin-banks.mjs'

// ---------------------------------------------------------------- quay
export function wall(axis, f, u0, u1, wd, skip = []) {
  for (let c = 0; c < 5; c++) {
    const yb = QY - 1.24 + c * 0.22,
      h = 0.22,
      off = 0.07 * (4 - c)
    for (let u = u0; u < u1 - 0.01;) {
      const L = Math.min(u1 - u, 1.4 + R() * 2.5),
        mid = u + L / 2
      if (!skip.some(([a, b]) => mid > a && mid < b)) {
        const col = c < 1 ? '#2b3550' : c <= 2 ? '#2a6a6e' : pick([ST[1], ST[2], ST[3], ST[2]]),
          fc = f + wd * off - wd * 0.6
        if (axis === 'x') box(mid, yb + h / 2, fc, L - 0.05, h - 0.02, 1.2, col)
        else box(fc, yb + h / 2, mid, 1.2, h - 0.02, L - 0.05, col)
      }
      u += L
    }
  }
  // dressed coping stones, a hand's width proud of the face
  for (let u = u0; u < u1 - 0.01;) {
    const L = Math.min(u1 - u, 1.9 + R() * 1.4),
      mid = u + L / 2
    if (!skip.some(([a, b]) => mid > a && mid < b)) {
      if (axis === 'x') box(mid, QY - 0.07, f - wd * 0.35, L - 0.04, 0.18, 0.9, ST[4])
      else box(f - wd * 0.35, QY - 0.07, mid, 0.9, 0.18, L - 0.04, ST[4])
    }
    u += L
  }
}

export function piles(axis, f, u0, u1, wd, skip = []) {
  for (let u = u0 + 1.5; u < u1; u += 3) {
    if (skip.some(([a, b]) => u > a && u < b)) continue
    const p = f + wd * 0.3,
      x = axis === 'x' ? u : p,
      z = axis === 'x' ? p : u
    put('post', x, -0.35, z, 0.17, 1.9, 0.17, TIM[H(u / 3, 2)])
    put('dome', x, 0.6, z, 0.2, 0.12, 0.2, H(u / 3) === 0 ? CORAL : TIM[3])
  }
  // waling rail at the waterline, scuffed and wet, kept clear of skipped openings like the slipway
  let segs = [[u0, u1]]
  for (const [a, b] of skip)
    segs = segs.flatMap(([s, e]) => (b <= s || a >= e ? [[s, e]] : [...(s < a ? [[s, a]] : []), ...(b < e ? [[b, e]] : [])]))
  for (const [s, e] of segs) {
    if (e - s < 0.2) continue
    if (axis === 'x') box((s + e) / 2, WY + 0.22, f + wd * 0.38, e - s, 0.16, 0.14, TIM[0])
    else box(f + wd * 0.38, WY + 0.22, (s + e) / 2, 0.14, 0.16, e - s, TIM[0])
  }
}

export function bollard(x, z, col = CORAL) {
  put('post', x, QY + 0.3, z, 0.26, 0.6, 0.26, '#3b3358')
  put('post', x, QY + 0.62, z, 0.38, 0.12, 0.38, col)
  put('dome', x, QY + 0.66, z, 0.3, 0.2, 0.3, col)
}

export function rope(x, z, r = 0.5, c = CREAM) {
  // a coil of mooring line on the deck
  for (let i = 0; i < 3; i++) put('band', x, QY + 0.04 + i * 0.045, z, r - i * 0.04, r - i * 0.04, 3.4, c, Math.PI / 2)
}

export function parcel(x, y, z, w, h, d, colour) {
  box(x, y + h * 0.5, z, w, h, d, colour)
  box(x, y + h * 0.8, z, w + 0.025, 0.048, d + 0.025, INK)
  box(x, y + h * 0.91, z, w + 0.036, h * 0.18, d + 0.036, colour)
  for (const s of [-1, 1]) {
    box(x + s * w * 0.365, y + h * 0.5, z, 0.077, h + 0.035, d + 0.046, GOLD)
    box(x, y + h * 0.5, z + s * d * 0.361, w + 0.045, h + 0.032, 0.067, BRONZE)
    box(x + w * 0.5 + 0.023, y + h * 0.77, z + s * d * 0.36, 0.048, 0.126, 0.115, SUN)
  }
  box(x, y + h + 0.046, z, 0.11, 0.09, 0.264, INK)
  badge((u, v, t) => [u, v, t], x + w * 0.5 + 0.02, y + h * 0.44, z, Math.min(h * 0.43, d * 0.28))
}

export function pallet(x, y, z, cols, rot = 0, n = 2) {
  const w = n === 3 ? 1.68 : 1.25
  for (const s of [-0.38, 0, 0.38]) box(x + w * s, y + 0.066, z, 0.126, 0.125, 1.06, BRONZE)
  for (let i = 0; i < 6; i++) box(x, y + 0.144, z + (i - 2.5) * 0.18, w, 0.066, 0.156, i % 2 ? TIM[3] : TIM[2])
  parcel(x, y + 0.185, z, w - 0.14, 0.48, 0.93, cols[0])
  parcel(x + 0.04, y + 0.702, z, w - 0.39, 0.34, 0.74, cols[1])
}

// Fin-crested port crew. Local u is forward, v is across the shoulders.
export function crew(x, y, z, a, role, scale = 1) {
  const courier = role === 'courier',
    marshal = role === 'marshal',
    steward = role === 'steward',
    s = scale
  const at = (u, h, v) => [x + s * (cos(a) * u - sin(a) * v), y + s * h, z + s * (sin(a) * u + cos(a) * v)]
  const dot = (kind, u, h, v, w, b, d, c, rz = 0, lit = false) => put(kind, ...at(u, h, v), w * s, b * s, d * s, c, 0, a, rz, lit)
  const rod = (p, q, w, c, lit = false) => beam(at(...p), at(...q), w * s, c, lit)
  const skin = courier ? '#58d8ff' : marshal ? '#df84e8' : '#e2a6f2'
  const fin = courier ? '#2556c4' : marshal ? '#9c38b8' : '#ff7fb8'
  const coat = courier ? '#7e244c' : marshal ? '#ff7414' : '#f3e0c2'
  if (!courier) shade(x, y + 0.004, z, 0.36 * s, 0.32 * s)
  for (const d of [-1, 1]) {
    const u = d * (courier ? 0.175 : 0.073),
      h = courier && d < 0 ? 0.075 : 0
    rod([0, 0.47, d * 0.112], [u, h + 0.095, d * 0.139], 0.088, INK)
    dot('post', u * 0.75, h + 0.19, d * 0.136, 0.098, 0.055, 0.098, GOLD)
    dot('round', u + 0.045, h + 0.072, d * 0.14, 0.16, 0.092, 0.106, INK)
    const elbow = [courier ? -d * 0.11 : 0.066, 0.685, d * 0.308]
    const hand = courier ? [d * 0.215, 0.515, d * 0.325] : marshal ? [0.25, 0.98 + d * 0.11, d * 0.48] : [0.31, 0.92 + d * 0.18, d * 0.49]
    rod([0, 0.826, d * 0.19], elbow, 0.084, coat)
    rod(elbow, hand, 0.068, courier ? skin : steward ? coat : PLUM)
    dot('stone', ...hand, 0.098, 0.104, 0.092, skin)
    if (marshal) {
      const end = [0.41, hand[1] + 0.44, d * 0.62]
      rod(hand, end, 0.038, '#d0ff4e', true)
      rod(hand, [0.31, hand[1] + 0.13, d * 0.52], 0.056, INK)
      jewel(...at(...end), 0.065 * s, 0.085 * s, '#f4ff9c', true)
    }
  }
  turn(
    x,
    y,
    z,
    [
      [0.3 * s, 0, INK],
      [0.3 * s, 0.292 * s, INK],
      [0.37 * s, 0.292 * s, GOLD],
      [0.42 * s, 0.278 * s, coat],
      [0.84 * s, 0.196 * s, coat],
      [0.92 * s, 0.138 * s, steward ? GOLD : PLUM],
    ],
    10,
  )
  dot('round', 0, 0.885, 0, 0.256, 0.108, 0.272, courier ? '#b82452' : steward ? GOLD : PLUM)
  dot('round', 0.034, 1.14, 0, 0.314, 0.318, 0.324, skin)
  for (const d of [-1, 1]) {
    dot('round', 0.218, 1.158, d * 0.225, 0.089, 0.125, 0.064, INK)
    dot('stone', 0.252, 1.216, d * 0.26, 0.028, 0.033, 0.025, CREAM, 0, true)
    dot('stone', 0.212, 1.03, d * 0.21, 0.064, 0.022, 0.032, '#ff95a2')
  }
  if (steward) {
    // Friendly twin swept axolotl ear-frills and a third bright brow eye for the hatch steward.
    dot('round', 0.27, 1.26, 0, 0.052, 0.058, 0.045, INK)
    dot('stone', 0.295, 1.275, 0, 0.018, 0.02, 0.018, CREAM, 0, true)
    for (const d of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const ey = 1.08 + k * 0.105
        tint(
          [at(0.02, ey, d * 0.28), at(-0.08, ey + 0.05, d * 0.5), at(-0.14, ey - 0.03, d * 0.46), at(0.0, ey - 0.05, d * 0.28)],
          [skin, fin, '#ffc4df', skin],
        )
      }
    dot('round', 0.04, 1.435, 0, 0.24, 0.082, 0.265, CORAL)
    dot('stone', 0.21, 1.395, 0, 0.13, 0.032, 0.21, GOLD)
  } else {
    for (let j = 0; j < 3; j++) {
      const v = (j - 1) * 0.162,
        dy = j === 1 ? 0.155 : 0
      const l = at(-0.09, 1.33 + dy, v - 0.1),
        r = at(-0.09, 1.33 + dy, v + 0.1),
        m = at(-0.405, 1.32 + dy, v),
        t = at(-0.665 + Math.abs(v) * 0.78, 1.105 + dy, v * 1.55),
        b = at(-0.16, 1.085, v)
      for (const side of [l, r]) {
        tint([side, m, t, b], [skin, skin, fin, fin])
        tint([side, m, at(0.11, 1.325, v)], [skin, fin, CREAM])
      }
    }
  }
  if (courier) {
    // Cross-body strap, saffron leather satchel with beveled flap & buckle, and fluttering gold-trimmed cape.
    rod([-0.16, 0.89, -0.15], [-0.277, 0.58, 0.152], 0.032, SUN)
    dot('box', -0.26, 0.525, 0.052, 0.175, 0.32, 0.42, '#e8781b')
    dot('box', -0.294, 0.622, 0.052, 0.148, 0.182, 0.448, GOLD)
    dot('box', -0.36, 0.535, 0.052, 0.042, 0.085, 0.09, SUN)
    badge(at, -0.375, 0.6, 0.052, 0.145, CREAM)
    tint(
      [at(-0.15, 0.91, 0.15), at(-0.54, 0.54, 0.23), at(-0.68, 0.335, 0.13), at(-0.29, 0.395, -0.09)],
      ['#b02b58', '#8c204b', '#d43d67', '#6c1a40'],
    )
    tint(
      [at(-0.15, 0.91, -0.15), at(-0.5, 0.56, -0.2), at(-0.62, 0.37, -0.12), at(-0.28, 0.405, 0.04)],
      ['#9a2450', '#751b42', '#b8325b', '#5b1636'],
    )
    tint([at(-0.68, 0.335, 0.13), at(-0.62, 0.37, -0.12), at(-0.57, 0.42, -0.1), at(-0.63, 0.385, 0.12)], [GOLD, SUN, GOLD, BRONZE])
    dot('round', -0.15, 0.89, 0.13, 0.065, 0.065, 0.065, GOLD)
    dot('round', -0.15, 0.89, -0.13, 0.065, 0.065, 0.065, GOLD)
  } else if (marshal) {
    for (const d of [-1, 1]) rod([-0.156, 0.82, d * 0.125], [-0.255, 0.49, d * 0.048], 0.028, SUN, true)
    dot('box', 0.19, 0.62, 0, 0.09, 0.07, 0.16, GOLD)
  }
}

export function lamp(x, z, ry) {
  const dx = ry ? -1 : 0,
    dz = ry ? 0 : 1,
    u = x + dx * 1.08,
    w = z + dz * 1.08
  shade(x, 0.012, z, 0.29, 0.29, '#312145')
  turn(
    x,
    0,
    z,
    [
      [-0.05, 0.24, INK],
      [0.12, 0.22, BRONZE],
      [0.18, 0.2, GOLD],
      [0.46, 0.18, PLUM],
      [0.54, 0.145, GOLD],
      [0.6, 0.095, BRONZE],
      [2.35, 0.092, PLUM],
      [2.42, 0.125, GOLD],
      [2.48, 0.088, BRONZE],
      [4.16, 0.086, INK],
      [4.32, 0.135, PLUM],
      [4.42, 0, GOLD],
    ],
    8,
  )
  beam([x, 4.24, z], [u, 4.58, w], 0.075, PLUM)
  beam([x, 3.88, z], [x + dx * 0.56, 4.38, z + dz * 0.56], 0.038, BRONZE)
  sculptTube(
    [[x + dx * 0.14, 3.72, z + dz * 0.14], [x + dx * 0.42, 4.08, z + dz * 0.42], [x + dx * 0.74, 4.42, z + dz * 0.74]],
    0.026,
    GOLD,
    5,
    true,
  )
  // Bright frosted warm honey-amber globe + wide scalloped plum-and-coral hood with gold rim.
  turn(u, 4.39, w, [[-0.265, 0, GOLD], [-0.22, 0.135, '#ffd85a'], [-0.1, 0.255, '#fff4a3'], [0.1, 0.272, '#fffce0']], 10, fire)
  turn(
    u,
    4.39,
    w,
    [[0.085, 0, BRONZE], [0.085, 0.425, GOLD], [0.125, 0.44, BRONZE], [0.28, 0.275, PLUM], [0.34, 0.095, '#ff6d85'], [0.44, 0, GOLD]],
    10,
  )
}

export function planter(x, z) {
  box(x, QY * 0.5 + 0.2, z, 3.4, 0.75, 1.2, ST[2])
  box(x, QY * 0.5 + 0.62, z, 3.5, 0.12, 1.3, ST[4])
  box(x, QY * 0.5 + 0.54, z, 3.26, 0.08, 1.06, '#3a2e38')
  for (let i = 0; i < 16; i++) {
    const px = x + (R() - 0.5) * 2.84,
      pz = z + (R() - 0.5) * 0.82,
      h = 0.8 + R() * 1.4
    reed(px, pz, h, H(x), QY * 0.5 + 0.52, 0.35)
  }
}

export function crane(x, z) {
  // compact wharf davit at the west cargo bay, kept clear of the lighthouse sightline
  put('flute', x, QY + 0.42, z, 0.78, 0.88, 0.78, '#3b3358')
  beam([x, QY - 0.05, z], [x, 5.2, z], 0.26, CORAL)
  put('dome', x, 5.2, z, 0.46, 0.36, 0.46, CREAM)
  const tx = x + 2.8,
    ty = 5.9,
    tz = z + 3.2
  beam([x, 4.5, z], [tx, ty, tz], 0.15, CREAM)
  beam([x - 0.15, 5.0, z], [tx, ty, tz], 0.09, TIM[3])
  beam([tx, ty, tz], [tx, 2.9, tz], 0.03, '#241d38')
  put('band', tx, 2.8, tz, 0.28, 0.28, 2, AMB, Math.PI / 2, 0, 0, true)
  put('stone', tx, 2.65, tz, 0.18, 0.18, 0.18, CORAL)
  for (let i = -1; i <= 1; i += 2) beam([x + i * 0.7, QY - 0.05, z + 0.25], [x + 0.05, 4.7, z], 0.07, TIM[2])
}
