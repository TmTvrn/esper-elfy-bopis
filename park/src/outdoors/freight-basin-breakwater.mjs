// Freight Basin: the breakwater ridge and the lighthouse.
import {
  X0,
  Z1,
  R,
  put,
  WY,
  ST,
  H,
  box,
  TIM,
  CORAL,
  beam,
  sculptTube,
  CREAM,
  turn,
  INK,
  GOLD,
  BRONZE,
  PLUM,
  fire,
  SUN,
  jewel,
  MINT,
  tint,
  DIP,
  LEAF,
} from './freight-basin-kit.mjs'
import {sin, cos} from '../core/scene-context.mjs'
import {rock} from './freight-basin-banks.mjs'
import {wake} from './freight-basin-water.mjs'
import {tau} from '../core/math.mjs'

// ---------------------------------------------------------------- breakwater and lighthouse
export function breakwater() {
  // west mole: three courses of rubble grounded well below WY, a boardwalk crest and rope rail. Entrance channel is x -124.5..-117.5.
  for (let x = X0 - 4; x < -126; x += 2.9) {
    const z = Z1 + 1.4 + 0.5 * sin(x * 0.4)
    rock(x, z, 3.1 + R(), 3.3 + R() * 0.6, 4.0, {y0: -1.1, n: 5})
    put('stone', x + 1, WY + 0.08, Z1 - 0.9 + R() * 0.6, 1.1 + R() * 0.5, 0.8, 1.1, ST[1 + H(x)], R(), R(), R())
  }
  box(-139, 3.0, Z1 + 1.5, 24.5, 0.16, 1.7, TIM[2])
  box(-139, 3.0, Z1 + 1.5, 24.5, 0.18, 0.22, CORAL)
  for (let x = -151; x < -127; x += 2.3) {
    beam([x, 2.94, Z1 + 0.7], [x, 3.8, Z1 + 0.7], 0.05, TIM[0])
  }
  sculptTube([[-151, 3.75, Z1 + 0.7], [-127, 3.75, Z1 + 0.7]], 0.032, CREAM, 5, false)
  // Lighthouse / watchtower at the breakwater head (kept at exact LHX/LHZ & y~14.2 lantern for bohlook.mjs).
  const lx = -125.7,
    lz = Z1 + 2,
    b0 = 2.9
  rock(lx, lz, 3.7, 3.7, 4.0, {y0: -1.1, n: 5})
  turn(lx, b0, lz, [[0, 2.85, INK], [0.55, 2.75, ST[2]], [0.95, 2.52, ST[4]], [1.08, 2.28, GOLD]], 10)
  for (let i = 0; i < 8; i++) {
    const y = b0 + 1.5 + i * 1.05,
      r = 2.15 - i * 0.08,
      stripe = i % 2 ? '#eb4b5b' : '#fff2cf'
    put('flute', lx, y, lz, r, 1.06, r, stripe)
  }
  // Two warm recessed shaft portholes facing south-east toward the basin camera.
  for (const [wy, ang] of [[b0 + 4.6, -0.68], [b0 + 7.8, -0.52]]) {
    const px = lx + 1.82 * cos(ang),
      pz = lz + 1.82 * sin(ang)
    put('round', px, wy, pz, 0.28, 0.34, 0.28, BRONZE, 0, -ang)
    put('round', lx + 1.94 * cos(ang), wy, lz + 1.94 * sin(ang), 0.18, 0.24, 0.12, '#ffd868', 0, -ang, 0, true)
  }
  const t0 = b0 + 1.5 + 8 * 1.05
  // Flared sculpted corbel brackets + banded gallery deck + continuous circular balustrade railing.
  turn(lx, 12.15, lz, [[0, 1.52, ST[2]], [0.42, 2.15, ST[3]], [0.72, 2.58, GOLD], [0.95, 2.64, PLUM], [1.06, 2.52, TIM[1]]], 12)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    beam([lx + 1.55 * cos(a), 12.1, lz + 1.55 * sin(a)], [lx + 2.42 * cos(a), t0 + 0.15, lz + 2.42 * sin(a)], 0.09, GOLD)
  }
  const railPts = []
  for (let i = 0; i <= 12; i++) {
    const a = (i * tau) / 12
    railPts.push([lx + 2.36 * cos(a), t0 + 1.18, lz + 2.36 * sin(a)])
    if (i < 12) beam([lx + 2.36 * cos(a), t0 + 0.36, lz + 2.36 * sin(a)], [lx + 2.36 * cos(a), t0 + 1.2, lz + 2.36 * sin(a)], 0.045, CREAM)
  }
  sculptTube(railPts, 0.048, GOLD, 5, true)
  // Bright warm honey-amber Fresnel lantern room, dark plum mullions, ribbed coral dome & glowing mint finial.
  turn(lx, t0 + 0.42, lz, [[0, 1.12, '#ffb83c'], [0.45, 1.16, '#ffe17a'], [1.25, 1.16, '#fff4b8'], [1.76, 1.1, '#ffc44a']], 12, fire)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    beam([lx + 1.18 * cos(a), t0 + 0.38, lz + 1.18 * sin(a)], [lx + 1.18 * cos(a), t0 + 2.24, lz + 1.18 * sin(a)], 0.072, INK)
  }
  turn(lx, t0 + 2.18, lz, [[0, 1.88, GOLD], [0.12, 1.92, '#eb4b5b'], [0.72, 1.35, '#ff6b72'], [1.18, 0.48, CORAL], [1.32, 0, SUN]], 10)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    beam([lx + 1.82 * cos(a), t0 + 2.24, lz + 1.82 * sin(a)], [lx + 0.2 * cos(a), t0 + 3.36, lz + 0.2 * sin(a)], 0.036, GOLD)
  }
  put('spire', lx, t0 + 3.72, lz, 0.15, 1.55, 0.15, CREAM)
  jewel(lx, t0 + 4.55, lz, 0.26, 0.3, MINT, true)
  // east arm: a short stub grounded below WY with the starboard light and a mint lantern post
  for (let z = Z1 + 0.4; z < Z1 + 7; z += 2.8) rock(-114.4 + R(), z, 2.8, 2.6, 3.3 + R() * 0.7, {y0: -1.1, n: 5})
  box(-114.3, 2.5, Z1 + 3.2, 1.5, 0.14, 7, TIM[2])
  beam([-114.95, 1.4, Z1 + 6.2], [-114.95, 6.8, Z1 + 6.2], 0.1, CREAM)
  put('seed', -114.95, 7.0, Z1 + 6.2, 0.34, 0.38, 0.34, MINT, 0, 0, 0, true)
  put('dome', -114.95, 7.35, Z1 + 6.2, 0.55, 0.3, 0.55, CORAL)
  // Distant gold-edged arched harbor bridge spanning the entrance canal (z=119.5, clear of buoys at z=117 and z=131).
  {
    const bz = 119.5,
      xL = -126.4,
      xR = -115.0,
      xm = (xL + xR) / 2,
      half = (xR - xL) / 2
    const archY = u => 2.15 + 3.15 * (1 - u * u),
      deckY = u => 4.85 + 0.82 * (1 - u * u)
    for (const dz of [-0.85, 0.85]) {
      const aPts = [],
        dPts = [],
        rTop = [],
        rMid = []
      for (let i = 0; i <= 12; i++) {
        const u = -1 + (2 * i) / 12,
          bx = xm + u * half
        aPts.push([bx, archY(u), bz + dz])
        dPts.push([bx, deckY(u), bz + dz])
        rTop.push([bx, deckY(u) + 0.95, bz + dz])
        rMid.push([bx, deckY(u) + 0.52, bz + dz])
        if (i > 0 && i < 12 && i % 2 === 0) {
          beam([bx, archY(u), bz + dz], [bx, deckY(u), bz + dz], 0.065, BRONZE)
          beam([bx, deckY(u), bz + dz], [bx, deckY(u) + 0.96, bz + dz], 0.048, GOLD)
        }
      }
      sculptTube(aPts, 0.14, (s, k, ny) => (ny > 0 ? SUN : GOLD), 6, true)
      sculptTube(dPts, 0.09, PLUM, 5, true)
      sculptTube(rTop, 0.048, GOLD, 5, true)
      sculptTube(rMid, 0.032, BRONZE, 5, true)
    }
    for (let i = 0; i < 12; i++) {
      const u0 = -1 + (2 * i) / 12,
        u1 = -1 + (2 * (i + 1)) / 12,
        x0 = xm + u0 * half,
        x1 = xm + u1 * half
      const y0 = deckY(u0),
        y1 = deckY(u1)
      tint(
        [[x0, y0, bz - 0.88], [x1, y1, bz - 0.88], [x1, y1, bz + 0.88], [x0, y0, bz + 0.88]],
        i % 2 ? ['#8c6b8e', '#73537d', '#73537d', '#8c6b8e'] : ['#73537d', '#8c6b8e', '#8c6b8e', '#73537d'],
      )
    }
    for (const u of [-0.66, -0.33, 0, 0.33, 0.66]) {
      const bx = xm + u * half,
        by = deckY(u) + 1.16
      jewel(bx, by, bz - 0.85, 0.13, 0.17, SUN, true)
    }
    for (const [ax, aw] of [[xL, 1.6], [xR, 1.6]]) {
      box(ax, 2.5, bz, aw, 4.4, 2.4, ST[2])
      box(ax, 4.75, bz, aw + 0.25, 0.28, 2.6, GOLD)
    }
  }
  // Tiny charming canal tugboat gliding beneath the arched harbor bridge toward the basin.
  {
    const tx = -120.6,
      tz = 121.5
    wake(tx, tz, 1.35, 0.68, -Math.PI / 2, true)
    turn(tx, WY + 0.02, tz, [[0, 0.72, INK], [0.26, 0.84, PLUM], [0.48, 0.92, CORAL], [0.56, 0.96, CREAM], [0.62, 0.8, TIM[1]]], 8)
    box(tx, WY + 0.98, tz, 1.05, 0.72, 1.25, PLUM)
    box(tx, WY + 1.38, tz, 1.16, 0.12, 1.36, CORAL)
    box(tx, WY + 1.04, tz - 0.64, 0.76, 0.34, 0.06, '#ffe17a', 0, 0, 0, true)
    for (const dx of [-0.54, 0.54]) box(tx + dx, WY + 1.04, tz, 0.06, 0.32, 0.78, '#ffcf58', 0, 0, 0, true)
    beam([tx, WY + 1.4, tz + 0.28], [tx, WY + 2.28, tz + 0.36], 0.14, INK)
    put('post', tx, WY + 2.05, tz + 0.34, 0.16, 0.14, 0.16, GOLD)
    jewel(tx, WY + 1.82, tz - 0.42, 0.1, 0.13, SUN, true)
    put('stone', tx + 0.12, WY + 2.65, tz + 0.55, 0.22, 0.18, 0.22, '#f6f0f8')
    put('stone', tx + 0.26, WY + 3.08, tz + 0.86, 0.3, 0.24, 0.3, '#e8e6f5')
  }
  // sea arch across the channel: a natural gate grounded below WY that squeezes the view, then opens to the lit horizon (guide §2)
  const az = 126.5
  for (const [cx, w] of [[-126.4, 3.4], [-115.3, 3.0]]) {
    rock(cx, az, w, 3.2, 8.0, {y0: -1.1, n: 6, steep: 0.7})
    rock(cx + (cx < -120 ? 1.3 : -1.2), az + 1.5, w * 0.6, 2, 4.8, {y0: -1.1, n: 4})
  }
  for (let j = 0; j < 4; j++) {
    put('flute', -120.9, 6.9 + j * 0.55, az, 6.2 - j * 0.9, 0.72, 3.0 - j * 0.3, ST[Math.min(4, j + 1)], DIP, 0.15 * j)
  }
  put('flute', -120.9, 6.5, az, 5.2, 0.25, 2.3, '#241d38') // undercut: dark shadow under the lintel
  for (let i = 0; i < 7; i++) {
    const x = -123.9 + i * 0.95
    sculptTube(
      [[x, 7.3, az - 1.3], [x + 0.2 * sin(i * 2), 5.3 - R() * 1.6, az - 1.5], [x + 0.1, 3.8 + R() * 1.4, az - 1.5]],
      0.042,
      LEAF[0][i % 3],
      4,
      true,
    )
  }
}
