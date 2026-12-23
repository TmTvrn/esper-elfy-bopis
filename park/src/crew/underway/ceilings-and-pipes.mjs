// Ceilings of the Underway (lidB): each sector's vault, ribs, coffers and rotundas, the pipe trunks and the cable racks.
import {PI, Y0, mix, TIDE, TOP, WORKS, INK, SPINE, CREW, DOCK, SEED, STEEL, PIPE, sec} from './sectors-and-lanes.mjs'
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import {grp, bx, pipe} from './street-kit.mjs'
import {EDGES} from './walls-and-lanes.mjs'

// ---- Ceilings (group lidB): barrel vault, pointed ribs, coffers, medallions, rotundas ------------------------------
function prof(half, ys, rise, pointed, n) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = (PI * i) / n,
      u = cos(t)
    pts.push([half * u, pointed ? ys + rise * Math.pow(1 - Math.abs(u), 0.7) : ys + rise * sin(t)])
  }
  return pts
}

// One run of facets (or a rib) across a corridor. axis 'x': corridor runs along x, profile spans z about c.
function facets(axis, l0, l1, c, half, ys, rise, pointed, th, col, n = 10, len = null) {
  const pts = prof(half, ys, rise, pointed, n),
    L = len ?? l1 - l0,
    m = (l0 + l1) / 2
  for (let i = 0; i < n; i++) {
    const [a0, y0] = pts[i],
      [a1, y1] = pts[i + 1]
    const ch = Math.hypot(a1 - a0, y1 - y0) + 0.04,
      am = (a0 + a1) / 2,
      ym = (y0 + y1) / 2,
      ang = Math.atan2(y1 - y0, a1 - a0)
    if (axis === 'x') ctx.put('box', m, Y0 + ym, c + am, L, th, ch, col, ang, 0, 0)
    else ctx.put('box', c + am, Y0 + ym, m, ch, th, L, col, 0, 0, ang)
  }
}
const ribs = (axis, list, c, half, ys, rise, pointed, col) => {
  for (const t of list) facets(axis, t - 0.15, t + 0.15, c, half, ys, rise, pointed, 0.2, col, 10, 0.3)
}
const range = (a, b, st) => {
  const o = []
  for (let t = a; t < b; t += st) o.push(t)
  return o
}

export function ceilings() {
  grp('lidB')
  const dark = '#262d44'
  // TIDE west half: shallow round barrel vault over the nine-metre south corridor, pale amber soffit, lit coves
  facets('x', -33.6, -0.4, 13.5, 4.4, 3.3, 0.7, false, 0.07, mix('#fff8e8', TIDE.c, 0.05))
  // The pressure ribs and glass below this liner are built in tide-way.mjs.
  bx(-33.6, -0.4, 9.1, 9.2, 3.22, 3.3, '#fff0c4', true)
  bx(-33.6, -0.4, 17.8, 17.9, 3.22, 3.3, '#fff0c4', true)
  // TIDE east half (Orchard Row): pointed ribs, lit ridge
  facets('x', 0.4, 33.6, 13.5, 4.4, 3.0, 1.0, true, 0.07, mix('#fff8e8', TIDE.c, 0.05))
  ribs('x', range(2.35, 33.6, 3.9), 13.5, 4.4, 3.0, 1.0, true, TIDE.c)
  bx(0.4, 33.6, 13.4, 13.6, 3.98, 4.03, '#fff2c4', true)
  bx(0.4, 33.6, 9.1, 9.2, 2.94, 3.02, '#fff0c4', true)
  bx(0.4, 33.6, 17.8, 17.9, 2.94, 3.02, '#fff0c4', true)
  // corridor ends and the three recess rooms get a flat soffit
  for (const [x0, x1] of [[-37.6, -33.6], [33.6, 39.6]])
    bx(x0, x1, 11.1, 17.9, 4.0, TOP, mix('#3a3224', TIDE.c, 0.15))
  // WORKS west half: flat soffit with deep square beams and lit coffers
  bx(-37.6, -0.4, 47.1, 56.9, 4.0, TOP, dark)
  for (let t = -35.75; t < 0; t += 3.7) bx(t - 0.16, t + 0.16, 47.1, 56.9, 3.6, 4.0, mix(WORKS.c, INK, 0.2))
  for (const z of [49.6, 54.4]) bx(-37.6, -0.4, z - 0.16, z + 0.16, 3.7, 4.0, mix(WORKS.c, INK, 0.35))
  for (let t = -33.9; t < -1; t += 3.7)
    for (const z of [48.4, 52, 55.6]) bx(t - 0.9, t + 0.9, z - 0.45, z + 0.45, 3.96, 4.0, '#fff0cc', true)
  // WORKS east half (Clock Lane): dark soffit with clock medallions; every dial shows a different hour
  bx(0.4, 39.6, 47.1, 56.9, 4.0, TOP, '#2e2038')
  for (let k = 0; k < 5; k++) {
    const cx = 4.2 + k * 7.9,
      cz = 52,
      y = Y0 + 3.93
    ctx.put('post', cx, y, cz, 3.8, 0.08, 3.8, WORKS.c)
    ctx.put('post', cx, y - 0.04, cz, 3.4, 0.08, 3.4, '#1e1426')
    ctx.put('post', cx, y - 0.08, cz, 2.9, 0.06, 2.9, '#fff2e8', 0, 0, 0, true)
    for (let j = 0; j < 12; j++)
      ctx.put('seed', cx + 2.5 * cos((j * PI) / 6), y - 0.1, cz + 2.5 * sin((j * PI) / 6), 0.1, 0.04, 0.1, j % 3 ? '#1e1426' : WORKS.c)
    const a = k * 1.3 + 0.4,
      b = k * 3.1 + 1.2
    ctx.put('box', cx + 0.5 * cos(a), y - 0.12, cz + 0.5 * sin(a), 1.0, 0.04, 0.12, '#1e1426', 0, -a, 0)
    ctx.put('box', cx + 0.8 * cos(b), y - 0.12, cz + 0.8 * sin(b), 1.6, 0.04, 0.08, WORKS.c, 0, -b, 0)
    ctx.put('seed', cx, y - 0.14, cz, 0.14, 0.06, 0.14, '#1e1426')
  }
  // SPINE: stepped coffers with blue coves along both walls
  bx(-47.8, -38.2, 11.1, 54.9, 4.0, TOP, '#222c42')
  for (let t = 14; t < 55; t += 4) bx(-47.8, -38.2, t - 0.16, t + 0.16, 3.62, 4.0, mix(SPINE.c, INK, 0.3))
  for (const x of [-47.6, -38.4]) bx(x - 0.12, x + 0.12, 11.1, 54.9, 3.82, 3.95, '#d6e6ff', true)
  // CREW west utilidor: teal coffers, long lit coves, soffit over the rooms
  bx(-69.8, -48.2, 17.2, 40.8, 4.0, TOP, '#1a3438')
  for (let t = -68; t < -48; t += 3) bx(t - 0.15, t + 0.15, 17.2, 40.8, 3.62, 4.0, mix(CREW.c, INK, 0.4))
  for (const z of [24.1, 27.1, 29.9]) bx(-69.8, -48.2, z - 0.1, z + 0.1, 3.8, 3.98, '#c8fff4', true)
  // DOCK lobby: pointed vault over the lift lobby, green ridge
  facets('x', -52.8, -38.2, 59.5, 4.4, 3.0, 1.1, true, 0.07, mix('#e6f2e0', DOCK.c, 0.15))
  ribs('x', range(-51.2, -38.2, 3.6), 59.5, 4.4, 3.0, 1.1, true, DOCK.c)
  bx(-52.8, -38.2, 59.4, 59.6, 4.0, 4.06, '#dcffd8', true)
  bx(-52.8, -48.2, 50.1, 55, 4.0, TOP, '#1f3a28')
  // SEED: narrow pointed vault, violet ridge
  facets('z', 57.1, 81.9, 11, 2.9, 3.1, 0.95, true, 0.07, mix('#e2d6fa', SEED.c, 0.2))
  ribs('z', range(58.6, 81.9, 3), 11, 2.9, 3.1, 0.95, true, SEED.c)
  bx(10.9, 11.1, 57.1, 81.9, 4.02, 4.07, '#e6d6ff', true)
  // Rotundas over the plaza and the corner plazas
  for (const [cx, cz, rx, rz, col, big] of [
    [-33.5, 34, 8.6, 5.5, SPINE.c, 1],
    [-43.5, 13.8, 4.8, 2.9, SPINE.c],
    [-43, 52.4, 4.6, 2.8, SPINE.c],
    [11, 52, 3.2, 3.4, SEED.c],
  ]) {
    ctx.put('dome', cx, Y0 + 3.25, cz, rx, 0.82, rz, mix('#f1e7d2', col, 0.2))
    ctx.put('dome', cx, Y0 + 3.38, cz, rx * 0.55, 0.6, rz * 0.55, mix('#f1e7d2', col, 0.4))
    ctx.put('post', cx, Y0 + 3.2, cz, big ? 1.6 : 0.9, 0.08, big ? 1.6 : 0.9, col)
    ctx.put('seed', cx, Y0 + 3.12, cz, big ? 0.8 : 0.5, big ? 0.4 : 0.28, big ? 0.8 : 0.5, '#fff3cf', 0, 0, 0, true)
  }
  trunks()
}

// Overhead trunks: spiral duct on hangers, square duct, branch tees; the machinery crew see (guide §15)
function trunks() {
  const duct = (x0, x1, z, h, r, c) => {
    pipe([x0, h, z], [x1, h, z], r, c)
    for (let t = x0 + 2; t < x1; t += 3.1) ctx.put('post', t, Y0 + h, z, r * 1.12, 0.1, r * 1.12, mix(c, '#fff', 0.25), 0, 0, PI / 2)
    for (let t = x0 + 1.5; t < x1; t += 6.2) {
      pipe([t, h + r, z - 0.08], [t, 4.02, z - 0.08], 0.025, '#566178')
      pipe([t, h + r, z + 0.08], [t, 4.02, z + 0.08], 0.025, '#566178')
    }
  }
  duct(-33, -1, 14.2, 3.52, 0.3, STEEL)
  duct(1, 33, 14.2, 3.62, 0.34, '#d4cdb8')
  duct(-68, -49, 25.5, 3.5, 0.32, '#b8d6d4')
  bx(-37, -1, 49.8, 50.7, 3.18, 3.78, '#9aa7b6')
  for (let t = -35; t < -1; t += 3.6) bx(t - 0.05, t + 0.05, 49.72, 50.78, 3.14, 3.82, '#5a6679')
  duct(1, 39, 49.3, 3.6, 0.4, '#b8c9cf')
  for (const [x, z] of [[-14, 16.9], [16, 10.2], [-24, 52.8], [26, 52.8], [-58, 19.5]]) {
    pipe([x, 3.5, z], [x, TOP, z], 0.16, PIPE.steam)
    ctx.put('post', x, Y0 + 3.3, z, 0.22, 0.1, 0.22, '#fff2cd')
  }
}
// Wall racks: colour-coded pipes (blue water, yellow air, orange steam, teal chilled, green drain, red fire, slate power)
const RACKS = {
  [TIDE.n]: [[0.34, 3.45, 0.14, PIPE.water], [0.66, 3.42, 0.09, PIPE.chill], [0.94, 3.4, 0.07, PIPE.air], [1.2, 3.38, 0.1, PIPE.steam]],
  [WORKS.n]: [[0.34, 3.45, 0.16, PIPE.steam], [0.72, 3.4, 0.1, PIPE.fire], [1.0, 3.4, 0.1, PIPE.water], [1.26, 3.38, 0.07, PIPE.power]],
  [SPINE.n]: [[0.34, 3.45, 0.12, PIPE.drain], [0.6, 3.45, 0.08, PIPE.fire], [0.86, 3.43, 0.12, PIPE.steam]],
  [CREW.n]: [[0.34, 3.45, 0.1, PIPE.chill], [0.6, 3.45, 0.1, PIPE.air], [0.86, 3.42, 0.12, PIPE.water], [1.12, 3.4, 0.07, PIPE.power]],
  [DOCK.n]: [[0.34, 3.4, 0.12, PIPE.air], [0.64, 3.4, 0.1, PIPE.power], [0.92, 3.38, 0.09, PIPE.fire]],
  [SEED.n]: [[0.34, 3.4, 0.09, PIPE.air], [0.64, 3.4, 0.11, PIPE.water]],
}

export function racks() {
  grp('shellB')
  for (const [n, fx, s, e] of EDGES) {
    const ax = n === 'S' || n === 'N',
      sg = n === 'S' || n === 'W' ? 1 : -1
    const at = t => (ax ? [t, fx + sg * 0.3] : [fx + sg * 0.3, t])
    const spans = []
    let a = null,
      sc = null
    for (let t = s; t < e - 1e-9; t += 0.25) {
      const c = sec(...at(t + 0.125))
      if (a !== null && c !== sc) {
        spans.push([a, t, sc])
        a = null
      }
      if (a === null) {
        a = t
        sc = c
      }
    }
    if (a !== null) spans.push([a, e, sc])
    for (const [p, q, S] of spans) {
      if (q - p < 2) continue
      const P = (t, h, off) => (ax ? [t, h, fx + sg * off] : [fx + sg * off, h, t])
      for (const [off, h, r, col] of RACKS[S.n]) {
        pipe(P(p + 0.15, h, off), P(q - 0.15, h, off), r, col)
        for (let t = p + 1.4; t < q - 0.5; t += 4.7) pipe(P(t - 0.06, h, off), P(t + 0.06, h, off), r * 1.35, mix(col, '#ffffff', 0.4))
        // a valve wheel here and there
        const vt = p + (q - p) * (0.31 + 0.17 * off)
        pipe(P(vt, h, off), P(vt, h - 0.35, off), 0.025, '#444b5e')
        pipe(P(vt, h - 0.35, off - 0.14), P(vt, h - 0.35, off + 0.14), 0.02, PIPE.fire)
      }
      // brackets
      for (let t = p + 1; t < q - 0.4; t += 3) {
        const [a1, b1, c1] = P(t, 3.25, 0),
          [a2, b2, c2] = P(t, 3.25, 1.15)
        pipe([a1, b1, c1], [a2, b2, c2], 0.04, '#3a4256')
      }
      // cable tray
      const to = 0.62
      const lo = p + 0.2,
        hi = q - 0.2
      const along = (o0, o1, h0, h1, c) =>
        ax
          ? bx(lo, hi, fx + sg * Math.min(o0, o1), fx + sg * Math.max(o0, o1), h0, h1, c)
          : bx(fx + sg * Math.min(o0, o1), fx + sg * Math.max(o0, o1), lo, hi, h0, h1, c)
      along(to - 0.27, to + 0.27, 3.0, 3.04, '#7b879a')
      along(to - 0.29, to - 0.25, 3.04, 3.14, '#7b879a')
      along(to + 0.25, to + 0.29, 3.04, 3.14, '#7b879a')
      for (const [o, c] of [[-0.12, '#1d2230'], [0, '#ff9a3c'], [0.12, '#5c6b86']])
        pipe(P(lo, 3.08, to + o), P(hi, 3.08, to + o), 0.03, c)
    }
  }
}
