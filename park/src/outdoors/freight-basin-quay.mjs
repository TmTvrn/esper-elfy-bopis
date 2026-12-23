// Freight Basin: the stone and timber quay.
import {wall, piles, bollard, pallet, rope, crane, lamp, planter} from './freight-basin-fittings.mjs'
import {
  Z0,
  X0,
  X1,
  pad,
  BW,
  QY,
  TIM,
  R,
  box,
  slab,
  CORAL,
  Z1,
  BD,
  beam,
  put,
  AMB,
  CREAM,
  H,
  MINT,
  ring,
  WY,
  ST,
  DIP,
  sign,
  cleat,
} from './freight-basin-kit.mjs'
import {quayTimber} from './painted-finishes.mjs'

export function quay() {
  // south: stone wall, timber coping deck, then a gentle slope up from the freight road
  wall('x', Z0, X0, X1, 1, [[X0 - 1, X0 + 6.6]])
  piles('x', Z0, X0, X1, 1, [[X0 - 1, X0 + 6.6]])
  pad([X0, Z0 - 2.4, BW, 2.4], QY - 0.2, 0.2, TIM[2])
  for (let i = 0; i < 3; i++)
    for (let u = X0; u < X1;) {
      const L = Math.min(X1 - u, 2.2 + R() * 3)
      box(u + L / 2, QY + 0.003, Z0 - 1.0 - i * 0.62, L - 0.04, 0.01, 0.45, i % 2 ? TIM[3] : TIM[2])
      u += L
    }
  slab('z', Z0 - 4.8, Z0 - 2.4, X0 + BW / 2, BW, 0.02, QY, 0.24, '#8c7ea5')
  for (const c of [3, 4.2])
    for (let x = X0 + 1; x < X1 - 1; x += 9) slab('z', Z0 - 4.7, Z0 - 2.5, x, 0.3, 0.03, QY + 0.001, 0.01, '#e6d9ee')
  for (let x = X0; x < X1; x += 2.4) box(x + 1.2, QY + 0.012, Z0 - 1.05, 1.3, 0.012, 0.2, CORAL) // painted keep-back line, every second slat
  // east: wall, coping, then a slope down into the plaza
  wall('z', X1, Z0, Z1, -1)
  piles('z', X1, Z0, Z1, -1)
  pad([X1, Z0 + 4, 1.8, BD - 4], QY - 0.2, 0.2, TIM[2])
  slab('x', X1 + 1.8, X1 + 4.4, Z0 + 4 + (BD - 4) / 2, BD - 4, QY, 0.02, 0.24, '#8c7ea5')
  for (let z = Z0 + 4; z < Z1; z += 2.4) box(X1 + 0.55, QY + 0.012, z + 1.2, 0.2, 0.012, 1.3, CORAL)
  quayTimber({X0, X1, Z0, Z1, QY})
  // the quay link at x -114..-112: flush ramp to the apron (y 0.04) + SE corner fill, with water-edge guardrail
  pad([X1, Z0 - 4.8, 2, 4.8], -0.22, 0.24, '#8c7ea5')
  slab('x', X1, X1 + 2, Z0 + 2, 4, QY, 0.04, 0.24, '#8c7ea5')
  for (const z of [Z0 + 0.4, Z0 + 2, Z0 + 3.6]) {
    beam([X1 + 0.14, QY - 0.06, z], [X1 + 0.14, QY + 0.95, z], 0.04, TIM[1])
    put('seed', X1 + 0.14, QY + 0.97, z, 0.055, 0.055, 0.055, AMB)
  }
  for (const h of [0.5, 0.95]) beam([X1 + 0.14, QY + h, Z0 + 0.4], [X1 + 0.14, QY + h, Z0 + 3.6], 0.038, CREAM)
  for (let i = 0; i < 5; i++) {
    const x0 = X1 + 0.2 + i * 0.36,
      x1 = x0 + 0.2,
      y0 = QY + (0.04 * (x0 - X1)) / 2 + 0.006,
      y1 = QY + (0.04 * (x1 - X1)) / 2 + 0.006
    slab('x', x0, x1, Z0 + 2, 3.6, y0, y1, 0.008, i % 2 ? CORAL : CREAM)
  }
  // bollards and mooring rings, on the pitch of the piles (skip x -123 to keep east pontoon gangway mouth clear)
  for (let x = X0 + 9; x < X1 - 3; x += 6) {
    if (Math.abs(x + 123) > 1.2) bollard(x, Z0 - 0.5, H(x / 6, 2) ? CORAL : MINT)
    ring(x, QY - 0.3, Z0 + 0.13, 0.2)
  }
  for (let z = Z0 + 9; z < Z1 - 1; z += 6) {
    bollard(X1 + 0.5, z, H(z / 6, 2) ? CORAL : MINT)
    ring(X1 - 0.13, QY - 0.3, z, 0.2, Math.PI / 2)
  }
  // ladders recessed into the wall for anyone who falls in, with an amber top rung (clear of both gangways)
  for (const x of [X0 + 9.8, X0 + 30.8]) {
    for (const s of [-0.3, 0.3]) beam([x + s, -0.8, Z0 + 0.12], [x + s, QY + 0.5, Z0 + 0.12], 0.04, CREAM)
    for (let y = -0.6; y < QY + 0.4; y += 0.35) beam([x - 0.3, y, Z0 + 0.12], [x + 0.3, y, Z0 + 0.12], 0.03, y > QY ? AMB : CREAM)
  }
  // slipway at the west end for the pod skiffs
  slab('z', Z0, Z0 + 6, X0 + 3.3, 6.2, QY - 0.02, WY - 0.7, 0.3, '#7f6685')
  for (const x of [X0 + 0.3, X0 + 6.3]) put('flute', x, -0.25, Z0 + 1.6, 0.9, 1.6, 2.2, ST[2], DIP)
  const yS = z => QY - 0.02 - (z - Z0) * 0.1833 + 0.005
  for (let i = 0; i < 7; i++)
    slab('z', Z0 + 0.5 + i * 0.7, Z0 + 0.7 + i * 0.7, X0 + 3.3, 5.6, yS(Z0 + 0.5 + i * 0.7), yS(Z0 + 0.7 + i * 0.7), 0.01, '#a998bd')
  // working pontoon, parallel to the wall, with two short gangways and continuous safety rails
  const py = 0.1
  box(-131, py - 0.08, 83.5, 21, 0.16, 2.6, TIM[1])
  // Twin floats meet the deck underside and carry the outboard fenders.
  for (const s of [-1, 1]) {
    box(-131, (WY + py) / 2 - 0.2, 83.5 + s * 0.92, 20.9, py - WY + 0.08, 0.62, '#34334f')
    for (let x = -141; x <= -121; x += 2.5) put('round', x, WY + 0.2, 83.5 + s * 1.3, 0.55, 0.29, 0.34, H(x / 2.5, 2) ? CREAM : CORAL)
  }
  // Low stepped skiff-boarding rub-ledges and end fenders at both clear pontoon ends (1.9 m unobstructed width)
  for (const [ex, dir] of [[-141.55, -1], [-120.45, 1]]) {
    box(ex + dir * 0.1, py - 0.14, 83.5, 0.28, 0.12, 1.6, TIM[2])
    for (const dz of [-0.75, 0.75]) put('round', ex + dir * 0.14, WY + 0.2, 83.5 + dz, 0.26, 0.29, 0.38, CORAL)
  }
  for (let i = 0; i < 8; i++) box(-140.7 + i * 2.6, py + 0.005, 83.5, 1.2, 0.012, 2.5, i % 2 ? TIM[3] : TIM[2])
  for (const x of [-138, -123]) {
    slab('z', Z0, 82.2, x, 1.5, QY, py, 0.1, TIM[3])
    // Hinged transition flap plates, raised side kerbs, and non-slip deck cleats
    slab('z', Z0 - 0.18, Z0 + 0.16, x, 1.48, QY + 0.012, QY + 0.015, 0.022, '#5a5574')
    slab('z', 82.06, 82.38, x, 1.48, py + 0.005, py + 0.012, 0.022, '#5a5574')
    for (let i = 0; i < 6; i++) {
      const cz = Z0 + 0.28 + i * 0.33,
        cy = QY + ((py - QY) * (cz - Z0)) / 2.2 + 0.008
      box(x, cy, cz, 1.34, 0.014, 0.06, TIM[0])
    }
    for (const s of [-0.73, 0.73]) {
      slab('z', Z0 - 0.02, 82.24, x + s * 0.98, 0.07, QY + 0.075, py + 0.075, 0.08, TIM[0])
      beam([x + s, QY - 0.08, Z0 - 0.35], [x + s, QY + 1, Z0 - 0.35], 0.038, TIM[0])
      put('seed', x + s, QY + 1.02, Z0 - 0.35, 0.055, 0.055, 0.055, AMB)
      beam([x + s, QY - 0.08, Z0 - 0.06], [x + s, QY + 1, Z0 - 0.06], 0.038, TIM[0])
      beam([x + s, (QY + py) / 2, 81.1], [x + s, (QY + py) / 2 + 1, 81.1], 0.035, TIM[0])
      beam([x + s, py - 0.08, 82.28], [x + s, py + 1, 82.28], 0.038, TIM[0])
      for (const h of [0.52, 1]) {
        beam([x + s, QY + h, Z0 - 0.35], [x + s, QY + h, Z0 - 0.06], 0.035, CREAM)
        beam([x + s, QY + h, Z0 - 0.06], [x + s, py + h, 82.28], 0.035, CREAM)
      }
    }
    // Quay-side mooring cleats flanking each gangway without encroaching on the 1.39 m boarding width
    cleat(x - 1.1, QY, Z0 - 0.32)
    cleat(x + 1.1, QY, Z0 - 0.32)
  }
  // Continuous pontoon south-edge safety rail connecting seamlessly to the gangway transitions
  for (const [x0, x1] of [[-141.32, -138.73], [-137.27, -123.73], [-122.27, -120.68]]) {
    const n = Math.max(1, Math.round((x1 - x0) / 2.25))
    for (let i = 0; i <= n; i++) {
      const px = x0 + ((x1 - x0) * i) / n
      beam([px, py - 0.08, 82.28], [px, py + 1, 82.28], 0.036, TIM[0])
    }
    for (const h of [0.52, 1]) beam([x0, py + h, 82.28], [x1, py + h, 82.28], 0.035, CREAM)
  }
  // Guide piles shifted to outer north corners so both skiff boarding ends stay 1.9 m wide
  for (const [x, z] of [[-141.4, 84.8], [-120.6, 84.8], [-131, 84.9]]) {
    beam([x, -1.2, z], [x, 2.4, z], 0.14, TIM[0])
    put('dome', x, 2.4, z, 0.19, 0.12, 0.19, x < -130 ? MINT : CORAL, 0, 0, 0, true)
  }
  for (const x of [-140, -131, -122]) {
    put('post', x, py + 0.2, 84.55, 0.2, 0.4, 0.2, '#3b3358')
    put('dome', x, py + 0.4, 84.55, 0.26, 0.14, 0.26, x < -131 ? MINT : CORAL)
  }
  for (const [cx, cz, ry] of [
    [-141.1, 82.6, Math.PI / 2],
    [-141.1, 84.4, Math.PI / 2],
    [-135.5, 84.6, 0],
    [-126.5, 84.6, 0],
    [-120.9, 82.6, Math.PI / 2],
    [-120.9, 84.4, Math.PI / 2],
  ])
    cleat(cx, py, cz, ry)
  pallet(-135.2, py, 83.6, [CORAL, CREAM, MINT], 0.1)
  // freight-side props on the flat deck: stacked pallets, tugger train, crane, rope coils, planters
  const flatZ = Z0 - 1.2
  pallet(-145.0, QY, flatZ, [CORAL, CREAM, AMB], 0.05, 2)
  pallet(-143.5, QY, flatZ, [CREAM, MINT], -0.04, 2)
  pallet(-144.4, QY + 0.98, flatZ + 0.05, [CORAL, AMB], 0.1, 2)
  pallet(-141.5, QY, flatZ, [MINT, CREAM, CORAL], 0, 2)
  // tugger: cab and two carts nose to tail, bright where the crew look
  for (let i = 0; i < 3; i++) {
    const x = -128 - i * 3.4,
      cab = i === 0
    box(x, QY + 0.6, flatZ, cab ? 2.2 : 2.8, cab ? 1.0 : 0.2, 1.2, cab ? CORAL : '#6f6190')
    if (cab) {
      box(x - 0.3, QY + 1.35, flatZ, 1.1, 0.9, 1.1, CREAM)
      put('dome', x - 0.3, QY + 1.8, flatZ, 0.8, 0.24, 0.7, AMB, 0, 0, 0, true)
    } else {
      box(x, QY + 1.05, flatZ, 2.6, 0.7, 1.1, i === 1 ? MINT : CREAM)
      box(x, QY + 1.45, flatZ, 2.5, 0.12, 1.2, '#5b4a82')
    }
    for (const dx of [-0.8, 0.8])
      for (const dz of [-0.6, 0.6]) put('post', x + dx, QY + 0.3, flatZ + dz, 0.3, 0.2, 0.3, '#241d38', Math.PI / 2)
    if (i) beam([x + 3.4 - 1.4, QY + 0.5, flatZ], [x + 1.4, QY + 0.5, flatZ], 0.05, '#241d38')
  }
  rope(-132.5, Z0 - 0.7, 0.55)
  rope(-118, Z0 - 0.8, 0.5, CORAL)
  rope(-136, Z0 - 0.5, 0.4)
  crane(-147.6, Z0 - 1.45)
  // cargo-handling floor mark: a coral square where the pallets land, quiet but readable from above
  for (const [x, z, w, d] of [
    [-148.5, Z0 - 2.2, 0.15, 2.2],
    [-139.2, Z0 - 2.2, 0.15, 2.2],
    [-148.5, Z0 - 2.2, 9.3, 0.15],
    [-148.5, Z0 - 0.15, 9.3, 0.15],
  ])
    box(x + w / 2, QY + 0.014, z + d / 2, w, 0.012, d, CORAL)
  // lamp posts and planters (east lamps positioned clear of bollards, gangways, and the lighthouse sightline)
  for (const x of [-146.5, -137, -127.5, -120]) lamp(x, Z0 - 0.6, 0)
  for (const z of [92.2, 102.5, 109]) lamp(X1 + 0.3, z, Math.PI / 2)
  for (let x = X0 + 11; x < X1 - 8; x += 14) planter(x, Z0 - 4.2)
  // signs: one for the freight road, one for the quay
  beam([-121.2, -0.1, Z0 - 4.9], [-121.2, 2.9, Z0 - 4.9], 0.12, TIM[0])
  beam([-116.8, -0.1, Z0 - 4.9], [-116.8, 2.9, Z0 - 4.9], 0.12, TIM[0])
  sign('Freight basin', -119, 3.4, Z0 - 4.9, 4.8, 1.05, '#251e40', 0, AMB)
}
