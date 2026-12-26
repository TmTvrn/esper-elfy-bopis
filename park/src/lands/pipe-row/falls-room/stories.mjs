// The small things that say who works here: Pim the Scout under the drop that never falls, the mop that never finishes, four pairs of boots, and the board that counts the days since.
import {Set3, block, hull, turned, slab, tube, ring, ball, warp, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {COPPER, GOLD, DARK_IRON, TIMBER, SOOT, BANNER, YELLOW, GOO, CARD, SLOT, PLUM} from './looks.mjs'
import {aim, bolt, rivet, put, join, dice, chain, roundRect, splat, puddle} from './parts.mjs'
import {melt} from './sculpt.mjs'
export const ready = true
const GUM = {a: '#ffffff', b: '#d0b8a0', c: '#ffffff', wear: 0, rough: 0.24, coat: 0.9, smooth: 60}, DARKEYE = {a: '#0c0612', b: '#050208', smooth: 62}, GOLDEN = '#ffcc1e', DEEP = '#e8960c', VIOLET = '#5e22a8', LIME = '#b8ee2a', TEALISH = '#1c8a88',
  BRONZE = {a: '#8a5230', b: '#22120b', c: '#4a6a60', wear: 0.55, rough: 0.3, smooth: 40}, EDGE = {...GOLD, smooth: 40}, IRON = {...DARK_IRON, smooth: 40}
const dome = (r, n = 16) => put(turned([[r, -r * 0.5], [r, 0], [r * 0.87, r * 0.5], [r * 0.5, r * 0.87], [0, r]], n), [0, 0, 0], [PI / 2, 0, 0])

/** Pim the Scout, a vinyl toy half a meter high. Three eyes, because one has to watch the drop. */
function pim(s) {
  const X = 1.755, Z = -4.6, Y = 0.716, spin = -0.32, m = new T.Matrix4().makeRotationY(spin).setPosition(X, Y, Z), gum = (g, tint, o = {}) => s.add('vinyl', g, {matrix: m, ...GUM, tint, ...o}), bar = (p, r, tint, n = 9) => gum(tube(p, r, {n, steps: 12}), tint)
  // the stand: three rolls of old bronze, a lit brass top and one small lamp
  const base = (g, o) => s.add('brass', g, {at: [X, 0, Z], ...BRONZE, ...o})
  base(turned([[0.25, 0.36], [0.285, 0.44], [0.3, 0.452], [0.302, 0.475], [0.288, 0.49], [0.282, 0.5], [0.282, 0.585], [0.29, 0.592], [0.29, 0.612], [0.278, 0.622], [0.24, 0.626], [0.236, 0.632], [0.236, 0.684], [0.226, 0.69]], 34))
  s.add('brass', turned([[0.232, 0.676], [0.246, 0.68], [0.248, 0.704], [0.238, 0.714], [0.222, 0.71], [0.215, 0.706], [0.2, 0.704]], 44), {at: [X, 0, Z], ...EDGE})
  s.add('enamel', turned([[0.216, 0.703], [0.205, 0.711], [0, 0.712]], 40), {at: [X, 0, Z], a: '#dc9a26', b: '#7a4412', c: '#f0b84a', wear: 0.6, rough: 0.2, smooth: 40})
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.13; s.add('brass', bolt(0.012), {matrix: aim([X + Math.sin(a) * 0.282, 0.542, Z + Math.cos(a) * 0.282], [Math.sin(a), 0, Math.cos(a)]), ...EDGE}) }
  { const a = spin + 0.02, q = new T.Matrix4().makeRotationY(a).setPosition(X + Math.sin(a) * 0.234, 0.655, Z + Math.cos(a) * 0.234); s.add('brass', slab(roundRect(0.13, 0.044, 0.018, 2), 0.012, 0.004), {matrix: q, ...EDGE}), s.add('lamp', block(0.1, 0.02, 0.012, 0.004), {matrix: q, at: [0, 0, 0.012], ...SLOT, k: [1.7, 0, 0, 1], smooth: 40}) }
  // boots, body, collar
  for (const e of [-1, 1]) {
    gum(warp(ball(1, 2), (x, y, z) => [e * 0.052 + x * 0.046, Math.max(0, 0.034 + y * 0.04), 0.022 + z * 0.062]), VIOLET)
    gum(turned([[0.036, 0.04], [0.043, 0.05], [0.043, 0.066], [0.036, 0.072]], 16), '#8a4ad8', {at: [e * 0.05, 0, 0.0]})
    bar([[e * 0.05, 0.05, 0], [e * 0.045, 0.12, 0]], 0.034, GOLDEN)
  }
  const G = new T.Color(GOLDEN), D = new T.Color(DEEP)
  gum(turned([[0, 0.066], [0.06, 0.07], [0.09, 0.1], [0.096, 0.14], [0.084, 0.185], [0.06, 0.215], [0.04, 0.23]], 24), (x, y) => D.clone().lerp(G, Math.min(1, (y - 0.05) / 0.09)))
  gum(warp(ball(1, 2), (x, y, z) => [x * 0.052, 0.13 + y * 0.05, 0.062 + z * 0.036]), '#ffd45a')
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.35; gum(hull([[-0.034, 0.02, -0.02], [0.034, 0.02, -0.02], [0, -0.045, 0.034], [0, -0.004, 0.03], [-0.026, 0.012, 0.01], [0.026, 0.012, 0.01], [0, 0.024, -0.02]]), i % 2 ? '#7a34c8' : VIOLET, {at: [Math.sin(a) * 0.066, 0.212 + 0.004 * (i % 2), Math.cos(a) * 0.066], turn: [0, a, 0]}) }
  // head: wider than high, cheeks low
  gum(warp(ball(1, 2), (x, y, z) => [x * 0.146 * (1 + 0.07 * Math.max(0, -y)), 0.33 + y * 0.118, z * 0.124]), (x, y) => D.clone().lerp(G, Math.min(1, 0.35 + (y - 0.21) / 0.1)))
  for (const [x, y, r] of [[-0.066, 0.338, 0.03], [0.066, 0.338, 0.03], [0, 0.386, 0.026]]) {
    const z = 0.124 * Math.sqrt(1 - (x / 0.146) ** 2 - ((y - 0.33) / 0.118) ** 2)
    gum(ring(r * 1.02, 0.0055, {n: 18, m: 5}), DEEP, {at: [x, y, z - 0.002], turn: [-(y - 0.33) * 3.2, x * 6.5, 0], size: [0.96, 1.12, 1]})
    s.add('eye', dome(r, 18), {matrix: m, at: [x, y, z - 0.008], turn: [-(y - 0.33) * 3, x * 5, 0], size: [0.92, 1.1, 0.62], ...DARKEYE})
    gum(dome(r * 0.34, 9), '#ffffff', {at: [x - r * 0.26, y + r * 0.4, z + r * 0.42]}), gum(dome(r * 0.17, 7), '#ffd070', {at: [x + r * 0.3, y - r * 0.4, z + r * 0.42]})
  }
  bar([[-0.03, 0.288, 0.114], [-0.008, 0.276, 0.119], [0.018, 0.279, 0.119], [0.036, 0.294, 0.112]], 0.0042, '#5a2008', 5)
  for (const e of [-1, 1]) gum(ball(0.02, 1), '#ff8a3c', {at: [e * 0.1, 0.3, 0.078], size: [1, 0.7, 0.5]})
  for (const e of [-1, 1]) bar([[e * 0.06, 0.43, 0], [e * 0.082, 0.468, 0.006], [e * 0.108, 0.488, 0.016]], 0.0125, GOLDEN), gum(ball(0.03, 2), LIME, {at: [e * 0.116, 0.5, 0.02]})
  // one hand says hello, the other carries the flag
  const hand = (p, k = 1) => { gum(ball(0.03 * k, 1), GOLDEN, {at: p}); for (let i = 0; i < 3; i++) gum(ball(0.0145 * k, 1), GOLDEN, {at: [p[0] + (i - 1) * 0.02, p[1] + 0.026 - 0.005 * (i - 1) ** 2, p[2] + 0.004], size: [0.9, 1.35, 0.9]}) }
  bar([[-0.07, 0.19, 0.01], [-0.125, 0.19, 0.03], [-0.168, 0.23, 0.045], [-0.178, 0.285, 0.05]], 0.024, GOLDEN), hand([-0.18, 0.305, 0.05])
  bar([[0.07, 0.19, 0.01], [0.13, 0.185, 0.04], [0.175, 0.215, 0.06], [0.182, 0.25, 0.066]], 0.024, GOLDEN), hand([0.186, 0.262, 0.068])
  const foot = [0.155, 0.17, 0.075], top = [0.285, 0.56, 0.06], at = t => foot.map((v, i) => v + (top[i] - v) * t)
  s.add('brass', tube([foot, top], 0.0085, {n: 8, steps: 1, straight: true}), {matrix: m, ...EDGE}), s.add('steel', tube([at(0.52), at(0.97)], 0.0105, {n: 8, steps: 1, straight: true}), {matrix: m, ...IRON}), s.add('brass', ball(0.018, 2), {matrix: m, at: top, ...EDGE})
  // the flag, a part of its own; its cloth ripples away from the pole and is torn into two tails
  const wave = s.part('flag', V(at(0.96)).applyMatrix4(m).toArray())
  wave.rotation.set(0, spin, -0.32, 'YXZ')
  const cloth = (w, h, z, notch) => { const n = 12, pos = [], y = (i, j) => { const u = i / n; return (j / 6 - 1) * h - 0.04 * u + 0 * j }, x = (i, j) => (i / n) * w * (1 - notch * (1 - Math.abs(j / 3 - 1)) * (i / n)), p = (i, j) => [x(i, j), y(i, j), z + 0.02 * Math.sin((i / n) * 8 + j * 0.25) * (i / n)]; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]) } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)) }
  s.add('cloth', cloth(0.3, 0.19, 0, 0.24), {into: 'flag', ...BANNER, a: '#6a22b0', side: 'both', smooth: 60})
  s.add('cloth', warp(splat(0.135, 0.004), (x, y, z) => { const u = (x + 0.13) / 0.3; return [x + 0.13, y - 0.1 - 0.04 * u, z + 0.02 * Math.sin(u * 8 + 0.75) * u + 0.002] }), {into: 'flag', a: '#e6d62a', b: '#8a7a10', c: '#fff06a', smooth: 40, side: 'both'})
}

/** Bucket and mop on a steel tray that lies over the trough. */
function mop(s) {
  const steel = (g, o) => s.add('steel', g, {...IRON, ...o}), T0 = 0.462
  s.add('steel', block(1.33, 0.03, 0.72, 0.008), {...IRON, a: '#34302f', b: '#141214', c: '#5a3420', rough: 0.36, coat: 0.3, wet: true, smooth: 40, at: [1.385, T0 - 0.015, -3.55]})
  for (const e of [-1, 1]) steel(block(1.36, 0.045, 0.025, 0.007), {at: [1.385, T0 + 0.001, -3.55 + e * 0.355]}), steel(block(0.025, 0.045, 0.72, 0.007), {at: [1.385 + e * 0.67, T0 + 0.001, -3.55]})
  for (const x of [0.78, 1.99]) for (const z of [-3.27, -3.83]) s.add('brass', bolt(0.014), {at: [x, T0, z], ...EDGE})
  const B = [1.885, T0, -3.6], R = 0.2, r = 0.142, H = 0.39, tin = {a: '#b4aca0', b: '#6a4a34', c: '#7a7068', wear: 0.9, rough: 0.26, smooth: 40}, st = (g, o) => s.add('enamel', g, {at: B, ...tin, ...o}), side = y => r + ((R - r) * y) / H
  const bad = g => warp(g, (x, y, z) => { const a = Math.atan2(x, z), k = 1 - 0.035 * Math.exp(-(((a + 1.4) / 0.35) ** 2) - ((y - 0.2) / 0.09) ** 2) + 0.012 * Math.cos(2 * a) * (y / H); return [x * k, y, z * k] })
  st(bad(turned([[0, 0.012], [r * 0.95, 0.012], [r + 0.004, 0], [r + 0.01, 0.006], [r + 0.012, 0.024], [side(0.032), 0.032], [side(0.2), 0.2], [side(0.3), 0.3], [side(0.308) + 0.007, 0.308], [side(0.322) + 0.007, 0.322], [side(0.33), 0.33], [R, H - 0.012], [R + 0.012, H - 0.01], [R + 0.018, H], [R + 0.01, H + 0.012], [R - 0.004, H + 0.008], [R - 0.012, H - 0.01], [side(0.25) - 0.008, 0.25], [0, 0.24]], 40)))
  for (const e of [-1, 1]) st(slab(roundRect(0.05, 0.07, 0.014, 2), 0.012, 0.004), {turn: [0, e * PI / 2 + 0.35, 0], at: [B[0] + Math.sin(e * PI / 2 + 0.35) * side(0.33), T0 + 0.33, B[2] + Math.cos(e * PI / 2 + 0.35) * side(0.33)]})
  { const a = 0.35, q = t => [B[0] + Math.cos(t) * (R + 0.012) * Math.cos(a), T0 + 0.33 - Math.sin(t) * 0.09, B[2] - Math.cos(t) * (R + 0.012) * Math.sin(a) + Math.sin(t) * (R + 0.02) * 1.0]; st(tube(Array.from({length: 13}, (_, i) => q((i / 12) * PI)).map(p => p), 0.0065, {n: 6, steps: 28}), {at: [0, 0, 0]}) }
  // the mark, stenciled on by someone in a hurry
  const face = -0.5
  s.add('paper', warp(splat(0.17, 0.004), (x, y, z) => { const h = 0.17 + y, q = side(h) + z + 0.002, a = face + x / side(h); return [Math.sin(a) * q, h, Math.cos(a) * q] }), {at: B, a: '#d8ccb0', b: '#6a6054', c: '#fff6e0', wear: 1.2, smooth: 40})
  // goo: full to the brim, over the rim, down the side and out over the tray
  const over = (a, y, o) => [Math.sin(a) * (side(y) + o), y, Math.cos(a) * (side(y) + o)], A = 0.02
  s.add('ooze', turned([[R - 0.014, H - 0.04], [0.12, H - 0.022], [0, H - 0.016]], 26), {at: B, ...GOO, k: [2.2, 0.35, 0]})
  s.add('ooze', melt([
    [[[0, H - 0.02, 0.05], 0.036], [[0.0, H - 0.004, 0.13], 0.034], [over(A, H + 0.012, -0.004), 0.034], [over(A, H - 0.04, 0.016), 0.03], [over(A, H - 0.13, 0.014), 0.021], [over(A + 0.02, 0.17, 0.012), 0.014], [over(A + 0.02, 0.12, 0.014), 0.017], [over(A + 0.02, 0.085, 0.016), 0.028], [over(A + 0.02, 0.045, 0.018), 0.016], [over(A + 0.02, 0.012, 0.03), 0.034]],
    [[over(A - 0.38, H + 0.006, -0.012), 0.017], [over(A, H + 0.01, -0.002), 0.028], [over(A + 0.42, H + 0.006, -0.012), 0.017]], [[over(A + 0.32, H, 0.008), 0.018], [over(A + 0.33, H - 0.09, 0.012), 0.011], [over(A + 0.33, H - 0.12, 0.014), 0.015]],
    [[over(A - 0.4, 0.008, 0.05), 0.02], [over(A, 0.006, 0.07), 0.03], [over(A + 0.5, 0.008, 0.05), 0.022]],
  ], {cell: 0.018, blend: 0.028}), {at: B, ...GOO, k: [2.2, 0.35, 0]})
  s.add('ooze', puddle(0.26, 6, 0.014), {at: [B[0] - 0.1, T0 + 0.002, B[2] + 0.22], size: [1, 1, 0.5], ...GOO, k: [2.2, 0.35, 0]}), s.add('ooze', puddle(0.05, 9, 0.008), {at: [1.6, T0 + 0.001, -3.27], ...GOO, k: [2.2, 0.35, 0]}), s.add('ooze', puddle(0.03, 3, 0.008), {at: [1.5, T0 + 0.001, -3.25], ...GOO, k: [2.2, 0.35, 0]})
  // the mop leans on the rim. Its stick is old wood, dark where hands hold it
  const foot = V(1.585, T0 + 0.23, -3.47), top = V(1.93, 1.66, -3.52), way = top.clone().sub(foot).normalize(), m = aim(foot.toArray(), way.toArray()), long = top.distanceTo(foot)
  s.add('wood', turned([[0.021, 0], [0.0225, long * 0.3], [0.0205, long * 0.7], [0.0215, long * 0.96], [0.017, long * 0.99], [0, long]], 14), {matrix: m, a: '#a87444', b: '#4a2814', c: '#dcae74', wear: 0.5, along: 'y', smooth: 40})
  s.add('steel', turned([[0.031, 0.1], [0.036, 0.095], [0.036, 0.03], [0.042, 0.022], [0.042, 0.004], [0.06, -0.012], [0.09, -0.028], [0.096, -0.044], [0.09, -0.056], [0.06, -0.06]], 24), {matrix: m, ...IRON, a: '#4c5866'})
  const d = dice(5), cords = []
  for (let i = 0; i < 66; i++) {
    const a = (i / 66) * TAU * 3 + d(-0.1, 0.1), row = i % 3, far = (0.17 + 0.055 * row + d(-0.02, 0.05)) * (Math.sin(a) > 0.1 && Math.cos(a) < 0.55 ? 0.55 : 1), x0 = foot.x - 0.012 + Math.sin(a) * (0.035 + 0.018 * row), z0 = foot.z + Math.cos(a) * (0.035 + 0.018 * row), tight = Math.sin(a) > 0.1 ? 0.62 : 1, curl = tight * d(0.02, 0.055) * (d() < 0.5 ? -1 : 1), c = Math.cos(a), q = Math.sin(a), low = T0 + 0.013 + 0.008 * (2 - row)
    cords.push(tube([[x0, foot.y - 0.045, z0], [x0 + q * far * 0.22, foot.y - 0.1, z0 + c * far * 0.22], [x0 + q * far * 0.5 + c * curl * 0.5, T0 + 0.082 + 0.014 * (2 - row), z0 + c * far * 0.5 - q * curl * 0.5], [x0 + q * far * 0.78 - c * curl * 0.35, low + 0.012, z0 + c * far * 0.76 + q * curl * 0.35], [x0 + q * far * 1.0 + c * curl * 0.7, low, z0 + c * far * 0.96 - q * curl * 0.7], [x0 + q * far * 1.06 + c * curl * 1.5, low + 0.004, z0 + c * far * 1.0 - q * curl * 1.5]], t => 0.0118 * (0.72 + 0.4 * Math.sin(Math.min(1, t * 1.1) * PI * 0.9) + 0.06 * Math.sin(t * 40 + i)), {n: 6, steps: 10}))
  }
  s.add('rope', join(cords.filter((_, i) => i % 3)), {a: '#ffe6a8', b: '#c89a5c', c: '#fff2c8', smooth: 60}), s.add('rope', join(cords.filter((_, i) => i % 3 === 0)), {a: '#eacb88', b: '#a07a44', c: '#f6dca0', smooth: 60})
}

/** Four pairs of boots on a low bench, one of them back from a bad day. */
function boots(s) {
  const X = -3.275, Z = -2.33, plank = (g, o) => s.add('wood', g, {...TIMBER, along: 'z', ...o})
  for (const e of [-1, 0, 1]) plank(block(0.235, 0.045, 0.94, 0.012), {at: [X + e * 0.246, 0.43 + 0.003 * e, Z]})
  for (const e of [-1, 1]) { plank(block(0.7, 0.07, 0.06, 0.014), {at: [X, 0.372, Z + e * 0.36], along: 'x'}); for (const q of [-1, 1]) plank(block(0.075, 0.36, 0.075, 0.016), {at: [X + q * 0.3, 0.18, Z + e * 0.36], along: 'y'}), s.add('brass', bolt(0.014), {at: [X + q * 0.3, 0.452, Z + e * 0.36], ...EDGE}) }
  plank(block(0.05, 0.06, 0.72, 0.012), {at: [X + 0.3, 0.14, Z]})
  // one boot, toe toward +z, sole at 0
  const boot = (at, turn, tint, sole, k = 1, bent = 0, marked = false) => {
    const m = new T.Matrix4().makeRotationY(turn).scale(V(k, k, k)).setPosition(...at), gum = (g, t, o = {}) => s.add('vinyl', g, {matrix: m, ...GUM, tint: t, ...o})
    gum(warp(turned([[0.056, 0.05], [0.066, 0.075], [0.064, 0.12], [0.057, 0.17], [0.061, 0.24], [0.07, 0.31], [0.078, 0.314], [0.082, 0.328], [0.077, 0.342], [0.068, 0.344], [0.062, 0.33], [0.052, 0.24], [0, 0.23]], 16), (x, y, z) => [x * 0.94 + bent * (y / 0.34) ** 3, y - 0.03 * (z / 0.08) * (y > 0.28), z * 1.08 + 0.012 * Math.sin(y * 34) * (y < 0.2) + (y < 0.1 ? 0.01 : 0)]), tint)
    gum(warp(ball(1, 2), (x, y, z) => { const f = (z + 1) / 2; return [x * (0.056 + 0.018 * f), Math.max(0.018, 0.058 + y * (0.058 - 0.006 * f)), 0.064 + z * 0.125] }), tint)
    gum(slab(Array.from({length: 16}, (_, i) => { const a = (i / 16) * TAU, f = (1 - Math.cos(a)) / 2; return [Math.sin(a) * (0.062 + 0.02 * f) * (1 - 0.14 * Math.sin(f * PI)), -(0.064 - Math.cos(a) * 0.134)] }).reverse(), 0.026, 0.006), sole, {turn: [-PI / 2, 0, 0], size: [1, 1, 1]})
    gum(block(0.112, 0.022, 0.08, 0.007), sole, {at: [0, -0.006, -0.02]})
    for (const q of [-1, 1]) gum(ring(0.02, 0.005, {n: 10, m: 4, arc: PI}), sole, {at: [q * 0.076, 0.335, 0], turn: [0, PI / 2, 0]})
    if (marked) s.add('paper', warp(splat(0.085, 0.003), (x, y, z) => { const a = x / 0.063 + 0.9; return [Math.sin(a) * (0.063 + z), 0.225 + y, Math.cos(a) * (0.068 + z)] }), {matrix: m, a: '#3a1838', b: '#1c0c1c', wear: 0.9, smooth: 40})
  }
  const top = 0.458 + 0.012, row = [[-1.98, '#e8a516', '#8a5210'], [-2.21, TEALISH, '#0c4a4c'], [-2.45, '#6a28b4', '#34105c'], [-2.68, '#e8a516', '#8a5210']]
  row.forEach(([z, tint, sole], i) => { boot([X - 0.05 + 0.02 * (i % 2), top, z], 1.12 + 0.12 * Math.sin(i * 3), tint, sole, 1, i === 0 ? 0.015 : 0), boot([X + 0.03 + 0.03 * (i % 2), top, z + 0.125], 0.92 + 0.16 * Math.sin(i * 5 + 1), tint, sole, 1, i === 3 ? -0.02 : 0, true) })
  const P = [X - 0.05, top, -2.45], lip = a => [Math.sin(a) * 0.076, 0.34 - 0.03 * Math.cos(a), Math.cos(a) * 0.084], fall = (a, l, r) => [[lip(a), r * 1.1], [[Math.sin(a) * 0.082, 0.32 - l * 0.6, Math.cos(a) * 0.088], r * 0.75], [[Math.sin(a) * 0.078, 0.32 - l, Math.cos(a) * 0.084], r]]
  s.add('ooze', melt([Array.from({length: 10}, (_, i) => [lip((i / 9) * TAU), 0.015 + 0.004 * Math.sin(i * 4)]), [[[0, 0.335, -0.03], 0.034], [[0, 0.325, 0.035], 0.036]], fall(0.5, 0.17, 0.015), fall(1.2, 0.09, 0.013), fall(1.9, 0.13, 0.014), fall(3.6, 0.11, 0.014), fall(5.3, 0.08, 0.013)], {cell: 0.017, blend: 0.022}), {at: P, turn: [0, 1.2, 0], ...GOO, k: [2.2, 0.35, 0]})
}

/** Days since the last spill. Someone keeps it honest. */
function tally(s) {
  const at = [2.55, 4.12, -5.62], hang = s.part('tally', at), drop = 2.955 - at[1], f = {into: 'tally'}
  hang.rotation.set(0, -0.3, -0.035, 'YXZ'), hang.scale.set(0.93, 0.97, 1)
  const W = 1.0, H = 0.7, beam = (w, h, x, y, along) => s.add('wood', w > h ? hull([[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [-w / 2, -h / 2 + 0.014, 0.05], [w / 2, -h / 2 + 0.014, 0.05], [w / 2, h / 2 - 0.014, 0.05], [-w / 2, h / 2 - 0.014, 0.05]]) : block(w, h, 0.056, 0.014), {...f, at: [x, y + drop, w > h ? 0 : 0.024], a: '#8a5a22', b: '#35200e', c: '#d8a85c', wear: 0.6, along, smooth: 0})
  for (const e of [-1, 1]) beam(W - 0.09, 0.085, 0, e * (H / 2), 'x'), beam(0.085, H - 0.09, e * (W / 2), 0, 'y')
  for (const e of [-1, 1]) for (const q of [-1, 1]) { s.add('wood', block(0.15, 0.15, 0.07, 0.03), {...f, at: [e * W / 2, q * H / 2 + drop, 0.026], a: '#8a5a22', b: '#35200e', c: '#d8a85c', wear: 0.6, along: 'x', smooth: 0}); s.add('brass', turned([[0.05, 0], [0.05, 0.008], [0.036, 0.014], [0.03, 0.026], [0, 0.036]], 12), {...f, at: [e * W / 2, q * H / 2 + drop, 0.06], turn: [PI / 2, 0, 0], ...EDGE}) }
  for (const e of [-1, 0, 1]) s.add('wood', block(0.312, H - 0.05, 0.024, 0.006), {...f, at: [e * 0.316, drop, 0.004], a: '#2c2526', b: '#120d0f', c: '#5a4a44', wear: 0.35, along: 'y', smooth: 0})
  s.add('steel', block(W + 0.1, H + 0.02, 0.012, 0.004), {...f, at: [0, drop, -0.014], ...IRON})
  s.add('paper', splat(0.42, 0.008), {...f, at: [-0.26, drop - 0.005, 0.016], a: '#b8e81c', b: '#5a8a0c', c: '#eaff70', wear: 0.8, smooth: 40})
  for (const [x, y, r] of [[-0.12, -0.17, 0.016], [-0.105, -0.12, 0.008], [-0.35, 0.16, 0.009]]) s.add('paper', turned([[r, 0], [r * 0.7, 0.005], [0, 0.007]], 9), {...f, at: [x, y + drop, 0.016], turn: [PI / 2, 0, 0], a: '#b8e81c', b: '#5a8a0c', c: '#eaff70', wear: 0.8, smooth: 40})
  // chalk: a bundle of five, and three
  const chalk = (x0, y0, x1, y1, r = 0.0105) => s.add('paper', warp(tube([[x0, y0, 0], [(x0 + x1) / 2 + 0.004, (y0 + y1) / 2, 0], [x1, y1, 0]], t => r * (0.75 + 0.35 * Math.sin(t * 3 + x0 * 40)), {n: 6, steps: 7}), (x, y, z) => [x, y, z * 0.35]), {...f, at: [0, drop, 0.018], a: '#f0e27c', b: '#9a8a48', c: '#fff8b8', wear: 1.1, smooth: 40})
  for (let i = 0; i < 4; i++) chalk(0.0 + i * 0.064, 0.015 + 0.01 * Math.sin(i * 3), 0.012 + i * 0.064, 0.2 + 0.014 * Math.cos(i * 4))
  chalk(-0.04, 0.05, 0.245, 0.175)
  for (let i = 0; i < 3; i++) chalk(0.21 + i * 0.064, -0.17 + 0.012 * Math.sin(i * 2), 0.222 + i * 0.064, 0.0 + 0.012 * Math.cos(i * 3))
  // hooks and chains up to the beam
  for (const e of [-1, 1]) {
    const x = e * 0.36, y = drop + H / 2 + 0.04
    s.add('brass', ring(0.032, 0.009, {n: 14, m: 6}), {...f, at: [x, y + 0.034, 0.02], turn: [0, 0.5, 0], ...EDGE}), s.add('brass', turned([[0.02, 0], [0.02, 0.008], [0.01, 0.014]], 10), {...f, at: [x, y, 0.02], ...EDGE})
    s.add('steel', chain([x, y + 0.055, 0.02], [x, 0.06, 0.0], 0, 0.062, 0.0075), {...f, ...IRON})
  }
}

export function build() {
  const s = new Set3('stories')
  pim(s)
  mop(s)
  boots(s)
  tally(s)
  const group = s.finish(), flag = group.getObjectByName('flag'), board = group.getObjectByName('tally'), f0 = flag.rotation.y, b0 = board.rotation.z
  return {group, tick: t => { flag.rotation.y = f0 + 0.16 * Math.sin(t * 1.9) + 0.06 * Math.sin(t * 4.3), flag.scale.z = 1 + 0.5 * Math.sin(t * 2.6), board.rotation.z = b0 + 0.014 * Math.sin(t * 0.8) }}
}
