// Star Post · Collect architecture: tiled terrazzo & teal marble star-inlaid
// floor with central brass 8-point Star Post medallion, deep midnight-teal &
// plum paneled hall walls, fluted brass pilasters, 4 backlit parcel display
// alcoves along the back wall, coffered ceiling, and brass star chandeliers.
import {Set3, block, turned, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('architecture')

  // ── 1. Tiled Star-Inlaid Floor (cream terrazzo & deep teal marble with brass inlay strips) ──
  const tile = 1.05
  for (let ix = -7; ix <= 3; ix++) {
    for (let iz = -4; iz <= 4; iz++) {
      const check = (ix + iz) % 2 === 0
      const edge = Math.abs(iz) >= 3
      const tint = edge ? '#285666' : (check ? '#e8dfd0' : '#d6ccb8')
      s.add('ceramic', block(tile - 0.016, 0.10, tile - 0.016, 0.008), {
        at: [ix * tile + 0.2, -0.05, iz * tile],
        a: '#ffffff', b: '#4a5464', tint, wear: 0.14,
      })
    }
  }
  // Subfloor grout under tile seams
  s.add('steel', block(13.0, 0.08, 10.5, 0.01), {at: [-1.5, -0.10, 0], a: '#243440', b: '#141e28'})

  // Grand inlaid brass & teal 8-point Star Post floor medallion centered in the waiting lounge (x = -2.55, z = 0)
  const mx = -2.55, mz = 0.0
  s.add('enamel', turned([[1.28, 0], [1.28, 0.008]], 24), {at: [mx, 0.001, mz], a: '#1c4a58', b: '#102a36', smooth: 45})
  s.add('brass', ring(1.28, 0.028, {n: 32, m: 6}), {at: [mx, 0.012, mz], turn: [PI / 2, 0, 0], a: '#e6b84c', smooth: 45})
  s.add('brass', ring(0.86, 0.018, {n: 28, m: 5}), {at: [mx, 0.012, mz], turn: [PI / 2, 0, 0], a: '#e6b84c', smooth: 45})
  s.add('brass', star(0.82, 0.28, 0.016, 8), {at: [mx, 0.006, mz], turn: [PI / 2, 0, 0], a: '#f0c458', b: '#946818'})
  s.add('lamp', star(0.36, 0.14, 0.018, 4), {at: [mx, 0.009, mz], turn: [PI / 2, 0, 0], a: '#9cf6ff'})

  // Glowing floor waiting spots (mint for COLLECT right lane, warm amber for SCAN left lane)
  for (const [z0, col] of [[1.35, '#68f2e8'], [-1.35, '#ffc468']]) {
    for (const wx of [-1.25, -2.45]) {
      s.add('brass', ring(0.28, 0.016, {n: 18, m: 5}), {at: [wx, 0.010, z0], turn: [PI / 2, 0, 0], a: '#e2b248'})
      s.add('lamp', ring(0.22, 0.014, {n: 18, m: 5}), {at: [wx, 0.012, z0], turn: [PI / 2, 0, 0], a: col})
    }
  }

  // ── 2. Star Post Hall Walls (Back wall x=+3.25, Left wall z=-4.35, Right wall z=+4.35) ──
  // Deep midnight-teal velvet upper walls + fluted dark-teal wainscoting + brass dado rail
  s.add('velvet', block(0.20, 4.6, 9.2, 0.01), {at: [3.35, 2.3, 0], a: '#1c3448', b: '#0e1c2a'})
  s.add('enamel', block(0.18, 1.15, 9.0, 0.012), {at: [3.26, 0.575, 0], a: '#184452', b: '#0e2834'})
  s.add('brass', block(0.22, 0.06, 9.0, 0.010), {at: [3.24, 1.16, 0], a: '#e2b248', b: '#7c5214'})

  for (const sz of [-1, 1]) {
    s.add('velvet', block(11.6, 4.6, 0.20, 0.01), {at: [-2.2, 2.3, sz * 4.45], a: '#1e324a', b: '#101c2c'})
    s.add('enamel', block(11.6, 1.15, 0.18, 0.012), {at: [-2.2, 0.575, sz * 4.36], a: '#184452', b: '#0e2834'})
    s.add('brass', block(11.6, 0.06, 0.22, 0.010), {at: [-2.2, 1.16, sz * 4.34], a: '#e2b248', b: '#7c5214'})
    // Decorative gold 4-point star wall inlays & warm brass sconces along side walls
    for (const px of [-3.8, -1.6, 0.6, 2.8]) {
      s.add('enamel', block(0.26, 4.4, 0.22, 0.016), {at: [px, 2.2, sz * 4.26], a: '#143846', b: '#0a202a'})
      s.add('brass', block(0.30, 0.10, 0.26, 0.012), {at: [px, 1.16, sz * 4.26], a: '#e6b84c'})
      s.add('brass', block(0.30, 0.10, 0.26, 0.012), {at: [px, 4.05, sz * 4.26], a: '#e6b84c'})
    }
    for (const sx of [-2.7, -0.5]) {
      s.add('brass', turned([[0.09, 0], [0.05, 0.12], [0.08, 0.18]], 10), {
        at: [sx, 2.35, sz * 4.22], a: '#e6b84c', smooth: 40,
      })
      s.add('lamp', ball(0.11, 1), {at: [sx, 2.58, sz * 4.18], a: '#ffe29c', smooth: 45})
    }
  }

  // ── 3. Four Backlit Parcel-Hold Alcoves on the Back Wall (x = +2.85, z = -2.4 .. +2.4) ──
  s.add('enamel', block(0.62, 0.12, 5.2, 0.018), {at: [2.94, 1.85, 0], a: '#143846', b: '#0a1e28'})
  s.add('brass', block(0.66, 0.05, 5.24, 0.010), {at: [2.94, 1.92, 0], a: '#e6b84c', b: '#7c5214'})
  s.add('enamel', block(0.66, 0.16, 5.24, 0.020), {at: [2.94, 3.22, 0], a: '#143846', b: '#0a1e28'})
  s.add('lamp', block(0.04, 0.04, 5.0, 0.008), {at: [2.66, 3.12, 0], a: '#ffe8b0'})
  // Alcove vertical dividers + stacked colorful star-wrapped parcels waiting for pickup
  const giftCols = ['#f2688c', '#f4c848', '#38cfc2', '#8a72e8', '#f49048', '#5c94f0']
  for (let i = 0; i <= 4; i++) {
    s.add('brass', block(0.58, 1.28, 0.07, 0.012), {at: [2.94, 2.56, -2.52 + i * 1.26], a: '#d8a440', b: '#784e14'})
  }
  for (let i = 0; i < 4; i++) {
    const az = -1.89 + i * 1.26
    // Deep plum velvet backing inside each alcove
    s.add('velvet', block(0.06, 1.24, 1.18, 0.01), {at: [3.20, 2.56, az], a: '#2e1e4c', b: '#180e2c'})
    // 2-3 wrapped parcels neatly staged inside each alcove
    for (let k = 0; k < 2; k++) {
      const w = 0.34 + (i % 2) * 0.06, h = 0.26 + k * 0.08, d = 0.34
      const pz = az - 0.24 + k * 0.48
      const col = giftCols[(i * 2 + k) % giftCols.length]
      s.add('paper', block(w, h, d, 0.016), {at: [2.92, 1.95 + h / 2, pz], a: '#ffffff', tint: col})
      s.add('cloth', block(w + 0.012, h + 0.012, 0.036, 0.004), {at: [2.92, 1.95 + h / 2, pz], a: '#fff4dc'})
      s.add('cloth', block(0.036, h + 0.012, d + 0.012, 0.004), {at: [2.92, 1.95 + h / 2, pz], a: '#fff4dc'})
    }
  }

  // ── 4. Coffered Ceiling & Warm Brass-Ringed Star Pendant Chandeliers ──
  s.add('enamel', block(12.0, 0.16, 9.6, 0.01), {at: [-2.0, 4.45, 0], a: '#182c42', b: '#0c1826'})
  for (const cx of [-4.2, -1.8, 0.6, 3.0]) {
    s.add('enamel', block(0.22, 0.24, 9.2, 0.016), {at: [cx, 4.26, 0], a: '#1c4052', b: '#0e222e'})
    s.add('brass', block(0.26, 0.04, 9.2, 0.008), {at: [cx, 4.14, 0], a: '#d8a440'})
  }
  for (const cz of [-2.2, 0, 2.2]) {
    s.add('enamel', block(11.6, 0.22, 0.20, 0.016), {at: [-2.0, 4.26, cz], a: '#1c4052', b: '#0e222e'})
  }
  // Three signature Star Post brass-ringed pendant chandeliers
  for (const [lx, lz, r] of [[-2.4, 0.0, 0.62], [0.35, -2.05, 0.44], [0.35, 2.05, 0.44]]) {
    s.add('brass', turned([[0.018, 0], [0.018, 0.85]], 6), {at: [lx, 3.55, lz], a: '#e2b24a'})
    s.add('brass', ring(r, 0.028, {n: 20, m: 6}), {at: [lx, 3.55, lz], turn: [PI / 2, 0, 0], a: '#ecc054', smooth: 45})
    s.add('lamp', ball(r * 0.26, 2), {at: [lx, 3.55, lz], a: '#ffe4a2', smooth: 45})
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2
      s.add('lamp', ball(0.055, 1), {
        at: [lx + Math.cos(a) * r, 3.48, lz + Math.sin(a) * r], a: '#ffebb4', smooth: 40,
      })
    }
  }

  return {group: s.finish(), tick: () => {}}
}
