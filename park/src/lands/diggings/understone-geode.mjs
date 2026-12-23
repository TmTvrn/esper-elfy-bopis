// The geode breach in the south wall of the tunnel, its induction coupler, the overhead crystal fault and the lit steel ribs.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {createShardlings} from './understone-shardlings.mjs'

const PI = Math.PI

export function buildGeode(cave) {
  const {put} = ctx
  const {
    B,
    inks,
    glTri,
    glowDisc,
    glowCone,
    glowBeam,
    join,
    basaltJoin,
    fan,
    slate,
    teal,
    mint,
    gold,
    grape,
    candy,
    iron,
    plane,
    ring,
    shard,
    coupler,
  } = cave
  const {wallShardling, pocket} = createShardlings(cave)
  // Recess cut into south wall. Every vertex stays strictly outside z=57.0 cart lane.
  const breach = (u, v, d) => [-4.99 - 1.055 * u, 1.391 + 0.95 * v - 0.098 * u, 56.77 + d]
  pocket(breach, true)
  // Displaced wedge-shaped blocks frame the break. Narrow recessed seams
  // between the blocks pick up cyan spill along the inner step only.
  for (let i = 0; i < 16; i++) {
    const angle = (i * PI) / 8,
      depth = 0.076 + 0.058 * randomAt(i + 71)
    const point = (a, r, d) => breach(r * cos(angle + a), r * sin(angle + a), d)
    const crack = (r, d) => [point(-0.184, r, d), point(-0.025, r + 0.04, d + 0.013), point(0.185, r - 0.051, d)]
    const back = crack(1.18 + 0.09 * randomAt(i), -0.04),
      cap = crack(1.065, depth),
      lip = crack(0.963, depth + 0.017)
    basaltJoin(back, cap, iron, slate, false)
    basaltJoin(cap, lip, slate, ['#62385e', '#433366', '#357084'], false)
    join(lip, crack(0.92, 0.012), teal, ['#209b99', '#61e0b9', '#156777'], false)
    if (i % 3 === 1)
      shard(
        breach,
        0.99 * cos(angle),
        0.99 * sin(angle),
        1.15 * cos(angle + 0.032),
        1.15 * sin(angle + 0.032),
        0.036,
        0.166,
        grape,
        candy,
        5,
      )
  }
  const main = (u, v, d) => [-4.98 - 1.19 * u - 0.48 * d, 1.55 + 1.04 * v, Math.min(56.976, 56.885 - 0.047 * u + 0.46 * d)]
  wallShardling(main)
  {
    // two thin mint pulses and chips between the reaching claw and the coupler
    const ringGl = (cx, cy, rx, ry, w, I) => {
      const n = 16
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * PI) / n,
          b = ((i + 1) * 2 * PI) / n
        const P = (r, t) => [cx + rx * r * cos(t), cy + ry * r * sin(t), 56.9]
        glTri(P(1, a), P(1, b), P(1 - w, b), '#7affdf', I, '#7affdf', I, '#7affdf', 0)
        glTri(P(1, a), P(1 - w, b), P(1 - w, a), '#7affdf', I, '#7affdf', 0, '#7affdf', 0)
        glTri(P(1 + w, a), P(1 + w, b), P(1, b), '#7affdf', 0, '#7affdf', 0, '#7affdf', I)
        glTri(P(1 + w, a), P(1, b), P(1, a), '#7affdf', 0, '#7affdf', I, '#7affdf', I)
      }
    }
    ringGl(-4.3, 0.78, 0.13, 0.2, 0.35, 0.5)
    ringGl(-4.2, 0.74, 0.09, 0.14, 0.35, 0.4)
    for (const [x, y, z, r, c] of [
      [-4.12, 0.98, 56.9, 0.03, '#ffb83c'],
      [-4.36, 1.06, 56.9, 0.022, '#d38bff'],
      [-4.52, 0.9, 56.9, 0.028, '#7affdf'],
      [-4.0, 0.6, 56.9, 0.02, '#ffb83c'],
      [-4.27, 1.2, 56.9, 0.018, '#ffe27a'],
    ])
      put('stone', x, y, z, r, r * 1.3, r, c, 0.3, x * 9, 0.6, true)
  }
  // Four heavy bolted copper-and-gold containment clamps gripping the hero geode rim
  for (const a of [0.56, -0.14, -0.94, 2.38]) {
    const x = -4.99 - 0.87 * cos(a),
      y = 1.391 + 0.83 * sin(a) - 0.1 * cos(a)
    B(x, y, 56.904, 0.285, 0.132, 0.088, '#bf642a', 0, 0, -a, true)
    B(x, y + 0.046, 56.95, 0.255, 0.018, 0.016, '#ffd06e', 0, 0, -a, true)
    B(x, y - 0.042, 56.948, 0.245, 0.014, 0.014, '#8b3f1c', 0, 0, -a)
    for (const off of [-0.068, 0.068]) {
      const bx = x + off * cos(a),
        by = y - off * sin(a)
      fan([bx, by, 56.97], ring(plane(bx, by, 56.955), 0.032, 0.032, 0, 6), gold, '#fff2ac')
    }
  }
  const sx = -4.439
  const base = (u, v, d) => [sx + u, d, Math.min(56.96, 56.82 + v * 0.32)]
  for (const [y, r, h, k, inks] of [[0.084, 0.34, 0.175, 0.3, iron], [0.175, 0.3, 0.28, 0.245, gold], [0.28, 0.245, 0.306, 0.22, iron]]) {
    join(ring(base, r, r, y, 10), ring(base, k, k, h, 10), inks, inks)
  }
  // Four armored golden buttress feet + glowing amber core slot on the pedestal base
  for (const a of [0.35, 1.15, 2.0, 2.8]) {
    const fx = sx + 0.28 * cos(a),
      fz = Math.min(56.93, 56.82 + 0.11 * sin(a))
    B(fx, 0.182, fz, 0.078, 0.185, 0.072, '#e38f25', 0, a, 0, true)
    B(fx, 0.245, fz, 0.062, 0.024, 0.062, '#ffe78a', 0, a, 0, true)
  }
  B(sx, 0.195, 56.915, 0.11, 0.088, 0.024, '#ff8c1a', 0, 0, 0, true)
  B(sx, 0.195, 56.929, 0.068, 0.048, 0.014, '#fff49e', 0, 0, 0, true)
  fan(base(0, 0, 0.314), ring(base, 0.224, 0.224, 0.306, 10), mint, '#f2fff8')
  coupler((u, v, d) => [sx - 0.861 * u - 0.42 * d, 0.625 + v, Math.min(56.96, 56.895 - 0.22 * u + 0.55 * d)], 0.168)
  for (const [y, r] of [[0.362, 0.182], [0.445, 0.282]])
    join(ring(base, r, r, y, 16), ring(base, r + 0.015, r + 0.015, y + 0.007, 16), mint, mint)
  // Hovering cyan magnetic levitation halo & beam under the coupler
  glowDisc((u, v, d) => [sx + u, 0.33 + d, Math.min(56.96, 56.84 + v * 0.45)], 0.36, 0.36, 0, '#58ffec', 0.36, '#1cd4d4', 0.12, 16)
  glowDisc((u, v, d) => [sx + u, 0.625 + v, 56.895 + d], 0.28, 0.28, 0, '#5cfff0', 0.22, '#c842ff', 0.08, 14)
  glowCone(sx, 0.54, 56.84, 0.12, 0.31, 0.24, '#38f5e0', 0.16, 10)
  for (let i = 0; i < 9; i++)
    put(
      'stone',
      sx + (0.27 + randomAt(i) * 0.086) * (i % 2 ? 1 : -1),
      0.4 + randomAt(i + 16) * 0.418,
      56.935,
      0.023,
      0.034,
      0.023,
      i % 3 ? '#bd88e6' : '#7affdf',
      0.28,
      i,
      0.7,
      true,
    )
  // Armored floor power cable snaking from induction pedestal westward into south rock
  for (let i = 0; i < 6; i++) {
    const x0 = -4.68 - i * 0.24,
      z0 = 56.88 - 0.022 * Math.sin(i * 1.1)
    B(x0, 0.122, z0, 0.26, 0.046, 0.046, '#241934', 0, 0.08 * Math.cos(i), 0)
    B(x0, 0.124, z0, 0.056, 0.064, 0.064, '#ff7a24', 0, 0.08 * Math.cos(i), 0, true)
  }
  // Overhead cyan crystal fault in folded cavern layers (strictly y >= 2.65 over lane).
  const fault = [[-6.8, 57.42], [-6.15, 57.94], [-5.72, 57.82], [-5.45, 58.61], [-4.94, 58.86], [-4.69, 59.49], [-4.21, 59.63]]
  let last, edge
  for (const [mix, yRoof, inks] of [
    [-1, 2.76, slate],
    [-0.61, 2.665, slate],
    [-0.29, 2.69, slate],
    [-0.11, 2.655, teal],
    [-0.043, 2.688, mint],
    [0.036, 2.72, ['#f2fff6', '#58fff0']],
    [0.135, 2.668, teal],
    [0.43, 2.71, slate],
    [0.7, 2.655, slate],
    [1, 2.76, slate],
  ]) {
    const row = fault.map(([x, z], i) => [x, yRoof + 0.036 * randomAt(i + mix), z + Math.abs(mix) * ((mix < 0 ? 56.71 : 60.41) - z)])
    if (last) join(last, row, edge, inks, false)
    last = row
    edge = inks
  }
  // Faceted 3D cyan crystal ridges along the fault fissure + subtle volumetric light shafts
  for (let i = 0; i < fault.length - 1; i++) {
    const [x0, z0] = fault[i],
      [x1, z1] = fault[i + 1]
    const xm = (x0 + x1) / 2,
      zm = (z0 + z1) / 2
    const pFault = (u, v, d) => [xm + u, 2.705 + d, zm + v]
    const dir = i % 2 ? 1 : -1
    shard(pFault, -0.12, 0.04 * dir, 0.16, -0.06 * dir, 0.055, -0.025, teal, mint, 5)
    if (i >= 2 && i <= 4) {
      glowDisc((u, v, d) => [xm + u, 2.67 + d, zm + v], 0.42, 0.34, 0, '#54ffec', 0.18, '#18b8c4', 0.06, 12)
    }
  }
  // Delicate diagonal volumetric cyan sunbeam shafts descending from the overhead fault
  glowBeam([-5.58, 2.68, 58.48], [-5.08, 2.68, 58.82], [-4.62, 1.18, 58.28], [-4.12, 1.18, 58.62], '#4cf5e6', 0.072)
  glowBeam([-5.12, 2.68, 58.86], [-4.76, 2.68, 59.22], [-4.35, 1.35, 58.68], [-3.98, 1.35, 59.04], '#6effef', 0.058)
  // Rhythmic overhead cavern steel-and-strata ribs with glowing amber ceiling light troughs
  // Every beam bottom stays strictly y >= 2.66 (>= 2.58 m clear headroom above Y0).
  const ribXs = [-4.0, -3.15, -2.25, -1.35]
  for (let r = 0; r < ribXs.length; r++) {
    const rx = ribXs[r],
      isMain = r === 0
    B(rx, 2.735, 58.5, isMain ? 0.46 : 0.28, 0.14, 3.08, '#231528')
    B(rx, 2.668, 58.5, isMain ? 0.5 : 0.31, 0.018, 3.1, '#3a2542')
    // Riveted bronze side flanges outside the 3.0 m lane
    for (const zf of [56.94, 60.06]) {
      B(rx, 2.73, zf, isMain ? 0.48 : 0.3, 0.155, 0.065, '#8e4e27')
      B(rx - 0.1, 2.73, zf, 0.042, 0.042, 0.078, '#ffcf6b', 0, 0, 0, true)
    }
    // Recessed glowing amber ceiling light slots on the main and second ribs
    if (r < 2) {
      const count = r === 0 ? 4 : 3,
        span = r === 0 ? 0.6 : 0.76,
        zStart = r === 0 ? 57.6 : 57.74
      for (let i = 0; i < count; i++) {
        const z = zStart + i * span
        const xf = rx - (isMain ? 0.24 : 0.15)
        B(xf, 2.722, z, 0.062, 0.118, r === 0 ? 0.522 : 0.58, '#96522e')
        B(xf - 0.041, 2.722, z, 0.028, 0.078, r === 0 ? 0.449 : 0.5, '#ffa020', 0, 0, 0, true)
        B(xf - 0.056, 2.719, z, 0.008, 0.042, r === 0 ? 0.397 : 0.44, '#fff082', 0, 0, 0, true)
        glowDisc((u, v, d) => [xf - 0.07 - d, 2.715 + v, z + u], 0.32, 0.14, 0, '#ffae33', r === 0 ? 0.24 : 0.16, '#ff6a14', 0.06, 10)
      }
    }
  }
  // Warm recessed amber ceiling light bays between ribs #1 and #2 (y = 2.755)
  for (const z of [57.65, 58.5, 59.35]) {
    B(-3.58, 2.765, z, 0.38, 0.024, 0.56, '#9b5126')
    B(-3.58, 2.752, z, 0.3, 0.016, 0.48, '#ffad26', 0, 0, 0, true)
    B(-3.58, 2.744, z, 0.2, 0.01, 0.38, '#fff299', 0, 0, 0, true)
    glowCone(-3.58, 2.74, z, 0.18, 1.95, 0.55, '#ffa630', 0.085, 10)
  }
}
