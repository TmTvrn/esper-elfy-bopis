// Tidekeeper, the giant of the spring, with the gift boat in its palm and the boats that ride round it.
import {lerp} from '../../core/curves.mjs'
import {sin, PI, mix, tau, cos, clamp} from '../../core/prop-kit.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {GOLD, nest, rad, put, BRONZE, SEAT, CZ} from './shared.mjs'
import {gemMaterial, Gem, key, ribbon, COBALT, LIGHT} from './crystal.mjs'
import * as T from 'three'
import {builder} from '../../core/lean-builder.mjs'
import {smoothPoints} from '../../core/curves.mjs'
import {V, ctx} from '../../core/scene-context.mjs'
import {ramp, cachedColor} from '../../core/colors.mjs'

// ---------------------------------------------------------------- boats
const petal = [
  ['#ff5fa8', '#c4287c', '#ffd1e4'],
  ['#ff8a5c', '#c44a34', '#ffe0bd'],
  ['#b06cf0', '#6d38b8', '#ecd4ff'],
  ['#ffc14d', '#c47a1c', '#fff0c0'],
  ['#39cdb6', '#14807f', '#c9fff0'],
]
const riders = [['#ff9d3c', '#ffd27a'], ['#7fe0c4', '#d5fff0'], ['#ffd24f', '#fff2b8'], ['#8fb8ff', '#dbe9ff'], ['#ff8fb0', '#ffdbe6']]

// A folded petal hull 2.6 m long with a curled gold prow and stern, and a seed child looking out over the side (-z).
function boat(b, k = 0, hero = false) {
  const [c, dk, lt] = petal[k % 5],
    [skin, glow] = riders[k % 5],
    n = 10
  const hull = t => {
    const x = lerp(-1.3, 1.3, t),
      s = sin(PI * t)
    return {x, w: 0.62 * Math.pow(s, 0.62), y: 0.62 - 0.62 * Math.pow(s, 0.75), r: 0.66 - 0.18 * s}
  }
  for (let i = 0; i < n; i++) {
    const A = hull(i / n),
      B = hull((i + 1) / n)
    for (const s of [-1, 1]) {
      const rim = q => [q.x, q.r + 0.02, s * q.w],
        mid = q => [q.x, (q.r + q.y) / 2 - 0.04, s * q.w * 0.86],
        keel = q => [q.x, q.y, 0]
      const f = (p, q, r, u, cc) => {
        b.tri(p, q, r, {c: cc})
        b.tri(p, r, q, {c: cc})
        b.tri(p, r, u, {c: cc})
        b.tri(p, u, r, {c: cc})
      }
      f(rim(A), rim(B), mid(B), mid(A), mix(c, lt, 0.25 + 0.35 * randomAt2Offset(i, s + 4)))
      f(mid(A), mid(B), keel(B), keel(A), mix(dk, c, 0.25 + 0.5 * randomAt2Offset(i, s + 9)))
    }
  }
  for (const s of [-1, 1])
    b.bar(
      Array.from({length: 9}, (_, i) => {
        const q = hull(i / 8)
        return [q.x, q.r + 0.04, s * q.w]
      }),
      0.028,
      {c: GOLD, n: 5, seg: 16},
    )
  for (const s of [-1, 1]) {
    b.bar(
      [[s * 1.27, 0.66, 0], [s * 1.52, 0.84, 0], [s * 1.58, 1.12, 0], [s * 1.4, 1.26, 0], [s * 1.27, 1.12, 0], [s * 1.37, 1.04, 0]],
      t => 0.05 - 0.028 * t,
      {c: GOLD, n: 5, seg: 16},
    )
    b.ball(0.06, s * 1.36, 1.05, 0, {c: '#ffe7a0', glow: true})
  }
  for (let i = 0; i < 7; i++) {
    const q = hull((i + 1) / 8)
    b.ball(0.075, q.x, q.r - 0.13, -q.w - 0.02, {c: i % 2 ? GOLD : lt, gem: true, s: [1, 1.35, 0.5]})
  }
  // seat of folded petals, then the child
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    b.ball(0.24, 0.3 * cos(a), 0.5, 0.26 * sin(a), {c: mix(c, '#ffe9f2', 0.5), s: [1.1, 0.7, 0.7], ry: -a, detail: 0})
  }
  const z = -0.04
  b.ball(0.36, 0, 0.78, z, {c: [mix(skin, '#c2552e', 0.35), skin], detail: 2, s: [1, 0.95, 0.95]})
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6 + 0.3
    b.ball(0.2, 0.2 * cos(a), 1, z + 0.2 * sin(a), {
      c: i % 2 ? skin : glow,
      s: [0.55, 1.25, 0.55],
      rx: sin(a) * 0.5,
      rz: -cos(a) * 0.5,
      detail: 0,
    })
  }
  b.bar([[0, 1.1, z], [0.03, 1.3, z], [0.14, 1.38, z]], 0.022, {c: '#6fcf7a', n: 5})
  b.ball(0.075, 0.17, 1.39, z, {c: '#fff3b0', glow: true})
  for (const s of [-1, 1]) {
    b.ball(0.075, s * 0.13, 0.82, z - 0.31, {c: '#23123c', n: 8, s: [1, 1.25, 0.6]})
    b.ball(0.026, s * 0.13 + 0.025, 0.855, z - 0.355, {c: '#ffffff', glow: true})
    b.ball(0.045, s * 0.22, 0.72, z - 0.27, {c: '#ff7d8c', s: [1.2, 0.7, 0.5]})
  }
  b.bar([[-0.055, 0.715, z - 0.335], [0, 0.69, z - 0.35], [0.055, 0.715, z - 0.335]], 0.014, {c: '#5a1a34', n: 4})
  for (const s of [-1, 1]) b.ball(0.085, s * 0.31, 0.74, z - 0.2, {c: skin})
  b.ball(0.12, 0, -0.08, 0, {c: '#ffe9a8', glow: true, gem: true, s: [1, 1.7, 1]})
  b.cyl(0.07, 0.08, 0, 0.03, 0, {c: GOLD})
}

// ---------------------------------------------------------------- Tidekeeper
export function tidekeeper() {
  const water = gemMaterial({flow: true, opacity: 0.93, rim: 0.75}),
    thin = gemMaterial({flow: true, opacity: 0.62, rim: 0.9}),
    crystal = gemMaterial({rim: 0.42})
  // Two ribbons climb and cross under the chin. An opal seed floats between them.
  const G = nest('tide-body'),
    bodyGem = new Gem()
  for (const s of [0, 1]) {
    const n = 34,
      pts = []
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        y = lerp(0.72, 7.15, t),
        a = PI * s + rad(200) + t * tau * 1.02
      const r = key([[0, 3.1], [0.18, 2.1], [0.42, 1.55], [0.62, 1.18], [0.8, 1.5], [1, 1.9]], t),
        w = key([[0, 1.9], [0.2, 2.05], [0.5, 1.75], [0.8, 1.7], [1, 2.3]], t),
        th = key([[0, 0.5], [0.3, 0.62], [1, 0.7]], t)
      // the face of the ribbon looks out from the axis; its width leans with the climb
      const out = [cos(a), 0, sin(a)],
        tan = [-sin(a) * r * 1.0, (6.43 / 6.4) * 1, cos(a) * r * 1.0]
      const side = new T.Vector3(...out).cross(new T.Vector3(...tan)).normalize()
      pts.push({p: [r * cos(a), y, 27.55 + r * sin(a) * 0.86], w, th, side: [side.x, side.y, side.z]})
    }
    const rows = ribbon(bodyGem, pts, {
      seed: s + 1,
      tone: t =>
        key([[0, 0.78], [0.15, 0.6], [0.5, 0.46], [0.8, 0.3], [1, 0.14]], t),
    })
    const b = builder()
    for (const e of [0, 4])
      b.bar(
        rows.filter((_, i) => i % 2 === 0).map(r => r.v[e]),
        0.028,
        {c: '#d8fbff', glow: true, n: 4, seg: 34},
      )
    put(G, b, {name: 'water-lip'})
  }
  G.add(bodyGem.mesh(water, 'water'))
  {
    const b = builder(),
      c = [0, 3.85, 27.5]
    b.lathe(
      [[0, 0], [0.42, 0.62], [0.5, 0.95], [0.3, 1.4], [0, 1.75]],
      c[0],
      c[1] - 0.9,
      c[2],
      {n: 7, c: ['#4fe3e6', '#f2fffb'], glow: true},
    )
    b.ring(0.78, 0.035, c[0], c[1], c[2], {c: GOLD, n: 24, rx: PI / 2})
    b.ring(0.95, 0.022, c[0], c[1], c[2], {c: '#fff0b8', glow: true, n: 24, rx: 0.5, ry: 0.4})
    // drops that rise off the climb
    for (let i = 0; i < 26; i++) {
      const a = randomAt2Offset(i) * tau,
        r = 1.9 + randomAt2Offset(i, 2) * 2.1,
        y = 1.3 + randomAt2Offset(i, 3) * 5
      if (sin(a) < -0.2 && y > 4.6) continue
      const q = 0.05 + 0.13 * randomAt2Offset(i, 4) ** 2
      b.ball(q, r * cos(a), y, 27.6 + r * sin(a), {
        c: randomAt2Offset(i, 5) > 0.6 ? '#eaffff' : '#6fe6f4',
        glow: true,
        s: [1, 1.35, 1],
        detail: 1,
      })
    }
    // foam where the water leaves the pool
    for (let i = 0; i < 34; i++) {
      const a = (tau * i) / 34,
        k = i % 2 ? 0 : PI,
        r = 0.45 + 0.7 * randomAt2Offset(i, 6),
        base = k + rad(200)
      b.ball(0.14 + 0.16 * randomAt2Offset(i, 7), 3.1 * cos(base) + r * cos(a), 0.82, 27.55 + 2.66 * sin(base) + r * sin(a), {
        c: i % 3 ? '#c8fbff' : '#ffffff',
        glow: true,
        s: [1.3, 0.55, 1.3],
        detail: 0,
      })
    }
    put(G, b, {name: 'opal'})
  }
  // The giving arm: one long sheet from under the chin to an open hand. Three fingers curl up behind the boat.
  const A = nest('tide-arm'),
    armGem = new Gem(),
    up = [0, 1, 0]
  const armPts = smoothPoints([[1.1, 6.2, 26.4], [2.3, 5.6, 25.3], [3.5, 5.3, 24], [4.7, 5.55, 22.9], [5.6, 5.85, 22.35]], 16)
  ribbon(
    armGem,
    armPts.map((p, i) => {
      const t = i / 16
      return {
        p,
        w: key([[0, 1.2], [0.4, 1.35], [0.75, 1.1], [1, 1.7]], t),
        th: 0.36,
        side: [lerp(-0.35, 0.45, t), lerp(0.9, 0.12, t), lerp(-0.1, 0.85, t)],
      }
    }),
    {
      seed: 5,
      tone: t =>
        key([[0, 0.26], [0.5, 0.5], [1, 0.68]], t),
    },
  )
  for (const [i, tip] of [
    [[5.3, 5.85, 22.9], [6.4, 6.0, 23.6], [7.3, 6.6, 23.9], [7.5, 7.35, 23.75]],
    [[5.6, 5.85, 22.4], [6.9, 5.85, 22.5], [8.05, 6.4, 22.5], [8.5, 7.2, 22.35]],
    [[5.3, 5.85, 21.95], [6.3, 5.8, 21.35], [7.3, 6.15, 20.95], [7.9, 6.75, 20.7]],
  ].entries()) {
    const P = smoothPoints(tip, 10)
    ribbon(
      armGem,
      P.map((p, j) => ({
        p,
        w: key([[0, 0.95], [0.5, 0.72], [0.85, 0.42], [1, 0.06]], j / 10),
        th: lerp(0.3, 0.08, j / 10),
        side: [i === 0 ? -0.5 : i === 2 ? 0.5 : 0, 0.1, 1],
      })),
      {seed: 8 + i, tone: t => 0.62 + 0.25 * t},
    )
    const b = builder()
    b.bar(P.map(([x, y, z]) => [x, y + 0.17 * (1 - P.indexOf(P[0])), z]).slice(1), t => 0.03 * (1 - t * 0.6), {c: GOLD, n: 4, seg: 14})
    put(A, b, {name: 'finger-line'})
  }
  A.add(armGem.mesh(water, 'water'))
  {
    const b = builder()
    b.bar(
      armPts.map(([x, y, z], i) => [x, y + lerp(0.62, 0.2, i / 16), z - lerp(0.1, 0.75, i / 16)]),
      0.03,
      {c: GOLD, n: 5, seg: 24},
    )
    put(A, b, {name: 'arm-line'})
    const boatG = new T.Group()
    boatG.name = 'gift-boat'
    boatG.userData.moving = true
    boatG.position.copy(V(6.35, 6.12, 22.35))
    boatG.rotation.y = 0.18
    A.add(boatG)
    const h = builder()
    boat(h, 0, true)
    h.ring(1.1, 0.02, 0, 0.35, 0, {c: '#fff2c0', glow: true, rx: PI / 2, n: 28})
    put(boatG, h, {name: 'gift-boat'})
  }
  // The other arm trails like a fin and ends in a curl.
  const F = nest('tide-fin'),
    finGem = new Gem()
  const fp = smoothPoints(
    [[-1.1, 6.1, 26.4], [-2.6, 5.4, 25.6], [-3.9, 4.6, 24.9], [-5.2, 4.5, 24.3], [-6.3, 5.2, 24.1], [-6.8, 6, 24.3]],
    20,
  )
  ribbon(
    finGem,
    fp.map((p, i) => {
      const t = i / 20
      return {p, w: key([[0, 1.2], [0.35, 1.5], [0.7, 1.05], [1, 0.08]], t), th: lerp(0.34, 0.08, t), side: [-0.2, 0.95, -0.25 + 0.4 * t]}
    }),
    {seed: 15, tone: t => 0.28 + 0.5 * t},
  )
  F.add(finGem.mesh(water, 'water'))
  {
    const b = builder()
    b.bar(
      fp.map(([x, y, z], i) => [x, y + key([[0, 0.58], [0.35, 0.72], [0.7, 0.5], [1, 0.04]], i / 20), z]),
      0.028,
      {c: GOLD, n: 5, seg: 26},
    )
    put(F, b, {name: 'fin-line'})
  }

  // Head: one cut sapphire, wider than tall, drawn to a point at each cheek.
  // Front half is untouched; the back flows into a calm, folding wave crest and a sculpted neck.
  const H = nest('tide-head'),
    hg = new Gem(),
    ico = new T.IcosahedronGeometry(1, 3),
    P = ico.attributes.position,
    vv = [],
    vz = []
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i)
    const ax = Math.abs(x),
      h = randomAt2Offset(Math.round(x * 50) + 91 * Math.round(y * 50), Math.round(z * 50)) - 0.5
    const pinch = 1 - 0.5 * Math.pow(ax, 2.6)
    // Keep front & cheek vertices (z >= -0.08) identical; recess rear sphere smoothly behind the sculpted crest & whirlpool basin
    const back = clamp((-z - 0.08) / 0.92)
    const backScale = 1 - 0.16 * back * back
    vv.push([
      4.45 * Math.sign(x) * Math.pow(ax, 0.94) * (1 + h * 0.03) * (1 - 0.06 * back),
      8.62 + (y > 0 ? 2.75 : 2.5) * y * pinch * (1 + h * 0.06) + 0.35 * ax * ax,
      27.75 - (z > 0 ? 2.98 : 3.2 * backScale) * z * (1 - 0.32 * ax * ax) * (1 + h * 0.05),
    ])
    vz.push(z)
  }
  const sapphire = (n, p, h, calm = 0.08) =>
    ramp(COBALT, 0.22 + 0.34 * Math.max(0, n.dot(LIGHT)) + 0.14 * Math.max(0, n.y) + (h - 0.5) * calm + (p.y < 7.4 ? -0.1 : 0))
  for (let i = 0; i < vv.length; i += 3) {
    // Keep all front & cheek facets intact; drop tiny dense rear facets replaced by calm broad wave-crest planes
    const mz = (vz[i] + vz[i + 1] + vz[i + 2]) / 3
    if (mz < -0.22) continue
    hg.tri(vv[i], vv[i + 1], vv[i + 2], (n, p, h) =>
      ramp(COBALT, 0.2 + 0.34 * Math.max(0, n.dot(LIGHT)) + 0.12 * Math.max(0, n.y) + (h - 0.5) * 0.24 + (p.y < 7.4 ? -0.1 : 0)),
    )
  }
  // Calm, architectural sapphire back shell framing a recessed whirlpool basin at (0, 8.55, 30.35)
  {
    const rings = [
      // [rx, ry, zOuter, zScale] from head equator back into the sunken whirlpool basin
      [4.35, 2.58, 28.05, 0.0],
      [4.12, 2.52, 29.25, 0.2],
      [3.52, 2.30, 30.35, 0.3],
      [2.60, 1.88, 30.92, 0.0], // raised whirlpool rim
      [2.18, 1.56, 30.65, -0.2], // recessed basin wall
      [1.30, 0.96, 30.32, -0.3], // deep basin floor
      [0.45, 0.35, 30.18, -0.4], // pearl socket center
    ]
    const N = 16
    const grid = rings.map(([rx, ry, z0, lift]) =>
      Array.from({length: N}, (_, j) => {
        const a = (j * tau) / N,
          ca = cos(a),
          sa = sin(a),
          // sweep upper crown slightly upward & back so it blends cleanly into the curling wave crest
          crownLift = Math.max(0, sa) * lift * 0.55
        return [rx * ca, 8.58 + ry * sa + crownLift, z0 + 0.22 * (1 - ca * ca) * (lift >= 0 ? 1 : 0.4)]
      }),
    )
    for (let r = 0; r < grid.length - 1; r++) {
      const A0 = grid[r],
        B0 = grid[r + 1],
        inBasin = r >= 3
      for (let j = 0; j < N; j++) {
        const k = (j + 1) % N
        hg.quad(A0[j], A0[k], B0[k], B0[j], (n, p, h) =>
          inBasin
            ? ramp(COBALT, 0.08 + 0.22 * Math.max(0, n.dot(LIGHT)) + (r === 3 ? 0.14 : -0.04) + (h - 0.5) * 0.05)
            : sapphire(n, p, h, 0.07),
        )
      }
    }
    const core = [0, 8.58, 30.12]
    const last = grid.at(-1)
    for (let j = 0; j < N; j++) hg.tri(core, last[j], last[(j + 1) % N], () => cachedColor(COBALT[0]))
  }
  // Grand folding sapphire wave crest: sweeps back from the crown & temples and curls gracefully over the recessed whirlpool
  {
    const W = 10, // across the crest (left to right)
      S = 7 // along the curling wave profile from front crown -> high arch -> curling lip -> under-curl
    // Profile along wave curl: [yCenter, zCenter, halfSpanX, archHeight, thickness]
    const waveProf = [
      [10.45, 27.35, 3.05, 0.78, 0.48], // anchors smoothly into head crown
      [11.18, 28.42, 3.50, 0.96, 0.56], // rising calm sapphire sweep
      [11.62, 29.58, 3.55, 1.04, 0.54], // tall calm crest apex (clears halo r=5.55 at z=29.9)
      [11.55, 30.68, 3.18, 0.88, 0.44], // rolling over
      [11.02, 31.46, 2.55, 0.62, 0.30], // curling wave lip framing top of whirlpool
      [10.42, 31.56, 1.85, 0.34, 0.18], // folded scroll tip above whirlpool rim
      [10.18, 31.12, 1.15, 0.16, 0.08], // tucked under-curl edge
    ]
    const topGrid = [],
      botGrid = []
    for (let i = 0; i < S; i++) {
      const [yc, zc, hx, ah, th] = waveProf[i],
        tRow = [],
        bRow = []
      for (let j = 0; j <= W; j++) {
        const u = (j / W) * 2 - 1,
          dome = Math.cos((u * PI) / 2),
          x = hx * u,
          y = yc + ah * dome - 0.42 * u * u,
          z = zc - 0.68 * u * u
        tRow.push([x, y, z])
        bRow.push([x * 0.95, y - th * (0.45 + 0.55 * dome), z - th * (0.35 * (i / (S - 1)))])
      }
      topGrid.push(tRow)
      botGrid.push(bRow)
    }
    for (let i = 0; i < S - 1; i++) {
      for (let j = 0; j < W; j++) {
        const lipGlow = i >= 3 ? 0.16 : 0.04
        hg.quad(topGrid[i][j], topGrid[i][j + 1], topGrid[i + 1][j + 1], topGrid[i + 1][j], (n, p, h) =>
          ramp(COBALT, 0.28 + lipGlow + 0.32 * Math.max(0, n.dot(LIGHT)) + 0.16 * Math.max(0, n.y) + (h - 0.5) * 0.05),
        )
        hg.quad(botGrid[i][j], botGrid[i + 1][j], botGrid[i + 1][j + 1], botGrid[i][j + 1], (n, p, h) =>
          ramp(COBALT, 0.07 + 0.18 * Math.max(0, n.dot(LIGHT)) + (h - 0.5) * 0.04),
        )
      }
      hg.quad(topGrid[i][0], topGrid[i + 1][0], botGrid[i + 1][0], botGrid[i][0], (n, p, h) => sapphire(n, p, h, 0.05))
      hg.quad(topGrid[i][W], botGrid[i][W], botGrid[i + 1][W], topGrid[i + 1][W], (n, p, h) => sapphire(n, p, h, 0.05))
    }
    for (let j = 0; j < W; j++) {
      hg.quad(topGrid[0][j], botGrid[0][j], botGrid[0][j + 1], topGrid[0][j + 1], (n, p, h) => sapphire(n, p, h, 0.05))
      hg.quad(topGrid[S - 1][j], topGrid[S - 1][j + 1], botGrid[S - 1][j + 1], botGrid[S - 1][j], (n, p, h) =>
        ramp(COBALT, 0.72 + 0.2 * Math.max(0, n.dot(LIGHT))),
      )
    }
    // Flanking sleek tapered sapphire cheek-sweeps curving back smoothly into the whirlpool rim
    for (const s of [-1, 1]) {
      const fin = [
        [s * 3.65, 8.85, 27.65, 0.80, 0.28],
        [s * 4.18, 8.70, 28.65, 0.86, 0.24],
        [s * 3.82, 8.56, 29.78, 0.62, 0.16],
        [s * 2.72, 8.50, 30.72, 0.20, 0.05],
      ]
      for (let i = 0; i < fin.length - 1; i++) {
        const A0 = fin[i],
          B0 = fin[i + 1],
          q = (F, dy) => [F[0], F[1] + dy, F[2]]
        const aTop = q(A0, A0[3]),
          aBot = q(A0, -A0[3]),
          aOut = [A0[0] + s * A0[4], A0[1], A0[2] + 0.14]
        const bTop = q(B0, B0[3]),
          bBot = q(B0, -B0[3]),
          bOut = [B0[0] + s * B0[4], B0[1], B0[2] + 0.14]
        hg.quad(aTop, aOut, bOut, bTop, (n, p, h) => sapphire(n, p, h, 0.05))
        hg.quad(aOut, aBot, bBot, bOut, (n, p, h) => ramp(COBALT, 0.16 + 0.25 * Math.max(0, n.dot(LIGHT))))
        hg.quad(aBot, aTop, bTop, bBot, (n, p, h) => ramp(COBALT, 0.12 + 0.2 * Math.max(0, n.dot(LIGHT))))
      }
    }
  }
  // Sculpted fluted sapphire neck: clear architectural transition connecting head base cleanly down into tide-body ribbons
  {
    const neckSpec = [
      [5.35, 1.66, 1.54, 27.60], // seats deeply inside upper crossing water ribbons
      [6.02, 1.24, 1.18, 27.68], // slender sculpted throat waist
      [6.65, 1.40, 1.34, 27.78], // flares into jaw & nape
      [7.28, 2.00, 1.84, 27.92], // seats cleanly into base of skull & back basin
    ]
    const NN = 12
    const nRings = neckSpec.map(([y, rx, rz, zc], r) =>
      Array.from({length: NN}, (_, j) => {
        const a = (j * tau) / NN,
          flute = r === 1 ? (j % 2 ? 0.94 : 1.05) : 1.0
        return [rx * flute * cos(a), y, zc + rz * flute * sin(a)]
      }),
    )
    for (let r = 0; r < nRings.length - 1; r++) {
      for (let j = 0; j < NN; j++) {
        const k = (j + 1) % NN
        hg.quad(nRings[r][j], nRings[r][k], nRings[r + 1][k], nRings[r + 1][j], (n, p, h) =>
          ramp(COBALT, 0.18 + 0.32 * Math.max(0, n.dot(LIGHT)) + (r === 1 ? 0.08 : 0) + (h - 0.5) * 0.05),
        )
      }
    }
    const nBot = nRings[0]
    for (let j = 0; j < NN; j++) hg.tri([0, 5.35, 27.60], nBot[(j + 1) % NN], nBot[j], () => cachedColor(COBALT[0]))
  }
  H.add(hg.mesh(crystal, 'crystal'))
  const b = builder()
  for (const s of [-1, 1]) {
    const x = s * 1.62
    // amber eyes set in a dark socket: rings of cut gold round a deep pupil
    b.ball(1.42, x, 8.67, 24.98, {c: '#160c3a', n: 24, s: [1, 1.04, 0.5]})
    b.ring(1.36, 0.03, x, 8.67, 24.5, {c: GOLD, n: 32, m: 5, s: [1, 1.04, 1]})
    const dome = (r, z0, dz, n, inks, k) => {
      const R = [1, 0.8, 0.58, 0.3, 0],
        pt = (q, a) => [x + r * q * cos(a), 8.67 + r * 1.04 * q * sin(a), z0 - dz * Math.sqrt(1 - q * q * 0.98)]
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < n; j++) {
          const a0 = (tau * (j + i * 0.5)) / n,
            a1 = (tau * (j + 1 + i * 0.5)) / n,
            m = (a0 + a1) / 2,
            cc = inks[Math.min(3, Math.floor(randomAt2Offset(i * 31 + j, k) * 1.6) + i)]
          const shade = mix(cc, '#8a3a08', clamp(0.42 * Math.max(0, sin(m)) + (i === 0 ? 0.1 : 0)))
          b.tri(pt(R[i], a0), pt(R[i], a1), pt(R[i + 1], m), {c: shade, glow: true})
          b.tri(pt(R[i + 1], m - tau / n), pt(R[i], a0), pt(R[i + 1], m), {c: mix(shade, '#fff0a0', 0.12), glow: true})
        }
    }
    dome(1.27, 24.56, 0.42, 22, ['#f08a1c', '#ffa826', '#ffc23a', '#ffdc68'], s + 2)
    // heavy upper lid and brow facets, a cheek blush and coral feelers
    for (let i = 0; i < 6; i++) {
      const a0 = rad(28 + i * 20.6),
        a1 = rad(48.6 + i * 20.6),
        q = (r, a, z) => [x + r * cos(a), 8.67 + r * 1.04 * sin(a), z]
      const c1 = cachedColor(COBALT[2 + (i % 2)])
      b.tri(q(1.6, a0, 24.72), q(1.6, a1, 24.72), q(1.2, (a0 + a1) / 2, 24.1), {c: '#' + c1.getHexString()})
      b.tri(q(1.2, a0 - rad(10.3), 24.1), q(1.6, a0, 24.72), q(1.2, (a0 + a1) / 2, 24.1), {c: '#1d1f9a'})
    }
    b.ball(0.24, s * 3.12, 7.72, 25.42, {c: '#8f7dff', glow: true, s: [1.5, 0.8, 0.4]})
    // gold and water crescents that float beside the cheeks
    for (const [i, R, w, c, dz] of [[0, 2.05, 0.46, GOLD, 0], [1, 1.72, 0.4, '#49b8f5', 0.25]]) {
      const K = 9,
        arc = j => rad(-58 + (j * 116) / K),
        mid = [s * (3.95 + i * 0.05), 9.05 - i * 0.35, 27.35 + dz],
        o = (j, q) => [mid[0] + s * (R * q * cos(arc(j))), mid[1] + R * 1.15 * q * sin(arc(j)), mid[2] + 0.3 * sin(arc(j))]
      for (let j = 0; j < K; j++) {
        const wq = u => 1 - (w / R) * sin(PI * clamp(u / K, 0.02, 0.98)),
          t = (a, q, z) => {
            const p = o(a, q)
            return [p[0], p[1], p[2] + z]
          }
        const c0 = mix(c, '#fff2c8', randomAt2Offset(j, i) * 0.45),
          c1 = mix(c, i ? '#1b2f9e' : BRONZE, 0.35 + randomAt2Offset(j, i + 5) * 0.3)
        for (const [p0, p1, p2, cc] of [
          [t(j, 1, 0), t(j + 1, 1, 0), t(j + 1, wq(j + 1), 0), c0],
          [t(j, 1, 0), t(j + 1, wq(j + 1), 0), t(j, wq(j), 0), mix(c0, c1, 0.4)],
          [t(j, 1, 0), t(j + 1, 1, 0), t((2 * j + 1) / 2, (1 + wq(j + 0.5)) / 2, -0.22), c1],
        ]) {
          b.tri(p0, p1, p2, {c: cc, glow: true})
          b.tri(p0, p2, p1, {c: cc, glow: true})
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const X = s * (2.9 + i * 0.62),
        y = 10.35 - i * 0.5
      b.bar(
        [[X, y, 27.6], [X + s * 0.35, y + 0.75, 27.5], [X + s * 0.3, y + 1.25, 27.45]],
        t => 0.1 - 0.06 * t,
        {c: '#ff6a5c', n: 5, seg: 6},
      )
      b.bar(
        [[X + s * 0.3, y + 0.55, 27.5], [X + s * 0.75, y + 0.85, 27.45]],
        t => 0.07 - 0.04 * t,
        {c: '#ff8a70', n: 5, seg: 4},
      )
      b.ball(0.09, X + s * 0.3, y + 1.3, 27.45, {c: '#ffd9b0', glow: true})
    }
  }
  // open smile
  {
    const m = (x, y, z) => [x, y, z],
      top = [[-0.78, 6.98], [-0.4, 6.82], [0, 6.76], [0.4, 6.82], [0.78, 6.98]],
      bot = [[-0.78, 6.98], [-0.5, 6.5], [0, 6.26], [0.5, 6.5], [0.78, 6.98]]
    const zf = x => 25.02 + 0.16 * x * x
    for (let i = 0; i < 4; i++) {
      for (const f of [
        [m(...top[i], zf(top[i][0])), m(...top[i + 1], zf(top[i + 1][0])), m(...bot[i + 1], zf(bot[i + 1][0]) + 0.16)],
        [m(...top[i], zf(top[i][0])), m(...bot[i + 1], zf(bot[i + 1][0]) + 0.16), m(...bot[i], zf(bot[i][0]) + 0.16)],
      ]) {
        b.tri(...f, {c: '#35104a', glow: true})
        b.tri(f[0], f[2], f[1], {c: '#35104a', glow: true})
      }
    }
    b.ball(0.34, 0, 6.5, 25.1, {c: '#ff6f8d', glow: true, s: [1.2, 0.62, 0.35]})
    b.bar(
      top.map(([x, y]) => [x, y + 0.02, zf(x) - 0.02]),
      0.035,
      {c: '#8fd6ff', glow: true, n: 5, seg: 10},
    )
  }
  // brow gem and a small crown of water flames
  b.ball(0.36, 0, 10.05, 25.35, {c: '#fff0b0', gem: true, glow: true, s: [1, 1.4, 0.6]})
  b.ring(0.5, 0.05, 0, 10.05, 25.5, {c: GOLD, n: 8, s: [1, 1.35, 1]})
  for (const [x, h, z, c] of [
    [0, 2.3, 27.2, '#5fd8f8'],
    [-0.75, 1.8, 27.3, '#3a86f4'],
    [0.75, 1.8, 27.3, '#3a86f4'],
    [-1.5, 1.35, 27.5, '#7ff0e4'],
    [1.5, 1.35, 27.5, '#7ff0e4'],
  ])
    b.lathe(
      [[0.34, 0], [0.42, h * 0.25], [0.2, h * 0.7], [0, h]],
      x,
      10.7 - Math.abs(x) * 0.16,
      z,
      {n: 5, c: [mix(c, '#1d1f9a', 0.5), c], glow: true, rz: -x * 0.28},
    )
  // From the north balconies the back of the head shows a larger, recessed whirlpool: three arms of light spiraling into a jewel-cut pearl.
  {
    const basin = (rNorm, a, o = 0.0) => {
      // Follows the recessed whirlpool basin wall (rNorm=0 at center pearl z=30.22 -> rNorm=1 at raised rim z=30.92)
      const z = 30.22 + 0.72 * Math.pow(rNorm, 1.35) + o
      return [2.52 * rNorm * cos(a), 8.58 + 1.82 * rNorm * sin(a), z]
    }
    // Outer gilded rim framing the recessed whirlpool amphitheater
    b.bar(
      Array.from({length: 24}, (_, i) => basin(1.0, (i * tau) / 24, 0.04)),
      0.075,
      {c: GOLD, n: 5, closed: true, smooth: false},
    )
    // Three luminous spiral arms sweeping from the raised rim down into the recessed pearl core
    for (let k = 0; k < 3; k++) {
      const P = Array.from({length: 16}, (_, i) => {
        const t = i / 15,
          r = 0.24 + 0.74 * t,
          a = (k * tau) / 3 + t * 4.5
        return basin(r, a, 0.08)
      })
      b.bar(P, t => 0.165 - 0.105 * t, {c: ['#7ff0ea', '#e9b85c', '#58b4ff'][k], n: 5, seg: 24, glow: k !== 1})
      for (const i of [4, 8, 12, 15])
        b.ball(0.115, ...basin(0.24 + 0.74 * (i / 15), (k * tau) / 3 + (i / 15) * 4.5 + 0.18, 0.12), {
          c: '#ffe9a8',
          gem: true,
          glow: true,
        })
    }
    // Larger recessed pearl heart & gold lotus ring at the whirlpool center
    b.ball(0.52, 0, 8.58, 30.26, {c: '#eafffb', glow: true, gem: true})
    b.ring(0.68, 0.065, 0, 8.58, 30.36, {c: GOLD, n: 16, m: 4})
    // Luminous ice-aqua lip rim tracing the folding wave-crest edge
    b.bar(
      Array.from({length: 11}, (_, j) => {
        const u = (j / 10) * 2 - 1,
          dome = Math.cos((u * PI) / 2)
        return [1.85 * u, 10.42 + 0.34 * dome - 0.42 * u * u, 31.60 - 0.68 * u * u]
      }),
      0.06,
      {c: '#9ceeff', glow: true, n: 4, seg: 16},
    )
    // Gold throat collar band anchoring the sculpted neck visually above the rising water body
    b.ring(1.30, 0.06, 0, 6.22, 27.70, {c: GOLD, n: 18, m: 4, rx: PI / 2})
  }
  put(H, b, {name: 'face'})
  const E = nest('tide-pupils'),
    e = builder()
  for (const s of [-1, 1]) {
    const x = s * 1.62
    e.ball(0.8, x + 0.14, 8.6, 24.16, {c: '#120824', n: 18, s: [0.86, 1.12, 0.24]})
    e.ball(0.24, x + 0.15, 8.9, 23.74, {c: '#fffbf0', n: 12, s: [1, 1.25, 0.6], glow: true})
    e.ball(0.1, x - 0.28, 8.2, 23.9, {c: '#ffe3a0', n: 8, glow: true})
  }
  put(E, e, {name: 'pupils'})
  // Fronds of sheer water grow directly out of the folding sapphire wave crest.
  const fr = new Gem()
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      // Root each frond directly along the sweeping sapphire crest ridge so they emerge organically from the head
      const p0 = [s * (1.25 + i * 0.68), 11.45 - i * 0.68, 29.15 - i * 0.22],
        l = 3.5 - i * 0.32,
        a = rad(64 - i * 24),
        p = smoothPoints(
          [
            p0,
            [p0[0] + s * cos(a) * l * 0.42, p0[1] + sin(a) * l * 0.44, p0[2] + 0.55 + i * 0.08],
            [p0[0] + s * cos(a - 0.3) * l * 0.96, p0[1] + sin(a - 0.3) * l * 0.84, p0[2] + 0.85],
            [p0[0] + s * cos(a - 0.72) * l * 1.35, p0[1] + sin(a - 0.75) * l * 1.02 - 0.1, p0[2] + 0.72],
          ],
          9,
        )
      ribbon(
        fr,
        p.map((q, j) => ({
          p: q,
          w: key([[0, 0.52], [0.45, 1.32 - i * 0.1], [0.8, 0.82], [1, 0.05]], j / 9),
          th: 0.11,
          side: [-sin(a) * s, cos(a), 0.15],
        })),
        {seed: 30 + i + s, tone: t => 0.4 + 0.4 * t + (i % 2) * 0.06},
      )
      const l1 = builder()
      l1.bar(
        p.map(([x, y, z]) => [x, y, z - 0.07]),
        t => 0.045 - 0.03 * t,
        {c: GOLD, n: 4, seg: 12},
      )
      put(H, l1, {name: 'frond-rib'})
    }
  H.add(fr.mesh(thin, 'frond'))
  // The halo behind it carries six pips. Five are lit; the sixth waits.
  {
    const h = builder()
    h.ring(5.55, 0.13, 0, 8.7, 29.9, {c: ['#a86a1f', '#ffd06a'], n: 64, m: 6})
    h.ring(5.28, 0.04, 0, 8.7, 29.8, {c: '#ffe9a0', glow: true, n: 64, m: 5})
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24
      if (i % 4) h.ball(0.1, 5.55 * cos(a), 8.7 + 5.55 * sin(a), 29.72, {c: '#ffe184', glow: true, gem: true})
    }
    for (let i = 0; i < 6; i++) {
      const a = PI / 2 - (tau * i) / 6 + rad(30)
      h.ball(0.32, 5.55 * cos(a), 8.7 + 5.55 * sin(a), 29.7, {
        c: i === 1 ? '#4a3a68' : '#ffe9a8',
        glow: i !== 1,
        gem: true,
        s: [1, 1.4, 0.6],
      })
      h.ring(0.42, 0.05, 5.55 * cos(a), 8.7 + 5.55 * sin(a), 29.7, {c: GOLD, n: 8})
    }
    put(ctx.group(SEAT), h, {name: 'halo'})
  }
  // Five boats ride a ring of water. The sixth place, under the open hand, stays empty.
  const O = nest('tide-boats')
  O.position.copy(V(0, 0, CZ))
  const rg = new Gem(),
    N = 72,
    R = 7.6,
    Y = a => 3.2 + 0.16 * sin(3 * a)
  {
    const pts = []
    for (let i = 0; i <= N; i++) {
      const a = (tau * i) / N
      pts.push({p: [R * cos(a), Y(a), R * sin(a)], w: 1.25, th: 0.2, side: [cos(a), 0, sin(a)]})
    }
    ribbon(rg, pts, {seed: 50, tone: () => 0.62})
  }
  O.add(rg.mesh(thin, 'orbit-water'))
  {
    const o = builder()
    for (const q of [-0.66, 0.66])
      o.bar(
        Array.from({length: 48}, (_, i) => {
          const a = (tau * i) / 48
          return [(R + q) * cos(a), Y(a) + 0.04, (R + q) * sin(a)]
        }),
        0.032,
        {c: GOLD, n: 5, seg: 96, closed: true},
      )
    for (let i = 0; i < 48; i++) {
      const a = (tau * (i + 0.5)) / 48
      o.ball(0.05, (R + 0.66) * cos(a), Y(a) - 0.1, (R + 0.66) * sin(a), {c: '#fff0b8', glow: true})
    }
    for (let i = 0; i < 6; i++) {
      const a = rad(312) - (tau * i) / 6
      if (i === 0) {
        o.ring(0.9, 0.05, R * cos(a), Y(a) + 0.2, R * sin(a), {c: '#fff3c4', glow: true, rx: PI / 2, n: 28, s: [1.35, 1, 1]})
        for (let j = 0; j < 8; j++) {
          const q = (tau * j) / 8
          o.ball(0.07, R * cos(a) + 1.1 * cos(q), Y(a) + 0.2, R * sin(a) + 0.85 * sin(q), {c: '#ffe49a', glow: true, gem: true})
        }
        continue
      }
      // each boat its own group, hung at its waterline, so park/moves.mjs can bob it
      const q = builder(),
        p = V(R * cos(a), Y(a), R * sin(a)),
        ride = new T.Group(),
        hull = new T.Group()
      ride.name = 'orbit-boat'
      ride.position.copy(p)
      hull.position.copy(p).negate()
      ride.add(hull)
      O.add(ride)
      q.at(R * cos(a), Y(a) + 0.06, R * sin(a), -(a + PI / 2) + PI, () => boat(q, i), 0.86)
      put(hull, q, {name: 'boats'})
    }
    put(O, o, {name: 'boats'})
  }
}
