// The racers of the Skyway circuit (original miniatures of the kept vehicles and the collectible shelf racers) and the
// arrow stencils painted on the track.
import {C} from './skyway-track.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {PI} from '../../motion/skyway-circuit.mjs'

// ---- racers (original miniatures of the kept vehicles) -----------------------------------------------------------------------------
// The silver compressor has a red iris and a tapered stack of cream exhaust ribs.
export function puff(K, p, edition = 0) {
  const at = K.point,
    {rod, face} = p
  const paint = ['#ff7214', '#fd4825', '#ffc01e', '#fe8d18'][edition]
  K('box', 0, 0.059, 0, 0.36, 0.036, 0.186, C.ink)
  K('round', 0.01, 0.119, 0, 0.416, 0.191, 0.238, paint)
  K('box', 0.055, 0.186, 0, 0.22, 0.012, 0.042, C.cream, true, 0, 0, -0.18) // crisp cream hood racing stripe
  K('round', 0.069, 0.172, 0, 0.235, 0.125, 0.211, '#230f22')
  K('box', 0.123, 0.219, 0, 0.019, 0.009, 0.126, '#d9f9ff', true, 0, 0, -0.38)
  K('box', 0.098, 0.208, 0, 0.012, 0.007, 0.096, '#68efff', true, 0, 0, -0.42) // secondary cyan canopy specular glint
  for (const side of [-1, 1]) {
    K('round', -0.098, 0.141, 0.093 * side, 0.21, 0.082, 0.064, paint)
    K('box', 0.185, 0.111, 0.065 * side, 0.026, 0.024, 0.049, C.cream, true, 0, 0.23 * side)
    K('box', -0.195, 0.102, 0.072 * side, 0.018, 0.018, 0.034, '#ff3814', true) // glowing amber-red rear tail pips
    for (const x of [-0.119, 0.119]) {
      const r = x < 0 ? 0.071 : 0.06
      rod(at(x, r, side * 0.073), at(x, r, side * 0.142), r, '#221727', r, '#302541', 10)
      rod(at(x, r, side * 0.142), at(x, r, side * 0.15), r * 0.67, '#624153', r * 0.56, C.silver)
      const star = (t, r0) => at(x + cos(t) * r * r0, r + sin(t) * r * r0, side * 0.151)
      for (let j = 0; j < 5; j++) face([star(j * 1.257, 0.52), star(j * 1.257 - 2, 0.19), star(j * 1.257 + 2, 0.19)], '#ffba37')
    }
  }
  const tail = (x, r = 0, t = 0) => at(x, 0.195 + r * cos(t), r * sin(t))
  rod(tail(-0.082), tail(-0.202), 0.076, C.steel, 0.088, '#ffebdf', 12)
  rod(tail(-0.186), tail(-0.204), 0.091, C.silver, 0.091, C.white, 12, false, 0.3) // crisp chrome compressor collar ring
  rod(tail(-0.202), tail(-0.21), 0.071, C.ink, 0.067, '#791122', 12)
  for (let i = 0; i < 9; i++) {
    const t = (i * PI) / 4.5
    face([tail(-0.212, 0.022, t), tail(-0.212, 0.063, t + 0.26), tail(-0.212, 0.064, t + 0.62)], '#ff4631', '#db132a', '#ffc47d')
  }
  for (let j = 0; j < 5; j++) {
    const a = -0.206 - j * 0.025,
      r = 0.048 - j * 0.008
    rod(tail(a), tail(a - 0.026), r, '#ffdda2', r * 0.86, '#fff6cf', 8, true, j > 2 ? 0 : 0.35)
  }
  rod(tail(-0.212), tail(-0.352), 0.022, '#ff8c1a', 0.005, '#fff7a8', 6, true, 0) // blazing inner exhaust jet core
  if (edition) K('box', -0.136, 0.269, 0, 0.041, 0.018, 0.23, [null, C.red, C.cream, C.teal][edition], false, 0, 0, -0.14)
}

// Zoomkin hover scooter: black deck with pointed nose, orange edge lines, blue glow rings, T stem, blue grips.
export function scooter(K) {
  K('box', 0, 0.085, 0, 0.34, 0.03, 0.1, C.ink)
  K('box', 0.19, 0.085, 0, 0.075, 0.03, 0.075, C.ink, false, 0, PI / 4, 0)
  for (const sz of [-1, 1]) K('box', -0.005, 0.103, sz * 0.047, 0.36, 0.008, 0.012, C.orange, false)
  K('post', 0.2, 0.108, 0, 0.025, 0.016, 0.025, C.white, true)
  for (const sx of [-1, 1]) K('post', sx * 0.1, 0.055, 0, 0.14, 0.012, 0.14, C.cyan, true)
  for (const sx of [-1, 1]) K('post', sx * 0.1, 0.068, 0, 0.07, 0.018, 0.07, '#1a4fb0', false)
  K('post', 0.13, 0.26, 0, 0.036, 0.32, 0.036, C.ink, false, 0, 0, 0.1)
  K('box', 0.146, 0.26, 0, 0.014, 0.2, 0.036, C.orange, false, 0, 0, 0.1)
  K('round', 0.126, 0.341, 0, 0.095, 0.112, 0.145, C.blue)
  K('box', 0.17, 0.34, 0, 0.02, 0.036, 0.093, C.cyan, true)
  K('post', 0.095, 0.42, 0, 0.02, 0.19, 0.02, C.ink, false, PI / 2)
  for (const sz of [-1, 1]) K('post', 0.095, 0.42, sz * 0.1, 0.03, 0.045, 0.03, C.blue, false, PI / 2)
}

// Cloud Racers jet: white fuselage, blue canopy, orange tail and wing tips, hovering on a thin pin above the ribbon.
export function jet(K) {
  K('round', 0, 0.2, 0, 0.36, 0.08, 0.08, C.white)
  K('spire', 0.2, 0.2, 0, 0.075, 0.14, 0.075, C.orange, false, 0, 0, -PI / 2)
  K('round', 0.04, 0.245, 0, 0.149, 0.085, 0.084, C.blue)
  for (const sz of [-1, 1]) {
    K('box', -0.035, 0.2, sz * 0.095, 0.14, 0.022, 0.145, C.white, false, 0, sz * 0.65, 0)
    K('box', -0.085, 0.216, sz * 0.161, 0.085, 0.069, 0.019, C.orange, false, 0, sz * 0.65, 0)
    K('box', -0.15, 0.215, sz * 0.05, 0.09, 0.012, 0.06, C.white, false, 0, sz * 0.5, 0)
  }
  K('box', -0.15, 0.255, 0, 0.09, 0.125, 0.019, C.orange, false, 0, 0, 0.55)
  K('post', -0.19, 0.2, 0, 0.055, 0.025, 0.055, '#ff5a1c', true, 0, 0, PI / 2)
  K('post', 0.0, 0.1, 0, 0.012, 0.2, 0.012, C.silver)
}

// Dirt Angel #14 has treaded rollers on the outer edges of its two original hover pads.
export function angel(K, p, road = false) {
  const {rod, face} = p,
    pt = K.point,
    c = road ? '#df3aff' : '#ff258c'
  K('box', 0, 0.105, 0, 0.38, 0.05, 0.092, C.silver)
  for (const sx of [-1, 1]) {
    K('post', sx * 0.126, 0.053, 0, 0.112, 0.035, 0.112, C.ink)
    K('post', sx * 0.126, 0.03, 0, 0.124, 0.013, 0.124, c, true)
    K('round', sx * 0.14, 0.167, 0, 0.16, 0.076, 0.18, c)
    for (const s of [-1, 1]) {
      const x = sx * 0.131,
        y = 0.078,
        z = 0.117 * s
      rod(pt(x, y, 0.08 * s), pt(x, y, 0.154 * s), 0.078, C.ink, 0.074, '#302342', 10)
      rod(pt(x, y, 0.154 * s), pt(x, y, 0.16 * s), 0.048, C.steel, 0.042, c)
      for (let j = 0; j < 8; j++) {
        const t = (PI * j) / 4
        K('box', x + 0.076 * cos(t), y + 0.076 * sin(t), z, 0.012, 0.035, 0.065, '#342944', false, 0, 0, t)
      }
      K('round', x, 0.17, z, 0.166, 0.049, 0.085, c)
      rod(pt(x, 0.067, z), pt(x * 0.8, 0.16, z * 0.44), 0.012, C.steel, 0.015, C.white)
      // Crisp metallic coil-over spring collars on each suspension strut
      for (let k = 0; k < 2; k++) {
        const f = 0.32 + k * 0.34
        rod(
          pt(x * (1 - 0.2 * f), 0.067 + 0.093 * f, z * (1 - 0.56 * f)),
          pt(x * (1 - 0.2 * (f + 0.12)), 0.067 + 0.093 * (f + 0.12), z * (1 - 0.56 * (f + 0.12))),
          0.022,
          C.silver,
          0.022,
          C.yellow,
          6,
          false,
          0.2,
        )
      }
    }
  }
  // Glowing nose headlamps and twin magenta rear thruster pips
  for (const s of [-1, 1]) {
    K('box', 0.205, 0.156, 0.056 * s, 0.022, 0.024, 0.036, C.cream, true)
    K('post', -0.195, 0.156, 0.055 * s, 0.028, 0.02, 0.028, '#ff6ae0', true, 0, 0, PI / 2)
  }
  K('round', -0.045, 0.208, 0, 0.115, 0.135, 0.113, c, false, 0, 0, -0.5)
  K('round', 0, 0.297, 0, 0.154, 0.157, 0.16, C.white)
  K('round', 0.042, 0.288, 0, 0.123, 0.112, 0.157, C.mint)
  K('post', 0.082, 0.209, 0, 0.018, 0.176, 0.018, C.ink, false, PI / 2)
  for (const s of [-1, 1]) {
    K('round', 0.087, 0.29, s * 0.043, 0.022, 0.039, 0.03, C.ink)
    K('round', 0.096, 0.301, s * 0.046, 0.009, 0.012, 0.009, C.white, true) // glossy white pilot eye catchlight
    rod(pt(-0.026, 0.241, s * 0.049), pt(0.08, 0.204, s * 0.082), 0.018, C.mint, 0.02, C.mint)
    rod(pt(-0.015, 0.344, s * 0.036), pt(-0.019, 0.41, s * 0.072), 0.006, C.teal, 0.004, C.lime)
    K('round', -0.019, 0.411, s * 0.072, 0.028, 0.028, 0.028, C.yellow, true)
    for (let i = 0; i < 3; i++) {
      const y = 0.209 + i * 0.025
      face(
        [
          pt(-0.105, y, s * 0.052),
          pt(-0.078, y + 0.024, s * 0.061),
          pt(-0.145, y + 0.045 + i * 0.011, s * (0.148 + 0.016 * i)),
          pt(-0.13, y + 0.011, s * 0.118),
        ],
        '#ff9fce',
        C.white,
        C.cream,
        C.white,
      )
    }
    for (let i = 0; i < 3; i++) K('box', -0.18, 0.081 + i * 0.028, s * (0.089 - 0.014 * i), 0.021, 0.013, 0.042, i % 2 ? C.white : C.red)
  }
  for (let j = 0; j < 5; j++) {
    const star = (t, r) => pt(-0.079, 0.303 + r * cos(t), r * sin(t)),
      t = j * PI * 0.4
    face([star(t, 0.047), star(t - 2, 0.021), star(t + 2, 0.021)], C.pink)
  }
}

// ---- collectible shelf racers: each has its own silhouette and palette (body, accent) ---------------------------------------------
// Wedge dragster: long needle nose, oversize rear slicks, tall split wing.
function wedge(K, c, a) {
  K('box', 0, 0.05, 0, 0.46, 0.03, 0.12, C.ink)
  K('box', -0.02, 0.098, 0, 0.4, 0.07, 0.15, c, false, 0, 0, -0.06)
  K('spire', 0.255, 0.09, 0, 0.1, 0.26, 0.1, c, false, 0, 0, -PI / 2)
  K('round', -0.08, 0.15, 0, 0.16, 0.07, 0.09, C.cream)
  K('box', -0.235, 0.235, 0, 0.045, 0.015, 0.22, a, true)
  for (const z of [-0.07, 0.07]) K('box', -0.235, 0.19, z, 0.016, 0.1, 0.016, C.silver)
  for (const z of [-0.1, 0.1]) {
    K('post', -0.14, 0.075, z, 0.15, 0.06, 0.15, C.ink, false, PI / 2)
    K('post', -0.14, 0.075, z * 1.12, 0.08, 0.03, 0.08, a, false, PI / 2)
  }
  for (const z of [-0.085, 0.085]) K('post', 0.17, 0.04, z, 0.08, 0.04, 0.08, C.ink, false, PI / 2)
}

// Bubble bug: round shell with two dome headlight eyes, spots, antennae and four chunky wheels.
function bug(K, c, a) {
  K('round', 0, 0.115, 0, 0.36, 0.22, 0.24, c)
  K('round', 0.06, 0.17, 0, 0.2, 0.12, 0.2, '#bff6ff')
  for (const z of [-1, 1]) {
    K('dome', 0.17, 0.16, z * 0.07, 0.09, 0.07, 0.09, C.cream, false)
    K('seed', 0.205, 0.16, z * 0.07, 0.03, 0.04, 0.04, C.ink)
  }
  for (const [x, z] of [[-0.08, 0.05], [-0.02, -0.07], [0.07, 0.03]])
    K('post', x, 0.226, z, 0.045, 0.012, 0.045, a, false)
  for (const z of [-1, 1]) K('post', 0.22, 0.26, z * 0.04, 0.01, 0.09, 0.01, C.ink, false, 0, 0, 0.25 * z)
  for (const x of [-0.12, 0.12]) for (const z of [-0.115, 0.115]) K('post', x, 0.06, z, 0.11, 0.05, 0.11, C.ink, false, PI / 2)
  K('box', 0, 0.035, 0, 0.34, 0.03, 0.18, a)
}

// Rocket sled: striped cylinder body, nose cone, three tail fins, exposed side wheels, flame tail.
function sled(K, c, a) {
  K('post', 0, 0.115, 0, 0.14, 0.4, 0.14, c, false, 0, 0, PI / 2)
  K('post', -0.04, 0.115, 0, 0.145, 0.07, 0.145, a, false, 0, 0, PI / 2)
  K('post', 0.07, 0.115, 0, 0.145, 0.05, 0.145, C.white, false, 0, 0, PI / 2)
  K('spire', 0.25, 0.115, 0, 0.14, 0.18, 0.14, a, false, 0, 0, -PI / 2)
  for (const z of [-1, 1]) K('box', -0.15, 0.16, z * 0.07, 0.12, 0.09, 0.015, a, false, 0, 0, 0.5)
  K('box', -0.15, 0.2, 0, 0.12, 0.1, 0.015, a, false, 0, 0, 0.5)
  K('spire', -0.27, 0.115, 0, 0.07, 0.12, 0.07, C.yellow, true, 0, 0, PI / 2)
  for (const z of [-0.11, 0.11]) for (const x of [-0.1, 0.12]) K('post', x, 0.06, z, 0.1, 0.03, 0.1, C.ink, false, PI / 2)
}

// Cab-over coupe (the original shelf racer): body, glass canopy, swept fin.
function coupe(K, c, a) {
  K('box', 0, 0.048, 0, 0.42, 0.034, 0.175, C.ink)
  K('round', 0, 0.09, 0, 0.47, 0.148, 0.204, c)
  K('box', 0.205, 0.058, 0, 0.055, 0.022, 0.192, C.ink)
  K('box', 0.225, 0.085, 0, 0.018, 0.024, 0.138, C.cyanH, true)
  K('box', -0.22, 0.085, 0, 0.02, 0.026, 0.115, '#ff5a1c', true)
  K('round', -0.025, 0.144, 0, 0.25, 0.106, 0.168, '#95eaff')
  K('tri', -0.14, 0.122, 0, 0.12, 0.142, 0.04, a, false, 0, 0, 0.43)
  for (const x of [-0.133, 0.132]) {
    K('post', x, 0.055, 0, 0.108, 0.236, 0.108, C.ink, false, PI / 2)
    K('post', x, 0.055, 0, 0.062, 0.248, 0.062, C.silver, false, PI / 2)
  }
}
export const RACERS = [[coupe, C.pink, C.yellow], [wedge, C.lime, C.coral], [bug, C.cyan, C.pink], [sled, C.orange, C.blue]]

// The same arrow stencil appears on the deck fascia and the two outward
// faces of the rail. Local X follows the racer, including through the banks.
export function arrows(K, side, s, col = C.cyanH) {
  for (let i = -1; i <= 1; i++)
    for (const dir of [-1, 1]) K('box', i * 0.112 * s, dir * 0.033 * s, side, 0.037 * s, 0.095 * s, 0.012, col, true, 0, 0, dir * 0.62)
}

// Flat forward-pointing recessed speed-chevron inlay on the track roadbed (local +X forward, +Y up).
export function deckChevrons(K, col = C.cyanH, count = 2, s = 1) {
  K('box', 0, 0.0035, 0, (0.15 * count + 0.08) * s, 0.005, 0.25 * s, C.ink)
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) / 2) * 0.145 * s
    for (const dir of [-1, 1]) K('box', ox, 0.0085, dir * 0.05 * s, 0.032 * s, 0.006, 0.122 * s, col, true, 0, dir * 0.62, 0)
  }
}
