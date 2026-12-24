// The Underway's recesses and wayfinding: break rooms and parked carts in the niches, lift and stair portals, sector gates,
// "you are here" boards, tuggers, corner mirrors and benches.
import {F, grp, plate, bx} from './street-kit.mjs'
import {
  FACE,
  sec,
  tint,
  mix,
  INK,
  WARM,
  CREAM,
  JEWEL,
  Y0,
  STEEL,
  L0,
  YEL,
  PI,
  TIDE,
  WORKS,
  SPINE,
  CREW,
  SEED,
  NAVY,
  FL,
  D,
  SECS,
  PIPE,
} from './sectors-and-lanes.mjs'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {plant} from '../../core/planting.mjs'
import {hangPrints} from '../../merchandise/studio-prints.mjs'

// ---- Niches: break rooms with a water station, and wardrobe / prop carts parked in recesses ----------------------
let nicheN = 0

export function niche(q) {
  const {n, fx, a, b, t, id} = q,
    W = b - a,
    Dp = t === 'break' ? 3.1 : 2.6,
    mid = (a + b) / 2,
    ax = n === 'S' || n === 'N'
  const fr = F(...(ax ? [mid, fx] : [fx, mid]), FACE[n])
  const S = sec(...(ax ? [mid, fx + (n === 'S' ? 0.6 : -0.6)] : [fx + (n === 'W' ? 0.6 : -0.6), mid]))
  const body = tint(S),
    deep = mix(S.c, INK, 0.3),
    wood = '#c28b52',
    k = nicheN++
  grp('shellB')
  fr.b(0, 0.015, -Dp / 2, W, 0.03, Dp, t === 'break' ? '#b98a5e' : mix('#8d99a8', S.c, 0.2))
  fr.b(0, 2.05, -Dp + 0.06, W, 4.1, 0.12, body)
  for (const sd of [-1, 1]) fr.b(sd * (W / 2 - 0.06), 2.05, -Dp / 2, 0.12, 4.1, Dp, body)
  fr.b(0, 0.5, -Dp + 0.14, W - 0.2, 1.0, 0.05, '#2c3446')
  fr.b(0, 1.28, -Dp + 0.14, W - 0.2, 0.44, 0.05, S.c)
  for (const sd of [-1, 1]) {
    fr.b(sd * (W / 2 - 0.14), 0.5, -Dp / 2, 0.05, 1.0, Dp - 0.2, '#2c3446')
    fr.b(sd * (W / 2 - 0.14), 1.28, -Dp / 2, 0.05, 0.44, Dp - 0.2, S.c)
  }
  // jambs and header carry the sector's shape language over the opening
  for (const sd of [-1, 1]) {
    fr.b(sd * (W / 2 + 0.02), 1.45, 0.05, 0.28, 2.9, 0.36, deep)
    fr.b(sd * (W / 2 + 0.02), 1.45, 0.2, 0.06, 2.9, 0.06, WARM, true)
  }
  fr.b(0, 3.45, -0.02, W + 0.3, 1.3, 0.34, deep)
  fr.b(0, 2.82, 0.2, W + 0.1, 0.05, 0.05, WARM, true)
  const hw = Math.min(W * 0.62, 4.2)
  if (S.shape === 'round') {
    fr.k('half', 0, 2.95, 0.2, hw, 0.95, 0.05, S.c)
    fr.k('half', 0, 2.95, 0.23, hw * 0.78, 0.72, 0.05, mix(S.c, '#fff', 0.55))
  } else if (S.shape === 'pointed') {
    fr.k('tri', 0, 2.9, 0.2, hw, 1.05, 0.05, S.c)
    fr.k('tri', 0, 2.93, 0.23, hw * 0.74, 0.76, 0.05, mix(S.c, '#fff', 0.55))
  } else {
    fr.b(0, 3.2, 0.2, hw, 0.5, 0.05, S.c)
    fr.b(0, 3.25, 0.23, hw * 0.7, 0.36, 0.05, mix(S.c, '#fff', 0.55))
    fr.b(0, 3.62, 0.2, hw * 0.5, 0.3, 0.05, S.c)
  }
  plate(fr, (t === 'break' ? 'Break ' : 'Cart ') + id, 0, 3.5, 0.25, Math.min(W * 0.5, 2.6), 0.4, '#262042', WARM)
  fr.d(-hw / 2.3, 3.5, 0.25, 0.16, 0.04, S.c, true)
  fr.d(hw / 2.3, 3.5, 0.25, 0.16, 0.04, S.c, true)
  grp('lidB')
  fr.b(0, 3.98, -Dp / 2, W, 0.12, Dp, '#2b2433')
  fr.b(0, 3.9, -Dp / 2, W - 0.6, 0.03, Dp - 0.6, WARM, true)
  grp('shellB')
  const world = (u, v) => fr.loc(u, v)
  if (t === 'break') {
    // bench along the back wall, round table and stools, notice board, coat hooks
    for (const sd of [-1, 1]) {
      const u = sd * (W / 2 - 1.65) + 0
      fr.b(u, 0.46, -Dp + 0.4, 2.2, 0.08, 0.55, wood)
      fr.b(u, 0.26, -Dp + 0.4, 2.0, 0.24, 0.45, mix(S.c, INK, 0.1))
      fr.b(u, 0.98, -Dp + 0.14, 2.2, 0.5, 0.06, wood)
      fr.b(u, 0.98, -Dp + 0.18, 2.0, 0.38, 0.05, S.c)
    }
    fr.cyl(0, 0.38, -1.4, 0.07, 0.74, '#4a4f5c')
    fr.cyl(0, 0.76, -1.4, 0.5, 0.05, CREAM)
    for (const sd of [-1, 1]) {
      fr.cyl(sd * 0.85, 0.22, -1.4, 0.24, 0.44, S.c)
      fr.cyl(sd * 0.85, 0.45, -1.4, 0.26, 0.05, CREAM)
    }
    // water station: steel cooler, blue bottle, tap, drip tray, cup tube
    const wu = -W / 2 + 0.55
    fr.b(wu, 0.58, -1.0, 0.52, 1.16, 0.44, '#d6dee6')
    fr.b(wu, 1.1, -0.77, 0.4, 0.12, 0.03, '#2f78e6')
    fr.b(wu, 0.38, -0.77, 0.4, 0.05, 0.04, '#4a4f5c')
    fr.b(wu, 0.25, -0.77, 0.36, 0.04, 0.1, '#4a4f5c')
    fr.cyl(wu, 1.38, -1.0, 0.22, 0.46, '#9fdcff')
    fr.ball(wu, 1.62, -1.0, 0.22, '#9fdcff')
    fr.cyl(wu + 0.0, 0.96, -0.76, 0.025, 0.1, '#2f78e6')
    fr.cyl(wu + 0.34, 1.0, -1.0, 0.05, 0.4, '#fffaf0')
    plate(fr, 'Water', wu, 2.35, -0.5, 0.95, 0.3, '#1b4f9a', '#e8f6ff')
    fr.ball(wu + 0.7, 0.07, -0.75, 0.05, '#8fd3ff') // a puddle drip: someone was thirsty
    // notice board with pinned slips
    fr.b(0.9, 1.85, -Dp + 0.12, 1.4, 0.9, 0.04, '#8a6a45')
    fr.b(0.9, 1.85, -Dp + 0.14, 1.5, 1.0, 0.03, '#4a3a2a')
    for (let i = 0; i < 7; i++)
      fr.b(
        0.35 + 0.2 * (i % 4) + 0.07 * (i > 3),
        1.6 + 0.3 * Math.floor(i / 4) + 0.04 * (i % 3),
        -Dp + 0.16,
        0.15 + 0.03 * (i % 2),
        0.2,
        0.01,
        JEWEL[(i + k) % 7],
      )
    // coat hooks with a jacket, helmet and lunch bag
    fr.b(-0.95, 1.55, -Dp + 0.12, 1.2, 0.05, 0.06, '#2c3446')
    fr.b(-1.25, 1.2, -Dp + 0.17, 0.42, 0.7, 0.12, JEWEL[(k + 1) % 7])
    fr.b(-1.25, 1.2, -Dp + 0.2, 0.1, 0.5, 0.06, '#fff6dc')
    fr.k('dome', -0.75, 1.55, -Dp + 0.2, 0.2, 0.18, 0.2, '#ffc83a')
    fr.b(-0.6, 0.95, -Dp + 0.16, 0.2, 0.25, 0.1, '#ad73db')
    // vending cabinet with a lit window
    const snacks = []
    fr.b(W / 2 - 0.55, 0.95, -Dp + 0.45, 0.75, 1.9, 0.6, mix(S.c, INK, 0.35))
    fr.b(W / 2 - 0.55, 1.25, -Dp + 0.76, 0.5, 1.0, 0.02, '#ffe9b0', true)
    for (let i = 0; i < 4; i++)
      snacks.push({
        key: 'snack-' + ['krunkle', 'moonpuff', 'brinetwig', 'fizzwell'][(i + k) % 4],
        w: 0.2,
        h: 0.32,
        on: (a, b, o) => {
          const [X, Z] = fr.loc(W / 2 - 0.66 + 0.22 * (i % 2) + a, -Dp + 0.776 + o)
          return [X, ctx.D.levels.B + 1.02 + 0.4 * Math.floor(i / 2) + b, Z]
        },
      })
    hangPrints('shellB', 'Off Shift', snacks, {lit: true})
    // the story: a mascot head left on the bench beside a half-eaten lunch
    const hx = (k % 2 ? 1 : -1) * (W / 2 - 1.5)
    fr.ball(hx, 0.95, -Dp + 0.55, 0.3, '#7ad6c4')
    fr.ball(hx - 0.1, 1.02, -Dp + 0.54 + 0.27, 0.07, '#ffffff')
    fr.ball(hx + 0.1, 1.02, -Dp + 0.54 + 0.27, 0.07, '#ffffff')
    fr.ball(hx - 0.1, 1.02, -Dp + 0.54 + 0.33, 0.035, INK)
    fr.ball(hx + 0.1, 1.02, -Dp + 0.54 + 0.33, 0.035, INK)
    fr.ball(hx, 0.88, -Dp + 0.54 + 0.3, 0.05, '#ff7583')
    fr.cyl(hx - 0.14, 1.3, -Dp + 0.5, 0.012, 0.18, '#7ad6c4')
    fr.ball(hx - 0.14, 1.42, -Dp + 0.5, 0.04, '#ffb845', true)
    fr.b(hx + 0.55, 0.54, -Dp + 0.4, 0.3, 0.08, 0.22, '#f2d6a2')
    fr.b(hx + 0.55, 0.59, -Dp + 0.4, 0.22, 0.04, 0.16, '#ff7583')
    fr.cyl(hx + 0.95, 0.54, -Dp + 0.4, 0.06, 0.1, '#fff6dc')
    // plant in a pot and a pendant lamp
    const [px, pz] = world(-W / 2 + 0.45, -Dp + 0.5)
    fr.cyl(-W / 2 + 0.45, 0.25, -Dp + 0.5, 0.24, 0.5, '#6a4c3a')
    plant(px, Y0 + 0.5, pz, 0.5, k % 3)
    fr.cyl(0, 3.35, -1.4, 0.012, 1.3, '#444')
    fr.ball(0, 2.62, -1.4, 0.24, WARM, true)
  } else {
    cart(fr, W, Dp, S, k, id)
  }
}

// A wardrobe cart or a prop cart: rails of garments, hat shelf, spilled trim, a hand-lettered tag.
function cart(fr, W, Dp, S, k, id) {
  const prop = k % 2 === 1,
    v = -Dp / 2 - 0.15,
    L = Math.min(2.4, W - 1.0)
  fr.b(0, 0.33, v, L, 0.08, 0.9, prop ? '#4a6a5a' : '#5a4a68')
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      fr.wheel(sx * (L / 2 - 0.2), 0.1, v + sz * 0.34, 0.1, 0.06, INK)
      fr.b(sx * (L / 2 - 0.05), 0.9, v + sz * 0.4, 0.06, 1.15, 0.06, STEEL)
    }
  fr.b(0, 1.5, v + 0.4, L, 0.05, 0.05, STEEL)
  fr.b(0, 1.5, v - 0.4, L, 0.05, 0.05, STEEL)
  fr.b(0, 0.34 + 0.12, v, L - 0.1, 0.2, 0.8, mix(S.c, INK, 0.3))
  if (!prop) {
    for (let i = 0; i < 7; i++) {
      const u = -L / 2 + 0.3 + (i * (L - 0.6)) / 6
      fr.b(u, 1.05, v, 0.28, 0.95, 0.1, JEWEL[(i + k) % 7])
      fr.b(u, 0.65, v, 0.34, 0.3, 0.12, mix(JEWEL[(i + k) % 7], '#fff', 0.25))
      fr.k('tri', u, 1.52, v, 0.3, 0.14, 0.1, STEEL)
    }
    fr.b(0, 1.75, v, L, 0.05, 0.8, '#3a3050')
    for (let i = 0; i < 4; i++) {
      const u = -L / 2 + 0.4 + i * 0.55
      fr.k(i % 2 ? 'dome' : 'spire', u, 1.78, v, 0.25, 0.2, 0.25, JEWEL[(i + k + 2) % 7])
    }
    fr.b(0.0, 1.9, v, 0.1, 0.2, 0.1, '#ffd23a')
  } else {
    fr.ball(-L / 2 + 0.55, 1.2, v, 0.4, '#f4efe0')
    fr.ball(-L / 2 + 0.55, 1.2, v + 0.3, 0.2, '#ff8063')
    fr.ball(-L / 2 + 0.55, 1.2, v + 0.38, 0.1, INK)
    fr.cyl(-L / 2 + 0.55, 1.65, v, 0.02, 0.5, '#f4efe0')
    fr.ball(-L / 2 + 0.55, 1.9, v, 0.07, '#ffb845', true)
    fr.k('spire', 0.1, 1.05, v, 0.4, 0.9, 0.4, '#ffffff')
    fr.k('spire', 0.1, 1.52, v, 0.18, 0.2, 0.18, JEWEL[k % 7])
    fr.cyl(L / 2 - 0.7, 1.1, v, 0.15, 1.3, '#ad73db')
    fr.ball(L / 2 - 0.7, 1.85, v, 0.2, '#ffd23a', true)
    fr.cyl(L / 2 - 0.25, 0.9, v + 0.1, 0.07, 1.1, '#ff7583')
    fr.cyl(L / 2 - 0.25, 0.9, v - 0.15, 0.07, 1.0, '#39c6cb')
  }
  plate(fr, (prop ? 'Props ' : 'Wardrobe ') + id, 0, 2.25, -Dp + 0.2, 1.5, 0.34, '#262042', WARM)
  // hat stand and a bin of trim
  fr.cyl(-W / 2 + 0.55, 0.7, -Dp + 0.5, 0.025, 1.4, STEEL)
  for (let i = 0; i < 3; i++) fr.k(i % 2 ? 'dome' : 'spire', -W / 2 + 0.55, 1.0 + 0.18 * i, -Dp + 0.5, 0.16, 0.12, 0.16, JEWEL[(k + i) % 7])
  fr.b(W / 2 - 0.5, 0.22, -Dp + 0.5, 0.6, 0.44, 0.5, '#3d4a63')
  fr.ball(W / 2 - 0.5, 0.5, -Dp + 0.5, 0.26, JEWEL[(k + 3) % 7])
  fr.ball(W / 2 - 0.38, 0.52, -Dp + 0.4, 0.15, JEWEL[(k + 5) % 7])
}
// ---- Portals: every stair and lift landing reads as a lit station ---------------------------------------------------
export const PORTALS = [
  ['stair', -37.75, 9, 'N', 3.1, 'Stair ST-SW'],
  ['stair', 37.75, 9, 'N', 3.1, 'Stair ST-SE'],
  ['stair', -37.75, 52, 'N', 3.1, 'Stair ST-NW'],
  ['stair', 37.75, 52, 'N', 3.1, 'Stair ST-NE'],
  ['stair', 10.25, ctx.P.streets ? 75 : 71, 'S', 3.0, 'Stair ST-N2'],
  ['lift', -46.4, 16.5, 'S', 2.5, 'Lift WL-W'],
  ['lift', -42.25, 40.3, 'S', 2.9, 'Lift OPS0'],
  ['lift', -44.15, 47.2, 'W', 2.9, 'Lift OPS1'],
  ['lift', -36.6, 13, 'S', 2.4, 'Lift DW-SW'],
  ['lift', -33.4, 13, 'S', 2.7, 'Lift FL-SW'],
  ['lift', 33.4, 12, 'S', 2.7, 'Lift FL-SE'],
  ['lift', -12.1, 48, 'S', 2.7, 'Lift FL-NW'],
  ['lift', 18.1, 48, 'S', 2.7, 'Lift FL-NE'],
  ['lift', ...(ctx.P.streets ? [6.4, 78.2] : [10.1, 63]), 'S', 2.7, 'Lift FL-N'],
  ['lift', -50.1, 56.2, 'S', 2.7, 'Lift FL-DK0'],
  ['lift', -46.3, 56.2, 'S', 2.7, 'Lift FL-DK1'],
  ['lift', -61.3, 31, 'S', 2.7, 'Lift CREW'],
]

export function portal([kind, x, z, face, w, label]) {
  const fr = F(x, z, face),
    S = sec(...fr.loc(0, 1.2)),
    deep = mix(S.c, INK, 0.2)
  grp('shellB')
  fr.b(0, L0 + 0.02, 0.75, w + 0.9, 0.02, 1.2, mix('#f5e8c4', S.c, 0.12))
  fr.b(0, L0 + 0.04, 1.31, w + 0.9, 0.02, 0.12, YEL)
  for (const sd of [-1, 1]) {
    fr.b(sd * (w / 2 + 0.12), 1.55, 0.14, 0.3, 3.1, 0.36, deep)
    fr.b(sd * (w / 2 - 0.05), 1.55, 0.33, 0.05, 3.0, 0.04, WARM, true)
  }
  const pts = [],
    n = 8,
    r = w / 2 + 0.12
  for (let i = 0; i <= n; i++) {
    const t = (PI * i) / n,
      u = cos(t)
    pts.push([
      r * u,
      S.shape === 'pointed'
        ? 2.75 + 0.95 * Math.pow(1 - Math.abs(u), 0.7)
        : S.shape === 'round'
          ? 2.75 + 0.7 * sin(t)
          : 2.75 + (i > 0 && i < n ? 0.28 : 0),
    ])
  }
  for (let i = 0; i < n; i++) {
    const [u0, h0] = pts[i],
      [u1, h1] = pts[i + 1],
      ch = Math.hypot(u1 - u0, h1 - h0) + 0.03,
      ang = Math.atan2(h1 - h0, u1 - u0)
    fr.k('box', (u0 + u1) / 2, (h0 + h1) / 2, 0.16, ch, 0.26, 0.34, deep, false, 0, ang)
    fr.k('box', (u0 + u1) / 2, (h0 + h1) / 2 - 0.04, 0.34, ch, 0.07, 0.04, WARM, true, 0, ang)
  }
  if (kind === 'stair') {
    fr.b(0, 1.4, 0.3, w - 0.1, 2.8, 0.04, '#0f1b22')
    fr.k('half', 0, 2.78, 0.3, w - 0.1, 0.78, 0.04, '#0f1b22')
    for (let j = 0; j < 7; j++) fr.b(0, 0.45 + j * 0.36, 0.33, (w - 0.5) * (1 - 0.04 * j), 0.05, 0.02, j % 2 ? WARM : '#ffffff', true)
    fr.b(0, 1.4, 0.33, 0.06, 2.5, 0.02, mix(S.c, '#fff', 0.35), true)
  } else {
    fr.b(w / 2 - 0.2, 1.2, 0.36, 0.14, 0.26, 0.05, '#fff6dc', true)
    fr.b(w / 2 - 0.2, 1.45, 0.36, 0.14, 0.05, 0.06, S.c, true)
  }
  plate(fr, label, 0, 3.86, 0.36, Math.min(w + 0.4, 3.2), 0.34, '#232038', WARM)
  grp('lidB')
  fr.b(0, 3.78, 0.7, w + 1.3, 0.07, 1.1, deep)
  fr.b(0, 3.73, 0.7, w + 0.9, 0.03, 0.9, WARM, true)
  grp('shellB')
}
export const BOARDS = [
  [-47.85, 14.5, 'E', -43, 13],
  [-69.85, 21, 'E', -66, 25.5],
  [-28.1, 34, 'W', -33, 34.3, true],
  [-52.85, 60, 'E', -46, 53],
  [2.5, 9.1, 'N', 0, 10.5],
  [1, 56.85, 'S', 0, 53.5],
  [39.85, 14.5, 'W', 37, 10.5],
  [39.85, 51, 'W', 37, 53.3],
  [13.85, 67.5, 'W', 11, 66],
]
// ---- Sector gates: a split beam where one street hands over to the next -----------------------------------------
const streetAt = (S, x, z) => (S === TIDE && x >= 0 ? 'Orchard Row' : S === WORKS && x >= 0 ? 'Clock Lane' : S.street)
export const GATES = [
  ['z', 0, 13.5, 8.8, TIDE, TIDE, 'Tide Way', 'Orchard Row'],
  ['z', 0, 52, 9.6, WORKS, WORKS, 'Works Walk', 'Clock Lane'],
  ['z', -38.45, 13.5, 8.8, SPINE, TIDE, null, null, [1.0, 4.25]],
  ['z', -35.4, 54.2, 5.4, SPINE, WORKS],
  ['z', -48.5, 23.6, 12.4, CREW, SPINE],
  ['x', 11, 57.7, 5.9, WORKS, SEED],
]

export function gate([axis, x, z, len, before, after, sb, sa, pillars]) {
  const half = len / 2,
    along = t => (axis === 'z' ? [x, z + t] : [x + t, z])
  grp('shellB')
  for (const off of pillars ?? [-(half - 0.15), half - 0.15]) {
    const [px, pz] = along(off)
    bx(px - 0.15, px + 0.15, pz - 0.15, pz + 0.15, 0, 3.95, mix('#d9d2c0', '#2c3446', 0.5))
    bx(px - 0.2, px + 0.2, pz - 0.2, pz + 0.2, 0, 0.2, '#2c3446')
  }
  grp('lidB')
  const c1 = mix(after.c, '#fff', before === after ? 0.25 : 0)
  if (axis === 'z') {
    bx(x - 0.17, x, z - half, z + half, 3.3, 3.95, c1)
    bx(x, x + 0.17, z - half, z + half, 3.3, 3.95, before.c)
  } else {
    bx(x - half, x + half, z - 0.17, z, 3.3, 3.95, after.c)
    bx(x - half, x + half, z, z + 0.17, 3.3, 3.95, before.c)
  }
  // west (or south) face is read by people entering `after`; east (or north) face by people entering `before`
  const faces =
    axis === 'z'
      ? [[F(x - 0.18, z, 'W'), after, sa], [F(x + 0.18, z, 'E'), before, sb]]
      : [[F(x, z - 0.18, 'S'), after, sa], [F(x, z + 0.18, 'N'), before, sb]]
  for (const [fr, S, st] of faces) {
    plate(fr, String(S.n), 0, 3.62, 0, 0.56, 0.56, NAVY, S.c, S.shape)
    plate(fr, st ?? S.street, 1.5, 3.62, 0, 2.0, 0.4, mix(S.c, INK, 0.55), CREAM)
    plate(fr, S.name, -1.5, 3.62, 0, 1.8, 0.4, S.c, mix(S.c, '#fff', 0.97))
  }
  grp('shellB')
}
// ---- "You are here" boards: the Underway in sector colours, red pin, pipe colour key --------------------------------
const MX = -15,
  MZ = 41
const MAPR = FL.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3])

export function board(x, z, face, hx, hz, big = false) {
  const fr = F(x, z, face),
    sc = (big ? 1.5 : 1) * 0.0158,
    S = sec(hx, hz),
    k = big ? 1.5 : 1
  const m = (px, pz) => [(px - MX) * sc, 1.95 + 0.0 * k + (pz - MZ) * sc]
  grp('shellB')
  const W = 2.2 * k,
    H = 2.2 * k
  fr.b(0, 1.95, 0.26, W + 0.1, H + 0.1, 0.05, S.c)
  fr.b(0, 1.95, 0.29, W, H, 0.05, '#1b2036')
  const v = 0.33
  MAPR.forEach(([a, b, w, d], i) => {
    const [u0, h0] = m(a, b),
      cx = a + w / 2,
      cz = b + d / 2,
      col = sec(cx, cz)
    const plant = cx > -38 && cx < -8 && cz > 18 && cz < 28
    fr.b(u0 + (w * sc) / 2, h0 + (d * sc) / 2, v + i * 0.0006, w * sc, d * sc, 0.01, plant ? '#7d8aa0' : mix(col.c, '#20263a', 0.1))
  })
  for (const it of D.items)
    if (it.l === 'B' && it.solid && (it.k === 'lift' || it.k === 'stair')) {
      const [a, b, w, d] = it.b,
        [u, h] = m(a + w / 2, b + d / 2),
        z2 = 0.02 + (it.k === 'stair' ? 0.01 : 0)
      fr.b(u, h, v + 0.012, Math.max(w * sc, 0.05), Math.max(d * sc, 0.05), 0.01, it.k === 'stair' ? '#ffffff' : '#ffd23a')
    }
  const [pu, ph] = m(hx, hz)
  fr.d(pu, ph, v + 0.02, 0.1 * k, 0.01, '#ffffff', true)
  fr.d(pu, ph, v + 0.03, 0.065 * k, 0.01, '#ff3b3b', true)
  fr.cyl(pu, ph, v + 0.04, 0.02, 0.02, '#fff', true)
  plate(fr, 'You are here', 0, 1.95 + 1.0 * k, 0.34, W * 0.8, 0.22 * k, S.c, '#fff6e0')
  SECS.forEach((s2, i) => {
    plate(fr, String(s2.n), (-2.5 + i) * 0.2 * k * 1.05, 1.95 - 0.98 * k, 0.34, 0.18 * k, 0.18 * k, '#1b2036', s2.c, s2.shape)
  })
  Object.values(PIPE).forEach((c, i) => fr.b(0.45 * k + i * 0.075 * k, 1.95 - 0.98 * k, 0.34, 0.06 * k, 0.2 * k, 0.01, c))
  plate(fr, streetAt(S, hx, hz), 0, 1.95 - 0.78 * k, 0.34, W * 0.8, 0.2 * k, mix(S.c, INK, 0.4), CREAM)
}

// ---- Electric tuggers pulling tote trains ----------------------------------------------------------------------------
export function tugger(x, z, dir, cars = 3, body = '#ffcc33', k = 0) {
  const f = F(x, z, dir)
  f.b(0, 0.3, 0, 0.86, 0.2, 1.6, '#2a3040')
  f.b(0, 0.6, 0.42, 0.84, 0.5, 0.72, body)
  f.b(0, 0.9, 0.3, 0.8, 0.06, 0.5, mix(body, '#fff', 0.2))
  for (const sd of [-1, 1]) f.b(sd * 0.28, 0.62, 0.8, 0.14, 0.1, 0.03, WARM, true)
  f.b(0, 0.56, -0.3, 0.7, 0.08, 0.6, body)
  f.b(0, 0.76, -0.4, 0.5, 0.12, 0.4, '#444b5e')
  f.b(0, 1.0, -0.62, 0.5, 0.4, 0.08, '#444b5e')
  f.b(0, 1.05, 0.1, 0.04, 0.4, 0.04, INK)
  f.b(0, 1.22, 0.06, 0.3, 0.03, 0.03, INK)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      f.b(sx * 0.38, 1.35, sz * 0.55 - 0.05, 0.05, 1.0, 0.05, '#666f86')
      f.wheel(sx * 0.44, 0.17, sz * 0.5, 0.17, 0.1, INK)
    }
  f.b(0, 1.76, -0.05, 0.94, 0.06, 1.25, mix(body, INK, 0.15))
  f.ball(0, 1.86, -0.05, 0.07, '#ffb340', true)
  for (const sd of [-1, 1]) f.b(sd * 0.3, 0.45, -0.82, 0.1, 0.08, 0.03, '#ff4040', true)
  for (let i = 0; i < cars; i++) {
    const v0 = -1.45 - i * 1.45
    f.b(0, 0.28, v0, 0.8, 0.08, 1.15, '#3d4a63')
    f.b(0, 0.33, v0 + 0.7, 0.05, 0.05, 0.55, STEEL)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) f.wheel(sx * 0.4, 0.12, v0 + sz * 0.42, 0.12, 0.07, INK)
    const c1 = JEWEL[(i + k) % 7],
      c2 = JEWEL[(i + k + 3) % 7]
    f.b(0, 0.5, v0, 0.62, 0.3, 0.92, c1)
    f.b(0, 0.67, v0, 0.66, 0.05, 0.96, mix(c1, '#000', 0.3))
    if ((i + k) % 3) (f.b(0, 0.88, v0, 0.62, 0.3, 0.92, c2), f.b(0, 1.05, v0, 0.66, 0.05, 0.96, mix(c2, '#000', 0.3)))
    // Grab bars on both long sides of each tote, on short stubs, so a hand has somewhere to go (inside the .8 m wagon width)
    for (const sd of [-1, 1])
      for (const [h, top] of (i + k) % 3
        ? [[0.5, 0.31], [0.88, 0.31]]
        : [[0.5, 0.31]]) {
        f.b(sd * 0.355, h + 0.02, v0, 0.03, 0.04, 0.5, STEEL)
        for (const sz of [-1, 1]) f.b(sd * 0.325, h + 0.02, v0 + sz * 0.2, 0.03, 0.04, 0.04, STEEL)
      }
  }
}

export function mirror(x, z, h = 2.55, r = 0.3) {
  grp('shellB')
  ctx.beam([x, Y0, z], [x, Y0 + h, z], 0.04, '#3a4256')
  const spine = x >= -48 && x <= -38 && z > 22 && z < 43
  ctx.put(spine ? 'round' : 'seed', x, Y0 + h + 0.1, z, r, r, r, '#cfeaf4')
  ctx.put('post', x, Y0 + h - 0.2, z, 0.07, 0.08, 0.07, YEL)
}
const wood = '#c28b52'

export function bench(x0, x1, z0, z1, S, faceN = true) {
  const long = x1 - x0 > z1 - z0
  bx(x0, x1, z0, z1, 0.22, 0.3, wood)
  const back = faceN ? [x0, x1, z0, z0 + 0.07] : [x0, x1, z1 - 0.07, z1]
  bx(back[0], back[1], back[2], back[3], 0.3, 0.8, mix(S.c, INK, 0.1))
  for (const [a, b] of long
    ? [[x0 + 0.15, z0 + 0.1], [x1 - 0.15, z0 + 0.1]]
    : [[x0 + 0.1, z0 + 0.15], [x0 + 0.1, z1 - 0.15]])
    bx(a - 0.05, a + 0.05, b - 0.05, b + 0.05, 0, 0.22, '#444b5e')
}
