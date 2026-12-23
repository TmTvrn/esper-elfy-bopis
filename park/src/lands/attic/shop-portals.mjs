// The shop fronts of the Attic: each one is a different open portal, so a guest can tell the shops apart by shape alone.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
import {leafBlade} from '../../building/spring/plants.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  GREEN = ['#1f7f5c', '#2f9a68', '#5fbf6e', '#23705c']

// Opal Atelier: a fan of cut opal set on two twisted gold stems, drops hung by size like a necklace.
function opal() {
  const b = builder(),
    x0 = -23,
    x1 = -9.6,
    z = 12.05,
    gem = ['#ff9ad8', '#8fe9ff', '#ffe08a', '#b79bff', '#9ff5cf']
  for (const x of [x0, x1]) {
    b.lathe([[0.3, 0], [0.26, 0.12], [0.14, 0.3]], x, F, z, {n: 8, c: ['#3a2560', '#7d62ad']})
    for (const s of [0, PI])
      b.bar(
        Array.from({length: 12}, (_, i) => [x + 0.07 * cos(s + i * 0.7), F + 0.25 + i * 0.36, z + 0.07 * sin(s + i * 0.7)]),
        0.055,
        {c: s ? GOLD : '#c98a3c', n: 5, seg: 22},
      )
    b.ball(0.22, x, F + 4.45, z, {c: '#bff3ff', gem: true, glow: true, s: [1, 1.6, 1]})
    for (let k = 0; k < 6; k++)
      b.tri(
        [x, F + 4.25, z],
        [x + 0.5 * cos((k * PI) / 3), F + 4.05, z + 0.5 * sin((k * PI) / 3)],
        [x + 0.5 * cos(((k + 0.6) * PI) / 3), F + 4.05, z + 0.5 * sin(((k + 0.6) * PI) / 3)],
        {c: GOLD},
      )
  }
  const arc = (t, d = 0) => [lerp(x0, x1, t), F + 4.1 + 0.75 * sin(PI * t) + d, z]
  for (const d of [0, 0.3])
    b.bar(
      Array.from({length: 13}, (_, i) => arc(i / 12, d)),
      d ? 0.04 : 0.075,
      {c: d ? '#ffe3a6' : '#c98a3c', n: 6, seg: 44},
    )
  for (let i = 1; i < 40; i++) {
    const t = i / 40,
      big = 1 - Math.abs(((i % 8) - 4) / 4),
      l = 0.12 + 0.5 * big,
      p = arc(t)
    b.bar([p, [p[0], p[1] - l, z]], 0.008, {c: GOLD, n: 4, seg: 2})
    b.ball(0.06 + 0.09 * big, p[0], p[1] - l - 0.1, z, {c: gem[i % 5], gem: true, glow: true, s: [0.8, 1.5, 0.6]})
    if (i % 2) b.bar([p, arc(t, 0.3)], 0.012, {c: GOLD, n: 4, seg: 2})
  }
  const cx = (x0 + x1) / 2
  for (let i = 0; i < 9; i++) {
    const a0 = (PI * i) / 9,
      a1 = (PI * (i + 1)) / 9,
      m = (a0 + a1) / 2,
      R = 1.15 + 0.3 * (i % 2),
      y = F + 5.15,
      P = (a, r) => [cx + r * cos(a), y + r * 0.75 * sin(a), z]
    for (const f of [[P(a0, 0.3), P(a1, 0.3), P(m, R)], [P(a0, 0.3), P(m, R), P(a1, 0.3)]])
      b.tri(...f, {c: gem[i % 5], glow: true})
  }
  addTopFloorMeshes(b, 'opal front')
}

// High Orchard: two living trunks lean together over the way in, hung with fruit lamps.
function orchard() {
  const b = builder(),
    z = 34.9,
    L = [26.15, F, z],
    R = [35.2, F, z]
  const limb = (p, r) => b.bar(p, t => r * (1 - 0.62 * t), {c: ['#5a3a34', '#8a6046'], n: 7, seg: 18})
  limb([L, [26.05, F + 2, z], [26.6, F + 3.9, z], [28.4, F + 4.8, z], [30.9, F + 5.05, z]], 0.27)
  limb([R, [35.35, F + 2, z], [34.8, F + 3.8, z], [33, F + 4.75, z], [30.2, F + 5.25, z]], 0.25)
  limb([[26.3, F + 3, z], [27.3, F + 3.5, z - 0.2], [28, F + 4.1, z - 0.25]], 0.1)
  limb([[35.1, F + 2.8, z], [34.1, F + 3.4, z - 0.2], [33.6, F + 4.1, z - 0.25]], 0.1)
  for (const [x, s] of [[26.15, 1], [35.2, -1]])
    for (let k = 0; k < 4; k++)
      limb(
        [
          [x, F + 0.35, z],
          [x + 0.35 * cos(k * 1.6), F + 0.1, z + 0.35 * sin(k * 1.6)],
          [x + 0.6 * cos(k * 1.6), F + 0.02, z + 0.6 * sin(k * 1.6)],
        ],
        0.12,
      )
  for (let i = 0; i < 90; i++) {
    const t = randomAt2Offset(i, 1),
      x = lerp(26.2, 35.2, t),
      y = F + 3.9 + 1.35 * sin(PI * t) + 0.45 * randomAt2Offset(i, 2)
    leafBlade(
      b,
      [x, y, z + (randomAt2Offset(i, 3) - 0.5) * 0.5],
      randomAt2Offset(i, 4) * tau,
      0.42 + 0.3 * randomAt2Offset(i, 5),
      0.15,
      GREEN[i % 4],
      -0.2 + 0.5 * randomAt2Offset(i, 6),
    )
  }
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.7) / 9.4,
      x = lerp(26.8, 34.6, t),
      y = F + 4.1 + 0.95 * sin(PI * t),
      l = 0.25 + 0.5 * randomAt2Offset(i, 7),
      c = ['#ff9a4a', '#ff6f8f', '#ffd25a'][i % 3]
    b.bar([[x, y, z - 0.15], [x, y - l, z - 0.15]], 0.01, {c: GOLD, n: 4, seg: 2})
    b.lathe(
      [[0, -0.2], [0.14, -0.1], [0.17, 0.05], [0.07, 0.17], [0, 0.19]],
      x,
      y - l - 0.15,
      z - 0.15,
      {n: 8, c: [mix(c, '#a02a3a', 0.3), mix(c, '#fff0c0', 0.4)], glow: true},
    )
  }
  addTopFloorMeshes(b, 'orchard front')
}

export function buildShopPortals() {
  opal()
  orchard()
}
