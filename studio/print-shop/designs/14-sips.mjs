import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, topo, waves, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const rnd = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
const S = (d, col, w, more = '') => P(d, `${rnd} stroke="${col}" stroke-width="${w}" ${more}`)

// ---- SIPZIP: the name blown in clear drinking tube, a different straw for each bottle
// each letter is a tube on its own centre line, 100 units of x-height
const GLYPH = {
  S: {w: 96, d: 'M84 -108C70 -140 12 -136 12 -98C12 -66 86 -70 86 -34C86 4 26 8 8 -26'},
  i: {w: 14, d: 'M7 -84L7 -4', dot: [7, -126]},
  p: {w: 76, d: 'M8 -84L8 46M8 -60C20 -98 76 -92 76 -44C76 4 20 8 8 -26'},
  Z: {w: 90, d: 'M10 -124C40 -130 66 -130 86 -124L8 -10C34 -16 60 -2 90 -10'},
}
const tube = (ch, x, y, k, [c, hi, lo], rot) => { const g = GLYPH[ch]
  const one = (d, dot) => [S(d, '#fff', 44, ''), S(d, lo, 33), S(d, c, 26), S(d, hi, 9, 'transform="translate(-4 -4)"'), S(d, '#fff', 4, `transform="translate(-6 -6)" stroke-dasharray="${dot ? '1 0' : '46 34'}"`)].join('')
  return G([one(g.d), g.dot ? one(`M${g.dot[0]} ${g.dot[1]}l.1 0`, true) : '', ch === 'S' ? G([R(-13, -15, 26, 22, `fill="${c}" stroke="#fff" stroke-width="6"`, 6), C(0, -24, 10, `fill="none" stroke="${c}" stroke-width="7"`)], 'transform="translate(56 -148) rotate(16)"') : ''], `transform="translate(${x} ${y}) scale(${k}) rotate(${rot} ${g.w / 2} -55)"`) }
const HUE = {cy: ['#10c8e8', '#a6f6ff', '#0673a8'], bl: ['#2f62ff', '#9fc0ff', '#1b2a9c'], pk: ['#ff2f98', '#ffb0d8', '#a80a63'], or: ['#ff8a12', '#ffd68a', '#b84a00'], gr: ['#5fd21c', '#d5ff94', '#26800a'], pu: ['#8a3cf0', '#d3adff', '#47149a']}
const word = (letters, cx, y, k, gap = 26) => { const tot = letters.reduce((s, [ch]) => s + GLYPH[ch].w, 0) + gap * (letters.length - 1); let x = cx - tot * k / 2; return letters.map(([ch, hue, rot, dy = 0]) => { const o = tube(ch, x, y + dy * k, k, HUE[hue], rot); x += (GLYPH[ch].w + gap) * k; return o }).join('') }
const sipLogo = () => word([['S', 'cy', -6], ['i', 'bl', 4], ['p', 'pk', -3]], 196, 222, 1.02, 30) + word([['Z', 'or', -5], ['i', 'gr', 5], ['p', 'pu', 6]], 202, 388, 1.02, 34)
// the straw: a fat striped tube with a gloss
const straw = (d, c, hi, lo, stripe, k = 1) => [S(d, '#06061c', 66 * k, 'opacity=".28" transform="translate(12 14)"'), S(d, lo, 62 * k), S(d, c, 50 * k), S(d, stripe, 50 * k, 'stroke-dasharray="16 40" style="stroke-linecap:butt"'), S(d, hi, 13 * k, 'transform="translate(-9 -7)" opacity=".85"'), S(d, '#fff', 5 * k, 'transform="translate(-13 -10)" stroke-dasharray="60 50"')].join('')
const bubbles = (seed, n, y0, y1, col) => { const r = rng(seed); return Array.from({length: n}, () => { const x = 20 + r() * 353, y = y0 + r() * (y1 - y0), q = 4 + r() ** 2 * 18; return C(x, y, q, `fill="#fff" fill-opacity=".12" stroke="${col}" stroke-width="4"`) + C(x - q * .35, y - q * .35, q * .24, 'fill="#fff"') }).join('') }
const sip = (w, h, c) => {
  const bg = lin([c.top, c.mid, c.deep], [0, 0, 0, 1]), liq = lin([c.liq, c.liq2], [0, 0, 0, 1])
  const name = type(c.a, {f: ['unbounded', 800], w: Math.min(268, c.a.length * 52), x: 196, y: 872, a: .5}), n2 = type(c.b, {f: ['unbounded', 800], w: c.bw, x: 196, y: 930, a: .5})
  return svg(w, h, [bg, liq], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 0, w, 520, 22, (u, v) => .3 * v, `fill="${c.dot}" opacity=".35"`),
    P(`M0 672C70 640 130 700 200 676S330 636 393 668V1000H0Z`, `fill="${liq.url}"`), P(`M0 672C70 640 130 700 200 676S330 636 393 668`, `fill="none" stroke="#fff" stroke-width="7"`),
    bubbles(c.seed, 16, 690, 830, '#fff'), straw(c.path, c.c, c.hi, c.lo, c.stripe, c.k), c.extra, sipLogo(),
    P(`M0 796Q196 772 393 796V1000H0Z`, `fill="${c.band}"`), P(`M0 796Q196 772 393 796`, `fill="none" stroke="#fff" stroke-width="6"`),
    P(name.d + n2.d, 'fill="#fff"'), script(c.alien, 112, 968, 18, `stroke="${c.liq}"`, .13),
    T(c.line, {f: ['outfit', 700], w: 250, x: 196, y: 470, a: .5}, 'fill="#fff"')]) }
const drop = (x, y, r, col) => P(`M${x} ${y - r * 1.6}C${x + r * .5} ${y - r * .8} ${x + r} ${y - r * .4} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * .4} ${x - r * .5} ${y - r * .8} ${x} ${y - r * 1.6}Z`, `fill="${col}" stroke="#fff" stroke-width="5"`) + C(x - r * .35, y - r * .1, r * .22, 'fill="#fff"')

D['sip-blue'] = {size: [393, 1000], draw: (w, h) => sip(w, h, {top: '#0b1668', mid: '#1238c9', deep: '#0a1a80', liq: '#35d6ff', liq2: '#0d52d8', band: '#0a1256', dot: '#6ea8ff', seed: 3, c: '#2160ff', hi: '#a9ceff', lo: '#06148a', stripe: '#e8f4ff', a: 'COBALT', b: 'STRAW', bw: 190, alien: 'cold down deep', line: 'ONE STRAW. NO BOTTOM.',
  path: 'M140 790L212 560Q228 512 278 514L322 520', extra: drop(104, 570, 32, '#35d6ff') + drop(148, 646, 18, '#35d6ff') + drop(306, 628, 34, '#8fe9ff') + drop(264, 590, 14, '#8fe9ff') + P(spark(100, 660, 28) + spark(322, 514, 30), 'fill="#fff"')})}
D['sip-lime'] = {size: [393, 1000], draw: (w, h) => sip(w, h, {top: '#0d3f22', mid: '#147a2c', deep: '#0c4a20', liq: '#d8ff2e', liq2: '#44b512', band: '#08301a', dot: '#b4ff4a', seed: 8, k: .6, c: '#a4ee12', hi: '#f2ffb0', lo: '#2c7a00', stripe: '#178a3a', a: 'LIME', b: 'LOOP', bw: 156, alien: 'round again', line: 'THE LONG WAY UP.',
  path: 'M30 830C40 770 70 744 122 742C214 742 202 602 122 602C40 602 40 734 148 732C196 730 204 668 252 660C344 652 334 522 254 522C172 522 170 652 278 660C318 662 340 690 352 730',
  extra: [[96, 540, 34, 10], [262, 744, 36, -20]].map(([x, y, r, a]) => G([C(0, 0, r, 'fill="#2f9410" stroke="#fff" stroke-width="5"'), C(0, 0, r * .8, 'fill="#eaffa0"'), ...Array.from({length: 7}, (_, i) => P(`M0 0L${r * .7} ${-r * .24}Q${r * .8} 0 ${r * .7} ${r * .24}Z`, `fill="#8fdc1c" transform="rotate(${i * 360 / 7})"`))], `transform="translate(${x} ${y}) rotate(${a})"`)).join('')})}
D['sip-pink'] = {size: [393, 1000], draw: (w, h) => sip(w, h, {top: '#4a0750', mid: '#c4107c', deep: '#7a0a5c', liq: '#ff7ac2', liq2: '#e0107e', band: '#3c0640', dot: '#ff8fd0', seed: 14, c: '#ff3fa4', hi: '#ffd0ea', lo: '#8a0058', stripe: '#ffe4f3', a: 'FUCHSIA', b: 'SIP', bw: 110, alien: 'kiss the straw', line: 'LOUD IN SMALL SIPS.',
  path: 'M150 780C90 720 130 670 196 660C290 646 270 590 200 586C128 582 130 512 206 512C244 512 268 532 280 548',
  extra: drop(96, 576, 24, '#ff5cb4') + drop(312, 650, 28, '#ff8fd0') + P(spark(300, 518, 32) + spark(96, 664, 18), 'fill="#fff"')})}

// ---- DAILY POUR: the poured thread, the split cup with the ring handle, a soft stacked serif
const cupLogo = (c, ink) => {
  const a = type('Daily', {f: ['gloock', 400], w: 420, x: 394, y: 244, a: .5}), b = type('Pour', {f: ['gloock', 400], w: 392, x: 394, y: 398, a: .5})
  const the = type('The', {f: ['instrument-serif', 400, 'italic'], s: 78, x: a.x0 + 6, y: a.y0 - 14})
  return P(the.d + a.d + b.d, `fill="none" stroke="${c.bg}" stroke-width="22" stroke-linejoin="round"`) + P(the.d + a.d + b.d, `fill="${ink}"`) }
const ringCup = (w, h, c) => {
  const bg = lin([c.bg, c.bg2], [0, 0, 0, 1]), body = lin([[c.c1, 0], [c.c2, .5], [c.c3, 1]], [0, 0, 1, 0]), id = 'bowl-' + c.name
  const bowl = 'M180 560C180 712 270 806 390 806S600 712 600 560Z'
  const ring = [C(622, 632, 66, `fill="none" stroke="${c.shade}" stroke-width="44"`), C(622, 632, 66, `fill="none" stroke="${c.handle}" stroke-width="34"`), S('M592 580A66 66 0 0 1 672 596', '#fff', 8, 'opacity=".8"')].join('')
  const stream = 'M388 0C398 130 380 250 392 360S384 500 390 556'
  return svg(w, h, [bg, body, `<clipPath id="${id}"><path d="${bowl}"/></clipPath>`], [R(0, 0, w, h, `fill="${bg.url}"`), c.back,
    E(394, 822, 230, 24, `fill="${c.shade}" opacity=".35"`), ring,
    G([R(180, 540, 420, 280, `fill="${body.url}"`), P('M180 540C300 580 330 700 318 820H180Z', `fill="${c.left}"`), P('M600 540C500 590 470 700 476 820H600Z', `fill="${c.right}"`), c.onCup], `clip-path="url(#${id})"`),
    E(390, 560, 210, 54, `fill="${c.rim}"`), E(390, 564, 188, 42, `fill="${c.drink}"`), E(390, 568, 126, 27, `fill="none" stroke="${c.crema}" stroke-width="8"`), E(390, 568, 62, 13, `fill="none" stroke="${c.crema}" stroke-width="7"`),
    S(stream, c.drink, 15), S(stream, c.crema, 4, 'transform="translate(-3 0)" stroke-dasharray="90 60"'), cupLogo(c, c.ink),
    S('M214 618C228 690 262 730 300 756', '#fff', 16, 'opacity=".65"'),
    T('RING CUP', {f: ['outfit', 800], w: 300, x: 394, y: 868, a: .5, t: .1}, `fill="${c.ink}"`),
    T(c.name, {f: ['gloock', 400], w: c.nw, x: 394, y: 958, a: .5}, `fill="${c.accent}"`)]) }
D['ring-cobalt'] = {size: [788, 1000], draw: (w, h) => ringCup(w, h, {name: 'COBALT', nw: 370, bg: '#122a9e', bg2: '#08145c', ink: '#fff2dc', accent: '#ff8a3d', c1: '#2f5bff', c2: '#1a35c8', c3: '#0b1668', left: '#f1601f', right: '#9cc4ea', rim: '#fff2dc', drink: '#3a1605', crema: '#e8923f', handle: '#2f5bff', shade: '#050a33',
  back: Array.from({length: 6}, (_, i) => C(390, 620, 300 + i * 84, `fill="none" stroke="#3f63e8" stroke-width="${22 - i * 3}" opacity=".45"`)).join(''), onCup: ''})}
D['ring-mint'] = {size: [788, 1000], draw: (w, h) => ringCup(w, h, {name: 'MINT', nw: 270, bg: '#b9f4d6', bg2: '#5fd6ab', ink: '#0b3b31', accent: '#0b3b31', c1: '#35c99a', c2: '#12916f', c3: '#075443', left: '#0b3b31', right: '#f4ffe8', rim: '#f4ffe8', drink: '#4a2410', crema: '#f0c48a', handle: '#12916f', shade: '#06382c',
  back: [[78, 468, 1.3, -40], [120, 790, 1, 24], [706, 330, 1.1, 40], [690, 820, 1.35, -18], [66, 190, .8, 20], [722, 120, .8, -34]].map(([x, y, s, r]) => G([P('M0 -92C54 -66 70 -10 44 30C60 34 40 66 0 92C-40 66 -60 34 -44 30C-70 -10 -54 -66 0 -92Z', 'fill="#1ba97c"'), S('M0 -74V84M0 -30L32 -52M0 -30L-32 -52M0 16L30 -6M0 16L-30 -6', '#b9f4d6', 6)], `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)).join(''), onCup: ''})}
D['ring-pearl'] = {size: [788, 1000], draw: (w, h) => { const r = rng(7); return ringCup(w, h, {name: 'PEARL', nw: 320, bg: '#fbf1ea', bg2: '#e6cfe0', ink: '#2c1206', accent: '#b0451c', c1: '#ffffff', c2: '#e9def5', c3: '#a99ac6', left: '#e2691f', right: '#b9d6ee', rim: '#ffffff', drink: '#8a4a24', crema: '#ffe6c4', handle: '#f3e9fb', shade: '#7a5a86',
  back: Array.from({length: 26}, () => { const x = r() * 788, y = 420 + r() * 420, q = 10 + r() * 30, g = rad([['#ffffff', 0], ['#f6d9ec', .5], ['#b9a3d6', 1]], [.35, .3, .75]); return g.def + C(x, y, q, `fill="${g.url}"`) }).join(''),
  onCup: [[260, 690, 22], [330, 750, 14], [520, 680, 18], [460, 756, 24], [390, 668, 12]].map(([x, y, q]) => C(x, y, q, 'fill="#fff" stroke="#c9b5e0" stroke-width="4"') + C(x - q * .3, y - q * .3, q * .28, 'fill="#ffd9ef"')).join('')}) }}

// ---- SPORESIP: one friendly giant mushroom over the cup, shedding slow spores
const spore = (w, h, c) => {
  const sky = lin([c.sky, c.sky2], [0, 0, 0, 1]), cap = lin([c.cap, c.cap2], [0, 0, 0, 1]), juice = lin([c.juice, c.juice2], [0, 0, 0, 1])
  const name = type(c.name, {f: ['bagel-fat-one', 400], w: c.nw, x: 286, y: 934, a: .5, warp: W.arch(12)})
  const logo = type('sporesip', {f: ['outfit', 800], w: 370, x: 286, y: 240, a: .5})
  const dome = 'M58 326C54 186 156 82 286 82S518 186 514 326C515 348 492 354 468 346C360 318 212 318 104 346C80 354 57 348 58 326Z'
  const cup = 'M212 556H360L343 748Q286 768 229 748Z'
  return svg(w, h, [sky, cap, juice], [R(0, 0, w, h, `fill="${sky.url}"`), halftone(0, 0, w, 520, 20, (u, v) => .26, `fill="${c.pale}" opacity=".35"`),
    // a soft hill, a stout stem, gills, then the smooth cap
    P('M0 772C90 724 170 752 286 756S490 720 573 766V860H0Z', `fill="${c.pale}"`), P('M0 798C110 760 190 786 300 788S480 756 573 794V860H0Z', `fill="${c.cap}"`),
    P('M222 340C232 480 212 640 176 772Q286 812 396 772C360 640 340 480 350 340Z', `fill="${c.pale}" stroke="${c.cap2}" stroke-width="9" stroke-linejoin="round"`),
    S('M316 420C318 540 332 660 356 752', c.cap, 16, 'opacity=".55"'),
    E(286, 334, 224, 58, `fill="${c.pale}" stroke="${c.cap2}" stroke-width="9"`),
    S(Array.from({length: 23}, (_, i) => { const u = (i - 11) / 11.6; return `M${286 + u * 60} 340L${286 + u * 212} ${334 + 52 * Math.sqrt(1 - u * u)}` }).join(''), c.cap2, 5, 'opacity=".75"'),
    P(dome, `fill="${cap.url}" stroke="${c.cap2}" stroke-width="9" stroke-linejoin="round"`),
    S('M66 336C150 366 422 366 506 336', c.pale, 10),
    G([E(176, 154, 34, 23, 'transform="rotate(-24 176 154)"'), E(292, 122, 44, 24, ''), E(402, 160, 29, 21, 'transform="rotate(28 402 160)"'), E(94, 270, 17, 27, 'transform="rotate(22 94 270)"'), E(482, 264, 18, 29, 'transform="rotate(-22 482 264)"'), C(236, 170, 9), C(352, 118, 8), C(118, 208, 10), C(456, 204, 11)], `fill="${c.pale}"`),
    S('M112 226C136 162 186 120 244 106', '#fff', 11, 'opacity=".7"'),
    [[62, 410, 9], [104, 372, 5], [480, 408, 11], [516, 468, 6], [190, 436, 6], [392, 452, 8], [72, 560, 6], [508, 620, 8], [152, 414, 4], [424, 396, 4], [530, 376, 7], [46, 690, 8], [524, 742, 5], [214, 500, 4], [356, 512, 4]].map(([x, y, q]) => C(x, y, q * 2.1, `fill="${c.pale}" opacity=".28"`) + C(x, y, q, `fill="${c.pale}"`)).join(''),
    P(logo.d, `fill="${c.ink}"`),
    T('MUSHROOM NECTAR', {f: ['outfit', 800], w: 270, x: 286, y: 298, a: .5, t: .08}, `fill="${c.ink}"`),
    c.art,
    S('M322 590L356 456L398 440', c.ink, 24), S('M322 590L356 456L398 440', c.straw, 12),
    P(cup, `fill="#fff" stroke="${c.ink}" stroke-width="11" stroke-linejoin="round"`), P('M220 598Q250 584 286 598T352 596L338 742Q286 758 234 742Z', `fill="${juice.url}"`), R(204, 544, 164, 20, `fill="#fff" stroke="${c.ink}" stroke-width="9"`, 9),
    E(260, 660, 11, 14, `fill="${c.ink}"`), E(312, 660, 11, 14, `fill="${c.ink}"`), C(257, 655, 4, 'fill="#fff"'), C(309, 655, 4, 'fill="#fff"'), c.mouth,
    C(246, 716, 9, 'fill="#fff" opacity=".8"'), C(322, 700, 6, 'fill="#fff" opacity=".8"'), S('M231 612L240 700', '#fff', 8, 'opacity=".75"'),
    P(`M0 824Q286 792 573 824V1000H0Z`, `fill="${c.ink}"`), P(name.d, `fill="${c.pale}"`),
    T(c.line, {f: ['space-grotesk', 700], w: 280, x: 286, y: 977, a: .5}, `fill="${c.cap}"`)]) }
const mouth = (d, ink, fill = 'none') => P(d, `fill="${fill}" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`)
const around = (list, f) => list.map(([x, y, s, r]) => G(f(), `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)).join('')
const SPOTS = [[142, 474, 1.15, -18], [432, 540, 1, 16], [150, 644, .8, 20], [424, 700, 1.2, -12]]
const st = i => `stroke="${i}" stroke-width="7" stroke-linejoin="round"`
const spec = {
  'car-sip-0': {name: 'BLUSH', nw: 270, line: 'Shy at first. Not for long.', sky: '#ffb9cb', sky2: '#ff7f9d', pale: '#fff0ec', cap: '#ff6f91', cap2: '#e3215f', ink: '#4c0a2c', juice: '#ff5c86', juice2: '#d0104f', straw: '#ffd23f', mouth: ink => mouth('M270 692Q286 706 302 692', ink) + E(238, 684, 14, 8, 'fill="#ff6f91"') + E(336, 684, 14, 8, 'fill="#ff6f91"'),
    bit: ink => [C(-18, 10, 28, `fill="#e3215f" ${st(ink)}`), C(22, 4, 24, `fill="#ff4d7d" ${st(ink)}`), C(4, 36, 22, `fill="#c10f52" ${st(ink)}`), P('M0 -16Q8 -52 40 -50Q34 -22 0 -16Z', `fill="#7fbf4a" ${st(ink)}`), C(-27, 1, 7, 'fill="#fff"'), C(15, -4, 6, 'fill="#fff"')]},
  'car-sip-1': {name: 'DUSK', nw: 240, line: 'Best after both moons.', sky: '#2a1466', sky2: '#c2467c', pale: '#ffe6c9', cap: '#ff9d5c', cap2: '#d84a7c', ink: '#1d0b45', juice: '#a14fe0', juice2: '#47149a', straw: '#7ff0e0', mouth: ink => mouth('M270 696Q286 702 302 694', ink),
    bit: ink => [C(0, 0, 36, `fill="#ffe08a" ${st(ink)}`), C(-9, -10, 8, 'fill="#e9a93c"'), C(12, 12, 11, 'fill="#e9a93c"'), E(0, 0, 58, 14, 'fill="none" stroke="#7ff0e0" stroke-width="7" transform="rotate(-20)"'), P(spark(44, -40, 22), 'fill="#fff"')]},
  'car-sip-2': {name: 'ZEST', nw: 230, line: 'Wakes the whole stalk.', sky: '#2fc7b0', sky2: '#0b8d8a', pale: '#fffbd6', cap: '#ffe32e', cap2: '#ffab0a', ink: '#063c3d', juice: '#ffe32e', juice2: '#f29200', straw: '#ff5a5f', mouth: ink => mouth('M268 690Q286 720 304 690Z', ink, '#063c3d'),
    bit: ink => [C(0, 0, 42, `fill="#ffab0a" ${st(ink)}`), C(0, 0, 31, 'fill="#fff8b0"'), ...Array.from({length: 7}, (_, i) => P('M4 0L27 -10Q31 0 27 10Z', `fill="#ffc414" transform="rotate(${i * 360 / 7})"`))]},
  'car-sip-3': {name: 'FLARE', nw: 270, line: 'Small cup. Big weather.', sky: '#8e0f1e', sky2: '#e8341c', pale: '#ffe9b8', cap: '#ffb21c', cap2: '#ff5a0a', ink: '#3c0408', juice: '#ff5a1c', juice2: '#c30b16', straw: '#35d6c8', mouth: ink => mouth('M268 696L278 688L288 698L298 688L306 696', ink),
    bit: ink => [P('M0 -56C10 -26 42 -18 34 16C30 44 6 52 -8 50C-38 44 -46 12 -24 -10C-20 4 -10 6 -10 -2C-16 -24 -8 -40 0 -56Z', `fill="#ffb21c" ${st(ink)}`), P('M2 2C16 16 18 34 2 40C-16 40 -20 20 -6 8C-4 14 2 14 2 2Z', 'fill="#fff2a8"')]},
  'car-sip-4': {name: 'LEAF', nw: 230, line: 'Tastes like a quiet garden.', sky: '#d6f29a', sky2: '#7cc95a', pale: '#fbffe4', cap: '#66c43c', cap2: '#21863a', ink: '#08321f', juice: '#a6e22e', juice2: '#2d9438', straw: '#ff7a3d', mouth: ink => mouth('M266 690Q286 708 306 690', ink),
    bit: ink => [P('M-44 36C-52 -16 -10 -46 46 -44C48 -28 30 -26 34 -14C48 -12 40 6 26 6C34 16 16 30 4 24C0 40 -22 46 -44 36Z', `fill="#21863a" ${st(ink)}`), S('M-52 46Q-12 6 28 -30', '#d6f29a', 7), C(36, 30, 10, `fill="#ff7a3d" ${st(ink)}`)]},
}
for (const [key, c] of Object.entries(spec)) D[key] = {size: [573, 1000], draw: (w, h) => spore(w, h, {...c, mouth: c.mouth(c.ink), art: around(SPOTS, () => c.bit(c.ink))})}

// ---- CROWN CHIMES: five bells under a cobalt arch, two mallets, the shield
D['crown-chimes'] = {size: [556, 1000], draw(w, h) {
  const bg = rad(['#2340b8', '#0e1a68', '#050826'], [.5, .36, .75]), gold = lin(FOIL.gold, [0, 0, 1, .5]), bell = lin([['#7d4a0c', 0], ['#ffe27a', .32], ['#fff8d0', .42], ['#e9a622', .66], ['#8a520e', 1]], [0, 0, 1, 0]), arch = lin(['#6f9bff', '#1b3fd0', '#08145e'], [0, 0, 1, 1]), silver = lin(FOIL.silver, [0, 0, 0, 1]), steel = lin(['#ffffff', '#a9b4cc', '#55607c'], [0, 0, 0, 1])
  const A = 'M48 600V322C48 140 150 74 278 74S508 140 508 322V600'
  const gems = ['#ff2e55', '#20d8ff', '#ffb000', '#b44bff', '#1fe06a']
  const bells = gems.map((g, i) => { const k = i - 2, e = 2 - Math.abs(k), x = 278 + k * 87, attach = [142, 108, 90, 108, 142][i], top = 232 - e * 44, bot = 492 + e * 14, hw = 42 + e * 4, mid = bot - 100
    const body = `M${x - 9} ${top + 6}Q${x} ${top - 4} ${x + 9} ${top + 6}C${x + 14} ${top + 90} ${x + hw * .5} ${bot - 90} ${x + hw} ${bot - 14}Q${x} ${bot + 6} ${x - hw} ${bot - 14}C${x - hw * .5} ${bot - 90} ${x - 14} ${top + 90} ${x - 9} ${top + 6}Z`
    return G([S(`M${x} ${attach - 4}V${top}`, gold.url, 7), P(body, `fill="${bell.url}" stroke="#4a2a04" stroke-width="5" stroke-linejoin="round"`), E(x, bot - 12, hw, 13, `fill="#5a3306" stroke="${gold.url}" stroke-width="7"`), C(x, bot + 4, 10, `fill="${gold.url}"`), C(x, top, 13, `fill="${gold.url}"`),
      P(`M${x} ${mid - 40}l${hw * .56} 36l${-hw * .56} 36l${-hw * .56} -36Z`, `fill="${g}" stroke="#fff3c4" stroke-width="6"`), P(`M${x} ${mid - 40}v72l${-hw * .56} -36Z`, 'fill="#fff" opacity=".35"'), P(spark(x - 8, mid - 18, 15), 'fill="#fff"')], `transform="rotate(${-k * 3} ${x} ${attach})"`) })
  const mallet = (x, y, a) => G([R(0, -8, 190, 16, `fill="${gold.url}"`, 8), R(96, -12, 62, 24, 'fill="#2250e0"', 9), C(196, 0, 30, `fill="${steel.url}"`), C(187, -9, 7, 'fill="#fff"')], `transform="translate(${x} ${y}) rotate(${a})"`)
  const sh = 'M42 628Q140 650 278 602Q416 650 514 628C520 790 440 862 278 922C116 862 36 790 42 628Z'
  const c1 = type('CROWN', {f: ['fraunces', 900], w: 396, x: 278, y: 732, a: .5, warp: W.arch(16)}), c2 = type('CHIMES', {f: ['fraunces', 900], w: 420, x: 278, y: 822, a: .5})
  return svg(w, h, [bg, gold, bell, arch, silver, steel], [R(0, 0, w, h, `fill="${bg.url}"`), rays(278, 330, 30, 800, 'fill="#8fb0ff" opacity=".09"'), dots(50, 9, 20, 20, 516, 600, 1.5, 4, 'fill="#ffe9a8" opacity=".7"'),
    S(A, gold.url, 40), S(A, arch.url, 26), C(278, 68, 20, `fill="${gold.url}"`), ...bells, P(spark(122, 170, 24) + spark(440, 160, 30) + spark(90, 232, 12), 'fill="#fff3c4"'),
    R(34, 548, 488, 56, `fill="${arch.url}" stroke="${gold.url}" stroke-width="7"`, 24), mallet(262, 578, 180), mallet(294, 578, 0),
    P(ngon(278, 576, 4, 22), 'fill="#20d8ff" stroke="#fff" stroke-width="4"'),
    P(sh, `fill="#07103f" stroke="${gold.url}" stroke-width="16" stroke-linejoin="round"`), P(sh, 'fill="none" stroke="#fff3c4" stroke-width="3" transform="translate(278 770) scale(.91) translate(-278 -770)"'),
    P(c1.d, 'fill="#000" opacity=".5" transform="translate(0 7)"'), P(c1.d, `fill="${gold.url}" stroke="#fff3c4" stroke-width="1.5"`), P(c2.d, 'fill="#000" opacity=".5" transform="translate(0 7)"'), P(c2.d, `fill="${silver.url}"`),
    S('M214 848L342 888M342 848L214 888', silver.url, 9), ...[[214, 848, 34], [342, 848, -34]].map(([x, y, a]) => R(-20, -10, 40, 20, `fill="${silver.url}" transform="translate(${x} ${y}) rotate(${a})"`, 6)),
    T('Hit softly. Reign loudly.', {f: ['fraunces', 600, 'italic'], w: 380, x: 278, y: 965, a: .5}, 'fill="#ffe9a8"')]) }}
