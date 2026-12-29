// Tumble Yard props — giant glowing ripe-pear rice-paper lamp with stem & leaf,
// two glass bell pendant lamps, foreground loose yellow foam block (with bitten
// corner!), star wood block, yarn crate, right rattle toy, and seated purple
// alien parent on the back-left bench.
import {Set3, block, turned, slab, tube, ring, ball, leaf, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('props')

  // ── 1. Giant Hanging Ripe-Pear Rice-Paper Lamp (upper center, B6-C7 hero silhouette) ──
  const lx = 0.02, ly = 2.48, lz = 3.65
  // Hanging wooden stem descending from ceiling
  s.add('wood', turned([[0.036, 0], [0.040, 1.35]], 8), {
    at: [lx, ly + 1.18, lz], a: '#7c4e2e', b: '#422614', smooth: 40,
  })
  // Single bright green leaf sprouting from the pear stem
  s.add('leaf', leaf(0.62, 0.28, 0.25, 6), {
    at: [lx - 0.04, ly + 1.42, lz], turn: [0.15, -0.35, -0.55], a: '#84c848', b: '#42781e',
  })
  // Plum-brown cap crowning the pear lantern
  s.add('cloth', turned([[0.56, 0], [0.54, 0.10], [0.42, 0.22], [0.20, 0.30], [0, 0.32]], 16), {
    at: [lx, ly + 1.04, lz], a: '#623e58', b: '#341e30', smooth: 45,
  })
  // Glowing ribbed ripe-pear rice-paper lantern globe
  const pearProf = [
    [0.0, 0.0], [0.26, 0.05], [0.54, 0.22], [0.68, 0.50],
    [0.70, 0.80], [0.58, 1.04], [0.46, 1.16], [0, 1.18],
  ]
  s.add('lamp', turned(pearProf, 20), {
    at: [lx, ly, lz], a: '#ffdc88', smooth: 45,
  })
  // Subtle horizontal rice-paper ribs around the lantern
  for (const ry of [0.26, 0.52, 0.78, 1.00]) {
    const r = ry < 0.35 ? 0.58 : ry < 0.85 ? 0.705 : 0.60
    s.add('wood', ring(r, 0.011, {n: 20, m: 4}), {
      at: [lx, ly + ry, lz], turn: [PI / 2, 0, 0], a: '#d49e58', b: '#8c5e28', smooth: 40,
    })
  }

  // Two smaller glass bell pendant lamps flanking left & right in the mid-distance
  for (const [px, pz] of [[1.95, 5.8], [-1.85, 5.6]]) {
    s.add('wood', turned([[0.015, 0], [0.015, 0.85]], 6), {at: [px, 3.45, pz], a: '#68442c'})
    s.add('brass', turned([[0.12, 0], [0.06, 0.08], [0, 0.10]], 10), {at: [px, 3.45, pz], a: '#d8a644', smooth: 40})
    s.add('glass', turned([[0.22, 0], [0.24, 0.14], [0.18, 0.28], [0.10, 0.34]], 12), {
      at: [px, 3.12, pz], a: '#fff4dc', smooth: 45,
    })
    s.add('lamp', ball(0.085, 1), {at: [px, 3.24, pz], a: '#ffebb0', smooth: 40})
  }

  // ── 2. Foreground Loose Yellow Foam Block (bitten corner!), Wood Star Block & Yarn Crate ──
  // Warm yellow foam block with a funny bitten corner on the left foreground (+X)
  const fx = 1.95, fz = 2.65
  // Sculpted slab with a bite notch carved out of the upper-right corner!
  const bitten = slab([
    [-0.32, 0], [0.32, 0], [0.32, 0.24], [0.22, 0.28],
    [0.18, 0.36], [0.10, 0.40], [0.04, 0.46], [-0.32, 0.46],
  ], 0.56, 0.035)
  s.add('vinyl', bitten, {
    at: [fx, 0.02, fz], turn: [0, 0.28, 0], a: '#ffffff', b: '#9c681c', tint: '#f2b838', wear: 0.22,
  })
  // Tiny foam crumbs scattered beside the bitten corner
  for (const [cx, cz, r] of [[fx - 0.36, fz - 0.26, 0.022], [fx - 0.44, fz - 0.18, 0.016], [fx - 0.30, fz - 0.34, 0.014]]) {
    s.add('vinyl', ball(r, 0), {at: [cx, 0.03, cz], a: '#ffffff', tint: '#f0b434'})
  }

  // Carved wooden star toy block resting in front of the foam block
  const wx = 2.24, wz = 2.32
  s.add('wood', block(0.36, 0.36, 0.36, 0.028), {
    at: [wx, 0.20, wz], turn: [0, 0.18, 0], a: '#d49a62', b: '#7c4c26', wear: 0.18,
  })
  s.add('brass', star(0.11, 0.048, 0.022, 5), {
    at: [wx - 0.03, 0.20, wz - 0.185], turn: [0, 0.18, 0], a: '#f8d24c', b: '#9a6e18',
  })

  // Wooden toy crate with colorful yarn balls on the far-left edge
  const crX = 3.25, crZ = 3.05
  s.add('wood', block(0.56, 0.34, 0.44, 0.02), {at: [crX, 0.19, crZ], turn: [0, 0.32, 0], a: '#b87a46', b: '#683c1c'})
  s.add('brass', star(0.085, 0.038, 0.018, 5), {at: [crX - 0.05, 0.19, crZ - 0.22], turn: [0, 0.32, 0], a: '#f4c848'})
  for (const [dx, dz, col] of [[-0.12, 0, '#9c54a8'], [0.10, -0.04, '#f2c444'], [0.02, 0.08, '#e86858']]) {
    s.add('rope', ball(0.12, 1), {at: [crX + dx, 0.38, crZ + dz], a: '#ffffff', tint: col, smooth: 45})
  }

  // Cute wooden rattle toy on the right foreground floor mat (-X)
  s.add('wood', turned([[0.04, 0], [0.04, 0.34]], 8), {
    at: [-2.15, 0.10, 2.95], turn: [PI / 2, 0.55, 0], a: '#d49862', b: '#7c4e24', smooth: 40,
  })
  s.add('paintedWood', ball(0.095, 1), {at: [-2.28, 0.10, 2.86], a: '#ffffff', tint: '#e46854', smooth: 45})
  s.add('paintedWood', ball(0.085, 1), {at: [-2.02, 0.10, 3.06], a: '#ffffff', tint: '#f2c448', smooth: 45})

  // ── 3. Purple Alien Parent Seated on Cozy Teal Bench (back-left, x=1.7, z=8.1) ──
  const bx = 1.65, bz = 8.15
  // Cozy teal cushioned bench
  s.add('vinyl', block(1.38, 0.36, 0.56, 0.04), {at: [bx, 0.24, bz], a: '#ffffff', tint: '#468488', smooth: 35})
  s.add('vinyl', block(1.38, 0.52, 0.18, 0.04), {at: [bx, 0.62, bz + 0.22], a: '#ffffff', tint: '#468488', smooth: 35})
  for (const dx of [-0.58, 0.58]) {
    s.add('wood', block(0.08, 0.24, 0.44, 0.01), {at: [bx + dx, 0.12, bz], a: '#7c4c2a'})
  }
  // Seated purple alien parent with twin curved antennae reading a little book
  const px = bx + 0.22, pz = bz - 0.05
  s.add('cloth', turned([[0.18, 0], [0.16, 0.46]], 10), {at: [px, 0.44, pz], a: '#ffffff', tint: '#6c4284', smooth: 45})
  s.add('skin', ball(0.145, 1), {at: [px, 1.04, pz], size: [0.95, 1.12, 0.95], a: '#a468c8', b: '#5c3080', smooth: 45})
  for (const sx of [-1, 1]) {
    s.add('skin', tube([[px + sx * 0.05, 1.16, pz], [px + sx * 0.14, 1.28, pz - 0.04]], 0.018, {n: 6, steps: 5}), {
      a: '#a468c8', smooth: 40,
    })
    s.add('eye', ball(0.028, 0), {at: [px + sx * 0.055, 1.05, pz - 0.13], a: '#1c1028'})
  }
  // Little open book held in lap
  s.add('paper', block(0.26, 0.04, 0.18, 0.006), {at: [px, 0.66, pz - 0.20], turn: [0.35, 0, 0], a: '#f8eed8'})

  return {group: s.finish(), tick: () => {}}
}
