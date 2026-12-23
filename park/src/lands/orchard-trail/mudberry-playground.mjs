// The Mudberry Garden Club tactile letter playground on the plaza west of the atrium (x 14.4-23.8, z 40.4-47.2). Studio sheet #061;
// a 2 m walk stays clear at x 23.8-25.9 into the atrium.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY, MOSS, CLAY, BRICK, glow, spot, blk, scrollPlant, LEAF, LEAF2, BEAD} from './stillgrove/kit.mjs'
import {tau} from '../../core/math.mjs'

export function buildMudberryPlayground() {
  const {put, box, pad, beam, tube, sign} = ctx
  const Y = FY
  const X0 = 14.4,
    X1 = 23.8,
    Z0 = 40.4,
    Z1 = 47.2
  // Landform: a gently raised mud bed (two plates) with a mud-brick rim; bricks colour-cycle in the reference sandstone tones.
  pad([X0, Z0, X1 - X0, Z1 - Z0], Y, 0.07, '#5b4a32')
  pad([X0 + 0.3, Z0 + 0.3, X1 - X0 - 0.6, Z1 - Z0 - 0.6], Y + 0.07, 0.05, '#6d5a3b')
  for (let k = 0; k < 4; k++)
    for (let m = 0; m < 4; m++) {
      const x = X0 + 0.5 + randomAt(k * 9 + m) * (X1 - X0 - 1),
        z = Z0 + 0.5 + randomAt(k * 5 + m + 7) * (Z1 - Z0 - 1)
      put('round', x, Y + 0.14, z, 0.7 + 0.4 * randomAt(k + m), 0.05, 0.55, MOSS[(k + m) % 3])
    }
  const rim = (x, z, i, ry = 0) => put('box', x, Y + (ry ? 0.212 : 0.22), z, 0.56, 0.44, 0.5, BRICK[i % 5], 0, ry + 0.03 * randomAt(i), 0)
  for (let x = X0 + 0.28, i = 0; x < X1; x += 0.58, i++) {
    rim(x, Z1 - 0.25, i) // north edge
    if (x < 15.4 || x > 17.4) rim(x, Z0 + 0.25, i + 3) // south edge, with a children's gate at x 15.4-17.4
  }
  for (let z = Z0 + 0.28, i = 0; z < Z1 - 0.3; z += 0.58, i++) {
    rim(X0 + 0.25, z, i + 7, Math.PI / 2)
    if (z < 41 || z > 44.2) rim(X1 - 0.25, z, i + 2, Math.PI / 2)
  } // west, and east with a wide 3 m gate
  // Letters M U D B E R R Y: clay strokes, two antenna stalks with bead tips, standing on brick footings.
  const GLY = {
    M: [[0, 0, 0, 1], [0, 1, 0.5, 0.45], [0.5, 0.45, 1, 1], [1, 1, 1, 0]],
    U: [[0, 1, 0, 0.18], [0, 0.18, 0.28, 0], [0.28, 0, 0.72, 0], [0.72, 0, 1, 0.18], [1, 0.18, 1, 1]],
    D: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0.55, 1, 1, 0.72], [1, 0.72, 1, 0.3], [1, 0.3, 0.55, 0], [0.55, 0, 0, 0]],
    B: [
      [0, 0, 0, 1],
      [0, 1, 0.68, 1],
      [0.68, 1, 0.95, 0.78],
      [0.95, 0.78, 0.7, 0.53],
      [0.7, 0.53, 0, 0.53],
      [0.7, 0.53, 1, 0.28],
      [1, 0.28, 0.68, 0],
      [0.68, 0, 0, 0],
    ],
    E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]],
    R: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.8], [1, 0.8, 0.7, 0.55], [0.7, 0.55, 0, 0.55], [0.4, 0.55, 1, 0]],
    Y: [[0, 1, 0.5, 0.5], [1, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]],
  }
  const LW = 1.0,
    LH = 2.1,
    LZ = 45.6,
    LY = Y + 0.45
  'MUDBERRY'.split('').forEach((ch, i) => {
    const cx = 15.25 + i * 1.12,
      col = CLAY[i],
      pt = (u, v) => [cx - LW / 2 + u * LW, LY + 0.1 + v * LH, LZ]
    blk(cx, Y, LZ, LW + 0.11, 0.45, 0.8, BRICK[(i * 2) % 5])
    for (const [a, b, c, d] of GLY[ch]) {
      beam(pt(a, b), pt(c, d), 0.15, col)
      put('round', ...pt(c, d), 0.17, 0.17, 0.17, col)
    }
    put('round', ...pt(GLY[ch][0][0], GLY[ch][0][1]), 0.17, 0.17, 0.17, col)
    // grip bumps (tactile): tiny pale knobs on the front face of each stroke's mid-point
    for (const [a, b, c, d] of GLY[ch])
      for (const t of [0.3, 0.7]) {
        const [x, y, z] = pt(a + (c - a) * t, b + (d - b) * t)
        put('seed', x, y, z - 0.15, 0.045, 0.045, 0.03, '#ffffff')
      }
    // antennae with bead tips on the two highest vertices
    const tops = GLY[ch]
      .flatMap(s => [[s[0], s[1]], [s[2], s[3]]])
      .sort((p, q) => q[1] - p[1])
      .filter((p, k, arr) => arr.findIndex(o => o[0] === p[0] && o[1] === p[1]) === k)
      .slice(0, 2)
    tops.forEach(([u, v], k) => {
      const p = pt(u, v),
        dx = (k ? 1 : -1) * 0.12
      beam(p, [p[0] + dx, p[1] + 0.42, p[2]], 0.025, col)
      put('seed', p[0] + dx, p[1] + 0.46, p[2], 0.075, 0.075, 0.075, BEAD[(i + k) % 5])
    })
  })
  // Cream "Garden Club" strip with branded product and price cards (price lines left blank to be set).
  blk(18.6, Y + 0.07, Z0 + 0.62, 7.6, 0.34, 0.62, '#f4e7c3')
  put('round', 14.85, Y + 0.24, Z0 + 0.62, 0.4, 0.34, 0.34, '#f4e7c3')
  put('round', 22.35, Y + 0.24, Z0 + 0.62, 0.4, 0.34, 0.34, '#f4e7c3')
  sign('Garden Club', 18.6, Y + 0.27, Z0 + 0.3, 7.0, 0.34, '#f4e7c3', 0, '#e0566a')
  // Wordmark banner hung between two tall stalks, ABOVE the letters (it used to sit at letter-top height and cover the antennae
  // and the clay strokes; the letters are the sign, the banner is only the name tag over them). Letter beads top out at Y+3.3.
  for (const x of [14.65, 23.45]) {
    beam([x, Y + 0.45, LZ + 0.6], [x, Y + 5.5, LZ + 0.6], 0.06, '#6aa24a')
    put('seed', x, Y + 5.6, LZ + 0.6, 0.14, 0.14, 0.14, '#f5c92e')
  }
  sign('Mudberry Garden Club', 19.05, Y + 4.95, LZ + 0.55, 8.5, 0.95, '#2c3a1c', 0, '#ffe9a8')
  // Product table: Clay Letter Bed stock with a standing card and three blank price tags.
  blk(22.9, Y, Z0 + 1.3, 1.5, 0.78, 0.8, '#f4e7c3')
  for (let k = 0; k < 3; k++) blk(22.5 + k * 0.4, Y + 0.78, Z0 + 1.3, 0.3, 0.2, 0.22, CLAY[k + 1])
  sign('Clay Letter Bed', 22.9, Y + 0.5, Z0 + 0.89, 1.3, 0.34, '#2c3a1c', 0, '#ffe9a8') // fascia on the table front instead of a card standing up in the letters' sightline
  for (let k = 0; k < 3; k++) {
    beam([22.5 + k * 0.4, Y + 0.98, Z0 + 1.1], [22.5 + k * 0.4, Y + 1.12, Z0 + 1.1], 0.01, '#222')
    box(22.5 + k * 0.4, Y + 1.16, Z0 + 1.1, 0.22, 0.1, 0.02, '#fff1c4', 0, 0, 0, true)
  }
  // Play: ball pit (clay ring, berry balls), crawl-through worm tunnel, step stones and grip mats.
  {
    const bx = 16.6,
      bz = 43.0
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12
      put('round', bx + cos(a) * 1.4, Y + 0.35, bz + sin(a) * 1.4, 0.55, 0.5, 0.55, CLAY[(k + 4) % 8])
    }
    put('post', bx, Y + 0.13, bz, 1.35, 0.05, 1.35, '#4a3a8a')
    for (let k = 0; k < 44; k++) {
      const a = randomAt(k) * tau,
        r = Math.sqrt(randomAt(k + 60)) * 1.1
      put('seed', bx + cos(a) * r, Y + 0.3 + randomAt(k + 90) * 0.12, bz + sin(a) * r, 0.13, 0.13, 0.13, CLAY[k % 8])
    }
  }
  {
    // tunnel path: a gentle S from (18.7,41.5) to (22.3,43.2); coloured half-arch rings with a dark mouth at each end
    const path = [[18.7, 41.4], [19.6, 41.7], [20.6, 42.5], [21.6, 43.0], [22.4, 43.3]]
    for (let s = 0; s < path.length; s++) {
      const [x, z] = path[s],
        n = path[Math.min(s + 1, path.length - 1)],
        p = path[Math.max(s - 1, 0)],
        ang = Math.atan2(n[1] - p[1], n[0] - p[0])
      put('half', x, Y + 0.08, z, 1.35, 1.25, 0.55, CLAY[(s * 2 + 5) % 8], 0, -ang + Math.PI / 2, 0)
      put('half', x, Y + 0.09, z, 1.0, 0.95, 0.62, '#241a30', 0, -ang + Math.PI / 2, 0)
    }
  }
  for (let k = 0; k < 7; k++) {
    const x = 17.4 + k * 0.52,
      z = 44.0 + 0.35 * sin(k * 1.6)
    blk(x, Y + 0.07, z, 0.4, 0.18 + 0.07 * (k % 3), 0.4, BRICK[k % 5], k * 0.4)
  }
  for (const [x, z, c] of [[15.3, 41.8, CLAY[0]], [19.0, 44.2, CLAY[3]], [22.8, 44.9, CLAY[5]]]) {
    blk(x, Y + 0.07, z, 1.1, 0.05, 0.7, c)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) put('seed', x - 0.45 + i * 0.225, Y + 0.14, z - 0.25 + j * 0.25, 0.045, 0.03, 0.045, '#ffffff')
  }
  // Archways robot (058): a golden dome rover on little wheels, trundling along the tunnel mouth.
  {
    const rx = 19.0,
      rz = 40.95
    put('dome', rx, Y + 0.2, rz, 0.42, 0.34, 0.42, '#d9a437')
    put('seed', rx, Y + 0.42, rz - 0.15, 0.07, 0.07, 0.06, '#3ad2d8', 0, 0, 0, true)
    for (const s of [-1, 1]) put('post', rx + s * 0.3, Y + 0.13, rz, 0.12, 0.08, 0.12, '#2d2a3a', 0, 0, Math.PI / 2)
  }
  // Archways green forms with teal orbs (058): lime tendrils with a glass orb, replacing trees along the north and west edges.
  // N18a: tuck the north-east tendril inside Mudberry's east rim (x 23.65 < X1 23.8) so it seats on the mud pad and keeps the 2 m walkway clear.
  for (const [x, z, h, s] of [[14.9, 46.4, 2.6, 1], [23.65, 46.85, 2.2, -1], [14.9, 41.0, 1.8, 1], [23.4, 40.9, 2.0, -1]]) {
    tube(
      [
        [x, Y + 0.1, z],
        [x + s * 0.15, Y + h * 0.35, z],
        [x - s * 0.1, Y + h * 0.7, z + 0.05],
        [x + s * 0.25, Y + h * 0.95, z + 0.05],
        [x + s * 0.55, Y + h * 0.85, z],
      ],
      0.09,
      '#b4d62e',
      false,
      true,
    )
    put('seed', x + s * 0.02, Y + h * 0.5, z - 0.12, 0.17, 0.17, 0.17, '#27c4c9', 0, 0, 0, true)
  }
  // Hero plant (§5 layer 6): a big terracotta pot with a looped scroll plant, amber beads on the rim, at the east gate.
  put('flute', 23.1, Y + 0.4, 46.3, 0.5, 0.8, 0.5, '#b5683d')
  scrollPlant(23.1, Y + 0.78, 46.3, 2.0, LEAF2, LEAF, true, 1.2)
  // Canopy (layer 2): berry pods on cords anchored into the Attic roof soffit (y 19.67) over the play yard,
  // lifted and held south of the Mudberry Garden Club banner (z 46.15, y 16.55–17.51) for clear cart and standing sightlines.
  for (let i = 0; i < 8; i++) {
    const x = 15.2 + i * 1.15,
      z = 41.4 + 2.8 * randomAt(i + 11),
      y = 17.6 + randomAt(i + 3) * 0.75,
      s = 0.26 + 0.1 * randomAt(i + 8)
    beam([x, 19.7, z], [x, y + s, z], 0.012, '#5a4a2a')
    put('seed', x, y, z, s, s * 1.1, s, CLAY[(i + 3) % 8])
    for (let k = 0; k < 3; k++)
      put('seed', x + cos(k * 2.1) * s * 0.8, y + s * 0.4, z + sin(k * 2.1) * s * 0.8, 0.07, 0.07, 0.07, BEAD[(i + k) % 5])
  }
  // Air: pollen beads. Night: a warm base pool for the yard and a feature light on the letters.
  for (let k = 0; k < 18; k++)
    put(
      'seed',
      14.6 + randomAt(k + 130) * 9,
      Y + 0.9 + randomAt(k + 150) * 3.5,
      40.6 + randomAt(k + 170) * 6.4,
      0.04,
      0.04,
      0.04,
      BEAD[k % 5],
      0,
      0,
      0,
      true,
    )
  glow(19.1, Y + 0.1, 43.6, 4.6, false)
  spot([19, Y + 5.2, 38.6], [19.05, Y + 1.3, 45.6], 70, 0.65, 14, '#ffd9a8')
}
