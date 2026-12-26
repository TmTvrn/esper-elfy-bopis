// Folded-paper architectural gables along both sides of Paper Lane:
// crisp faceted origami facades, layered stepped roof crests, pleated zigzag eaves,
// timber-framed pilasters, and warm glowing paper-cut clerestory windows.
import {Set3, block, slab, tube, PI} from '../../../style/pbr/kit.mjs'
import {
  PAPER_CREAM,
  PAPER_IVORY,
  PAPER_CORAL,
  PAPER_SAFFRON,
  PAPER_INDIGO,
  PAPER_TEAL,
  PAPER_PLUM,
  INDIGO_WALL,
  INDIGO_WOOD,
  CREAM_WOOD,
  CORAL_WOOD,
  TEAL_WOOD,
  WALNUT,
  BRASS,
  WINDOW_GLOW,
  triGeo,
  quadTris,
} from './looks.mjs'

export const ready = true

/** Adds one faceted origami gable house facade centered at [cx, 0, zFace], facing `dir` (-1 = faces -z, +1 = faces +z). */
function addGableHouse(s, {cx, zFace, dir, w, hWall, hPeak, wallLook, roofLook, trimLook, crestLook, winStyle}) {
  const zBack = zFace - dir * 1.15
  const zMid = (zFace + zBack) / 2
  const hw = w / 2

  // Solid architectural backing wall behind the upper story so zero gaps ever show
  s.add('paintedWood', block(w + 0.08, hWall - 2.35, 1.05, 0.015), {at: [cx, 2.4 + (hWall - 2.35) / 2, zMid], ...INDIGO_WALL, smooth: 0})

  // Upper story folded-paper facade: accordion-faceted vertical pleats (smooth: 0)
  const pleats = 6
  const y0 = 2.48
  const y1 = hWall
  const wallTris = []
  for (let i = 0; i < pleats; i++) {
    const xa = cx - hw + (w * i) / pleats
    const xb = cx - hw + (w * (i + 1)) / pleats
    const xm = (xa + xb) / 2
    const zOut = zFace + dir * 0.14
    const zIn = zFace - dir * 0.02
    wallTris.push(...quadTris([xa, y0, zIn], [xm, y0, zOut], [xm, y1, zOut], [xa, y1, zIn]))
    wallTris.push(...quadTris([xm, y0, zOut], [xb, y0, zIn], [xb, y1, zIn], [xm, y1, zOut]))
  }
  s.add('paper', triGeo(wallTris, true), {...wallLook, smooth: 0})

  // Crisp stepped origami gable triangle with layered forward-stepping paper relief
  const gablePts = [
    [-hw - 0.08, 0],
    [hw + 0.08, 0],
    [hw * 0.62, (hPeak - hWall) * 0.56],
    [0, hPeak - hWall],
    [-hw * 0.62, (hPeak - hWall) * 0.56],
  ]
  const zGable = dir < 0 ? zFace - 0.24 : zFace - 0.04
  s.add('paper', slab(gablePts, 0.28, 0.018), {at: [cx, hWall - 0.02, zGable], ...wallLook, smooth: 0})

  // Second recessed inner origami gable layer for crisp shadow-line depth
  const innerPts = [
    [-hw * 0.72, 0.08],
    [hw * 0.72, 0.08],
    [0, (hPeak - hWall) * 0.78],
  ]
  const zInner = dir < 0 ? zFace - 0.31 : zFace + 0.15
  s.add('paper', slab(innerPts, 0.16, 0.012), {at: [cx, hWall, zInner], ...crestLook, smooth: 0})

  // Pleated origami pitched roof slopes overhanging the gable
  const roofSegs = 6
  const roofTris = []
  const zFrontRoof = zFace + dir * 0.36
  const zBackRoof = zBack - dir * 0.18
  for (const side of [-1, 1]) {
    for (let i = 0; i < roofSegs; i++) {
      const t0 = i / roofSegs
      const t1 = (i + 1) / roofSegs
      const tm = (t0 + t1) / 2
      const z0 = zFrontRoof + (zBackRoof - zFrontRoof) * t0
      const z1 = zFrontRoof + (zBackRoof - zFrontRoof) * t1
      const zm = zFrontRoof + (zBackRoof - zFrontRoof) * tm
      const ridgeA = [cx, hPeak + 0.12, z0]
      const ridgeM = [cx, hPeak + 0.24, zm]
      const ridgeB = [cx, hPeak + 0.12, z1]
      const eaveA = [cx + side * (hw + 0.26), hWall - 0.14, z0]
      const eaveM = [cx + side * (hw + 0.28), hWall - 0.02, zm]
      const eaveB = [cx + side * (hw + 0.26), hWall - 0.14, z1]
      roofTris.push(...quadTris(ridgeA, eaveA, eaveM, ridgeM))
      roofTris.push(...quadTris(ridgeM, eaveM, eaveB, ridgeB))
    }
  }
  s.add('paper', triGeo(roofTris, true), {...roofLook, smooth: 0})

  // Layered origami crown finial at the gable peak (crisp folded-diamond spire + brass pin)
  const spireH = 0.42
  const spireR = 0.14
  const spirePts = [
    [cx + spireR, hPeak + 0.2, zFace + dir * 0.14],
    [cx, hPeak + 0.2, zFace + dir * (0.14 + spireR)],
    [cx - spireR, hPeak + 0.2, zFace + dir * 0.14],
    [cx, hPeak + 0.2, zFace + dir * (0.14 - spireR)],
  ]
  const tip = [cx, hPeak + 0.2 + spireH, zFace + dir * 0.14]
  const bot = [cx, hPeak + 0.04, zFace + dir * 0.14]
  const spireTris = []
  for (let i = 0; i < 4; i++) {
    const a = spirePts[i],
      b = spirePts[(i + 1) % 4]
    spireTris.push([tip, a, b], [bot, b, a])
  }
  s.add('paper', triGeo(spireTris, true), {...crestLook, smooth: 0})
  s.add('brass', tube([[cx, hPeak + 0.12, zFace + dir * 0.14], [cx, hPeak + 0.72, zFace + dir * 0.14]], 0.018, {n: 8, straight: true}), {...BRASS, smooth: 35})

  // Pleated zigzag cornice eaves band separating ground storefront from upper gable
  const eaveN = 10
  const eaveTris = []
  const yEave = 2.48
  for (let i = 0; i < eaveN; i++) {
    const xa = cx - hw + (w * i) / eaveN
    const xb = cx - hw + (w * (i + 1)) / eaveN
    const xm = (xa + xb) / 2
    eaveTris.push(
      [
        [xa, yEave + 0.12, zFace + dir * 0.06],
        [xb, yEave + 0.12, zFace + dir * 0.06],
        [xm, yEave - 0.1, zFace + dir * 0.22],
      ],
    )
  }
  s.add('paper', triGeo(eaveTris, true), {...crestLook, smooth: 0})
  s.add('paintedWood', block(w + 0.14, 0.14, 0.24, 0.015), {at: [cx, yEave + 0.14, zFace + dir * 0.06], ...trimLook, along: 'x', smooth: 20})

  // Timber corner pilasters framing each house bay from floor to eave
  for (const sx of [-1, 1]) {
    s.add('wood', block(0.2, hWall + 0.05, 0.26, 0.018), {at: [cx + sx * (hw - 0.04), hWall / 2, zFace + dir * 0.05], ...WALNUT, smooth: 25})
    s.add('brass', block(0.24, 0.09, 0.3, 0.01), {at: [cx + sx * (hw - 0.04), yEave + 0.14, zFace + dir * 0.06], ...BRASS, smooth: 30})
  }

  // Warm glowing paper-cut clerestory windows in the upper story & gable
  const zWin = zFace + dir * 0.145
  if (winStyle === 'twin-arch') {
    for (const dx of [-0.68, 0.68]) {
      s.add('wood', block(0.76, 1.04, 0.12, 0.012), {at: [cx + dx, 3.25, zWin - dir * 0.02], ...WALNUT, smooth: 20})
      s.add('lamp', block(0.6, 0.88, 0.06, 0.006), {at: [cx + dx, 3.25, zWin + dir * 0.01], ...WINDOW_GLOW, smooth: 0})
      // Origami lattice muntins
      s.add('wood', block(0.05, 0.9, 0.09, 0.006), {at: [cx + dx, 3.25, zWin + dir * 0.03], ...WALNUT, smooth: 15})
      s.add('wood', block(0.62, 0.05, 0.09, 0.006), {at: [cx + dx, 3.25, zWin + dir * 0.03], ...WALNUT, smooth: 15})
    }
  } else if (winStyle === 'diamond-trio') {
    for (const dx of [-0.95, 0, 0.95]) {
      const sz = dx === 0 ? 0.56 : 0.42
      s.add('wood', block(sz + 0.12, sz + 0.12, 0.12, 0.012), {at: [cx + dx, 3.25, zWin - dir * 0.02], turn: [0, 0, PI / 4], ...WALNUT, smooth: 20})
      s.add('lamp', block(sz, sz, 0.06, 0.006), {at: [cx + dx, 3.25, zWin + dir * 0.01], turn: [0, 0, PI / 4], ...WINDOW_GLOW, smooth: 0})
    }
  } else {
    // Wide paper-cut lantern clerestory bay with origami mullions
    s.add('wood', block(1.96, 0.92, 0.12, 0.012), {at: [cx, 3.22, zWin - dir * 0.02], ...WALNUT, smooth: 20})
    s.add('lamp', block(1.78, 0.76, 0.06, 0.006), {at: [cx, 3.22, zWin + dir * 0.01], ...WINDOW_GLOW, smooth: 0})
    for (const dx of [-0.58, 0, 0.58]) {
      s.add('wood', block(0.05, 0.78, 0.09, 0.006), {at: [cx + dx, 3.22, zWin + dir * 0.03], ...WALNUT, smooth: 15})
    }
  }

  // Gable attic oculus / paper-cut diamond window
  const yOculus = hWall + (hPeak - hWall) * 0.38
  s.add('brass', block(0.46, 0.46, 0.14, 0.014), {at: [cx, yOculus, zFace + dir * 0.15], turn: [0, 0, PI / 4], ...BRASS, smooth: 30})
  s.add('lamp', block(0.32, 0.32, 0.08, 0.006), {at: [cx, yOculus, zFace + dir * 0.19], turn: [0, 0, PI / 4], ...WINDOW_GLOW, smooth: 0})
}

export function build() {
  const s = new Set3('gables')

  // South row of folded-paper print-shop gables (z = 5.65, facing -z into Paper Lane)
  // Positioned directly along the hero sightline!
  const southHouses = [
    {cx: -1.6, w: 3.8, hWall: 3.95, hPeak: 5.15, wallLook: PAPER_CREAM, roofLook: PAPER_CORAL, trimLook: INDIGO_WOOD, crestLook: PAPER_SAFFRON, winStyle: 'twin-arch'},
    {cx: 2.3, w: 3.9, hWall: 4.1, hPeak: 5.45, wallLook: PAPER_IVORY, roofLook: PAPER_INDIGO, trimLook: CORAL_WOOD, crestLook: PAPER_CORAL, winStyle: 'diamond-trio'},
    {cx: 6.3, w: 4.0, hWall: 3.95, hPeak: 5.3, wallLook: PAPER_CREAM, roofLook: PAPER_TEAL, trimLook: CREAM_WOOD, crestLook: PAPER_SAFFRON, winStyle: 'clerestory'},
    {cx: 10.4, w: 4.1, hWall: 4.15, hPeak: 5.5, wallLook: PAPER_IVORY, roofLook: PAPER_CORAL, trimLook: INDIGO_WOOD, crestLook: PAPER_TEAL, winStyle: 'twin-arch'},
    {cx: 14.5, w: 4.0, hWall: 3.95, hPeak: 5.25, wallLook: PAPER_CREAM, roofLook: PAPER_PLUM, trimLook: TEAL_WOOD, crestLook: PAPER_SAFFRON, winStyle: 'diamond-trio'},
  ]
  for (const h of southHouses) addGableHouse(s, {...h, zFace: 5.65, dir: -1})

  // North row of folded-paper print-shop gables (z = -2.05, facing +z into Paper Lane)
  const northHouses = [
    {cx: -1.6, w: 3.8, hWall: 3.95, hPeak: 5.2, wallLook: PAPER_IVORY, roofLook: PAPER_TEAL, trimLook: CREAM_WOOD, crestLook: PAPER_CORAL, winStyle: 'clerestory'},
    {cx: 2.4, w: 4.0, hWall: 4.1, hPeak: 5.45, wallLook: PAPER_CREAM, roofLook: PAPER_CORAL, trimLook: INDIGO_WOOD, crestLook: PAPER_SAFFRON, winStyle: 'twin-arch'},
    {cx: 6.5, w: 4.1, hWall: 4.0, hPeak: 5.35, wallLook: PAPER_IVORY, roofLook: PAPER_INDIGO, trimLook: CORAL_WOOD, crestLook: PAPER_CREAM, winStyle: 'diamond-trio'},
    {cx: 10.6, w: 4.0, hWall: 4.12, hPeak: 5.45, wallLook: PAPER_CREAM, roofLook: PAPER_PLUM, trimLook: TEAL_WOOD, crestLook: PAPER_CORAL, winStyle: 'clerestory'},
    {cx: 14.6, w: 4.0, hWall: 3.95, hPeak: 5.2, wallLook: PAPER_IVORY, roofLook: PAPER_CORAL, trimLook: INDIGO_WOOD, crestLook: PAPER_SAFFRON, winStyle: 'twin-arch'},
  ]
  for (const h of northHouses) addGableHouse(s, {...h, zFace: -2.05, dir: 1})

  return {group: s.finish()}
}
