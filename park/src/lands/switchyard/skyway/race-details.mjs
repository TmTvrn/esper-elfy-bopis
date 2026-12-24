// Dressing along the Skyway circuit: speed arrows, overhead trusses and boost rings, the loop frame and the display bays
// below (Radbug crawler, Dirt Angel).
import {ctx, cos, sin, V} from '../../../core/scene-context.mjs'
import {place, C} from './track.mjs'
import {arrows, deckChevrons, RACERS, puff, angel} from './racers.mjs'
import {PI, v3, UP, X0, LD, YB, R, Z0, norm} from '../../../motion/skyway-circuit.mjs'
import * as T from 'three'
import {facing, hangPrints} from '../../../merchandise/studio-prints.mjs'

export const CEIL = 4.42

export function raceDetails(F, S, at, paint) {
  const {box, put} = ctx,
    orange = '#ff6616'
  const beam = (a, b, r, c) => paint.rod(a, b, r, c, r, c, 5, false)
  const glowBeam = (a, b, r, c) => paint.rod(a, b, r, c, r, c, 6, false, 0)
  // Side fascia cyan speed arrows with subtle recessed dark backing pads (bolder on high overhead sweeps)
  for (const [tag, locations, sc] of [
    ['climb', [0.17, 0.49, 0.76], 1],
    ['east', [0.23, 0.47, 0.79], 1.06],
    ['dive', [0.16, 0.38], 1.14],
    ['south', [0.28, 0.58, 0.86], 1.18],
    ['sw', [0.48], 1.16],
    ['ne', [0.44], 1.08],
    ['gantry', [0.34, 0.72], 1.12],
  ])
    for (const t of locations) {
      const {p, f, u} = F[at(tag, t)]
      const K = place(p, f, u, 1)
      for (const dir of [-1, 1]) {
        K('box', 0, 0, dir * 0.253, 0.41 * sc, 0.142 * sc, 0.01, C.ink)
        K('box', 0, 0.068 * sc, dir * 0.256, 0.41 * sc, 0.012, 0.01, C.orange, true)
        arrows(K, dir * 0.261, sc)
      }
    }
  // Segmented glowing cyan/amber speed-chevron inlays along visible track roadbed runs
  for (const [tag, locations] of [
    ['climb', [0.14, 0.32, 0.62, 0.82]],
    ['gantry', [0.2, 0.52, 0.82]],
    ['east', [0.2, 0.52, 0.8]],
    ['south', [0.18, 0.42, 0.7, 0.88]],
    ['dive', [0.22, 0.56]],
  ])
    for (let k = 0; k < locations.length; k++) {
      const {p, f, u} = F[at(tag, locations[k])]
      deckChevrons(place(p, f, u, 1), k % 2 ? C.amber : C.cyanH, 2, 0.94)
    }
  // Overhead transverse orange/cobalt truss ribs & glowing cyan under-deck speed panels (headroom >= 2.25 m)
  const ribSpan = (i0, i1) => {
    for (let i = i0; i < i1; i += 5) {
      const {p, f, u} = F[i]
      if (p.y < 2.42) continue
      const K = place(p, f, u, 1)
      K('box', 0, -0.142, 0, 0.118, 0.072, 0.62, orange)
      K('box', 0, -0.176, 0, 0.094, 0.018, 0.46, C.inkL)
      K('box', 0, -0.184, 0, 0.076, 0.016, 0.4, '#da4710')
      // Stepped orange/cobalt side clamp cheeks gripping the track outer rails like 09.png
      for (const s of [-1, 1]) {
        K('box', 0, -0.082, s * 0.296, 0.122, 0.168, 0.062, orange)
        K('box', 0, -0.118, s * 0.312, 0.072, 0.088, 0.024, '#3c3478')
        K('box', 0, -0.02, s * 0.312, 0.034, 0.028, 0.028, C.silver)
      }
      K('box', 0.279, -0.145, 0, 0.38, 0.018, 0.122, '#1ae6ff', true)
      K('box', 0.279, -0.155, 0, 0.34, 0.008, 0.052, '#b8ffff', true) // white-hot cyan light bar core
    }
  }
  ribSpan(S.climb[0], S.sw[1])
  ribSpan(S.dive[0], S.dive[1])
  // Luminous hovering neon-gold / cyan / magenta speed-boost rings anchored cleanly into lid0 (y=4.42)
  for (const [x, y, z, r, core, halo] of [
    [28.86, 3.84, 47.05, 0.62, '#ff9e1c', '#fff099'],
    [30.25, 3.6, 46.94, 0.78, '#15ecff', '#d4ffff'],
    [31.7, 3.74, 47.45, 0.6, '#ff3898', '#ffc4e6'],
  ]) {
    const N = 8
    const pt = (i, rad, dy = 0) => {
      const a = (i * 2 * PI) / N
      return [x + rad * cos(a), y + dy + rad * (0.24 * cos(a) - 0.15 * sin(a)), z + rad * 0.82 * sin(a)]
    }
    for (let i = 0; i < N; i++) {
      beam(pt(i, r * 1.06, 0.032), pt(i + 1, r * 1.06, 0.032), 0.044, C.inkL) // outer dark bevel chassis ring
      glowBeam(pt(i, r, 0), pt(i + 1, r, 0), 0.038, core) // pure unshaded blazing neon ring
      glowBeam(pt(i, r * 0.87, -0.024), pt(i + 1, r * 0.87, -0.024), 0.018, halo) // concentric white-hot inner filament
      if (i % 2 === 0) beam(pt(i, r * 1.06, 0.032), pt(i, r * 0.87, -0.024), 0.013, C.silver) // radial bridge clip joining rings
      if (i === 1 || i === 5) {
        const [u, h, v] = pt(i, r * 1.04, 0.018)
        box(u, h, v, 0.068, 0.062, 0.068, C.ink) // U-shackle clamp housing
        box(u, h + 0.01, v, 0.042, 0.038, 0.082, C.silver) // chrome shackle pin collar
        beam([u, h + 0.02, v], [u, CEIL, v], 0.016, C.silver) // hanger rod seated into lid0 at 4.42
        put('post', u, 4.39, v, 0.052, 0.042, 0.052, C.ink) // ceiling rosette anchor puck
        put('post', u, 4.365, v, 0.034, 0.022, 0.034, C.silver) // ceiling trim flange
      }
    }
  }
  // Ribbed apron stops above the floor and follows the existing pad edge; framed recessed cyan chevron channel on east launch face.
  box(28.935, 0.44, 44.71, 0.109, 0.61, 1.55, C.wall)
  box(28.997, 0.814, 46.25, 0.044, 0.054, 4.69, orange, 0, 0, 0, true)
  box(28.995, 0.778, 46.25, 0.036, 0.02, 4.66, C.ink) // dark shadow reveal under orange rail
  box(28.98, 0.11, 47.05, 0.08, 0.06, 3.1, C.ink) // grounded plinth kick along loop pad base
  for (let j = 0; j < 9; j++) box(29.006, 0.455, 45.54 + j * 0.37, 0.047, 0.654, 0.117, C.wallM)
  // Recessed dark panel housing framing the bold glowing cyan triple-chevron on the high-lane east apron
  box(28.996, 0.46, 44.66, 0.032, 0.41, 1.38, C.ink)
  for (const dy of [-0.205, 0.205]) box(29.002, 0.46 + dy, 44.66, 0.042, 0.024, 1.42, C.wallM)
  arrows(place(v3(29.016, 0.46, 44.66), v3(0, 0, 1), UP, 2.65), 0, 1)
  for (const t of [0.25, 0.75]) {
    const {p} = F[at('loop', t)]
    for (const dir of [-1, 1]) {
      const u = p.x + dir * 0.295
      box(u, p.y, p.z, 0.084, 0.141, 0.122, C.silver)
      beam([u, p.y, p.z], [u + dir * 0.21, 0.86, p.z + (t < 0.5 ? -0.28 : 0.28)], 0.027, C.silver)
      put('post', u + dir * 0.05, p.y, p.z, 0.034, 0.033, 0.034, C.ink, 0, 0, PI / 2)
    }
  }
  // Loop frame: twin orange rim hoops either side of the ribbon with dark cross-ties, so the loop reads from the launch gates
  {
    const cx = X0 + LD / 2,
      cy = YB + R,
      N = 28
    for (const side of [-1, 1]) {
      const x = cx + side * 0.33,
        pt = (i, r) => [x, cy - r * cos((i * 2 * PI) / N), Z0 + r * sin((i * 2 * PI) / N)]
      for (let i = 0; i < N; i++) {
        const a = pt(i, R + 0.2),
          b = pt(i + 1, R + 0.2)
        if (a[1] < 0.9 || b[1] < 0.9) continue
        beam(a, b, 0.06, C.orangeH)
        beam(pt(i, R + 0.25), pt(i + 1, R + 0.25), 0.03, C.inkL)
      }
    }
    for (let i = 0; i < N; i += 2) {
      const a = [cx - 0.33, cy - (R + 0.2) * cos((i * 2 * PI) / N), Z0 + (R + 0.2) * sin((i * 2 * PI) / N)]
      if (a[1] < 0.9) continue
      beam(a, [cx + 0.33, a[1], a[2]], 0.03, C.inkL)
      put('box', cx - 0.33, a[1], a[2], 0.08, 0.08, 0.08, C.amber, 0, 0, 0, true)
      put('box', cx + 0.33, a[1], a[2], 0.08, 0.08, 0.08, C.amber, 0, 0, 0, true)
    }
  }
  // Borrow the canvas materials and the Dirt Angel cutout that two product displays already made.
  // These already exist by the time Skyway builds. Share them, including the pending PNG decode.
  const {rod, face, orb, plate} = paint
  const marks = ctx.groups.vehicles0?.children ?? []
  function logo(name, x, y, z, w, h, yaw = 0) {
    const original = marks.find(
      o =>
        o.material?.map &&
        (name === 'Dirt Angel'
          ? o.name === 'logo' && o.position.z < -70
          : o.geometry.parameters?.width === (name === 'Radbug' ? 3.5 : 2.95) && o.position.z < -80),
    )
    if (!original) {
      ctx.sign(name, x, y, z, w, h, C.ink, yaw, C.cream)
      return
    }
    const o = new T.Mesh(new T.PlaneGeometry(w, h), original.material)
    o.position.copy(V(x, y, z))
    o.rotation.y = yaw
    o.name = 'Skyway • ' + name
    ctx.groups.skyway0.add(o)
  }
  // Flame cards in two depths. The tiny car, hubs and turbine stand proud of the die cut.
  function blister(x, y, z, side = false, edition = 0) {
    const a = side ? -PI / 2 : 0
    const pt = (u, v, d = 0) => [x + cos(a) * u + sin(a) * d, y + v, z + sin(a) * u - cos(a) * d]
    const K = (u, v, d, w, h, l, c) => box(...pt(u, v, d), w, h, l, c, 0, a, 0)
    const disc = (u, v, d, r, c) => rod(pt(u, v, d), pt(u, v, d + 0.011), r, c, r * 0.9, c, 8)
    K(0, 0, 0, 0.356, 0.431, 0.031, '#ad092e')
    for (const s of [-1, 1]) {
      face(
        [
          pt(-0.182, 0.124 * s, 0.017),
          pt(-0.122, 0.236 * s, 0.017),
          pt(0.079, 0.218 * s, 0.017),
          pt(0.174, 0.198 * s, 0.017),
          pt(0.169, 0.123 * s, 0.017),
        ],
        '#ff600e',
        '#f2162b',
      )
      face([pt(-0.186, 0.061 * s, 0.018), pt(-0.116, 0.128 * s, 0.018), pt(0.126, 0.072 * s, 0.018)], C.yellow, '#ff380c')
    }
    disc(0.016, 0.202, 0.017, 0.017, C.ink)
    logo('Turbo Puff', ...pt(0.001, 0.085, 0.022), 0.348, 0.19, a)
    K(0, -0.113, 0.021, 0.326, 0.154, 0.017, '#65172a')
    const color = ['#ff7813', '#ff5310', '#ffa915'][edition % 3]
    const shape = (u, v, d, w, h, l, c) => orb(...pt(u, v, d), side ? l : w, h, side ? w : l, c, c, 6)
    shape(0.028, -0.113, 0.055, 0.119, 0.048, 0.041, color)
    shape(0.063, -0.082, 0.057, 0.056, 0.035, 0.035, '#1e1626')
    disc(-0.036, -0.074, 0.072, 0.043, C.silver)
    disc(-0.036, -0.074, 0.084, 0.03, '#e01c15')
    rod(pt(-0.047, -0.074, 0.066), pt(-0.144, -0.074, 0.066), 0.028, '#ffca8f', 0.006, C.cream)
    for (const dx of [-0.052, 0.1]) {
      disc(dx, -0.149, 0.073, 0.038, C.ink)
      disc(dx, -0.149, 0.084, 0.02, C.silver)
    }
    face([pt(-0.151, -0.181, 0.096), pt(-0.121, -0.034, 0.094), pt(-0.088, -0.024, 0.095), pt(-0.114, -0.046, 0.094)], '#ab625a', C.white)
    face([pt(0.034, -0.034, 0.096), pt(0.099, -0.055, 0.098), pt(0.126, -0.104, 0.096)], '#fff5dc', '#aad9ff')
  }
  const ix = 30.75
  box(ix, 0.097, 46.358, 0.854, 0.026, 0.329, C.shadow)
  box(ix, 0.173, 46.349, 0.793, 0.124, 0.316, C.inkL)
  box(ix, 0.835, 46.434, 0.836, 1.228, 0.054, '#2a1737')
  for (const y of [0.254, 0.855, 1.329]) {
    box(ix, y, 46.337, 0.846, 0.054, 0.311, '#622973')
    box(ix, y + 0.007, 46.185, 0.794, 0.024, 0.019, y > 0.8 ? C.cyanH : C.amber, 0, 0, 0, true)
  }
  for (const s of [-1, 1]) {
    box(ix + s * 0.414, 0.811, 46.356, 0.046, 1.105, 0.256, '#79468e')
    box(ix + s * 0.422, 0.811, 46.224, 0.014, 1.06, 0.016, C.amber, 0, 0, 0, true) // crisp glowing amber cheek pinstripe
    blister(ix + s * 0.192, 0.565, 46.297, false, s + 1)
    rod([ix + s * 0.192, 0.768, 46.415], [ix + s * 0.192, 0.768, 46.224], 0.01, C.steel)
  }
  // West rail carries a second run plus colorful lit upper starter-pack shelf. Vary height and leave one open peg.
  box(30.44, 1.05, 47.78, 0.28, 0.044, 2.56, '#622973')
  box(30.296, 1.05, 47.78, 0.016, 0.022, 2.52, C.amber, 0, 0, 0, true)
  const packs = []
  for (let j = 0; j < 6; j++) {
    const z = 46.715 + 0.425 * j,
      h = 0.71 + 0.035 * (j % 3)
    box(30.511, 0.606, z, 0.052, 0.745, 0.424, '#442350')
    rod([30.518, h + 0.202, z], [30.312, h + 0.202, z], 0.01, C.silver)
    if (j !== 4) blister(30.418, h, z, true, j)
    // Upper west shelf: the four racers in their boxes, a starter set at each end.
    const key = ['starter', 'wedge', 'bubble-bug', 'rocket-sled', 'cab-over', 'starter'][j],
      [w, tall] = key === 'starter' ? [0.216, 0.27] : [0.36, 0.252]
    packs.push({key: 'skyway-' + key, w, h: tall, deep: 0.2, on: facing([30.33, 1.073 + tall / 2, z], [-1, 0])})
    box(30.296, 1.045, z, 0.02, 0.034, 0.11, C.cream, 0, 0, 0, true)
  }
  hangPrints('skyway0', 'Skyway racers', packs)
  // Splayed crawler wheels, twin-stick handset and coil-over springs in a cutaway box.
  plate(ix, 1.102, 46.403, 0.802, 0.423, 0.069, '#151423')
  plate(ix, 1.478, 46.274, 0.783, 0.213, 0.107, '#181021', 0.061)
  // Knobby sculpted tire-tread crown hugging the RADBUG header (clear of the Radbug wordmark)
  for (let k = -4; k <= 4; k++) {
    const tx = ix + k * 0.084,
      ty = 1.608 - Math.abs(k) * 0.008
    box(tx, ty, 46.268, 0.058, 0.044, 0.076, '#241b36', 0, 0, -k * 0.05)
    box(tx, ty + 0.02, 46.24, 0.044, 0.012, 0.028, k % 2 ? C.orangeH : C.cyanH, 0, 0, -k * 0.05, true)
  }
  logo('Radbug', ix, 1.48, 46.214, 0.739, 0.206)
  const lime = '#ccf522',
    blue = '#184aef'
  for (const s of [-1, 1]) {
    const x = ix + s * 0.371
    for (let i = 0; i < 5; i++) box(x, 1.399 + i * 0.031, 46.246, 0.053, 0.016, 0.061, C.steel, 0, 0, s * 0.25)
    face([[x, 1.304, 46.191], [x, 1.23, 46.191], [x - s * 0.087, 1.304, 46.191]], s < 0 ? lime : C.pink)
  }
  // Glowing lime/cyan interior showcase strip inside the RADBUG crawler window
  box(ix, 1.298, 46.34, 0.74, 0.016, 0.024, C.cyanH, 0, 0, 0, true)
  const crawler = place(v3(30.608, 1.071, 46.375), norm(v3(-0.91, 0, -0.414)), UP, 0.806)
  const wheel = crawler.point
  crawler('box', 0, 0.132, 0, 0.382, 0.078, 0.156, blue)
  crawler('box', -0.03, 0.224, 0, 0.176, 0.096, 0.164, C.ink)
  crawler('box', -0.03, 0.277, 0, 0.146, 0.024, 0.177, lime)
  crawler('box', 0.211, 0.129, 0, 0.023, 0.05, 0.181, lime)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = t * 0.142
      rod(wheel(x, 0.089, s * 0.068), wheel(x, 0.089, s * 0.154), 0.089, C.ink, 0.091, '#2c2432', 10)
      rod(wheel(x, 0.089, s * 0.155), wheel(x, 0.089, s * 0.162), 0.055, C.orangeH, 0.047, C.amber)
      rod(wheel(x, 0.089, s * 0.16), wheel(x, 0.089, s * 0.17), 0.022, C.ink)
      rod(wheel(x, 0.176, s * 0.085), wheel(t * 0.053 - 0.028, 0.278, s * 0.087), 0.012, C.steel)
      rod(wheel(x * 1.28, 0.12, s * 0.09), wheel(x, 0.208, s * 0.084), 0.018, C.red)
      for (let i = 0; i < 3; i++) crawler('box', x * (1.25 - 0.08 * i), 0.134 + 0.023 * i, s * 0.093, 0.049, 0.011, 0.039, '#ff4923')
    }
  plate(30.998, 1.153, 46.306, 0.244, 0.309, 0.088, blue)
  for (const d of [-1, 1]) {
    const x = 30.998 + d * 0.055
    rod([x, 1.197, 46.26], [x, 1.197, 46.218], 0.051, C.ink, 0.045, C.orangeH)
    rod([x, 1.197, 46.217], [x, 1.197, 46.195], 0.033, C.steel, 0.031, C.ink)
    rod([x, 1.134, 46.251], [x + 0.024 * d, 1.08, 46.23], 0.026, C.ink, 0.023, lime)
  }
  // Turn the top of the west peg rail into a lit parade for the four castings.
  // S8/I is 900 mm wide. Leave the lower pick faces and branded cards intact.
  box(30.523, 1.006, 47.779, 0.333, 0.06, 2.39, C.inkL)
  box(30.354, 1.017, 47.779, 0.009, 0.025, 2.39, C.amber, 0, 0, 0, true)
  for (let i = 0; i < 4; i++) {
    const z = 46.91 + i * 0.573,
      [shape, body, accent] = RACERS[i]
    box(30.52, 1.042, z, 0.284, 0.012, 0.511, '#492971')
    shape(place(v3(30.52, 1.048, z), v3(0, 0, -1), UP, 0.73), body, accent)
  }
  // A fitted trophy and halo over the existing Radbug crawler. Keep the
  // burst inside the width of the gondola and let the launch logo read.
  box(ix, 1.609, 46.359, 0.77, 0.053, 0.314, C.inkL)
  box(ix, 1.644, 46.359, 0.746, 0.017, 0.312, C.amber, 0, 0, 0, true)
  puff(place(v3(ix, 1.655, 46.359), v3(-1, 0, 0), UP, 1.05), paint, 2)
  const halo = t => [ix + 0.372 * cos(t), 1.955 + 0.323 * sin(t), 46.538]
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    beam(halo(a), halo(a + PI / 8), 0.022, C.coral)
    if (i < 10 || i > 14)
      put(
        'spire',
        ix + 0.399 * cos(a),
        1.955 + 0.36 * sin(a),
        46.538,
        0.032,
        0.084,
        0.032,
        i % 2 ? C.yellow : C.cyanH,
        0,
        0,
        a - PI / 2,
        true,
      )
  }
  // Dirt Angel occupies the northern bay. Twin boxes, a freestanding prototype and a service rail.
  const wz = 48.402
  box(34.797, 1.771, wz, 0.382, 0.468, 1.265, '#261632')
  box(34.595, 2.012, wz, 0.038, 0.026, 1.28, C.pink, 0, 0, 0, true) // glowing pink header canopy valance
  box(34.595, 1.535, wz, 0.034, 0.02, 1.28, C.yellow, 0, 0, 0, true) // warm gold under-sign light strip
  // Faceted white-and-pink wing flourishes flanking the Dirt Angel sign (clear of the logo)
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z0 = wz + s * (0.455 + i * 0.045),
        y0 = 1.74 + i * 0.055
      face(
        [[34.602, y0, z0], [34.602, y0 + 0.044, z0], [34.602, y0 + 0.075, z0 + s * 0.11], [34.602, y0 + 0.022, z0 + s * 0.08]],
        C.white,
        '#ff94d4',
        C.cream,
      )
    }
  logo('Dirt Angel', 34.599, 1.772, wz, 0.829, 0.446, -PI / 2)
  for (const h of [0.306, 0.731, 1.12, 1.532]) {
    box(34.803, h, wz, 0.475, 0.051, 1.289, '#873062')
    box(34.565, h, wz, 0.012, 0.018, 1.272, '#ffcf53', 0, 0, 0, true)
  }
  // Crisp checkered pink-and-white display ramp under the freestanding Dirt Angel prototype
  for (let i = 0; i < 6; i++) box(34.73, 1.148, wz - 0.275 + i * 0.11, 0.28, 0.012, 0.105, i % 2 ? C.pink : C.white)
  for (const s of [-1, 1]) {
    const z = wz + s * 0.303
    box(34.824, 0.925, z, 0.29, 0.318, 0.566, s === 1 ? '#bc1675' : '#813e91')
    box(34.672, 0.917, z, 0.019, 0.249, 0.524, C.ink)
    logo('Dirt Angel', 34.661, 0.937, z + 0.132, 0.246, 0.133, -PI / 2)
    const K = place(v3(34.622, 0.813, z - 0.112), v3(0, 0, -1), UP, 0.6)
    K('round', 0, 0.105, 0, 0.376, 0.108, 0.122, s === 1 ? C.pink : C.coral)
    K('round', -0.016, 0.204, 0, 0.148, 0.16, 0.143, s === 1 ? C.white : C.mint)
    for (const t of [-1, 1]) {
      rod(K.point(0.129 * t, 0.064, 0), K.point(0.129 * t, 0.064, 0.105), 0.043, C.ink, 0.042, C.pink)
      K('box', t * 0.119, 0.17, 0, 0.083, 0.026, 0.123, C.cream, false, 0, 0, t * 0.36)
    }
    box(34.824, 0.524, wz + s * 0.426, 0.246, 0.29, 0.331, '#501c50')
  }
  for (const s of [-1, 1])
    for (const dy of [-0.068, 0.072]) {
      const z = wz + 0.432 + s * 0.074
      rod([34.695, 0.521 + dy, z], [34.631, 0.521 + dy, z], 0.056, C.ink)
      rod([34.631, 0.521 + dy, z], [34.625, 0.521 + dy, z], 0.032, C.silver)
    }
  for (let i = 0; i < 5; i++) box(34.666, 0.524, wz - 0.514 + i * 0.045, 0.051, 0.214, 0.03, C.orangeH)
  rod([34.986, 0.639, wz], [34.585, 0.639, wz], 0.011, C.silver)
  angel(place(v3(34.72, 1.155, wz), norm(v3(-0.43, 0, -0.903)), UP, 0.879), paint)
}
