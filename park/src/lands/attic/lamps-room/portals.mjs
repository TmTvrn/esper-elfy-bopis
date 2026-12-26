// Attic Shop Portals — (1) Hero Opal Atelier portal centered at z=-1.65 (twin
// twisted double-helix gold stems, 25 graduated gem drops, 9-blade radiant
// cut-opal sunburst fan, gilded OPAL ATELIER header, recessed velvet threshold),
// (2) High Orchard living-wood portal on the right (leaning gnarled trunks,
// leafy boughs, 7 glowing fruit lamps with leaf caps, twilight grove depth),
// and (3) Paper-Lantern Alcove portal on the left (plum-brass frame, lattice
// screen glow, and 7 pleated origami pennant lanterns with tassels).
import {Set3, block, turned, slab, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

export function build() {
  const s = new Set3('portals')

  // ── 1. HERO OPAL ATELIER SHOP PORTAL (centered at x = 0, z = -1.65) ──
  const oz = -1.65
  const ox = 2.45 // 4.90 m grand archway framed cleanly between the two Great Lamps
  const gemTints = ['#ff9ad8', '#8fe9ff', '#ffe08a', '#b79bff', '#9ff5cf']

  // Recessed dark-velvet & gilded-trim shop threshold archway behind the Opal Portal
  s.add('velvet', block(4.4, 3.45, 0.10, 0.02), {at: [0, 1.725, -3.48], a: '#1b102f', b: '#0d0718'})
  for (const sx of [-1, 1]) {
    s.add('brass', block(0.08, 3.50, 0.12, 0.01), {at: [sx * 2.22, 1.75, -3.44], a: '#d8a440', b: '#784e14'})
  }
  s.add('brass', block(4.52, 0.08, 0.12, 0.01), {at: [0, 3.48, -3.44], a: '#d8a440', b: '#784e14'})
  // Subtle twinkling crystal stars inside the deep velvet atelier doorway
  for (const [gx, gy] of [[-1.5, 2.7], [-0.7, 2.95], [0.0, 2.65], [0.7, 2.95], [1.5, 2.7]]) {
    s.add('lamp', gem(0.032, 0.055, 0.03, 4), {at: [gx, gy, -3.40], a: '#d8f4ff'})
  }
  // Softly glowing glass-grove display alcove pedestals inside the Opal Atelier doorway
  for (const dx of [-1.25, 0, 1.25]) {
    s.add('wood', turned([[0.28, 0], [0.24, 0.12], [0.16, 0.92], [0.26, 0.98]], 10), {
      at: [dx, 0, -2.75], a: '#4a2c54', b: '#24142c', smooth: 40,
    })
    s.add('brass', turned([[0.27, 0], [0.27, 0.03]], 10), {at: [dx, 0.98, -2.75], a: '#e6b84c', smooth: 40})
    s.add('crystal', gem(0.16, 0.28, 0.16, 6, 0.03), {
      at: [dx, 1.24, -2.75], a: '#ffffff', b: '#486898',
      tint: dx === 0 ? '#ffe49c' : (dx < 0 ? '#9fe8ff' : '#ffb0dc'),
    })
  }
  // Plush velvet carpet runner leading through the Opal Atelier threshold
  s.add('velvet', block(2.2, 0.014, 2.2, 0.004), {at: [0, 0.007, -2.15], a: '#582c68', b: '#30143c'})
  for (const sx of [-1, 1]) {
    s.add('brass', block(0.055, 0.016, 2.2, 0.003), {at: [sx * 1.08, 0.008, -2.15], a: '#d8a440'})
  }

  for (const sx of [-1, 1]) {
    const px = sx * ox
    // Fluted plum-velvet & gold pedestal base touching y = 0
    s.add('paintedWood', turned([[0.34, 0], [0.32, 0.14], [0.22, 0.34], [0.16, 0.44]], 10), {
      at: [px, 0, oz], a: '#52367c', b: '#2a1848', smooth: 40,
    })
    s.add('brass', turned([[0.36, 0], [0.36, 0.05], [0.24, 0.08]], 10), {
      at: [px, 0.12, oz], a: '#e8ba50', b: '#825614', smooth: 40,
    })
    // Double-helix twisted gold stems spiraling up to y = 3.95
    for (const phase of [0, PI]) {
      const helixPts = []
      for (let i = 0; i <= 14; i++) {
        const t = i / 14
        const a = phase + t * PI * 3.2
        helixPts.push([px + Math.cos(a) * 0.085, 0.36 + t * 3.55, oz + Math.sin(a) * 0.085])
      }
      s.add('brass', tube(helixPts, 0.052, {n: 7, steps: 22}), {
        a: phase ? '#f4ca5c' : '#d29438', b: '#7c4e14', wear: 0.16, smooth: 45,
      })
    }
    // Faceted glowing aqua-opal finial + 6-blade golden calyx collar at column crown
    s.add('crystal', gem(0.20, 0.34, 0.22, 6, 0.04), {
      at: [px, 4.16, oz], a: '#ffffff', b: '#40a0c8', tint: '#b8f4ff',
    })
    s.add('lamp', gem(0.10, 0.16, 0.10, 6), {at: [px, 4.16, oz], a: '#d8faff'})
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU
      s.add('brass', gem(0.06, 0.28, 0.04, 4), {
        at: [px + Math.cos(a) * 0.22, 3.88, oz + Math.sin(a) * 0.22],
        turn: [0.65 * Math.sin(a), -a, -0.65 * Math.cos(a)], a: '#ecc054', b: '#825614',
      })
    }
  }

  // Double arched golden lintel rails spanning between the twisted stems
  const arcPt = (t, dy = 0) => [(-ox + 2 * ox * t), 3.72 + 0.68 * Math.sin(PI * t) + dy, oz]
  for (const [dy, r, col] of [[0, 0.068, '#d4983c'], [0.28, 0.040, '#fae098']]) {
    const pts = Array.from({length: 15}, (_, i) => arcPt(i / 14, dy))
    s.add('brass', tube(pts, r, {n: 7, steps: 24}), {a: col, b: '#7c5014', smooth: 45})
  }
  // 25 graduated glowing opal gem drops hung by size like a necklace across the portal arch
  for (let i = 1; i < 26; i++) {
    const t = i / 26
    const p = arcPt(t)
    const big = 1 - Math.abs(((i % 6) - 3) / 3)
    const dropLen = 0.16 + 0.42 * big
    s.add('brass', turned([[0.008, 0], [0.008, dropLen]], 5), {
      at: [p[0], p[1] - dropLen, oz], a: '#ecc054', b: '#825614',
    })
    s.add('crystal', gem(0.055 + 0.055 * big, 0.11 + 0.09 * big, 0.08 + 0.06 * big, 6), {
      at: [p[0], p[1] - dropLen - 0.08, oz], a: '#ffffff', b: '#68588c', tint: gemTints[i % gemTints.length],
    })
    if (i % 2 === 0) {
      s.add('brass', turned([[0.012, 0], [0.012, 0.28]], 5), {at: [p[0], p[1], oz], a: '#ecc054'})
    }
  }
  // Gilded OPAL ATELIER plaque nested cleanly in the upper portal arch
  s.add('wood', block(1.88, 0.34, 0.08, 0.018), {at: [0, 3.84, oz + 0.04], a: '#3a204e', b: '#1c0e2a'})
  s.add('brass', block(1.94, 0.38, 0.05, 0.012), {at: [0, 3.84, oz + 0.02], a: '#e6b84c', b: '#7c5014'})
  const sign = lettering('OPAL ATELIER', 0.16, 0.028, {track: 0.03})
  s.add('brass', sign.geo, {at: [0, 3.84, oz + 0.088], a: '#fff0b8', b: '#c08828'})

  // 9-blade radiant cut-opal sunburst fan crowning the center apex (x = 0, y = 4.65)
  for (let i = 0; i < 9; i++) {
    const a = -1.25 + (i / 8) * 2.50
    const len = i % 2 === 0 ? 0.88 : 0.66
    const blade = slab([[-0.06, 0], [0.06, 0], [0, len]], 0.06, 0.015)
    s.add('crystal', blade, {
      at: [0, 4.58, oz], turn: [0, 0, -a], a: '#ffffff', b: '#586898', tint: gemTints[i % gemTints.length],
    })
  }
  s.add('lamp', gem(0.16, 0.16, 0.13, 8), {at: [0, 4.58, oz + 0.04], a: '#e8f8ff'})

  // ── 2. HIGH ORCHARD LIVING-WOOD PORTAL (flanking right bay, x = +4.55, z = -0.35) ──
  const rx = 4.55, rz = -0.35, rYaw = -0.42
  const rLocal = (lx, ly, lz) => [
    rx + Math.cos(rYaw) * lx + Math.sin(rYaw) * lz,
    ly,
    rz - Math.sin(rYaw) * lx + Math.cos(rYaw) * lz,
  ]
  // Arched twilight-emerald grove backdrop nestled cleanly inside the living-wood trunks
  const archPts = [[-1.35, 0], [1.35, 0]]
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * PI
    archPts.push([Math.cos(a) * 1.35, 2.35 + Math.sin(a) * 1.48])
  }
  s.add('velvet', slab(archPts, 0.08, 0.01), {at: rLocal(0, 0, -0.30), turn: [0, rYaw, 0], a: '#152b26', b: '#0a1614'})
  // Tiny warm orchard firefly lanterns glowing softly in the deep grove behind the arch
  for (const [fx, fy] of [[-0.55, 1.85], [0.48, 2.15], [-0.15, 1.35], [0.62, 1.10], [-0.72, 2.55]]) {
    s.add('lamp', ball(0.042, 1), {at: rLocal(fx, fy, -0.22), a: '#ffd878', smooth: 40})
  }
  // Two gnarled living timber trunks leaning together into an organic arch
  const leftTrunk = [rLocal(-1.45, 0, 0), rLocal(-1.48, 1.5, 0), rLocal(-1.18, 3.0, 0), rLocal(-0.35, 3.85, 0), rLocal(0.35, 4.05, 0)]
  const rightTrunk = [rLocal(1.45, 0, 0), rLocal(1.50, 1.5, 0), rLocal(1.18, 2.95, 0), rLocal(0.32, 3.80, 0), rLocal(-0.30, 4.12, 0)]
  s.add('wood', tube(leftTrunk, 0.19, {n: 8, steps: 16}), {a: '#7c5236', b: '#3e2416', smooth: 45})
  s.add('wood', tube(rightTrunk, 0.18, {n: 8, steps: 16}), {a: '#7c5236', b: '#3e2416', smooth: 45})
  // Flared root toes gripping the attic floor
  for (const endX of [-1.45, 1.45]) {
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + 0.3
      s.add('wood', tube([rLocal(endX, 0.32, 0), rLocal(endX + Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42)], 0.085, {n: 6, steps: 6}), {
        a: '#6c442c', b: '#381e12', smooth: 45,
      })
    }
  }
  // Lush green orchard leaf cluster crowning the living arch
  const leafTints = ['#2a8f64', '#42ab6e', '#68c46e', '#26785e']
  for (let i = 0; i < 24; i++) {
    const t = i / 23
    const lx = -1.35 + t * 2.70
    const ly = 3.25 + 0.95 * Math.sin(PI * t) + ((i % 3) - 1) * 0.18
    s.add('leaf', leaf(0.46, 0.20, 0.25, 5), {
      at: rLocal(lx, ly, ((i % 2) - 0.5) * 0.35),
      turn: [0.3, rYaw + i * 0.8, (i % 2 ? 0.45 : -0.45)],
      a: '#ffffff', b: '#1c4c34', tint: leafTints[i % leafTints.length],
    })
  }
  // Seven hanging glowing fruit lanterns (peach, rose, honey-gold) with green leaf caps
  const fruitCols = ['#ff9244', '#ff6e8e', '#ffd052']
  const fruitProf = [[0, 0], [0.13, 0.08], [0.15, 0.20], [0.08, 0.30], [0, 0.33]]
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.6) / 7.2
    const lx = -1.15 + t * 2.30
    const topY = 3.35 + 0.68 * Math.sin(PI * t)
    const cord = 0.26 + (i % 3) * 0.18
    s.add('brass', turned([[0.008, 0], [0.008, cord]], 5), {at: rLocal(lx, topY - cord, 0.10), a: '#e6b84c'})
    s.add('leaf', turned([[0.07, 0], [0.04, 0.04], [0, 0.06]], 6), {at: rLocal(lx, topY - cord - 0.01, 0.10), a: '#3aa064'})
    s.add('lamp', turned(fruitProf, 10), {
      at: rLocal(lx, topY - cord - 0.32, 0.10), a: '#ffffff', tint: fruitCols[i % fruitCols.length], smooth: 45,
    })
  }

  // ── 3. PAPER-LANTERN ALCOVE PORTAL (flanking left bay, x = -4.55, z = -0.35) ──
  const lx0 = -4.55, lz0 = -0.35, lYaw = 0.42
  const lLocal = (px, py, pz) => [
    lx0 + Math.cos(lYaw) * px + Math.sin(lYaw) * pz,
    py,
    lz0 - Math.sin(lYaw) * px + Math.cos(lYaw) * pz,
  ]
  // Warm recessed lantern-paper screen lattice behind the left portal
  s.add('paper', block(2.55, 3.65, 0.08, 0.01), {at: lLocal(0, 1.825, -0.45), turn: [0, lYaw, 0], a: '#4a3254', b: '#2a1834'})
  for (const gx of [-0.65, 0, 0.65]) {
    s.add('wood', block(0.04, 3.65, 0.10, 0.005), {at: lLocal(gx, 1.825, -0.42), turn: [0, lYaw, 0], a: '#522c44'})
  }
  for (const gy of [0.95, 1.85, 2.75]) {
    s.add('wood', block(2.55, 0.04, 0.10, 0.005), {at: lLocal(0, gy, -0.42), turn: [0, lYaw, 0], a: '#522c44'})
  }
  for (const px of [-1.35, 1.35]) {
    s.add('wood', block(0.24, 3.85, 0.24, 0.025), {at: lLocal(px, 1.925, 0), turn: [0, lYaw, 0], a: '#522c44', b: '#2a1424'})
    s.add('brass', block(0.30, 0.12, 0.30, 0.015), {at: lLocal(px, 3.82, 0), turn: [0, lYaw, 0], a: '#e6b84c', b: '#7c5214'})
  }
  s.add('wood', block(3.15, 0.24, 0.28, 0.025), {at: lLocal(0, 3.92, 0), turn: [0, lYaw, 0], a: '#522c44', b: '#2a1424'})
  s.add('brass', block(3.22, 0.06, 0.32, 0.012), {at: lLocal(0, 4.06, 0), turn: [0, lYaw, 0], a: '#f0c458', b: '#825614'})
  // Seven pleated glowing origami pennant lanterns with crimson tassels strung across the left portal
  const origCols = ['#ffd684', '#f47852', '#58c0c4', '#f298b8']
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7
    const px = -1.15 + t * 2.30
    const sag = 0.24 * Math.sin(PI * t)
    s.add('brass', turned([[0.006, 0], [0.006, 0.20 + sag]], 5), {at: lLocal(px, 3.66 - sag, 0.12), a: '#e6b84c'})
    s.add('lamp', gem(0.13, 0.22, 0.20, 6), {
      at: lLocal(px, 3.56 - sag, 0.12), a: '#ffffff', tint: origCols[i % origCols.length],
    })
    s.add('cloth', turned([[0.02, 0], [0.01, 0.09]], 6), {at: lLocal(px, 3.28 - sag, 0.12), a: '#c83e54'})
  }

  return {group: s.finish(), tick: () => {}}
}
