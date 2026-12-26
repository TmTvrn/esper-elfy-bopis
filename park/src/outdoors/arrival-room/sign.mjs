// WONDER WHEEL: the enamel board in its brass frame, the great spoked wheel turning behind it.
import {Set3, warp} from '../../style/pbr/kit.mjs'
import {cut, brilliant, cog} from '../../style/pbr/parts.mjs'
import {lettering} from '../../style/pbr/lettering.mjs'
import {T, V, slab, tube, turned, block, ball, star, rivet, bulb, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, TEAL_GEM, GLOW, IRON, DARK} from './looks.mjs'
const SOFT = {...GLOW, k: [1.2, 0, 0, 1]} // many small bulbs close together: no halo, or the whole board drowns in light
export const ready = true
const {sin, cos, abs, hypot} = Math, Z = -32.3, CAMERA = {at: [0, 1.62, 0], look: [-0.44, 2.564, -7.928], fov: 60}
const {at, wide} = cut(CAMERA, 500, 60, 2), MID = at(690, 300, Z)
// half of the board's outline from the middle of its top edge to the tip and back to the middle of its foot, in the enlarged picture
const HALF = [[0, -114], [40, -110], [80, -95], [108, -72], [135, -62], [205, -68], [222, -52], [300, -64], [400, -66], [462, -44], [512, -6], [560, 30], [640, 62], [572, 96], [525, 128], [488, 170], [440, 192], [385, 190], [330, 172], [262, 146], [185, 134], [115, 140], [60, 168], [0, 200]]
const m = wide(1, 690, 300, Z), OUT = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x * m, -y * m])
const smooth = (pts, n) => new T.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), true, 'centripetal').getSpacedPoints(n).slice(0, n).map(p => [p.x, p.y])

export function build() {
  const s = new Set3('sign'), edge = smooth(OUT, 150).reverse(), o = {at: MID},
    inner = k => edge.map(([x, y], i) => { const [a, b] = [edge.at(i - 1), edge[(i + 1) % edge.length]], d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d); return [x - (d[1] / l) * k, y + (d[0] / l) * k] })
  // the board: a dark back, enamel, a broad frame of brass with bulbs, two thin lines of gold
  s.add('enamel', slab(edge, 0.5, 0.03).translate(0, 0, -0.5), {...o, ...DARK})
  s.add('enamel', slab(inner(0.5), 0.12, 0.02), {...o, a: '#0c2c34', b: '#040e14', c: '#0a2028', rough: 0.6, coat: 0, wear: 0.3})
  const sweep = (k0, k1, z0, z1) => { const A = inner(k0), B = inner(k1), pos = []; for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, [a, b, c, d] = [[...A[i], z0], [...A[j], z0], [...B[j], z1], [...B[i], z1]]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)) }
  for (const [a, b, y, z, l] of [[-0.08, -0.08, -0.2, 0.2, OLD_GOLD], [-0.08, 0.04, 0.2, 0.32, RICH], [0.04, 0.1, 0.32, 0.22, GOLD], [0.1, 0.48, 0.22, 0.22, OLD_GOLD], [0.48, 0.54, 0.22, 0.34, GOLD], [0.54, 0.62, 0.34, 0.3, RICH], [0.62, 0.64, 0.3, 0.1, OLD_GOLD]]) s.add('brass', sweep(a, b, y, z), {...o, smooth: 30, ...l})
  const line = inner(0.29), every = smooth(line, 58)
  for (const [x, y] of every) if (abs(x) < 12.4) bulb(s, [MID[0] + x, MID[1] + y, MID[2] + 0.22], 0.115, {}, SOFT)
  for (const [x, y] of smooth(line, 58 * 3).filter((_, i) => i % 3 === 1)) s.add('brass', rivet(0.03), {at: [MID[0] + x, MID[1] + y, MID[2] + 0.22], smooth: 40, ...RICH})
  // letters: capitals of two heights on a gentle bow
  const letters = (text, h, u, foot, tilt = 0) => {
    const {geo} = lettering(text, h, 0.34, {thick: 0.21, thin: 0.09, gap: 0.1}), x0 = (u - 690) * m, y0 = -(foot - 300) * m,
      bow = (x, y, z) => [x, y - 0.0052 * x * x * (1 - (0.6 * (y + 2)) / 4), z]
    const place = (g, z) => warp(g.clone().rotateZ(tilt).translate(x0, y0, z), bow)
    s.add('ivory', place(geo, 0.16), {...o, a: '#ffffff', b: '#a86428', c: '#fffaf0', tint: (x, y) => { const t = Math.min(1, Math.max(0, (y - y0 + 0.012 * x * x) / h)); return `rgb(${255 - 26 * (1 - t) | 0},${168 + 66 * t | 0},${74 + 112 * t | 0})` }, k: [0.3, 0.5], rough: 0.24})
    const big = geo.clone().scale(1.035, 1.02, 1)
    s.add('brass', place(big, 0.06), {...o, ...OLD_GOLD, a: '#7c4c20'})
  }
  letters('W', 2.4, 338, 396, 0.03); letters('ONDER', 1.78, 566, 381); letters('W', 2.24, 838, 383, 0.02); letters('HEEL', 1.78, 1022, 385)
  // jewels in claws at both ends
  for (const e of [-1, 1]) {
    const c = [MID[0] + e * 498 * m, MID[1] - 48 * m, MID[2] + 0.2]
    s.add('brass', turned([[1.32, -0.2], [1.36, 0.05], [1.28, 0.2], [1.12, 0.24], [1.08, 0.1], [0, 0.08]], 36).rotateX(PI / 2), {at: c, smooth: 30, ...GOLD})
    s.add('brass', turned([[1.12, 0.22], [1.08, 0.3], [1.0, 0.28], [0.98, 0.1]], 36).rotateX(PI / 2), {at: c, smooth: 30, ...RICH})
    s.add('crystal', brilliant(1.0, 0.62, 10), {at: [c[0], c[1], c[2] + 0.22], ...TEAL_GEM, scale: 5})
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; s.add('brass', tube([[1.12 * cos(a), 1.12 * sin(a), 0.2], [1.0 * cos(a), 1.0 * sin(a), 0.44], [0.82 * cos(a), 0.82 * sin(a), 0.5]], t => 0.09 - 0.05 * t, {n: 6}), {at: c, smooth: 50, ...RICH}) }
  }
  // scrolls and the star
  const scroll = (pts, r = 0.05) => { for (const e of [-1, 1]) s.add('brass', tube(pts.map(([u, v]) => [e * (u - 690) * m, -(v - 300) * m, 0.14]), r, {n: 6}), {...o, smooth: 50, ...RICH}) }
  scroll([[1165, 412], [1180, 428], [1160, 440], [1120, 432], [1080, 418], [1050, 425], [1062, 438]]); scroll([[735, 408], [750, 416], [775, 408], [800, 404], [830, 410]], 0.03)
  scroll([[700, 252], [722, 240], [742, 232], [745, 246], [728, 248]]); s.add('brass', turned([[0, -0.3], [0.13, 0], [0, 0.3]], 6), {at: [MID[0], MID[1] + 62 * m, MID[2] + 0.16], ...RICH})
  s.add('brass', star(0.82, 0.24, 0.16, 4), {at: [MID[0], MID[1] - 122 * m, MID[2] + 0.14], ...RICH, a: '#fff0c0'}); s.add('brass', star(0.5, 0.16, 0.12, 4), {at: [MID[0], MID[1] - 122 * m, MID[2] + 0.14], turn: [0, 0, PI / 4], ...RICH, a: '#ffe090'})
  for (const e of [-1, 1]) for (const pts of [[[1000, 235], [1010, 200], [1025, 185], [1020, 205], [1012, 200]], [[1060, 232], [1110, 208], [1160, 230], [1170, 252], [1155, 248]]]) s.add('brass', tube(pts.map(([u, v]) => [e * (u - 690) * m, -(v - 300) * m, -0.1]), 0.09, {n: 6}), {...o, smooth: 50, ...GOLD})
  const move = wheel(s)
  const group = s.finish()
  return {group, tick: move(group)}
}
function wheel(s) {
  const c = [MID[0], MID[1] - 2 * m, Z - 1.15], R = 284 * m, r = 238 * m, N = 14
  s.part('wheel', c); const o = {into: 'wheel'}
  const hoop = (a, b, z0, z1, look, n = 72) => s.add('brass', turned([[b, z0], [a, z0], [a, z1], [b, z1], [b, z0]], n).rotateX(PI / 2), {...o, smooth: 30, ...look})
  hoop(R, r, -0.25, 0.2, GOLD); hoop(R + 0.1, R - 0.12, -0.3, 0.34, OLD_GOLD); hoop(r + 0.12, r - 0.1, -0.3, 0.34, OLD_GOLD); hoop(r * 0.8, r * 0.74, -0.1, 0.05, IRON); hoop(1.7, 0.6, -0.2, 0.3, GOLD, 40)
  for (let i = 0; i < 28; i++) { const a = ((i + 0.5) / 28) * TAU, q = (R + r) / 2; bulb(s, [q * cos(a), q * sin(a), 0.2], 0.13, o, SOFT) }
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU, turn = [0, 0, a - PI / 2], P = t => [t * cos(a), t * sin(a), 0]
    s.add('brass', block(0.42, r - 1.5, 0.3, 0.05), {...o, at: P((r + 1.5) / 2), turn, ...(i % 2 ? GOLD : OLD_GOLD)})
    s.add('brass', block(0.24, r - 1.8, 0.1, 0.03), {...o, at: [...P((r + 1.5) / 2).slice(0, 2), 0.18], turn, ...RICH})
    for (const q of [0.55, 0.7, 0.85]) bulb(s, [...P(r * q).slice(0, 2), 0.22], 0.085, o, SOFT)
    s.add('brass', turned([[0.36, 0], [0.34, 0.12], [0.2, 0.2], [0, 0.22]], 10).rotateX(PI / 2), {...o, at: [...P(r - 0.3).slice(0, 2), 0.15], smooth: 30, ...GOLD})
    s.add('steel', ball(0.2, 1), {...o, at: [...P(R + 0.12).slice(0, 2), 0], smooth: 40, ...IRON})
  }
  // blue glass behind, lit from inside
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.02, b = ((i + 1) / N) * TAU - 0.02, p = (q, t) => [q * cos(t), q * sin(t), -0.2]
    for (const [q0, q1, k] of [[1.5, r * 0.77, 0], [r * 0.77, r, 1]]) { const pos = []; for (let j = 0; j < 3; j++) { const [u, v] = [a + ((b - a) * j) / 3, a + ((b - a) * (j + 1)) / 3]; pos.push(...p(q0, u), ...p(q1, u), ...p(q1, v), ...p(q0, u), ...p(q1, v), ...p(q0, v)) }
      s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...o, ...(((i + k) % 3) ? {a: '#1c5c94', b: '#103050', c: '#58b8d8'} : {a: '#2c80ac', b: '#103050', c: '#84d8e8'}), k: [1.2, 0, 0, 1]}) } }
  return group => { const g = group.getObjectByName('wheel'); return t => { g.rotation.z = 0.22 - t * 0.025 } }
}
