// Accordion-pleated origami awnings overhanging every print-shop storefront,
// plus catenary ropes crisscrossing Paper Lane carrying glowing folded-paper star & diamond lanterns.
import {Set3, block, turned, tube, rope, PI} from '../../../style/pbr/kit.mjs'
import {
  PAPER_CORAL,
  PAPER_INDIGO,
  PAPER_CREAM,
  PAPER_SAFFRON,
  PAPER_TEAL,
  PAPER_PLUM,
  BRASS,
  WALNUT,
  ROPE_CORD,
  LANTERN_WARM,
  LANTERN_CORAL,
  LANTERN_CREAM,
  LANTERN_MINT,
  pleatedAwningGeo,
  starLanternGeo,
  diamondLanternGeo,
  triGeo,
} from './looks.mjs'

export const ready = true

/** Adds one accordion-pleated origami awning mounted at [cx, yTop, zMount], projecting along `dir` (-1 = -z, +1 = +z). */
function addOrigamiAwning(s, {cx, zMount, dir, w, depth = 1.05, drop = 0.42, folds = 7, look, accentLook}) {
  const yTop = 2.46
  // Main pleated origami canopy (smooth: 0 for crisp accordion folds!)
  const awningGeo = pleatedAwningGeo(w, depth, drop, folds, 0.085, 0.024)
  s.add('paper', awningGeo, {
    at: [cx, yTop, zMount],
    turn: [0, dir > 0 ? 0 : PI, 0],
    ...look,
    smooth: 0,
  })

  // Crisp contrasting origami diamond valance tabs along the front eave
  const zFront = zMount + dir * (depth + 0.01)
  const yFront = yTop - drop - 0.02
  const nTabs = folds
  const tabTris = []
  for (let i = 0; i < nTabs; i++) {
    const xa = cx - w / 2 + (w * i) / nTabs
    const xb = cx - w / 2 + (w * (i + 1)) / nTabs
    const xm = (xa + xb) / 2
    tabTris.push([
      [xa + 0.03, yFront + 0.04, zFront],
      [xb - 0.03, yFront + 0.04, zFront],
      [xm, yFront - 0.18, zFront + dir * 0.03],
    ])
  }
  s.add('paper', triGeo(tabTris, true), {...accentLook, smooth: 0})

  // Brass mounting bar & diagonal scrolled support brackets
  s.add('brass', tube([[cx - w / 2 - 0.06, yTop + 0.04, zMount + dir * 0.04], [cx + w / 2 + 0.06, yTop + 0.04, zMount + dir * 0.04]], 0.024, {n: 8, straight: true}), {...BRASS, smooth: 40})
  for (const sx of [-1, 1]) {
    const xb = cx + sx * (w / 2 - 0.14)
    // Diagonal strut from lower wall to awning front
    s.add('brass', tube([[xb, yTop - 0.82, zMount + dir * 0.04], [xb, yFront + 0.02, zFront - dir * 0.08]], 0.02, {n: 8, straight: true}), {...BRASS, smooth: 40})
    // Horizontal tie rod
    s.add('brass', tube([[xb, yFront + 0.02, zMount + dir * 0.04], [xb, yFront + 0.02, zFront - dir * 0.06]], 0.016, {n: 8, straight: true}), {...BRASS, smooth: 40})
    // Wall rosette boss
    s.add('brass', block(0.09, 0.14, 0.06, 0.01), {at: [xb, yTop - 0.82, zMount + dir * 0.04], ...BRASS, smooth: 30})
  }
}

export function build() {
  const s = new Set3('awnings')

  // ---- 1. Accordion-pleated origami awnings on South storefronts (z = 5.55, facing -z) -----------------------------
  const southAwnings = [
    {cx: -1.6, w: 3.15, look: PAPER_CORAL, accentLook: PAPER_CREAM},
    {cx: 2.3, w: 3.25, look: PAPER_INDIGO, accentLook: PAPER_SAFFRON},
    {cx: 6.3, w: 3.35, look: PAPER_SAFFRON, accentLook: PAPER_CORAL},
    {cx: 10.4, w: 3.4, look: PAPER_CORAL, accentLook: PAPER_CREAM},
    {cx: 14.5, w: 3.25, look: PAPER_TEAL, accentLook: PAPER_SAFFRON},
  ]
  for (const a of southAwnings) addOrigamiAwning(s, {...a, zMount: 5.52, dir: -1})

  // ---- 2. Accordion-pleated origami awnings on North storefronts (z = -1.95, facing +z) ----------------------------
  const northAwnings = [
    {cx: -1.6, w: 3.15, look: PAPER_SAFFRON, accentLook: PAPER_INDIGO},
    {cx: 2.4, w: 3.3, look: PAPER_CORAL, accentLook: PAPER_CREAM},
    {cx: 6.5, w: 3.35, look: PAPER_CREAM, accentLook: PAPER_CORAL},
    {cx: 10.6, w: 3.3, look: PAPER_INDIGO, accentLook: PAPER_SAFFRON},
    {cx: 14.6, w: 3.25, look: PAPER_PLUM, accentLook: PAPER_CREAM},
  ]
  for (const a of northAwnings) addOrigamiAwning(s, {...a, zMount: -1.92, dir: 1})

  // ---- 3. Overhead catenary lantern strings crossing Paper Lane ----------------------------------------------------
  const lanternLooks = [LANTERN_WARM, LANTERN_CORAL, LANTERN_CREAM, LANTERN_MINT]
  const tasselLooks = [PAPER_CORAL, PAPER_INDIGO, PAPER_SAFFRON, PAPER_TEAL]
  const strings = [
    {x0: 0.6, x1: 1.4, y: 4.55, sag: 0.68},
    {x0: 3.9, x1: 4.7, y: 4.55, sag: 0.72},
    {x0: 7.2, x1: 8.0, y: 4.65, sag: 0.64},
    {x0: 10.8, x1: 11.6, y: 4.55, sag: 0.7},
    {x0: 14.2, x1: 15.0, y: 4.55, sag: 0.66},
  ]

  const zN = -1.92,
    zS = 5.52
  const swayGroup = s.part('lantern_sway', [0, 0, 0])

  strings.forEach((st, k) => {
    const a = [st.x0, st.y, zN]
    const b = [st.x1, st.y, zS]
    s.add('rope', rope(a, b, st.sag, 0.016), {...ROPE_CORD, smooth: 35})

    // 4 folded-paper lanterns per string (alternating 5-point stars and pleated diamonds!)
    for (let i = 0; i < 4; i++) {
      const t = 0.16 + i * 0.225
      const lx = st.x0 + (st.x1 - st.x0) * t
      const lz = zN + (zS - zN) * t
      const lyRope = st.y - st.sag * Math.sin(t * PI)
      const drop = 0.24 + (i % 2) * 0.12
      const ly = lyRope - drop
      const lLook = lanternLooks[(k * 2 + i) % lanternLooks.length]
      const tLook = tasselLooks[(k + i) % tasselLooks.length]
      const isStar = (k + i) % 2 === 0

      // Thin brass suspension cord
      s.add('brass', tube([[lx, lyRope, lz], [lx, ly + 0.18, lz]], 0.008, {n: 6, straight: true}), {...BRASS, smooth: 30, into: 'lantern_sway'})

      if (isStar) {
        // Glowing 5-point folded-paper star lantern (crisp facets, smooth: 0)
        s.add('lamp', starLanternGeo(0.28, 0.13, 0.13, 5), {
          at: [lx, ly - 0.08, lz],
          turn: [0, (k * 0.5 + i * 0.85) % PI, 0],
          ...lLook,
          smooth: 0,
          into: 'lantern_sway',
        })
        // Brass top & bottom ferrules + folded crimson tassel
        s.add('brass', turned([[0.055, 0], [0.055, 0.04], [0, 0.05]], 8), {at: [lx, ly + 0.16, lz], ...BRASS, smooth: 30, into: 'lantern_sway'})
        s.add('paper', turned([[0.012, -0.22], [0.045, -0.18], [0.018, 0]], 6), {at: [lx, ly - 0.34, lz], ...tLook, smooth: 0, into: 'lantern_sway'})
      } else {
        // Glowing pleated diamond origami lantern
        s.add('lamp', diamondLanternGeo(0.21, 0.3, 8), {
          at: [lx, ly - 0.12, lz],
          turn: [0, i * 0.4, 0],
          ...lLook,
          smooth: 0,
          into: 'lantern_sway',
        })
        // Walnut/brass caps top and bottom + tassel
        s.add('wood', turned([[0.075, 0], [0.075, 0.045], [0, 0.055]], 8), {at: [lx, ly + 0.16, lz], ...WALNUT, smooth: 25, into: 'lantern_sway'})
        s.add('wood', turned([[0, -0.055], [0.075, -0.045], [0.075, 0]], 8), {at: [lx, ly - 0.4, lz], ...WALNUT, smooth: 25, into: 'lantern_sway'})
        s.add('paper', turned([[0.01, -0.24], [0.042, -0.2], [0.016, 0]], 6), {at: [lx, ly - 0.44, lz], ...tLook, smooth: 0, into: 'lantern_sway'})
      }
    }
  })

  const group = s.finish()
  return {
    group,
    tick(t) {
      swayGroup.rotation.z = Math.sin(t * 0.7) * 0.008
    },
  }
}
