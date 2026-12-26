// The coaches of the Night Circuit in crimson and amber. One stands on the girder in the drawing; in the park they ride on the three trains.
import * as THREE from 'three'
import {Set3} from '../../style/pbr/kit.mjs'
import {T, block, slab, tube, turned, ball, star, rivet, railY, BEAM, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, CRIMSON, AMBER, IRON, DARK, TEAL, PANE, GLOW} from './looks.mjs'
export const ready = true
const {sin, cos, abs, sign, sqrt, max} = Math, L = 3.12, STRAIGHT = 2.25, MID = 1.66
/** The hull: how wide and high it is at x, and the point on it at angle a (0 is the side, a quarter turn is the top). */
const swell = x => sqrt(max(0.0, 1 - (max(0, abs(x) - STRAIGHT) / (L - STRAIGHT + 0.12)) ** 2.4))
const skin = (x, a, o = 0) => { const k = 0.34 + 0.66 * swell(x), c = cos(a), s = sin(a), q = 0.62; return [x, MID + (1.38 + o) * k * sign(s) * abs(s) ** q, (1.53 + o) * k * sign(c) * abs(c) ** q] }
const strip = (x0, x1, a0, a1, nu, nv) => { const pos = [], P = (i, j) => skin(x0 + ((x1 - x0) * i) / nu, a0 + ((a1 - a0) * j) / nv)
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)) }
const arch = (w, y0, spring, n = 12) => [[w, y0], ...Array.from({length: n + 1}, (_, i) => [w * cos((i / n) * PI), spring + w * 0.98 * sin((i / n) * PI)]), [-w, y0]]

/** One coach, nose along +x, the rail at y 0. Two kinds: crimson, or amber above with ribs like a shell. */
function coach(s, amber) {
  const top = amber ? {...AMBER, a: '#b8601a'} : CRIMSON, LOW = 0.27 // where the band between crimson and roof begins, as an angle
  for (const [a0, a1, look, n] of [[-PI / 2, -0.16, CRIMSON, 7], [-0.16, LOW, {...AMBER, a: '#9c5c1c'}, 2], [LOW, 1.2, top, 6], [1.2, PI - 1.2, {...IRON, a: '#6c6058'}, 4], [PI - 1.2, PI - LOW, top, 6], [PI - LOW, PI + 0.16, {...AMBER, a: '#9c5c1c'}, 2], [PI + 0.16, PI * 1.5, CRIMSON, 7]]) s.add('enamel', strip(-L, L, a0, a1, 22, n), {smooth: 50, ...look, coat: 0.35})
  const line = (a, r = 0.035, look = RICH) => s.add('brass', tube(Array.from({length: 21}, (_, i) => skin(-L + (i / 20) * 2 * L, a, 0.01)), r, {n: 5}), {smooth: 50, ...look})
  for (const a of [-0.16, LOW]) (line(a), line(PI - a)); for (const a of [1.2, PI - 1.2]) line(a, 0.03, OLD_GOLD)
  if (amber) for (let i = 1; i < 12; i++) { const x = -L + (i / 12) * 2 * L; if (abs(x) < 0.5) continue; for (const q of [0, 1]) s.add('brass', tube(Array.from({length: 7}, (_, k) => { const a = LOW + (k / 6) * (1.2 - LOW); return skin(x, q ? PI - a : a, 0.008) }), 0.026, {n: 4}), {smooth: 50, ...OLD_GOLD}) }
  // rings on both ends, buffers, coupling
  for (const e of [-1, 1]) { const x = e * (L - 0.02)
    s.add('brass', turned([[0.3, 0], [0.62, 0.0], [0.72, 0.08], [0.62, 0.17], [0.3, 0.14]], 26).rotateZ(-e * PI / 2), {at: [x - e * 0.05, MID, 0], smooth: 40, ...GOLD}); s.add('enamel', turned([[0.36, 0.1], [0, 0.12]], 24).rotateZ(-e * PI / 2), {at: [x - e * 0.05, MID, 0], ...DARK})
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.add('brass', ball(0.045, 1), {at: [x + e * 0.1, MID + 0.54 * sin(a), 0.54 * cos(a)], ...RICH}) }
    s.add('brass', tube(Array.from({length: 25}, (_, i) => skin(e * 2.5, (i / 24) * TAU, 0.012)), 0.06, {n: 5}), {smooth: 50, ...GOLD}) }
  for (const z of [-1, 1]) {
    const face = (m, g, x, y, d, o) => s.add(m, z > 0 ? g : g.rotateY(PI), {at: [x, y, z * d], ...o})
    for (const x of [-1.6, 1.6]) { // the great windows with riders behind the glass
      const out = arch(0.7, 1.26, 1.82)
      face('lamp', new T.ShapeGeometry(new T.Shape(out.map(p => new T.Vector2(...p)))), x, 0, 1.55, {...PANE, a: '#a8480c', c: '#e88c28'})
      face('brass', slab(arch(0.82, 1.14, 1.82), 0.17, 0.03, {holes: [out.slice().reverse()]}), x, 0, 1.5, {...GOLD}); face('enamel', slab(arch(0.7, 1.26, 1.82), 0.1, 0.01, {holes: [arch(0.64, 1.32, 1.82).reverse()]}), x, 0, 1.53, DARK)
      for (const [u, k] of [[-0.3, 0.9], [0.26, 1.05]]) { const X = x + u; s.add('enamel', turned([[0, -0.03], [0.17 * k, 0], [0.19 * k, 0.12], [0.1 * k, 0.26], [0, 0.27]], 9).scale(1, 1, 0.16), {at: [X, 1.3, z * 1.575], ...DARK}); s.add('enamel', ball(0.145 * k, 2).scale(1, 0.92, 0.16), {at: [X, 1.62, z * 1.575], ...DARK}); for (const e of [-1, 1]) { s.add('enamel', tube([[X + e * 0.05, 1.72, z * 1.575], [X + e * 0.1, 1.86, z * 1.575], [X + e * 0.17, 1.9, z * 1.575]], 0.014, {n: 4}), DARK); s.add('enamel', ball(0.028, 1), {at: [X + e * 0.17, 1.9, z * 1.575], ...DARK}) } }
      s.add('brass', slab([[-0.09, 0], [0.09, 0], [0.12, 0.14], [0, 0.22], [-0.12, 0.14]], 0.07, 0.015), {at: [x, 2.58, z * 1.56 - 0.035], ...RICH})
    }
    // the doorway: its frame stays, the leaves are their own meshes
    face('lamp', new T.ShapeGeometry(new T.Shape(arch(0.74, 1.05, 1.36).map(p => new T.Vector2(...p)))), 0, 0, 1.548, {...PANE, a: '#a04410', c: '#e08828'})
    face('brass', slab(arch(0.86, 0.2, 1.36), 0.16, 0.03, {holes: [arch(0.765, 0.27, 1.36).reverse()]}), 0, 0, 1.5, GOLD); s.add('brass', block(1.9, 0.09, 0.34, 0.02), {at: [0, 0.2, z * 1.6], ...OLD_GOLD}); s.add('brass', slab([[-0.09, 0], [0.09, 0], [0.12, 0.14], [0, 0.22], [-0.12, 0.14]], 0.07, 0.015), {at: [0, 2.16, z * 1.62 - 0.035], ...RICH})
    // handrails, brass skids over the wheels
    for (const x of [-1.75, 1.75]) { s.add('brass', tube([[x - 0.75, 0.88, z * 1.6], [x + 0.75, 0.88, z * 1.6]], 0.035, {n: 6, straight: true}), {smooth: 40, ...RICH}); for (const u of [-0.75, 0, 0.75]) s.add('brass', ball(0.065, 1), {at: [x + u, 0.88, z * 1.59], ...RICH}); s.add('enamel', block(1.25, 0.3, 0.28, 0.1), {at: [x, 0.32, z * 1.42], smooth: 30, ...AMBER, a: '#c08434', b: '#6c3c14', c: '#8c5420', wear: 0.3, rough: 0.45}) }
    for (let i = 0; i < 9; i++) s.add('brass', rivet(0.035), {at: [-2 + i * 0.5, 0.56, z * 1.5], turn: [0, z > 0 ? 0 : PI, 0], ...OLD_GOLD})
  }
  // roof: a long ridge plate, vents, two chimneys
  s.add('steel', block(4.4, 0.12, 0.9, 0.04), {at: [0, 3.06, 0], ...IRON, a: '#74685c'}); for (const x of [-1.5, 0.3]) s.add('brass', block(x < 0 ? 1.1 : 0.5, 0.14, 0.5, 0.06), {at: [x, 3.16, 0], smooth: 30, ...GOLD})
  for (const [x, h] of [[1.15, 0.5], [1.85, 0.62]]) s.add('brass', turned([[0.24, 0], [0.24, 0.08], [0.18, 0.12], [0.18, h - 0.14], [0.25, h - 0.1], [0.25, h], [0.17, h], [0.16, h - 0.1], [0, h - 0.1]], 16), {at: [x, 3.08, 0], smooth: 30, ...GOLD})
  // beneath: bogies with wheels on the rail
  s.add('steel', block(4.6, 0.2, 1.7, 0.04), {at: [0, 0.24, 0], ...IRON, a: '#3c3444'}); for (const x of [-1.75, 1.75]) { s.add('paintedWood', block(1.1, 0.2, 1.9, 0.04), {at: [x, 0.13, 0], ...TEAL}); for (const u of [-0.32, 0.32]) for (const z of [-1, 1]) s.add('steel', turned([[0.16, -0.07], [0.2, -0.05], [0.2, 0.05], [0.16, 0.07], [0, 0.07]], 14).rotateX(z * PI / 2), {at: [x + u, 0.17, z * 0.98], ...IRON}) }
}
/** One leaf of the door, from its closing edge at 0 to 0.76 on the side e: a crimson panel with half a star, teal and gold rays over the glass. */
function leafOf(e, z) {
  const s = new Set3('door'), at = [0, 0, z * 1.575], X = e * z, put = (pts, d, look, off = 0, holes) => { const g = slab(X > 0 ? pts : pts.map(([x, y]) => [-x, y]).reverse(), d, 0.006, holes ? {holes: holes.map(h => (X > 0 ? h : h.map(([x, y]) => [-x, y]).reverse()))} : {}); s.add('enamel', (z > 0 ? g.translate(0, 0, off) : g.translate(0, 0, off).rotateY(PI)), {at, ...look}) }
  const Q = (w, y0, k = 10) => Array.from({length: k + 1}, (_, i) => [w * cos((i / k) * (PI / 2)), y0 + 0.75 * (w / 0.76) * sin((i / k) * (PI / 2))]), brass = {...RICH, b: '#7c4818', wear: 0.2}
  put([[0.004, 0.27], [0.76, 0.27], ...Q(0.76, 1.36)].map(p => [max(0.004, p[0]), p[1]]), 0.04, CRIMSON, 0, [[[0.075, 1.12], [0.075, 1.99], ...Q(0.66, 1.36).reverse().slice(1), [0.66, 1.12]]])
  put([[0.06, 0.34], [0.69, 0.34], [0.69, 0.97], [0.06, 0.97]], 0.02, {...CRIMSON, a: '#74102a'}, 0.03); put([[0.004, 1.02], [0.76, 1.02], [0.76, 1.09], [0.004, 1.09]], 0.03, brass, 0.03)
  const ray = (a, r0, r1, w, look) => put([[0.09 + r0 * cos(a) + w * sin(a), 1.16 + r0 * sin(a) - w * cos(a)], [0.09 + r1 * cos(a) + w * sin(a), 1.16 + r1 * sin(a) - w * cos(a)], [0.09 + r1 * cos(a) - w * sin(a), 1.16 + r1 * sin(a) + w * cos(a)], [0.09 + r0 * cos(a) - w * sin(a), 1.16 + r0 * sin(a) + w * cos(a)]], 0.02, look, 0.005)
  ray(1.15, 0, 0.78, 0.022, {a: '#58e0d8', b: '#1c7c78', c: '#c8fff8'}); ray(0.35, 0, 0.58, 0.016, brass); ray(0.75, 0, 0.72, 0.016, brass)
  const pts = []; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + (i / 8) * PI, r = i % 2 ? 0.075 : i % 4 === 0 ? 0.29 : 0.21; pts.push([max(0.004, r * cos(a)), 0.655 + r * sin(a)]) } put(pts, 0.02, brass, 0.05)
  return s.finish()
}
let made
const parts = () => (made ??= {bodies: [0, 1].map(k => { const s = new Set3('coach ' + (k ? 'amber' : 'crimson')); coach(s, k); return s.finish() }), leaves: [1, -1].map(z => [-1, 1].map(e => leafOf(e, z)))})
export function build() {
  made = null
  const group = new T.Group(), {bodies, leaves} = parts(); group.name = 'coaches'
  for (const [k, x] of [[0, 8.35], [1, 15.15]]) { const car = new T.Group(); car.name = 'shown coach'; car.position.set(x, railY(x) + 0.12, BEAM); car.rotation.set(0, PI, 0); car.add(k ? bodies[1] : bodies[0]); if (!k) for (const side of leaves) car.add(...side); group.add(car) }
  return {group}
}
/** Puts the new coaches on the trains of the park: the bodies in place of the painted ones, the leaves in place of the old doors. */
export function ride(world) {
  const cars = []
  world.traverse(o => /^express \d+ car \d+$/.test(o.name) && cars.push(o))
  if (!cars.length) return false
  const {bodies, leaves} = parts(), take = (g, home) => { const c = g.clone(); c.traverse(m => { m.frustumCulled = true; m.userData = {...m.userData, moving: true, rig: true}; m.castShadow = false }); home.add(c); return c }
  for (const car of cars) {
    const old = car.children.find(c => c.name === 'coach'); if (!old || !old.visible) continue
    old.visible = false
    take(bodies[+car.name.at(-1) % 2 ? 0 : 1], car)
    car.children.filter(c => c.name === 'door').forEach((d, i) => { d.geometry = new THREE.BufferGeometry(); take(leaves[1 - (i >> 1)][i & 1], d) })
  }
  return true
}
