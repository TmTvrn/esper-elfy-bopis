import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, poly, line, curve, spark, rays, waves, halftone, dots, script, svg, rng} = K
const D = {}
export default D
const RL = 'stroke-linejoin="round" stroke-linecap="round"'
const drop = (x, y, r) => C(x + r * .25, y + r * .35, r, 'fill="#000" opacity=".28"') + C(x, y, r, 'fill="#fff" opacity=".22" stroke="#fff" stroke-width="2"') + C(x - r * .35, y - r * .35, r * .3, 'fill="#fff"')

// ---- SUNPOGO: one bouncing cream word, one glass sweet per flavor, a can sweating in the sun
const pogo = (y, shadow) => { const o = {f: ['titan-one', 400], w: 372, x: 254, y, a: .5, warp: W.arch(20), each: i => ({r: [-7, 5, -4, 7, -5, 4, -6][i], dy: [0, -.07, .02, -.05, .03, -.08, 0][i]})}
  const d = type('SUNPOGO', o).d; return P(d, `fill="${shadow}" stroke="${shadow}" stroke-width="18" transform="translate(0 9)" ${RL}`) + P(d, 'fill="#fff3d2"') }
const can = (c, hero, defs, id) => ({size: [508, 1000], draw(w, h) {
  const bg = lin([c.hi, c.mid, c.lo], [0, 0, 1, 0]), foot = lin([[c.lo, 0, 0], [c.lo, 1]], [0, 0, 0, 1]), r = rng(c.seed)
  return svg(w, h, [lin([c.lo, c.mid, c.mid, c.lo], [0, 0, 1, 0]), bg, foot, ...defs], [R(0, 0, w, h, `fill="${bg.url}"`), R(0, 0, w, h, `fill="${foot.url}" opacity=".6"`),
    P('M0 330C110 190 250 370 508 210V300C300 420 130 300 0 450Z', `fill="${c.swoosh}"`), P('M0 800C140 700 300 830 508 690V760C330 900 150 800 0 880Z', `fill="${c.swoosh2}"`),
    ...Array.from({length: 26}, () => drop(20 + r() * 470, 250 + r() * 560, 4 + r() ** 2 * 13)),
    pogo(182, c.shadow), script('sun in a tin', 162, 244, 17, `stroke="#fff3d2"`, .13), hero,
    R(0, 0, w, 38, 'fill="#cfd8e0"'), R(0, 38, w, 12, 'fill="#6f7d8c"'), R(0, h - 26, w, 26, 'fill="#aab6c2"'),
    T(c.name, {f: ['titan-one', 400], h: 70, x: 254, y: 880, a: .5}, `fill="#fff3d2" stroke="${c.shadow}" stroke-width="16" paint-order="stroke" ${RL}`),
    T(c.line, {f: ['outfit', 700], w: 350, x: 254, y: 935, a: .5}, 'fill="#fff"'), R(96, 0, 34, h, 'fill="#fff" opacity=".12"'), R(142, 0, 10, h, 'fill="#fff" opacity=".1"')]) }})
// coil: one peel wound three times, far side first and darker
{ const a = lin(['#8a4600', '#e08a00', '#ffb812', '#a85a00'], [0, 0, 1, 0]), f = lin(['#e98d00', '#ffd21f', '#fff6b0', '#ffc112', '#e08200'], [0, 0, 1, 0])
  const at = t => { const s = 1 - .012 * t; return [256 + 150 * s * Math.cos(t), 366 + t * 19.5 + 50 * s * Math.sin(t)] }
  const half = (k, front) => { const n = 40, pts = Array.from({length: n + 1}, (_, i) => at((k + i / n) * Math.PI)), hw = i => { const u = (k + i / n) / 6; return 29 * Math.min(1, .25 + u * 4, .25 + (1 - u) * 4) }
    const up = pts.map(([x, y], i) => [x, y - hw(i)]), dn = pts.map(([x, y], i) => [x, y + hw(i)]).reverse()
    return P(K.poly([...up, ...dn]), `fill="${front ? f.url : a.url}" stroke="#7a3f00" stroke-width="5" ${RL}`) + (front ? P(line(pts.slice(5, 34).map(([x, y], i) => [x, y - hw(i + 5) * .45])), `fill="none" stroke="#fffbe0" stroke-width="8" ${RL}`) : '') }
  const parts = [1, 3, 5].map(k => half(k, false)).concat([0, 2, 4].map(k => half(k, true)))
  // nearer turns cover farther ones, top to bottom
  const order = [0, 1, 2, 3, 4, 5].map(k => half(k, k % 2 === 0))
  D.coil = can({hi: '#0b6f70', mid: '#12969a', lo: '#04393f', swoosh: '#d9e521', swoosh2: '#35d6c4', shadow: '#02333a', seed: 3, name: 'COIL', line: 'Goes down in circles.'}, order.join(''), [a, f]) }
// petals: three glass petals of unequal size, two more drifting off
{ const g = lin(['#e9fbff', '#7fd6ff', '#2a78ea', '#1b2f9e'], [0, 0, .7, 1]), g2 = lin(['#ffffff', '#b5ecff', '#46a8ff'], [0, 0, .5, 1]); const cx = 254, cy = 555
  const petal = (a, s) => { const d = 'M0 0C-60 -40 -150 -150 -92 -208C-60 -240 -20 -228 0 -196C20 -228 60 -240 92 -208C150 -150 60 -40 0 0Z'
    return G([P(d, 'fill="#5d0b2e" opacity=".4" transform="translate(12 16)"'), P(d, `fill="${g.url}" stroke="#eaffff" stroke-width="6"`), P('M0 -20C-44 -66 -96 -140 -68 -176C-40 -208 -6 -180 0 -150C6 -180 40 -208 68 -176C96 -140 44 -66 0 -20Z', `fill="${g2.url}" opacity=".6"`), P('M-84 -150C-102 -182 -78 -208 -52 -212', `fill="none" stroke="#fff" stroke-width="12" ${RL}`), P('M0 -30V-150', `stroke="#fff" stroke-width="4" opacity=".7" ${RL}`)], `transform="translate(${cx} ${cy}) rotate(${a}) scale(${s})"`) }
  D.petals = can({hi: '#f1561f', mid: '#ff7a2a', lo: '#8c0f3c', swoosh: '#ffc53a', swoosh2: '#ff3f7a', shadow: '#5d0b2e', seed: 8, name: 'PETALS', line: 'Blooms on the way down.'}, [petal(-8, 1.04), petal(112, .92), petal(-128, .98), `<g transform="translate(140 420)">${petal(0, 1).replace(`translate(${cx} ${cy}) rotate(0) scale(1)`, 'translate(0 0) rotate(-55) scale(.3)')}</g>`, `<g transform="translate(372 744)">${petal(0, 1).replace(`translate(${cx} ${cy}) rotate(0) scale(1)`, 'translate(0 0) rotate(125) scale(.34)')}</g>`, C(cx, cy, 34, 'fill="#ffe45c" stroke="#fff" stroke-width="7"'), dots(14, 5, cx - 22, cy - 22, 44, 44, 3, 5, 'fill="#e0562a"')].join(''), [g, g2]) }
// stars: seven-armed, soft and clear, tumbling
{ const g = rad(['#ffffff', '#ffb3ee', '#f03ab4', '#8a1590'], [.36, .3, .8])
  const st = (x, y, r, rot) => { const pts = Array.from({length: 14}, (_, i) => { const a = rot + i * Math.PI / 7, q = i % 2 ? r * .6 : r * (i % 4 ? .88 : 1.05); return [x + q * Math.sin(a), y - q * Math.cos(a)] }), d = curve(pts, true, .7)
    return P(d, 'fill="#14063a" opacity=".45" transform="translate(10 16)"') + P(d, `fill="${g.url}" stroke="#ffd9f7" stroke-width="5"`) + P(curve(pts.map(([a, b]) => [x + (a - x) * .56, y + (b - y) * .56]), true, .7), 'fill="#fff" opacity=".22"') + E(x - r * .28, y - r * .34, r * .2, r * .11, `fill="#fff" transform="rotate(-35 ${x - r * .28} ${y - r * .34})"`) }
  D.stars = can({hi: '#4420a8', mid: '#5b2fd0', lo: '#160a4a', swoosh: '#ff4fb8', swoosh2: '#27d3f0', shadow: '#14063a', seed: 12, name: 'STARS', line: 'Seven points. No waiting.'}, [st(224, 472, 142, .15), st(330, 660, 100, -.3), st(150, 700, 70, .5), st(394, 380, 44, .2), P(spark(116, 340, 28), 'fill="#fff"'), P(spark(408, 540, 34), 'fill="#fff3a0"'), P(spark(226, 780, 18), 'fill="#fff"')].join(''), [g]) }

// ---- MINTKIND: the whole front is the slide tin, lid pushed back on one pale leaf mint
D.mints = {size: [1000, 406], draw(w, h) {
  const metal = lin(['#f4fbf9', '#a9c4bf', '#e8f4f1', '#6e918c'], [0, 0, 0, 1]), lid = lin(['#149080', '#0b6e63', '#06483f'], [0, 0, 0, 1]), well = lin(['#41605c', '#a8c3be'], [0, 0, 0, 1]), mint = lin(['#d6f7c8', '#8fd491', '#4ea266'], [0, 0, 1, 1]), pill = rad(['#ffffff', '#eef5f2', '#9fb8b3'], [.38, .3, .8])
  const word = type('Mintkind', {f: ['outfit', 700], w: 484, x: 62, y: 220})
  const leaf = 'M868 72C960 130 968 262 866 336C768 270 776 140 868 72Z'
  return svg(w, h, [metal, lid, well, mint, pill], [R(0, 0, w, h, `fill="${metal.url}"`, 80), R(16, 16, w - 32, h - 32, `fill="${well.url}"`, 66), dots(70, 6, 730, 40, 240, 320, 2, 5, 'fill="#e8fff6" opacity=".7"'),
    P(leaf, 'fill="#173f38" opacity=".45" transform="translate(10 14)"'), P(leaf, `fill="${mint.url}" stroke="#e6ffdc" stroke-width="7"`), P('M866 310C856 240 858 170 868 110M862 262Q828 250 814 214M860 210Q830 196 822 166M864 242Q904 224 912 190M862 182Q892 166 894 142', `fill="none" stroke="#2f7d4b" stroke-width="9" ${RL}`), dots(50, 9, 810, 130, 120, 160, 1.5, 3.5, 'fill="#fff"'),
    R(22, 24, 738, 370, 'fill="#062f2a" opacity=".4"', 150), R(14, 14, 730, 376, `fill="${lid.url}" stroke="#bfe6de" stroke-width="7"`, 150), P('M70 120C80 70 120 48 190 44H560', `fill="none" stroke="#fff" stroke-width="9" opacity=".35" ${RL}`),
    P(word.d, 'fill="#04352e" transform="translate(5 7)"'), P(word.d, 'fill="#fff"'), ...word.d.split('Z').filter(Boolean).map(c => { const q = [...c.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)], X = q.map(m => +m[1]), Y = q.map(m => +m[2]); return Math.max(...Y) - Math.min(...Y) < 46 && Math.max(...X) - Math.min(...X) < 46 && Math.min(...Y) < word.y0 + 20 ? P(c + 'Z', 'fill="#9df0b4" stroke="#9df0b4" stroke-width="7"') : '' }),
    E(652, 190, 62, 116, 'fill="#043a33" opacity=".55" transform="translate(9 9)"'), E(652, 190, 62, 116, `fill="${pill.url}"`), E(632, 140, 16, 40, 'fill="#fff" transform="rotate(20 632 140)"'),
    T('Fresh. Polite about it.', {f: ['outfit', 600], w: 400, x: 72, y: 312}, 'fill="#b8f2d6"'), script('breathe toward your friends', 74, 358, 17, 'stroke="#7fd3bb"', .13)]) }}

// ---- SOLARCHEW: three sleepy lids, a hand-cut sun with a sugared chew at its heart, the pink wave
D.solar = {size: [638, 1000], draw(w, h) {
  const cream = lin(['#fffaea', '#ffe9c4'], [0, 0, 0, 1]), pink = lin(['#ff3d78', '#d9135c', '#a30845'], [0, 0, 0, 1]), sun = rad(['#ffe95c', '#ffbf1f', '#ff8a12'], [.4, .36, .75]), chew = lin(['#ff6a9c', '#d5135f'], [0, 0, 0, 1]), goo = rad(['#fbff9a', '#c9e02a', '#8fae10'], [.5, .4, .7])
  const cx = 319, cy = 414, ray = []
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, p = (q, o) => [cx + q * Math.sin(a + o), cy - q * Math.cos(a + o)], L = i % 2 ? 232 : 260; ray.push(P(`M${p(160, -.06)}C${p(190, .08)} ${p(L - 40, -.14)} ${p(L, .04)}C${p(L - 46, -.02)} ${p(196, .2)} ${p(160, .08)}Z`, `fill="${i % 2 ? '#ffa21a' : '#ff6a1f'}" stroke="${i % 2 ? '#ffa21a' : '#ff6a1f'}" stroke-width="7" ${RL}`)) }
  const lid = x => P(`M${x - 34} 74Q${x} 108 ${x + 34} 74M${x - 24} 86l-10 14M${x} 91v18M${x + 24} 86l10 14`, `fill="none" stroke="#7a2a1a" stroke-width="9" ${RL}`)
  const word = type('Solarchew', {f: ['oleo-script', 700], w: 530, x: 319, y: 814, a: .5, warp: (x, y) => [x, y - (x - 319) * .13]})
  return svg(w, h, [cream, pink, sun, chew, goo], [R(0, 0, w, h, `fill="${cream.url}"`), lid(170), lid(319), lid(468), ...ray, C(cx, cy, 150, `fill="${sun.url}"`), C(cx, cy, 134, 'fill="none" stroke="#fff6b0" stroke-width="6"'),
    G([R(-92, -76, 184, 164, 'fill="#8a2a00" opacity=".3" transform="translate(10 14)"', 44), R(-92, -82, 184, 164, `fill="${chew.url}"`, 44), P('M-62 -20C-50 -66 50 -74 66 -28C84 20 40 62 -4 58C-48 56 -72 26 -62 -20Z', `fill="${goo.url}" stroke="#ff9fc0" stroke-width="8"`), E(-28, -28, 20, 10, 'fill="#fff" transform="rotate(-30 -28 -28)"'), dots(95, 3, -86, -76, 172, 152, 1.8, 5.5, 'fill="#fff" opacity=".8"')], `transform="translate(${cx} ${cy}) rotate(-12)"`),
    P('M0 690C110 610 220 730 360 672S560 590 638 640V1000H0Z', `fill="${pink.url}"`), P('M0 690C110 610 220 730 360 672S560 590 638 640', 'fill="none" stroke="#ffb21a" stroke-width="12"'),
    P(word.d, 'fill="#6d0030" stroke="#6d0030" stroke-width="16" transform="translate(4 9)" stroke-linejoin="round"'), P(word.d, 'fill="#fff6dd"'),
    P('M118 872Q300 892 512 824', `fill="none" stroke="#ffd23a" stroke-width="13" ${RL}`), P('M548 846l24 -2M536 868l18 16', `fill="none" stroke="#ffd23a" stroke-width="9" ${RL}`),
    T('Chewy till sundown.', {f: ['outfit', 700], w: 340, x: 319, y: 930, a: .5}, 'fill="#fff"'), script('kept warm by two suns', 160, 968, 17, 'stroke="#ffc9da"', .13)]) }}

// ---- VOID SNACKS: wet balloon letters on a black hole, one puff per bag
const star4 = (x, y, r, col) => P(spark(x, y, r), `fill="${col}"`)
const balloon = (text, y, wd, cols, hgt) => { const n = text.length, F = ['bagel-fat-one', 400]
  const whole = type(text, {f: F, w: wd, h: hgt, x: 338, y, a: .5})
  // letters are placed one by one so each can take its own color
  let out = P(whole.d, `fill="#0a0312" stroke="#0a0312" stroke-width="34" ${RL}`)
  const parts = whole.d.split('Z').filter(Boolean), adv = []
  const solo = [...text].map(ch => type(ch, {f: F, s: 100}).w), tot = solo.reduce((a, b) => a + b, 0)
  let acc = whole.x0; solo.forEach(s => { acc += s / tot * whole.w; adv.push(acc) })
  const by = cols.map(() => '')
  for (const p of parts) { const xs = [...p.matchAll(/[ML](-?[\d.]+) /g)].map(m => +m[1]), m = (Math.min(...xs) + Math.max(...xs)) / 2; let i = adv.findIndex(a => m < a); if (i < 0) i = n - 1; by[i] += p + 'Z' }
  by.forEach((d, i) => { out += P(d, `fill="${cols[i][1]}" transform="translate(0 7)"`) + P(d, `fill="${cols[i][0]}" stroke="${cols[i][1]}" stroke-width="3"`) })
  let x = whole.x0; solo.forEach((s, i) => { const q = s / tot * whole.w, top = whole.y0 + whole.h * .2; out += P(`M${x + q * .22} ${top + whole.h * .2}Q${x + q * .2} ${top} ${x + q * .46} ${top - 4}`, `fill="none" stroke="#fff" stroke-width="9" opacity=".9" ${RL}`); x += q })
  return out }
const VC = [['#b63cff', '#5b0f9e'], ['#ff8a12', '#b84300'], ['#1ea7ff', '#0a4fc0'], ['#ff3355', '#a80c33'], ['#ffc814', '#c46d00'], ['#6fe01c', '#2b8a0a']]
const voidBag = (c, hero, defs) => ({size: [676, 1000], draw(w, h) {
  const bag = lin([c.hi, c.mid, c.lo], [0, 0, 1, 1]), hole = rad([['#000000', 0], ['#12041f', .6], ['#2a0b46', 1]], [.5, .5, .55]), r = rng(c.seed)
  const blob = curve(Array.from({length: 30}, (_, i) => { const a = i / 30 * 6.283, q = (i % 2 ? 1 : 1.07) + r() * .05; return [338 + 292 * q * Math.sin(a) * (1 - .0), 486 - 428 * q * Math.cos(a) * .98] }).map(([x, y]) => [Math.max(24, Math.min(652, x)), Math.max(34, y)]), true, 1)
  const splat = [[58, 110, 30], [628, 190, 22], [40, 560, 24], [636, 640, 34], [70, 878, 40], [604, 896, 26], [96, 46, 12], [600, 60, 16]].map(([x, y, q], i) => C(x, y, q, `fill="${VC[i % 6][0]}" stroke="#0a0312" stroke-width="7"`) + C(x - q * .3, y - q * .3, q * .26, 'fill="#fff"')).join('')
  return svg(w, h, [bag, hole, ...defs], [R(0, 0, w, h, `fill="${bag.url}"`), halftone(0, 0, w, h, 26, (u, v) => .34 * Math.abs(u - .5), `fill="${c.lo}" opacity=".6"`), R(0, 0, w, 20, `fill="${c.lo}"`), R(0, h - 20, w, 20, `fill="${c.lo}"`),
    P(blob, `fill="none" stroke="${c.drip}" stroke-width="30"`), P(blob, `fill="${hole.url}"`), dots(60, c.seed, 60, 80, 556, 780, 1, 3.5, 'fill="#fff" opacity=".7"'), splat,
    balloon('VOID', 232, 510, VC.slice(0, 4), 164), balloon('SNACKS', 368, 540, [VC[3], VC[2], VC[5], VC[1], VC[0], VC[3]], 108),
    star4(94, 250, 34, '#fff3a0'), star4(590, 420, 30, '#8ef3ff'), star4(110, 700, 24, '#ff9ae0'), hero,
    T(c.name, {f: ['bagel-fat-one', 400], h: 80, x: 338, y: 874, a: .5, warp: W.arch(16)}, `fill="#fff3d6" stroke="#0a0312" stroke-width="30" paint-order="stroke" ${RL}`),
    T(c.line, {f: ['space-grotesk', 700], w: 430, x: 338, y: 950, a: .5}, 'fill="#fff" stroke="#0a0312" stroke-width="10" paint-order="stroke" stroke-linejoin="round"')]) }})
const crumbs = (seed, col) => dots(70, seed, 150, 420, 380, 340, 2, 8, `fill="${col}"`)
{ const g = rad(['#ffe37a', '#ff9b1c', '#d9520a', '#8c2c00'], [.4, .3, .8])
  const cres = (x, y, s, rot) => { const d = 'M-30 -170C110 -170 180 -40 150 60C110 180 -60 200 -160 110C-60 130 40 90 50 0C60 -76 30 -130 -30 -170Z'; return G([P(d, 'fill="#000" opacity=".5" transform="translate(12 18)"'), P(d, `fill="${g.url}" stroke="#5a1c00" stroke-width="7" ${RL}`), dots(55, 4, -10, -140, 150, 260, 3, 9, 'fill="#ffc83d" opacity=".75"'), dots(26, 7, 0, -110, 130, 220, 2, 6, 'fill="#b23a06"'), P('M30 -144C90 -120 134 -60 134 6', `fill="none" stroke="#fff3b8" stroke-width="13" ${RL}`)], `transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`) }
  D.moons = voidBag({hi: '#ffb02a', mid: '#ff6a12', lo: '#b02a00', drip: '#ffd93a', seed: 5, name: 'CRESCENTS', line: 'Puffed on the dark side.'}, crumbs(8, '#ff9b1c') + cres(316, 600, 1.12, 12) + cres(506, 690, .46, -40) + cres(160, 486, .34, 130), [g]) }
{ const g = rad(['#f4ff8a', '#b6e81c', '#63a80a', '#2c5c00'], [.4, .32, .75])
  const ring = (x, y, rx, rot) => { const ry = rx * .82, d = (a, b) => `M${-a} 0a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`; return G([P(d(rx, ry) + d(rx * .42, ry * .36), 'fill="#000" opacity=".5" fill-rule="evenodd" transform="translate(12 20)"'), P(d(rx, ry) + d(rx * .42, ry * .36), `fill="${g.url}" fill-rule="evenodd" stroke="#1f4200" stroke-width="7"`), P(`M${-rx * .74} ${-ry * .2}C${-rx * .66} ${-ry * .7} ${-rx * .1} ${-ry * .85} ${rx * .36} ${-ry * .72}`, `fill="none" stroke="#fbffd0" stroke-width="${rx * .09}" ${RL}`),
    ...Array.from({length: 26}, (_, i) => { const a = i * 2.4, q = .58 + (i % 4) * .09; return C(rx * q * Math.cos(a), ry * q * Math.sin(a), rx * (.022 + (i % 3) * .012), `fill="${i % 3 ? '#e8ff5c' : '#3f7a00'}"`) })], `transform="translate(${x} ${y}) rotate(${rot})"`) }
  D.rings = voidBag({hi: '#b8f41e', mid: '#52c81a', lo: '#14702a', drip: '#d8ff3a', seed: 9, name: 'RINGS', line: 'The middle is extra void.'}, crumbs(3, '#b6e81c') + ring(318, 600, 172, -12) + ring(508, 700, 72, 25) + ring(160, 500, 56, -30), [g]) }
{ const g = lin(['#ff77d9', '#c22ac0', '#6d128f'], [0, 0, .6, 1]), side = lin(['#8b1a8f', '#3d0660'], [0, 0, 0, 1])
  const wedge = (x, y, s, rot) => { const top = 'M-6 -176C20 -170 150 60 160 96C170 130 -90 160 -150 112C-170 90 -36 -170 -6 -176Z'; return G([P(top, 'fill="#000" opacity=".5" transform="translate(16 34)"'), P('M-150 112C-90 160 170 130 160 96L162 140C150 182 -100 206 -150 154Z', `fill="${side.url}" stroke="#2a0338" stroke-width="7" ${RL}`), P(top, `fill="${g.url}" stroke="#2a0338" stroke-width="7" ${RL}`), P('M-6 -132C10 -90 90 58 108 90M-14 -92C-40 -20 -80 60 -106 98', `fill="none" stroke="#ff9ce8" stroke-width="10" opacity=".7" ${RL}`), dots(60, 2, -80, -60, 160, 180, 2.5, 7, 'fill="#ffd1f4" opacity=".85"'), dots(30, 6, -70, -20, 140, 130, 2, 6, 'fill="#4d0a70"'), P('M-18 -148C-50 -100 -100 0 -126 66', `fill="none" stroke="#fff" stroke-width="12" ${RL}`)], `transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`) }
  D.wedges = voidBag({hi: '#c43cff', mid: '#7a1fd0', lo: '#35086e', drip: '#ff5ad6', seed: 14, name: 'WEDGES', line: 'Sharp at all three ends.'}, crumbs(11, '#e150d0') + wedge(326, 598, 1.06, 16) + wedge(516, 700, .42, -50) + wedge(156, 494, .34, 70), [g, side]) }

// ---- LICORIA: matte black, one thin gold spiral, a wet ribbon that winds itself up
D.ribbons = {size: [548, 1000], draw(w, h) {
  const bg = rad(['#2c2026', '#140d11', '#060405'], [.45, .55, .8]), gold = lin(K.FOIL.gold, [0, 0, 1, .5]), red = lin(['#4a0418', '#a50f3c', '#e8356a', '#8a0a30', '#3a0212'], [0, 0, 1, .4]), disc = rad(['#c41a4c', '#6e0626', '#2c010d'], [.38, .32, .75])
  const spiral = (cx, cy, r0, r1, turns, a0 = 0) => line(Array.from({length: 200}, (_, i) => { const u = i / 199, a = a0 + u * turns * 6.283, r = r0 + (r1 - r0) * u; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }))
  // the ribbon twists: two faces, each a filled band, the last one feeding the roll
  const band = [P('M600 262C470 330 180 300 96 390L100 452C200 396 420 420 600 340Z', `fill="${red.url}"`), P('M96 390C40 450 300 500 420 530C480 546 470 566 420 566L450 624C560 600 560 520 450 494C320 462 160 450 100 452Z', `fill="${red.url}"`), P('M96 390L100 452C70 440 66 420 96 390Z', 'fill="#4a0418"'), P('M420 530C480 546 470 560 420 566C380 570 320 548 286 548V610C340 610 400 632 450 624C560 600 560 520 450 494Z', `fill="${red.url}"`)]
  const shine = P('M560 290C440 350 250 326 132 376M140 428C230 436 360 460 450 516', `fill="none" stroke="#ff9ab6" stroke-width="7" opacity=".8" ${RL}`)
  const cx = 286, cy = 708
  const word = type('LICORIA', {f: ['cormorant-garamond', 600], w: 430, x: 274, y: 218, a: .5, t: .1})
  return svg(w, h, [bg, gold, red, disc], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 0, w, h, 14, () => .07, 'fill="#fff" opacity=".14"'), P(spiral(268, 108, 2, 46, 3.1, 0) + 'C330 60 370 66 420 44', `fill="none" stroke="${gold.url}" stroke-width="6" ${RL}`),
    P(word.d, 'fill="#fbf1de"'), P(`M${word.x0 + 4} ${word.y1 - 4}C${word.x0 - 30} ${word.y1 + 22} ${word.x0 + 20} ${word.y1 + 44} ${word.x0 + 44} ${word.y1 + 16}`, `fill="none" stroke="#fbf1de" stroke-width="5" ${RL}`),
    E(cx + 20, 870, 180, 26, 'fill="#000" opacity=".7"'), ...band, shine, C(cx, cy, 160, `fill="${disc.url}"`), P(spiral(cx, cy, 8, 152, 4.6, -2.4), 'fill="none" stroke="#1d0008" stroke-width="12" stroke-linecap="round"'), P(spiral(cx - 3, cy - 5, 18, 140, 4.3, -1.9), 'fill="none" stroke="#e8356a" stroke-width="5" opacity=".75" stroke-linecap="round"'), C(cx, cy, 160, 'fill="none" stroke="#ff8fae" stroke-width="3" opacity=".6"'), P(`M${cx - 130} ${cy - 40}A136 136 0 0 1 ${cx - 40} ${cy - 130}`, `fill="none" stroke="#fff" stroke-width="12" opacity=".8" ${RL}`), dots(150, 7, cx - 145, cy - 145, 290, 290, 1, 3, 'fill="#ffdbe5" opacity=".7"'),
    T('Unwinds you, slowly.', {f: ['instrument-serif', 400, 'normal'], w: 330, x: 274, y: 928, a: .5}, `fill="${gold.url}"`), script('black root and ruby', 170, 964, 15, 'stroke="#c9a15a"', .12)]) }}

// ---- CHROMABYTE: aubergine, a leaning cream shout, a bitten porthole of three-colored leaf crisps
D.crisps = {size: [768, 1000], draw(w, h) {
  const bg = rad(['#54104f', '#2c062f', '#17021c'], [.5, .55, .75]), cx = 370, cy = 600
  const tones = [['#c9164f', '#ff6a8a', '#7a0a34'], ['#f08a0c', '#ffd23c', '#a84a00'], ['#4f9a16', '#b5e23a', '#245c08']]
  const grads = tones.map(t => rad([[t[1], 0], [t[0], .6], [t[2], 1]], [.4, .35, .75])), r = rng(31)
  const leafD = curve([[-120, 10], [-74, -56], [6, -44], [70, -74], [126, -46], [90, 8], [96, 52], [16, 66], [-52, 48]], true, .9)
  const crisp = (x, y, s, rot, k, big) => G([P(leafD, 'fill="#1b0220" opacity=".55" transform="translate(10 18)"'), P(leafD, `fill="${grads[k].url}" stroke="${tones[k][1]}" stroke-width="5"`), P('M-110 10C-30 0 40 -16 112 -46M-50 4Q-30 -26 -4 -36M-10 -2Q22 22 52 38M26 -12Q44 -38 66 -52M-60 8Q-42 30 -18 42', `fill="none" stroke="${tones[k][1]}" stroke-width="6" ${RL}`), big ? [[-58, -18], [26, 24], [64, -26]].map(([a, b]) => C(a, b, 11, `fill="${tones[k][2]}" stroke="#fff3a0" stroke-width="5"`)).join('') : '', dots(big ? 40 : 14, k + 3, -90, -40, 180, 90, 1.5, 4.5, 'fill="#fff" opacity=".75"')], `transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`)
  const pile = Array.from({length: 46}, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + .5) / 46) * 250; return crisp(cx + q * Math.cos(a), cy + q * Math.sin(a), .66 + r() * .2, r() * 360, i % 3) })
  const hole = `M${cx + 252} ${cy - 90}H${cx + 196}V${cy - 20}H${cx + 224}V${cy + 50}H${cx + 262}A268 268 0 1 1 ${cx + 252} ${cy - 90}Z`
  const word = type('CHROMABYTE', {f: ['anton', 400], w: 640, h: 132, x: 398, y: 190, a: .5, skew: .22, warp: W.arch(12)})
  const px = (x, y, s, c) => R(x, y, s, s, `fill="${c}" transform="rotate(12 ${x} ${y})"`) + R(x + s * .15, y + s * .12, s * .5, s * .2, `fill="#fff" opacity=".6" transform="rotate(12 ${x} ${y})"`)
  return svg(w, h, [bg, ...grads, `<clipPath id="chroma-port"><path d="${hole}"/></clipPath>`], [R(0, 0, w, h, `fill="${bg.url}"`),
    P('M66 640C40 470 130 340 280 300C170 380 110 490 112 650Z', 'fill="#1fc4c0"'), P('M712 660C724 790 640 900 500 940C600 860 650 780 660 650Z', 'fill="#ff3f7a"'), P('M80 750C100 840 160 900 250 934C150 926 70 862 52 752Z', 'fill="#ffc21f"'),
    P(word.d, 'fill="#ff7a12" stroke="#ff7a12" stroke-width="18" transform="translate(-2 14)" stroke-linejoin="round"'), P(word.d, 'fill="#fff0d0"'),
    T('TRICOLOR CRISPS', {f: ['space-grotesk', 700], w: 420, x: 384, y: 272, a: .5, t: .1}, 'fill="#ffc62e"'),
    P(hole, 'fill="#7a1430" stroke="#ff8a12" stroke-width="24" stroke-linejoin="round"'), G(pile, 'clip-path="url(#chroma-port)"'), P(hole, 'fill="none" stroke="#ffb02a" stroke-width="8" stroke-linejoin="round"'),
    crisp(232, 500, 1.2, 22, 2, 1), crisp(500, 458, 1.2, -34, 0, 1), crisp(442, 728, 1.4, -10, 1, 1),
    px(664, 540, 40, '#ffb02a'), px(696, 612, 28, '#ff3f7a'), px(670, 668, 20, '#8fd32a'), px(712, 500, 16, '#1fc4c0'),
    T('Three colors. One bite missing.', {f: ['space-grotesk', 700], w: 480, x: 384, y: 958, a: .5}, 'fill="#fff0d0"')]) }}

// ---- QUANTUM COOKIES: the swirl, the fat cream letters, the jelly visitor caught mid-bite
D.cookies = {size: [801, 1000], draw(w, h) {
  const bg = rad(['#3a1a8a', '#2a0f66', '#17053c'], [.5, .5, .7]), jelly = rad([['#f2fdff', 0], ['#8fdcff', .45], ['#6a6ff0', .85], ['#b25ae8', 1]], [.4, .3, .8]), dough = rad(['#ffd078', '#e8952e', '#a8560f'], [.4, .35, .75]), frill = lin(['#ffd36a', '#ff6a9c', '#a53ad0'], [0, 0, 0, 1]), eyeg = rad(['#ff9a3c', '#6a2410', '#1a0620'], [.5, .6, .55])
  const cx = 400, cy = 488
  const swirl = ['#12b8b0', '#ff7a1f', '#e8357f', '#12b8b0', '#ffb52a', '#7a3ae0', '#ff5a4a', '#1fa0d8'].map((c, i) => { const arm = Array.from({length: 40}, (_, j) => { const u = j / 39, a = i * .785 + u * 3.3, q = 60 + u * 640; return [cx + q * Math.cos(a), cy + q * Math.sin(a)] }); return P(line(arm), `fill="none" stroke="${c}" stroke-width="54" ${RL}`) + P(line(arm.map(([x, y]) => [x + 16, y + 10])), 'fill="none" stroke="#fff3c8" stroke-width="4" opacity=".5"') })
  const fan = (x, y, q) => G([P('M0 60C-20 0 -100 -10 -96 -80C-70 -66 -60 -90 -40 -112C-24 -86 -6 -104 8 -122C22 -92 44 -100 60 -96C52 -40 30 0 20 60Z', `fill="${frill.url}" stroke="#4a1470" stroke-width="7" ${RL}`), P('M4 44L-60 -62M6 40L-30 -86M10 40L8 -90M14 40L40 -72', `stroke="#fff3c8" stroke-width="4" ${RL}`), ...[[-64, -76], [-30, -106], [10, -112]].map(([a, b]) => C(a, b, 13, 'fill="#fff6c9" stroke="#ff8a3c" stroke-width="5"'))], `transform="translate(${x} ${y}) scale(${q} 1)"`)
  const eye = (x, y, r) => C(x, y, r, 'fill="#fff" stroke="#3a1a6a" stroke-width="7"') + C(x, y + r * .08, r * .66, `fill="${eyeg.url}"`) + C(x - r * .24, y - r * .26, r * .22, 'fill="#fff"') + C(x + r * .24, y + r * .32, r * .09, 'fill="#fff"')
  const body = 'M230 450C220 330 300 276 400 276S584 330 570 450C562 540 500 574 400 574S240 546 230 450Z'
  const tent = (d) => P(d, `fill="none" stroke="#3a1a6a" stroke-width="42" ${RL}`) + P(d, `fill="none" stroke="#8fc8ff" stroke-width="28" ${RL}`)
  const ck = curve([[250, 640], [278, 560], [350, 530], [404, 536], [388, 574], [430, 588], [432, 628], [484, 622], [512, 590], [552, 640], [530, 724], [456, 772], [352, 768], [278, 718]], true, .8)
  const chip = (x, y, s, rot) => P('M-20 6C-22 -16 0 -24 14 -14C28 -4 24 16 4 18C-8 20 -19 16 -20 6Z', `fill="#4a1c08" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`) + C(x - 7 * s, y - 7 * s, 4 * s, 'fill="#b9743c"')
  const top = type('QUANTUM', {f: ['chango', 400], w: 670, h: 112, x: 400, y: 170, a: .5, warp: W.arch(52)}), bot = type('COOKIES', {f: ['chango', 400], w: 620, h: 122, x: 400, y: 910, a: .5, warp: W.arch(-34)})
  const big = d => P(d, `fill="#1a0540" stroke="#1a0540" stroke-width="34" ${RL}`) + P(d, 'fill="#e8357f" stroke="#e8357f" stroke-width="6" transform="translate(0 11)"') + P(d, 'fill="#fff0b8"')
  return svg(w, h, [bg, jelly, dough, frill, eyeg], [R(0, 0, w, h, `fill="${bg.url}"`), ...swirl, C(cx, cy, 190, 'fill="#1a0540" opacity=".35"'),
    fan(262, 344, 1), fan(538, 344, -1), P(body, `fill="${jelly.url}" stroke="#3a1a6a" stroke-width="8"`), P('M268 402C280 336 330 306 372 300', `fill="none" stroke="#fff" stroke-width="16" ${RL}`), dots(30, 6, 270, 470, 260, 80, 2, 7, 'fill="#fff" opacity=".65"'),
    eye(334, 420, 56), eye(470, 420, 56), eye(402, 332, 25), E(402, 512, 22, 27, 'fill="#3a0a48"'), E(402, 524, 13, 10, 'fill="#ff6a9c"'),
    P(ck, 'fill="#1a0540" opacity=".5" transform="translate(12 18)"'), P(ck, `fill="${dough.url}" stroke="#6a300a" stroke-width="8" stroke-linejoin="round"`), dots(70, 12, 290, 590, 220, 160, 2, 5, 'fill="#8c4408" opacity=".6"'), chip(316, 614, 1.4, 10), chip(398, 662, 1.7, -30), chip(486, 690, 1.3, 40), chip(346, 718, 1.2, 80), chip(498, 640, .9, 0),
    tent('M250 500C190 540 210 620 272 618'), tent('M554 500C612 544 596 650 534 646'), ...[[592, 574, 15], [620, 612, 9], [196, 690, 12], [590, 730, 17], [622, 690, 7]].map(([x, y, q]) => P(K.ngon(x, y, 5, q, x), 'fill="#e8952e" stroke="#6a300a" stroke-width="4"')),
    P(spark(104, 300, 30) + spark(706, 330, 22) + spark(92, 704, 20) + spark(710, 640, 32), 'fill="#fff6c9"'), big(top.d), big(bot.d),
    R(150, 935, 502, 46, 'fill="#1a0540"', 23), T('Here, gone, and delicious.', {f: ['outfit', 700], w: 450, x: 401, y: 968, a: .5}, 'fill="#8ff0e8"')]) }}
