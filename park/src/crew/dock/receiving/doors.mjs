// West wall doors 3 and 4: jamb buffers, roll-up shutters, control kiosk and floor sunbeams.
import {sin, cos} from '../../../core/scene-context.mjs'

export function buildReceivingDoors({
  block,
  navy,
  steel,
  ink,
  ocean,
  glowDisc,
  orb,
  rose,
  cream,
  lime,
  both,
  bar,
  gold,
  drum,
  orange,
  overlay,
  sun,
  shade,
  X,
  Q,
}) {
  // ======================================================================================================
  // 5. WEST WALL DOORS 3 & 4: JAMB BUFFERS, ROLL-UP SHUTTERS, PIER CONTROL KIOSK & FLOOR SUNBEAMS
  // ======================================================================================================
  // Wall-mounted dock control kiosk on the solid pier between Door 3 (<=75.8) and Door 4 (>=78.2).
  block(-64.78, 1.02, 77.0, 0.14, 1.82, 0.16, navy, steel)
  block(-64.72, 1.76, 77.0, 0.24, 0.66, 0.58, ink, navy, 0.04)
  block(-64.59, 1.83, 77.0, 0.03, 0.34, 0.42, ocean, '#6bf7ff')
  glowDisc(-64.56, 1.83, 77.0, 0.3, 0.25, 0, '#6bf7ff', 0.32)
  orb(-64.58, 1.58, 76.88, 0.035, 0.045, 0.045, rose, cream, 6)
  orb(-64.58, 1.58, 77.12, 0.035, 0.045, 0.045, lime, cream, 6)
  for (const z of [73.5, 80.5]) {
    for (const s of both) {
      const u = z + s * 2.675
      block(-64.888, 2.451, u, 0.212, 4.88, 0.333, ink, navy)
      for (let i = 0; i < 8; i++) bar([-64.762, 0.25 + 0.573 * i, u - 0.116], [-64.762, 0.533 + 0.573 * i, u + 0.116], 0.097, gold, 0.029)
      drum(-64.756, 5.42, z + s * 1.52, 0.218, 0.16, navy, 0)
      const lc = s > 0 ? '#ff366b' : '#4effa1'
      drum(-64.662, 5.42, z + s * 1.52, 0.138, 0.076, lc, 0)
      glowDisc(-64.61, 5.42, z + s * 1.52, 0.36, 0.36, 0, lc, 0.42)
    }
    for (let i = 0; i < 5; i++) block(-65.51, 3.383 + i * 0.28, z, 0.061, 0.256, 4.768, '#514070', '#949bd2')
    block(-65.498, 3.293, z, 0.102, 0.071, 4.8, navy, orange)
    for (let i = -4; i <= 4; i++) block(-63.564, 0.133, z + 0.496 * i, 1.417, 0.008, 0.032, navy)
  }

  // Daylight through the open doors: a cool turquoise throat tint, floor spill and the Tanglefin tendril setting a pallet down outside Door 3.
  for (const z of [73.5, 80.5]) {
    overlay(
      [[-64.84, 0.3, z - 2.3], [-64.84, 0.3, z + 2.3], [-64.84, 4.6, z + 2.3], [-64.84, 4.6, z - 2.3]],
      '#8aeaff',
      [0.04, 0.04, 0.32, 0.32],
    )
    overlay(
      [[-64.84, 3.4, z - 2.3], [-64.84, 3.4, z + 2.3], [-64.84, 4.6, z + 2.3], [-64.84, 4.6, z - 2.3]],
      '#ffb0c8',
      [0.0, 0.0, 0.16, 0.16],
    )
    overlay(
      [[-64.8, 0.172, z - 2.2], [-64.8, 0.172, z + 2.2], [-60.6, 0.172, z + 3.3], [-60.6, 0.172, z - 3.3]],
      '#c8f8ff',
      [0.34, 0.34, 0, 0],
    )
    for (const s of both)
      overlay(
        [[-64.8, 0.178, z + s * 2.2], [-64.8, 0.178, z + s * 1.6], [-61.6, 0.178, z + s * 2.4], [-61.6, 0.178, z + s * 3.2]],
        ink,
        [0.3, 0.3, 0, 0],
      )
  }
  {
    const tp = []
    for (let i = 0; i <= 12; i++) {
      const t = i / 12
      tp.push([-66.4 - 0.5 * sin(t * 4.2) * (1 - t * 0.4), 0.3 + 1.9 * t - 0.25 * sin(t * 6), 72.7 + 0.55 * cos(t * 4.2) * (1 - t * 0.6)])
    }
    for (let i = 1; i < tp.length; i++) bar(tp[i - 1], tp[i], 0.17 * (1 - i / 15), i % 2 ? rose : '#ff9ec2')
    orb(...tp[12], 0.1, 0.1, 0.1, sun, cream, 6)
  }
  // Window light falls diagonally across the cage. Open triangular truss shadow between chords.
  const sunP = (x, u) => [x, 0.148, 68.84 + (x + 56) * 0.295 + u]
  for (const [a, b, l, r] of [[-2, -1, 0, 0.35], [-1, 1.48, 0.35, 0.29], [1.48, 2, 0.29, 0]]) {
    overlay([sunP(-56, a), sunP(-56, b), sunP(-47, b), sunP(-47, a)], '#ffdd62', [l, r, r, l])
  }
  for (const u of [-0.61, 0.57])
    overlay([sunP(-56, u - 0.077), sunP(-47, u - 0.077), sunP(-47, u + 0.077), sunP(-56, u + 0.077)], ink, 0.44)
  for (let i = 0; i < 9; i++) {
    const x = -56 + i,
      u = i % 2 ? 0.555 : -0.555
    overlay([sunP(x - 0.103, u), sunP(x + 0.103, u), sunP(x + 1.1, -u), sunP(x + 0.9, -u)], ink, 0.43)
  }
  shade(X, Q, 1.74, 1.88, 0.166)
}
