// Ground-floor print-shop storefronts along both sides of Paper Lane:
// timber-framed glass display windows, glowing interior alcoves, rolled paper stock racks,
// colorful ink bottles, miniature folded-paper crafts, shop doors, and crisp 3D lettering() signs.
import {Set3, block, turned, tube, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  WALNUT,
  HONEY_WOOD,
  CREAM_WOOD,
  INDIGO_WOOD,
  CORAL_WOOD,
  TEAL_WOOD,
  BRASS,
  SHOP_GLASS,
  WINDOW_GLOW,
  PAPER_CREAM,
  PAPER_CORAL,
  PAPER_SAFFRON,
  PAPER_INDIGO,
  PAPER_TEAL,
  PAPER_PLUM,
  PAPER_PATTERN,
  INK_BOTTLE_RED,
  INK_BOTTLE_BLUE,
  INK_BOTTLE_GOLD,
  INK_BOTTLE_TEAL,
  starLanternGeo,
  paperPlaneGeo,
} from './looks.mjs'

export const ready = true

const PAPER_STOCKS = [PAPER_CREAM, PAPER_CORAL, PAPER_SAFFRON, PAPER_TEAL, PAPER_INDIGO, PAPER_PLUM, PAPER_PATTERN]
const INK_LOOKS = [INK_BOTTLE_RED, INK_BOTTLE_BLUE, INK_BOTTLE_GOLD, INK_BOTTLE_TEAL]

/** Builds one ground-floor print-shop bay centered at cx, face at zFace, facing `dir` (-1 = -z, +1 = +z). */
function addStorefront(s, {cx, zFace, dir, w, title, trimLook, doorSide = 1, seed = 0}) {
  const zBack = zFace - dir * 1.1
  const zCounter = zFace - dir * 0.48
  const zGlass = zFace - dir * 0.04
  const hw = w / 2

  // 1. Interior warm-lit shop alcove walls & floor (warm cream wall + upper sconce bar so display items pop crisply!)
  s.add('paintedWood', block(w - 0.14, 2.42, 0.14, 0.01), {at: [cx, 1.24, zBack], ...CREAM_WOOD, smooth: 0})
  // Soft warm sconce light strip high up under the shop alcove ceiling (illuminates display without washing out paper rolls & ink bottles)
  s.add('lamp', block(w - 1.55, 0.24, 0.06, 0.008), {at: [cx - doorSide * 0.48, 2.16, zBack + dir * 0.1], ...WINDOW_GLOW, smooth: 0})
  // Side divider walls inside the shop bay
  for (const sx of [-1, 1]) {
    s.add('wood', block(0.14, 2.42, 1.12, 0.01), {at: [cx + sx * (hw - 0.08), 1.24, (zFace + zBack) / 2], ...WALNUT, smooth: 20})
  }

  // 2. Lower stall wainscot under the display window + recessed shop door
  const winW = w - 1.32
  const winCx = cx - doorSide * 0.48
  const doorCx = cx + doorSide * (hw - 0.58)

  // Wainscot base below display window
  s.add('paintedWood', block(winW + 0.16, 0.72, 0.24, 0.015), {at: [winCx, 0.42, zFace - dir * 0.06], ...trimLook, along: 'x', smooth: 20})
  s.add('wood', block(winW + 0.22, 0.09, 0.34, 0.012), {at: [winCx, 0.81, zFace], ...WALNUT, along: 'x', smooth: 25})

  // Timber window frame & mullions + clear glass pane
  s.add('wood', block(winW + 0.18, 0.1, 0.18, 0.012), {at: [winCx, 2.34, zFace - dir * 0.02], ...WALNUT, along: 'x', smooth: 20})
  for (const sx of [-1, 1]) {
    s.add('wood', block(0.11, 1.56, 0.18, 0.012), {at: [winCx + sx * (winW / 2 + 0.04), 1.58, zFace - dir * 0.02], ...WALNUT, smooth: 20})
  }
  // Vertical & horizontal thin brass/wood muntins
  s.add('wood', block(0.045, 1.52, 0.07, 0.006), {at: [winCx, 1.58, zGlass + dir * 0.03], ...WALNUT, smooth: 15})
  s.add('wood', block(winW, 0.045, 0.07, 0.006), {at: [winCx, 1.72, zGlass + dir * 0.03], ...WALNUT, smooth: 15})
  // Glass sheet
  s.add('glass', block(winW - 0.02, 1.48, 0.022, 0.002), {at: [winCx, 1.58, zGlass], ...SHOP_GLASS, smooth: 0})

  // Shop door with brass handle and upper glowing pane
  s.add('paintedWood', block(0.92, 2.26, 0.14, 0.014), {at: [doorCx, 1.18, zFace - dir * 0.16], ...trimLook, smooth: 20})
  s.add('lamp', block(0.56, 0.82, 0.04, 0.005), {at: [doorCx, 1.66, zFace - dir * 0.1], ...WINDOW_GLOW, smooth: 0})
  s.add('brass', turned([[0.028, 0], [0.042, 0.03], [0.028, 0.06]], 10), {
    at: [doorCx - doorSide * 0.3, 1.06, zFace - dir * 0.06],
    turn: [PI / 2, 0, 0],
    ...BRASS,
    smooth: 40,
  })

  // 3. Interior print-shop display counter, rolled paper stocks, ink bottles, & miniature origami crafts!
  s.add('wood', block(winW - 0.06, 0.08, 0.72, 0.01), {at: [winCx, 0.84, zCounter], ...HONEY_WOOD, along: 'x', smooth: 25})
  s.add('wood', block(winW - 0.12, 0.06, 0.42, 0.008), {at: [winCx, 1.42, zCounter - dir * 0.18], ...HONEY_WOOD, along: 'x', smooth: 25})

  // Honeycomb stack of rolled paper tubes on the counter
  const rollBaseX = winCx - 0.56
  for (let row = 0; row < 2; row++) {
    const count = 4 - row
    for (let i = 0; i < count; i++) {
      const rx = rollBaseX + (i + row * 0.5) * 0.155
      const ry = 0.94 + row * 0.13
      const look = PAPER_STOCKS[(seed + i + row * 3) % PAPER_STOCKS.length]
      s.add('paper', tube([[rx, ry, zCounter - 0.2], [rx, ry, zCounter + 0.2]], 0.066, {n: 10, straight: true}), {...look, smooth: 35})
    }
  }

  // Row of colorful ink bottles with brass stoppers on the counter
  for (let i = 0; i < 4; i++) {
    const bx = winCx + 0.18 + i * 0.19
    const bz = zCounter + dir * (0.08 - (i % 2) * 0.12)
    const ink = INK_LOOKS[(seed + i) % INK_LOOKS.length]
    s.add('enamel', turned([[0, 0], [0.056, 0.01], [0.06, 0.12], [0.028, 0.16], [0.028, 0.21], [0, 0.21]], 10), {at: [bx, 0.88, bz], ...ink, smooth: 45})
    s.add('brass', turned([[0, 0], [0.032, 0], [0.032, 0.04], [0, 0.045]], 8), {at: [bx, 1.09, bz], ...BRASS, smooth: 35})
  }

  // Upper display shelf: stacked folded folio sheets & a miniature origami star/glider display
  for (let i = 0; i < 3; i++) {
    const sx = winCx - 0.48 + i * 0.34
    s.add('paper', block(0.24, 0.1, 0.22, 0.006), {at: [sx, 1.5, zCounter - dir * 0.16], ...PAPER_STOCKS[(seed + i * 2) % PAPER_STOCKS.length], smooth: 0})
  }
  s.add('paper', starLanternGeo(0.16, 0.075, 0.07, 5), {at: [winCx + 0.48, 1.62, zCounter - dir * 0.14], ...PAPER_SAFFRON, smooth: 0})
  s.add('paper', paperPlaneGeo(0.32, 0.22, 0.06), {at: [winCx - 0.08, 1.62, zCounter - dir * 0.12], turn: [0.1, 0.4, 0.05], ...PAPER_CORAL, smooth: 0})

  // 4. Crisp 3D lettering() shop signboard mounted just above the storefront lintel
  if (title) {
    const {geo, wide} = lettering(title, 0.19, 0.036, {thick: 0.22, thin: 0.1, gap: 0.12})
    const boardW = Math.max(wide + 0.36, 1.55)
    const ySign = 2.66
    const zSign = zFace + dir * 0.16
    s.add('wood', block(boardW, 0.34, 0.08, 0.012), {at: [cx, ySign, zSign], ...WALNUT, along: 'x', smooth: 20})
    s.add('brass', block(boardW + 0.06, 0.04, 0.1, 0.006), {at: [cx, ySign + 0.17, zSign], ...BRASS, smooth: 30})
    s.add('brass', block(boardW + 0.06, 0.04, 0.1, 0.006), {at: [cx, ySign - 0.17, zSign], ...BRASS, smooth: 30})
    s.add('brass', geo, {
      at: [cx, ySign - 0.095, zSign + dir * 0.042],
      turn: [0, dir > 0 ? 0 : PI, 0],
      ...BRASS,
      smooth: 25,
    })
  }
}

export function build() {
  const s = new Set3('storefronts')

  // South row storefronts (z = 5.55, facing -z)
  const southShops = [
    {cx: -1.6, w: 3.7, title: 'FOLIO', trimLook: INDIGO_WOOD, doorSide: -1, seed: 0},
    {cx: 2.3, w: 3.8, title: 'PAPER LANE', trimLook: CORAL_WOOD, doorSide: 1, seed: 1},
    {cx: 6.3, w: 3.9, title: 'PRINT SHOP', trimLook: TEAL_WOOD, doorSide: -1, seed: 2},
    {cx: 10.4, w: 4.0, title: 'INK WELL', trimLook: INDIGO_WOOD, doorSide: 1, seed: 3},
    {cx: 14.5, w: 3.9, title: 'SCROLLS', trimLook: CORAL_WOOD, doorSide: -1, seed: 4},
  ]
  for (const shop of southShops) addStorefront(s, {...shop, zFace: 5.55, dir: -1})

  // North row storefronts (z = -1.95, facing +z)
  const northShops = [
    {cx: -1.6, w: 3.7, title: 'CREASES', trimLook: TEAL_WOOD, doorSide: 1, seed: 5},
    {cx: 2.4, w: 3.9, title: 'ORIGAMI', trimLook: INDIGO_WOOD, doorSide: -1, seed: 6},
    {cx: 6.5, w: 4.0, title: 'PRESS', trimLook: CORAL_WOOD, doorSide: 1, seed: 7},
    {cx: 10.6, w: 3.9, title: 'STAMPS', trimLook: TEAL_WOOD, doorSide: -1, seed: 8},
    {cx: 14.6, w: 3.9, title: 'BINDERY', trimLook: INDIGO_WOOD, doorSide: 1, seed: 9},
  ]
  for (const shop of northShops) addStorefront(s, {...shop, zFace: -1.95, dir: 1})

  return {group: s.finish()}
}
