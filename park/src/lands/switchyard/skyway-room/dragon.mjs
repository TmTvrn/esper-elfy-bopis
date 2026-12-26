// Hanging purple dragon-like flying car with glowing orange jaw, metal teeth, vibrant flame fins, twin exhaust pods, and hanging cables.
import {Set3, block, hull, turned, tube, slab, ball, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('dragon')
  const pivot = s.part('hover', [-3.48, 3.58, -4.55])

  const purple = {a: '#7c36be', b: '#2e1058', c: '#ba70f8', rough: 0.24, wear: 0.28, coat: 0.8}
  const flameOrange = {a: '#ff9020', b: '#b03008', c: '#ffe850', rough: 0.24, wear: 0.18, coat: 0.65}
  const steel = {a: '#8492a8', b: '#303646', c: '#c4d0e4', rough: 0.32, wear: 0.35}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.32}
  const teethMat = {a: '#f4f0e8', b: '#8e867c', c: '#ffffff', rough: 0.24, coat: 0.55}
  const glow = {a: '#ff9e24', b: '#cc4808', c: '#fff8b0', k: [2.05], rough: 0.18}

  const yaw = -0.22
  const pitch = 0.14
  const roll = -0.08
  const turn = [pitch, yaw, roll]

  // Suspension chains up to ceiling
  s.add('steel', tube([[-4.15, 3.9, -4.3], [-4.15, 5.15, -4.3]], 0.024, {n: 6, straight: true}), {smooth: 40, ...steel})
  s.add('steel', tube([[-2.85, 4.05, -4.8], [-2.85, 5.15, -4.8]], 0.024, {n: 6, straight: true}), {smooth: 40, ...steel})

  // Main faceted purple dragon fuselage (~15% chunkier)
  s.add('enamel', hull([
    [-1.34, 0.06, 0.26], [-1.34, 0.06, -0.26],
    [-0.88, 0.50, 0.38], [-0.88, 0.50, -0.38],
    [0.28, 0.62, 0.50], [0.28, 0.62, -0.50],
    [1.08, 0.32, 0.34], [1.08, 0.32, -0.34],
    [0.96, -0.24, 0.30], [0.96, -0.24, -0.30],
    [-0.18, -0.42, 0.44], [-0.18, -0.42, -0.44],
    [-1.08, -0.28, 0.32], [-1.08, -0.28, -0.32],
  ]), {into: 'hover', turn, ...purple})

  // Swept dorsal crest & vibrant yellow-orange flame-tip horns
  for (const [dy, dz, len] of [[0.56, 0.18, 0.96], [0.64, 0, 1.16], [0.56, -0.18, 0.96]]) {
    s.add('enamel', slab([[-0.38, 0], [len, 0.54], [len - 0.28, 0.16], [-0.12, -0.06]], 0.08, 0.016), {
      into: 'hover',
      at: [0.1, dy - 0.12, dz],
      turn,
      ...purple,
    })
    s.add('enamel', slab([[len * 0.42, 0.24], [len + 0.38, 0.70], [len + 0.08, 0.30], [len * 0.32, 0.12]], 0.065, 0.012), {
      into: 'hover',
      at: [0.1, dy - 0.12, dz],
      turn,
      ...flameOrange,
    })
  }

  // Glowing orange jaw cavity & crisp jagged white/steel teeth facing camera
  s.add('lamp', block(0.78, 0.25, 0.62, 0.035), {into: 'hover', at: [-0.82, -0.06, 0.05], turn, ...glow})
  for (let i = 0; i < 6; i++) {
    const tx = -1.18 + i * 0.135
    s.add('enamel', hull([[0, 0.11, -0.045], [0.055, 0.11, 0.045], [-0.055, 0.11, 0.045], [0, -0.095, 0]]), {
      into: 'hover',
      at: [tx, 0.08, 0.34],
      turn,
      ...teethMat,
    })
  }

  // Bright airbrushed-style flame ridge along the camera-facing flank
  s.add('enamel', slab([[-0.52, -0.08], [0.50, 0.14], [0.26, -0.02], [0.60, -0.12], [-0.28, -0.26]], 0.045, 0.008), {
    into: 'hover',
    at: [0.0, -0.12, 0.46],
    turn,
    ...flameOrange,
  })

  // Brass headlamp eye on brow
  s.add('brass', turned([[0.13, 0], [0.13, 0.13], [0.10, 0.15]], 12), {
    into: 'hover',
    at: [-0.82, 0.38, 0.30],
    turn: [0, yaw, PI / 2],
    smooth: 45,
    ...brass,
  })
  s.add('lamp', ball(0.095, 2), {into: 'hover', at: [-0.90, 0.38, 0.34], smooth: 45, ...glow})

  // Twin brushed-steel jet exhaust thrusters at rear
  for (const [dy, dz] of [[0.08, 0.18], [-0.16, 0.12]]) {
    s.add('steel', turned([[0.16, 0], [0.17, 0.48], [0.14, 0.64], [0.11, 0.64]], 14), {
      into: 'hover',
      at: [0.76, dy, dz],
      turn: [0, yaw, -PI / 2],
      smooth: 45,
      ...steel,
    })
  }

  return {
    group: s.finish(),
    tick: t => {
      pivot.position.y = 3.58 + Math.sin(t * 1.4) * 0.04
      pivot.rotation.z = Math.sin(t * 1.1) * 0.02
    },
  }
}
