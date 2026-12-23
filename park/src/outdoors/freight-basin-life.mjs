// Freight Basin: glints, bunting and the sister carrier far off.
import {
  WY,
  fire,
  sculptTube,
  INK,
  CORAL,
  MINT,
  AMB,
  tint,
  turn,
  GOLD,
  BRONZE,
  X0,
  Z0,
  HX,
  HZ,
  put,
  CREAM,
  X1,
  lanternBollard,
  QY,
  ropeCoil,
  barrel,
} from './freight-basin-kit.mjs'
import {randomAt} from '../core/random.mjs'
import {buoy} from './freight-basin-boats.mjs'

// ---------------------------------------------------------------- sparkle, bunting, spare buoys, sister carrier (all in the two shared draws)
function star(x, z, r, col, y = WY + 0.05) {
  const q = (a, b) => [x + a, y, z + b]
  fire([q(-r, 0), q(0, r * 0.22), q(r, 0), q(0, -r * 0.22)], col)
  fire([q(0, -r * 0.7), q(r * 0.2, 0), q(0, r * 0.7), q(-r * 0.2, 0)], col)
}

function bunting(a, b, n, sag = 0.55) {
  const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  sculptTube([p(0), p(0.25), p(0.5), p(0.75), p(1)], 0.02, INK, 4, true)
  const cols = [CORAL, MINT, AMB, '#b78cf0', '#fff1c4']
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.2) / n,
      t1 = (i + 0.8) / n,
      tm = (t0 + t1) / 2,
      P0 = p(t0),
      P1 = p(t1),
      Pm = p(tm)
    tint([P0, P1, [Pm[0], Pm[1] - 0.42, Pm[2]]], cols[i % 5])
  }
}

function sister(x, y, z) {
  // a small airborne sister carrier far off, trailing pink tendrils
  turn(x, y, z, [[-0.9, 0, '#2d6a58'], [-0.6, 1.8, '#2f8f7c'], [0, 3.2, '#4fc7a0'], [0.7, 2.4, '#8fe6b8'], [1.1, 0, '#d9ffd0']], 9, tint)
  turn(x, y, z, [[-0.2, 3.22, GOLD], [-0.1, 3.28, BRONZE], [0.02, 3.2, GOLD]], 9)
  for (let i = 0; i < 4; i++) {
    const w = -1.9 + i * 1.25
    fire(
      [[x + w - 0.18, y, z - 3.15], [x + w + 0.18, y, z - 3.15], [x + w + 0.14, y + 0.34, z - 3.17], [x + w - 0.14, y + 0.34, z - 3.17]],
      '#ffd77a',
    )
  }
  for (const s of [-1, 1])
    sculptTube(
      [[x + s * 1.2, y - 0.6, z], [x + s * 1.9, y - 3, z + 1], [x + s * 1.1, y - 5.5, z - 0.5], [x + s * 1.7, y - 7.5, z + 0.4]],
      t => 0.22 * (1 - t) + 0.04,
      '#ff8fb0',
      5,
      true,
    )
  sculptTube(
    [[x, y - 0.8, z + 1], [x - 0.4, y - 3.4, z + 1.5], [x + 0.3, y - 5.8, z + 1.2]],
    t => 0.2 * (1 - t) + 0.04,
    '#f26b95',
    5,
    true,
  )
}

export function life() {
  // sharp four-point glints scattered over the open water, clear of the gangway spans and the hull shadow
  for (let i = 0; i < 70; i++) {
    const x = X0 + 2 + randomAt(i + 4001) * 33,
      z = Z0 + 2 + randomAt(i + 4101) * 28
    if (Math.hypot((x - HX) / 6.5, (z - HZ - 1.5) / 11.5) < 1) continue
    if (Math.abs(z - 86.5 + (x + 114.6) * 0.2) < 1.4 && x < -114 && x > -128) continue
    if (Math.abs(z - 98) < 1.4 && x < -114 && x > -128) continue
    star(x, z, 0.34 + randomAt(i + 4201) * 0.5, i % 3 ? '#e6fffb' : i % 2 ? '#fff3b0' : '#9ff6ff', WY + 0.045 + 0.001 * (i % 5))
  }
  // spare buoys in the calm pocket between the two spans, and tiny round floats near the pontoon
  for (const [x, z, c] of [[-118.4, 92.6, MINT], [-122.4, 93.8, CORAL], [-117.2, 95.4, AMB]])
    buoy(x, z, c)
  for (const [x, z, c] of [[-135.5, 88.2, CORAL], [-139, 88.8, MINT], [-143, 87.6, AMB]]) {
    put('round', x, WY + 0.1, z, 0.3, 0.24, 0.3, c)
    put('band', x, WY + 0.12, z, 0.32, 0.32, 1, CREAM, Math.PI / 2)
    star(x + 0.35, z - 0.2, 0.2, '#ffffff')
  }
  // bunting strung between the quay lamps (globe height 4.4)
  const lg = [-146.5, -137, -127.5, -120]
  for (let i = 1; i < lg.length; i++) bunting([lg[i - 1] + 0, 4.3, Z0 + 0.5], [lg[i], 4.3, Z0 + 0.5], 9)
  const zl = [92.2, 102.5, 109]
  for (let i = 1; i < zl.length; i++) bunting([X1 - 0.8, 4.3, zl[i - 1]], [X1 - 0.8, 4.3, zl[i]], 8)
  // lantern bollards, a rope coil and barrels on the east quay apron
  lanternBollard(X1 + 1, QY, 94.2, CORAL)
  lanternBollard(X1 + 1, QY, 100.5, MINT)
  ropeCoil(X1 + 1.1, QY + 0.02, 97.3, 0.34)
  barrel(X1 + 1.2, QY, 90.9, 0.27, 0.62)
  barrel(X1 + 1.62, QY, 91.25, 0.25, 0.58, '#7a4d3e', CORAL)
  sister(-170, 29.5, 83)
}
