// Clockwork Garden shell: rose-terrazzo compass floor, sunlit conservatory walls, arched skylight vault, wall gears & hanging lanterns.
import {Set3, PI, TAU, block, turned, slab, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  TIMBER,
  PLUM_WOOD,
  ROSE_FLOOR,
  CREAM_STONE,
  TEAL_ENAMEL,
  LAMP_WARM,
  LAMP_SUN,
  LAMP_SKYLIGHT,
  LAMP_AMBER,
  LEAF_EMERALD,
  LEAF_CHARTREUSE,
} from './looks.mjs'
import {addGear, addEscapement, addWindUpKey} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('shell')

  // Room dimensions in local frame (ORIGIN = [-27.4, 6.08, -44.0]):
  // West wall x = -8.05, East wall x = +1.35, North wall z = -7.8, South wall z = +4.85, Ceiling y = 4.70
  const xW = -8.05,
    xE = 1.35,
    xMid = (xW + xE) / 2 // -3.35
  const zN = -7.8,
    zS = 4.85,
    zMid = (zN + zS) / 2 // -1.475
  const W = xE - xW, // 9.4
    D = zS - zN, // 12.65
    H = 4.7

  // ---- 1. Rose-terrazzo floor with inlaid brass clock-compass medallion ----
  s.add('resin', block(W + 0.4, 0.12, D + 0.4, 0.01), {at: [xMid, -0.06, zMid], ...ROSE_FLOOR})

  // Pale stone border frame around perimeter
  for (const [bx, bz, bw, bd] of [
    [xMid, zN + 0.25, W, 0.5],
    [xMid, zS - 0.25, W, 0.5],
    [xW + 0.25, zMid, 0.5, D],
    [xE - 0.25, zMid, 0.5, D],
  ]) {
    s.add('stone', block(bw, 0.018, bd, 0.005), {at: [bx, 0.006, bz], ...CREAM_STONE})
  }

  // Inlaid brass compass & sundial medallion in center of floor
  const cX = -3.8,
    cZ = -1.2
  for (const [r, t] of [[2.85, 0.032], [2.25, 0.02], [1.15, 0.026], [0.42, 0.03]]) {
    s.add('brass', ring(r, t, {n: 36, m: 6}), {at: [cX, 0.008, cZ], turn: [PI / 2, 0, 0], smooth: 45, ...POLISHED_BRASS})
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    const r0 = i % 3 === 0 ? 0.42 : 1.15
    const r1 = 2.85
    const len = r1 - r0
    const mid = (r0 + r1) / 2
    s.add('brass', block(i % 3 === 0 ? 0.048 : 0.024, 0.014, len, 0.003), {
      at: [cX + Math.sin(a) * mid, 0.007, cZ + Math.cos(a) * mid],
      turn: [0, a, 0],
      ...BRASS,
    })
  }
  // Subtle brass floor divider strips extending to the walls
  for (const gz of [-5.2, -1.2, 2.6]) {
    s.add('brass', block(W - 0.9, 0.012, 0.028, 0.003), {at: [xMid, 0.006, gz], ...AGED_BRASS})
  }

  // ---- 2. West Gallery Wall (x = -8.05): plum wainscot, walnut pilasters, arched sunlit stained-glass clerestory ----
  s.add('paintedWood', block(0.16, H, D + 0.2, 0.01), {at: [xW - 0.08, H / 2, zMid], along: 'y', ...PLUM_WOOD})
  // Lower timber wainscot & brass cap rail
  s.add('wood', block(0.12, 0.96, D, 0.012), {at: [xW + 0.04, 0.48, zMid], along: 'z', ...TIMBER})
  s.add('brass', block(0.15, 0.065, D, 0.012), {at: [xW + 0.06, 0.98, zMid], ...POLISHED_BRASS})
  s.add('brass', block(0.14, 0.09, D, 0.012), {at: [xW + 0.06, 0.05, zMid], ...AGED_BRASS})
  // Upper cornice beam
  s.add('wood', block(0.24, 0.22, D, 0.02), {at: [xW + 0.08, H - 0.14, zMid], along: 'z', ...TIMBER})
  s.add('brass', block(0.26, 0.06, D, 0.01), {at: [xW + 0.1, H - 0.26, zMid], ...POLISHED_BRASS})

  // 6 West wall bays with walnut pilasters, brass arches & glowing amber-glass clerestory windows
  const wBays = [-7.6, -5.55, -3.5, -1.45, 0.6, 2.65, 4.7]
  for (const bz of wBays) {
    s.add('wood', block(0.22, H - 0.2, 0.2, 0.02), {at: [xW + 0.08, H / 2 - 0.05, bz], along: 'y', ...TIMBER})
    for (const cy of [1.02, 2.9, 4.35]) {
      s.add('brass', block(0.26, 0.085, 0.25, 0.012), {at: [xW + 0.09, cy, bz], ...BRASS})
    }
  }
  for (let i = 0; i < wBays.length - 1; i++) {
    const bz = (wBays[i] + wBays[i + 1]) / 2
    const span = wBays[i + 1] - wBays[i] - 0.28
    // Glowing sunlit conservatory transom window in upper bay
    s.add('lamp', block(0.05, 1.15, span * 0.88, 0.008), {at: [xW + 0.02, 3.68, bz], ...LAMP_SUN})
    // Brass arched mullion framing the glowing window
    s.add('brass', ring(span * 0.44, 0.036, {n: 16, m: 6, arc: PI}), {at: [xW + 0.06, 3.55, bz], turn: [0, PI / 2, 0], smooth: 40, ...POLISHED_BRASS})
    s.add('brass', block(0.06, 0.04, span * 0.9, 0.006), {at: [xW + 0.06, 3.12, bz], ...BRASS})
    for (const dz of [-0.32, 0, 0.32]) {
      s.add('brass', block(0.05, 1.05, 0.026, 0.004), {at: [xW + 0.06, 3.65, bz + dz], ...AGED_BRASS})
    }
    // Lower recessed brass arch frame behind gears/stations
    s.add('brass', ring(span * 0.43, 0.028, {n: 14, m: 6, arc: PI}), {at: [xW + 0.04, 2.0, bz], turn: [0, PI / 2, 0], smooth: 40, ...AGED_BRASS})
  }

  // Horizontal brass drive shaft & interlocking decorative wall gears along West wall
  s.add('brass', tube([[xW + 0.1, 1.92, -7.2], [xW + 0.1, 1.92, 4.2]], 0.024, {n: 8, straight: true}), {smooth: 40, ...POLISHED_BRASS})
  const wallGears = [
    [-6.55, 2.05, 0.52, 12, false],
    [-5.85, 1.58, 0.28, 10, true],
    [-4.52, 2.15, 0.56, 12, false],
    [-3.82, 1.62, 0.3, 10, true],
    [-2.48, 2.05, 0.54, 12, false],
    [-0.42, 2.12, 0.58, 12, false],
    [0.22, 1.65, 0.28, 10, true],
    [1.62, 2.08, 0.5, 12, false],
    [3.65, 2.15, 0.52, 12, false],
  ]
  for (const [gz, gy, r, teeth, esc] of wallGears) {
    if (esc) {
      addEscapement(s, 'brass', POLISHED_BRASS, {R: r, teeth, depth: 0.035, at: [xW + 0.11, gy, gz], turn: [0, PI / 2, 0.3 * gz]})
    } else {
      addGear(s, 'brass', AGED_BRASS, {R: r, teeth, depth: 0.04, spokes: 4, at: [xW + 0.09, gy, gz], turn: [0, PI / 2, 0.4 * gz]})
    }
  }
  // Decorative wall-mounted wind-up keys on West pilasters
  for (const [kz, ky, ang] of [[-4.52, 2.85, -0.35], [-0.42, 2.85, 0.35], [3.65, 2.88, -0.25]]) {
    addWindUpKey(s, {scale: 0.36, at: [xW + 0.12, ky, kz], turn: [0, PI / 2, ang]})
  }

  // ---- 3. North Wall (z = -7.8): flanks the Glass Movement showcase with stained-glass bays ----
  s.add('paintedWood', block(W + 0.2, H, 0.16, 0.01), {at: [xMid, H / 2, zN - 0.08], along: 'y', ...PLUM_WOOD})
  s.add('wood', block(W, 0.96, 0.12, 0.012), {at: [xMid, 0.48, zN + 0.04], along: 'x', ...TIMBER})
  s.add('brass', block(W, 0.065, 0.15, 0.012), {at: [xMid, 0.98, zN + 0.06], ...POLISHED_BRASS})
  s.add('wood', block(W, 0.22, 0.24, 0.02), {at: [xMid, H - 0.14, zN + 0.08], along: 'x', ...TIMBER})
  s.add('brass', block(W, 0.06, 0.26, 0.01), {at: [xMid, H - 0.26, zN + 0.1], ...POLISHED_BRASS})

  // North pilasters and flanking sunlit windows (center x = -3.4 is reserved for Glass Movement)
  for (const px of [-7.85, -5.55, -1.25, 1.15]) {
    s.add('wood', block(0.22, H - 0.2, 0.22, 0.02), {at: [px, H / 2 - 0.05, zN + 0.08], along: 'y', ...TIMBER})
    for (const cy of [1.02, 2.9, 4.35]) {
      s.add('brass', block(0.26, 0.085, 0.26, 0.012), {at: [px, cy, zN + 0.09], ...BRASS})
    }
  }
  for (const wx of [-6.7, -0.05]) {
    // Tall sunlit conservatory window bay on each side of Glass Movement
    s.add('lamp', block(1.75, 2.45, 0.05, 0.008), {at: [wx, 2.68, zN + 0.02], ...LAMP_SUN})
    s.add('brass', ring(0.86, 0.042, {n: 16, m: 6, arc: PI}), {at: [wx, 3.15, zN + 0.07], smooth: 40, ...POLISHED_BRASS})
    for (const dx of [-0.42, 0, 0.42]) {
      s.add('brass', block(0.032, 2.35, 0.055, 0.004), {at: [wx + dx, 2.65, zN + 0.07], ...BRASS})
    }
    for (const wy of [1.85, 2.5, 3.15]) {
      s.add('brass', block(1.78, 0.035, 0.055, 0.004), {at: [wx, wy, zN + 0.07], ...BRASS})
    }
    addGear(s, 'brass', AGED_BRASS, {R: 0.36, teeth: 12, depth: 0.035, spokes: 4, at: [wx, 1.48, zN + 0.12], turn: [0, 0, 0.3]})
  }

  // ---- 4. East Wall (x = +1.35): timber posts, brass gallery balustrade & upper sunlit clerestory ----
  s.add('paintedWood', block(0.16, H, D + 0.2, 0.01), {at: [xE + 0.08, H / 2, zMid], along: 'y', ...PLUM_WOOD})
  s.add('wood', block(0.14, 1.05, D, 0.014), {at: [xE - 0.04, 0.525, zMid], along: 'z', ...TIMBER})
  s.add('brass', block(0.18, 0.07, D, 0.012), {at: [xE - 0.06, 1.08, zMid], ...POLISHED_BRASS})
  s.add('wood', block(0.24, 0.22, D, 0.02), {at: [xE - 0.08, H - 0.14, zMid], along: 'z', ...TIMBER})
  for (const bz of wBays) {
    s.add('wood', block(0.22, H - 0.2, 0.2, 0.02), {at: [xE - 0.08, H / 2 - 0.05, bz], along: 'y', ...TIMBER})
    for (const cy of [1.1, 3.0, 4.35]) {
      s.add('brass', block(0.26, 0.085, 0.24, 0.012), {at: [xE - 0.09, cy, bz], ...BRASS})
    }
  }
  for (let i = 0; i < wBays.length - 1; i++) {
    const bz = (wBays[i] + wBays[i + 1]) / 2
    const span = wBays[i + 1] - wBays[i] - 0.28
    s.add('lamp', block(0.05, 1.4, span * 0.86, 0.008), {at: [xE - 0.02, 3.55, bz], ...LAMP_SUN})
    s.add('brass', ring(span * 0.43, 0.036, {n: 14, m: 6, arc: PI}), {at: [xE - 0.06, 3.45, bz], turn: [0, PI / 2, 0], smooth: 40, ...POLISHED_BRASS})
    addGear(s, 'brass', AGED_BRASS, {R: 0.42, teeth: 14, depth: 0.035, spokes: 5, at: [xE - 0.1, 1.95, bz], turn: [0, PI / 2, 0.25 * i]})
  }

  // ---- 5. South Wall (z = +4.85): grand arched conservatory entrance portal ----
  s.add('paintedWood', block(W + 0.2, H, 0.18, 0.01), {at: [xMid, H / 2, zS + 0.09], along: 'y', ...PLUM_WOOD})
  s.add('wood', block(W, 0.96, 0.14, 0.012), {at: [xMid, 0.48, zS - 0.04], along: 'x', ...TIMBER})
  s.add('brass', block(W, 0.065, 0.16, 0.012), {at: [xMid, 0.98, zS - 0.06], ...POLISHED_BRASS})
  // Decorative portal arch on South wall so reverse camera angles look framed & architectural
  for (const px of [-5.2, -1.5]) {
    s.add('wood', block(0.28, H - 0.2, 0.28, 0.025), {at: [px, H / 2 - 0.05, zS - 0.1], along: 'y', ...TIMBER})
    s.add('brass', block(0.34, 0.1, 0.34, 0.015), {at: [px, 3.15, zS - 0.1], ...POLISHED_BRASS})
  }
  s.add('brass', ring(1.85, 0.075, {n: 24, m: 8, arc: PI}), {at: [-3.35, 2.75, zS - 0.12], smooth: 45, ...POLISHED_BRASS})
  s.add('lamp', block(3.1, 1.1, 0.06, 0.01), {at: [-3.35, 3.65, zS - 0.04], ...LAMP_SUN})
  // Flanking stained-glass windows on South wall with brass mullions
  for (const sx of [-6.65, -0.05]) {
    s.add('lamp', block(1.6, 2.1, 0.05, 0.008), {at: [sx, 2.55, zS - 0.03], ...LAMP_SUN})
    s.add('brass', ring(0.8, 0.036, {n: 14, m: 6, arc: PI}), {at: [sx, 2.9, zS - 0.07], smooth: 40, ...POLISHED_BRASS})
    for (const dx of [-0.4, 0, 0.4]) {
      s.add('brass', block(0.032, 2.05, 0.055, 0.004), {at: [sx + dx, 2.55, zS - 0.07], ...BRASS})
    }
    for (const wy of [1.88, 2.42, 2.9]) {
      s.add('brass', block(1.62, 0.034, 0.055, 0.004), {at: [sx, wy, zS - 0.07], ...BRASS})
    }
  }

  // ---- 6. Vaulted Conservatory Ceiling, Skylight Oculus & Hanging Sun-Lanterns ----
  // Outer ceiling deck
  s.add('paintedWood', block(W + 0.4, 0.14, D + 0.4, 0.01), {at: [xMid, H + 0.07, zMid], ...PLUM_WOOD})
  // Central glowing golden-hour glass skylight vault running along the gallery
  s.add('lamp', block(3.8, 0.06, D - 1.6, 0.01), {at: [xMid, H - 0.02, zMid], ...LAMP_SKYLIGHT})
  // Brass skylight coffer grid
  for (const sx of [-5.25, -4.3, -3.35, -2.4, -1.45]) {
    s.add('brass', block(0.065, 0.09, D - 1.4, 0.008), {at: [sx, H - 0.06, zMid], ...BRASS})
  }

  // Bowed walnut & brass transverse arch ribs spanning across the room at each bay
  for (const bz of wBays) {
    const pts = Array.from({length: 13}, (_, i) => {
      const t = i / 12
      const x = xW + 0.1 + t * (W - 0.2)
      const arch = Math.sin(t * PI) * 0.48
      return [x, H - 0.56 + arch, bz]
    })
    s.add('wood', tube(pts, 0.095, {n: 6, steps: 12, straight: true}), {smooth: 0, ...TIMBER})
    const bPts = pts.map(([x, y, z]) => [x, y - 0.07, z])
    s.add('brass', tube(bPts, 0.035, {n: 6, steps: 12, straight: true}), {smooth: 35, ...POLISHED_BRASS})
  }

  // Three ornate hanging brass sun-lantern chandeliers down the center spine
  for (const lz of [1.4, -1.6, -4.6]) {
    const lx = -3.6
    // Suspension chain rod
    s.add('brass', tube([[lx, H - 0.05, lz], [lx, 3.92, lz]], 0.022, {n: 8, straight: true}), {smooth: 40, ...POLISHED_BRASS})
    // Outer brass armillary rings
    s.add('brass', ring(0.42, 0.024, {n: 20, m: 6}), {at: [lx, 3.82, lz], turn: [PI / 2, 0, 0], smooth: 45, ...POLISHED_BRASS})
    s.add('brass', ring(0.32, 0.018, {n: 18, m: 6}), {at: [lx, 3.82, lz], turn: [0.45, 0.5, 0], smooth: 45, ...BRASS})
    s.add('brass', ring(0.32, 0.018, {n: 18, m: 6}), {at: [lx, 3.82, lz], turn: [-0.45, -0.5, 0], smooth: 45, ...BRASS})
    // Glowing amber globe core
    s.add('lamp', ball(0.2, 2), {at: [lx, 3.82, lz], smooth: 60, ...LAMP_WARM})
    // Decorative brass finial below
    s.add('brass', turned([[0, 0], [0.06, 0.05], [0.025, 0.14], [0, 0.2]], 10), {at: [lx, 3.42, lz], smooth: 40, ...POLISHED_BRASS})
  }

  // Trailing conservatory botanical vines draping from upper West & East ribs
  for (const [vx, vz, dir] of [
    [-7.3, -5.55, 1],
    [-7.3, -3.5, 1],
    [-7.3, -1.45, 1],
    [-7.3, 0.6, 1],
    [-7.3, 2.65, 1],
    [0.7, -5.55, -1],
    [0.7, -1.45, -1],
    [0.7, 2.65, -1],
  ]) {
    const vine = tube(
      [
        [vx, 4.2, vz],
        [vx + dir * 0.35, 3.85, vz + 0.18],
        [vx + dir * 0.55, 3.35, vz - 0.12],
        [vx + dir * 0.42, 2.85, vz + 0.15],
      ],
      0.018,
      {n: 6, steps: 10},
    )
    s.add('brass', vine, {smooth: 40, ...AGED_BRASS})
    for (let k = 0; k < 5; k++) {
      const t = k / 4
      const lf = leaf(0.36, 0.15, 0.5, 4)
      s.add('leaf', lf, {
        at: [vx + dir * (0.2 + 0.3 * Math.sin(t * PI)), 4.1 - t * 1.15, vz + (k % 2 ? 0.12 : -0.12)],
        turn: [0.7 + t * 0.5, dir * 1.2 + k * 0.9, 0.3],
        smooth: 80,
        ...(k % 2 ? LEAF_CHARTREUSE : LEAF_EMERALD),
      })
    }
  }

  // Two brass wall sconces on the South portal piers
  for (const sx of [-5.2, -1.5]) {
    s.add('brass', block(0.14, 0.24, 0.08, 0.015), {at: [sx, 2.45, zS - 0.24], ...POLISHED_BRASS})
    s.add('lamp', ball(0.12, 1), {at: [sx, 2.52, zS - 0.34], smooth: 50, ...LAMP_AMBER})
    s.add('enamel', turned([[0, 0], [0.14, 0.04], [0.06, 0.14], [0, 0.18]], 10), {at: [sx, 2.62, zS - 0.34], smooth: 35, ...TEAL_ENAMEL})
  }

  return {group: s.finish()}
}
