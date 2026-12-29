// The goo works along the left wall: cast bays between iron hoops, windows full of bright goo, a boiler on top of the first bays, and everything a small crew needs to keep it from leaking. It leaks anyway.
import {Set3} from '../../../style/pbr/kit.mjs'
import {IRON, DARK_IRON, COPPER, GOO, GOO_TANK, FOAM, SLOT, GOLD, SOOT, PANE, AMBER} from './looks.mjs'
import {T, PI, TAU, dice, block, slab, turned, tube, ring, bubble, join, put, aim, drip, sagging, smear, bolt, rivet, band, flange, pipe, rounded, roundRect, chain, portLamp, dial, splat, steam} from './parts.mjs'
export const ready = true
/** Hoops stand here, every 1.94 m. Between them lie the bays. */
export const HOOPS = Array.from({length: 9}, (_, i) => -0.65 - 1.94 * i)
const PORTS = [-1.6, -3.55, -5.15, -6.96, -9.2, -10.86, -12.9, -14.8],
  EAST = [0, PI / 2, 0], // turns a shape that looks at +z so that it looks over the walkway. Its own +x then runs away from the guest
  LEAN = 0.2 // how far the windows lean back
/** The outline of the works from the side, `o` meters outside of the skin. */
const outline = o => [[-3.72 + o, 0], [-3.72 + o, 0.78], [-3.74 + o, 1.0], [-3.79 + o, 1.24], [-3.88 + o * 0.92, 1.44 + o * 0.3], [-4.0 + o * 0.6, 1.57 + o * 0.7], [-4.16 + o * 0.2, 1.62 + o], [-4.6, 1.63 + o], [-7.4, 1.63 + o]]
const low = o => [[-3.72 + o, 0], [-3.72 + o, 0.78], [-3.74 + o, 0.96], [-3.8 + o, 1.06], [-3.92 + o, 1.12 + o * 0.6], [-7.4, 1.12 + o * 0.6]]
const hoop = (out, inn, wide, form = outline) => slab([...form(out), ...form(inn).reverse()], wide, 0.012)

export function build() {
  const s = new Set3('tank'), d = dice(3), east = (x, y, z, more = {}) => ({at: [x, y, z], turn: EAST, ...more})
  const iron = (g, o) => s.add('enamel', g, {...IRON, smooth: 40, ...o}), dark = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), gold = (g, o) => s.add('brass', g, {...GOLD, smooth: 40, ...o})
  const rivets = [], studs = (x, y, from, to, n, r = 0.012) => { for (let i = 0; i < n; i++) rivets.push(put(rivet(r), [x, y, from + ((to - from) * i) / Math.max(1, n - 1)], [0, 0, -PI / 2])) }

  // ---- the body of each bay
  for (let i = 0; i < 8; i++) {
    const a = HOOPS[i] - 0.08, b = HOOPS[i + 1] + 0.08, mid = (a + b) / 2, L = a - b, glop = i === 5, first = i === 0, top = glop ? 1.12 : 1.5
    // plinth: a cast block with a toe board, a rolled ledge and a sill that carries the window
    iron(slab([[-3.8, 0.12], [-3.76, 0.16], [-3.76, 0.66], [-3.8, 0.72], [-7.4, 0.72], [-7.4, 0.12]].reverse(), L, 0.01), {at: [0, 0, b]})
    dark(block(0.16, 0.12, L, 0.02), {at: [-3.8, 0.06, mid]})
    copper(tube([[-3.735, 0.135, a], [-3.735, 0.135, b]], 0.02, {n: 6, straight: true}))
    dark(slab([[-3.92, 0.7], [-3.7, 0.7], [-3.685, 0.715], [-3.685, 0.775], [-3.74, 0.835], [-3.92, 0.835]].reverse(), L, 0.008), {at: [0, 0, b]})
    studs(-3.683, 0.745, a - 0.07, b + 0.07, 7)
    if (glop) {
      // Quiver Glop stands here: a low bay with a slatted air grille instead of a window
      iron(slab([[-3.86, 0.8], [-3.8, 0.8], [-3.8, 1.0], [-3.9, 1.1], [-7.4, 1.1], [-7.4, 0.8]].reverse(), L, 0.01), {at: [0, 0, b]})
      for (let k = 0; k < 6; k++) copper(block(0.045, 0.16, 0.13, 0.012), {at: [-3.79, 0.93, mid + (k - 2.5) * 0.22], turn: [0, 0, 0.12]})
    } else if (first) {
      // the first bay is one big cast cover, bulged by the pressure behind it
      iron(slab([[-3.9, 0.8], [-3.75, 0.8], [-3.71, 0.92], [-3.72, 1.12], [-3.79, 1.32], [-3.9, 1.48], [-4.05, 1.57], [-7.4, 1.6], [-7.4, 0.8]].reverse(), L, 0.02), {at: [0, 0, b], smooth: 40})
    } else {
      // window: copper frame, black seal, thick glass, goo behind with bubbles that crowd at the bottom
      const w = L - 0.12, h = 0.6, at = [-3.835, 1.15, mid], turn = [0, PI / 2, 0], tip = new T.Matrix4().makeTranslation(...at).multiply(new T.Matrix4().makeRotationZ(LEAN)).multiply(new T.Matrix4().makeRotationY(PI / 2)), f = {matrix: tip}
      const hole = (x, y, r) => roundRect(x, y, r).reverse()
      copper(slab(roundRect(w, h, 0.15), 0.07, 0.016, {holes: [hole(w - 0.15, h - 0.15, 0.1)]}), {...f, smooth: 40})
      s.add('enamel', slab(roundRect(w - 0.12, h - 0.12, 0.11), 0.05, 0.01, {holes: [hole(w - 0.21, h - 0.21, 0.08)]}), {at: [0, 0, 0.012], ...f, ...SOOT})
      s.add('glass', slab(roundRect(w - 0.18, h - 0.18, 0.08), 0.014, 0.004), {at: [0, 0, 0.03], ...f, ...PANE})
      const g = new T.PlaneGeometry(w - 0.1, h - 0.1, 14, 5), P = g.attributes.position
      for (let k = 0; k < P.count; k++) { const [x, y] = [P.getX(k), P.getY(k)]; P.setZ(k, -0.05 + 0.028 * Math.sin(x * 9 + i * 3 + y * 5) + 0.02 * Math.sin(y * 17 + x * 4 + i) - 0.03 * (y / h)) }
      s.add('ooze', g, {...f, ...GOO_TANK})
      const foam = []
      for (let k = 0; k < 13; k++) { const q = d(0.014, 0.052) * (k < 4 ? 1.25 : 1), low = d() ** 2.2; foam.push(put(bubble(q), [d(-0.46, 0.46) * (w - 0.25), -h / 2 + 0.1 + q * 0.6 + low * 0.3, -0.02 - q * 0.2])) }
      for (const x of [d(-0.6, -0.3), d(0.2, 0.6)]) foam.push(put(drip(d(0.16, 0.34), d(0.022, 0.034), {n: 7, wide: 2.6}), [x, h / 2 - 0.08, -0.015]))
      s.add('ooze', join(foam), {...f, ...FOAM})
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) gold(bolt(0.016), {matrix: tip.clone().multiply(aim([sx * (w / 2 - 0.055), sy * (h / 2 - 0.055), 0.07], [0, 0, 1]))})
      // a lip under the roof, rounded, so that the top never shows a bare edge
      iron(slab([[-3.98, 1.4], [-3.87, 1.42], [-3.9, 1.52], [-4.0, 1.6], [-4.14, 1.64], [-4.3, 1.64], [-4.3, 1.5]].reverse(), L, 0.012), {at: [0, 0, b], smooth: 40})
      dark(block(0.24, 0.05, L, 0.012), {at: [-4.24, 1.65, mid]})
    }
    // ---- what the crew has bolted to the plinth
    const port = PORTS[i]
    iron(slab(roundRect(0.52, 0.5, 0.1), 0.026, 0.008), {...east(-3.768, 0.42, port), a: '#3a5f58'})
    portLamp(s, 0.125, new T.Matrix4().makeTranslation(-3.745, 0.42, port).multiply(new T.Matrix4().makeRotationY(PI / 2)))
    for (const e of [-1, 1]) {
      const from = e < 0 ? b : port + 0.3, to = e < 0 ? port - 0.3 : a, wide = to - from - 0.08, z = (from + to) / 2
      if (wide < 0.24) continue
      const kind = (i * 2 + (e + 1) / 2) % 4
      copper(slab(roundRect(wide, 0.44, 0.06), 0.022, 0.007, {holes: [roundRect(wide - 0.07, 0.37, 0.04).reverse()]}), {...east(-3.768, 0.42, z), smooth: 40})
      if (kind === 0) for (let k = 0; k < 5; k++) dark(block(0.03, 0.035, wide - 0.09, 0.008), {at: [-3.752, 0.29 + k * 0.066, z], turn: [0, 0, -0.45]}) // vent
      else if (kind === 1) { // hatch with a hinge and a handle worn bright
        iron(slab(roundRect(wide - 0.1, 0.34, 0.03), 0.024, 0.008), {...east(-3.766, 0.42, z)})
        gold(tube(rounded([[-3.742, 0.36, z - wide * 0.28], [-3.7, 0.36, z - wide * 0.28], [-3.7, 0.5, z - wide * 0.28], [-3.742, 0.5, z - wide * 0.28]], 0.02), 0.009, {n: 6, straight: true}))
        for (const y of [0.32, 0.52]) dark(block(0.03, 0.05, 0.07, 0.008), {at: [-3.742, y, z + wide * 0.36]})
      } else if (kind === 2) { // two drawers for tools
        for (const y of [0.33, 0.51]) { iron(slab(roundRect(wide - 0.1, 0.15, 0.02), 0.03, 0.008), {...east(-3.766, y, z), a: '#3a5f58'}); gold(block(0.026, 0.022, 0.13, 0.008), {at: [-3.728, y, z]}) }
      } else { // small pipes that come out and go in again
        for (const k of [-1, 0, 1]) copper(tube(rounded([[-3.8, 0.27, z + k * 0.09], [-3.715, 0.27, z + k * 0.09], [-3.715, 0.57, z + k * 0.09], [-3.8, 0.57, z + k * 0.09]], 0.05), 0.022, {n: 7, straight: true}))
        dark(block(0.03, 0.045, wide - 0.1, 0.01), {at: [-3.708, 0.42, z]})
      }
    }
  }
  // goo jammed in the vents and over a ledge
  for (const [z, w, l, k, y] of [[-3.05, 0.3, 0.42, 5, 0.66], [-6.0, 0.55, 0.6, 7, 0.84], [-7.95, 0.4, 0.5, 9, 0.84], [-13.7, 0.5, 0.6, 3, 0.84]]) s.add('ooze', smear(w, l, 0.035, k, {gap: 0.16, drop: 0.024}), {...east(-3.7, y, z), ...GOO})

  // ---- hoops: a broad copper band with an iron one on top, following the outline
  HOOPS.forEach((z, i) => {
    const form = i === 5 || i === 6 ? low : outline, top = form === low
    copper(hoop(0.035, -0.14, 0.22, form), {at: [0, 0, z - 0.11], smooth: 40})
    dark(hoop(0.066, 0.0, 0.13, form), {at: [0, 0, z - 0.065], smooth: 40})
    for (const [x, y, a] of top ? [[-3.654, 0.25, 0], [-3.654, 0.6, 0], [-3.68, 0.94, 0.1]] : [[-3.654, 0.25, 0], [-3.654, 0.6, 0], [-3.682, 1.03, 0.16], [-3.742, 1.28, 0.3], [-3.87, 1.52, 0.8]]) gold(bolt(0.02), {matrix: aim([x, y, z], [Math.cos(a), Math.sin(a), 0])})
    dark(block(0.13, 0.13, 0.28, 0.025), {at: [-3.7, 0.065, z]}) // foot
  })
  // open channel behind the roof lip, where falls and drool land
  for (const [a, b, y] of [[-2.7, -10.3, 1.5], [-12.3, -16.2, 1.5]]) {
    const g = new T.PlaneGeometry(2.6, a - b, 6, Math.round((a - b) * 2.5)), P = g.attributes.position
    for (let k = 0; k < P.count; k++) P.setZ(k, 0.03 * Math.sin(P.getX(k) * 7) * Math.cos(P.getY(k) * 5) + 0.02 * Math.sin(P.getY(k) * 11))
    s.add('ooze', g, {at: [-5.6, y, (a + b) / 2], turn: [-PI / 2, 0, 0], ...GOO_TANK})
    iron(block(0.5, 0.14, a - b, 0.03), {at: [-7.1, 1.58, (a + b) / 2]})
  }
  // ---- on the roof, one thing for each bay
  const rail = (z0, z1, r = 0.034) => {
    copper(tube(rounded([[-4.02, 1.62, z0], [-4.02, 1.84, z0], [-4.02, 1.84, z1], [-4.02, 1.62, z1]], 0.1), r, {n: 9, straight: true}))
    for (const z of [z0, z1]) copper(flange(r, {n: 12, bolts: 5, wide: 0.03, out: 0.03}), {at: [-4.02, 1.67, z]})
    for (const t of [0.3, 0.7]) gold(band(r, 0.06, 0.01, 12), {matrix: aim([-4.02, 1.84, z0 + (z1 - z0) * t], [0, 0, 1])})
  }
  rail(-5.75, -6.3)
  rail(-6.75, -8.1)
  rail(-8.75, -9.95)
  rail(-14.5, -15.9)
  for (const z of [-12.75, -13.45]) { // filler caps
    dark(turned([[0.17, 0], [0.17, 0.05], [0.14, 0.07], [0.14, 0.11], [0.155, 0.12], [0.15, 0.17], [0.09, 0.2], [0, 0.205]], 16), {at: [-4.3, 1.66, z], smooth: 40})
    gold(ring(0.045, 0.011, {n: 12, m: 6}), {at: [-4.3, 1.9, z]})
  }
  // glass box that shows the pressure, with a bulb in its lid
  iron(block(0.3, 0.07, 0.5, 0.02), {at: [-4.2, 1.69, -4.0]})
  // ---- warning boards under the first windows, and the plate with the mark of the house
  for (const [z, w] of [[-3.98, 0.86], [-7.75, 0.7]]) {
    s.add('enamel', block(0.02, 0.15, w, 0.006), {at: [-3.672, 0.8, z], turn: [0, 0, 0.0], ...AMBER, a: '#eea022'})
    for (let k = 0; k < Math.round(w / 0.17); k++) { const x = w / 2 - 0.05 - k * 0.17; s.add('enamel', slab([[-0.075, -0.07], [0.01, -0.07], [0.075, 0.07], [-0.01, 0.07]], 0.006, 0.001), {...east(-3.664, 0.8, z + x - 0.04), ...SOOT}) }
    for (const e of [-1, 1]) gold(bolt(0.012), {matrix: aim([-3.662, 0.8, z + e * (w / 2 - 0.025)], [1, 0, 0])})
  }
  const plate = new T.Matrix4().makeTranslation(-3.71, 0.98, -2.2).multiply(new T.Matrix4().makeRotationY(PI / 2)), P6 = r => Array.from({length: 6}, (_, k) => [r * Math.cos((k * PI) / 3), r * 0.98 * Math.sin((k * PI) / 3)])
  dark(slab(P6(0.25), 0.03, 0.008), {matrix: plate})
  s.add('enamel', slab(P6(0.228), 0.03, 0.008), {at: [0, 0, 0.012], matrix: plate, ...AMBER, a: '#eea022'})
  s.add('enamel', splat(0.27, 0.014), {at: [0, 0, 0.038], matrix: plate, ...SOOT})
  for (let k = 0; k < 6; k++) gold(bolt(0.013), {matrix: plate.clone().multiply(aim([0.19 * Math.cos((k * PI) / 3), 0.186 * Math.sin((k * PI) / 3), 0.042], [0, 0, 1]))})

  // ---- the boiler on top of the first bays
  const loaf = (w, h, r = 0.32) => { const p = roundRect(w, h, r, 5); return p.map(([x, y]) => [x, y < 0 ? Math.max(y, -h / 2) : y]) }
  const B = [-4.72, 2.08]
  iron(slab(loaf(1.3, 0.8), 3.0, 0.04), {at: [B[0], B[1], -3.2], smooth: 40})
  for (const [z, w] of [[-0.35, 0.14], [-1.62, 0.12], [-2.5, 0.12], [-3.18, 0.2]]) {
    copper(slab(loaf(1.4, 0.9, 0.36), w, 0.016), {at: [B[0], B[1], z - w / 2], smooth: 40})
    dark(slab(loaf(1.44, 0.94, 0.37), w * 0.5, 0.012), {at: [B[0], B[1], z - w / 4], smooth: 40})
    for (const y of [1.9, 2.26]) gold(bolt(0.018), {matrix: aim([B[0] + 0.722, y, z], [1, 0, 0])})
    dark(block(1.0, 0.12, w * 1.3, 0.02), {at: [B[0], 1.66, z]})
  }
  for (const [z, w] of [[-0.98, 0.94], [-2.06, 0.62]]) {
    const f = east(-4.075, 2.03, z)
    copper(slab(roundRect(w, 0.46, 0.13), 0.05, 0.014, {holes: [roundRect(w - 0.12, 0.34, 0.09).reverse()]}), {...f, smooth: 40})
    s.add('ooze', slab(roundRect(w - 0.06, 0.4, 0.1), 0.02, 0.005), {...f, ...GOO_TANK})
    s.add('glass', slab(roundRect(w - 0.1, 0.36, 0.09), 0.012, 0.003), {...f, at: [-4.045, 2.03, z], ...PANE})
    const foam = []
    for (let k = 0; k < 9; k++) { const q = d(0.014, 0.05); foam.push(put(bubble(q), [d(-0.4, 0.4) * w, -0.15 + q + d(0, 0.09), 0.012])) }
    foam.push(put(drip(0.24, 0.032, {n: 7, wide: 2.4}), [0.1 * w, 0.18, 0.012]))
    s.add('ooze', join(foam), {...f, ...FOAM})
  }
  for (const z of [-0.62, -0.98, -1.34]) { // three lamps in the shoulder of the boiler
    const m = aim([-4.17, 2.38, z], [0.75, 0.66, 0])
    copper(turned([[0.07, -0.02], [0.082, 0.0], [0.08, 0.028], [0.058, 0.034], [0.054, 0.015]], 14), {matrix: m})
    s.add('lamp', turned([[0.056, 0.014], [0.04, 0.03], [0, 0.038]], 12), {matrix: m, ...SLOT, smooth: 60})
  }
  for (const z of [-2.68, -2.85, -3.02]) { // and three more by the wheel
    const m = aim([-4.13, 2.36, z], [0.75, 0.66, 0])
    copper(turned([[0.05, -0.02], [0.06, 0.0], [0.058, 0.024], [0.042, 0.03], [0.038, 0.012]], 12), {matrix: m})
    s.add('lamp', turned([[0.04, 0.012], [0.028, 0.026], [0, 0.032]], 10), {matrix: m, ...SLOT, smooth: 60})
  }
  // domed end with the hand wheel
  iron(turned([[0.4, 0], [0.4, 0.06], [0.34, 0.12], [0.2, 0.17], [0, 0.19]], 22), {matrix: aim([B[0], B[1], -3.19], [0, 0, -1]), smooth: 40})
  const hub = [-3.77, 1.93, -3.0], look = [0.86, 0.06, 0.5], back = hub.map((v, k) => v - look[k] * 0.42)
  dark(tube([back, hub], 0.075, {n: 12, straight: true}), {smooth: 40})
  copper(flange(0.075, {n: 16, bolts: 6, wide: 0.05, out: 0.05}), {matrix: aim(back.map((v, k) => v + look[k] * 0.2), look)})
  const wheel = s.part('tank wheel', hub), W = {into: 'tank wheel'}, RED = {a: '#a8301c', b: '#3a1410', c: '#7a1c12', wear: 0.6}
  wheel.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...look).normalize())
  s.add('enamel', join([put(ring(0.18, 0.02, {n: 24, m: 7}), [0, 0, 0.05]), ...Array.from({length: 5}, (_, k) => put(tube([[0, 0.03, 0.03], [0, 0.1, 0.036], [0, 0.175, 0.05]], t => 0.015 - 0.004 * t, {n: 7, steps: 4}), [0, 0, 0], [0, 0, (k / 5) * TAU])), put(turned([[0.045, 0], [0.045, 0.05], [0.03, 0.062]], 12), [0, 0, 0], [PI / 2, 0, 0])]), {...W, ...RED, smooth: 40})
  s.add('brass', bolt(0.024), {...W, at: [0, 0, 0.055], turn: [PI / 2, 0, 0], ...GOLD, smooth: 40})

  // ---- pipes: one climbs the front of the first bay, two come out of the rock above the boiler
  pipe(s, rounded([[-3.74, 0.1, -1.98], [-3.74, 1.42, -1.98], [-3.84, 1.72, -1.98], [-4.25, 1.98, -1.98]], 0.1), 0.055, COPPER, {material: 'brass', bands: [0.3], flanges: [0.08, 0.6], n: 12, wide: 0.08})
  const OLD_COPPER = {...COPPER, a: '#6e4630'}
  pipe(s, rounded([[-7.3, 3.74, -1.2], [-4.6, 3.7, -2.3], [-4.6, 2.95, -2.48], [-7.3, 2.9, -1.5]], 0.2, 5), 0.1, OLD_COPPER, {material: 'brass', bands: [0.36, 0.63], flanges: [0.41, 0.58], n: 14, wide: 0.1})
  pipe(s, rounded([[-4.62, 2.4, -2.66], [-4.62, 2.84, -2.66], [-5.02, 2.84, -2.0], [-5.02, 2.4, -2.0]], 0.17, 5), 0.075, COPPER, {material: 'brass', bands: [0.24, 0.5], flanges: [0.06, 0.94], n: 14, wide: 0.09})
  pipe(s, rounded([[-4.45, 2.42, -0.75], [-4.45, 2.86, -0.75], [-4.45, 2.86, -1.5], [-4.45, 2.42, -1.5]], 0.2, 5), 0.075, COPPER, {material: 'brass', bands: [0.5], flanges: [0.08, 0.92], n: 12, wide: 0.08})
  s.add('ooze', drip(0.34, 0.036, {wide: 2}), {at: [-4.95, 2.88, -2.35], ...GOO})
  s.add('ooze', smear(0.5, 0.42, 0.05, 11, {gap: 0.17}), {at: [-4.02, 2.42, -2.15], turn: EAST, ...GOO})
  // ---- high on the rock behind the boiler: two more tanks in copper frames, and the long lamp of the night crew over them
  for (const z of [-2.5, -3.62]) {
    copper(slab(roundRect(1.02, 1.5, 0.16, 3), 0.12, 0.02, {holes: [roundRect(0.84, 1.32, 0.1, 3).reverse()]}), {at: [-6.86, 3.0, z], turn: EAST})
    s.add('ooze', slab(roundRect(0.9, 1.38, 0.12, 3), 0.05, 0.01), {at: [-6.84, 3.0, z], turn: EAST, ...GOO_TANK})
    for (const u of [-0.45, 0.45]) for (const y of [-0.62, 0, 0.62]) gold(bolt(0.024), {matrix: aim([-6.73, 3.0 + y, z + u], [1, 0, 0])})
  }
  dark(block(0.12, 0.2, 3.3, 0.03), {at: [-6.86, 4.08, -2.95]})
  s.add('lamp', block(0.06, 0.075, 3.1, 0.02), {at: [-6.78, 4.08, -2.95], a: '#d8e020', c: '#f8ff9a', k: [1.7, 0, 0, 1], smooth: 40})
  for (const z of [-1.5, -2.95, -4.4]) copper(block(0.16, 0.26, 0.1, 0.02), {at: [-6.83, 4.08, z]})
  // ---- the dial on its bracket
  dark(block(0.14, 0.34, 0.12, 0.025), {at: [-4.16, 1.76, -5.3], turn: [0, 0.6, 0]})
  dial(s, 0.21, [-4.02, 2.12, -5.18], [0, 0.6, 0], {name: 'tank hand', angle: 0.7, deep: 0.2})
  gold(tube(rounded([[-4.16, 1.9, -5.36], [-4.3, 2.0, -5.5], [-4.3, 1.62, -5.7]], 0.08), 0.016, {n: 7, straight: true}))
  s.add('steel', join(rivets), {...DARK_IRON, a: '#8a8078', smooth: 40})
  // a run that clings to the skin beside the hoop, and a chain with a tag
  s.add('ooze', tube([[-3.96, 1.53, -6.6], [-3.88, 1.42, -6.6], [-3.79, 1.24, -6.61], [-3.745, 1.04, -6.6], [-3.725, 0.86, -6.61], [-3.72, 0.8, -6.61]], t => 0.036 - 0.024 * Math.sin(Math.min(1, t * 1.2) * PI * 0.8) + 0.02 * Math.exp(-(((t - 0.9) / 0.09) ** 2)), {n: 9, steps: 22}), GOO)
  dark(chain([-4.02, 1.8, -9.0], [-4.02, 1.8, -9.7], 0.12, 0.055))
  // two joints that never closed
  const clouds = [steam([-4.5, 2.62, -2.35], 1.0, 1.7, 0.55), steam([-5.1, 2.5, -2.05], 0.8, 1.3, 0.35)].map(m => s.own(m))
  const hand = s.group.getObjectByName('tank hand')
  return {
    group: s.finish(),
    tick: t => {
      for (const m of clouds) m.material.uniforms.uTime.value = t
      wheel.children.forEach(m => (m.rotation.z = 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.13)))
      hand.children.forEach(m => (m.rotation.z = -0.7 + 0.05 * Math.sin(t * 7) * Math.sin(t * 1.3)))
    },
  }
}
