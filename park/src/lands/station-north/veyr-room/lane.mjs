// Outdoor twilight parking lane: wet-sheen asphalt, painted stall stripes, sandstone curb island, retro-futuristic parking canopy with warm amber globe lamps & VEYR marquee, and twilight horizon backdrop.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  AMBER_LAMP, ASPHALT_DUSK, BLOSSOM_CORAL, BOLLARD_SLATE, BRASS_TRIM,
  CANOPY_TEAL, CHROME_PEARL, CURB_STONE, GLASS_CANOPY, LEAF_FERN, PAD_CYAN,
  SKY_TOWER, STRIPE_CREAM,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('lane')
  asphaltAndStalls(s)
  parkingCanopy(s)
  twilightHorizon(s)
  return {group: s.finish()}
}

function asphaltAndStalls(s) {
  // Wet-sheen twilight slate asphalt court
  const m = frameAt(7.2, 0, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('stone', block(24, 0.24, 22, 0.02).translate(0, -0.12, 0), {...ASPHALT_DUSK})

  // Crisp painted stall divider lines & glowing dock alignment strips for 4 nose-in stalls along the lane!
  const stallXs = [-4.05, -1.35, 1.35, 4.05, 6.75]
  for (const sx of stallXs) {
    put('stone', block(0.11, 0.012, 4.6, 0.004).translate(sx, 0.006, 0.35), {...STRIPE_CREAM})
    put('lamp', block(0.05, 0.014, 0.9, 0.003).translate(sx, 0.008, -1.55), {...PAD_CYAN, k: [0.55, 0.08, 0, 0]})
  }
  // Drive-lane foreground guide stripe & subtle amber docking chevrons
  put('stone', block(13.8, 0.012, 0.14, 0.004).translate(1.2, 0.006, -2.55), {...STRIPE_CREAM})
  for (let i = 0; i < 4; i++) {
    const cx = -2.7 + i * 2.7
    put('lamp', block(0.95, 0.012, 0.07, 0.003).translate(cx, 0.007, -1.95), {...AMBER_LAMP, k: [0.45, 0.06, 0, 0]})
  }

  // Sculpted sandstone curb island running behind the parking row + sleek brass-trimmed foreground walkway edge
  put('stone', block(15.5, 0.24, 1.9, 0.04).translate(1.0, 0.12, 3.65), {...CURB_STONE})
  put('brass', block(15.5, 0.04, 0.06, 0.01).translate(1.0, 0.24, 2.72), {...BRASS_TRIM})
  put('stone', block(15.5, 0.18, 0.9, 0.04).translate(0.5, 0.09, -5.05), {...CURB_STONE})
  put('brass', block(15.5, 0.035, 0.06, 0.01).translate(0.5, 0.18, -4.62), {...BRASS_TRIM})
}

function parkingCanopy(s) {
  // Sweeping retro-futuristic arrival parking canopy arching over the VEYR Scouts row!
  const cm = frameAt(8.2, 0.3, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(cm), opt)

  // 4 sculpted teal-enamel steel cantilever ribs rising from the back curb & arching forward over the cars
  for (let i = 0; i < 4; i++) {
    const rx = -4.2 + i * 2.8
    // Flared base plinth + arched rib
    put('steel', turned([[0.28, 0], [0.24, 0.22], [0.16, 0.35]], 10).translate(rx, 0.22, 2.55), {smooth: 35, ...BOLLARD_SLATE})
    put('enamel', tube([
      [rx, 0.24, 2.55],
      [rx, 2.45, 2.45],
      [rx, 3.42, 1.55],
      [rx, 3.72, -0.35],
      [rx, 3.55, -1.85],
    ], 0.115, {n: 8, seg: 18}), {smooth: 45, ...CANOPY_TEAL})
    put('brass', ring(0.14, 0.024, {n: 12, m: 4}).rotateX(PI / 2).translate(rx, 2.3, 2.46), {...BRASS_TRIM})
    // Warm amber globe canopy lamp suspended beneath each arched rib!
    put('brass', tube([[rx, 3.65, -0.75], [rx, 3.22, -0.75]], 0.022, {n: 6, straight: true}), {...BRASS_TRIM})
    put('enamel', turned([[0.32, 0], [0.24, 0.12], [0.06, 0.18]], 12).translate(rx, 3.16, -0.75), {smooth: 40, ...CANOPY_TEAL})
    put('lamp', ball(0.2, 2).translate(rx, 3.04, -0.75), {smooth: 45, ...AMBER_LAMP})
  }

  // Horizontal brushed-brass fascia beam + translucent glass canopy deck slats connecting all 4 ribs
  put('enamel', block(10.8, 0.26, 0.22, 0.03).translate(0, 3.56, -1.82), {...CANOPY_TEAL})
  put('brass', block(10.9, 0.06, 0.26, 0.01).translate(0, 3.44, -1.82), {...BRASS_TRIM})
  put('brass', block(10.9, 0.06, 0.26, 0.01).translate(0, 3.68, -1.82), {...BRASS_TRIM})
  for (let i = 0; i < 6; i++) {
    const sz = -1.45 + i * 0.62
    const sy = 3.62 + sin(((i + 0.5) / 6) * PI) * 0.14
    put('glass', block(10.4, 0.06, 0.48, 0.01).translate(0, sy, sz), {...GLASS_CANOPY})
  }

  // Clean glowing "VEYR" brushed-brass marquee badge centered on the canopy fascia facing the lane!
  put('steel', block(2.25, 0.52, 0.2, 0.03).translate(-0.2, 3.74, -1.9), {...BOLLARD_SLATE})
  put('brass', block(2.35, 0.58, 0.16, 0.02).translate(-0.2, 3.74, -1.88), {...BRASS_TRIM})
  const signGeo = lettering('VEYR', 0.3, 0.035).geo.rotateY(PI).translate(-0.2, 3.6, -2.01)
  s.add('lamp', signGeo.applyMatrix4(cm), {...AMBER_LAMP})
}

function twilightHorizon(s) {
  // Low terraced alien shrub hedge & distant twilight park spire silhouettes framing left & right of the canopy!
  const hm = frameAt(14.5, 0.5, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(hm), opt)
  // Soft rounded alien bush mounds along the lot perimeter
  for (let i = 0; i < 9; i++) {
    const bx = -8.4 + i * 2.1
    const rad = 0.85 + (i % 3) * 0.22
    put('moss', ball(rad, 1).scale(1.3, 0.72, 0.9).translate(bx, 0.45, -1.4), {smooth: 45, ...LEAF_FERN})
    if (i % 2 === 0) {
      put('lamp', ball(0.11, 1).translate(bx + 0.2, 0.92, -1.2), {...BLOSSOM_CORAL})
    }
  }
  // Distant softly silhouetted twilight park arrival spires framing the canopy left & right
  for (const [tx, th, tr] of [[-9.2, 6.2, 1.4], [-6.6, 4.8, 1.1], [6.4, 5.2, 1.2], [9.4, 6.8, 1.4]]) {
    put('stone', turned([[tr, 0], [tr * 0.82, th * 0.55], [tr * 0.32, th * 0.88], [0, th]], 10).translate(tx, 0, 3.8), {smooth: 35, ...SKY_TOWER})
    put('lamp', ring(tr * 0.52, 0.07, {n: 14, m: 4}).rotateX(PI / 2).translate(tx, th * 0.72, 3.8), {...AMBER_LAMP, k: [0.55, 0.08, 0, 0]})
  }
}
