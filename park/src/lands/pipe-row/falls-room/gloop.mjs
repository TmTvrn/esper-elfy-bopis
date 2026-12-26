// Big Gloop on his stand at the way in: a goo press whose star-shaped tongue has a face. The press pushes, he sags, and he is sad about it. Same place, pose, size and colors as the park's own figure.
// He is made as if he looked along +z from 0: x across, y up. FACE turns that into the room, where he looks over the walkway.
import {Set3, block, hull, turned, slab, tube, ring, ball, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {IRON, DARK_IRON, COPPER, GOLD, SOOT, TIMBER, GOO, GUM} from './looks.mjs'
import {aim, bolt, rivet, put, join, roundRect, rounded, portLamp, dice} from './parts.mjs'
import {melt, string} from './sculpt.mjs'
export const ready = true
const X = -2.4, Z = -0.6, FACE = new T.Matrix4().makeBasis(V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)).setPosition(X, 0, Z + 0.03),
  ORANGE = {a: '#d8601a', b: '#3a1c10', c: '#a83e10', wear: 0.6, smooth: 40}, RED = {a: '#b8281c', b: '#3a120e', c: '#8a1616', wear: 0.5, smooth: 40}, LEMON = {a: '#e6a81c', b: '#4a2c10', c: '#c0820e', wear: 0.55, smooth: 40}, BLUE = {a: '#1d5a94', b: '#1a1c26', c: '#143c70', wear: 0.6, smooth: 40},
  BODY = {...GOO, a: '#9ad41c', b: '#1f5a08', c: '#eaff7c', k: [1.0, 0.35, 0, 0.8]}
/** How far the star reaches at an angle, 1 at its five tips. Soft arms, one of them up. */
const star = (a, sharp = 0.36) => { const t = Math.abs(((((a / TAU) * 5) % 1) + 1.5) % 1 - 0.5) * 2; return 1 - sharp * (1 - (1 - t) ** 1.7) ** 1.25 }
const ORDER = 5 * 14
const outline = (r, sharp, k = 5 * 10) => Array.from({length: k}, (_, i) => { const a = -(i / k) * TAU, q = r * star(a, sharp); return [Math.sin(a) * q, Math.cos(a) * q] })
const MID = 1.32, R = 0.56, LONG = 0.98
/** A spot on his skin: across and up from the middle of his face, both in star radii. */
const skin = (u, v, out = 0) => { const q = Math.min(1, Math.hypot(u, v) / star(Math.atan2(u, v))); return [u * R, MID - 0.035 + v * R, LONG + 0.085 * Math.sqrt(Math.max(0, 1 - q ** 3)) + out] }

export function build() {
  const s = new Set3('gloop'), d = dice(31), f = {matrix: FACE},
    iron = (g, o) => s.add('enamel', g, {...IRON, smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), dark = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o}), gold = (g, o) => s.add('brass', g, {...GOLD, smooth: 40, ...o})
  // ---- the stand: an eight-sided drum under a round deck of old boards
  const eight = (r, y0, y1, cut = 0.02) => put(slab(Array.from({length: 8}, (_, i) => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(-a) * r, Math.cos(-a) * r] }), y1 - y0, cut), [0, (y0 + y1) / 2, 0], [-PI / 2, 0, 0]), K = 1 / Math.cos(PI / 8)
  iron(eight(1.165 * K, 0.08, 0.42), {at: [X, 0, Z]})
  dark(eight(1.185 * K, 0.04, 0.11, 0.016), {at: [X, 0, Z]})
  copper(eight(1.19 * K, 0.375, 0.465, 0.018), {at: [X, 0, Z]})
  for (let i = -4; i <= 4; i++) { const w = 0.232, x = i * 0.241, half = Math.min(1.12, 1.12 * K * 1.32 - Math.abs(x) * 1.0 - 0.38); s.add('wood', block(half * 2, 0.03, w, 0.008), {at: [X, 0.47, Z + x], ...TIMBER, a: ['#6a3c28', '#5a3222', '#734630'][(i + 4) % 3], coat: 0.4, smooth: 40}) }
  const corner = i => { const a = ((i + 0.5) / 8) * TAU; return [X + Math.sin(a) * 1.175 * K, Z + Math.cos(a) * 1.175 * K] }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, m = (u, y, o = 0) => new T.Matrix4().makeTranslation(X, y, Z).multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(u, 0, 1.165 + o)), [cx, cz] = corner(i)
    copper(block(0.075, 0.3, 0.075, 0.018), {at: [cx, 0.24, cz], turn: [0, a + PI / 8, 0]})
    for (const y of [0.14, 0.34]) gold(bolt(0.013), {matrix: aim([cx + Math.sin(a + PI / 8) * 0.036, y, cz + Math.cos(a + PI / 8) * 0.036], [Math.sin(a + PI / 8), 0, Math.cos(a + PI / 8)])})
    if (i !== 2) for (const e of [-1, 1]) dark(slab(roundRect(0.3, 0.17, 0.03), 0.016, 0.006), {matrix: m(e * 0.21, 0.24, 0.006)}) // the side with the name stays plain
    if (i % 2) portLamp(s, 0.062, m(0, 0.24, 0.016), {bars: 2})
    gold(join([-0.3, -0.1, 0.1, 0.3].map(u => put(rivet(0.011), [u, 0, 0.022], [PI / 2, 0, 0]))), {matrix: m(0, 0.42)})
  }
  // the rail stands only behind him, so that one sees the boots past it. In the room's angles: 0 is toward the way in, a quarter is the walkway
  const posts = [4, 5, 6, 7].map(corner)
  for (const [x, z] of posts) copper(turned([[0.034, 0.46], [0.034, 0.49], [0.018, 0.51], [0.016, 0.86], [0.03, 0.875], [0.034, 0.9], [0.03, 0.93], [0.014, 0.95], [0, 0.955]], 14), {at: [x, 0, z]})
  for (const [y, r] of [[0.9, 0.018], [0.7, 0.012]]) for (let i = 0; i < 3; i++) copper(tube([[posts[i][0], y, posts[i][1]], [posts[i + 1][0], y, posts[i + 1][1]]], r, {n: 9, straight: true}))
  // ---- the bed of the press: two rails in blue enamel, bolted to the deck
  const bed = (x, z, w, l, h, y = 0.485) => s.add('enamel', hull([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [[a * w / 2, 0, b * l / 2], [a * w / 2, h * 0.55, b * l / 2], [a * (w / 2 - 0.035), h, b * (l / 2 - 0.05)]])), {at: [x, y, z], ...f, ...BLUE})
  for (const e of [-1, 1]) {
    bed(e * 0.36, -0.12, 0.26, 1.62, 0.16)
    for (const z of [-0.82, 0.6]) { bed(e * 0.44, z, 0.3, 0.24, 0.085); gold(turned([[0.045, 0], [0.045, 0.018], [0.03, 0.022], [0.03, 0.045], [0.02, 0.055], [0, 0.055]], 6), {at: [e * 0.53, 0.565, z], ...f}) }
  }
  for (const z of [-0.6, 0.02, 0.45]) bed(0, z, 0.6, 0.15, 0.1, 0.5)
  s.add('ooze', melt([[[[-0.2, 0.5, 0.75], 0.03], [[0.05, 0.495, 0.8], 0.055], [[0.24, 0.5, 0.72], 0.03]], string([0.02, 0.92, 0.92], 0.24, 0.036, {top: 0.05, neck: 0.017})], {cell: 0.026, blend: 0.04}), {...f, ...GOO})
  // ---- the frame: two cheeks with ribs, a barrel between them, the screw that pushes from behind
  for (const e of [-1, 1]) {
    const cheek = [[-0.62, 0.02], [0.02, 0.02], [0.06, 0.12], [0.0, 0.3], [0.0, 1.2], [-0.07, 1.42], [-0.34, 1.42], [-0.42, 1.2], [-0.44, 0.42], [-0.66, 0.14]]
    s.add('enamel', put(slab(cheek, 0.15, 0.02), [0, 0, 0], [0, -PI / 2, 0]), {at: [e * 0.55, 0.64, -0.04], ...f, ...ORANGE})
    s.add('enamel', put(slab([[-0.33, 0.42], [-0.1, 0.42], [-0.1, 1.05], [-0.33, 1.05]], 0.03, 0.01), [0, 0, 0], [0, -PI / 2, 0]), {at: [e * 0.635, 0.64, -0.04], ...f, ...ORANGE, a: '#b84a12'})
    gold(join([[-0.36, 0.28], [-0.07, 0.28], [-0.07, 1.2], [-0.33, 1.2], [-0.53, 0.09], [-0.05, 0.09]].map(([z, y]) => put(bolt(0.024), [e * 0.63, 0.64 + y, z - 0.04], [0, 0, -e * PI / 2]))), f)
    copper(turned([[0.16, 0], [0.16, 0.03], [0.12, 0.05], [0.1, 0.085], [0.06, 0.1], [0, 0.1]], 22), {at: [e * 0.645, MID + 0.05, -0.25], turn: [0, 0, -e * PI / 2], ...f})
  }
  const along = (g, o) => ({g: put(g, [0, 0, 0], [PI / 2, 0, 0]), o})
  s.add('enamel', along(turned([[0, -0.9], [0.3, -0.9], [0.37, -0.86], [0.4, -0.78], [0.44, -0.72], [0.44, -0.02], [0, -0.02]], 30)).g, {at: [0, MID, 0], ...f, ...ORANGE, a: '#c45214'})
  for (const z of [-0.7, -0.08]) copper(along(turned([[0.43, -0.045], [0.475, -0.04], [0.49, -0.02], [0.49, 0.02], [0.475, 0.04], [0.43, 0.045]], 32)).g, {at: [0, MID, z], ...f})
  gold(along(turned([[0.07, -1.02], [0.12, -1.02], [0.13, -0.98], [0.13, -0.9], [0.2, -0.89], [0.2, -0.86]], 18)).g, {at: [0, MID, 0], ...f})
  // cross beam with the upright screw and its hand wheel
  s.add('enamel', hull([[-0.64, 2.0, -0.42], [0.64, 2.0, -0.42], [-0.64, 2.0, -0.08], [0.64, 2.0, -0.08], [-0.6, 2.13, -0.39], [0.6, 2.13, -0.39], [-0.6, 2.13, -0.11], [0.6, 2.13, -0.11], [-0.68, 2.06, -0.38], [0.68, 2.06, -0.38], [-0.68, 2.06, -0.12], [0.68, 2.06, -0.12]]), {...f, ...LEMON})
  gold(turned([[0.13, 2.12], [0.13, 2.15], [0.08, 2.17], [0.045, 2.18], [0.045, 2.34], [0.06, 2.35], [0.06, 2.38], [0, 2.4]], 20), {at: [0, 0, -0.25], ...f})
  s.add('enamel', join([ring(0.27, 0.03, {n: 30, m: 9}), ...[0, 1, 2, 3].map(i => put(block(0.25, 0.034, 0.022, 0.007), [Math.cos((i * PI) / 2 + 0.4) * 0.14, Math.sin((i * PI) / 2 + 0.4) * 0.14, 0], [0, 0, (i * PI) / 2 + 0.4]))]), {at: [0, 2.27, -0.25], turn: [PI / 2, 0, 0], ...f, ...RED})
  dark(tube(rounded([[0.2, 2.27, -0.06], [0.2, 2.36, -0.06], [0.2, 2.47, -0.06]], 0.02), 0.014, {n: 8, straight: true}), f)
  s.add('enamel', turned([[0, 0], [0.03, 0.005], [0.036, 0.04], [0.03, 0.09], [0, 0.1]], 12), {at: [0.2, 2.35, -0.06], ...f, a: '#5a9a22', b: '#1c3010', c: '#3c7414', wear: 0.4, smooth: 40})
  // ---- the dies: two cut stars that press him into shape
  for (const [z, r, look, t] of [[0.045, 0.72, LEMON, 0.09], [0.16, 0.68, RED, 0.1]]) s.add('enamel', slab(outline(r, 0.33), t, 0.018), {at: [0, MID, z], ...f, ...look})
  s.add('brass', slab(outline(0.605, 0.34), 0.03, 0.01), {at: [0, MID, 0.225], ...f, ...COPPER, smooth: 40})
  gold(join(Array.from({length: 5}, (_, i) => { const a = (i / 5) * TAU; return put(bolt(0.026), [Math.sin(a) * 0.595, MID + Math.cos(a) * 0.595, 0.21], [PI / 2, 0, 0]) })), f)
  // ---- Big Gloop himself: a star of goo that swells where it comes out and hangs a little at the front
  const rows = [], N = ORDER, at = (i, z, k, sink = 0) => { const a = (i / N) * TAU, q = R * k * star(a, 0.36) * (1 + 0.012 * Math.sin(a * 7 + z * 9)); return [Math.sin(a) * q, MID - sink + Math.cos(a) * q, z] }
  for (const [z, k] of [[0.2, 0.93], [0.24, 1.0], [0.3, 1.04], [0.38, 1.0], [0.52, 0.955], [0.68, 0.955], [0.82, 0.985], [0.91, 1.02], [0.965, 1.015]]) rows.push(Array.from({length: N + 1}, (_, i) => at(i, z, k, 0.035 * ((z - 0.2) / 0.78) ** 2)))
  for (const q of [0.985, 0.94, 0.86, 0.72, 0.52, 0.28, 0]) rows.push(Array.from({length: N + 1}, (_, i) => { const a = (i / N) * TAU, r = q * star(a, 0.36); return skin(Math.sin(a) * r, Math.cos(a) * r) }))
  const pos = []
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const [a, b, c, e] = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]]; pos.push(...a, ...c, ...b, ...a, ...e, ...c) }
  s.add('ooze', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...f, ...BODY, smooth: 75})
  // his mouth: a wide sad arch. Dark hollow, wet gum, a tongue, and lips that are one thick roll of goo
  const arch = [[-0.46, -0.47], [-0.49, -0.3], [-0.41, -0.12], [-0.24, -0.02], [0, 0.015], [0.24, -0.02], [0.41, -0.12], [0.49, -0.3], [0.46, -0.47], [0.3, -0.4], [0, -0.36], [-0.3, -0.4]]
  const fan = (list, out, m) => { const p = [], c = skin(...m, out); list.forEach((q, i) => p.push(...c, ...skin(...list[(i + 1) % list.length], out), ...skin(...q, out))); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)) }
  s.add('enamel', fan(arch, 0.008, [0, -0.2]), {...f, a: '#12210a', b: '#070d04', c: '#1c3410', wear: 0, rough: 0.12, smooth: 60})
  s.add('enamel', melt([[[skin(-0.3, -0.33, -0.012), 0.03], [skin(0, -0.27, -0.006), 0.055], [skin(0.3, -0.33, -0.012), 0.03]], [[skin(0, -0.27, 0.0), 0.05], [skin(0.02, -0.37, 0.012), 0.04]]], {cell: 0.022, blend: 0.03}), {...f, ...GUM, a: '#a8344a', c: '#d85a6c', smooth: 60})
  s.add('ooze', tube([...arch, arch[0]].map(([u, v]) => skin(u, v, 0.006)), t => 0.034 + 0.01 * Math.cos((t - 0.33) * TAU), {n: 10, steps: 60}), {...f, ...BODY})
  // three eyes under heavy lids, all three a little wet
  for (const [u, v, r, look] of [[-0.47, 0.22, 0.092, 0.1], [0, 0.36, 0.088, 0], [0.47, 0.22, 0.092, -0.1]]) {
    const c = skin(u, v, 0.012), m = FACE.clone().multiply(aim(c, [u * 0.25 + look * 0.4, -0.12, 1], [0, 0, 1]))
    s.add('eye', ball(r, 3), {matrix: m, a: '#f6f0e2', b: '#c8b8c0', smooth: 60})
    s.add('eye', turned([[r * 0.52, r * 0.862], [r * 0.4, r * 0.935], [0, r * 1.012]], 22), {matrix: m, turn: [PI / 2, 0, 0], a: '#58a01e', b: '#28560c', smooth: 60})
    s.add('eye', turned([[r * 0.28, r * 0.985], [r * 0.15, r * 1.02], [0, r * 1.032]], 18), {matrix: m, turn: [PI / 2, 0, 0], a: '#0a0a08', b: '#050504', smooth: 60})
    s.add('eye', ball(r * 0.11, 1), {matrix: m, at: [-r * 0.2, r * 0.26, r * 0.98], a: '#ffffff', b: '#ffffff', smooth: 60})
    // lids: the upper one hangs, more on the outside
    const lid = (from, to, k, lift) => tube(Array.from({length: 9}, (_, i) => { const a = from + ((to - from) * i) / 8; return [Math.sin(a) * r * 1.03, Math.cos(a) * r * 0.9 + lift, r * 0.42 + 0.02 * Math.cos(a)] }), t => k * (0.4 + 0.6 * Math.sin(PI * t) ** 0.6), {n: 9, steps: 18})
    s.add('ooze', lid(-1.75 + u * 0.6, 1.75 + u * 0.6, 0.032, 0.004), {matrix: m, ...BODY}), s.add('ooze', lid(PI - 1.2, PI + 1.2, 0.02, 0), {matrix: m, ...BODY})
  }
  // a tear, and a drop from his chin
  s.add('ooze', melt([[[skin(0.6, 0.1, 0.004), 0.012], [skin(0.63, 0.0, 0.006), 0.02], [skin(0.635, -0.04, 0.006), 0.022]]], {cell: 0.012, blend: 0.012}), {...f, a: '#b8e8d0', b: '#3a8a70', c: '#ffffff', k: [0.8, 0, 0, 1], smooth: 60})
  for (let i = 0; i < 3; i++) s.add('ooze', put(turned([[0, 0], [1, 0.1], [0.9, 0.7], [0, 1]], 14), [0, 0, 0], [0, 0, 0], [0.05 + 0.04 * d(), 0.012, 0.04 + 0.03 * d()]), {at: [d(-0.4, 0.4), 0.486, d(0.72, 0.9)], ...f, ...GOO})
  // ---- the same stand, small, under Wrack and Plasmo. The name plates of the old ones stay in front
  for (const z of [-7.6, -11.8]) {
    const x = -3.14
    iron(eight(0.452 * K, 0.08, 0.45, 0.012), {at: [x, 0, z]})
    dark(eight(0.486 * K, 0.03, 0.12, 0.014), {at: [x, 0, z]})
    copper(eight(0.478 * K, 0.42, 0.5, 0.014), {at: [x, 0, z]})
    dark(turned([[0.44, 0.49], [0.44, 0.53], [0.425, 0.54], [0, 0.54]], 28), {at: [x, 0, z]})
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, c = a + PI / 8
      copper(block(0.05, 0.3, 0.05, 0.012), {at: [x + Math.sin(c) * 0.456 * K, 0.27, z + Math.cos(c) * 0.456 * K], turn: [0, c, 0]})
      for (const y of [0.19, 0.36]) gold(bolt(0.01), {matrix: aim([x + Math.sin(c) * (0.456 * K + 0.024), y, z + Math.cos(c) * (0.456 * K + 0.024)], [Math.sin(c), 0, Math.cos(c)])})
      if (i % 2) portLamp(s, 0.05, new T.Matrix4().makeTranslation(x + Math.sin(a) * 0.455, 0.275, z + Math.cos(a) * 0.455).multiply(new T.Matrix4().makeRotationY(a)), {bars: 2})
    }
  }
  return {group: s.finish()}
}
