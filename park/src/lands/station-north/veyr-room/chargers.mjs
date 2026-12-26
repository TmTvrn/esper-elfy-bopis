// Curved hover-charging posts, illuminated twilight lane bollards, and alien curb planters framing the VEYR Scouts Lane.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  AMBER_LAMP, BLOSSOM_CORAL, BOLLARD_SLATE, BRASS_TRIM, CANOPY_TEAL,
  CHROME_PEARL, CURB_STONE, LEAF_FERN, PAD_CYAN,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('chargers')
  // Curved charging posts paired neatly between the VEYR Scout stalls!
  for (const r of [-4.6, -1.9, 0.85, 3.6]) {
    chargingPost(s, 7.35, r, 0)
  }
  // Illuminated amber lane bollards tucked neatly along the foreground curb edge so all 8 VEYR headlight-eyes shine unobstructed!
  for (const r of [-4.2, -1.65, 0.95, 3.65]) {
    laneBollard(s, 3.05, r, 0.85)
  }
  // Alien curb planters framing foreground left & right + back curb corners
  alienPlanter(s, 3.35, -3.55, 0.88)
  alienPlanter(s, 3.35, 3.45, 0.9)
  alienPlanter(s, 9.6, -4.6, 1.1)
  alienPlanter(s, 9.6, 5.4, 1.05)
  return {group: s.finish()}
}

function chargingPost(s, d, r, yaw) {
  // Retro-futuristic curved hover-charging station with glowing cyan charge-halo & amber status beacon!
  const m = frameAt(d, r, 0, yaw, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Tapered slate-violet pedestal & brass collar
  put('steel', turned([[0.22, 0], [0.2, 0.14], [0.12, 0.24], [0.095, 1.28], [0, 1.32]], 12), {smooth: 35, ...BOLLARD_SLATE})
  put('brass', ring(0.115, 0.02, {n: 14, m: 4}).rotateX(PI / 2).translate(0, 1.18, 0), {...BRASS_TRIM})
  // Curved brushed-brass swan-neck emitter arm reaching forward toward the stall
  put('brass', tube([
    [0, 1.24, 0],
    [0, 1.72, -0.05],
    [0, 1.88, -0.32],
    [0, 1.72, -0.52],
  ], 0.036, {n: 7, seg: 12}), {smooth: 45, ...BRASS_TRIM})
  // Glowing cyan magnetic charge halo ring + amber top status bead
  put('lamp', ring(0.14, 0.024, {n: 16, m: 5}).rotateX(PI / 2).translate(0, 1.68, -0.52), {...PAD_CYAN})
  put('lamp', ball(0.055, 1).translate(0, 1.94, -0.22), {...AMBER_LAMP})
  // Status meter strip on front of post
  put('lamp', block(0.05, 0.26, 0.03, 0.008).translate(0, 0.85, -0.105), {...PAD_CYAN})
}

function laneBollard(s, d, r, sc = 1) {
  // Sleek twilight lane bollard with warm amber crystal-dome top & brass collar
  const m = frameAt(d, r, 0, 0, sc)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('steel', turned([[0.15, 0], [0.14, 0.08], [0.095, 0.14], [0.088, 0.72]], 12), {smooth: 35, ...BOLLARD_SLATE})
  put('brass', ring(0.098, 0.018, {n: 14, m: 4}).rotateX(PI / 2).translate(0, 0.72, 0), {...BRASS_TRIM})
  put('lamp', turned([[0.082, 0.72], [0.084, 0.86], [0.05, 0.94], [0, 0.96]], 12), {smooth: 40, ...AMBER_LAMP})
  put('steel', turned([[0.095, 0.93], [0.07, 0.98], [0, 1.0]], 12), {smooth: 35, ...CANOPY_TEAL})
}

function alienPlanter(s, d, r, sc) {
  // Carved sandstone curb planter holding glowing coral-tipped alien fern fronds & opal pebbles
  const m = frameAt(d, r, 0, d * 0.5, sc)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('stone', turned([[0.36, 0], [0.46, 0.28], [0.42, 0.48], [0, 0.46]], 12), {smooth: 35, ...CURB_STONE})
  put('brass', ring(0.43, 0.022, {n: 16, m: 4}).rotateX(PI / 2).translate(0, 0.48, 0), {...BRASS_TRIM})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    const h = 0.65 + (i % 2) * 0.24
    put('moss', tube([
      [0, 0.44, 0],
      [cos(a) * 0.24, 0.44 + h * 0.65, sin(a) * 0.24],
      [cos(a) * 0.52, 0.44 + h * 0.9, sin(a) * 0.52],
    ], 0.044, {n: 6, seg: 8}), {smooth: 40, ...LEAF_FERN})
    put('lamp', ball(0.06, 1).translate(cos(a) * 0.54, 0.44 + h * 0.9, sin(a) * 0.54), {...(i % 2 ? BLOSSOM_CORAL : PAD_CYAN)})
  }
}
