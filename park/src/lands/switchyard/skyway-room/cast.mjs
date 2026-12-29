// Teal alien race starter in white quilted racing suit, orange helmet & goggles, chunky boots, waving a larger checkered flag at lower-left.
import {Set3, block, turned, tube, ball, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('cast')
  const at = [-3.68, 0.0, -2.24]
  const yaw = 0.44

  const skin = {a: '#38d4be', b: '#18807c', c: '#92f8ea', rough: 0.4, coat: 0.25}
  const suit = {a: '#f2ece0', b: '#9a907e', c: '#ffffff', rough: 0.82, wear: 0.45}
  const orange = {a: '#f27a24', b: '#80300c', c: '#ffb85c', rough: 0.32, wear: 0.35, coat: 0.48}
  const darkStrap = {a: '#282c3a', b: '#12141c', c: '#4c546e', rough: 0.52, wear: 0.35}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.3}
  const eyeMat = {a: '#101420', b: '#060810', c: '#ffffff', rough: 0.08, coat: 1}

  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const loc = (x, y, z) => [at[0] + x * cy + z * sy, at[1] + y, at[2] - x * sy + z * cy]

  // Chunky orange-and-white racing boots + knee pads
  for (const side of [-1, 1]) {
    const bx = side * 0.17
    s.add('enamel', block(0.19, 0.14, 0.28, 0.042), {at: loc(bx, 0.075, 0.04), turn: [0, yaw + side * 0.12, 0], ...orange})
    s.add('vinyl', block(0.20, 0.045, 0.29, 0.015), {at: loc(bx, 0.02, 0.04), turn: [0, yaw + side * 0.12, 0], ...darkStrap})
    s.add('cloth', turned([[0.09, 0], [0.10, 0.36]], 12), {at: loc(bx, 0.13, 0), smooth: 45, ...suit})
    s.add('vinyl', block(0.12, 0.08, 0.06, 0.02), {at: loc(bx, 0.34, 0.09), turn: [0, yaw, 0], ...darkStrap})
  }

  // Quilted white racing suit torso + dark harness straps + brass belt buckle + checkered chest patch
  s.add('cloth', turned([[0.19, 0], [0.23, 0.24], [0.21, 0.50], [0.14, 0.58]], 14), {at: loc(0, 0.44, 0), smooth: 45, ...suit})
  s.add('vinyl', block(0.44, 0.075, 0.36, 0.02), {at: loc(0, 0.58, 0), turn: [0, yaw, 0], ...darkStrap})
  s.add('brass', block(0.12, 0.085, 0.045, 0.01), {at: loc(0, 0.58, 0.19), turn: [0, yaw, 0], ...brass})
  for (const side of [-1, 1]) {
    s.add('vinyl', block(0.058, 0.36, 0.34, 0.012), {at: loc(side * 0.115, 0.76, 0), turn: [0, yaw, 0], ...darkStrap})
  }
  // Checkered chest emblem
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const dark = (r + c) % 2 === 0
      s.add('enamel', block(0.042, 0.042, 0.02, 0.004), {
        at: loc(-0.042 + c * 0.042, 0.80 - r * 0.042, 0.19),
        turn: [0, yaw, 0],
        a: dark ? '#181a22' : '#f4f0e8',
        b: dark ? '#080a0e' : '#b8b0a0',
        c: dark ? '#343846' : '#ffffff',
      })
    }
  }

  // Big expressive teal alien head
  s.add('skin', ball(0.24, 2), {at: loc(0, 1.16, 0.02), size: [1.14, 0.96, 1.0], smooth: 50, ...skin})
  // Swept alien cheek-fins / ears
  for (const side of [-1, 1]) {
    s.add('skin', turned([[0.095, 0], [0.055, 0.18], [0.012, 0.28]], 8), {
      at: loc(side * 0.25, 1.14, -0.02),
      turn: [0, yaw, -side * 1.25],
      smooth: 45,
      ...skin,
    })
  }
  // Glossy dark eyes + bright white highlight dots + happy grin
  for (const side of [-1, 1]) {
    s.add('enamel', ball(0.056, 2), {at: loc(side * 0.10, 1.17, 0.21), smooth: 50, ...eyeMat})
    s.add('lamp', ball(0.018, 1), {at: loc(side * 0.09, 1.19, 0.255), a: '#ffffff', b: '#d8f0ff', c: '#ffffff', k: [1.6]})
  }
  s.add('enamel', ball(0.06, 2), {at: loc(0, 1.05, 0.22), size: [1.3, 0.92, 0.45], smooth: 45, a: '#2c0e1a', b: '#14060c', c: '#ff7494', rough: 0.4})

  // Orange racing helmet + cyan visor goggles + glowing antenna
  s.add('enamel', turned([[0.26, 0], [0.27, 0.13], [0.22, 0.24], [0.01, 0.28]], 16), {
    at: loc(0, 1.22, 0.0),
    turn: [-0.14, yaw, 0],
    smooth: 50,
    ...orange,
  })
  s.add('vinyl', block(0.34, 0.075, 0.11, 0.02), {at: loc(0, 1.32, 0.21), turn: [-0.12, yaw, 0], a: '#38d4ff', b: '#14689c', c: '#d8faff', rough: 0.14, coat: 0.92})
  s.add('brass', tube([loc(0, 1.48, 0), loc(0.05, 1.62, 0.02)], 0.015, {n: 6, straight: true}), {smooth: 40, ...brass})
  s.add('lamp', ball(0.04, 2), {at: loc(0.05, 1.64, 0.02), smooth: 45, a: '#ffe03c', b: '#c48810', c: '#ffffcc', k: [1.8]})

  // Left arm resting jauntily toward LOW LANE gate
  s.add('cloth', tube([loc(0.21, 0.90, 0), loc(0.36, 0.76, 0.13)], 0.07, {n: 10, straight: true}), {smooth: 45, ...suit})
  s.add('enamel', ball(0.07, 2), {at: loc(0.38, 0.74, 0.15), smooth: 45, ...orange})

  // Right arm raised high waving a BIG bold checkered flag (fills E1 cleanly!)
  const flagGroup = s.part('flag', loc(-0.22, 0.92, 0.05))
  s.add('cloth', tube([[0, 0, 0], [-0.20, 0.24, 0.08]], 0.068, {n: 10, straight: true}), {into: 'flag', smooth: 45, ...suit})
  s.add('enamel', ball(0.068, 2), {into: 'flag', at: [-0.22, 0.26, 0.09], smooth: 45, ...orange})
  s.add('brass', tube([[-0.24, 0.08, 0.08], [-0.14, 1.04, 0.14]], 0.02, {n: 8, straight: true}), {into: 'flag', smooth: 45, ...brass})
  const sq = 0.125
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const dark = (r + c) % 2 === 0
      const wave = Math.sin(c * 0.9 + r * 0.4) * 0.032
      s.add('cloth', block(sq, sq, 0.018, 0.003), {
        into: 'flag',
        at: [-0.16 - (c + 0.5) * sq * 0.94, 1.00 - (r + 0.5) * sq, 0.14 + wave],
        turn: [0, 0.22, -0.14],
        a: dark ? '#181a22' : '#f6f2ea',
        b: dark ? '#080a0e' : '#beb6a6',
        c: dark ? '#343846' : '#ffffff',
        wear: 0.22,
      })
    }
  }

  return {
    group: s.finish(),
    tick: t => {
      flagGroup.rotation.z = Math.sin(t * 2.4) * 0.08
    },
  }
}
