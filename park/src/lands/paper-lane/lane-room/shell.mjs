// The shell of Paper Lane: terracotta-wine parquet/cobble walkway with cream folded-paper diamond runner,
// stone curbs, indigo-and-timber vaulted Attic ceiling, far-end 5-layer cut-paper skyline, and west entrance gate.
import {Set3, block, slab, turned, tube, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  FLOOR_WINE,
  FLOOR_ROSE,
  FLOOR_CURB,
  INDIGO_WALL,
  INDIGO_WOOD,
  WALNUT,
  HONEY_WOOD,
  CREAM_WOOD,
  BRASS,
  PAPER_CREAM,
  PAPER_CORAL,
  PAPER_SAFFRON,
  PAPER_INDIGO,
  PAPER_PLUM,
  LANTERN_WARM,
  WINDOW_GLOW,
  triGeo,
  quadTris,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('shell')

  // ---- 1. Street floor & patterned walkway (x: -4.2..18.2, z: -3.2..6.8) ------------------------------------------
  s.add('stone', block(23.0, 0.16, 10.6, 0.015), {at: [7.0, -0.08, 1.8], ...FLOOR_WINE, smooth: 0})

  // Center parquet/cobble runner tiles along z = 1.8
  for (let i = 0; i < 18; i++) {
    const x = -3.0 + i * 1.2
    const tone = i % 2 === 0 ? FLOOR_ROSE : FLOOR_WINE
    s.add('stone', block(1.14, 0.024, 3.6, 0.008), {at: [x, 0.006, 1.8], ...tone, smooth: 0})
    // Inlaid cream folded-diamond stepping medallions down the lane center
    s.add('stone', block(0.56, 0.028, 0.56, 0.006), {at: [x, 0.01, 1.8], turn: [0, PI / 4, 0], ...FLOOR_CURB, smooth: 0})
    // Subtle brass corner pins at diamond tips
    s.add('brass', block(0.08, 0.032, 0.08, 0.004), {at: [x + 0.6, 0.01, 1.8], turn: [0, PI / 4, 0], ...BRASS, smooth: 0})
  }

  // Raised sidewalk curbs & warm oak boardwalk strips outside both storefront rows
  for (const [zSide, zCurb] of [
    [-2.15, -0.45],
    [5.75, 4.05],
  ]) {
    s.add('stone', block(22.4, 0.09, 2.3, 0.014), {at: [7.0, 0.045, zSide], ...FLOOR_CURB, smooth: 0})
    s.add('stone', block(22.4, 0.11, 0.28, 0.014), {at: [7.0, 0.055, zCurb], ...FLOOR_CURB, smooth: 0})
    // Warm timber apron right along the shop thresholds
    const zApron = zSide > 0 ? 4.95 : -1.35
    s.add('wood', block(22.0, 0.03, 0.95, 0.008), {at: [7.0, 0.092, zApron], ...HONEY_WOOD, along: 'x', smooth: 25})
  }

  // ---- 2. Vaulted Attic indigo ceiling with timber trusses & origami coffer ribs ----------------------------------
  const roofH = 6.2
  const eaveH = 5.15
  // Pitched roof planes on north and south sides
  const roofTrisN = quadTris([-4.4, eaveH, -3.4], [18.4, eaveH, -3.4], [18.4, roofH, 1.8], [-4.4, roofH, 1.8])
  const roofTrisS = quadTris([-4.4, roofH, 1.8], [18.4, roofH, 1.8], [18.4, eaveH, 7.0], [-4.4, eaveH, 7.0])
  s.add('paintedWood', triGeo([...roofTrisN, ...roofTrisS], true), {...INDIGO_WALL, smooth: 0})

  // Ridge beam & eave beams running the length of Paper Lane
  s.add('wood', block(22.8, 0.24, 0.24, 0.02), {at: [7.0, roofH - 0.12, 1.8], ...WALNUT, along: 'x', smooth: 25})
  for (const zEave of [-2.9, 6.5]) {
    s.add('wood', block(22.8, 0.22, 0.22, 0.02), {at: [7.0, eaveH - 0.08, zEave], ...WALNUT, along: 'x', smooth: 25})
  }

  // Timber A-frame trusses + pleated cream paper ceiling fins every 3.6m
  for (let i = 0; i < 7; i++) {
    const x = -3.4 + i * 3.5
    // North & south rafters
    s.add('wood', tube([[x, eaveH - 0.06, -3.1], [x, roofH - 0.12, 1.8]], 0.095, {n: 6, straight: true}), {...WALNUT, smooth: 25})
    s.add('wood', tube([[x, eaveH - 0.06, 6.7], [x, roofH - 0.12, 1.8]], 0.095, {n: 6, straight: true}), {...WALNUT, smooth: 25})
    // Collar tie beam with decorative brass king-post collar
    s.add('wood', block(0.16, 0.16, 6.4, 0.015), {at: [x, 5.45, 1.8], ...WALNUT, along: 'z', smooth: 25})
    s.add('brass', block(0.2, 0.22, 0.22, 0.015), {at: [x, 5.45, 1.8], ...BRASS, smooth: 30})
    s.add('wood', block(0.12, 0.72, 0.12, 0.012), {at: [x, 5.82, 1.8], ...WALNUT, smooth: 25})
    // Hanging origami folded-paper ceiling banner between rafters
    if (i < 6) {
      const xm = x + 1.75
      const fin = triGeo(
        [
          [
            [xm - 0.85, 5.42, 1.8],
            [xm, 4.92, 1.8],
            [xm + 0.85, 5.42, 1.8],
          ],
          [
            [xm - 0.85, 5.42, 1.8],
            [xm, 5.18, 2.25],
            [xm, 4.92, 1.8],
          ],
          [
            [xm + 0.85, 5.42, 1.8],
            [xm, 4.92, 1.8],
            [xm, 5.18, 2.25],
          ],
          [
            [xm - 0.85, 5.42, 1.8],
            [xm, 4.92, 1.8],
            [xm, 5.18, 1.35],
          ],
          [
            [xm + 0.85, 5.42, 1.8],
            [xm, 5.18, 1.35],
            [xm, 4.92, 1.8],
          ],
        ],
        true,
      )
      s.add('paper', fin, {...(i % 2 === 0 ? PAPER_CREAM : PAPER_SAFFRON), smooth: 0})
    }
  }

  // ---- 3. Far-end enclosure (x = 17.8): 5-layer cut-paper miniature skyline & moon archway --------------------------
  s.add('paintedWood', block(0.32, 6.4, 10.6, 0.02), {at: [18.1, 3.2, 1.8], ...INDIGO_WALL, smooth: 0})
  // Warm twilight paper sky behind the cut-paper town (rich saffron/indigo contrast without white blowout)
  s.add('paper', block(0.06, 4.4, 6.8, 0.01), {at: [17.92, 2.55, 1.8], ...PAPER_INDIGO, smooth: 0})
  s.add('lamp', block(0.05, 1.1, 6.4, 0.01), {at: [17.88, 3.85, 1.8], ...WINDOW_GLOW, smooth: 0})

  // Five stepped layers of cut-paper gables silhouetted against the golden moon glow
  const layers = [
    {x: 17.78, h: 3.45, look: PAPER_INDIGO},
    {x: 17.56, h: 2.85, look: PAPER_PLUM},
    {x: 17.34, h: 2.25, look: PAPER_CORAL},
    {x: 17.12, h: 1.65, look: PAPER_SAFFRON},
    {x: 16.92, h: 1.08, look: PAPER_CREAM},
  ]
  layers.forEach(({x, h, look}, k) => {
    const segs = 7
    const z0 = -1.6,
      z1 = 5.2
    const tris = []
    for (let i = 0; i < segs; i++) {
      const za = z0 + ((z1 - z0) * i) / segs
      const zb = z0 + ((z1 - z0) * (i + 1)) / segs
      const zm = (za + zb) / 2
      const peak = h + ((i + k) % 2 === 0 ? 0.52 : 0.24) + Math.sin(i * 1.9 + k) * 0.22
      const eave = peak - 0.42
      tris.push(...quadTris([x, 0.08, za], [x, 0.08, zb], [x, eave, zb], [x, eave, za]))
      tris.push([
        [x, eave, za],
        [x, eave, zb],
        [x, peak, zm],
      ])
    }
    s.add('paper', triGeo(tris, true), {...look, smooth: 0})
    // Tiny lit windows in the middle skyline layers
    if (k >= 1 && k <= 3) {
      for (let i = 0; i < 6; i++) {
        const zw = -1.0 + i * 1.1 + (k % 2) * 0.35
        s.add('lamp', block(0.03, 0.24, 0.14, 0.004), {at: [x - 0.03, h * 0.56 + (i % 2) * 0.16, zw], ...WINDOW_GLOW, smooth: 0})
      }
    }
  })

  // Brass & folded-paper moon rosette above the far skyline
  s.add('brass', ring(0.72, 0.055, {n: 24, m: 8}), {at: [17.4, 4.35, 1.8], turn: [0, PI / 2, 0], ...BRASS, smooth: 45})
  s.add('lamp', turned([[0, -0.05], [0.64, -0.04], [0.64, 0.04], [0, 0.05]], 18), {at: [17.46, 4.35, 1.8], turn: [0, 0, PI / 2], ...LANTERN_WARM, smooth: 40})
  // Framing timber archway around the far skyline
  for (const zp of [-1.75, 5.35]) {
    s.add('wood', block(0.45, 5.2, 0.42, 0.025), {at: [17.4, 2.6, zp], ...WALNUT, smooth: 25})
    s.add('brass', block(0.5, 0.16, 0.48, 0.015), {at: [17.4, 0.18, zp], ...BRASS, smooth: 30})
  }
  s.add('wood', block(0.46, 0.32, 7.6, 0.025), {at: [17.4, 5.15, 1.8], ...WALNUT, along: 'z', smooth: 25})

  // ---- 4. West entrance enclosure (x = -3.8): Paper Lane timber & origami entrance gate ----------------------------
  // Encloses behind the camera so multi-angle views look finished from all 360°!
  s.add('paintedWood', block(0.32, 6.4, 10.6, 0.02), {at: [-4.1, 3.2, 1.8], ...INDIGO_WALL, smooth: 0})
  // Twin gate piers flanking a warm folded-paper vestibule recess
  for (const zp of [-0.6, 4.2]) {
    s.add('wood', block(0.55, 4.4, 0.55, 0.025), {at: [-3.55, 2.2, zp], ...WALNUT, smooth: 25})
    s.add('paintedWood', block(0.62, 0.42, 0.62, 0.02), {at: [-3.55, 0.25, zp], ...CREAM_WOOD, smooth: 20})
    s.add('brass', block(0.66, 0.1, 0.66, 0.012), {at: [-3.55, 4.42, zp], ...BRASS, smooth: 35})
  }
  // Origami stepped lintel over the west gate
  const gateOutline = [
    [-2.8, 0],
    [2.8, 0],
    [2.5, 0.55],
    [1.6, 0.95],
    [0, 1.45],
    [-1.6, 0.95],
    [-2.5, 0.55],
  ]
  s.add('paper', slab(gateOutline, 0.28, 0.02), {at: [-3.65, 4.15, 1.8], turn: [0, PI / 2, 0], ...PAPER_CREAM, smooth: 0})
  s.add('paintedWood', block(0.4, 0.28, 5.5, 0.02), {at: [-3.55, 4.12, 1.8], ...INDIGO_WOOD, along: 'z', smooth: 20})
  // Warm parchment screen with upper glowing transom in the west gate wall (never blows out!)
  s.add('paper', block(0.08, 2.9, 3.4, 0.01), {at: [-3.9, 1.85, 1.8], ...PAPER_CREAM, smooth: 0})
  s.add('lamp', block(0.06, 0.72, 3.2, 0.01), {at: [-3.86, 2.95, 1.8], ...WINDOW_GLOW, smooth: 0})
  // Mullions across the west glowing portal
  for (const zm of [0.7, 1.8, 2.9]) {
    s.add('wood', block(0.14, 2.95, 0.09, 0.01), {at: [-3.82, 1.85, zm], ...WALNUT, smooth: 20})
  }
  for (const ym of [1.2, 2.2, 3.2]) {
    s.add('wood', block(0.14, 0.09, 3.5, 0.01), {at: [-3.82, ym, 1.8], ...WALNUT, along: 'z', smooth: 20})
  }

  return {group: s.finish()}
}
