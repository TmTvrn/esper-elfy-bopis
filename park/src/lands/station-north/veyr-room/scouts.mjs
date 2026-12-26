// Four retro-futuristic VEYR Scout hover cars with big friendly round headlight-eyes, glossy painted shells, bubble glass canopies, twin rear fins, and glowing cyan hover-pad underglow.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  AMBER_LAMP, BRASS_TRIM, CAR_BUTTERCUP, CAR_CORAL, CAR_MINT, CAR_PERIWINKLE,
  CHROME_PEARL, GLASS_CANOPY, HEADLIGHT_WARM, PAD_CYAN, PAD_DARK, ROOF_PEARL,
  TAILLIGHT_RUBY,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('scouts')
  // 4 retro-futurist VEYR Scouts parked nose-in along the illuminated lane (nose faces -z toward camera!)
  veyrScout(s, 5.65, -0.55, 0.14, CAR_MINT, true)        // Hero front-center Mint Scout (with luggage pack!)
  veyrScout(s, 6.25, 2.25, -0.18, CAR_CORAL, false)      // Right Coral Scout
  veyrScout(s, 6.15, -3.25, 0.22, CAR_BUTTERCUP, false)  // Left Buttercup Scout
  veyrScout(s, 7.65, 4.95, -0.12, CAR_PERIWINKLE, false) // Far-right Periwinkle Scout
  return {group: s.finish()}
}

function veyrScout(s, d, r, yaw, bodyColor, hasRack) {
  // Local frame: nose at -z, tail at +z, hovering cleanly at y = 0.28..1.62 above glowing cyan magnetic pads!
  const m = frameAt(d, r, 0, yaw, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // 1. Lower glossy rounded retro-futurist chassis body (teardrop nose tapering smoothly to twin-fin tail)
  put('enamel', ball(0.86, 2).scale(1.06, 0.44, 1.98).translate(0, 0.68, 0.04), {smooth: 50, ...bodyColor})
  // Sculpted upper hood & rear deck shoulders
  put('enamel', block(1.66, 0.34, 2.85, 0.12).translate(0, 0.66, 0.06), {smooth: 40, ...bodyColor})
  // Pearl-chrome wrap-around beltline trim strip & front/rear bumperettes
  put('steel', ring(0.95, 0.032, {n: 28, m: 6}).scale(0.96, 1.82, 1).rotateX(PI / 2).translate(0, 0.66, 0.04), {smooth: 45, ...CHROME_PEARL})
  put('steel', block(1.22, 0.11, 0.16, 0.04).translate(0, 0.5, -1.68), {smooth: 40, ...CHROME_PEARL})
  put('steel', block(1.18, 0.1, 0.14, 0.04).translate(0, 0.52, 1.72), {smooth: 40, ...CHROME_PEARL})
  // Friendly retro chrome grille-smile on the nose
  put('steel', block(0.76, 0.12, 0.08, 0.03).translate(0, 0.62, -1.68), {...CHROME_PEARL})
  put('brass', block(0.46, 0.055, 0.09, 0.015).translate(0, 0.62, -1.7), {...BRASS_TRIM})

  // 2. Wrap-around panoramic tinted bubble glass canopy + snug pearlescent white roof cap & cozy interior seats
  put('glass', ball(0.76, 2).scale(0.98, 0.64, 1.36).translate(0, 0.96, 0.14), {smooth: 55, ...GLASS_CANOPY})
  put('enamel', ball(0.68, 2).scale(0.94, 0.22, 1.12).translate(0, 1.32, 0.18), {smooth: 50, ...ROOF_PEARL})
  // Sleek chrome windshield brow rim + twin interior seat-backs visible inside canopy
  put('steel', ring(0.68, 0.024, {n: 24, m: 5}).scale(0.96, 1.18, 1).rotateX(PI / 2).translate(0, 1.29, 0.18), {smooth: 45, ...CHROME_PEARL})
  for (const sx of [-0.26, 0.26]) {
    put('cloth', block(0.32, 0.36, 0.14, 0.05).rotateX(-0.18).translate(sx, 0.96, 0.32), {smooth: 35, ...ROOF_PEARL})
  }

  // 3. BIG FRIENDLY ROUND HEADLIGHT-EYES in sculpted chrome bezels (signature VEYR Scout personality!)
  for (const sx of [-0.56, 0.56]) {
    // Painted eye-pod fender brow
    put('enamel', ball(0.24, 2).scale(1.0, 1.0, 1.45).translate(sx, 0.84, -1.36), {smooth: 45, ...bodyColor})
    // Chrome eye bezel ring
    put('steel', ring(0.185, 0.032, {n: 18, m: 6}).translate(sx, 0.84, -1.62), {smooth: 45, ...CHROME_PEARL})
    // Bright warm glowing round headlight-eye lens!
    put('lamp', ball(0.165, 2).scale(1, 1, 0.55).translate(sx, 0.84, -1.63), {smooth: 45, ...HEADLIGHT_WARM})
    // Subtle cyan inner iris halo ring giving each VEYR car a playful sci-fi sparkle
    put('lamp', ring(0.085, 0.014, {n: 14, m: 4}).translate(sx, 0.84, -1.71), {...PAD_CYAN})
  }

  // 4. Twin retro-futurist aerodynamic rear tail-fins + glowing ruby tail-lights
  for (const sx of [-0.72, 0.72]) {
    put('enamel', block(0.11, 0.44, 0.88, 0.04).rotateX(0.24).translate(sx, 0.98, 1.32), {smooth: 35, ...bodyColor})
    put('steel', block(0.13, 0.05, 0.82, 0.015).rotateX(0.24).translate(sx, 1.18, 1.32), {...CHROME_PEARL})
    put('lamp', ball(0.09, 1).scale(0.8, 1.1, 0.6).translate(sx, 0.86, 1.72), {...TAILLIGHT_RUBY})
  }

  // 5. FOUR MAGNETIC HOVER-PADS (ZERO wheels!) + luminous cyan underglow pools on the wet twilight asphalt!
  for (const [px, pz] of [[-0.78, -0.95], [0.78, -0.95], [-0.78, 0.98], [0.78, 0.98]]) {
    // Dark graphite magnetic thruster bell housing
    put('steel', turned([[0.3, 0], [0.34, 0.08], [0.24, 0.18], [0, 0.2]], 14).translate(px, 0.24, pz), {smooth: 35, ...PAD_DARK})
    // Pearl-chrome hover rim
    put('steel', ring(0.32, 0.028, {n: 18, m: 5}).rotateX(PI / 2).translate(px, 0.27, pz), {smooth: 45, ...CHROME_PEARL})
    // Luminous cyan magnetic field emitter ring underneath each pad
    put('lamp', ring(0.24, 0.036, {n: 16, m: 5}).rotateX(PI / 2).translate(px, 0.22, pz), {...PAD_CYAN})
    // Soft glowing cyan reflection disc projected onto the wet tarmac directly beneath each pad!
    put('lamp', turned([[0.38, 0], [0.38, 0.012], [0, 0.014]], 14).translate(px, 0.008, pz), {...PAD_CYAN, k: [0.42, 0.08, 0, 0]})
  }

  // 6. Optional retro chrome roof luggage rack + rolled pastel canvas travel pack on the hero Mint Scout!
  if (hasRack) {
    put('steel', ring(0.45, 0.02, {n: 18, m: 4}).scale(1.0, 1.3, 1).rotateX(PI / 2).translate(0, 1.5, 0.24), {smooth: 45, ...CHROME_PEARL})
    put('cloth', turned([[0.14, -0.32], [0.15, 0], [0.14, 0.32], [0, 0.34]], 12).rotateZ(PI / 2).translate(0, 1.59, 0.24), {smooth: 45, ...CAR_CORAL})
    put('brass', ring(0.15, 0.016, {n: 12, m: 4}).rotateY(PI / 2).translate(-0.17, 1.59, 0.24), {...BRASS_TRIM})
    put('brass', ring(0.15, 0.016, {n: 12, m: 4}).rotateY(PI / 2).translate(0.17, 1.59, 0.24), {...BRASS_TRIM})
  }
}
