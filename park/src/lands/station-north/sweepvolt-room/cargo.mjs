// Stacked Alien Cargo Crates on a timber dock pallet + Pressurized Wash-Coolant
// Drum along the west wall (x = -2.65, z = -2.1 .. -1.2).
import {Set3, block, turned, ring, ball, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('cargo')

  // ── 1. TIMBER RECEIVING PALLET (west wall x = -2.62, z = -1.78, touching y = 0) ──
  const px = -2.62, pz = -1.78
  for (const rz of [-0.46, 0, 0.46]) {
    s.add('wood', block(1.06, 0.09, 0.10, 0.008), {at: [px, 0.045, pz + rz], a: '#8c5c34', b: '#4a2c16'})
  }
  for (let i = 0; i < 6; i++) {
    s.add('wood', block(1.08, 0.032, 0.14, 0.005), {
      at: [px, 0.106, pz - 0.45 + i * 0.18], a: '#a67242', b: '#5a381c', wear: 0.24,
    })
  }

  // Helper for ribbed alien freight crate with brass corner bumpers & glowing cyan manifest plate
  const crate = (cx, cy, cz, w, h, d, yaw, col, dark, glowCol) => {
    s.add('enamel', block(w, h, d, 0.025), {at: [cx, cy + h / 2, cz], turn: [0, yaw, 0], a: col, b: dark, wear: 0.18})
    // Horizontal reinforcing ribs
    for (const ry of [0.22, 0.78]) {
      s.add('steel', block(w + 0.03, 0.055, d + 0.03, 0.010), {
        at: [cx, cy + h * ry, cz], turn: [0, yaw, 0], a: '#364052', b: '#1c222e',
      })
    }
    // Brass latches on front (+x facing aisle)
    for (const lz of [-d * 0.24, d * 0.24]) {
      s.add('brass', block(0.035, 0.09, 0.06, 0.008), {
        at: [cx + Math.cos(yaw) * (w / 2 + 0.01) + Math.sin(yaw) * lz, cy + h * 0.52, cz - Math.sin(yaw) * (w / 2 + 0.01) + Math.cos(yaw) * lz],
        turn: [0, yaw, 0], a: '#e6b84c', b: '#7c5214',
      })
    }
    // Glowing alien manifest tag strip facing +x
    s.add('lamp', block(0.024, 0.075, 0.22, 0.005), {
      at: [cx + Math.cos(yaw) * (w / 2 + 0.015), cy + h * 0.52, cz - Math.sin(yaw) * (w / 2 + 0.015)],
      turn: [0, yaw, 0], a: glowCol,
    })
  }

  // Bottom large teal alien cargo crate + bottom ochre crate resting on pallet top (y = 0.122)
  crate(px - 0.04, 0.122, pz - 0.12, 0.86, 0.64, 0.72, 0.06, '#2a7a88', '#143c48', '#68f2ff')
  // Upper stacked amber-ochre alien crate angled slightly on top of the teal crate
  crate(px - 0.06, 0.762, pz - 0.08, 0.68, 0.48, 0.56, -0.14, '#c88438', '#6e4214', '#ffe088')
  // Smaller slate-indigo precision parts box resting beside the amber crate
  crate(px + 0.06, 0.122, pz + 0.42, 0.54, 0.42, 0.40, 0.18, '#465482', '#222a48', '#86e8ff')

  // ── 2. PRESSURIZED WASH-SOLUTION DRUM WITH BRASS GAUGE (beside pallet at x=-2.78, z=-0.92) ──
  const dx = -2.78, dz = -0.92
  s.add('enamel', turned([[0.24, 0], [0.25, 0.06], [0.25, 0.78], [0.23, 0.84], [0, 0.84]], 14), {
    at: [dx, 0, dz], a: '#2e6878', b: '#143642', smooth: 45,
  })
  // Twin rolling steel chimes + safety-yellow hazard band around drum belly
  for (const ry of [0.24, 0.60]) {
    s.add('steel', ring(0.255, 0.018, {n: 16, m: 5}), {at: [dx, ry, dz], turn: [PI / 2, 0, 0], a: '#7c889a', smooth: 40})
  }
  s.add('enamel', turned([[0.256, 0], [0.256, 0.12]], 14), {at: [dx, 0.36, dz], a: '#f0be36', b: '#9a7014', smooth: 45})
  // Brass pressure cap & glowing aqua level sight-glass on top
  s.add('brass', turned([[0.06, 0], [0.06, 0.07], [0.035, 0.12]], 10), {at: [dx + 0.08, 0.84, dz], a: '#e6b84c', smooth: 40})
  s.add('lamp', ball(0.038, 1), {at: [dx + 0.08, 0.96, dz], a: '#6af2ff', smooth: 40})

  // ── 3. WEST-WALL DOCK MANIFEST CLIPBOARD & STATUS BOX (above cargo crates, x=-3.32, y=1.82, z=-1.65) ──
  s.add('steel', block(0.05, 0.62, 0.86, 0.012), {at: [-3.32, 1.82, -1.65], a: '#283242', b: '#141a24'})
  s.add('brass', block(0.03, 0.66, 0.90, 0.008), {at: [-3.34, 1.82, -1.65], a: '#d8a440'})
  // Two clipped cream manifest sheets + glowing cyan telemetry strip neatly inside frame
  s.add('paper', block(0.015, 0.34, 0.22, 0.003), {at: [-3.29, 1.84, -1.90], a: '#f2e8d0'})
  s.add('paper', block(0.015, 0.30, 0.20, 0.003), {at: [-3.29, 1.82, -1.62], a: '#dcece8'})
  s.add('lamp', block(0.018, 0.055, 0.14, 0.004), {at: [-3.29, 1.92, -1.36], a: '#64f2ff'})
  s.add('lamp', block(0.018, 0.055, 0.11, 0.004), {at: [-3.29, 1.80, -1.36], a: '#ffe07a'})

  return {group: s.finish(), tick: () => {}}
}
