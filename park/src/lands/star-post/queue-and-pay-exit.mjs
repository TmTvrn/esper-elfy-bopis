// Star Post queue floor: the ten-lane row, its till fronts, and the Pay exit signs and chevrons.
import {Y, INK, GOLD, PLUM, W, PI} from './star-post-shapes.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {lane} from './checkout-lanes.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildQueueAndPayExit({metal, glass, prints, box, put, beam, sign}) {
  // ---------------- Queue entrance and service end of the ten lanes ----------------
  // Floor inlays and overhead tabs only: nothing stands in the lanes. The north end of each queue pad (z 10.8) takes gold
  // chevrons pointing south and a hanging JOIN tab; the south end below each till (z 3) takes a mint PAY bar with a token ring.
  const LX = [-35.2, -32.8, -30.4, -28.0, -25.6, -23.2, -20.8, -18.4, -16.0, -13.6]
  const PAD = Y + 0.035
  // Single batched BufferGeometry + shared material across all 20 identical N/S till fascia bays (1x1 star repeat).
  const fasciaPos = [],
    fasciaUv = [],
    fasciaNrm = []
  const addFascia = (p0, p1, p2, p3, nx, ny, nz) => {
    const a = [p0[0], p0[1], -p0[2]],
      b = [p1[0], p1[1], -p1[2]],
      c = [p2[0], p2[1], -p2[2]],
      d = [p3[0], p3[1], -p3[2]]
    fasciaPos.push(...a, ...b, ...c, ...a, ...c, ...d)
    fasciaUv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)
    for (let q = 0; q < 6; q++) fasciaNrm.push(nx, ny, nz)
  }
  // Single batched BufferGeometry + shared satin-lacquer material across 200 cabinet surround quads (0 net tri delta).
  const lacqPos = [],
    lacqUv = [],
    lacqNrm = [],
    lacqRgb = []
  const addLacquer = (p0, p1, p2, p3, u0, u1, v0, v1, l, m, n, o) => {
    const a = [p0[0], p0[1], -p0[2]],
      b = [p1[0], p1[1], -p1[2]],
      c = [p2[0], p2[1], -p2[2]],
      d = [p3[0], p3[1], -p3[2]]
    const e1x = b[0] - a[0],
      e1y = b[1] - a[1],
      e1z = b[2] - a[2],
      e2x = c[0] - a[0],
      e2y = c[1] - a[1],
      e2z = c[2] - a[2]
    let nx = e1y * e2z - e1z * e2y,
      ny = e1z * e2x - e1x * e2z,
      nz = e1x * e2y - e1y * e2x
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl
    ny /= nl
    nz /= nl
    lacqPos.push(...a, ...b, ...c, ...a, ...c, ...d)
    lacqUv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1)
    lacqRgb.push(l, l, l, m, m, m, n, n, n, l, l, l, n, n, n, o, o, o)
    for (let q = 0; q < 6; q++) lacqNrm.push(nx, ny, nz)
  }
  LX.forEach((x0, i) => {
    const now = ctx.P.streets,
      cz = 8.95
    if ([5, 6, 8, 9].includes(i)) return // six tills stay; the others made room for the self-pay ring
    lane(metal, glass, prints, x0, i, addFascia, addLacquer)
    const px = x0 + 1.475 // queue pad centre (pad x0+.8 .. x0+2.15)
    // entrance: ink plate with two chevrons whose points face the till
    box(px, PAD + 0.004, cz, 1.25, 0.008, 0.7, INK)
    for (const zz of [cz + 0.17, cz - 0.15])
      for (const s of [-1, 1]) box(px + s * 0.24, PAD + 0.015, zz + 0.09, 0.5, 0.008, 0.09, GOLD, 0, s * 0.7, 0, true)
    // overhead tab, hung on two fine wires from the ceiling
    const hx = px
    // service end: mint bar and token ring just past the till, facing the Pay exit
    const sx = x0 + 1.075
    box(sx, PAD + 0.004, 2.35, 1.7, 0.008, 0.62, INK)
    box(sx, PAD + 0.015, 2.12, 1.5, 0.008, 0.07, '#38efd2', 0, 0, 0, true)
    box(sx, PAD + 0.015, 2.58, 1.5, 0.008, 0.07, '#38efd2', 0, 0, 0, true)
    put('post', sx, PAD + 0.015, 2.35, 0.17, 0.008, 0.17, GOLD, 0, 0, 0, true)
    put('post', sx, PAD + 0.021, 2.35, 0.09, 0.008, 0.09, INK)
  })

  // ---------------- Pay exit cue (x -20..-14, z 0..3) ----------------
  // Paid guests leave south through this bay. A lit blade sign hangs over the bay and reads from both sides of the pay strip, a header
  // reads from the tills, and three lit mint chevrons on the floor point at the door. All overhead (y >= 2.85) or inlaid flat: no barrier.
  const EXX = -17
  for (const s of [-1, 1]) beam([EXX + s * 1.3, 3.3, 1.0], [EXX + s * 1.3, 3.95, 1.0], 0.012, PLUM)
  put('box', EXX, 3.05, 1.0, 0.06, 0.52, 2.6, PLUM) // blade core between the two faces
  put('box', EXX, 3.32, 1.0, 0.085, 0.03, 2.66, GOLD, 0, 0, 0, true) // overhead brass cap rail (y >= 2.85)
  sign('Exit', EXX - 0.04, 3.05, 1.0, 2.3, 0.44, '#12504c', W, '#c2f7bf') // seen from the west tills
  sign('Exit', EXX + 0.04, 3.05, 1.0, 2.3, 0.44, '#12504c', PI / 2, '#c2f7bf') // seen from till 10 and the east end
  sign('Exit', EXX, 2.9, 2.7, 2.6, 0.4, '#12504c', PI, '#c2f7bf') // header facing the tills
  put('box', EXX, 3.115, 2.7, 2.66, 0.03, 0.06, GOLD, 0, 0, 0, true) // overhead header brass rail (y >= 2.85)
  for (const zz of [2.2, 1.55, 0.9])
    for (const s of [-1, 1]) box(EXX + s * 0.26, Y + 0.012, zz + 0.09, 0.6, 0.008, 0.1, '#38efd2', 0, s * 0.7, 0, true)
  // Staged queue burst for review shots only (STARPOST_BURST=1 at build time): low-poly alien queue figures, never visible by default.
  if (typeof process !== 'undefined' && process.env && process.env.STARPOST_BURST === '1') {
    LX.forEach((x0, i) => {
      for (let k = 0; k < 4; k++) {
        const fx = x0 + 1.475 + (randomAt(i * 9 + k) - 0.5) * 0.5,
          fz = 6.6 + k * 1.05,
          c = ['#ff9ec0', '#8affc0', '#8ad0ff', '#ffc070', '#c8a8ff'][(i + k) % 5]
        put('box', fx, Y + 0.45, fz, 0.42, 0.9, 0.3, c)
        put('seed', fx, Y + 1.08, fz, 0.2, 0.2, 0.2, c)
        for (const s of [-1, 1]) beam([fx + s * 0.08, Y + 1.25, fz], [fx + s * 0.16, Y + 1.55, fz], 0.015, c)
      }
    })
  }
  return {fasciaPos, fasciaUv, fasciaNrm, lacqPos, lacqUv, lacqNrm, lacqRgb}
}
