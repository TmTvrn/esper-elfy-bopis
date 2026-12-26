// Tumble Yard playzone — left colored padded climbing wall with bright holds
// and knotted climbing rope (NO unrequested sign!), rainbow arch, coral curved
// slide, round padded ball pit, and back-right coral play tunnel with one
// purple alien adult clearly stuck halfway inside!
import {Set3, block, turned, tube, ring, ball, rope, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('playzone')

  // ── 1. Colored Padded Climbing Wall at Left (+X wall, x = 4.42, z = 2.6..6.2) ──
  // Cleanly omits the unrequested "Tumble Yard" sign — padded cushions & clouds only!
  const wallX = 4.46
  const padColors = [
    ['#d85c44', '#4a9888', '#6ea454', '#9864a8', '#e6b848'],
    ['#3c8c8a', '#6ea454', '#8e62a8', '#e2745a', '#4ea094'],
    ['#5c8a48', '#8c5ca4', '#4a9888', '#d86850', '#6ca458'],
  ]
  const holdColors = ['#48d8e8', '#ffd448', '#ff6c78', '#b884f8', '#78dc68', '#ff9848']
  const padW = 0.78, padH = 0.78
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const py = 0.56 + (2 - row) * 0.80
      const pz = 2.95 + col * 0.80
      s.add('vinyl', block(0.18, padH, padW, 0.045), {
        at: [wallX, py, pz], a: '#ffffff', b: '#423644', tint: padColors[row][col], wear: 0.14, smooth: 35,
      })
      // Colorful climbing holds bolted onto each cushion
      const hCol = holdColors[(row * 3 + col * 2) % holdColors.length]
      s.add('resin', ball(0.085, 1), {
        at: [wallX - 0.11, py + ((col % 2) ? 0.12 : -0.10), pz + ((row % 2) ? 0.14 : -0.12)],
        size: [0.65, 0.85, 1.15], a: '#ffffff', b: '#383044', tint: hCol, smooth: 35,
      })
      if ((row + col) % 2 === 0) {
        s.add('resin', ball(0.072, 1), {
          at: [wallX - 0.11, py - 0.16, pz + 0.18],
          size: [0.65, 0.8, 1.05], a: '#ffffff', b: '#383044', tint: holdColors[(row + col + 2) % holdColors.length], smooth: 35,
        })
      }
    }
  }

  // Knotted climbing rope hanging cleanly down the front of the climbing wall
  const rx = wallX - 0.22, rz = 3.15
  s.add('rope', tube([[rx, 2.95, rz], [rx - 0.02, 1.85, rz], [rx, 0.85, rz]], 0.036, {n: 8, steps: 12}), {
    a: '#d8b482', b: '#7c5c34', smooth: 40,
  })
  for (const ky of [2.25, 1.65, 1.15]) {
    s.add('rope', ball(0.068, 1), {at: [rx - 0.01, ky, rz], size: [1.0, 0.85, 1.0], a: '#d4ae7a', smooth: 40})
  }
  s.add('rope', ring(0.11, 0.032, {n: 14, m: 6}), {
    at: [rx - 0.01, 0.72, rz], turn: [0, PI / 2, 0], a: '#d8b482', smooth: 40,
  })

  // ── 2. Rainbow Arch & Coral Curved Slide leading down to Round Ball Pit ──
  const archX = 2.75, archZ = 6.25
  const rainbowCols = ['#e66450', '#f4c048', '#68b864', '#4ca4b8']
  rainbowCols.forEach((col, i) => {
    const r = 0.88 - i * 0.13
    s.add('vinyl', ring(r, 0.075, {n: 18, m: 7, arc: PI}), {
      at: [archX, 0.78, archZ], turn: [0, 0.22, 0], a: '#ffffff', b: '#4a3c48', tint: col, smooth: 40,
    })
  })
  // Wooden support legs under rainbow arch
  for (const dx of [-0.72, 0.72]) {
    s.add('wood', block(0.18, 0.82, 0.24, 0.02), {at: [archX + dx, 0.41, archZ], a: '#b07844', b: '#623e1e'})
  }

  // Coral curved slide descending from arch toward front-left (+X, -Z)
  const slidePts = [
    [archX - 0.12, 1.18, archZ - 0.25],
    [archX - 0.18, 0.88, archZ - 0.85],
    [archX - 0.22, 0.42, archZ - 1.35],
    [archX - 0.24, 0.22, archZ - 1.80],
  ]
  // Solid angled cream-peach chute segments between the coral side rails
  for (let i = 0; i < slidePts.length - 1; i++) {
    const a = slidePts[i], b = slidePts[i + 1]
    const mx0 = (a[0] + b[0]) * 0.5, my0 = (a[1] + b[1]) * 0.5, mz0 = (a[2] + b[2]) * 0.5
    const dz = b[2] - a[2], dy = b[1] - a[1]
    const len = Math.hypot(dz, dy) + 0.08
    const pitch = Math.atan2(dy, -dz)
    s.add('vinyl', block(0.48, 0.06, len, 0.015), {
      at: [mx0, my0, mz0], turn: [pitch, 0, 0], a: '#ffffff', b: '#8c5442', tint: '#f4c6a8', smooth: 30,
    })
  }
  for (const dx of [-0.26, 0.26]) {
    s.add('vinyl', tube(slidePts.map(([x, y, z]) => [x + dx, y + 0.10, z]), 0.065, {n: 8, steps: 14}), {
      a: '#ffffff', b: '#882c22', tint: '#e4624c', smooth: 40,
    })
  }
  s.add('wood', block(0.46, 0.88, 0.34, 0.02), {at: [archX - 0.18, 0.44, archZ - 0.65], a: '#548278', b: '#2c4c48'})

  // Round Cream Padded Ball Pit filled with colorful play balls (x = 2.65, z = 4.05)
  const pitX = 2.65, pitZ = 4.05
  s.add('vinyl', ring(0.58, 0.16, {n: 20, m: 8}), {
    at: [pitX, 0.16, pitZ], turn: [PI / 2, 0, 0], a: '#e6d6cc', b: '#a4928a', wear: 0.14, smooth: 45,
  })
  s.add('vinyl', turned([[0.52, 0], [0.52, 0.06], [0, 0.06]], 16), {
    at: [pitX, 0.0, pitZ], a: '#d4c2b8', b: '#94827a', smooth: 40,
  })
  const pitCols = ['#ffcf48', '#52dcd4', '#ff7480', '#b484f4', '#82dc64']
  for (let i = 0; i < 14; i++) {
    const a = i * 1.42
    const r = (i % 3) * 0.15 + 0.08
    s.add('resin', ball(0.085, 1), {
      at: [pitX + Math.cos(a) * r, 0.14 + (i % 2) * 0.05, pitZ + Math.sin(a) * r],
      a: '#ffffff', b: '#403848', tint: pitCols[i % pitCols.length], smooth: 45,
    })
  }

  // ── 3. Coral-Striped Play Tunnel (clearly visible in E9-F9) + Stuck Purple Alien Adult! ──
  const tunX = -1.48, tunZ = 6.20
  s.add('vinyl', ring(0.84, 0.25, {n: 20, m: 8, arc: PI}), {
    at: [tunX, 0.42, tunZ - 0.35], a: '#ffffff', b: '#8c3426', tint: '#e46c54', smooth: 40,
  })
  s.add('vinyl', ring(0.84, 0.25, {n: 20, m: 8, arc: PI}), {
    at: [tunX, 0.42, tunZ + 0.15], a: '#ffffff', b: '#8c3426', tint: '#f0886c', smooth: 40,
  })
  s.add('vinyl', ring(0.84, 0.25, {n: 20, m: 8, arc: PI}), {
    at: [tunX, 0.42, tunZ + 0.65], a: '#ffffff', b: '#8c3426', tint: '#e46c54', smooth: 40,
  })
  s.add('wood', block(1.24, 1.05, 0.14, 0.01), {at: [tunX, 0.52, tunZ + 0.82], a: '#241422', b: '#120810'})
  for (const dx of [-0.82, 0.82]) {
    s.add('vinyl', block(0.32, 0.48, 1.38, 0.03), {
      at: [tunX + dx, 0.24, tunZ + 0.15], a: '#ffffff', b: '#8c3426', tint: '#d85c48', smooth: 30,
    })
  }

  // Hilarious stuck purple alien adult: plump trousered rear & two kicking brown boots!
  s.add('cloth', ball(0.44, 2), {
    at: [tunX, 0.54, tunZ - 0.18], size: [1.15, 0.95, 1.05], a: '#ffffff', b: '#3c2454', tint: '#7c629c', smooth: 45,
  })
  for (const dx of [-0.24, 0.24]) {
    s.add('cloth', turned([[0.14, 0], [0.12, 0.34]], 10), {
      at: [tunX + dx, 0.40, tunZ - 0.42], turn: [PI / 2 - 0.35, 0, dx * 0.6],
      a: '#ffffff', b: '#3c2454', tint: '#6e548e', smooth: 40,
    })
    s.add('wood', ball(0.125, 1), {
      at: [tunX + dx * 1.15, 0.24, tunZ - 0.60], size: [0.95, 1.25, 0.85],
      a: '#7c5238', b: '#422818', smooth: 40,
    })
  }

  return {group: s.finish(), tick: () => {}}
}
