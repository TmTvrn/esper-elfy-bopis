// The lava-rock walkway from the Lava Cube to the foot of Ember Peak, with its mist puffs, vents and name plate.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY, ROCK, ROCKHI, LAVA, HOT, CORE, SEAM, MISTC, stone, pick, VX, VZ} from './lava-kit.mjs'
import {CX, CZ} from './lava-cube.mjs'

// Draws the path and returns where its puffs sit, for the night pools.
export function buildLavaPath() {
  const {put, sign} = ctx
  // ================= WALKING PATH =================
  // A flush lava-rock walkway: dark crust border, a glowing crack layer, basalt column tops set over it with gaps.
  const pts = [
    [25.6, 33.0],
    [23.4, 32.9],
    [21.2, 32.55],
    [19.5, 31.6],
    [17.9, 30.2],
    [16.9, 28.7],
    [16.85, 27.1],
    [17.4, 25.75],
    [17.2, 24.7],
  ]
  const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)))
  const len = curve.getLength(),
    N = Math.round(len / 0.42),
    P = curve.getSpacedPoints(N)
  const clear = (x, z) => Math.hypot(x - CX, z - CZ) > 1.35 && Math.hypot(x - VX, z - VZ) > 2.55
  // PL-E lift landing (fixpass): the PL-E0/E1 lift doors face west at x 20.6, z 24.6..31.4, the Attic's step-free arrival point. Inside LIFTZ metres of the
  // lift block the path is a flush inlay: no edging rocks, vents, steam puffs or column-top bumps (Opus walkthrough 2, issue 4).
  const LIFTZ = 3.2
  const liftD = (x, z) => Math.hypot(Math.max(20.6 - x, 0, x - 24.2), Math.max(24.6 - z, 0, z - 31.4))
  const flush = (x, z) => liftD(x, z) < LIFTZ
  for (let i = 0; i < N; i++) {
    const a = P[i],
      b = P[i + 1],
      dx = b.x - a.x,
      dz = b.z - a.z,
      l = Math.hypot(dx, dz),
      th = Math.atan2(dz, dx),
      mx = (a.x + b.x) / 2,
      mz = (a.z + b.z) / 2
    const taper = i < 2 ? 0.5 + i * 0.25 : 1
    put('box', mx, FY + 0.006, mz, l + 0.04, 0.012, 1.95, '#241e2a', 0, th, 0)
    put('box', mx, FY + 0.014, mz, l + 0.04, 0.012, 1.4, i % 2 ? SEAM : LAVA, 0, th, 0, true)
    const nx = -dz / l,
      nz = dx / l
    for (let k = -1; k <= 1; k++) {
      // three lanes of column tops
      if (i < 2 && k) continue
      const j = i * 3 + k + 1,
        off = k * 0.52 + (randomAt(j) - 0.5) * 0.07,
        sz = (0.43 + 0.1 * randomAt(j + 50)) * taper,
        h = flush(mx, mz) ? 0.008 : 0.05 + 0.05 * randomAt(j + 9),
        fy = flush(mx, mz) ? FY + 0.02 : FY // flat inlay tile near the lift
      put(
        'flute',
        mx + nx * off + (randomAt(j + 3) - 0.5) * 0.06,
        fy + h / 2,
        mz + nz * off + (randomAt(j + 4) - 0.5) * 0.06,
        sz * 0.5,
        h,
        sz * 0.5,
        pick(randomAt(j + 1) > 0.8 ? ROCKHI : ROCK, j),
        0,
        randomAt(j + 8) * 3,
        0,
      )
    }
    if (i % 3 === 1)
      put(
        'seed',
        mx + nx * (randomAt(i) - 0.5) * 0.9,
        FY + 0.02,
        mz + nz * (randomAt(i) - 0.5) * 0.9,
        0.035,
        0.02,
        0.035,
        CORE,
        0,
        0,
        0,
        true,
      ) // cinders in the gaps
    for (const s of [-1, 1]) {
      // edging rocks + volcanic curb trim & contact shadows
      const j = i * 2 + (s > 0 ? 1 : 0)
      const cx = mx + nx * s * 0.96,
        cz = mz + nz * s * 0.96
      if (clear(cx, cz) && !flush(cx, cz)) {
        put('box', mx + nx * s * 1.04, FY + 0.005, mz + nz * s * 1.04, l + 0.06, 0.009, 0.24, '#180d1f', 0, th, 0) // dark floor contact shadow apron
        if (i % 2 === 0) {
          put('box', cx, FY + 0.038, cz, l * 0.86, 0.072, 0.14, i % 4 ? '#311d38' : '#422546', 0, th, 0) // faceted obsidian curb trim block
          put('box', cx, FY + 0.016, cz, l * 0.74, 0.018, 0.155, i % 4 ? SEAM : LAVA, 0, th, 0, true) // warm ember seam beneath curb
        }
      }
      if (i % 1 === 0 && randomAt(j + 70) > 0.28) {
        const ex = mx + nx * s * (0.98 + 0.1 * randomAt(j)),
          ez = mz + nz * s * (0.98 + 0.1 * randomAt(j))
        if (!clear(ex, ez) || flush(ex, ez)) continue
        const w = 0.26 + 0.24 * randomAt(j + 11),
          h = 0.16 + 0.24 * randomAt(j + 12)
        stone(ex, ez, w, h, w * (0.7 + 0.4 * randomAt(j + 13)), pick(randomAt(j + 14) > 0.75 ? ROCKHI : ROCK, j), th + randomAt(j) * 2)
        if (randomAt(j + 15) > 0.72) put('box', ex, FY + h * 0.78, ez, w * 0.5, 0.025, 0.035, HOT, 0, th + randomAt(j), 0, true) // a glowing seam on the top
      }
    }
  }
  // Glowing mist puffs low at the path edges, in small clusters.
  const puffs = []
  for (let i = 2; i < N - 1; i += 4) {
    const a = P[i],
      b = P[i + 1],
      l = Math.hypot(b.x - a.x, b.z - a.z),
      nx = -(b.z - a.z) / l,
      nz = (b.x - a.x) / l,
      s = (i / 4) % 2 ? 1 : -1
    const ex = a.x + nx * s * 1.12,
      ez = a.z + nz * s * 1.12
    if (!clear(ex, ez) || flush(ex, ez)) continue
    puffs.push([ex, ez])
    for (let c = 0; c < 3; c++) {
      const r = 0.13 + 0.1 * randomAt(i * 3 + c)
      put(
        'round',
        ex + (randomAt(i + c) - 0.5) * 0.4,
        FY + 0.14 + c * 0.1 + randomAt(i + c + 7) * 0.1,
        ez + (randomAt(i + c + 20) - 0.5) * 0.4,
        r,
        r * 0.62,
        r,
        pick(MISTC, i + c),
        0,
        0,
        0,
        true,
      )
    }
  }
  // Vent chimneys: three low stone cones with a puff of steam and a lit mouth.
  for (const [i, s] of [[6, 1], [20, -1], [34, 1]]) {
    if (i >= N) continue
    const a = P[i],
      b = P[i + 1],
      l = Math.hypot(b.x - a.x, b.z - a.z),
      nx = -(b.z - a.z) / l,
      nz = (b.x - a.x) / l,
      x = a.x + nx * s * 1.25,
      z = a.z + nz * s * 1.25
    if (!clear(x, z) || flush(x, z)) continue
    put('flute', x, FY + 0.17, z, 0.2, 0.34, 0.2, '#2f2935')
    put('post', x, FY + 0.345, z, 0.1, 0.02, 0.1, LAVA, 0, 0, 0, true)
    for (let c = 0; c < 3; c++)
      put(
        'round',
        x + sin(c * 2) * 0.05,
        FY + 0.5 + c * 0.16,
        z + cos(c * 2) * 0.05,
        0.1 + c * 0.045,
        0.08 + c * 0.03,
        0.1 + c * 0.045,
        MISTC[c % 3],
        0,
        0,
        0,
        true,
      )
    puffs.push([x, z])
  }
  // Landing and the wayfinding plate at the foot of the volcano.
  // The plate stands on the path's west edge, clear of the lift landing strip.
  const PX = 15.7
  sign('Ember Peak', PX, FY + 0.74, 25.4, 1.0, 0.23, '#241a2b', Math.PI, HOT)
  put('box', PX, FY + 0.01, 25.4, 1.26, 0.016, 0.34, '#1a0f22')
  put('box', PX, FY + 0.06, 25.4, 1.14, 0.09, 0.24, '#261830')
  put('box', PX, FY + 0.11, 25.4, 1.08, 0.02, 0.2, LAVA, 0, 0, 0, true)
  put('box', PX, FY + 0.34, 25.4, 1.04, 0.52, 0.16, '#34203b')
  put('box', PX, FY + 0.61, 25.4, 1.12, 0.045, 0.23, '#a45127')
  for (const sx of [-1, 1]) put('box', PX + sx * 0.54, FY + 0.36, 25.4, 0.045, 0.56, 0.19, '#f4a64c')
  return puffs
}
