import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, poly, line, curve, ngon, spark, rays, halftone, dots, script, code, svg, rng} = K
const D = {}
export default D
const S = [788, 1000]
const fill = c => `fill="${c}" `
const pen = (c, w, more = '') => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const edge = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`
const at = (x, y, s, r, inside) => G(inside, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)
/** A paper scrap with torn edges. */
const torn = (x, y, w, h, seed, attr, j = 5) => { const r = rng(seed), p = []
  for (let i = 0; i <= 14; i++) p.push([x + w * i / 14, y + (r() - .5) * j * 2])
  for (let i = 1; i <= 4; i++) p.push([x + w + (r() - .5) * j * 2, y + h * i / 4])
  for (let i = 13; i >= 0; i--) p.push([x + w * i / 14, y + h + (r() - .5) * j * 2])
  for (let i = 3; i > 0; i--) p.push([x + (r() - .5) * j * 2, y + h * i / 4])
  return P(poly(p), attr) }

// ================= SPROUT RIOT: the zine. Marker script on ruled paper, RIOT cut from four scraps, two shoots, one crown.
const INK = '#17101f', IVORY = '#fff6e2', PINK = '#ff2e88', LIME = '#b8f23a', AQUA = '#5fe3d0', LILAC = '#c3a6ff', SUN = '#ffd21f'
const shoot = (x, y, s, r) => at(x, y, s, r, [P('M0 0C-2 -22 4 -34 2 -48', pen('#2f8f2a', 9)), P('M2 -44C-30 -40 -46 -62 -44 -82C-18 -84 2 -68 2 -44Z', fill('#7ed321') + edge(INK, 5)), P('M2 -46C8 -76 30 -88 52 -84C50 -58 30 -44 2 -46Z', fill(LIME) + edge(INK, 5)), P('M-32 -72Q-14 -62 -2 -50M40 -76Q20 -66 6 -52', pen('#3c7d12', 4))])
const riotLogo = (cx, y, s) => {
  const scraps = [['R', PINK, -8], ['I', IVORY, 5], ['O', AQUA, -4], ['T', LILAC, 7]]
  const xs = [-172, -68, 22, 130], ws = [106, 74, 118, 100]
  const sp = type('Sprout', {f: ['pacifico', 400], w: 372, x: 6, y: 112, a: .5})
  const tiny = [script('eat loud', 44, 232, 19, `stroke="${IVORY}"`, .13), script('grow wild', 620, 232, 19, `stroke="${IVORY}"`, .13)].join('')
  return tiny + at(cx, y, s, 0, [
    torn(-222, 8, 444, 150, 3, fill(INK) + ' opacity=".35" transform="translate(10 12)"'),
    torn(-222, 8, 444, 150, 3, fill(IVORY)),
    ...[0, 1, 2, 3].map(i => P(`M-214 ${44 + i * 30}H214`, pen('#8fd3e8', 3))),
    P(sp.d, fill(PINK) + edge(PINK, 22)), P(sp.d, fill(IVORY) + edge(IVORY, 10)), P(sp.d, fill(INK) + edge(INK, 3)),
    shoot(-196, 70, .82, -28),
    ...scraps.map(([l, c, r], i) => G([torn(xs[i], 156, ws[i], 116, 11 + i, fill(INK) + ' opacity=".45" transform="translate(7 9)"', 4), torn(xs[i], 156, ws[i], 116, 11 + i, fill(c), 4), T(l, {f: ['bowlby-one', 400], h: 80, x: xs[i] + ws[i] / 2, y: 254, a: .5}, fill(INK))], `transform="rotate(${r} ${xs[i] + ws[i] / 2} 214)"`)),
    at(186, 16, 1, 16, P('M-42 20L-48 -30L-20 -6L0 -40L20 -6L48 -30L42 20Z', fill(SUN) + edge(INK, 7))),
  ])
}
/** Product name on a torn strip, a short line under it on a darker one. */
const namePlate = (name, sub, paper, ink, subBg, subInk, {nw = 560, cy = 856} = {}) => {
  const t = type(name, {f: ['anton', 400], s: 112, x: 394, y: cy + 40, a: .5, t: .01})
  const n = t.w > nw ? type(name, {f: ['anton', 400], w: nw, x: 394, y: cy + 40, a: .5, t: .01}) : t
  const w = n.w + 60, s = type(sub, {f: ['space-grotesk', 700], s: 27, x: 394, y: cy + 114, a: .5})
  return [torn(394 - w / 2, cy - 72, w, 132, name.length * 7, fill(INK) + ' opacity=".4" transform="translate(9 11)"'), torn(394 - w / 2, cy - 72, w, 132, name.length * 7, fill(paper)), P(n.d, fill(ink)), torn(394 - s.w / 2 - 22, cy + 82, s.w + 44, 46, 5, fill(subBg), 3), P(s.d, fill(subInk))]
}
const tape = (x, y, r, c = SUN) => G(torn(-60, -18, 120, 36, 9, fill(c) + ' opacity=".9"', 3), `transform="translate(${x} ${y}) rotate(${r})"`)

// ---- food
const bunTop = (y = 0) => { const g = rad([['#ffd98a', 0], ['#eb9a35', .55], ['#a4521a', 1]], [.38, .25, .85]); const r = rng(5)
  return [g.def, P(`M-220 ${y}C-222 ${y - 100} -126 ${y - 152} 0 ${y - 152}S222 ${y - 100} 220 ${y}C222 ${y + 30} 180 ${y + 36} 0 ${y + 36}S-222 ${y + 30} -220 ${y}Z`, fill(g.url) + edge(INK, 8)),
    P(`M-168 ${y - 64}C-134 ${y - 112} -80 ${y - 130} -26 ${y - 134}`, pen('#fff0c4', 15, 'opacity=".85"')),
    ...[[-120, -62], [-74, -100], [-20, -76], [38, -118], [70, -68], [128, -92], [160, -42], [-164, -28], [-36, -34], [108, -26], [20, -26], [-92, -38]].map(([a, b]) => E(a, y + b, 12, 7, fill('#fff3d0') + edge('#a4521a', 3) + ` transform="rotate(${Math.round(r() * 120 - 60)} ${a} ${y + b})"`))] }
const bunLow = y => P(`M-212 ${y}H212C216 ${y + 62} 160 ${y + 70} 0 ${y + 70}S-216 ${y + 62} -212 ${y}Z`, fill('#d9852c') + edge(INK, 8)) + P(`M-196 ${y + 12}H196`, pen('#ffd98a', 14))
const patty = (y, seed) => { const r = rng(seed), pts = []; for (let i = 0; i <= 16; i++) pts.push([-222 + 444 * i / 16, y - 30 + (r() - .5) * 14 + (i % 16 ? 0 : 16)]); for (let i = 16; i >= 0; i--) pts.push([-222 + 444 * i / 16, y + 30 + (r() - .5) * 14 - (i % 16 ? 0 : 16)])
  return [P(curve(pts), fill('#6b3320') + edge(INK, 8)), P(`M-190 ${y - 16}Q0 ${y - 34} 190 ${y - 16}`, pen('#a8572f', 13)), dots(46, seed, -200, y - 14, 400, 34, 3, 9, fill('#2e140d')), dots(22, seed + 1, -190, y - 16, 380, 30, 2, 6, fill('#c7d86a'))] }
const sauce = (y, c, hi) => [P(`M-214 ${y - 14}H214C226 ${y + 8} 196 ${y + 12} 182 ${y + 10}C172 ${y + 14} 176 ${y + 64} 158 ${y + 64}S146 ${y + 16} 130 ${y + 14}C90 ${y + 10} 62 ${y + 16} 48 ${y + 18}C38 ${y + 24} 42 ${y + 46} 26 ${y + 46}S14 ${y + 18} 0 ${y + 16}L-112 ${y + 14}C-124 ${y + 18} -118 ${y + 80} -140 ${y + 80}S-154 ${y + 14} -170 ${y + 12}C-226 ${y + 16} -224 ${y - 2} -214 ${y - 14}Z`, fill(c) + edge(INK, 7)), P(`M-186 ${y - 2}H-60M60 ${y - 2}H150M-141 ${y + 30}V${y + 58}`, pen(hi, 8))]
const leaves = (y, c = '#7ed321') => { const pts = [[-236, y - 8]]; for (let i = 0; i <= 12; i++) pts.push([-228 + 38 * i, y + (i % 2 ? 36 : 8)]); pts.push([236, y - 8], [150, y - 26], [0, y - 20], [-150, y - 26]); return [P(curve(pts, true, .8), fill(c) + edge(INK, 7)), P(`M-190 ${y - 6}q40 16 76 8M-20 ${y}q40 14 80 0M118 ${y - 6}q30 14 62 6`, pen('#3c7d12', 5))] }
const curls = (y, n, seed) => { const r = rng(seed); let out = []; for (let i = 0; i < n; i++) { const x = -190 + 380 * i / (n - 1), v = y + (r() - .5) * 16, q = 24 + r() * 12; const d = `M${x - q} ${v + 8}C${x - q} ${v - q} ${x + q} ${v - q} ${x + q * .8} ${v + 4}S${x - q * .3} ${v + q * .6} ${x} ${v - 4}`; out.push(P(d, pen(INK, 22)), P(d, pen(i % 2 ? '#c85bd1' : '#ff7ab8', 12))) } return out }
/** A twisted fry: a coil seen from the side, far half first. */
const twist = (x, y, len, amp, rot, {turns = 2.6, w = 30, hi = '#ffe066', mid = '#ffb51f', lo = '#d97a0c', ph = 0} = {}) => {
  const n = Math.round(turns * 24), pt = i => { const t = i / n, a = t * turns * 2 * Math.PI + ph; return [amp * Math.sin(a) + Math.cos(a) * amp * .28, -len * t + amp * .32 * Math.cos(a), Math.cos(a)] }
  const all = Array.from({length: n + 1}, (_, i) => pt(i)), runs = []
  for (let i = 0; i < n; i++) { const front = all[i][2] + all[i + 1][2] >= 0; if (!runs.length || runs.at(-1).front !== front) runs.push({front, p: [all[i]]}); runs.at(-1).p.push(all[i + 1]) }
  const whole = line(all)
  return at(x, y, 1, rot, [P(whole, pen(INK, w + 12)), ...runs.filter(q => !q.front).map(q => P(line(q.p), pen(lo, w))), ...runs.filter(q => q.front).map(q => P(line(q.p), pen(INK, w + 10, 'style="stroke-linecap:butt"')) + P(line(q.p), pen(mid, w)) + P(line(q.p.map(([a, b]) => [a - 4, b - 5])), pen(hi, w * .32)))])
}

// ---- House Stack: the brand's own ink violet, one tall proud burger in a torn ivory window
D['riot-house'] = {size: S, draw(w, h) {
  const bg = lin(['#3b2170', '#1c1040'])
  return svg(w, h, [bg], [R(0, 0, w, h, fill(bg.url)), halftone(0, 0, w, h, 28, (u, v) => .06 + .24 * v, fill('#7a4fd0') + ' opacity=".5"'),
    torn(74, 300, 640, 470, 21, fill(IVORY), 12), rays(394, 560, 22, 320, fill(SUN) + ' opacity=".3"'),
    tape(100, 312, -40), tape(690, 318, 38, AQUA),
    at(394, 572, 1.08, -2, [bunLow(100), ...patty(70, 8), ...sauce(30, '#ff7a1a', '#ffc27a'), ...leaves(14), R(-200, -40, 400, 34, fill('#e8402c') + edge(INK, 7), 16), ...curls(-52, 9, 4), ...bunTop(-92)]),
    riotLogo(394, 44, .98),
    ...namePlate('HOUSE STACK', 'Started a riot. Stayed for lunch.', LIME, INK, INK, IVORY)])
}}
// ---- Crunch Double: hot magenta and orange, two patties, the crunch written beside it
D['riot-double'] = {size: S, draw(w, h) {
  const bg = lin(['#ff2e88', '#ff7a1a'], [0, 0, .5, 1])
  const bolt = (x, y, s, r) => at(x, y, s, r, P('M-10 -50L30 -50L8 -10L34 -10L-24 56L-6 4L-30 4Z', fill(SUN) + edge(INK, 7)))
  return svg(w, h, [bg], [R(0, 0, w, h, fill(bg.url)), rays(394, 540, 30, 900, fill(SUN) + ' opacity=".28"'),
    P(ngon(394, 548, 4, 0), ''), P(K.star(394, 548, 16, 322, .84), fill(INK)),
    at(394, 588, .98, 3, [bunLow(128), ...sauce(112, '#ffd21f', '#fff3a8'), ...patty(88, 14), P('M-226 40H226L206 66L166 56L140 100L112 60L-90 62L-126 108L-152 58L-214 66Z', fill(SUN) + edge(INK, 7)), ...leaves(30), ...patty(-4, 31), ...sauce(-42, '#ff3d5a', '#ffa0ae'), ...curls(-70, 10, 9), ...bunTop(-110)]),
    bolt(92, 420, 1, -18), bolt(700, 420, 1, 24), bolt(88, 700, .8, -40), bolt(702, 690, .9, 34),
    riotLogo(394, 44, .98),
    ...namePlate('CRUNCH DOUBLE', 'Two patties. Your jaw was warned.', SUN, INK, INK, IVORY, {nw: 610})])
}}
// ---- Twist Fries: tomato red, a fistful of golden coils out of an aqua pocket
D['riot-fries'] = {size: S, draw(w, h) {
  const bg = lin(['#e8243c', '#8f0f3a']), box = lin(['#8ff5e4', '#2fc4b2'])
  const fries = [[250, 640, 250, 34, -24, 0], [540, 640, 260, 34, 25, 2], [330, 640, 320, 36, -10, 1], [468, 650, 330, 36, 9, 4], [398, 660, 350, 40, -1, 3], [292, 690, 220, 32, -36, 5], [500, 695, 226, 32, 34, 1.4]]
  const pocket = 'M192 548Q394 632 596 548L556 776Q394 800 232 776Z'
  return svg(w, h, [bg, box], [R(0, 0, w, h, fill(bg.url)), ...Array.from({length: 9}, (_, i) => P(`M${i * 100 - 40} 0h50L${i * 100 - 190} 1000h-50Z`, fill('#ff5a4a') + ' opacity=".35"')),
    C(394, 500, 250, fill(SUN)), halftone(144, 250, 500, 500, 24, (u, v) => Math.hypot(u - .5, v - .5) < .46 ? .1 + v * .26 : 0, fill('#ff8a1f')),
    ...fries.map(([x, y, l, a, r, ph]) => twist(x, y, l, a, r, {ph, turns: l / 120})),
    P(pocket, fill(box.url) + edge(INK, 9)), P('M212 590Q394 664 576 590', pen(INK, 5, 'stroke-dasharray="2 16"')),
    at(394, 704, 1, -5, [E(0, 0, 130, 52, fill(INK)), T('TWIST', {f: ['bowlby-one', 400], h: 50, x: 0, y: 25, a: .5}, fill(SUN))]),
    at(148, 692, 1, -14, twist(0, 50, 100, 24, 40, {turns: 1.3, w: 24})), at(652, 706, 1, 0, twist(0, 40, 100, 24, -50, {turns: 1.4, w: 24})),
    riotLogo(394, 44, .96),
    ...namePlate('TWIST FRIES', 'Straight fries gave up early.', IVORY, '#c3122f', INK, IVORY)])
}}
// ---- Loaded Twists: deep teal, a tray heaped with coils under sauce and everything
D['riot-loaded'] = {size: S, draw(w, h) {
  const bg = lin(['#0d7f86', '#073b4c']), r = rng(31), coils = []
  const rows = [[436, 3], [492, 4], [552, 5], [612, 6]]
  rows.forEach(([y, n]) => { for (let i = 0; i < n; i++) coils.push(twist(394 - (n - 1) * 44 + i * 88 - 34, y + r() * 22, 120 + r() * 50, 30, 45 + r() * 50, {ph: r() * 6, turns: 1.4, w: 28})) })
  const drizzle = (d, c, hi) => [P(d, pen(INK, 34)), P(d, pen(c, 22)), P(d, pen(hi, 6, 'transform="translate(-2 -5)"'))]
  const tray = 'M82 590Q394 660 706 590L636 752Q394 790 152 752Z'
  return svg(w, h, [bg], [R(0, 0, w, h, fill(bg.url)), rays(394, 560, 26, 900, fill(AQUA) + ' opacity=".14"'),
    `<g transform="translate(394 590) scale(1.08 1.14) translate(-394 -620)">`,
    E(394, 588, 318, 58, fill('#c93a72') + edge(INK, 9)),
    ...coils,
    ...drizzle('M150 556C230 470 250 600 320 500S400 380 440 470S520 590 560 500S620 530 650 560', '#ff8a1f', '#ffd9a0'),
    ...drizzle('M204 588C260 540 300 600 360 560S420 470 470 540S540 600 600 560', '#f4fbe4', '#ffffff'),
    ...[[300, 450], [420, 420], [500, 500], [240, 540], [370, 540], [590, 540], [465, 585]].map(([x, y], i) => at(x, y, 1, i * 47, [E(0, 0, 25, 18, fill(i % 2 ? '#e8243c' : '#9b3fc4') + edge(INK, 6)), E(-7, -6, 8, 4, fill('#fff'))])),
    ...[[344, 410], [262, 492], [552, 466], [428, 522], [330, 590], [540, 578], [190, 566]].map(([x, y], i) => at(x, y, 1, i * 71, P('M-22 0Q0 -22 22 0Q0 12 -22 0Z', fill(LIME) + edge(INK, 5)))),
    dots(44, 6, 220, 420, 350, 170, 3, 6, fill(IVORY) + edge(INK, 2)),
    P(tray, fill(PINK) + edge(INK, 9)), ...[0, 1, 2, 3, 4, 5, 6].map(i => P(`M${122 + i * 86} ${613 + [0, 14, 22, 25, 22, 14, 0][i]}l${30 - i * 10} ${126}`, pen(IVORY, 26, 'style="stroke-linecap:butt" opacity=".85"'))),
    at(394, 704, 1, -4, [torn(-136, -40, 272, 80, 8, fill(INK)), T('LOADED', {f: ['bowlby-one', 400], h: 46, x: 0, y: 23, a: .5}, fill(LIME))]), '</g>',
    riotLogo(394, 44, .96),
    ...namePlate('LOADED TWISTS', 'Fork included. Dignity not.', SUN, INK, INK, IVORY, {nw: 600})])
}}
// ---- drinks
const straw = (x0, y0, x1, y1, c, c2) => [P(`M${x0} ${y0}L${x1} ${y1}`, pen(INK, 38)), P(`M${x0} ${y0}L${x1} ${y1}`, pen(c, 24)), P(`M${x0} ${y0}L${x1} ${y1}`, pen(c2, 24, 'stroke-dasharray="20 24" style="stroke-linecap:butt"'))]
const bubble = (x, y, r) => C(x, y, r, pen('#fff', Math.max(4, r * .22))) + C(x - r * .35, y - r * .35, r * .22, fill('#fff'))
const namePlateJar = (name, sub, paper, ink) => namePlate(name, sub, paper, ink, INK, IVORY, {nw: 440, cy: 848})
// ---- Cloud Fizz: a lilac sky, a glass with a cumulus head
D['riot-cloud'] = {size: S, draw(w, h) {
  const sky = lin(['#6f4be0', '#c89bff', '#ffc4dc']), drink = lin(['#fff0c8', '#ffb3d1', '#b684ff'])
  const puff = (list, c, o) => [G(list.map(([x, y, q]) => C(x, y, q + o)), fill(INK)), G(list.map(([x, y, q]) => C(x, y, q)), fill(c))]
  const head = [[300, 420, 58], [368, 376, 72], [452, 390, 66], [510, 432, 48], [400, 440, 70], [320, 448, 44]]
  const glass = 'M260 452H528L494 742Q490 766 394 766T294 742Z'
  return svg(w, h, [sky, drink], [R(0, 0, w, h, fill(sky.url)), ...[[70, 640, 80], [130, 668, 64], [20, 690, 70], [720, 590, 90], [660, 632, 62], [780, 650, 70], [90, 410, 36], [126, 420, 26]].map(([x, y, q]) => C(x, y, q, fill('#fff') + ' opacity=".55"')),
    ...straw(432, 470, 540, 322, PINK, IVORY),
    P(glass, fill(drink.url) + edge(INK, 10)), P('M288 484L312 720', pen('#fff', 22, 'opacity=".75"')),
    ...[[350, 600, 16], [420, 540, 11], [462, 640, 22], [370, 690, 10], [440, 710, 13], [330, 540, 9], [478, 530, 14], [410, 620, 7]].map(b => bubble(...b)),
    ...puff(head, '#fff', 9), P('M300 440q30 34 74 14q34 30 82 4q30 18 56 -8', pen('#d9c2ff', 14)),
    P(spark(204, 370, 34), fill(SUN) + edge(INK, 6)), P(spark(590, 530, 28), fill(IVORY) + edge(INK, 5)), P(spark(214, 600, 18), fill(IVORY)),
    bubble(584, 388, 24), bubble(196, 496, 18),
    riotLogo(394, 44, .9),
    ...namePlateJar('CLOUD FIZZ', 'Mostly sky. Some bubbles.', IVORY, '#4a22a8')])
}}
// ---- Blue Pop: electric cobalt, a sweating cup that has just gone off
D['riot-pop'] = {size: S, draw(w, h) {
  const bg = rad(['#27d7ff', '#1c4bff', '#10106a'], [.5, .53, .72]), cup = lin(['#0a2bd0', '#2f9bff', '#0a2bd0'], [0, 0, 1, 0])
  const body = 'M270 446H518L486 750Q482 768 394 768T302 750Z'
  const drop = (x, y, s) => at(x, y, s, 0, [P('M0 -20C8 -6 13 2 13 8A13 13 0 0 1 -13 8C-13 2 -8 -6 0 -20Z', fill('#bff1ff') + edge('#0a1a7a', 3)), C(-4, 6, 4, fill('#fff'))])
  return svg(w, h, [bg, cup], [R(0, 0, w, h, fill(bg.url)), rays(394, 540, 18, 900, fill('#fff') + ' opacity=".1"', .35),
    P(K.star(394, 550, 14, 268, .72, .1), fill(LIME) + edge(INK, 9)), P(K.star(394, 550, 14, 206, .76, .33), fill(IVORY)),
    ...straw(404, 420, 476, 298, SUN, PINK),
    P(body, fill(cup.url) + edge(INK, 10)), P('M300 470L322 732', pen('#aee8ff', 18, 'opacity=".8"')),
    P('M279 540C330 512 354 580 404 560S478 530 509 548L496 670C454 646 430 700 386 682S322 650 292 672Z', fill(PINK) + edge(INK, 7)),
    T('POP!', {f: ['bowlby-one', 400], w: 176, x: 394, y: 642, a: .5, warp: W.rise(.24)}, fill(IVORY) + edge(INK, 9) + ' paint-order="stroke"'),
    P('M262 446C262 372 526 372 526 446Z', fill('#cdf4ff') + edge(INK, 9) + ' fill-opacity=".85"'), P('M298 424Q314 396 350 390', pen('#fff', 12)), R(248, 436, 292, 30, fill(IVORY) + edge(INK, 9), 14),
    ...[[326, 500, 1], [474, 508, .8], [462, 724, 1.1], [338, 718, .7], [490, 602, .6], [200, 430, 1.7], [596, 440, 1.3], [186, 648, 1.1], [608, 648, 1.6]].map(a => drop(...a)),
    riotLogo(394, 44, .9),
    ...namePlateJar('BLUE POP', 'Tastes exactly like blue.', PINK, IVORY)])
}}

// ================= JELLY MILK: candy glass letters and poured cream
const heart = (x, y, s, attr) => P(`M${x} ${y + s * .8}C${x - s * 1.5} ${y - s * .2} ${x - s * .6} ${y - s * 1.1} ${x} ${y - s * .35}C${x + s * .6} ${y - s * 1.1} ${x + s * 1.5} ${y - s * .2} ${x} ${y + s * .8}Z`, attr)
const cherry = (x, y, r) => { const g = rad([['#ff8a9a', 0], ['#e3103f', .5], ['#7a0426', 1]], [.35, .3, .8]); return [g.def, P(`M${x} ${y - r * .7}Q${x + r * .2} ${y - r * 2.1} ${x + r * 1.3} ${y - r * 2.2}`, pen('#3f7d1e', r * .2)), C(x, y, r, fill(g.url)), E(x - r * .36, y - r * .38, r * .26, r * .18, fill('#fff'))] }
const jellyLogo = (cx, y, width, outline) => {
  const hues = [['#ff7ac4', '#e0107a'], ['#ffc04a', '#f06a00'], ['#c58cff', '#7326d8'], ['#c58cff', '#7326d8'], ['#6fe0ff', '#0877d8']]
  hues[2] = ['#ffe35a', '#f0a000']
  const gs = hues.map(c => lin(c)); const F = ['modak', 400]
  const full = type('Jelly', {f: F, w: 440, x: 0, y: 150, a: .5}), k = 440 / full.w
  let pre = '', letters = []
  const size = 100 * 440 / type('Jelly', {f: F, s: 100}).w
  const widths = [...'Jelly'].map((_, i) => type('Jelly'.slice(0, i + 1), {f: F, s: size}).w)
  ;[...'Jelly'].forEach((ch, i) => { const own = type(ch, {f: F, s: size}).w; letters.push(type(ch, {f: F, s: size, x: -220 + widths[i] - own, y: 150 + [8, -6, 4, -8, 10][i]})) })
  const milk = type('milk', {f: F, w: 390, x: 14, y: 280, a: .5, warp: W.arch(12)})
  return at(cx, y, width / 500, 0, [...gs.map(g => g.def),
    P(curve([[-250, 90], [-200, 20], [-110, 40], [-20, 4], [90, 34], [190, 8], [250, 70], [214, 130], [256, 210], [196, 250], [214, 300], [130, 292], [40, 320], [-70, 296], [-170, 318], [-214, 250], [-252, 200], [-224, 140]]), fill('#ffd1e4') + edge(outline, 9)),
    C(-252, 260, 17, fill('#ffd1e4') + edge(outline, 7)), C(246, 270, 12, fill('#ffd1e4') + edge(outline, 7)),
    P(letters.map(l => l.d).join(''), fill(outline) + edge('#4a0b38', 26)), P(letters.map(l => l.d).join(''), fill('#fff') + edge('#fff', 13)),
    ...letters.map((l, i) => P(l.d, fill(gs[i].url)) + P(`M${l.x0 + l.w * .3} ${l.y0 + l.h * .16}q-10 14 -10 34`, pen('#fff', 9, 'opacity=".9"'))),
    P(milk.d, fill(outline) + edge(outline, 24)), P(milk.d, fill('#fffaf0')), P(milk.d, fill('none') + ' stroke="#ffb9d4" stroke-width="3"'),
    ...cherry(-176, 26, 30), heart(206, 40, 26, fill('#ff5aa5') + edge('#fff', 7))])
}
const jmName = (name, sub, bg, ink, subInk) => { const t = type(name, {f: ['modak', 400], w: name.length > 10 ? 476 : 430, x: 394, y: 868, a: .5})
  return [P(t.d, fill(bg) + edge(bg, 34)), P(t.d, fill(ink)), T(sub, {f: ['outfit', 700], s: 29, x: 394, y: 934, a: .5}, fill(subInk)), script('shake before joy', 278, 976, 19, `stroke="${subInk}"`, .13)] }
D['riot-jelly'] = {size: S, draw(w, h) {
  const bg = lin(['#4a0f43', '#8a1763']), drink = lin(['#ffe8f1', '#ff9cc8', '#ff5f9e']), splash = lin(['#fffaf0', '#ffdbe8'])
  const cube = (x, y, s, r, c, hi) => at(x, y, 1, r, [R(-s / 2, -s / 2, s, s, fill(c) + edge('#fff', 4), s * .22), R(-s * .32, -s * .34, s * .32, s * .16, fill(hi), s * .08)])
  const cup = 'M272 470H516L488 746Q484 764 394 764T300 746Z'
  return svg(w, h, [bg, drink, splash], [R(0, 0, w, h, fill(bg.url)), dots(60, 2, 0, 0, w, h, 3, 16, fill('#ff7ac4') + ' opacity=".35"'),
    P('M0 700C70 650 130 700 186 660C200 600 240 640 250 690C330 740 480 730 540 680C560 620 600 610 602 668C660 700 730 650 788 690V1000H0Z', fill(splash.url)),
    ...straw(394, 520, 494, 330, '#b79cff', '#e2d6ff'),
    P(cup, fill(drink.url) + edge('#4a0b38', 9)),
    ...[[340, 706, 56, -12, '#e3103f', '#ff9ab0'], [412, 720, 52, 18, '#ffb000', '#ffe59a'], [458, 672, 46, -24, '#21b6e8', '#b8efff'], [362, 640, 44, 28, '#8a4ae0', '#dcc4ff'], [436, 606, 40, 8, '#e3103f', '#ff9ab0'], [334, 578, 34, -6, '#ffb000', '#ffe59a']].map(a => cube(...a)),
    ...[[400, 668, 16], [322, 660, 12], [472, 724, 13], [390, 586, 10]].map(([x, y, r]) => C(x, y, r, fill('#7a1350')) + C(x - r * .3, y - r * .3, r * .28, fill('#fff'))),
    P('M298 492L320 724', pen('#fff', 20, 'opacity=".75"')),
    P('M264 470C264 368 524 368 524 470Z', fill('#ffffff') + ' fill-opacity=".45" ' + edge('#fff', 8)), P('M300 446Q318 400 372 396', pen('#fff', 13)), R(252, 460, 284, 28, fill('#fffaf0') + edge('#4a0b38', 8), 14),
    heart(394, 540, 30, fill('#fff') + ' opacity=".95"'),
    ...cherry(196, 558, 34), heart(596, 500, 34, fill('#ff5aa5') + edge('#fff', 7)), P(K.star(188, 434, 5, 40, .55, .3), fill('#ffc04a') + edge('#fff', 8)),
    C(602, 588, 20, fill('#6fe0ff') + edge('#fff', 6)),
    jellyLogo(394, 74, 446, '#8a1763'),
    ...jmName('Jelly Milk', 'Drink it, then chew it.', '#8a1763', '#ff4f9c', '#4a0f43')])
}}
D['riot-heart'] = {size: S, draw(w, h) {
  const bg = lin(['#8ff0e0', '#3fc6c0']), pud = lin(['#f7b51c', '#fff0a0', '#ffd23f', '#e89a0c'], [0, 0, 1, 0]), red = rad([['#ff9ab0', 0], ['#e3103f', .5], ['#8a0430', 1]], [.35, .3, .8])
  const cup = 'M224 560H564L520 744Q516 764 394 764T268 744Z'
  return svg(w, h, [bg, pud, red], [R(0, 0, w, h, fill(bg.url)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => R(i * 110 - 6, 0, 55, h, fill('#fff') + ' opacity=".16"')),
    P('M0 726C120 690 190 770 300 742S520 700 620 748S730 724 788 730V1000H0Z', fill('#ffe3cf')),
    C(394, 554, 232, fill('#ff6fb0')), C(394, 554, 232, pen('#fff', 12, 'stroke-dasharray="1 34"')),
    P(cup, fill('#eafffb') + edge('#3a1a52', 9)),
    // the pudding stands out of its cup: fluted dome, caramel cap
    P('M256 640L286 462C292 418 340 408 394 408S496 418 502 462L532 640Q394 690 256 640Z', fill(pud.url) + edge('#3a1a52', 9)),
    P('M330 470L312 640M394 478V660M458 470L476 640', pen('#e89a0c', 13, 'opacity=".55"')),
    P('M286 462C292 418 340 408 394 408S496 418 502 462C512 486 490 530 470 522S462 478 442 478S426 508 404 508S390 480 368 482S346 544 322 540S306 480 286 462Z', fill('#b4560c') + edge('#3a1a52', 7)),
    P('M312 446Q340 424 390 424', pen('#ffd9a0', 11)),
    heart(394, 392, 58, fill(red.url) + edge('#3a1a52', 8)), E(362, 372, 15, 9, fill('#fff') + ' transform="rotate(-35 362 372)"'), C(418, 390, 5, fill('#fff')),
    P('M238 616H550L520 744Q516 764 394 764T268 744Z', fill('#ffffff') + ' fill-opacity=".35"'), P(cup, pen('#3a1a52', 9)), P('M262 596L292 728', pen('#fff', 18, 'opacity=".85"')), E(394, 560, 170, 14, pen('#fff', 7, 'opacity=".9"')),
    heart(330, 694, 20, fill('#ff5aa5')), heart(400, 718, 14, fill('#ffb000')), heart(462, 690, 18, fill('#8a4ae0')),
    P(spark(196, 418, 36), fill('#fff')), P(spark(600, 442, 26), fill('#fff')), heart(186, 618, 28, fill('#ffc04a') + edge('#fff', 7)), heart(610, 626, 24, fill('#8a4ae0') + edge('#fff', 7)),
    jellyLogo(394, 74, 446, '#5a1a6e'),
    ...jmName('Jelly Pudding', 'It wobbles because it likes you.', '#fff', '#c4146c', '#3a1a52')])
}}

// ================= MELT HOUSE: scalloped ivory badge, chocolate script, one hanging drip
const CHOC = '#4a1f14', CREAM = '#fff6df', RED = '#cc1f26', GOLD = '#ffd45c', SKY = '#a9dcea'
const badge = (cx, y, s) => {
  const shape = 'M-190 290C-246 290 -262 214 -216 188C-252 134 -196 78 -146 96C-148 38 -74 16 -46 54C-30 -2 30 -2 46 54C74 16 148 38 146 96C196 78 252 134 216 188C262 214 246 290 190 290Z'
  const melt = type('Melt', {f: ['oleo-script', 700], w: 270, x: 0, y: 162, a: .5}), house = type('House', {f: ['oleo-script', 700], w: 372, x: 0, y: 268, a: .5})
  return at(cx, y, s, 0, [P(shape, fill(CHOC) + edge(CHOC, 40)), P(shape, fill(SKY) + edge(SKY, 24)), P(shape, fill(CREAM) + edge(GOLD, 9)),
    P(melt.d + house.d, fill(CHOC) + edge(CHOC, 7)),
    P('M-172 258C-169 272 -170 296 -157 296S-146 272 -142 258Z', fill(CHOC)), C(-160, 283, 4, fill(CREAM)),
    ...cherry(0, 34, 26),
    P('M-190 304H190L212 334L190 364H-190L-212 334Z', fill(RED) + edge(CHOC, 8)), T('ICE CREAM', {f: ['dm-serif-display', 400], w: 290, x: 0, y: 350, a: .5, t: .14}, fill(CREAM)), C(-178, 334, 7, fill(GOLD)), C(178, 334, 7, fill(GOLD))])
}
const scoop = (cx, cy, r, c, lo, hi) => { const n = 9, pts = []; for (let i = 0; i <= n; i++) { const x = cx + r - 2 * r * i / n; pts.push(`Q${x + r / n} ${cy + r * .42 + (i % 2 ? 22 : 8)} ${x} ${cy + r * .34}`) }
  const d = `M${cx - r} ${cy + r * .34}C${cx - r * 1.12} ${cy - r * 1.1} ${cx + r * 1.12} ${cy - r * 1.1} ${cx + r} ${cy + r * .34}` + pts.slice(1).join('')
  return [P(d, fill(c) + edge(CHOC, 8)), P(`M${cx + r * .72} ${cy - r * .28}C${cx + r * .9} ${cy + r * .24} ${cx + r * .2} ${cy + r * .32} ${cx - r * .5} ${cy + r * .26}`, pen(lo, 16, 'opacity=".8"')), P(`M${cx - r * .7} ${cy - r * .18}Q${cx - r * .56} ${cy - r * .52} ${cx - r * .16} ${cy - r * .62}`, pen(hi, 15))] }
const cupAndName = (word, c) => { const t = type(word, {f: ['shrikhand', 400], w: word.length > 5 ? 266 : 250, x: 394, y: 830, a: .5})
  const body = 'M226 640H562L526 870Q520 898 394 898T262 870Z', id = 'mh-' + word
  return [`<clipPath id="${id}"><path d="${body}"/></clipPath>`, P(body, fill(c.cup)), G([...[0, 1, 2, 3, 4, 5, 6].map(i => P(`M${214 + i * 58} 640h29l-${(i - 3) * 6 - 2} 280h-22Z`, fill(c.stripe))), P('M470 640H580V920H500Z', fill(CHOC) + ' opacity=".14"')], `clip-path="url(#${id})"`), P(body, pen(CHOC, 9)),
    R(212, 628, 364, 34, fill(CREAM) + edge(CHOC, 9), 17),
    E(394, 786, 178, 76, fill(CHOC)), E(394, 786, 165, 64, pen(GOLD, 6)),
    T('MELT CUP', {f: ['dm-serif-display', 400], w: 186, x: 394, y: 757, a: .5, t: .12}, fill(GOLD)),
    P(t.d, fill(CREAM))] }
const dripTop = (c, seed) => { const r = rng(seed); let d = 'M0 0H788V60'; for (let x = 788; x > 0; x -= 71.6) { const l = 40 + r() * 120; d += `C${x - 12} 60 ${x - 18} 70 ${x - 20} ${60 + l * .7}C${x - 20} ${80 + l} ${x - 52} ${80 + l} ${x - 52} ${60 + l * .7}C${x - 54} 70 ${x - 60} 60 ${x - 71.6} 60` } return P(d + 'Z', fill(c)) }
const meltPack = (w, h, c) => { const bg = lin(c.bg)
  return svg(w, h, [bg], [R(0, 0, w, h, fill(bg.url)), rays(394, 560, 28, 900, fill('#fff') + ' opacity=".13"'), c.deco, dripTop(c.drip, c.seed),
    G([...c.food, ...cupAndName(c.word, c)], 'transform="translate(394 930) scale(1.09) translate(-394 -898)"'),
    badge(394, 76, .8),
    script('keep cold', 40, 270, 19, `stroke="${c.lineInk}"`, .13), script('lick fast', 608, 270, 19, `stroke="${c.lineInk}"`, .13),
    T(c.line, {f: ['dm-serif-display', 400], s: 32, x: 394, y: 972, a: .5}, fill(c.lineInk))]) }
D['melt-berry'] = {size: S, draw(w, h) {
  const berry = (x, y, s, r) => at(x, y, s, r, [...[[-20, -14], [2, -20], [22, -10], [-24, 8], [0, 2], [22, 12], [-10, 24], [11, 28]].map(([a, b]) => C(a, b, 15, fill('#8d1452') + edge(CHOC, 4)) + C(a - 4, b - 4, 4, fill('#ffb3d4'))), P('M-4 -30Q-2 -50 16 -52', pen('#3f7d1e', 8)), P('M0 -30Q-24 -50 -36 -34Q-18 -22 0 -30Z', fill('#59a62a'))])
  return meltPack(w, h, {bg: ['#ff6f91', '#c4154f'], drip: '#8d1452', seed: 3, cup: '#ff9bb5', stripe: '#e8356d', word: 'BERRY', lineInk: CREAM, line: 'Worth the stain.',
    deco: [berry(112, 500, 1.1, -20), berry(680, 620, 1.3, 25), berry(688, 420, .8, -30), berry(104, 720, .85, 40)].join(''),
    food: [...scoop(316, 586, 100, '#ff8fb4', '#d94579', '#ffd6e4'), ...scoop(472, 590, 100, '#c22a68', '#8d1452', '#ff9cc4'), ...scoop(394, 510, 108, '#ffb1cb', '#ea6c9a', '#ffe8f0'),
      P('M330 448C350 400 438 400 462 446C470 482 450 500 440 486S428 466 414 470S404 526 388 524S384 474 368 472S346 500 336 488Z', fill('#8d1452') + edge(CHOC, 6)), berry(394, 420, 1.15, 0), berry(286, 608, .65, -30), berry(508, 612, .7, 22),
      dots(30, 9, 300, 476, 190, 130, 3, 7, fill('#8d1452'))]})
}}
D['melt-cloud'] = {size: S, draw(w, h) {
  const fluff = (x, y, s) => at(x, y, s, 0, [...[[-34, 6, 24], [0, -10, 34], [36, 4, 26], [4, 14, 28]].map(([a, b, r]) => C(a, b, r + 6, fill(CHOC))), ...[[-34, 6, 24], [0, -10, 34], [36, 4, 26], [4, 14, 28]].map(([a, b, r]) => C(a, b, r, fill('#fff')))])
  return meltPack(w, h, {bg: ['#8fd8f4', '#2f7fd0'], drip: '#fff6df', seed: 8, cup: '#cfeefa', stripe: '#5aaee0', word: 'CLOUD', lineInk: CREAM, line: 'Weather you can eat.',
    deco: [fluff(108, 520, 1), fluff(684, 450, .8), fluff(690, 700, 1.1), fluff(96, 730, .7), P(spark(132, 420, 28) + spark(664, 570, 22), fill(GOLD))].join(''),
    food: [...scoop(320, 586, 100, '#bfe6ff', '#77bce8', '#ffffff'), ...scoop(468, 590, 100, '#ffd3ea', '#eb93c4', '#ffffff'),
      // a swirl, soft as weather
      '<g transform="translate(394 590) scale(.85) translate(-394 -590)">',
      ...[[126, 560, 62], [94, 512, 58], [62, 468, 52]].flatMap(([r, y, k]) => [P(`M${394 - r} ${y}C${394 - r - 20} ${y - k} ${394 - r * .3} ${y - k - 14} 404 ${y - k + 4}S${394 + r + 24} ${y - 20} ${394 + r} ${y + 6}C${394 + r * .5} ${y + 40} ${394 - r * .6} ${y + 40} ${394 - r} ${y}Z`, fill(CREAM) + edge(CHOC, 8)), P(`M${394 - r * .7} ${y - 6}Q390 ${y + 22} ${394 + r * .7} ${y - 8}`, pen('#a9dcea', 13))]),
      P('M350 420C340 380 390 378 394 350C400 320 446 330 436 360C466 372 462 420 434 428Q390 444 350 420Z', fill(CREAM) + edge(CHOC, 8)), P('M368 402Q390 388 420 394', pen('#a9dcea', 9)),
      ...[[318, 500, GOLD], [470, 514, '#ff7ab0'], [404, 470, '#5aaee0'], [360, 548, '#ff7ab0'], [446, 562, GOLD], [296, 590, '#5aaee0'], [492, 600, '#8a4ae0'], [414, 402, '#ff7ab0']].map(([x, y, c], i) => P(K.star(x, y, 5, 14, .5, i), fill(c))), '</g>']})
}}
D['melt-vanilla'] = {size: S, draw(w, h) {
  const pod = (x, y, r, s = 1) => at(x, y, s, r, [P('M-78 10C-30 -16 30 -14 80 -34C74 -14 40 10 -6 14C-34 16 -56 22 -78 10Z', fill('#3a170e') + edge(CREAM, 5)), P('M-54 6Q0 -4 56 -20', pen('#8a5236', 4))])
  const bloom = (x, y, s) => at(x, y, s, 12, [...[0, 72, 144, 216, 288].map(a => P('M0 0C-24 -20 -20 -54 0 -62C20 -54 24 -20 0 0Z', fill(CREAM) + edge(CHOC, 5) + ` transform="rotate(${a})"`)), C(0, 0, 13, fill('#e9a21c') + edge(CHOC, 4))])
  return meltPack(w, h, {bg: ['#ffe27a', '#f59a1f'], drip: CHOC, seed: 14, cup: '#2a9c9a', stripe: '#18777c', word: 'VANILLA', lineInk: CHOC, line: 'Plain? Say that to the pod.',
    deco: [pod(108, 640, -62, 1.2), pod(686, 530, 58, 1.1), pod(668, 730, -30), bloom(112, 470, 1), bloom(690, 410, .75), bloom(100, 760, .6)].join(''),
    food: [...scoop(318, 586, 102, '#ffedb8', '#e8bc62', '#fffbe8'), ...scoop(472, 588, 102, '#ffe29a', '#dca63f', '#fff6d0'), ...scoop(394, 502, 112, '#fff1c4', '#eec470', '#ffffff'),
      P('M306 470C306 420 350 392 394 392S484 418 484 466C488 500 466 512 458 494S450 458 436 460S430 540 408 538S400 460 382 460S366 504 348 502S338 462 326 466S310 500 306 470Z', fill(CHOC)), P('M334 430Q358 408 396 408', pen('#a0603c', 11)),
      dots(60, 21, 296, 500, 200, 108, 2, 5, fill('#3a170e')), ...cherry(398, 428, 32)]})
}}

// ================= CURLCROP: deep moss paper, warm gold lettering with a spiral O, a clear band of crisps, the seal
D['express-curl'] = {size: [777, 1000], draw(w, h) {
  const moss = lin(['#14301f', '#2c4c33', '#14301f'], [0, 0, 1, 0]), gold = lin(['#fff0b8', '#e9b54a', '#b9781f', '#f3cf74']), glass = rad(['#fff3cf', '#e9a94a', '#7a3d14'], [.5, .5, .65])
  const cx = w / 2
  const spiral = (x, y, r, turns, dir = 1, off = 0) => { const n = Math.round(turns * 30); return curve(Array.from({length: n + 1}, (_, i) => { const t = i / n, a = off + dir * t * turns * 2 * Math.PI, q = r * (.08 + .92 * t); return [x + q * Math.cos(a), y + q * Math.sin(a)] }), false, 1) }
  const crisp = (x, y, r, c, lo, hi, off, dir = 1) => { const d = spiral(x, y, r, 2.3, dir, off), s = r * .3; return [P(d, pen('#2a1206', s + 9)), P(d, pen(lo, s)), P(d, pen(c, s * .66, 'transform="translate(-2 -3)"')), P(d, pen(hi, s * .2, 'transform="translate(-4 -6)" stroke-dasharray="26 34"')), P(d, pen('#fff6dd', 5, 'stroke-dasharray="1 29" opacity=".9"'))] }
  const O = ['#ffb23c', '#c8620f', '#ffdc8a'], RU = ['#d8344f', '#861230', '#ff8a9c'], TE = ['#2f9a86', '#10584f', '#8fe0cc'], YE = ['#f2cf3f', '#a87c0e', '#fff2a8']
  const win = `M0 322C150 292 250 300 ${cx} 318S640 334 ${w} 306V668C640 640 540 726 ${cx} 730S130 640 0 668Z`
  const flourish = (x, y, q) => P(spiral(x, y, 40, 2, q, q > 0 ? 1.6 : 1.5) + `M${x} ${y + 40}C${x - q * 40} ${y + 90} ${x + q * 20} ${y + 120} ${x} ${y + 170}`, pen(gold.url, 6, 'opacity=".75"'))
  const F = ['cormorant-garamond', 700]
  // CURLCR (O) P, the O drawn as the spiral of the mark
  const size = 140, a = type('CURLCR', {f: F, s: size}), b = type('P', {f: F, s: size}), oR = a.h * .5, gap = 6, total = a.w + b.w + oR * 2 + gap * 2, k = 480 / total
  const left = cx - 240, base = 820
  const word = [at(left, base, k, 0, [P(type('CURLCR', {f: F, s: size, x: 0, y: 0}).d, fill(gold.url) + edge(gold.url, 4)), C(a.w + gap + oR, -a.h / 2, oR - 7, pen(gold.url, 13)), C(a.w + gap + oR, -a.h / 2, oR * .42, pen(gold.url, 9)), C(a.w + gap + oR, -a.h / 2, 6, fill(gold.url)), P(type('P', {f: F, s: size, x: a.w + oR * 2 + gap * 2, y: 0}).d, fill(gold.url) + edge(gold.url, 4))])]
  return svg(w, h, [moss, gold, glass, '<clipPath id="curl-win"><path d="' + win + '"/></clipPath>'], [R(0, 0, w, h, fill(moss.url)),
    ...[[78, 150, 1], [699, 150, -1], [62, 700, 1], [715, 700, -1]].map(f => flourish(...f)),
    G([R(0, 280, w, 470, fill(glass.url)),
      ...crisp(70, 400, 84, ...TE, 1), ...crisp(706, 410, 90, ...O, 4, -1), ...crisp(40, 590, 90, ...YE, 2, -1), ...crisp(740, 586, 80, ...RU, 0), ...crisp(196, 650, 82, ...O, 3), ...crisp(590, 648, 86, ...TE, 5, -1),
      ...crisp(236, 420, 116, ...O, 0), ...crisp(548, 412, 106, ...TE, 2.4, -1), ...crisp(402, 372, 84, ...YE, 4), ...crisp(390, 640, 92, ...YE, 1, -1), ...crisp(388, 516, 134, ...RU, 3.6),
      ...crisp(204, 558, 76, ...YE, 5), ...crisp(584, 546, 80, ...O, 1.2),
      P('M168 280C140 440 140 600 172 750', pen('#fff', 26, 'opacity=".3"'))], 'clip-path="url(#curl-win)"'),
    P(win, pen(gold.url, 9)),
    // the seal strip comes down from the lid; its spiral matches the crisps
    P(`M${cx - 38} 0H${cx + 38}V222L${cx} 196L${cx - 38} 222Z`, fill('#0d2417') + edge(gold.url, 5)), C(cx, 108, 29, fill('#0d2417')), P(spiral(cx, 108, 27, 2.4, 1, 1), pen(gold.url, 6)),
    T('OVEN CURLED', {f: ['cormorant-garamond', 700], s: 34, x: 246, y: 254, a: .5, t: .08}, fill(gold.url)), T('NEVER FLAT', {f: ['cormorant-garamond', 700], s: 34, x: 531, y: 254, a: .5, t: .08}, fill(gold.url)),
    script('the field', 180, 126, 22, 'stroke="#e9b54a"', .12), script('the knife', 450, 126, 22, 'stroke="#e9b54a"', .12),
    ...word,
    T('SPIRAL CRISPS', {f: F, w: 336, x: cx, y: 884, a: .5, t: .16}, fill('#f6e7bd')), P(`M148 872H200M${w - 148} 872H${w - 200}`, pen(gold.url, 5)),
    T('Open the jar. Split the spiral.', {f: ['cormorant-garamond', 600], s: 33, x: cx, y: 944, a: .5}, fill('#d9c58c'))])
}}
