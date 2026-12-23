// Loose props along the Underway streets and the night-only LED lines on kerbs, island and walls (nightB).
import {grp, bx, F, plate} from './street-kit.mjs'
import {
  SOUTH_ISLAND,
  Y0,
  TIDE,
  YEL,
  JEWEL,
  mix,
  WARM,
  WORKS,
  L0,
  CREAM,
  SECS,
  PI,
  NAVY,
  STEEL,
  INK,
  rects,
  sec,
} from './sectors-and-lanes.mjs'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {bench, mirror, tugger, PORTALS} from './niches-and-signs.mjs'
import {shiftChange} from './spine-junction.mjs'
import {CURBS, EDGES, runs} from './walls-and-lanes.mjs'
import {plant} from '../../core/planting.mjs'

export function props() {
  grp('shellB')
  const [i0, i1, j0, j1] = SOUTH_ISLAND
  // island: planters, benches that face the walking lane, a tote staging pad, a fire cabinet
  for (const [x, h] of [[-14, 0], [14, 1], [-1, 2]]) {
    bx(x - 0.8, x + 0.8, 13.0, 14.4, 0.24, 0.7, '#2b4a5c')
    bx(x - 0.88, x + 0.88, 12.92, 14.48, 0.62, 0.74, '#ffb845')
    bx(x - 0.7, x + 0.7, 13.1, 14.3, 0.7, 0.77, '#3a2c33')
    plant(x, Y0 + 0.7, 13.7, 0.65, h)
  }
  for (const x of [-7.5, 8.5]) {
    bench(x - 1.1, x + 1.1, 14.6, 15.2, TIDE, true)
  }
  // a lunch left on the island bench, with a tooth-shaped cookie
  bx(-7.2, -6.8, 14.8, 15.1, 0.3, 0.36, '#f2d6a2')
  ctx.put('spire', -7.0, Y0 + 0.45, 14.95, 0.09, 0.16, 0.09, '#ffffff')
  bx(-26, -20.5, 13.1, 13.2, 0.24, 0.27, YEL)
  bx(-26, -20.5, 15.2, 15.3, 0.24, 0.27, YEL)
  bx(-26, -25.9, 13.1, 15.3, 0.24, 0.27, YEL)
  bx(-20.6, -20.5, 13.1, 15.3, 0.24, 0.27, YEL)
  for (const [x, z, c, n] of [[-25.2, 13.8, JEWEL[1], 3], [-23.6, 14.5, JEWEL[3], 2], [-21.8, 13.9, JEWEL[5], 3]])
    for (let j = 0; j < n; j++) {
      bx(x - 0.4, x + 0.4, z - 0.3, z + 0.3, 0.24 + j * 0.3, 0.52 + j * 0.3, c)
      bx(x - 0.42, x + 0.42, z - 0.32, z + 0.32, 0.5 + j * 0.3, 0.55 + j * 0.3, mix(c, '#000', 0.3))
    }
  bx(17.4, 18.6, 15.3, 15.9, 0.24, 1.5, '#c9302c')
  bx(17.6, 18.4, 15.2, 15.3, 0.9, 1.3, '#ffffff')
  ctx.put('post', 18.6, Y0 + 0.9, 15.8, 0.07, 0.5, 0.07, '#c9302c')
  for (const sx of [-1, 1]) mirror(sx * 31.0, 14.2)
  // pendant globes over the island, in the ceiling group
  grp('lidB')
  for (let x = -30; x <= 30; x += 6) {
    ctx.beam([x, Y0 + 3.95, 14.2], [x, Y0 + 3.1, 14.2], 0.012, '#444')
    ctx.put('seed', x, Y0 + 3.0, 14.2, 0.2, 0.2, 0.2, WARM, 0, 0, 0, true)
  }
  grp('shellB')
  // north lounge row: benches, planters and a water cooler between the lift islands
  for (const x of [-28, -2, 6, 21, 31]) bench(x - 1.1, x + 1.1, 47.3, 47.9, WORKS, false)
  for (const [x, h] of ctx.P.streets
    ? [[-6, 2], [13.6, 0]]
    : [[-22, 1], [-6, 2], [13, 0], [27, 1]]) {
    bx(x - 0.6, x + 0.6, 48.2, 49.0, 0, 0.55, '#2b4a5c')
    bx(x - 0.67, x + 0.67, 48.13, 49.07, 0.48, 0.59, '#ffb845')
    bx(x - 0.52, x + 0.52, 48.28, 48.92, 0.55, 0.62, '#3a2c33')
    plant(x, Y0 + 0.55, 48.6, 0.6, h)
  }
  // plaza: sector compass rose and sign tree at the heart of the Underway
  const [cx, cz] = [-31.2, 35.3]
  ctx.put('post', cx, Y0 + L0 + 0.01, cz, 2.2, 0.02, 2.2, '#2a3350')
  ctx.put('post', cx, Y0 + L0 + 0.03, cz, 2.05, 0.02, 2.05, CREAM)
  SECS.forEach((s2, i) => {
    const a = (i * PI) / 3
    ctx.put('box', cx + 1.1 * cos(a), Y0 + L0 + 0.05, cz + 1.1 * sin(a), 1.9, 0.02, 0.5, s2.c, 0, -a, 0)
    ctx.put('post', cx + 1.95 * cos(a), Y0 + L0 + 0.05, cz + 1.95 * sin(a), 0.2, 0.06, 0.2, s2.c)
  })
  ctx.put('post', cx, Y0 + L0 + 0.07, cz, 0.45, 0.03, 0.45, '#ff5a4d')
  if (!ctx.P.streets) {
    // the signpost is in park/crew-rooms.mjs
    ctx.beam([cx, Y0, cz], [cx, Y0 + 3.0, cz], 0.07, '#2c3446')
    SECS.forEach((s2, i) => {
      const a = (i * PI) / 3 - PI / 2 + 0.3,
        fr = F(cx + 0.2 * cos(a), cz + 0.2 * sin(a), ['E', 'N', 'W', 'S', 'E', 'N'][i]) // arms point roughly outward
      plate(fr, s2.name, 0, 2.3 + 0.28 * (i % 3), 0.02, 1.3, 0.28, s2.c, mix(s2.c, '#fff', 0.97), null, true)
      plate(fr, String(s2.n), -0.85, 2.3 + 0.28 * (i % 3), 0.02, 0.28, 0.28, NAVY, s2.c, s2.shape, true)
    })
    ctx.put('round', cx, Y0 + 3.15, cz, 0.2, 0.2, 0.2, '#ffd9a0', 0, 0, 0, true)
  }
  // west utilidor: laundry, maintenance and the depot
  const lf = F(-66.8, 31, 'S')
  if (!ctx.P.streets) {
    for (let i = 0; i < 4; i++) lf.b(-1.6 + i * 0.8, 0.3, 0.9 + 0.4 * (i % 2), 0.55, 0.4, 0.45, mix(JEWEL[i], '#ffffff', 0.2))
    lf.cyl(-1.6, 0.55, 0.9, 0.2, 0.1, '#f4efe0')
    // costume drying line: sleeves and capes pinned out
    for (let i = 0; i < 6; i++) {
      lf.b(-2.2 + i * 0.75, 2.6, 0.35, 0.5, 0.9 + 0.2 * (i % 3), 0.04, JEWEL[(i * 2) % 7])
      lf.b(-2.2 + i * 0.75, 3.1, 0.35, 0.5, 0.04, 0.05, STEEL)
    }
    ctx.beam([-69.6, Y0 + 3.15, 31.3], [-64, Y0 + 3.15, 31.3], 0.015, '#555')
  }
  const mf = F(-53.7, 31, 'S')
  if (!ctx.P.streets) {
    for (let i = 0; i < 5; i++) {
      mf.k('post', -3 + i * 0.5 + 0.0, 0.3 + (i % 2) * 0.0, 0.2, 0.3, 0.1, 0.3, INK)
      mf.wheel(-3 + i * 0.5, 0.45, 0.7, 0.22, 0.1, '#2a2f3d')
    }
    mf.b(2.9, 1.2, 0.2, 0.9, 0.1, 0.5, '#f2c230')
    mf.b(2.9, 0.6, 0.2, 0.08, 1.2, 0.08, STEEL)
  }
  const df = F(-62.7, 24, 'N')
  plate(df, 'Tugger depot', 0, 3.3, -0.3, 4.0, 0.42, '#232038', WARM, null, true)
  // Each occupied bay has a lead from its post to the socket between the headlights.
  const parked = new Map([['-69.4,18', '#ffcc33'], ['-64.8,20.8', '#39c6cb']])
  for (const [x0, x1, z0, z1] of rects('park')) {
    const body = parked.get([x0, z0].join(','))
    if (!body) continue
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2
    tugger(x, z, 'E', 0, body)
    const nose = F(x + 0.78, z, 'E'),
      post = F(x1 - 0.35, z1 - 0.225, 'W')
    nose.d(0, 0.6, 0.025, 0.115, 0.06, INK)
    nose.d(0, 0.6, 0.095, 0.075, 0.1, YEL)
    post.d(0, 0.79, 0.035, 0.095, 0.08, STEEL)
    const lead = [
      [x + 0.92, 0.6, z],
      [x + 1.08, 0.54, z],
      [x + 1.34, 0.32, z + 0.22],
      [x1 - 0.56, 0.69, z1 - 0.225],
      [x1 - 0.42, 0.79, z1 - 0.225],
    ]
    ctx.tube(
      lead.map(([px, h, pz]) => [px, Y0 + h, pz]),
      0.038,
      '#39c6cb',
      false,
      true,
    )
  }
  // Parked vehicles tucked cleanly inside dedicated recessed charging bays (full turning room beside them)
  shiftChange()
  tugger(-39.52, 38.68, 'W', 0, '#39c6cb', 9)
  {
    const tail = F(-38.7, 38.68, 'E'),
      post = F(-38.4, 39.08, 'S')
    tail.d(0, 0.56, 0.02, 0.1, 0.06, INK)
    tail.d(0, 0.56, 0.075, 0.065, 0.08, YEL)
    post.d(0, 0.79, 0.02, 0.09, 0.07, STEEL)
    const lead = [[-38.64, 0.56, 38.68], [-38.52, 0.44, 38.84], [-38.44, 0.6, 38.98], [-38.4, 0.79, 39.08]]
    ctx.tube(
      lead.map(([px, h, pz]) => [px, Y0 + h, pz]),
      0.035,
      '#39c6cb',
      false,
      true,
    )
  }
  // active trains on the straightaways, pulled clear of every turning junction and niche opening
  tugger(-10.2, 9.9, 'E', 2, '#ffcc33', 0)
  tugger(18, 11.2, 'W', 4, '#39c6cb', 1)
  tugger(-22, 52.6, 'E', 3, '#ffcc33', 2)
  tugger(26, 54.0, 'W', 3, '#ff8063', 3)
  tugger(-60, 25.0, 'E', 2, '#ffcc33', 4)
  tugger(-56.2, 26.15, 'W', 2, '#39c6cb', 5)
  tugger(-46.4, 45.0, 'S', 2, '#ffcc33', 7)
  tugger(12.85, 62.5, 'N', 2, '#ad73db', 8)
  // mirror domes at blind corners (tucked clear of active tugger turning sweeps)
  for (const [x, z] of [[-37.7, 18.15], [-31.8, 47.2], [8.2, 57.2], [13.8, 57.2], [-38.2, 40.6], [-47.78, 42.4], [-48.0, 23.4]])
    mirror(x, z)
}

// ---- Night: LED lines on kerbs, island and walls, so the lanes read in the dark (guide §12) -------------------------
export function night() {
  grp('nightB')
  for (const [x0, x1, z0, z1] of CURBS) {
    const S = sec((x0 + x1) / 2, (z0 + z1) / 2),
      long = x1 - x0 > z1 - z0
    long
      ? bx(x0, x1, (z0 + z1) / 2 - 0.03, (z0 + z1) / 2 + 0.03, 0.28, 0.3, S.c, true)
      : bx((x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.03, z0, z1, 0.28, 0.3, S.c, true)
  }
  const [i0, i1, j0, j1] = SOUTH_ISLAND
  bx(i0, i1, j0 - 0.06, j0, 0, 0.06, '#8fe8ff', true)
  bx(i0, i1, j1, j1 + 0.06, 0, 0.06, '#8fe8ff', true)
  for (const [n, fx, s, e] of EDGES) {
    const ax = n === 'S' || n === 'N',
      sg = n === 'S' || n === 'W' ? 1 : -1
    for (const [a, b, S] of runs(n, fx, s, e)) {
      const p0 = fx + sg * 0.2,
        p1 = fx + sg * 0.26
      ax
        ? bx(a, b, Math.min(p0, p1), Math.max(p0, p1), 0.02, 0.07, S.c, true)
        : bx(Math.min(p0, p1), Math.max(p0, p1), a, b, 0.02, 0.07, S.c, true)
    }
  }
  for (const [kind, x, z, face, w] of PORTALS) {
    const fr = F(x, z, face)
    // on the present plan a pale painted landing with one thin line of light; the old lit plate outshone the whole street at night
    if (ctx.P.streets) {
      fr.b(0, L0 + 0.03, 0.75, w + 0.5, 0.02, 0.9, '#cdb98a')
      fr.b(0, L0 + 0.032, 1.17, w + 0.4, 0.02, 0.05, '#ffe2a6', true)
    } else fr.b(0, L0 + 0.03, 0.75, w + 0.5, 0.02, 0.9, '#fff1c0', true)
  }
  for (const [cx, cz] of [[-31.2, 35.3]]) ctx.put('post', cx, Y0 + L0 + 0.09, cz, 0.9, 0.02, 0.9, '#ffe2a6', 0, 0, 0, true)
  ctx.put('post', -38.05, Y0 + 0.1, 26.68, 1.35, 0.018, 1.35, '#48fff6', 0, 0, 0, true)
  ctx.put('post', -38.54, Y0 + 0.1, 35.28, 1.15, 0.018, 1.15, '#ffcf86', 0, 0, 0, true)
}
