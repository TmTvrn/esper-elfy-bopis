// Walls of the Underway with their sector stripes and pilasters, and the floor: tugger and walking lanes, kerbs, bollards
// and crossings.
import {
  FL,
  inFl,
  NICHES,
  sec,
  tint,
  mix,
  INK,
  TOP,
  CREAM,
  YEL,
  Y0,
  PI,
  L0,
  TUG,
  GRAPH,
  PED,
  D,
  SPINE,
  CREW,
  SEED,
  SOUTH_ISLAND,
} from './sectors-and-lanes.mjs'
import {grp, bx} from './street-kit.mjs'
import {ctx, cos, sin} from '../../core/scene-context.mjs'

function edges() {
  const raw = []
  for (const [a, b, w, d] of FL)
    for (const [n, fx, s, e] of [['S', b, a, a + w], ['N', b + d, a, a + w], ['W', a, b, b + d], ['E', a + w, b, b + d]]) {
      const nx = n === 'E' ? 1 : n === 'W' ? -1 : 0,
        nz = n === 'N' ? 1 : n === 'S' ? -1 : 0
      let run = null
      for (let t = s; t < e - 1e-9; t += 0.25) {
        const m = Math.min(t + 0.25, e),
          mid = (t + m) / 2
        if (!inFl(nx ? fx + nx * 0.05 : mid, nz ? fx + nz * 0.05 : mid)) {
          if (run && Math.abs(run[3] - t) < 1e-9) run[3] = m
          else raw.push((run = [n, fx, t, m]))
        }
      }
    }
  raw.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1] || p[2] - q[2]))
  const out = []
  for (const r of raw) {
    const l = out[out.length - 1]
    if (l && l[0] === r[0] && l[1] === r[1] && r[2] <= l[3] + 1e-9) l[3] = Math.max(l[3], r[3])
    else out.push(r.slice())
  }
  return out
}
export const EDGES = edges()

// Intervals of one edge not given to niches, split wherever the sector changes.
export function runs(n, fx, s, e) {
  const gaps = NICHES.filter(q => q.n === n && q.fx === fx)
  const along = t => n === 'S' || n === 'N'
  const sg = n === 'S' || n === 'W' ? 0.3 : -0.3
  const at = t => {
    const [x, z] = along() ? [t, fx + sg] : [fx + sg, t]
    return sec(x, z)
  }
  const out = []
  let a = null,
    sc = null
  for (let t = s; t < e - 1e-9; t += 0.25) {
    const m = Math.min(t + 0.25, e),
      mid = (t + m) / 2
    const gap = gaps.some(q => mid > q.a && mid < q.b),
      c = at(mid)
    if (gap || (a !== null && c !== sc)) {
      if (a !== null) {
        out.push([a, t, sc])
        a = null
      }
    }
    if (!gap && a === null) {
      a = t
      sc = c
    }
  }
  if (a !== null) out.push([a, e, sc])
  return out
}

// ---- Walls: two-tone dado, sector stripe, pilasters in the sector's shape language ------------------------------
export function walls() {
  grp('shellB')
  for (const [n, fx, s, e] of EDGES) {
    const ax = n === 'S' || n === 'N',
      sg = n === 'S' || n === 'W' ? 1 : -1
    // wall box with inset i0..i1 from the boundary
    const W = (a, b, i0, i1, h0, h1, c, lit = false) => {
      const p0 = fx + sg * i0,
        p1 = fx + sg * i1
      if (ax) bx(a, b, Math.min(p0, p1), Math.max(p0, p1), h0, h1, c, lit)
      else bx(Math.min(p0, p1), Math.max(p0, p1), a, b, h0, h1, c, lit)
    }
    for (const [a, b, S] of runs(n, fx, s, e)) {
      if (b - a < 0.2) continue
      const body = tint(S),
        deep = mix(S.c, INK, 0.25)
      W(a, b, 0, 0.14, 0, TOP, body)
      W(a, b, 0, 0.2, 0, 0.95, '#2c3446')
      W(a, b, 0, 0.17, 1.06, 1.5, S.c) // sector stripe at hand height
      W(a, b, 0, 0.16, 1.56, 1.6, CREAM)
      W(a, b, 0, 0.17, 3.12, 3.3, deep) // frieze under the vault springing
      W(a, b, 0, 0.3, 3.92, TOP, '#222a3c') // cornice
      W(a, b, 0.2, 0.33, 0.34, 0.46, YEL) // bumper rail
      W(a, b, 0.2, 0.3, 0.66, 0.76, '#1d2230')
      // pilasters every 6 m
      for (let t = Math.ceil(a / 6) * 6 + (ax ? 0 : 3); t < b - 0.3; t += 6) {
        if (
          t < a + 0.4 ||
          (ctx.P.streets &&
            ((n === 'S' && ((fx === 47 && (t === -18 || t === 6)) || (fx === 11 && t === -42))) ||
              (n === 'W' && fx === 8 && (t === 63 || t === 69)) ||
              (n === 'N' && fx === 57 && t === 30)))
        )
          continue // lost property, the crew's wall and their large pictures hang here
        if (S.shape === 'round')
          for (const [h, r] of [[1.95, 0.3]])
            ctx.put('post', ...(ax ? [t, Y0 + h, fx + sg * 0.2] : [fx + sg * 0.2, Y0 + h, t]), r, 3.9, r, mix(body, S.c, 0.35))
        else W(t - 0.3, t + 0.3, 0, 0.3, 0, 3.9, mix(body, S.c, 0.3))
        W(t - 0.42, t + 0.42, 0, 0.38, 3.5, 3.9, S.c)
        if (S.shape === 'pointed')
          ctx.put(
            'tri',
            ...(ax ? [t, Y0 + 3.9 + 0.0, fx + sg * 0.2] : [fx + sg * 0.2, Y0 + 3.9, t]),
            0.8,
            0.2,
            0.3,
            deep,
            0,
            ax ? 0 : PI / 2,
          )
      }
    }
  }
}
// ---- Floors: tugger lane, walking lane, kerbs, bollards, sector stripes and thresholds ---------------------------
export const CURBS = [
  [-35.5, 35.5, 54.8, 55.2],
  ...(ctx.P.streets
    ? [[-35.5, -10.4, 51.45, 51.8], [-7.2, 19.8, 51.45, 51.8], [23, 35.5, 51.45, 51.8]]
    : [[-35.5, 35.5, 51.45, 51.8]]),
  [-70, -48.7, 27.05, 27.75],
  [-41.6, -41.4, 16.4, 35.8],
  [-44.95, -44.78, 41.0, 51.4],
]
const ZEBRA = [[-37.6, -35.6, 9, 12, 'x'], [35.8, 37.8, 9, 12, 'x'], [-39.6, -36.6, 52.05, 54.8, 'x'], [11.85, 13.85, 55.2, 57, 'z']]
const hit = (r, x, z, m = 0) => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m

// Visible stretches of one side of a lane rectangle: skip where another lane takes the edge.
function side(r, which, others, wd, hA, hB, col) {
  const [x0, x1, z0, z1] = r,
    alongX = which === 'S' || which === 'N'
  const lo = alongX ? x0 : z0,
    hi = alongX ? x1 : z1
  const fx = which === 'S' ? z0 : which === 'N' ? z1 : which === 'W' ? x0 : x1
  const outSg = which === 'S' || which === 'W' ? -1 : 1
  let a = null
  for (let t = lo; t <= hi + 1e-9; t += 0.25) {
    const [px, pz] = alongX ? [Math.min(t, hi - 0.01), fx + outSg * 0.15] : [fx + outSg * 0.15, Math.min(t, hi - 0.01)]
    const blocked = t > hi - 1e-9 || others.some(o => o !== r && hit(o, px, pz))
    if (!blocked && a === null) a = t
    if ((blocked || t >= hi - 1e-9) && a !== null) {
      const e = Math.min(t, hi)
      if (e - a > 0.3) {
        const q = outSg > 0 ? fx - wd - 0.03 : fx + 0.03
        alongX ? bx(a, e, q, q + wd, hA, hB, col) : bx(q, q + wd, a, e, hA, hB, col)
      }
      a = null
    }
  }
}

function bollard(x, z, S, tall = 1, h0 = 0) {
  ctx.put('post', x, Y0 + h0 + 0.5 * tall, z, 0.085, 1 * tall, 0.085, mix(S.c, INK, 0.15))
  ctx.put('post', x, Y0 + h0 + 0.8 * tall, z, 0.092, 0.14, 0.092, '#f7f2e4')
  // The west Tide island uses the flanged octagonal castings in tide-way.mjs.
  if ((x !== -41.5 || z < 24) && !(x < 0 && x > -32 && (z === 12.51 || z === 15.84)))
    ctx.put('seed', x, Y0 + h0 + 1.02 * tall, z, 0.09, 0.05, 0.09, YEL, 0, 0, 0, true)
}

function cutZebra([x0, x1, z0, z1], long) {
  let out = [[long ? x0 : z0, long ? x1 : z1]]
  for (const [a, b, c, d] of ZEBRA) {
    const [lo, hi, on] = long ? [a, b, c <= z1 && d >= z0] : [c, d, a <= x1 && b >= x0]
    if (!on) continue
    out = out.flatMap(([s, e]) =>
      e <= lo || s >= hi
        ? [[s, e]]
        : [[s, lo], [hi, e]].filter(q => q[1] - q[0] > 0.3),
    )
  }
  return out
}

export function lanes() {
  grp('shellB')
  const H = L0
  // Mask straight centre dashes where +4 mm turning-clearance chevrons occupy the junction asphalt.
  const turnMasked = (mx, mz) =>
    (mx > -48.1 && mx < -37.9 && mz > 8.9 && mz < 17.2) ||
    (mx > -51.2 && mx < -41.4 && mz > 23.8 && mz < 44.5) ||
    (mx > -48.1 && mx < -39.8 && mz > 49.2 && mz < 55.0)
  for (const r of TUG) {
    const [x0, x1, z0, z1] = r
    bx(x0, x1, z0, z1, H, H + 0.012, GRAPH)
    for (const w of ['S', 'N', 'W', 'E']) side(r, w, TUG, 0.12, H + 0.012, H + 0.024, YEL)
    if (x1 - x0 > z1 - z0) {
      if (z1 - z0 > 2.5)
        for (let t = x0 + 0.8; t < x1 - 1; t += 2.4)
          if (!turnMasked(t + 0.55, (z0 + z1) / 2)) bx(t, t + 1.1, (z0 + z1) / 2 - 0.04, (z0 + z1) / 2 + 0.04, H + 0.012, H + 0.022, CREAM)
    } else if (x1 - x0 > 2.5)
      for (let t = z0 + 0.8; t < z1 - 1; t += 2.4)
        if (!turnMasked((x0 + x1) / 2, t + 0.55)) bx((x0 + x1) / 2 - 0.04, (x0 + x1) / 2 + 0.04, t, t + 1.1, H + 0.012, H + 0.022, CREAM)
  }
  for (const r of PED) {
    const [x0, x1, z0, z1] = r,
      S = sec((x0 + x1) / 2, (z0 + z1) / 2),
      long = x1 - x0 > z1 - z0
    bx(x0, x1, z0, z1, H, H + 0.012, mix('#d9dde0', S.c, 0.22))
    if (Math.min(x1 - x0, z1 - z0) > 1) {
      if (long) {
        bx(x0, x1, z0 + 0.04, z0 + 0.18, H + 0.012, H + 0.026, S.c)
        bx(x0, x1, z1 - 0.18, z1 - 0.04, H + 0.012, H + 0.026, S.c)
      } else {
        bx(x0 + 0.04, x0 + 0.18, z0, z1, H + 0.012, H + 0.026, S.c)
        bx(x1 - 0.18, x1 - 0.04, z0, z1, H + 0.012, H + 0.026, S.c)
      }
    }
    const L = long ? x1 - x0 : z1 - z0
    for (let t = 3.5; t < L - 1; t += 7) {
      for (const sd of [-1, 1]) {
        const [px, pz] = long
          ? [x0 + t + (sd > 0 ? 0.35 : 0), (z0 + z1) / 2 + sd * 0.26]
          : [(x0 + x1) / 2 + sd * 0.26, z0 + t + (sd > 0 ? 0.35 : 0)]
        // The plaza stretch has flush low-poly prints in shiftChange().
        if (Math.min(x1 - x0, z1 - z0) < 1 || (x0 === -41.4 && pz > 22)) continue
        ctx.put('seed', px, Y0 + H + 0.03, pz, 0.11, 0.012, 0.16, S.c, 0, long ? PI / 2 : 0)
        for (const j of [-1, 0, 1]) {
          const [tx, tz] = long ? [px + 0.2, pz + j * 0.07] : [px + j * 0.07, pz + 0.2]
          ctx.put('seed', tx, Y0 + H + 0.03, tz, 0.035, 0.012, 0.04, S.c)
        }
      }
    }
  }
  // the plan's sector stripes, drawn bolder in the sector colour
  for (const i of D.items)
    if (i.l === 'B' && i.k === 'stripe') {
      const [x, z, w, d] = i.b,
        S = sec(x + w / 2, z + d / 2)
      bx(x, x + w, z - 0.08, z + d + 0.08, H, H + 0.03, S.c)
    }
  // ---- Crisp +4 mm proud turning-clearance markings (top at H+0.016, zero z-fighting on H+0.012 asphalt) ----
  const MK_Y = Y0 + H + 0.014,
    MK_T = 0.004
  const dashLine = (x0, z0, x1, z1, step = 0.85, fill = 0.58, w = 0.1, col = YEL) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz),
      ang = Math.atan2(dz, dx)
    for (let s = 0; s < len - 0.12; s += step) {
      const l = Math.min(step * fill, len - s),
        m = s + l / 2
      ctx.put('box', x0 + (dx / len) * m, MK_Y, z0 + (dz / len) * m, l, MK_T, w, col, 0, ang, 0)
    }
  }
  const arcDash = (cx, cz, r, a0, a1, n, w = 0.1, col = YEL) => {
    for (let i = 0; i < n; i++) {
      const s = a0 + ((a1 - a0) * (i + 0.16)) / n,
        e = a0 + ((a1 - a0) * (i + 0.84)) / n,
        m = (s + e) / 2
      const L = 2 * r * Math.sin(Math.abs(e - s) / 2),
        tan = m + (a1 > a0 ? PI / 2 : -PI / 2)
      ctx.put('box', cx + r * cos(m), MK_Y, cz + r * sin(m), L, MK_T, w, col, 0, tan, 0)
    }
  }
  // Split-nose V-chevron: two non-overlapping arms so zero coplanar faces ever z-fight.
  const chevron = (x, z, ang, span = 1.08, w = 0.13, col = CREAM) => {
    const L = span * 0.54,
      off = L / 2 + w * 0.48
    for (const sd of [-1, 1]) {
      const arm = ang + sd * (PI - 0.66)
      ctx.put('box', x + cos(arm) * off, MK_Y, z + sin(arm) * off, L, MK_T, w, col, 0, arm, 0)
    }
  }
  // 1) Spine Street x Utilidor Plaza S-jog (reads clearly from bohUnderwayJunction beside both tucked parking bays)
  dashLine(-44.25, 27.5, -44.25, 35.4, 0.85, 0.58, 0.1, YEL)
  dashLine(-41.95, 27.5, -41.95, 35.4, 0.85, 0.58, 0.1, YEL)
  arcDash(-44.8, 35.8, 2.85, 0.05, 1.32, 6, 0.1, YEL)
  arcDash(-44.6, 40.9, 2.95, PI + 0.05, PI + 1.15, 6, 0.1, YEL)
  dashLine(-44.25, 35.6, -45.55, 37.8, 0.7, 0.56, 0.1, YEL)
  dashLine(-44.05, 38.65, -45.25, 40.8, 0.7, 0.56, 0.1, YEL)
  dashLine(-45.25, 41.2, -45.25, 43.8, 0.8, 0.56, 0.1, YEL)
  dashLine(-47.55, 41.2, -47.55, 43.8, 0.8, 0.56, 0.1, YEL)
  for (const [x, z, a] of [
    [-43.1, 28.0, PI / 2],
    [-43.1, 30.2, PI / 2],
    [-43.1, 32.4, PI / 2],
    [-43.1, 34.6, PI / 2],
    [-43.35, 36.4, 2.05],
    [-44.55, 37.9, 2.25],
    [-45.85, 39.3, 1.95],
    [-46.4, 41.4, PI / 2],
    [-46.4, 43.3, PI / 2],
  ])
    chevron(x, z, a, 1.08, 0.13, CREAM)
  // Clean pedestrian crossing bars along the north Plaza threshold (clear of S-curve chevrons, kerb and Crew desk)
  for (let t = -43.7; t < -41.6; t += 0.55) bx(t, t + 0.26, 39.15, 39.78, H + 0.012, H + 0.016, CREAM)
  // 2) Spine Street x Tide Way SW 90-degree turning envelope (keeps clear of ST-SW portal pad z<=10.37 and ZEBRA[0])
  arcDash(-41.0, 14.5, 3.25, PI + 0.05, 1.5 * PI - 0.05, 7, 0.1, YEL)
  arcDash(-41.0, 14.5, 0.95, PI + 0.05, 1.5 * PI - 0.05, 4, 0.1, YEL)
  dashLine(-40.6, 13.45, -38.3, 12.15, 0.65, 0.56, 0.1, YEL)
  dashLine(-40.6, 11.25, -38.2, 10.6, 0.65, 0.56, 0.1, YEL)
  for (const [x, z, a] of [[-43.1, 15.8, -PI / 2], [-42.75, 13.3, -0.95], [-41.2, 12.15, -0.3], [-39.0, 11.45, 0], [-34.2, 11.15, 0]])
    chevron(x, z, a, 1.02, 0.12, CREAM)
  // 3) Spine Street x Crew Row West T-turn
  dashLine(-50.6, 24.35, -44.55, 24.35, 0.85, 0.58, 0.1, YEL)
  dashLine(-50.6, 26.65, -44.55, 26.65, 0.85, 0.58, 0.1, YEL)
  for (const [x, z, a] of [[-49.6, 25.5, 0], [-47.4, 25.5, 0], [-45.2, 25.5, 0], [-43.1, 26.2, PI / 2]])
    chevron(x, z, a, 1.02, 0.12, CREAM)
  // 4) Tide Way passing & recessed cart-bay pullout envelope (reads clearly from roomUnder and bohUnderway)
  for (const x of [-32, -28, -24, -14.5, -10.5, -6.5, -2.5, 1.5, 5.5, 9.5, 13.5]) chevron(x, 11.2, PI, 0.78, 0.11, CREAM)
  for (const x of [-29.8, -27.0, -16.5, -6.5, -2.5, 2.5, 6.5, 10.5, 14.5]) chevron(x, 9.8, 0, 0.78, 0.11, CREAM)
  for (const [a, b] of [[-31, -26], [-9, -4], [20, 25]]) {
    dashLine(a + 0.28, 9.26, b - 0.28, 9.26, 0.72, 0.6, 0.09, YEL)
    ctx.put('box', a + 0.08, MK_Y, 9.44, 0.24, MK_T, 0.09, YEL, 0, PI / 4, 0)
    ctx.put('box', b - 0.08, MK_Y, 9.44, 0.24, MK_T, 0.09, YEL, 0, -PI / 4, 0)
  }
  // 5) Spine North x Works Walk / Dock Lobby NW turning envelope (west of ZEBRA[2])
  arcDash(-44.8, 51.7, 2.75, PI - 0.05, PI / 2 + 0.05, 6, 0.1, YEL)
  arcDash(-44.8, 51.7, 0.55, PI - 0.05, PI / 2 + 0.05, 3, 0.09, YEL)
  for (const [x, z, a] of [[-46.4, 50.6, PI / 2], [-46.0, 52.7, 0.85], [-44.0, 53.4, 0], [-41.5, 53.4, 0]])
    chevron(x, z, a, 1.02, 0.12, CREAM)
  // ---- Dedicated recessed parking & charging bays off the active Spine turning corridor ----
  function chargeBay(x0, x1, z0, z1, open, S, bx0, bz0) {
    bx(x0, x1, z0, z1, 0.082, H + 0.012, '#343c4c')
    const w = 0.09,
      i = 0.03
    if (open !== 'W') bx(x0 + i, x0 + i + w, z0 + i, z1 - i, H + 0.012, H + 0.016, YEL)
    if (open !== 'E') bx(x1 - i - w, x1 - i, z0 + i, z1 - i, H + 0.012, H + 0.016, YEL)
    const sx0 = open === 'W' ? x0 + i : x0 + i + w + 0.02,
      sx1 = open === 'E' ? x1 - i : x1 - i - w - 0.02
    if (open !== 'S') bx(sx0, sx1, z0 + i, z0 + i + w, H + 0.012, H + 0.016, YEL)
    if (open !== 'N') bx(sx0, sx1, z1 - i - w, z1 - i, H + 0.012, H + 0.016, YEL)
    // Open-entry dashed threshold and sector-colour bay corner ticks (+4 mm proud, non-overlapping)
    if (open === 'E') dashLine(x1 - i - w / 2, z0 + 0.35, x1 - i - w / 2, z1 - 0.35, 1.05, 0.62, w, YEL)
    if (open === 'W') dashLine(x0 + i + w / 2, z0 + 0.22, x0 + i + w / 2, z1 - 0.22, 0.62, 0.62, w, YEL)
    const tx0 = open === 'W' ? sx0 + 0.16 : sx0 + 0.08
    for (const tz of [z0 + 0.24, z1 - 0.24]) bx(tx0, tx0 + 0.46, tz - 0.04, tz + 0.04, H + 0.012, H + 0.016, S.c)
    // Charging bollard tucked cleanly inside the bay corner
    bx(bx0 - 0.12, bx0 + 0.12, bz0 - 0.12, bz0 + 0.12, 0, 1.05, '#2c3446')
    bx(bx0 - 0.1, bx0 + 0.1, bz0 - 0.14, bz0 - 0.1, 0.58, 0.94, '#6df0a0', true)
    bx(bx0 - 0.1, bx0 + 0.1, bz0 - 0.1, bz0 + 0.1, 1.05, 1.1, '#6df0a0', true)
  }
  chargeBay(-47.4, -45.6, 30.6, 36.2, 'E', SPINE, -47.18, 35.95)
  chargeBay(-40.5, -38.2, 37.9, 39.45, 'W', SPINE, -38.4, 39.2)
  // raised kerbs and bollards
  for (const [x0, x1, z0, z1] of CURBS) {
    const long = x1 - x0 > z1 - z0
    for (const [a, b] of cutZebra([x0, x1, z0, z1], long)) {
      const S = sec(...(long ? [(a + b) / 2, (z0 + z1) / 2] : [(x0 + x1) / 2, (a + b) / 2]))
      long ? bx(a, b, z0, z1, 0, 0.26, '#d7dce2') : bx(x0, x1, a, b, 0, 0.26, '#d7dce2')
      long
        ? bx(a, b, (z0 + z1) / 2 - 0.06, (z0 + z1) / 2 + 0.06, 0.26, 0.28, S.c)
        : bx((x0 + x1) / 2 - 0.06, (x0 + x1) / 2 + 0.06, a, b, 0.26, 0.28, S.c)
      for (let t = a + 0.6; t < b - 0.3; t += 2.4) long ? bollard(t, (z0 + z1) / 2, S, 1, 0.26) : bollard((x0 + x1) / 2, t, S, 1, 0.26)
    }
  }
  // Beveled/chamfered kerb noses at the five trimmed turn apexes (stepped heights -> zero z-fighting)
  const kerbNose = (x, z, len, wd, ang, S) => {
    ctx.put('box', x, Y0 + 0.128, z, len, 0.256, wd, '#d7dce2', 0, ang, 0)
    ctx.put('box', x, Y0 + 0.27, z, len, 0.028, wd * 0.78, YEL, 0, ang, 0)
    ctx.put('box', x, Y0 + 0.14, z, len * 0.55, 0.08, wd + 0.014, INK, 0, ang, 0)
    const tx = x + (cos(ang) * len) / 2,
      tz = z + (sin(ang) * len) / 2
    ctx.put('post', tx, Y0 + 0.142, tz, wd / 2, 0.284, wd / 2, YEL)
    ctx.put('post', tx, Y0 + 0.288, tz, wd * 0.32, 0.012, wd * 0.32, S.c)
  }
  kerbNose(-48.38, 27.42, 0.72, 0.24, PI / 4, CREW) // Crew Row x Spine NW chamfer
  kerbNose(-41.39, 16.29, 0.3, 0.18, -PI / 4, SPINE) // Spine x Tide Way SW chamfer
  kerbNose(-41.39, 35.91, 0.3, 0.18, PI / 4, SPINE) // Spine x Plaza jog south chamfer
  kerbNose(-44.76, 40.89, 0.3, 0.16, -PI / 4, SPINE) // Spine x Plaza jog north chamfer
  kerbNose(-44.76, 51.51, 0.3, 0.16, PI / 4, SPINE) // Spine North x Works Walk chamfer
  for (let t = 57.8; t < 62; t += 2.4) bollard(11.6, t, SEED)
  for (let t = 66.6; t < 70.2; t += 2.4) bollard(11.6, t, SEED)
  // the south island: raised median that carries the lift cores, hazard-striped edges, doors face the tugger lane
  const [i0, i1, j0, j1] = SOUTH_ISLAND
  bx(i0, i1, j0, j1, 0, 0.24, '#b8aa8c')
  for (let x = i0; x < i1; x += 3)
    bx(x + 0.12, x + 2.88, (j0 + j1) / 2 - 0.04, (j0 + j1) / 2 + 0.04, 0.24, 0.252, mix('#b8aa8c', '#7a6d52', 0.5))
  for (const z of [j0, j1 - 0.14]) {
    bx(i0, i1, z, z + 0.14, 0.24, 0.255, YEL)
    for (let x = i0; x < i1 - 0.5; x += 1.0) bx(x + 0.5, x + 1.0, z, z + 0.14, 0.255, 0.265, INK)
  }
  for (const [a, b] of [[i0, i0 + 0.7], [i1 - 0.7, i1]])
    bx(a, b, j0, j1, 0.24, 0.34, YEL)
  for (let x = i0 + 1; x < i1; x += 2.4) {
    const S = sec(x, 14)
    bollard(x, j0 + 0.16, S, 1, 0.24)
    if (x % 4.8 < 2.4) bollard(x, j1 - 0.16, S, 1, 0.24)
  }
  for (const [x0, x1, z0, z1, ax] of ZEBRA) {
    if (ax === 'x') for (let t = x0; t < x1 - 0.05; t += 0.7) bx(t, t + 0.4, z0 + 0.05, z1 - 0.05, H + 0.012, H + 0.03, CREAM)
    else for (let t = z0; t < z1 - 0.05; t += 0.5) bx(x0 + 0.05, x1 - 0.05, t, t + 0.28, H + 0.012, H + 0.03, CREAM)
  }
  // Depot lamps wrap over each post so approaching drivers can see them from the lane.
  for (const i of D.items)
    if (i.l === 'B' && i.k === 'park') {
      const [x, z, w, d] = i.b
      bx(x + w - 0.35, x + w - 0.1, z + d - 0.35, z + d - 0.1, 0, 1.05, '#2c3446')
      bx(x + w - 0.33, x + w - 0.12, z + d - 0.37, z + d - 0.33, 0.6, 0.95, '#6df0a0', true)
      bx(x + w - 0.33, x + w - 0.12, z + d - 0.33, z + d - 0.12, 1.05, 1.1, '#6df0a0', true)
      bx(x, x + w, z, z + 0.06, L0, L0 + 0.02, YEL)
      bx(x, x + w, z + d - 0.06, z + d, L0, L0 + 0.02, YEL)
    }
}
