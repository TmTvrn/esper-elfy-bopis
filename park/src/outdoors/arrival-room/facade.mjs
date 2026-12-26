// The front of the mountain: hewn rock with lit rooms, teal pillars, falling water, the walk along the edge with its lookout, gables on the right.
import * as THREE from 'three'
import {Set3} from '../../style/pbr/kit.mjs'
import {T, V, some, block, slab, tube, turned, ball, warpBall, star, sheet, tuft, trail, lantern, rivet, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, ROCK, TEAL, DARK_OAK, OAK, PANE, LEAF, DEEP_LEAF, PALE, MOSS, IRON} from './looks.mjs'
import {blossom, spray} from './garden.mjs'
export const ready = true
const {sin, cos, max, min, abs} = Math, Z = -33.2, MID = -2
const FLAGS = ['#d8542c', '#2c98a4', '#e8b43c', '#b83c8c', '#6c48b8', '#e06c84']
// the line of the gables on the right
const GABLE = [[9.6, 20.6], [11.1, 21.4], [13.7, 22.7], [17.5, 23.7], [19.1, 23.0], [22.1, 24.7], [25.6, 22.1], [30.2, 23.5], [33, 21.8], [36.5, 23.2]]
const roof = x => { if (x < GABLE[0][0]) return 19.6; const k = max(1, GABLE.findIndex(p => p[0] >= x)), [a, b] = [GABLE[k - 1], GABLE[k] ?? GABLE.at(-1)]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1) }

/** Hewn rock from x0 to x1, y0 to y1: broken planes between crooked joints. */
function rock(s, x0, x1, y0, top, seed, back = 0) {
  const nx = Math.round((x1 - x0) / 1.7), pos = []
  const ny = 12, P = (i, j) => { const x = x0 + ((x1 - x0) * i) / nx, h = typeof top === 'function' ? top(x) : top, e = i === 0 || i === nx || j === 0 || j === ny
    return [x + (e ? 0 : (some(i + seed, j) - 0.5) * 0.9), y0 + ((h - y0) * j) / ny + (e ? 0 : (some(j + seed, i + 9) - 0.5) * 0.7), Z - back + (some(i * 3 + seed, j * 5) - 0.75) * 0.42] }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...((i + j) % 2 ? [a, b, c, a, c, d] : [a, b, d, b, c, d]).flat()) }
  s.add('stone', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...ROCK, tint: x => (x < -22 ? '#ffe4c4' : x < -12 ? '#f4d4cc' : x < 6 ? '#d8bcd8' : '#c8b0e0'), a: '#8c6c88', b: '#38243c', c: '#b89890', k: [0.55, 0.42], scale: 2.2})
}
/** A small lit window with a gable, a cross of wood and a box of flowers. */
function window_(s, x, y, w, h, seed, {big = false, box = true, wave = false} = {}) {
  const o = {at: [x, y, Z]}, frame = (g, p, look = DARK_OAK) => s.add('wood', g.translate(...p), {...o, ...look, a: '#7c4c4c', b: '#2c161c', c: '#a87c6c'}), arch = big ? 0.5 * w : 0.18 * w
  const hole = q => { const a = w / 2 + q, pts = [[a, -h / 2 - q], [a, h / 2 - arch]]; for (let i = 1; i < 8; i++) { const t = (i / 8) * PI; pts.push([a * cos(t), h / 2 - arch + (arch + q) * sin(t)]) } pts.push([-a, h / 2 - arch], [-a, -h / 2 - q]); return pts }
  s.add('lamp', new T.ShapeGeometry(new T.Shape(hole(0).map(p => new T.Vector2(...p)))), {...o, at: [x, y, Z + 0.06], ...PANE, a: big ? '#e08824' : '#c87024', c: '#f8b048'})
  frame(slab(hole(0.16), 0.3, 0.03, {holes: [hole(0).reverse()]}), [0, 0, 0])
  frame(block(0.07, h, 0.08, 0.01), [0, 0, 0.12]); if (!big) for (const e of [-0.16, 0.2]) frame(block(w, 0.055, 0.08, 0.01), [0, e * h, 0.12])
  if (!big) for (const e of [-1, 1]) frame(block(w * 0.78, 0.13, 0.62, 0.03).rotateZ(-e * 0.62).translate(e * w * 0.33, h / 2 + 0.36, 0.22), [0, 0, 0])
  frame(block(w + 0.5, 0.12, 0.5, 0.03), [0, -h / 2 - 0.2, 0.2])
  if (box) { s.add('wood', block(w + 0.36, 0.32, 0.36, 0.03), {at: [x, y - h / 2 - 0.02, Z + 0.42], ...DARK_OAK})
    for (let i = 0; i < 9; i++) { const u = x + (i / 8 - 0.5) * (w + 0.3), q = [u, y - h / 2 + 0.2 + 0.1 * some(i, seed), Z + 0.46 + 0.1 * some(i, seed + 1)]; tuft(s, q, 0.19, i + seed, 4); if (i % 2 === 0 || some(i, seed + 3) > 0.4) blossom(s, {at: [q[0], q[1] + 0.12, q[2] + 0.12], turn: [0.9, i, 0, 'YXZ']}, 0.17, i % 3 ? {a: '#e85c9c', b: '#8c2050', c: '#ffc4dc'} : {a: '#a864e8', b: '#4c2090', c: '#e4c8ff'}, false) }
    trail(s, [x + (some(seed, 5) - 0.5) * w, y - h / 2 + 0.05, Z + 0.62], 0.7, 3, seed, 0.6) }
  if (wave) guest(s, [x, y - h / 2 + 0.1, Z + 0.12], 0.95, '#3c9c80', 1)
  if (big) for (const e of [-1, 1]) { s.add('paintedWood', block(0.62, h * 0.92, 0.09, 0.02), {at: [x + e * (w / 2 + 0.52), y - 0.12, Z + 0.24], along: 'y', ...TEAL, k: [0.15], coat: 0.2}); for (const f of [-0.3, 0.3]) s.add('paintedWood', block(0.56, 0.1, 0.05, 0.01), {at: [x + e * (w / 2 + 0.52), y - 0.12 + f * h, Z + 0.31], ...TEAL, k: [0]}) }
}
/** Somebody far away: a round head with feelers, a coat, arms up if they wave. */
export function guest(s, at, k, color, up = 0, o = {}) {
  const p = (x, y, z) => [at[0] + x * k, at[1] + y * k, at[2] + z * k]
  s.add('cloth', turned([[0.34, 0], [0.27, 0.4], [0.18, 0.75], [0, 0.8]].map(([a, b]) => [a * k, b * k]), 10), {at, smooth: 40, tint: color, a: '#ffffff', b: '#a090a8', c: '#fff', ...o})
  s.add('skin', warpBall(0.27 * k, [0, 0, 0], [1.05, 0.95, 1], 2), {at: p(0, 0.98, 0), smooth: 60, tint: color, a: '#ffffff', b: '#c0b0c8', c: '#fff'})
  for (const e of [-1, 1]) { s.add('skin', tube([p(e * 0.08, 1.18, 0), p(e * 0.13, 1.36, 0.02), p(e * 0.2, 1.42, 0.05)], 0.025 * k, {n: 4}), {smooth: 50, tint: color, a: '#ffffff', b: '#c0b0c8', c: '#fff'})
    s.add('cloth', tube(up ? [p(e * 0.2, 0.62, 0.05), p(e * 0.46, 0.8, 0.1), p(e * 0.42, 1.15, 0.1)] : [p(e * 0.2, 0.62, 0.05), p(e * 0.36, 0.42, 0.14), p(e * 0.3, 0.26, 0.26)], 0.065 * k, {n: 5}), {smooth: 50, tint: color, a: '#e8e0f0', b: '#a090a8', c: '#fff'}) }
}
const fallShader = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {uT: {value: 0}, uDay: {value: 1}},
  vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader: `varying vec2 vU;varying vec3 vP;uniform float uT,uDay;float h(vec2 p){p=fract(p*vec2(123.3,345.4));p+=dot(p,p+34.3);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float t=uT*2.1,s=n(vec2(vU.x*7.,vU.y*.55+t*.5))*.55+n(vec2(vU.x*19.,vU.y*1.1+t))*.45,edge=smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x),foam=smoothstep(.55,.8,s);
    vec3 c=mix(vec3(.10,.42,.46),vec3(.42,.80,.80),s)+foam*vec3(.5,.55,.5);gl_FragColor=vec4(c*uDay,edge*(.62+.38*foam));}`,
})
function fall(s, x, w, y0, y1) {
  const long = y1 - y0, g = sheet((u, v) => [x + (u - 0.5) * w * (0.86 + 0.24 * v), y1 - long * v, Z + 0.22 + 0.5 * min(1, v * 5) ** 0.5 + 0.12 * sin(u * PI)], 6, 16)
  const m = new THREE.Mesh(g, fallShader), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / w, U.getY(i))
  m.name = 'fall'; m.userData.moving = true; s.own(m)
  s.add('stone', block(w + 0.5, 0.34, 1.0, 0.08), {at: [x, y1 - 0.2, Z + 0.1], ...ROCK}); for (const e of [-1, 1]) tuft(s, [x + e * w * 0.55, y1 + 0.02, Z + 0.55], 0.3, e + x, 7)
}
export function build() {
  const s = new Set3('facade')
  rock(s, -41, -10.6, 5.35, 19.6, 1); rock(s, -10.8, 6.8, 11.6, 19.6, 31, 1.5); rock(s, 6.6, 9.6, 5.35, 19.6, 47); rock(s, 9.6, 36.5, 5.35, roof, 61)
  // ledges of dressed stone with brackets; the lowest one rests on the shops
  for (const [y, d, x0, x1] of [[16.75, 0.9, -41, -11], [16.75, 0.9, 7, 36.5], [11.55, 1.1, -41, -10.8], [11.55, 1.1, 6.8, 36.5], [5.5, 1.2, -41, -10.8], [5.5, 1.2, 6.8, 36.5]]) for (let x = x0, i = 0; x < x1 - 0.5; x += 1.9, i++) {
    s.add('stone', block(1.86, 0.36, d, 0.06), {at: [x + 0.95, y, Z + d * 0.36], ...PALE, a: ['#94788c', '#86708a', '#a08494'][i % 3], c: '#d8b89c'}); if (i % 2) s.add('stone', slab([[0, 0], [0, -0.7], [0.2, -0.7], [0.62, -0.1], [0.62, 0]], 0.34, 0.04).rotateY(-PI / 2), {at: [x + 1.1, y - 0.16, Z - 0.05], ...ROCK, a: '#745a80'}) }
  // the walk along the edge: its floor, posts and rails, plants and two who wave
  const DECK = 20.07, F = Z + 1.22
  for (let i = 0; i < 12; i++) s.add('stone', block(1.86, 0.26, 1.7, 0.04), {at: [-40 + i * 1.9, DECK - 0.13, Z + 0.4], ...PALE, a: i % 2 ? '#94788c' : '#a08494'})
  s.add('wood', block(22.8, 0.34, 0.3, 0.05), {at: [-29.3, DECK - 0.3, F + 0.08], ...DARK_OAK})
  for (let i = 0; i < 12; i++) { const x = -40 + i * 1.95, large = i % 3 === 0
    s.add(large ? 'stone' : 'wood', block(large ? 0.62 : 0.22, large ? 1.35 : 1.05, large ? 0.5 : 0.22, 0.05), {at: [x, DECK + (large ? 0.62 : 0.5), F], ...(large ? {...PALE, a: '#a88c90'} : DARK_OAK)})
    if (large) { s.add('stone', block(0.8, 0.16, 0.66, 0.04), {at: [x, DECK + 1.34, F], ...PALE}); s.add('stone', turned([[0.2, 0], [0.3, 0.16], [0.2, 0.32], [0.08, 0.36], [0.1, 0.44], [0, 0.52]], 8), {at: [x, DECK + 1.42, F], smooth: 30, ...PALE}) }
    if (i < 11) { for (const y of [0.98, 0.22]) s.add('wood', block(1.95, 0.12, 0.13, 0.02), {at: [x + 0.97, DECK + y, F], ...OAK}); for (let k = 1; k < 4; k++) s.add('wood', block(0.07, 0.72, 0.07, 0.01), {at: [x + k * 0.49, DECK + 0.6, F], ...DARK_OAK}) } }
  for (const [x, r] of [[-36.6, 0.8], [-29.4, 0.75], [-21.6, 0.5]]) spray(s, [x, DECK + 0.7, F + 0.1], r, x, 16)
  for (const [x, c, k, up] of [[-24.6, '#5c7cc8', 1.15, 1], [-23.2, '#d87c4c', 0.8, 0], [-33.2, '#4ca88c', 1.1, 0]]) guest(s, [x, DECK, F - 0.45], k, c, up)
  for (let i = 0; i < 9; i++) trail(s, [-39 + i * 2.5 + some(i, 2), DECK - 0.4, F + 0.3], 0.6 + 0.9 * some(i, 3), 3, i, 0.5)
  lookout(s, -16.6, DECK)
  // the small rooms and the great ones
  for (const [i, x] of [-38.6, -31.8, -29.25, -26.65, -24.05, -21.45].entries()) window_(s, x, 18.35, 1.0, 1.35, i)
  for (const [i, x] of [12.7, 17.0, 26.2, 30.65, 34.4].entries()) window_(s, x, 20.0, 1.15, 1.5, i + 9)
  window_(s, 21.98, 20.9, 1.9, 2.5, 20, {big: true, wave: true})
  for (const [i, x] of [-33.4, -26.5, -19.2, 14.2, 22.4, 30.6].entries()) hall(s, x, 13.45, 3.1, 2.3, i); for (const [i, x] of [-33.4, -26.5, -19.2, 14.2, 22.4, 30.6].entries()) hall(s, x, 8.0, 3.1, 2.2, i + 9)
  // pillars of teal iron, crowned with moss, flags between them
  const pillars = [-30.4, -22.4, -13.6, 9.6, 18.4, 26.4]
  for (const x of pillars) {
    s.add('paintedWood', block(1.0, 11, 0.7, 0.08), {at: [x, 10.9, Z + 0.45], along: 'y', ...TEAL, k: [0], coat: 0.2, scale: 2})
    for (const e of [-0.32, 0.32]) s.add('paintedWood', block(0.12, 10.6, 0.08, 0.02), {at: [x + e, 10.9, Z + 0.83], along: 'y', ...TEAL, a: '#3c9494', k: [0]})
    for (const y of [6.2, 11.55, 15.9]) { s.add('brass', block(1.16, 0.34, 0.86, 0.04), {at: [x, y, Z + 0.45], ...OLD_GOLD}); for (const e of [-0.4, 0.4]) s.add('brass', rivet(0.07), {at: [x + e, y, Z + 0.88], ...RICH}) }
    for (let i = 0; i < 5; i++) tuft(s, [x - 0.5 + i * 0.25, 16.5, Z + 0.6 + 0.2 * some(i, x)], 0.32, i + x, 6); trail(s, [x, 16.5, Z + 0.95], 1.3, 5, x, 1)
  }
  const flags = (x0, x1, y, seed) => { const n = Math.round((x1 - x0) / 0.95), P = t => [x0 + (x1 - x0) * t, y - 2.6 * t * (1 - t), Z + 1.1]
    s.add('rope', tube(Array.from({length: 13}, (_, i) => P(i / 12)), 0.03, {n: 4}), {a: '#c8a878', b: '#6c4c34', c: '#e8d0a0'})
    for (let i = 0; i < n; i++) { const a = P((i + 0.1) / n), b = P((i + 0.9) / n), w = 0.2 * sin(i * 1.7 + seed); s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...a, (a[0] + b[0]) / 2 + 0.05, min(a[1], b[1]) - 0.85, a[2] + w, ...b], 3)), {side: 'both', tint: FLAGS[(i + seed) % 6], a: '#ffffff', b: '#c0b0b8', c: '#ffffff'}) } }
  flags(-37.8, -30.4, 16.6, 0); flags(-30.4, -22.4, 16.4, 2); flags(-22.4, -13.6, 16.4, 4); flags(9.6, 18.4, 16.4, 1); flags(18.4, 26.4, 16.4, 3); flags(26.4, 36, 16.4, 5)
  for (const [x, y, k] of [[-36.1, 18.9, 1], [-12.5, 19.2, 1.1], [9.9, 18.6, 1.1], [-34.9, 9.2, 0.9]]) banner(s, x, y, k)
  for (const [x, w, a, b] of [[-36.0, 1.8, 11.7, 15.4], [-15.9, 1.5, 11.7, 15.4], [12.0, 1.3, 11.7, 15.2]]) fall(s, x, w, a, b)
  // bushes in the corners of the ledges
  for (const [x, y, r] of [[-37.6, 17.1, 0.9], [-34.2, 17.2, 0.8], [-39.5, 11.9, 0.9], [-20.2, 16.9, 0.35], [-17.6, 11.9, 0.8], [15.4, 17, 0.6], [28.4, 17, 0.7], [20, 11.9, 0.6]]) spray(s, [x, y, Z + 0.6], r, x + y, 12)
  // roofs over the gables: thick boards with moss on them
  for (let i = 0; i < GABLE.length - 1; i++) { const [a, b] = [GABLE[i], GABLE[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.max(1, Math.round(l / 1.1)), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, Z + 0.3]
    s.add('wood', block(l + 0.3, 0.26, 0.34, 0.05), {at: [mid[0], mid[1], Z + 1.22], turn: [0, 0, t], ...OAK, a: '#8c5c44'})
    for (let k = 0; k < n; k++) s.add('wood', block(l / n - 0.03, 0.12, 2.3, 0.03), {at: [a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n + 0.24, Z + 0.1 + 0.08 * some(k, i)], turn: [0, 0, t + 0.03 * (some(i, k) - 0.5)], along: 'z', ...DARK_OAK, a: k % 2 ? '#74483c' : '#84543c'})
    if (i % 2) for (let k = 0; k < 4; k++) tuft(s, [a[0] + ((b[0] - a[0]) * (k + 0.5)) / 4, a[1] + ((b[1] - a[1]) * (k + 0.5)) / 4 + 0.32, Z + 0.9], 0.34, k + i, 6) }
  for (let i = 0; i < 6; i++) lantern(s, [[-11.4, 7.4], [7.4, 7.4], [-9.6, 12.9], [5.6, 12.9], [-37.6, 9.6], [33.9, 9.6]][i].concat(Z + 0.75), 0.9)
  const group = s.finish()
  return {group, tick: t => { fallShader.uniforms.uT.value = t }}
}
/** A wide window of a hall: four panes, lamps inside, and guests who sit behind it. */
function hall(s, x, y, w, h, seed) {
  const o = {at: [x, y, Z]}, wood = (g, p) => s.add('wood', g.translate(...p), {...o, ...DARK_OAK, a: '#7c5048', c: '#b08870'})
  s.add('lamp', new T.PlaneGeometry(w, h), {at: [x, y, Z + 0.05], ...PANE, a: '#b0541c', c: '#f09c40'})
  wood(slab([[-w / 2 - 0.2, -h / 2 - 0.2], [w / 2 + 0.2, -h / 2 - 0.2], [w / 2 + 0.2, h / 2 + 0.2], [-w / 2 - 0.2, h / 2 + 0.2]], 0.34, 0.04, {holes: [[[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2]]]}), [0, 0, 0])
  wood(block(0.12, h, 0.12, 0.02), [0, 0, 0.14]); wood(block(w + 0.8, 0.18, 0.6, 0.04), [0, -h / 2 - 0.24, 0.2])
  for (let i = 0; i < 3; i++) { const u = x + (i / 2 - 0.5) * w * 0.66 + 0.2 * (some(i, seed) - 0.5); s.add('lamp', ball(0.1, 1), {at: [u, y + h * 0.32 - 0.2 * some(i, seed + 2), Z + 0.16], a: '#ffc860', c: '#fff4d0', k: [1.4]}); guest(s, [u - 0.1, y - h / 2 + 0.02, Z + 0.17], 0.72 + 0.16 * some(i, seed + 4), ['#6c3c54', '#4c4068', '#7c4438'][(i + seed) % 3]) }
  for (const e of [-1, 1]) s.add('velvet', sheet((u, v) => [x + e * (w / 2 - 0.02 - u * (0.5 - 0.22 * v)), y + h / 2 - v * h * 0.86, Z + 0.12 + 0.04 * sin(u * 14)], 10, 4), {side: 'both', smooth: 50, a: '#9c2c48', b: '#3c0c1c', c: '#e07088'})
}
function banner(s, x, y, k) {
  const P = (u, v) => [x + (u - 0.5) * 1.5 * k, y + 1.5 * k - v * 3.2 * k + (v > 0.95 ? 0 : 0), Z + 0.55 + 0.08 * sin(v * 5 + x) + 0.03 * sin(u * 9)]
  s.add('brass', tube([[x - 0.98 * k, y + 1.56 * k, Z + 0.55], [x + 0.98 * k, y + 1.56 * k, Z + 0.55]], 0.06 * k, {n: 6, straight: true}), {smooth: 40, ...GOLD}); for (const u of [-1, 0, 1]) s.add('brass', ball(0.13 * k, 1), {at: [x + u * 0.98 * k, y + (u ? 1.56 : 1.72) * k, Z + 0.55], smooth: 40, ...RICH})
  const tail = (u, v) => { const p = P(u, v); if (v > 0.8) p[1] += (abs(u - 0.5) * 2 * (v - 0.8) * 5) * 0.62 * k; return p }
  for (const [u0, u1, c] of [[0, 0.34, '#2c98a4'], [0.34, 0.66, '#5c3ca8'], [0.66, 1, '#a83c98']]) s.add('cloth', sheet((u, v) => tail(u0 + (u1 - u0) * u, v), 3, 10), {side: 'both', smooth: 50, tint: c, a: '#ffffff', b: '#a898b0', c: '#ffffff'})
  for (const u of [0.02, 0.98]) s.add('brass', tube(Array.from({length: 11}, (_, i) => tail(u, i / 10)), 0.035 * k, {n: 4}), {smooth: 40, ...RICH}); s.add('brass', tube([tail(0.02, 1), tail(0.5, 1), tail(0.98, 1)], 0.035 * k, {n: 4, straight: true}), {smooth: 40, ...RICH})
  s.add('brass', star(0.52 * k, 0.13 * k, 0.07, 8), {at: [x, y - 0.1 * k, Z + 0.68], ...RICH, a: '#ffd880'})
}
/** The lookout: a half round of timber that stands out over the square, with windows all around and a roof like a bell. */
function lookout(s, x, y) {
  const R = 2.1, c = [x, y, Z + 0.35], N = 12
  s.add('wood', turned([[0.25, -3.3], [0.5, -2.9], [0.75, -1.9], [1.5, -0.75], [R + 0.12, -0.5], [R + 0.18, -0.3], [R + 0.1, 0], [0, 0]], N * 2), {at: c, smooth: 30, along: 'y', ...DARK_OAK, a: '#6c4454'})
  for (const [q, h, l] of [[R + 0.22, -0.28, GOLD], [1.55, -0.74, OLD_GOLD], [R + 0.1, 0.62, OLD_GOLD]]) s.add('brass', new T.TorusGeometry(q, 0.07, 6, 32).rotateX(PI / 2), {at: [c[0], c[1] + h, c[2]], smooth: 50, ...l})
  s.add('wood', turned([[R, 0], [R, 0.6], [R - 0.12, 0.6]], N), {at: c, along: 'y', ...OAK, a: '#7c5048'}); s.add('lamp', turned([[R - 0.24, 0.6], [R - 0.24, 2.2]], N), {at: c, ...PANE, a: '#e89038'})
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; if (cos(a) < -0.6) continue; s.add('wood', block(0.16, 1.7, 0.16, 0.03), {at: [c[0] + (R - 0.05) * sin(a), c[1] + 1.4, c[2] + (R - 0.05) * cos(a)], turn: [0, a, 0], along: 'y', ...DARK_OAK}); if (i % 2) guest(s, [c[0] + (R - 0.2) * sin(a + 0.26), c[1] + 0.35, c[2] + (R - 0.2) * cos(a + 0.26)], 0.72, ['#54405c', '#6c4438', '#3c5064'][i % 3]) }
  s.add('wood', turned([[R + 0.05, 2.1], [R + 0.36, 2.16], [R + 0.36, 2.36], [R + 0.1, 2.44]], N * 2), {at: c, smooth: 24, ...OAK, a: '#8c5c44'})
  s.add('steel', turned([[R + 0.2, 2.42], [1.4, 2.85], [0.8, 3.2], [0.5, 3.7], [0, 3.8]], N), {at: c, a: '#5c8c84', b: '#24443c', c: '#8c6c3c', wear: 0.4})
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; s.add('brass', tube([[R + 0.2, 2.44], [1.4, 2.87], [0.8, 3.22], [0.5, 3.72]].map(([r, h]) => [c[0] + r * sin(a), c[1] + h, c[2] + r * cos(a)]), 0.05, {n: 5, straight: true}), {smooth: 40, ...OLD_GOLD}); bulbAt(s, [c[0] + (R + 0.3) * sin(a + 0.26), c[1] + 2.08, c[2] + (R + 0.3) * cos(a + 0.26)]) }
  s.add('brass', turned([[0.62, 3.62], [0.7, 3.72], [0.3, 3.95], [0.34, 4.1], [0.12, 4.25], [0.2, 4.45], [0.05, 4.7], [0, 5.2]], 14), {at: c, smooth: 30, ...GOLD})
}
const bulbAt = (s, at) => s.add('lamp', ball(0.075, 1), {at, a: '#ffb44c', c: '#fff0c0', k: [1.3]})
