// Purple industrial ceiling with bold orange & steel beams, cyan ceiling light troughs, vent, warm dome pendants, bunting, warm-lit left arched alcove & teal crystals, and deep hall backdrop.
import {Set3, block, turned, tube, slab, ring, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('shell')

  const CEIL = 5.15
  const ceilMat = {a: '#4a2e72', b: '#1f1238', c: '#6e46a4', rough: 0.56, wear: 0.25, coat: 0.12}
  const beamSteel = {a: '#384464', b: '#1a2034', c: '#6a7ea8', rough: 0.38, wear: 0.35}
  const beamOrange = {a: '#f06e22', b: '#7c2a0c', c: '#ffa440', rough: 0.32, wear: 0.4, coat: 0.5}
  const cyanLamp = {a: '#38e8ff', b: '#1094cc', c: '#e0ffff', k: [1.95], rough: 0.18}
  const warmLamp = {a: '#ffb43a', b: '#c86210', c: '#fff4c0', k: [1.9], rough: 0.2}
  const brass = {a: '#e0a448', b: '#5e3814', c: '#ffe898', rough: 0.26, wear: 0.35}

  // Main purple ceiling deck
  s.add('enamel', block(24, 0.25, 24, 0.02), {at: [-2.0, CEIL + 0.12, -10.5], ...ceilMat})

  // Heavy structural steel longitudinal ribs along -z
  for (const x of [-6.4, -4.2, -2.1, 0.1, 2.3, 4.6]) {
    s.add('steel', block(0.28, 0.36, 20, 0.025), {at: [x, CEIL - 0.14, -9.5], ...beamSteel})
    // Chunky orange overhead gantry brackets along ribs
    for (const z of [-2.0, -3.8, -5.8, -8.2]) {
      s.add('enamel', block(0.38, 0.28, 0.42, 0.025), {at: [x, CEIL - 0.26, z], ...beamOrange})
    }
  }
  // Cross beams along x with orange underside trim
  for (const z of [-2.1, -4.0, -6.2, -8.8, -11.8]) {
    s.add('steel', block(18, 0.30, 0.28, 0.02), {at: [-1.5, CEIL - 0.15, z], ...beamSteel})
  }
  // Bold overhead foreground orange beam rails across upper-left A1-A5
  for (const [x, z, len] of [[-4.8, -2.5, 2.6], [-2.8, -2.8, 2.8], [-1.0, -3.0, 2.2]]) {
    s.add('enamel', block(0.32, 0.24, len, 0.025), {at: [x, CEIL - 0.34, z], ...beamOrange})
  }

  // Bright glowing cyan overhead ceiling light troughs (A1-A6, B1-B4)
  for (const [x, z, w] of [
    [-5.3, -2.4, 1.35],
    [-3.7, -2.7, 1.5],
    [-1.9, -2.9, 1.45],
    [-5.8, -3.9, 1.3],
    [-3.9, -4.4, 1.4],
    [-2.0, -4.6, 1.3],
    [0.4, -3.5, 1.25],
    [2.1, -3.0, 1.2],
  ]) {
    s.add('steel', block(w + 0.14, 0.14, 0.32, 0.015), {at: [x, CEIL - 0.28, z], ...beamSteel})
    s.add('lamp', block(w, 0.08, 0.20, 0.01), {at: [x, CEIL - 0.35, z], ...cyanLamp})
  }

  // Circular exhaust ceiling vent (top-right center A8-A9)
  const ventAt = [0.55, CEIL - 0.04, -4.8]
  s.add('steel', turned([[0.50, 0], [0.50, 0.09], [0.43, 0.11], [0.43, 0.02]], 20), {at: ventAt, turn: [PI, 0, 0], smooth: 40, ...beamSteel})
  for (const r of [0.36, 0.24, 0.12]) {
    s.add('steel', ring(r, 0.02, {n: 20, m: 6}), {at: [ventAt[0], ventAt[1] - 0.05, ventAt[2]], turn: [PI / 2, 0, 0], smooth: 45, ...beamSteel})
  }

  // Warm industrial dome pendant lamps hanging from ceiling
  const pendant = (at, scale = 1) => {
    const [x, y, z] = at
    s.add('steel', tube([[x, CEIL, z], [x, y + 0.18 * scale, z]], 0.024 * scale, {n: 8, straight: true}), {smooth: 45, ...beamSteel})
    s.add('steel', turned([
      [0.07 * scale, 0.28 * scale],
      [0.16 * scale, 0.20 * scale],
      [0.36 * scale, 0.04 * scale],
      [0.38 * scale, 0],
      [0.33 * scale, 0],
      [0.13 * scale, 0.16 * scale],
    ], 16), {at: [x, y, z], smooth: 40, a: '#423a50', b: '#181422', c: '#7a6c8c', rough: 0.34, wear: 0.38})
    s.add('lamp', turned([[0.01, -0.07 * scale], [0.26 * scale, -0.02 * scale], [0.28 * scale, 0.05 * scale], [0.01, 0.08 * scale]], 14), {
      at: [x, y + 0.02 * scale, z],
      smooth: 45,
      ...warmLamp,
    })
  }
  pendant([-1.85, 4.35, -5.5], 0.88)
  pendant([1.65, 4.42, -4.4], 1.18)
  pendant([2.75, 2.25, -8.8], 0.72)

  // Left-side dark-navy & gold arched alcove wall (positioned cleanly in D2-F3!)
  const wallNavy = {a: '#2c2a58', b: '#12122e', c: '#484688', rough: 0.46, wear: 0.28, coat: 0.2}
  const archX = -5.75
  const archZ = -5.45
  s.add('enamel', block(0.45, 5.2, 8.8, 0.03), {at: [archX - 0.32, 2.6, archZ], ...wallNavy})
  for (const dz of [-1.25, 1.25]) {
    s.add('enamel', block(0.42, 4.4, 0.38, 0.03), {at: [archX + 0.04, 2.2, archZ + dz], ...wallNavy})
    s.add('brass', block(0.48, 0.14, 0.44, 0.02), {at: [archX + 0.04, 3.35, archZ + dz], ...brass})
    s.add('brass', block(0.48, 0.16, 0.44, 0.02), {at: [archX + 0.04, 0.12, archZ + dz], ...brass})
  }
  const archPts = []
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    const a = -0.1 + t * (PI + 0.2)
    const pz = archZ + Math.cos(a) * 0.96
    const py = 1.95 + Math.sin(a) * 1.05 + (1 - Math.abs(t - 0.5) * 2) * 0.24
    archPts.push([archX + 0.18, py, pz])
  }
  s.add('brass', tube(archPts, 0.078, {n: 8, steps: 20, straight: true}), {smooth: 40, ...brass})
  s.add('enamel', block(0.18, 2.4, 1.85, 0.02), {at: [archX - 0.02, 1.2, archZ], a: '#1c152e', b: '#0c0818', c: '#3a2a54', rough: 0.58, coat: 0.1})
  s.add('lamp', turned([[0.01, 0], [0.15, 0.06], [0.17, 0.26], [0.09, 0.34], [0.01, 0.36]], 8), {
    at: [archX + 0.14, 1.72, archZ],
    smooth: 35,
    ...warmLamp,
  })
  s.add('brass', star(0.32, 0.14, 0.08, 5), {at: [archX + 0.24, 3.58, archZ], turn: [0, PI / 2, 0], ...brass})

  // Jewel-toned teal crystal cluster to the FAR LEFT (E1, cleanly behind flag, NOT behind starter head!)
  const crysMat = {a: '#24b8a8', b: '#0a4858', c: '#8ef5ea', k: [0.42, 1, 0.25, 0], rough: 0.16}
  const shard = (at, h, r, turn) => {
    const pts = []
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU
      pts.push([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r * 0.72, h * 0.78, Math.sin(a) * r * 0.72])
    }
    pts.push([0, h, 0])
    s.add('crystal', hull(pts), {at, turn, ...crysMat})
  }
  shard([archX + 0.18, 1.05, -3.45], 1.25, 0.15, [0.14, 0.3, -0.15])
  shard([archX + 0.24, 1.05, -3.65], 0.95, 0.12, [-0.14, 0.7, -0.22])
  shard([archX + 0.12, 1.05, -3.22], 0.82, 0.11, [0.22, 1.1, -0.1])
  s.add('brass', block(0.35, 0.18, 2.6, 0.02), {at: [archX + 0.08, 2.95, -3.15], ...brass})
  s.add('enamel', block(0.30, 0.65, 2.4, 0.02), {at: [archX + 0.05, 3.35, -3.15], ...wallNavy})
  // Far-left dark indigo paneled wall behind starter (keeps checkered flag crisp in E1!)
  s.add('brass', block(0.18, 1.85, 1.45, 0.02), {at: [archX + 0.08, 1.55, -2.55], ...brass})
  s.add('enamel', block(0.10, 1.55, 1.25, 0.01), {at: [archX + 0.14, 1.55, -2.55], a: '#1e1a40', b: '#0c0a20', c: '#383068', rough: 0.48, coat: 0.2})
  for (const lz of [-2.15, -2.95]) {
    s.add('lamp', block(0.08, 0.14, 0.10, 0.01), {at: [archX + 0.20, 2.15, lz], a: '#ffa83c', b: '#b85410', c: '#fff0b8', k: [1.4]})
  }

  // Right-side wall behind DIRT ANGEL shelf & pit area
  s.add('enamel', block(0.4, 5.2, 14.0, 0.03), {at: [4.25, 2.6, -7.8], a: '#36265c', b: '#160e2c', c: '#543c88', rough: 0.52, coat: 0.14})

  // Deep night-race back hall wall + glowing distant arcade/skyway bokeh lights & hanging UFO lamps
  s.add('enamel', block(24, 5.6, 0.4, 0.03), {at: [-1.5, 2.7, -15.8], a: '#201c4e', b: '#0e0c28', c: '#363078', rough: 0.62, coat: 0.08})

  // Distant glowing UFO saucer lamps in mid-back hall (D6-D8)
  const ufo = (at, colA, colC) => {
    const [x, y, z] = at
    s.add('steel', tube([[x, CEIL, z], [x, y + 0.15, z]], 0.018, {n: 6, straight: true}), {smooth: 40, ...beamSteel})
    s.add('lamp', turned([[0.01, -0.12], [0.38, -0.05], [0.62, 0], [0.34, 0.15], [0.01, 0.24]], 16), {
      at,
      smooth: 45,
      a: colA,
      b: colA,
      c: colC,
      k: [1.85],
    })
  }
  ufo([-1.05, 2.85, -10.2], '#2ee8ff', '#c8fcff')
  ufo([0.85, 2.95, -11.0], '#b658ff', '#f0d0ff')
  ufo([3.65, 2.9, -12.4], '#ff68c8', '#ffd8f4')

  // Distant warm & cyan bokeh light strips along back hall for rich night-arcade depth
  for (let i = 0; i < 14; i++) {
    const x = -6.0 + i * 0.96
    const warm = i % 2 === 0
    s.add('lamp', block(0.32, 0.18, 0.08, 0.01), {
      at: [x, 1.85 + (i % 3) * 0.42, -15.2],
      a: warm ? '#ffb038' : '#38dcff',
      b: warm ? '#b85010' : '#1078b0',
      c: '#ffffff',
      k: [1.65],
    })
  }

  // Festive triangular pennant bunting strings draped across upper hall
  const bunting = (a, b, sag, count) => {
    const pts = []
    for (let i = 0; i <= 10; i++) {
      const t = i / 10
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI), a[2] + (b[2] - a[2]) * t])
    }
    s.add('rope', tube(pts, 0.01, {n: 6, steps: 14, straight: true}), {a: '#2c2638', b: '#14101c', smooth: 40})
    const colors = ['#ff4848', '#ffd230', '#34d8ff', '#ff7a28']
    for (let i = 1; i < count; i++) {
      const t = i / count
      const px = a[0] + (b[0] - a[0]) * t
      const py = a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI)
      const pz = a[2] + (b[2] - a[2]) * t
      const c = colors[i % colors.length]
      s.add('cloth', slab([[-0.08, 0], [0.08, 0], [0, -0.22]], 0.012, 0.002), {
        at: [px, py, pz],
        turn: [0, Math.atan2(b[2] - a[2], b[0] - a[0]), 0],
        a: c,
        b: c,
        c: '#ffffff',
        wear: 0.2,
      })
    }
  }
  bunting([-5.2, 4.35, -4.4], [-3.0, 3.65, -5.0], 0.25, 8)
  bunting([-2.4, 3.55, -9.0], [1.9, 3.75, -9.2], 0.30, 12)

  return {group: s.finish(), tick: () => {}}
}
