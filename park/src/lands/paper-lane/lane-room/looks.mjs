// Shared PBR material looks and origami geometry helpers for Paper Lane.
import {T} from '../../../style/pbr/kit.mjs'

// ---- Paper Lane palette (anchored to core/lands.mjs 'paper') ------------------------------------------------------
export const PAPER_CREAM = {a: '#f3e2bd', b: '#9a7e56', c: '#fff8e8', wear: 0.22} // folded parchment card
export const PAPER_IVORY = {a: '#e8d4ad', b: '#8c724e', c: '#fdf3dc', wear: 0.25} // slightly deeper warm card
export const PAPER_CORAL = {a: '#e4593c', b: '#78261a', c: '#ff9c82', wear: 0.25} // vermilion-coral origami fold
export const PAPER_SAFFRON = {a: '#e8b648', b: '#8a5d1c', c: '#ffe49e', wear: 0.25} // warm saffron-gold card
export const PAPER_INDIGO = {a: '#3a3a7a', b: '#1c1b3e', c: '#7472b8', wear: 0.25} // deep indigo paper
export const PAPER_TEAL = {a: '#3b888c', b: '#1a4a50', c: '#86ccd0', wear: 0.25} // print-ink teal card
export const PAPER_PLUM = {a: '#7c4168', b: '#3d1c34', c: '#c486ae', wear: 0.25} // mulberry-plum card
export const PAPER_PATTERN = {a: '#f0ddb6', b: '#8e6f46', c: '#c84232', k: [5.5, 0, 0, 0], wear: 0.18} // star-printed wrapping stock

export const INDIGO_WALL = {a: '#28274f', b: '#14132b', c: '#484688', wear: 0.3} // Attic indigo plaster/wood
export const INDIGO_WOOD = {a: '#333166', b: '#1a1838', c: '#5c5998', k: [0.16, 0, 0, 0], wear: 0.35} // painted indigo timber
export const CREAM_WOOD = {a: '#e8d5ae', b: '#947850', c: '#f7ebd2', k: [0.14, 0, 0, 0], wear: 0.3} // painted cream shop trim
export const CORAL_WOOD = {a: '#c94534', b: '#621d16', c: '#eb7a64', k: [0.14, 0, 0, 0], wear: 0.35} // painted coral trim
export const TEAL_WOOD = {a: '#2c6c72', b: '#12363b', c: '#56a2a8', k: [0.14, 0, 0, 0], wear: 0.35} // painted teal trim
export const WALNUT = {a: '#6b422a', b: '#321c10', c: '#a4704c', k: [0.15, 0, 0, 0], wear: 0.38} // dark timber beams & counters
export const HONEY_WOOD = {a: '#b8824e', b: '#5e3b1e', c: '#dfb07c', k: [0.12, 0, 0, 0], wear: 0.35} // warm oak floorboards & tables

export const FLOOR_WINE = {a: '#8a3140', b: '#4a1824', c: '#b85662', rough: 0.78, wear: 0.4} // terracotta-wine lane cobbles
export const FLOOR_ROSE = {a: '#a84a4c', b: '#5c222a', c: '#d47c74', rough: 0.76, wear: 0.38} // warm rose stone tiles
export const FLOOR_CURB = {a: '#d8c8a8', b: '#786852', c: '#f4ead4', rough: 0.74, wear: 0.35} // pale limestone curb
export const PLINTH_STONE = {a: '#686a76', b: '#353742', c: '#9698a6', rough: 0.72, wear: 0.35} // roller-bot plinth stone
export const MOSS_TOP = {a: '#78b046', b: '#365620', c: '#a8d874', k: [0.06, 0.5, 0, 0], wear: 0.3}

export const BRASS = {a: '#e4a448', b: '#543014', c: '#5c8474', wear: 0.3} // cast brass
export const BRASS_POLISHED = {a: '#f0b858', b: '#683c18', c: '#8c7244', k: [0, 0.15, 0.85, 0], rough: 0.18, wear: 0.22} // turned press rollers
export const DARK_IRON = {a: '#383c48', b: '#161820', c: '#6e4c36', rough: 0.42, wear: 0.38} // steel press frames

export const INK_BOTTLE_RED = {a: '#c82838', b: '#4a0c14', c: '#ff7078', rough: 0.14, coat: 1} // enamel
export const INK_BOTTLE_BLUE = {a: '#2848a8', b: '#0e1a4a', c: '#7498ff', rough: 0.14, coat: 1}
export const INK_BOTTLE_GOLD = {a: '#d89824', b: '#583808', c: '#ffe078', rough: 0.14, coat: 1}
export const INK_BOTTLE_TEAL = {a: '#208a84', b: '#0a3a38', c: '#72e2dc', rough: 0.14, coat: 1}
export const ROLLER_ORANGE = {a: '#e8751a', b: '#6e3208', c: '#ffaa5c', rough: 0.22, coat: 0.9}
export const ROLLER_PLUM = {a: '#54326e', b: '#221032', c: '#8c62ad', rough: 0.38, coat: 0.3}

export const SHOP_GLASS = {a: '#d8eef4', b: '#5c9aa8', c: '#ffffff', k: [0.1, 0, 0, 0], rough: 0.06, wear: 0.1}
export const ROPE_CORD = {a: '#b0844e', b: '#5a3a1c', c: '#dfc092', wear: 0.3}

export const LANTERN_WARM = {a: '#ffb44a', b: '#b85c18', c: '#fff0c4', k: [1.35, 0, 0, 0]}
export const LANTERN_CORAL = {a: '#ff785c', b: '#a82c24', c: '#ffd4be', k: [1.3, 0, 0, 0]}
export const LANTERN_CREAM = {a: '#ffe09a', b: '#b88842', c: '#fff6dc', k: [1.32, 0, 0, 0]}
export const LANTERN_MINT = {a: '#7cdcc8', b: '#2a786c', c: '#d8fff4', k: [1.28, 0, 0, 0]}
export const WINDOW_GLOW = {a: '#d99846', b: '#8c4c18', c: '#ffe4a8', k: [1.2, 0, 0, 0]}
export const SHOP_SCONCE = {a: '#e8a84e', b: '#94541c', c: '#ffebb8', k: [1.2, 0, 0, 0]}

// Alien keeper/browser skin & eye looks (soft organic forms, zero Earth humans)
export const ALIEN_MINT = {a: '#7ac4b4', b: '#407870', c: '#c4f0e4', rough: 0.44}
export const ALIEN_LILAC = {a: '#b494d4', b: '#644888', c: '#e4d0f8', rough: 0.44}
export const ALIEN_PEACH = {a: '#e8a484', b: '#945842', c: '#ffd4be', rough: 0.44}
export const ALIEN_SKY = {a: '#7ca8d8', b: '#3e628e', c: '#c0e0ff', rough: 0.44}
export const EYE_WHITE = {a: '#fdf8ee', b: '#c8bcd0', c: '#ffffff'}
export const EYE_PUPIL = {a: '#1a1428', b: '#0a0814', c: '#ffffff'}

// ---- Geometry helpers ---------------------------------------------------------------------------------------------
/** Builds a non-indexed BufferGeometry from an array of triangles [[A, B, C], ...] with planar UVs. */
export function triGeo(tris, doubleSided = false) {
  const pos = [],
    uv = []
  const pushTri = (a, b, c) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2]
    const vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2]
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx
    if (nx * nx + ny * ny + nz * nz < 1e-12) return // skip degenerate triangles to guarantee 0 NaNs
    pos.push(...a, ...b, ...c)
    uv.push(a[0] + a[2], a[1], b[0] + b[2], b[1], c[0] + c[2], c[1])
  }
  for (const [a, b, c] of tris) {
    pushTri(a, b, c)
    if (doubleSided) pushTri(a, c, b)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}

/** Builds a thick quad prism between two quads (top and bottom) or a single quad as two tris. */
export function quadTris(a, b, c, d) {
  return [
    [a, b, c],
    [a, c, d],
  ]
}

/**
 * Accordion-pleated origami surface: spans x in [-w/2, w/2] with `folds` zigzag peaks,
 * sloping from back (y=0, z=0) to front (y=-drop, z=depth). Double-sided with thickness `t`.
 */
export function pleatedAwningGeo(w, depth, drop, folds = 7, amp = 0.09, thick = 0.022) {
  const tris = []
  const n = folds * 2
  const back = [],
    front = [],
    backB = [],
    frontB = []
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w * i) / n
    const dy = (i % 2 === 0 ? 1 : -1) * amp
    back.push([x, dy * 0.55, 0])
    front.push([x, -drop + dy, depth])
    backB.push([x, dy * 0.55 - thick, 0])
    frontB.push([x, -drop + dy - thick, depth])
  }
  for (let i = 0; i < n; i++) {
    // top pleated sheet
    tris.push(...quadTris(back[i], front[i], front[i + 1], back[i + 1]))
    // bottom pleated sheet
    tris.push(...quadTris(backB[i], backB[i + 1], frontB[i + 1], frontB[i]))
    // front lip
    tris.push(...quadTris(front[i], frontB[i], frontB[i + 1], front[i + 1]))
  }
  // end caps
  tris.push(...quadTris(back[0], backB[0], frontB[0], front[0]))
  tris.push(...quadTris(back[n], front[n], frontB[n], backB[n]))
  return triGeo(tris)
}

/**
 * Faceted 5-point (or n-point) folded-paper star lantern centered at [0, 0, 0].
 * Crisp origami facets (use smooth: 0).
 */
export function starLanternGeo(R = 0.28, rIn = 0.13, depth = 0.13, points = 5) {
  const tris = []
  const ring = []
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points + Math.PI / 2
    const rad = i % 2 === 0 ? R : rIn
    ring.push([Math.cos(a) * rad, Math.sin(a) * rad, 0])
  }
  const front = [0, 0, depth],
    back = [0, 0, -depth]
  const m = ring.length
  for (let i = 0; i < m; i++) {
    const p0 = ring[i],
      p1 = ring[(i + 1) % m]
    tris.push([front, p0, p1])
    tris.push([back, p1, p0])
  }
  return triGeo(tris)
}

/**
 * Faceted diamond/bipyramid origami lantern with pleated waist.
 */
export function diamondLanternGeo(r = 0.22, h = 0.34, sides = 8) {
  const tris = []
  const top = [0, h, 0],
    bot = [0, -h, 0]
  const ring = []
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides
    const rad = i % 2 === 0 ? r : r * 0.78
    ring.push([Math.cos(a) * rad, 0, Math.sin(a) * rad])
  }
  for (let i = 0; i < sides; i++) {
    const p0 = ring[i],
      p1 = ring[(i + 1) % sides]
    tris.push([top, p1, p0])
    tris.push([bot, p0, p1])
  }
  return triGeo(tris)
}

/**
 * Crisp folded-paper airplane (centered around origin, nose along +x).
 */
export function paperPlaneGeo(len = 0.42, span = 0.28, h = 0.08) {
  const nose = [len * 0.55, 0, 0]
  const tailC = [-len * 0.45, -h, 0]
  const tailM = [-len * 0.45, 0.01, 0]
  const wingL = [-len * 0.45, h * 0.45, -span * 0.5]
  const wingR = [-len * 0.45, h * 0.45, span * 0.5]
  const innerL = [-len * 0.45, 0.015, -span * 0.14]
  const innerR = [-len * 0.45, 0.015, span * 0.14]
  return triGeo(
    [
      [nose, wingL, innerL],
      [nose, innerR, wingR],
      [nose, innerL, tailC],
      [nose, tailC, innerR],
      [nose, tailM, innerL],
      [nose, innerR, tailM],
    ],
    true,
  )
}
