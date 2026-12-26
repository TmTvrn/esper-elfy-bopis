// Glossy dark-blue resin racing floor, glowing lime lane dashes, launch-bay painted border, and curved tire skid marks.
import {Set3, block, tube, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('floor')

  // Deep glossy indigo-blue poured resin floor
  s.add('resin', block(24, 0.08, 26, 0.01), {
    at: [-2.0, -0.04, -10.5],
    a: '#1a3a7a',
    b: '#0a1638',
    c: '#2e74b8',
    k: [0.45, 0.35, 0, 0],
    rough: 0.14,
    coat: 1,
    calm: true,
    veil: 0.32,
  })

  // Subtle floor expansion seams
  for (const x of [-6.5, -3.5, -0.5, 2.5, 5.5]) {
    s.add('steel', block(0.018, 0.006, 22, 0.002), {at: [x, 0.001, -9.5], a: '#1c2438', b: '#0d1220', rough: 0.65, wear: 0.4})
  }
  for (const z of [-2.0, -5.0, -8.0, -11.0, -14.0]) {
    s.add('steel', block(20, 0.006, 0.018, 0.002), {at: [-1.5, 0.001, z], a: '#1c2438', b: '#0d1220', rough: 0.65, wear: 0.4})
  }

  // Painted pale-cream launch bay border rectangle around LOW LANE & HIGH LANE
  const borderMat = {a: '#d8cfa8', b: '#78725a', c: '#b8ae88', rough: 0.55, wear: 0.55, coat: 0.15}
  s.add('enamel', block(2.65, 0.008, 0.055, 0.002), {at: [-2.35, 0.003, -2.02], ...borderMat})
  s.add('enamel', block(0.055, 0.008, 4.6, 0.002), {at: [-1.05, 0.003, -4.32], ...borderMat})
  s.add('enamel', block(0.055, 0.008, 4.6, 0.002), {at: [-3.65, 0.003, -4.32], ...borderMat})

  // Glowing lime-green floor lane dashes: horizontal run across foreground, 90-degree corner, then receding along +x aisle
  const lime = {a: '#c2ff24', b: '#78cc10', c: '#eeff90', k: [1.75], rough: 0.25}
  // Foreground horizontal dashes (x from -0.75 to +0.85 at z = -2.85)
  for (let i = 0; i < 4; i++) {
    s.add('lamp', block(0.32, 0.012, 0.11, 0.004), {at: [-0.72 + i * 0.48, 0.004, -2.76 - i * 0.06], turn: [0, -0.12, 0], ...lime})
  }
  // Corner L-arrow at [1.18, -2.98]
  s.add('lamp', block(0.34, 0.012, 0.11, 0.004), {at: [1.08, 0.004, -2.98], turn: [0, -0.12, 0], ...lime})
  s.add('lamp', block(0.11, 0.012, 0.34, 0.004), {at: [1.22, 0.004, -3.14], turn: [0, 0.04, 0], ...lime})

  // Receding lane dashes going back into the hall along x ≈ 1.25 -> 1.55, z from -3.55 to -8.6
  for (let i = 0; i < 10; i++) {
    const t = i / 9
    s.add('lamp', block(0.11, 0.012, 0.34, 0.004), {at: [1.26 + t * 0.32, 0.004, -3.65 - i * 0.56], turn: [0, 0.05, 0], ...lime})
  }

  // Curved dark rubber tire skid marks sweeping across foreground floor
  const skidMat = {a: '#121520', b: '#080a10', c: '#262b3a', rough: 0.78, wear: 0.2, coat: 0.05}
  const skidArc = (cx, cz, r, a0, a1, w) => {
    const pts = []
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * (i / 16)
      pts.push([cx + Math.cos(a) * r, 0.003, cz + Math.sin(a) * r])
    }
    s.add('vinyl', tube(pts, w, {n: 6, steps: 20, straight: true}), {size: [1, 0.12, 1], smooth: 40, ...skidMat})
  }
  skidArc(-3.1, -1.3, 1.35, -0.35, 1.45, 0.04)
  skidArc(-3.1, -1.3, 1.52, -0.30, 1.40, 0.035)
  skidArc(-0.3, -4.6, 1.15, 1.8, 3.6, 0.032)
  skidArc(-0.3, -4.6, 1.30, 1.9, 3.5, 0.028)

  return {group: s.finish(), tick: () => {}}
}
