// Attic Great Lamps & Shop Portals architecture — warm timber-plank floor with
// worn center aisle & mended patchwork floor quilt, exposed pitched attic roof
// rafters with brass truss plates, rich twilight-plum paneled walls, and brass sconces.
import {Set3, block, turned, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('architecture')

  // ── 1. Warm Timber-Plank Attic Floor with Worn Pale Center Walk Path ──
  const plankCount = 22
  const plankW = 0.62
  for (let i = 0; i < plankCount; i++) {
    const px = -6.5 + (i + 0.5) * plankW
    const isCenter = Math.abs(px) < 1.5
    const tint = isCenter ? '#c89a68' : (i % 2 === 0 ? '#9e6c42' : '#8c5c36')
    s.add('wood', block(plankW - 0.014, 0.10, 12.6, 0.008), {
      at: [px, -0.05, 1.4], a: '#ffffff', b: '#4a2c16', tint, along: 'z', wear: isCenter ? 0.25 : 0.12,
    })
  }
  // Subfloor under plank seams
  s.add('wood', block(14.5, 0.08, 13.0, 0.01), {at: [0, -0.10, 1.4], a: '#341e14', b: '#1e100a'})

  // Mended colorful floor quilt patch with big cream stitches (center foreground, framed cleanly)
  const qx = -0.15, qz = 2.45
  const patchCols = ['#f2b8d8', '#9fb4f0', '#ffe0a0', '#b9e6d8', '#c8a8f0']
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      s.add('cloth', block(0.30, 0.018, 0.27, 0.006), {
        at: [qx + (i - 1.5) * 0.31, 0.009, qz + (j - 1) * 0.28],
        a: '#ffffff', b: '#685468', tint: patchCols[(i * 2 + j * 3) % patchCols.length],
      })
    }
  }
  // Big cream mending stitches around quilt border
  for (let i = 0; i < 10; i++) {
    for (const sz of [-1, 1]) {
      s.add('cloth', block(0.055, 0.016, 0.016, 0.004), {
        at: [qx + (i - 4.5) * 0.13, 0.014, qz + sz * 0.42], turn: [0, 0.45, 0], a: '#fff6dc',
      })
    }
  }

  // ── 2. Rich Twilight-Plum Attic Plaster Walls & Warm Wood Wainscoting ──
  // Back wall behind portals (z = -3.6), left wall (x = -6.4), right wall (x = +6.4)
  s.add('velvet', block(13.6, 6.2, 0.20, 0.01), {
    at: [0, 3.0, -3.7], a: '#241a3e', b: '#140e24',
  })
  s.add('velvet', block(0.20, 6.2, 12.6, 0.01), {
    at: [-6.5, 3.0, 1.4], a: '#281d44', b: '#160f28',
  })
  s.add('velvet', block(0.20, 6.2, 12.6, 0.01), {
    at: [6.5, 3.0, 1.4], a: '#281d44', b: '#160f28',
  })
  // Warm wood wainscot dado panels + brass chair rail along back & side walls
  s.add('wood', block(13.2, 1.05, 0.14, 0.015), {at: [0, 0.525, -3.55], a: '#5c3824', b: '#341c12', along: 'x'})
  s.add('brass', block(13.2, 0.055, 0.18, 0.01), {at: [0, 1.06, -3.54], a: '#d8a440', b: '#7a5014', wear: 0.18})
  for (const sx of [-1, 1]) {
    s.add('wood', block(0.14, 1.05, 12.4, 0.015), {at: [sx * 6.38, 0.525, 1.4], a: '#5c3824', b: '#341c12', along: 'z'})
    s.add('brass', block(0.18, 0.055, 12.4, 0.01), {at: [sx * 6.36, 1.06, 1.4], a: '#d8a440', b: '#7a5014', wear: 0.18})
  }
  // Vertical timber pilasters dividing the back wall bays
  for (const px of [-5.8, -3.15, 3.15, 5.8]) {
    s.add('wood', block(0.22, 4.3, 0.18, 0.02), {at: [px, 2.15, -3.54], a: '#6c4228', b: '#3a2012', along: 'y'})
  }

  // Twinkling gold inlay stars dotted across the deep twilight back wall
  const starSpots = [
    [-4.8, 3.8], [-3.5, 4.4], [-1.9, 3.4], [1.9, 3.4], [3.5, 4.4], [4.8, 3.8],
    [-2.5, 2.4], [2.5, 2.4], [-3.8, 2.9], [3.8, 2.9],
  ]
  for (const [sx, sy] of starSpots) {
    s.add('lamp', star(0.085, 0.025, 0.018, 4), {at: [sx, sy, -3.56], a: '#ffe8a8'})
  }

  // ── 3. Exposed Pitched Timber Attic Roof Rafters, Tie-Beams & Brass Truss Plates ──
  const slopeLen = Math.hypot(6.6, 2.1)
  const slopeAng = Math.atan2(2.1, 6.6)
  for (const sx of [-1, 1]) {
    s.add('wood', block(slopeLen, 0.14, 12.6, 0.01), {
      at: [sx * 3.3, 4.90, 1.4], turn: [0, 0, sx * -slopeAng], a: '#3a2234', b: '#1e101c', along: 'z',
    })
  }
  // Central ridge beam
  s.add('wood', block(0.24, 0.28, 12.6, 0.02), {at: [0, 5.82, 1.4], a: '#7c4e2e', b: '#422614', along: 'z'})

  // Five heavy timber A-frame attic trusses spanning Z = -2.6 .. +4.6
  for (const tz of [-2.6, -0.8, 1.0, 2.8, 4.6]) {
    s.add('wood', block(10.6, 0.18, 0.18, 0.02), {at: [0, 4.62, tz], a: '#8c5a34', b: '#4c2c16', along: 'x'})
    for (const sx of [-1, 1]) {
      s.add('wood', block(slopeLen, 0.16, 0.16, 0.02), {
        at: [sx * 3.25, 4.82, tz], turn: [0, 0, sx * -slopeAng], a: '#825230', b: '#482814', along: 'x',
      })
      s.add('wood', block(0.24, 4.1, 0.24, 0.02), {at: [sx * 6.28, 2.05, tz], a: '#724628', b: '#3c2212', along: 'y'})
      s.add('brass', block(0.28, 0.22, 0.22, 0.015), {at: [sx * 4.2, 4.62, tz], a: '#d8a440', b: '#784e14', wear: 0.20})
    }
    s.add('wood', block(0.18, 1.25, 0.18, 0.02), {at: [0, 5.24, tz], a: '#8c5a34', b: '#4c2c16', along: 'y'})
    s.add('brass', block(0.32, 0.28, 0.22, 0.015), {at: [0, 4.62, tz], a: '#e2b24a', b: '#7c5214', wear: 0.18})
  }

  // Warm brass wall sconces on the mid-gallery timber posts
  for (const sx of [-1, 1]) {
    for (const sz of [-0.8, 2.8]) {
      s.add('brass', turned([[0.09, 0], [0.05, 0.12], [0.08, 0.18]], 10), {
        at: [sx * 6.10, 2.55, sz], a: '#e2b24a', b: '#7c5214', smooth: 40,
      })
      s.add('lamp', ball(0.11, 1), {at: [sx * 6.06, 2.78, sz], a: '#ffdf98', smooth: 45})
    }
  }

  return {group: s.finish(), tick: () => {}}
}
