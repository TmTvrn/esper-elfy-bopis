// Framed FIRST AID & CALM ROOM portal alcoves along the Tide Court gallery wall, warm brass wall sconces, foreground lantern posts, and alien potted ferns.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  BRASS_GOLD, CALM_INDIGO, CANOPY_TEAL, FIRSTAID_GREEN, GEM_CYAN, LAMP_MINT,
  LAMP_PEACH, LAMP_WARM, LEAF_FERN, OPAL_LILAC, OPAL_MINT, OPAL_PEACH,
  VELVET_PLUM, WALL_SANDSTONE, WOOD_TEAK,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('alcoves')
  backGalleryAndPortals(s)
  alienFernsAndLanterns(s)
  return {group: s.finish()}
}

function backGalleryAndPortals(s) {
  // Warm sandstone Tide Court gallery wall framing the back of the Meeting Star court (d = 12.6)
  const wm = frameAt(12.6, 0, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(wm), opt)

  put('stone', block(15.6, 5.2, 0.55, 0.04).translate(0, 2.6, 0), {...WALL_SANDSTONE})
  put('wood', block(15.6, 0.95, 0.62, 0.02).translate(0, 0.48, -0.04), {...WOOD_TEAK})
  put('brass', block(15.6, 0.08, 0.66, 0.015).translate(0, 0.98, -0.06), {...BRASS_GOLD})
  put('brass', block(15.6, 0.14, 0.72, 0.02).translate(0, 4.95, -0.08), {...BRASS_GOLD})

  // Fluted teal-enamel pilasters dividing the gallery wall into 3 graceful bays
  for (const px of [-6.4, -0.1, 6.2]) {
    put('enamel', block(0.56, 5.05, 0.68, 0.04).translate(px, 2.52, -0.08), {...CANOPY_TEAL})
    put('brass', block(0.68, 0.18, 0.78, 0.02).translate(px, 4.78, -0.08), {...BRASS_GOLD})
  }

  // LEFT PORTAL ALCOVE: FIRST AID (emerald-green surround, glowing mint plus emblem, clean FIRST AID sign!)
  portalAlcove(put, s, wm, 3.15, FIRSTAID_GREEN, LAMP_MINT, 'FIRST AID', true)

  // RIGHT PORTAL ALCOVE: CALM ROOM (twilight-indigo surround, golden crescent emblem, clean CALM ROOM sign!)
  portalAlcove(put, s, wm, -3.15, CALM_INDIGO, LAMP_PEACH, 'CALM ROOM', false)
}

function portalAlcove(put, s, wm, ax, frameColor, glowColor, label, isFirstAid) {
  // Deep arched portal surround & softly backlit frosted-glass doorway interior
  put('enamel', block(3.1, 3.85, 0.34, 0.04).translate(ax, 1.92, -0.32), {...frameColor})
  put('brass', block(3.22, 0.1, 0.4, 0.015).translate(ax, 3.86, -0.34), {...BRASS_GOLD})
  put('brass', ring(1.18, 0.06, {n: 24, m: 6}).translate(ax, 2.45, -0.46), {smooth: 45, ...BRASS_GOLD})
  // Warm softly backlit portal doorway opening (balanced glow, zero blowout!)
  put('lamp', block(2.25, 2.9, 0.12, 0.02).translate(ax, 1.48, -0.44), {...glowColor, k: [0.16, 0.03, 0, 0]})

  if (isFirstAid) {
    // Crisp mint-white geometric plus-cross emblem + brass French-door mullions inside FIRST AID
    put('lamp', block(0.46, 0.14, 0.06, 0.01).translate(ax, 3.22, -0.52), {...LAMP_MINT})
    put('lamp', block(0.14, 0.46, 0.06, 0.01).translate(ax, 3.22, -0.52), {...LAMP_MINT})
    put('brass', block(0.055, 2.85, 0.08, 0.01).translate(ax, 1.45, -0.48), {...BRASS_GOLD})
    put('brass', block(2.2, 0.055, 0.08, 0.01).translate(ax, 1.68, -0.48), {...BRASS_GOLD})
  } else {
    // Serene golden moon-ring + draped plum velvet curtains & soft reading lantern inside CALM ROOM
    put('lamp', ring(0.19, 0.045, {n: 18, m: 5}).translate(ax, 3.22, -0.52), {...LAMP_WARM})
    for (const side of [-1, 1]) {
      put('velvet', tube([
        [ax + side * 0.96, 2.88, -0.48],
        [ax + side * 0.98, 1.75, -0.52],
        [ax + side * 0.88, 0.15, -0.48],
      ], 0.15, {n: 8, seg: 10}), {smooth: 45, ...VELVET_PLUM})
    }
    put('brass', tube([[ax, 2.88, -0.49], [ax, 2.25, -0.49]], 0.016, {n: 5, straight: true}), {...BRASS_GOLD})
    put('lamp', ball(0.14, 1).translate(ax, 2.15, -0.49), {...LAMP_WARM})
  }

  // Clean glowing sign board mounted above the portal lintel!
  put('enamel', block(2.55, 0.44, 0.14, 0.02).translate(ax, 4.18, -0.42), {...frameColor})
  put('brass', block(2.65, 0.5, 0.1, 0.015).translate(ax, 4.18, -0.4), {...BRASS_GOLD})
  const signGeo = lettering(label, 0.2, 0.028).geo.rotateY(PI).translate(ax, 4.08, -0.51)
  s.add('lamp', signGeo.applyMatrix4(wm), {...glowColor})

  // Twin warm brass globe wall sconces flanking each portal
  for (const side of [-1, 1]) {
    const sx = ax + side * 1.82
    put('brass', ring(0.16, 0.024, {n: 14, m: 4}).translate(sx, 2.48, -0.34), {...BRASS_GOLD})
    put('lamp', ball(0.12, 1).translate(sx, 2.48, -0.42), {smooth: 40, ...LAMP_WARM})
  }
}

function alienFernsAndLanterns(s) {
  // Four carved sandstone & brass planters holding lush arching alien fern fronds tipped with glowing buds!
  const planters = [
    [4.45, -3.55, 0.88],
    [4.45, 3.55, 0.88],
    [11.2, -5.2, 1.05],
    [11.2, 5.2, 1.05],
  ]
  for (let p = 0; p < planters.length; p++) {
    const [d, r, sc] = planters[p]
    const m = frameAt(d, r, 0, p * 0.8, sc)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
    put('stone', turned([[0.34, 0], [0.46, 0.28], [0.42, 0.5], [0, 0.48]], 14), {smooth: 35, ...WALL_SANDSTONE})
    put('brass', ring(0.43, 0.024, {n: 16, m: 4}).rotateX(PI / 2).translate(0, 0.5, 0), {...BRASS_GOLD})
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + p * 0.4
      const h = 0.72 + (i % 2) * 0.25
      put('moss', tube([
        [0, 0.46, 0],
        [cos(a) * 0.24, 0.46 + h * 0.65, sin(a) * 0.24],
        [cos(a) * 0.52, 0.46 + h * 0.92, sin(a) * 0.52],
      ], 0.044, {n: 6, seg: 8}), {smooth: 40, ...LEAF_FERN})
      put('lamp', ball(0.06, 1).translate(cos(a) * 0.54, 0.46 + h * 0.92, sin(a) * 0.54), {...(i % 2 ? LAMP_PEACH : GEM_CYAN)})
    }
  }

  // Two slender Tide Court brass lantern posts flanking the left & right mid-foreground court!
  for (const [d, r] of [[4.85, -3.9], [4.85, 3.9]]) {
    const lm = frameAt(d, r, 0, 0, 1)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(lm), opt)
    put('enamel', turned([[0.22, 0], [0.18, 0.16], [0.09, 0.3], [0.065, 2.38]], 16), {smooth: 55, ...CANOPY_TEAL})
    put('brass', ring(0.085, 0.02, {n: 12, m: 4}).rotateX(PI / 2).translate(0, 2.38, 0), {...BRASS_GOLD})
    put('lamp', ball(0.2, 2).translate(0, 2.58, 0), {smooth: 45, ...LAMP_WARM})
    put('brass', ring(0.25, 0.022, {n: 18, m: 5}).rotateX(0.32).translate(0, 2.58, 0), {smooth: 45, ...BRASS_GOLD})
  }
}
