// Tumble Yard architecture — soft foam hexagon floor mats in mint/sand/peach,
// soft mauve-peach walls, bright striped blue & violet cloth ceiling with wooden
// slat ribs, lush vine garlands, puffy felt clouds, back-wall star quilt,
// shelves with picture boxes, and a row of tiny colorful coats above Mendmoss.
// (Zero readable signs — unrequested sign omitted per #192!)
import {Set3, block, turned, slab, tube, ball, leaf, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('architecture')

  // ── 1. Hexagon Foam Floor Mats in Mint, Sand, Peach, and Warm Yellow ──
  const hexR = 0.62
  const hexGeo = turned([[hexR, 0], [hexR, 0.04], [hexR * 0.94, 0.06], [0, 0.06]], 6)
  const hexTints = ['#9ad0b0', '#ecd8b8', '#e8aa9e', '#8ec6a6', '#f4d27e', '#dac0a4']
  const dx = hexR * 1.82
  const dz = hexR * 1.58
  for (let row = 0; row < 8; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = col * dx + (row % 2) * (dx * 0.5)
      const z = 1.4 + row * dz
      const tint = hexTints[Math.abs(col * 3 + row * 5) % hexTints.length]
      s.add('vinyl', hexGeo, {
        at: [x, -0.02, z], a: '#ffffff', b: '#5a5058', tint, wear: 0.10,
      })
    }
  }
  s.add('wood', block(13.0, 0.08, 12.0, 0.01), {
    at: [0, -0.05, 5.8], a: '#68504a', b: '#42302c',
  })

  // ── 2. Soft Warm Mauve-Peach Walls (smooth plaster/cloth, no dark horizontal stripes!) ──
  s.add('paper', block(10.5, 4.8, 0.18, 0.01), {
    at: [0.1, 2.4, 9.45], a: '#c69aa2', b: '#926a78',
  })
  s.add('paper', block(0.18, 4.8, 11.0, 0.01), {
    at: [4.75, 2.4, 4.8], a: '#9e748c', b: '#6e4c64',
  })
  s.add('paper', block(0.18, 4.8, 11.0, 0.01), {
    at: [-4.65, 2.4, 4.8], a: '#c2969e', b: '#8e6674',
  })
  s.add('wood', block(10.0, 0.16, 0.06, 0.01), {at: [0.1, 0.08, 9.34], a: '#96643e', b: '#56341c', along: 'x'})
  s.add('wood', block(0.06, 0.16, 10.0, 0.01), {at: [-4.54, 0.08, 4.8], a: '#96643e', b: '#56341c', along: 'z'})

  // ── 3. Bright Striped Blue & Violet Cloth Ceiling with Curved Wooden Slat Ribs ──
  const stripeCount = 12
  const stripeW = 9.8 / stripeCount
  const ceilColors = ['#5892be', '#a67cc0', '#649ec8', '#b488cc']
  for (let i = 0; i < stripeCount; i++) {
    const sx = -4.8 + (i + 0.5) * stripeW
    const tint = ceilColors[i % ceilColors.length]
    s.add('cloth', block(stripeW - 0.02, 0.08, 10.6, 0.01), {
      at: [sx, 4.45 - Math.abs(sx) * 0.08, 4.8], turn: [-0.08, 0, sx * 0.06],
      a: '#ffffff', b: '#665c7c', tint, smooth: 20,
    })
    if (i % 2 === 0) {
      s.add('wood', block(0.09, 0.11, 10.6, 0.012), {
        at: [sx - stripeW * 0.5, 4.38 - Math.abs(sx) * 0.08, 4.8], turn: [-0.08, 0, sx * 0.06],
        a: '#b47846', b: '#643c1e', along: 'z',
      })
    }
  }
  for (const cz of [2.6, 4.8, 7.0, 8.9]) {
    s.add('wood', block(9.8, 0.10, 0.10, 0.012), {
      at: [0.0, 4.22 - (cz - 4.8) * 0.08, cz], a: '#b47846', b: '#643c1e', along: 'x',
    })
  }

  // Glowing little flower ceiling lights
  const flowerLights = [
    [2.1, 4.12, 4.0], [-2.0, 4.12, 4.2], [1.4, 3.92, 6.8], [-1.5, 3.92, 6.8],
    [0.2, 3.85, 7.8], [2.8, 3.95, 5.8], [-2.9, 3.95, 5.8],
  ]
  for (const [fx, fy, fz] of flowerLights) {
    s.add('lamp', ball(0.095, 1), {at: [fx, fy, fz], size: [1.3, 0.55, 1.3], a: '#ffebb0', smooth: 40})
    s.add('cloth', star(0.18, 0.08, 0.03, 5), {
      at: [fx, fy + 0.03, fz], turn: [PI / 2, 0, 0], a: '#ffffff', tint: '#ffb89c',
    })
  }

  // Lush trailing green vine garlands & leaves along the ceiling ribs
  const vinePaths = [
    [[4.0, 4.1, 2.8], [2.6, 3.75, 4.0], [1.4, 3.65, 5.2]],
    [[-0.7, 4.2, 3.5], [-1.8, 3.80, 4.5], [-3.3, 3.60, 5.4]],
    [[0.9, 4.15, 3.3], [0.4, 3.70, 4.7], [-0.4, 3.60, 6.2]],
  ]
  for (const vp of vinePaths) {
    s.add('leaf', tube(vp, 0.024, {n: 6, steps: 10}), {a: '#5a9c46', b: '#2e5824', smooth: 40})
    for (let k = 0; k < 10; k++) {
      const t = k / 9
      const p0 = vp[0], p1 = vp[1], p2 = vp[2]
      const lx = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
      const ly = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
      const lz = (1 - t) * (1 - t) * p0[2] + 2 * (1 - t) * t * p1[2] + t * t * p2[2]
      s.add('leaf', leaf(0.30, 0.14, 0.25, 5), {
        at: [lx, ly - 0.04, lz], turn: [0.4, k * 0.9, (k % 2 ? 0.55 : -0.55)],
        a: '#ffffff', b: '#2e5c24', tint: k % 2 === 0 ? '#7ecc4e' : '#a8e05a',
      })
    }
  }

  // ── 4. Puffy Felt Clouds lining the upper walls (left, back, right) ──
  const cloudCluster = (cx, cy, cz, scale = 1) => {
    const puffs = [[-0.38, -0.05, 0.30], [0, 0.08, 0.38], [0.38, -0.04, 0.30], [-0.20, 0.14, 0.28], [0.22, 0.12, 0.27]]
    for (const [px, py, r] of puffs) {
      s.add('cloth', ball(r * scale, 1), {
        at: [cx + px * scale, cy + py * scale, cz], size: [1.0, 0.9, 0.55],
        a: '#ffffff', b: '#a090a4', tint: '#e6dce6', smooth: 45,
      })
    }
  }
  for (const cx of [-3.4, -1.9, -0.4, 1.1, 2.6]) cloudCluster(cx, 3.45, 9.22, 0.98)
  cloudCluster(4.42, 3.65, 3.6, 1.20)
  cloudCluster(4.42, 3.55, 5.2, 1.05)
  cloudCluster(4.42, 3.45, 6.8, 0.95)
  cloudCluster(-4.35, 3.45, 4.0, 1.25)
  cloudCluster(-4.35, 3.40, 5.6, 1.15)
  cloudCluster(-4.35, 3.35, 7.2, 1.00)

  // ── 5. Back-Wall Geometric Star Quilt (enlarged & bright, centered behind tower) ──
  s.add('wood', block(2.35, 1.75, 0.08, 0.015), {at: [0.35, 2.62, 9.32], a: '#a46a3e', b: '#5c361e'})
  s.add('cloth', block(2.16, 1.56, 0.05, 0.008), {at: [0.35, 2.62, 9.28], a: '#ffffff', tint: '#f6e4ca'})
  s.add('cloth', star(0.66, 0.30, 0.04, 8), {at: [0.35, 2.62, 9.25], a: '#ffffff', tint: '#e87864'})
  s.add('cloth', star(0.40, 0.18, 0.05, 8), {at: [0.35, 2.62, 9.23], turn: [0, 0, PI / 8], a: '#ffffff', tint: '#f6cc5e'})
  s.add('cloth', star(0.18, 0.09, 0.06, 8), {at: [0.35, 2.62, 9.21], a: '#ffffff', tint: '#54a0a8'})

  // ── 6. Row of Tiny Colorful Coats Hanging Above Mendmoss (right wall, z = 5.5) ──
  const rackX = -4.46, rackY = 2.55, rackZ = 5.4
  s.add('wood', block(0.12, 0.16, 1.32, 0.015), {at: [rackX, rackY, rackZ], a: '#9c643a', b: '#54321c', along: 'z'})
  const coatTints = ['#f4c84e', '#4ea8ac', '#ec7054', '#9266ac']
  coatTints.forEach((col, i) => {
    const cz = rackZ - 0.44 + i * 0.29
    s.add('cloth', slab([[-0.085, 0], [0.085, 0], [0.13, -0.46], [-0.13, -0.46]], 0.06, 0.015), {
      at: [rackX + 0.08, rackY - 0.08, cz], turn: [0, PI / 2, 0], a: '#ffffff', tint: col, smooth: 30,
    })
    s.add('brass', ball(0.026, 0), {at: [rackX + 0.08, rackY - 0.02, cz], a: '#e6b84c'})
  })

  // ── 7. Wooden Picture-Box Shelves along Right & Back Walls ──
  const buildShelf = (sx, sz, rotY) => {
    const sLen = 1.68
    s.add('wood', block(sLen, 1.28, 0.36, 0.015), {at: [sx, 0.64, sz], turn: [0, rotY, 0], a: '#be8854', b: '#724a26'})
    const boxTints = ['#f6d46c', '#7cc8bc', '#ec8c7c', '#b890dc']
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const off = -0.54 + col * 0.36
        const bx = sx + Math.cos(rotY) * off + Math.sin(rotY) * 0.06
        const bz = sz - Math.sin(rotY) * off + Math.cos(rotY) * 0.06
        s.add('paper', block(0.26, 0.28, 0.26, 0.01), {
          at: [bx, 0.36 + row * 0.46, bz], turn: [0, rotY, 0],
          a: '#ffffff', tint: boxTints[(row * 2 + col) % boxTints.length],
        })
      }
    }
  }
  buildShelf(-4.32, 3.85, PI / 2)
  buildShelf(1.6, 9.15, PI)

  return {group: s.finish(), tick: () => {}}
}
