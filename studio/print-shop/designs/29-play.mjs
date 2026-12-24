import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, curve, poly, spark, rays, halftone, dots, script, svg, rng} = K
const D = {}
export default D
const F = (d, c, more = '') => P(d, `fill="${c}" ${more}`)
const S = (d, c, w, more = '') => P(d, `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`)
const at = (x, y, r, inner, s = 1) => G(inner, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)
/** A word as separate letters, centred on x, fitted to width w. */
function letters(text, f, x, y, w, track = 0, max = 999) {
  const fo = K.font(...f), gs = fo.stringToGlyphs(text), adv = gs.map((g, i) => (g.advanceWidth + (gs[i + 1] ? fo.getKerningValue(g, gs[i + 1]) : 0)) / fo.unitsPerEm + track)
  const sum = adv.reduce((a, b) => a + b, 0) - track, s = Math.min(max, w / sum)
  let pen = x - sum * s / 2
  return gs.map((g, i) => { const d = g.getPath(pen, y, s).toPathData(1), cx = pen + adv[i] * s / 2; pen += adv[i] * s; return {d, cx, cy: y - s * .35, s} })
}
let cid = 0
/** A plump moulded shape: dark foot, colour, lit upper rim. */
const puff = (ns, d, col, {edge = '', ew = 14, depth = 10, side = '#00000055', hi = '#ffffff', k = 1} = {}) => {
  const id = ns + cid++
  return (edge ? S(d, edge, ew * 2, `transform="translate(0 ${depth})"`) + S(d, edge, ew * 2) : '') +
    F(d, side, `transform="translate(0 ${depth})"`) +
    `<clipPath id="${id}"><path d="${d}"/></clipPath>` + F(d, col) +
    `<g clip-path="url(#${id})">${F(d, hi, 'opacity=".55"')}${F(d, col, `transform="translate(${3 * k} ${7 * k})"`)}</g>`
}
const clip = (ns, d, inner) => { const id = ns + cid++; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>` }
const txt = (s, f, size, x, y, col, o = {}) => T(s, {f, s: size, x, y, a: .5, ...o}, `fill="${col}"`)
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const eye = (x, y, r, iris = '#4b2a78') => C(x, y, r, 'fill="#fffdf4"') + C(x + r * .1, y + r * .12, r * .58, `fill="${iris}"`) + C(x + r * .12, y + r * .14, r * .32, 'fill="#140a24"') + C(x - r * .16, y - r * .2, r * .2, 'fill="#fff"')

// ---- BABY MUSCLES: a soft card, a hand-cut wordmark, one very strong teether
D['baby-muscles-grip-rattle'] = {size: [775, 1000], draw(w, h) {
  cid = 0; const ns = 'bm', g = rad([['#d9f27a', 0], ['#a9d63f', .65], ['#6c9d22', 1]], [.38, .32, .75])
  const skin = g.url, navy = '#172347'
  const ring = circ(400, 752, 158) + circ(400, 752, 92)
  // arm: fist up left, bicep, shoulder into a three-eyed head
  const arm = 'M178 600C120 560 108 486 124 424C130 394 140 378 146 362C112 350 100 312 110 282C118 250 140 236 170 236C190 222 230 222 250 240C290 246 306 280 298 310C310 346 290 378 262 388C260 420 252 446 248 476C278 440 334 428 378 456C398 470 406 488 424 490C452 470 500 462 540 476C610 490 640 540 624 590C606 650 530 660 450 650C360 668 240 668 178 600Z'
  const stalk = (x0, y0, x, y, r) => S(`M${x0} ${y0}Q${(x0 + x) / 2 - 14} ${(y0 + y) / 2} ${x} ${y}`, '#8dbb30', 30) + C(x, y, r + 12, `fill="${skin}"`)
  const w1 = letters('BABY', ['londrina-solid', 900], 388, 140, 270), w2 = letters('MUSCLES', ['londrina-solid', 900], 388, 278, 570)
  return svg(w, h, [g], [R(0, 0, w, h, 'fill="#f6efdc"'), dots(260, 3, 0, 0, w, h, 1.5, 4, 'fill="#c9bb94" opacity=".35"'),
    F('M0 420C130 330 240 440 400 380C560 320 660 300 775 360V1000H0Z', '#dcd0f2'), rays(400, 560, 22, 420, 'fill="#fff" opacity=".35"'),
    ...w1.map(l => F(l.d, navy)), ...w2.map(l => F(l.d, navy)),
    '<g transform="translate(400 884) scale(.8) translate(-400 -884)">', S('M472 308L454 340M505 300L502 338M540 310L556 338', '#6b3fa0', 9),
    E(400, 910, 200, 20, 'fill="#4a2f7a" opacity=".18"'),
    F(ring, '#7aa828', 'fill-rule="evenodd" transform="translate(0 12)"'), F(ring, skin, 'fill-rule="evenodd"'), S('M278 728Q300 650 372 632', '#eeffb0', 16),
    stalk(510, 500, 494, 390, 38), stalk(560, 500, 604, 362, 46), stalk(590, 540, 668, 462, 40),
    F(arm, '#5d8a1d', 'transform="translate(0 14)"'), F(arm, skin), S('M156 278Q200 262 226 282M160 312Q200 298 234 316M178 348Q214 334 250 350', '#5d8a1d', 9), S('M262 388Q218 404 168 370', '#5d8a1d', 9),
    S('M258 522Q310 462 372 484M300 560Q330 540 362 548M318 602Q344 586 372 590', '#6c9d22', 10), S('M140 430Q132 500 170 556M282 490Q320 456 362 466', '#eeffb0', 14),
    C(494, 390, 36, `fill="${skin}"`), S('M474 392Q494 372 516 392', '#33500f', 9), eye(604, 362, 34), eye(668, 462, 30),
    F('M468 556Q532 540 576 558Q560 622 516 620Q478 614 468 556Z', '#33500f'), F('M492 604Q522 578 552 600Q532 624 492 604Z', '#f27d8f'), F('M496 553l24-3 2 20-22 2Z', '#fffdf4'),
    C(462, 548, 18, 'fill="#f27d8f" opacity=".55"'), C(600, 548, 18, 'fill="#f27d8f" opacity=".55"'),
    ...[[252, 718], [548, 718]].map(([x, y]) => at(x, y, x < 400 ? 35 : -35, R(-42, -9, 84, 18, 'fill="#fff" stroke="#b7ab8a" stroke-width="3"', 8))), '</g>',
    R(150, 852, 500, 68, `fill="${navy}"`, 34), txt('GRIP RATTLE', ['londrina-solid', 900], 50, 400, 904, '#f6efdc', {t: .08}),
    txt('Shake now. Flex later.', ['space-grotesk', 700], 27, 400, 958, navy), script('strong small one', 590, 955, 12, `stroke="${navy}"`)])
}}

// ---- NIBBIN: a calm nursery studio, round corners, three chunky blocks on a rocker
D['nibbin-letter-board'] = {size: [775, 1000], draw(w, h) {
  cid = 0; const ns = 'nb', cols = ['#f4b731', '#ee6f5c', '#1f8a86', '#4a86c8', '#9a7ac4', '#6fbf9a'], ink = '#14555a'
  const name = letters('Nibbin', ['sniglet', 800], 388, 244, 600)
  const wood = lin(['#f0d3a4', '#c99a5e'])
  const big = (ch, x, y, s, col, r) => { const p = type(ch, {f: ['sniglet', 800], h: s, x: 0, y: 0, a: .5}); return at(x, y, r, puff(ns, p.d, col, {depth: 24, side: '#7a3f1c55', k: 2.6, edge: col, ew: 9})) }
  return svg(w, h, [wood], [R(0, 0, w, h, 'fill="#fbf3e2"'),
    F('M0 0H250C210 30 200 90 140 100C60 110 50 170 0 210Z', '#4a86c8'), F('M775 0V250C710 210 730 130 660 100C600 76 590 30 540 0Z', '#ee6f5c'),
    F('M0 1000V800C70 820 70 890 140 905C200 918 215 965 250 1000Z', '#ee6f5c'), F('M775 1000H520C560 950 610 960 650 910C690 860 720 830 775 825Z', '#1f8a86'),
    ...name.map((l, i) => puff(ns, l.d, cols[i], {depth: 9})),
    R(70, 134, 0, 0, ''), ...[0, 1, 2].map(i => R(name[0].cx - 58 + i * 2, 250 + i * 15, 112 - i * 4, 14, `fill="${['#fbf3e2', '#ee6f5c', '#1f8a86'][i]}" stroke="#c99a5e" stroke-width="2"`, 7)),
    E(388, 510, 330, 228, 'fill="#fde6b0" opacity=".65"'),
    E(388, 778, 330, 28, 'fill="#8a6a3a" opacity=".2"'),
    F('M46 660Q388 726 730 660Q700 768 388 780Q76 768 46 660Z', wood.url), S('M52 664Q388 730 724 664', '#fbe6c2', 12), S('M100 722Q388 786 676 722', '#b88a50', 4),
    ...[0, 1, 2].map(i => R(98 - i * 4 + i * 2, 650 - i * 36, 150 - i * 6, 38, `fill="${['#1f8a86', '#ee6f5c', '#fbf3e2'][i]}" stroke="#00000022" stroke-width="3"`, 19)),
    big('N', 206, 578, 220, '#f4b731', -7), puff(ns, 'M352 668C340 668 334 658 336 646L346 476C348 448 366 436 388 436C410 436 428 448 430 476L440 646C442 658 436 668 424 668Z', '#ee6f5c', {depth: 24, side: '#7a3f1c55', k: 2.6}),
    R(372, 414, 32, 28, 'fill="#14555a"', 8), C(388, 394, 40, 'fill="#1f8a86"'), C(388, 394, 20, 'fill="#14555a"'), C(374, 378, 9, 'fill="#fff" opacity=".8"'), big('b', 588, 674, 340, '#1f8a86', 5),
    C(388, 570, 30, 'fill="#fbf3e2"'), C(394, 576, 19, 'fill="#f4b731"'),
    C(600, 576, 60, 'fill="#cfeef2" stroke="#fbf3e2" stroke-width="10"'), C(612, 604, 25, 'fill="#4a86c8"'), C(604, 595, 8, 'fill="#fff" opacity=".8"'), S('M558 564Q568 532 600 526', '#fff', 9),
    txt('LETTER BOARD', ['sniglet', 800], 64, 388, 858, ink, {t: .03}),
    txt('rock, roll, nap.', ['fraunces', 600], 34, 388, 913, '#c5493a'), script('small hands first words', 270, 958, 15, `stroke="${ink}"`)])
}}

// ---- ODDBEAN: a busy panel. Every letter is a gadget.
D['oddbean-learning-goods-slider-panel'] = {size: [775, 1000], draw(w, h) {
  cid = 0; const ns = 'ob', c = ['#7b2a8f', '#0f8f8c', '#e85a18', '#1747b5', '#f0a915', '#c8174f', '#e85a18'], ink = '#3b1650'
  const odd = letters('Odd', ['chango', 400], 388, 392, 620), bean = letters('bean', ['chango', 400], 388, 610, 640)
  const all = [...odd, ...bean]
  const knob = (x, y, r, col) => C(x, y + 6, r, 'fill="#00000044"') + C(x, y, r, `fill="${col}" stroke="#fff6e2" stroke-width="6"`) + C(x - r * .3, y - r * .32, r * .24, 'fill="#fff" opacity=".8"')
  const track = (x0, x1, y, beads) => R(x0, y - 13, x1 - x0, 26, 'fill="#c9b68f"', 13) + R(x0 + 5, y - 6, x1 - x0 - 10, 12, 'fill="#7b6a4a"', 6) + beads.map(([x, col]) => knob(x, y, 24, col)).join('')
  return svg(w, h, [], [R(0, 0, w, h, 'fill="#12808a"'), halftone(0, 0, w, h, 30, () => .14, 'fill="#0c6972"'),
    R(34, 46, 707, 916, 'fill="#08525a"', 56), R(34, 34, 707, 914, 'fill="#f7ecd2"', 56),
    ...[[74, 74], [701, 74], [74, 908], [701, 908]].map(([x, y]) => C(x, y, 15, 'fill="#d8c7a0"') + S(`M${x - 8} ${y - 5}l16 10`, '#8a7856', 5)),
    track(122, 650, 132, [[182, '#c8174f'], [234, '#f0a915'], [560, '#1747b5']]),
    // bead-stalks on the tall letters
    ...[[odd[1].cx + 40, 214, c[4]], [odd[2].cx + 40, 196, c[0]], [bean[0].cx - 40, 430, c[5]]].map(([x, y, col]) => R(x - 17, y, 34, 70, `fill="${col}"`, 14) + knob(x, y - 4, 22, c[1])),
    ...all.map((l, i) => puff(ns, l.d, c[i], {depth: 16, side: '#3b165066', k: 1.6, edge: '#f7ecd2', ew: 4})),
    knob(odd[0].cx, odd[0].cy, 30, '#e85a18'), knob(odd[1].cx - 16, odd[1].cy + 30, 21, '#f0a915'), knob(odd[2].cx - 16, odd[2].cy + 30, 21, '#f7ecd2'),
    ...[0, 1, 2, 3].map(i => R(odd[0].cx - 118, odd[0].cy - 40 + i * 24, 34, 14, 'fill="#f0a915"', 7)),
    knob(bean[0].cx + 12, bean[0].cy + 30, 18, '#f0a915'), knob(bean[1].cx + 8, bean[1].cy - 6, 13, '#1747b5'), knob(bean[2].cx - 8, bean[2].cy + 24, 17, '#1747b5'),
    ...[0, 1, 2].map(i => R(bean[3].cx + 42, bean[3].cy - 26 + i * 25, 30, 14, 'fill="#0f8f8c"', 7)),
    track(122, 650, 668, [[380, '#0f8f8c'], [590, '#7b2a8f'], [642, '#e85a18']]),
    R(66, 712, 643, 92, 'fill="#fffaf0" stroke="#d8c7a0" stroke-width="5"', 46),
    ...letters('LEARNING GOODS', ['sniglet', 800], 388, 778, 570).map((l, i) => F(l.d, c[i % 6])),
    txt('Slide it. Flip it. Slide it back.', ['space-grotesk', 700], 30, 388, 862, ink), script('one bean many buttons', 272, 912, 16, `stroke="${ink}"`)])
}}

// ---- BRAMBLEPOP: outdoor goods, mossy letters and a trail of ridged stones
D['bramblepop'] = {size: [775, 1000], draw(w, h) {
  cid = 0; const ns = 'bp', ink = '#0d2a18', c = ['#a6cf3a', '#f3a32a', '#ef5b2b', '#f6c52f', '#34a7d8', '#8e54c9']
  const sky = lin(['#2f8a5e', '#155236', '#0c3322'])
  const stone = (x, y, r, base, hi, lo, kind) => { const d = `M${x - r} ${y}C${x - r} ${y - r * .95} ${x + r} ${y - r * .95} ${x + r} ${y}C${x + r} ${y + r * .5} ${x - r} ${y + r * .5} ${x - r} ${y}Z`
    let ridge = ''
    for (let i = 1; i <= 3; i++) { const q = r * (.78 - i * .19); ridge += kind ? S(poly([[x - q, y - r * .2], [x, y - r * .62 - q * .25 + r * .1], [x + q, y - r * .2]]).replace('Z', 'Z'), hi, r * .055) : E(x, y - r * .36, q, q * .42, `fill="none" stroke="${hi}" stroke-width="${r * .06}"`) }
    return E(x + r * .14, y + r * .3, r * 1.12, r * .34, 'fill="#000" opacity=".35"') + F(d, lo) + clip(ns, d, E(x - r * .1, y - r * .4, r * .98, r * .62, `fill="${base}"`) + dots(Math.round(r * .7), r | 0, x - r, y - r, 2 * r, r * 1.4, 1.5, 4, `fill="${lo}" opacity=".7"`)) + ridge }
  const name = [...letters('Bramble', ['chango', 400], 388, 180, 660), ...letters('pop', ['chango', 400], 388, 322, 390)]
  return svg(w, h, [sky], [R(0, 0, w, h, `fill="${sky.url}"`),
    ...Array.from({length: 13}, (_, i) => S(`M-20 ${330 + i * 54}C180 ${270 + i * 56} 340 ${420 + i * 48} 520 ${340 + i * 54}S720 ${320 + i * 54} 800 ${360 + i * 52}`, '#5fc08a', 4, 'opacity=".3"')),
    F('M0 0H170C120 40 100 60 0 90Z', '#f6c52f'), F('M775 0V180C720 120 700 60 610 0Z', '#8e54c9'), F('M775 1000H600C640 930 710 940 775 870Z', '#ef5b2b'), F('M0 1000V850C50 900 120 930 150 1000Z', '#34a7d8'),
    ...name.map((l, i) => at(0, Math.sin(i * 1.7) * 9, 0, puff(ns, l.d, c[i % 6], {depth: 11, edge: ink, ew: 10}) + clip(ns, l.d, dots(40, i + 2, l.cx - 40, l.cy - 50, 80, 110, 2, 4.5, 'fill="#000" opacity=".22"')))),
    stone(668, 370, 62, '#9a62d4', '#c9a0f4', '#54248a', 0), stone(104, 408, 82, '#f8c93a', '#fff0a8', '#a9740c', 1), stone(230, 508, 125, '#3d6fe0', '#8fb6ff', '#152f80', 0),
    stone(548, 594, 170, '#f8bf2c', '#ffeb8a', '#a46608', 1), stone(232, 720, 210, '#f25b2c', '#ffab84', '#962308', 0),
    stone(604, 822, 175, '#8a4cc8', '#cfa4f8', '#40176e', 0),
    // a pod-creature mid-hop
    G([S('M476 596Q430 540 448 470', '#fff', 6, 'stroke-dasharray="4 18"'), F('M470 388C490 330 580 330 596 392C610 450 566 482 528 478C480 482 456 440 470 388Z', '#a6cf3a', `stroke="${ink}" stroke-width="9"`),
    S('M506 354Q494 316 470 308M560 352Q572 312 600 308', ink, 9), eye(468, 306, 19), eye(603, 306, 19), eye(533, 400, 30), F('M510 440Q534 466 562 438Z', ink),
    S('M496 472l-22 30M570 468l30 20', ink, 12)], 'transform="translate(16 62)"'),
    R(62, 884, 470, 70, `fill="#f4ecd0"`, 35), txt('The floor is soup. Hop.', ['fraunces', 700], 33, 297, 931, ink),
    script('wild small feet', 570, 930, 17, 'stroke="#f4ecd0"')])
}}

// ---- CLICKLE LAB: everything is beams, pins and beads
D['clickle-grabber'] = {size: [733, 1000], draw(w, h) {
  cid = 0; const ns = 'cl', ink = '#081a45', c = ['#35b6e8', '#8ccf2b', '#ff7a1c', '#ee2f8f', '#2b62d9', '#8a3fd1']
  const bg = rad(['#2f7ae0', '#15439c', '#0a1f55'], [.5, .5, .7])
  const link = (x, y, len, rot, col) => at(x, y, rot, R(-len / 2, -22 + 7, len, 44, 'fill="#000" opacity=".3"', 22) + R(-len / 2, -22, len, 44, `fill="${col}"`, 22) + R(-len / 2 + 12, -17, len - 24, 8, 'fill="#fff" opacity=".4"', 4) + [-1, 0, 1].map(k => C(k * (len / 2 - 23), 3, 9, `fill="${ink}" opacity=".55"`)).join(''))
  const ball = (x, y, r, col) => C(x, y + 6, r, 'fill="#000" opacity=".3"') + C(x, y, r, `fill="${col}"`) + C(x - r * .32, y - r * .34, r * .27, 'fill="#fff" opacity=".85"')
  const cx = 366, cy = 560, rr = 224, pt = (a, r = rr) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]
  const arc = (a0, a1, r) => `M${pt(a0, r)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1, r)}`
  const chain = []
  for (let i = 0; i < 8; i++) { const a = 52 + i * 36.5, [x, y] = pt(a); chain.push(link(x, y, 128, a + 90, c[i % 6])) }
  for (let i = 0; i < 9; i++) { const [x, y] = pt(33 + i * 36.6); chain.push(ball(x, y, 24, c[(i + 3) % 6])) }
  const name = letters('Clickle', ['sniglet', 800], 366, 170, 610)
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), ...Array.from({length: 8 * 11}, (_, i) => C(46 + (i % 8) * 92, 40 + Math.floor(i / 8) * 96, 9, 'fill="#061440" opacity=".35"')),
    ...name.map((l, i) => puff(ns, l.d, c[[2, 0, 1, 3, 0, 2, 1][i]], {depth: 10, edge: ink, ew: 9}) + C(l.cx - (i === 0 ? 24 : i === 4 ? 22 : 0), l.cy + (i === 0 ? 0 : 16), 7, 'fill="#fff" opacity=".9"')),
    ...[0, 1, 2].map(i => R(258 + i * 76, 196, 66, 66, `fill="${c[[4, 1, 3][i]]}" stroke="${ink}" stroke-width="7"`, 14) + txt('LAB'[i], ['sniglet', 800], 50, 291 + i * 76, 247, '#fff')),
    link(170, 230, 130, 0, c[2]), link(560, 230, 130, 0, c[0]), ball(112, 230, 22, c[3]), ball(622, 230, 22, c[1]),
    S(arc(33, 327, rr), '#cfe4ff', 100, 'opacity=".35"'), S(arc(33, 327, rr + 48), '#eaf5ff', 6), S(arc(33, 327, rr - 48), '#eaf5ff', 6),
    ...chain,
    // the catch: a startled little alien between the jaws
    G([F('M520 596C520 540 560 522 596 532C646 530 672 570 660 612C652 660 604 668 570 656C536 650 520 628 520 596Z', '#ffd83a', `stroke="${ink}" stroke-width="8"`),
    S('M572 534Q566 500 540 492M616 536Q632 504 660 506', ink, 8), C(540, 492, 11, 'fill="#ffd83a"'), C(660, 506, 11, 'fill="#ffd83a"'), eye(564, 580, 25), eye(622, 576, 20), E(598, 630, 14, 18, `fill="${ink}"`),
    S('M508 560l-22-14M504 596h-26M508 634l-22 14', '#fff', 7)], 'transform="translate(16 -36)"'),
    R(46, 836, 641, 112, 'fill="#ffd83a"', 24), txt('GRABBER', ['titan-one', 400], 100, 366, 927, ink, {w: 560, s: 100}),
    txt('Grabs it. Clicks. Keeps it.', ['space-grotesk', 700], 24, 366, 978, '#fff')])
}}

// ---- DOODLEVOLT: a black tin, wet paint, three tools and the strokes they make
D['doodlevolt-stroke-kit'] = {size: [1000, 1000], draw(w, h) {
  cid = 0; const ns = 'dv', c = ['#2f8cff', '#ff8a1c', '#ff2f92', '#18c7e8', '#7ed321', '#fff6e8', '#ffd21c', '#ff8a1c', '#ff2f92', '#2f8cff', '#7ed321']
  const name = letters('Doodlevolt', ['shrikhand', 400], 500, 275, 850)
  const smear = (x, y, len, th, col, seed) => { const r = rng(seed); let o = ''; for (let i = 0; i < 16; i++) { const yy = y + (r() - .5) * th, a = x + r() * len * .14, b = x + len - r() * len * .2; o += S(`M${a} ${yy}Q${(a + b) / 2} ${yy - 18 - r() * 8} ${b} ${yy - 6}`, col, th * (.08 + r() * .18)) } return o }
  const tear = (pts, col) => F(poly(pts), col)
  const vx = name[6].cx, bolt = `M${vx - 58} 176H${vx - 12}L${vx - 2} 252L${vx + 30} 196L${vx + 6} 200L${vx + 74} 120L${vx + 48} 176L${vx + 70} 172L${vx + 12} 292H${vx - 30}Z`
  return svg(w, h, [], [R(0, 0, w, h, 'fill="#17131d"'), dots(500, 9, 0, 0, w, h, 1, 3, 'fill="#fff" opacity=".13"'),
    tear([[0, 0], [190, 0], [150, 36], [120, 30], [96, 80], [50, 92], [40, 150], [0, 190]], '#ff2f92'), tear([[1000, 0], [800, 0], [850, 40], [890, 34], [910, 90], [962, 100], [958, 156], [1000, 185]], '#2f8cff'),
    tear([[0, 1000], [0, 830], [44, 866], [40, 906], [96, 924], [110, 964], [170, 1000]], '#ffd21c'), tear([[1000, 1000], [1000, 820], [950, 862], [956, 908], [906, 920], [890, 968], [830, 1000]], '#7ed321'),
    smear(70, 190, 420, 70, '#ff2f92', 2), smear(540, 300, 400, 70, '#2f8cff', 4),
    dots(46, 5, 60, 60, 880, 320, 3, 13, 'fill="#ff8a1c"'), dots(36, 8, 60, 60, 880, 320, 3, 11, 'fill="#18c7e8"'),
    S('M84 150L66 74L118 108L142 56L172 106L218 78L200 148Z', '#ffd21c', 13),
    ...name.map((l, i) => { const t = `translate(0 ${[-6, 10, -4, 8, -10, 6, -30, 4, -8, 6][i]}) rotate(${[-6, 4, -3, 5, -7, 3, 0, -4, 3, -5][i]} ${l.cx} ${l.cy})`
      return i === 6 ? '' : G([S(l.d, '#06040a', 30), F(l.d, c[i], 'transform="translate(7 9)" opacity=".5"'), F(l.d, c[i]), clip(ns, l.d, [0, 1, 2, 3].map(k => S(`M${l.cx - 70} ${l.cy - 20 + k * 22}l150 -58`, '#fff', 4 + k % 2 * 3, 'opacity=".4"')).join(''))], `transform="${t}"`) }),
    S(bolt, '#06040a', 30), F(bolt, '#ffd21c'), S(`M${vx - 34} 190L${vx - 20} 268`, '#fff', 8),
    S('M188 362Q460 322 820 350', '#ffd21c', 12), txt('Art Supplies', ['oleo-script', 700], 62, 500, 416, '#fff6e8'),
    ...[['#ffd21c', 510], ['#ff2f92', 620], ['#18c7e8', 730]].map(([col, y], i) => {
      let tool
      if (i === 0) tool = R(70, y - 30, 270, 60, `fill="${col}"`, 8) + R(100, y - 30, 180, 60, 'fill="#e89a00"') + F(`M340 ${y - 30}L412 ${y - 10}Q424 ${y} 412 ${y + 10}L340 ${y + 30}Z`, col)
      if (i === 1) tool = R(70, y - 33, 90, 66, 'fill="#2b2633" stroke="#6b6478" stroke-width="3"', 14) + R(150, y - 33, 180, 66, `fill="${col}"`, 8) + R(330, y - 25, 34, 50, 'fill="#2b2633"') + F(`M364 ${y - 18}L416 ${y - 8}L404 ${y + 18}H364Z`, col)
      if (i === 2) tool = R(70, y - 17, 210, 34, 'fill="#d9a066"', 17) + C(94, y, 7, 'fill="#17131d"') + R(264, y - 34, 68, 68, 'fill="#c8ced8"') + F(`M332 ${y - 34}Q380 ${y - 36} 420 ${y - 22}L400 ${y}L424 ${y + 24}Q380 ${y + 38} 332 ${y + 34}Z`, col)
      const mark = i === 0 ? S(`M490 ${y + 24}L530 ${y - 34}L586 ${y + 8}L634 ${y - 38}L676 ${y + 6}L738 ${y - 36}L730 ${y + 24}`, col, 17) : i === 1 ? S(`M492 ${y - 22}L580 ${y + 24}L770 ${y - 38}M640 ${y + 30}L880 ${y - 4}`, col, 28) : smear(486, y + 8, 440, 70, col, 12)
      return tool + R(80, y - 24, 190, 8, 'fill="#fff" opacity=".45"', 4) + mark }),
    R(150, 802, 700, 100, 'fill="#fff6e8"', 6), T('THREE STROKE KIT', {f: ['anton', 400], w: 620, h: 66, x: 500, y: 885, a: .5}, 'fill="#17131d"'),
    txt('Stay inside the lines. Or whatever.', ['space-grotesk', 700], 30, 500, 952, '#fff6e8')])
}}

// ---- LATCH: hardware-store confidence. A pocket bunker with a shutter and a tenant.
D['matts-latch-hideout'] = {size: [1000, 1000], draw(w, h) {
  cid = 0; const red = '#e22b27', dk = '#1b1a20', bg = lin(['#ffb21f', '#f27616'])
  const hull = 'M168 330C190 170 330 74 520 70C690 68 812 180 832 330L836 650H164Z'
  const door = 'M270 320Q270 270 320 270H680Q730 270 730 320V650H270Z'
  const lamp = x => R(x - 22, 350, 44, 20, `fill="#4d4b55"`, 6) + C(x, 394, 27, 'fill="#ff5b3a"') + C(x - 8, 386, 8, 'fill="#ffe0c8"')
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(500, 420, 24, 900, 'fill="#fff" opacity=".13"'),
    '<g transform="translate(500 22) scale(.9) translate(-500 -20)">', E(500, 950, 420, 30, 'fill="#5a2a00" opacity=".35"'),
    F(hull, dk, `stroke="${dk}" stroke-width="20" stroke-linejoin="round"`), clip('lt', hull, Array.from({length: 130}, (_, i) => R(150 + (i % 10) * 74 - (Math.floor(i / 10) % 2) * 37, 90 + Math.floor(i / 10) * 44, 66, 36, 'fill="#3b3a44"', 5)).join('')),
    // lopsided shell roof with a periscope
    S('M760 190V96q0-26 40-26h30', dk, 26), C(850, 70, 34, `fill="${dk}"`), C(858, 70, 19, 'fill="#8fe8ff"'), C(852, 64, 6, 'fill="#fff"'),
    S('M150 340C180 150 340 52 520 52C710 52 836 180 852 340', red, 46), S('M150 340C180 150 340 52 520 52C710 52 836 180 852 340', '#ff8b7d', 8, 'transform="translate(0 -14)"'),
    C(500, 184, 62, 'fill="#f4efe6"'), C(500, 184, 44, 'fill="#ffd45c"'), S('M500 140v88M456 184h0', '#f4efe6', 10),
    F(door, red), F('M294 326Q294 294 326 294H674Q706 294 706 326V650H294Z', '#0e0b16'),
    ...[0, 1, 2, 3, 4].map(i => R(294, 294 + i * 46, 412, 42, 'fill="#e9e6df"') + R(294, 326 + i * 46, 412, 10, 'fill="#b9b5ae"')),
    R(286, 522, 428, 24, 'fill="#8d8a86"', 8), R(450, 528, 100, 10, `fill="${dk}"`, 5),
    F('M294 546H706V650H294Z', '#2a1140'), F('M400 650C396 560 470 550 500 556C560 546 612 580 602 650Z', '#7be0b0'),
    eye(454, 597, 26), eye(515, 586, 32), eye(570, 603, 20), F('M330 650q4-42 40-40t34 40Z', '#ffd45c', 'opacity=".5"'),
    ...[0, 1, 2].map(i => E(412 + i * 17, 646, 9, 16, 'fill="#a8f2ce"')), ...[0, 1, 2].map(i => E(562 + i * 17, 646, 9, 16, 'fill="#a8f2ce"')),
    lamp(220), lamp(780),
    F('M96 650H904L882 900L760 950H240L118 900Z', dk, `stroke="${dk}" stroke-width="20" stroke-linejoin="round"`), S('M110 658H890', '#57555f', 8),
    T('LATCH', {f: ['outfit', 900], w: 660, h: 138, x: 500, y: 806, a: .5}, `fill="#8d0f14" transform="translate(0 8)"`), T('LATCH', {f: ['outfit', 900], w: 660, h: 138, x: 500, y: 806, a: .5}, `fill="${red}"`),
    T('POCKET HIDEOUT', {f: ['outfit', 800], w: 620, x: 500, y: 879, a: .5}, 'fill="#f4efe6"'),
    R(330, 904, 340, 44, `fill="${red}"`, 22), R(356, 916, 288, 20, 'fill="#22080a"', 10), R(364, 912, 76, 28, 'fill="#ff6a5c"', 8), S('M448 926' + Array.from({length: 11}, (_, i) => `l8 ${i % 2 ? 10 : -10}l8 ${i % 2 ? -10 : 10}`).join(''), '#d8dbe2', 6), '</g>',
    txt('Room for one secret.', ['space-grotesk', 700], 32, 500, 936, dk),
    script('knock', 40, 934, 14, `stroke="${dk}"`)])
}}

// ---- CRYPTID DEPARTMENT: an evidence carton that something is getting out of
D['cryptid-department-evidence'] = {size: [1000, 833], draw(w, h) {
  cid = 0; const ns = 'cr', ink = '#1b1530', kraft = lin(['#d9ad6d', '#b98446'], [0, 0, .3, 1])
  const tex = [
    ['#6fc21c', (l, r) => dots(60, 3, l.cx - 90, l.cy - 90, 180, 200, 3, 13, 'fill="#eaff8a" opacity=".85"') + F(`M${l.cx - 90} ${l.cy + 30}q30-30 55-4t50-6t55 10t40-8v90h-200Z`, '#2f7a18')],
    ['#e8650f', (l, r) => Array.from({length: 130}, () => { const x = l.cx - 60 + r() * 120, y = l.cy - 70 + r() * 150; return S(`M${x} ${y}l${6 + r() * 8} ${-14 - r() * 10}`, r() < .5 ? '#ffb14a' : '#8f2f05', 4) }).join('')],
    ['#0b9c97', l => Array.from({length: 70}, (_, i) => S(`M${l.cx - 72 + (i % 7) * 22 + (Math.floor(i / 7) % 2) * 11} ${l.cy - 72 + Math.floor(i / 7) * 17}a11 12 0 0 0 22 0`, '#8ff5e0', 4)).join('')],
    ['#f1e3c2', (l, r) => Array.from({length: 46}, () => E(l.cx - 60 + r() * 120, l.cy - 60 + r() * 150, 3 + r() * 9, 3 + r() * 7, 'fill="#a6875a"')).join('')],
    ['#5d7c16', (l, r) => Array.from({length: 16}, (_, i) => S(`M${l.cx - 70} ${l.cy - 74 + i * 11}q35 14 70 0t70 0`, i % 2 ? '#b9c93e' : '#2f4208', 5)).join('')],
    ['#a31fd0', l => E(l.cx - 4, l.cy - 10, 9, 70, 'fill="#f6b6ff" opacity=".7"') + dots(20, 8, l.cx - 40, l.cy - 70, 80, 140, 3, 8, 'fill="#fff" opacity=".55"')],
    ['#8fd4f5', (l, r) => Array.from({length: 18}, () => { const x = l.cx - 55 + r() * 110, y = l.cy - 70 + r() * 140, q = 6 + r() * 10; return C(x, y, q, 'fill="#4aa4e0"') + C(x - q * .3, y - q * .3, q * .35, 'fill="#fff"') }).join('')]]
  const name = letters('Cryptid', ['chango', 400], 500, 210, 860, .005)
  const r = rng(11)
  const hole = 'M250 478L318 442L352 462L420 418L478 452L548 420L594 458L668 434L690 478L764 494L722 540L770 590L700 608L716 668L636 650L590 692L524 660L450 696L410 652L324 672L330 620L246 602L300 556Z'
  const tent = (d, pts, wd) => S(d, ink, wd + 16) + S(d, '#e0468c', wd) + S(d, '#ff9ac0', wd * .28, `transform="translate(-6 -8)"`) + pts.map(([x, y, q]) => C(x, y, q, 'fill="#ffd3e2" stroke="#8c1c54" stroke-width="4"')).join('')
  const foot = 'M0 30C-30 30-34-2-20-14L-40-46Q-30-62-18-48L-6-22L-2-60Q10-74 18-58L12-20L34-44Q50-48 48-32L26-8C34 14 22 30 0 30Z'
  return svg(w, h, [kraft], [R(0, 0, w, h, `fill="${kraft.url}"`), dots(600, 4, 0, 0, w, h, 1, 3, 'fill="#6b4520" opacity=".35"'), ...Array.from({length: 24}, (_, i) => S(`M0 ${20 + i * 36}H1000`, '#8a5c2a', 2, 'opacity=".18"')),
    ...name.map((l, i) => S(l.d, ink, 26, 'transform="translate(0 8)"') + S(l.d, '#fff3d6', 9) + F(l.d, tex[i][0]) + clip(ns, l.d, tex[i][1](l, r) + F(l.d, 'none', `stroke="${ink}" stroke-width="16" opacity=".25" transform="translate(-6 -8)"`))),
    F('M70 246L930 238L944 262L928 286L946 340L70 348L56 312L74 290Z', '#f4e3bc', `stroke="${ink}" stroke-width="7" stroke-linejoin="round"`),
    T('DEPARTMENT', {f: ['anton', 400], w: 790, h: 74, x: 500, y: 331, a: .5}, `fill="${ink}"`),
    // tape, then the breach
    at(92, 62, -30, R(-190, -30, 380, 60, 'fill="#ffd21c" opacity=".96"') + txt('EVIDENCE', ['anton', 400], 40, 0, 15, ink, {t: .14})),
    F(hole, '#f7dfb0', `transform="translate(500 556) scale(1.07) translate(-500 -556)"`), F(hole, '#100a26', `stroke="${ink}" stroke-width="6"`),
    clip(ns, hole, E(500, 560, 190, 100, 'fill="#3a1f6e"') + E(500, 556, 120, 62, 'fill="#4f2b8c"') + [[432, 540, 46], [548, 522, 57], [630, 566, 30]].map(([x, y, q]) => C(x, y, q * 1.5, 'fill="#d6ff3a" opacity=".2"') + E(x, y, q, q * .82, 'fill="#e4ff4a"') + E(x, y, q * .2, q * .7, `fill="${ink}"`) + C(x - q * .35, y - q * .3, q * .17, 'fill="#fff"')).join('') +
      S('M410 624Q500 670 610 618', '#e4ff4a', 8) + F('M436 636l14 30 12-22ZM492 648l12 34 16-34ZM556 640l12 26 12-34Z', '#fff')),
    tent('M320 650C250 690 190 730 120 700C60 672 80 590 140 600C180 610 176 660 146 654', [[268, 676, 11], [214, 706, 12], [156, 712, 11], [102, 682, 9]], 50),
    tent('M680 640C730 680 800 690 846 650C880 620 866 586 836 596', [[726, 670, 9], [780, 682, 10], [834, 660, 8]], 34),
    F('M352 462l-22 26 40 0ZM664 440l26 40-44 0Z', '#d9ad6d', `stroke="${ink}" stroke-width="5"`),
    // exhibit tag and stamp
    S('M880 344C900 390 850 400 866 444', ink, 4), at(868, 532, 9, F('M-72-66L-44-96H44L72-66V96H-72Z', '#f7ecd0', `stroke="${ink}" stroke-width="6"`) + C(0, -74, 11, `fill="${kraft.url}" stroke="${ink}" stroke-width="4"`) + txt('EXHIBIT', ['anton', 400], 28, 0, -30, ink, {t: .08}) + at(-2, 46, -8, F(foot, ink), 1.05)),
    at(150, 420, -11, R(-108, -40, 216, 80, 'fill="none" stroke="#c21d24" stroke-width="8"', 8) + txt('CLASSIFIED', ['anton', 400], 40, 0, 15, '#c21d24', {w: 184, s: 40}) ),
    ...[0, 1, 2].map(i => S(`M${790 + i * 34} 690l-50 70`, '#4a2a10', 9)),
    R(0, 752, 1000, 81, `fill="${ink}"`), txt('Do not open. It has opinions.', ['space-grotesk', 700], 36, 390, 805, '#f7ecd0'), script('file seven', 800, 802, 15, 'stroke="#d6ff3a"')])
}}

// ---- ROTTEN CHERRY ARCADE: black foil, slime, and a pixel pest
const PIX = {A: '01110 10001 11111 10001 10001', R: '11110 10001 11110 10010 10001', C: '01111 10000 10000 10000 01111', D: '11110 10001 10001 10001 11110', E: '11111 10000 11110 10000 11111'}
const bits = (rows, x, y, s, col) => rows.split(' ').map((r, j) => [...r].map((v, i) => +v ? R(x + i * s, y + j * s, s * .94, s * .94, `fill="${col}"`) : '').join('')).join('')
D['rotten-cherry-arcade-mystery-pack'] = {size: [909, 1000], draw(w, h) {
  cid = 0; const ns = 'rc', green = lin(['#f4ff5a', '#8ee312', '#3f9b0a']), red = lin(['#ff6b6b', '#e40f34', '#8a001f']), bg = rad(['#4a1150', '#1c0724', '#08030d'], [.5, .55, .75])
  const top = type('ROTTEN', {f: ['bowlby-one', 400], w: 640, x: 454, y: 268, a: .5, warp: W.then(W.arch(34), W.melt(34, 2))})
  const mid = type('GLITCH', {f: ['bowlby-one', 400], w: 740, h: 250, x: 454, y: 548, a: .5, warp: W.then(W.arch(24), W.melt(52, 1.3))})
  const drip = (x, y, len, wd, col) => F(`M${x - wd} ${y}C${x - wd * .4} ${y + 8} ${x - wd * .45} ${y + len * .5} ${x - wd * .7} ${y + len}a${wd * .7} ${wd * .7} 0 1 0 ${wd * 1.4} 0C${x + wd * .45} ${y + len * .5} ${x + wd * .4} ${y + 8} ${x + wd} ${y}Z`, col)
  const word = (t, fill, side) => S(t.d, '#05020a', 40) + S(t.d, side, 16, 'transform="translate(0 10)"') + F(t.d, fill) + clip(ns, t.d, F(t.d, '#fff', 'opacity=".45"') + F(t.d, fill, 'transform="translate(5 11)"'))
  const crimp = y => Array.from({length: 46}, (_, i) => R(i * 20, y, 9, 46, 'fill="#fff" opacity=".12"')).join('')
  const heart = '0110110 1111111 1111111 0111110 0011100 0001000'
  const bug = ['.....##..........', '......#..........', '.....###.....##..', '...########..#...', '..###########....', '.##############..', '################.', '##############.#.', '.############.#..', '.###########.#..#', '..#########..#...', '..##.###.##......', '.##..##...#..#...', '##...#....##.....', '.....##..........']
  const px = 17, pest = (x, y, col) => bug.map((row, j) => [...row].map((v, i) => v === '#' ? R(x + i * px, y + j * px, px + .6, px + .6, `fill="${col}"`) : '').join('')).join('')
  return svg(w, h, [green, red, bg], [R(0, 0, w, h, `fill="${bg.url}"`),
    F('M0 60L150 80 40 640 0 700Z', '#ff2f86', 'opacity=".18"'), F('M909 100L800 80 880 700 909 760Z', '#35d0ff', 'opacity=".18"'),
    ...Array.from({length: 46}, (_, i) => { const r = rng(i + 5), q = 10 + Math.floor(r() * 3) * 7; return R(50 + r() * 800, 90 + r() * 830, q * (1 + r() * 2), q, `fill="${['#ff2f86', '#8ee312', '#35d0ff'][i % 3]}" opacity=".3"`) }),
    crimp(0), crimp(954), R(0, 50, w, 5, 'fill="#fff" opacity=".2"'), R(0, 946, w, 5, 'fill="#fff" opacity=".2"'),
    bits(heart.slice(0), 405, 68, 14, '#ff2f86'), F('M458 66l-16 30 18 8-14 34 34-44-18-8 14-20Z', '#1c0724'),
    word(top, green.url, '#1f5c04'), ...[[196, 268, 58, 13], [384, 252, 40, 10], [718, 272, 64, 14]].map(a => drip(...a, '#8ee312')),
    ...[[150, 528, 90, 19], [308, 540, 50, 14], [604, 536, 104, 17], [770, 532, 60, 15]].map(a => drip(...a, '#c8062a')), word(mid, red.url, '#5a0014'),
    T('', {f: ['bowlby-one', 400], s: 1}),
    ...[...'ARCADE'].map((ch, i) => bits(PIX[ch], 200 + i * 87 + 5, 630 + 5, 14.4, '#5a0630') + bits(PIX[ch], 200 + i * 87, 630, 14.4, '#ff3d9a')),
    E(454, 934, 190, 14, 'fill="#b44bff" opacity=".35"'), '<g transform="translate(450 945) scale(.88) translate(-450 -945)">', pest(321, 697, '#35d0ff'), pest(312, 690, '#b44bff'),
    ...[[2, 6, 3, '#f4ff5a'], [6, 5, 2, '#f4ff5a'], [9, 7, 3, '#f4ff5a'], [6, 8, 2, '#8ee312'], [12, 5, 1, '#ff3d9a']].map(([i, j, n, col]) => R(312 + i * 17, 690 + j * 17, n * 17, n * 17, `fill="${col}"`) + R(312 + i * 17 + n * 6, 690 + j * 17 + n * 6, n * 8, n * 8, 'fill="#14041c"')),
    ...[0, 1, 0, 1, 1, 0, 1].map((v, i) => R(390 + i * 17, 690 + (9 + v) * 17 - 8, 17, 9, 'fill="#14041c"')),
    ...[[596, 836, 20, '#b44bff'], [618, 874, 14, '#35d0ff'], [580, 898, 24, '#b44bff'], [636, 812, 10, '#ff3d9a'], [552, 930, 12, '#8ee312']].map(([x, y, q, col]) => R(x, y, q, q, `fill="${col}"`)), '</g>',
    ...[[176, 790, 'WHICH', -8], [742, 790, 'BUG?', 8]].map(([x, y, t, a]) => at(x, y, a, txt(t, ['bungee', 400], 48, 0, 16, '#f4ff5a'))),
    txt('one inside. no swaps.', ['space-grotesk', 700], 24, 176, 862, '#fff'), script('glitched and proud', 650, 864, 16, 'stroke="#fff"')])
}}

// ---- TAFFY CIRCUIT: candy neon, a warm little machine
D['taffy-pod'] = {size: [1000, 606], draw(w, h) {
  cid = 0; const ns = 'tc', bg = lin(['#6a1a74', '#3a0848', '#24032f'], [0, 0, .2, 1]), shell = lin(['#ffc08a', '#ff7e54', '#e8485c'], [0, 0, .5, 1]), c = ['#ff5fa8', '#ffa92e', '#4fc3ff', '#8fe02c', '#c07bff']
  const word = (t, y, wd, off) => letters(t, ['sniglet', 800], 275, y, wd, .03).map((l, i) => S(l.d, '#fff', 17) + F(l.d, c[(i + off) % 5]) + clip(ns, l.d, F(l.d, '#fff', 'opacity=".55"') + F(l.d, c[(i + off) % 5], 'transform="translate(2 8)"')) + C(l.cx, l.cy + (i % 2 ? 22 : -24), 6, 'fill="#fff"')).join('')
  const bead = (x, y, r, col) => C(x, y, r * 1.5, `fill="${col}" opacity=".25"`) + C(x, y, r, `fill="${col}"`) + C(x - r * .3, y - r * .35, r * .28, 'fill="#fff"')
  const body = 'M590 540C576 440 586 320 612 250C640 180 700 150 772 150C848 150 910 182 934 254C962 340 968 450 954 540C948 566 924 574 900 574H644C616 574 594 564 590 540Z'
  const ring = 'M36 214C10 130 130 40 300 34C450 30 540 80 516 140'
  return svg(w, h, [bg, shell], [R(0, 0, w, h, `fill="${bg.url}"`), ...[0, 1, 2, 3].map(i => C(772, 340, 210 + i * 74, `fill="none" stroke="#ff7ec8" stroke-width="4" opacity="${.3 - i * .06}"`)),
    E(772, 578, 250, 22, 'fill="#ff8ad0" opacity=".45"'),
    S(ring, '#ff7ec8', 7), S(ring, '#4fc3ff', 5, 'transform="translate(10 14)" opacity=".8"'), bead(512, 142, 17, '#4fc3ff'), bead(42, 222, 15, '#8fe02c'), F(spark(500, 56, 24), '#fff'),
    word('TAFFY', 172, 370, 0), word('CIRCUIT', 270, 440, 2),
    T('PIXEL POD', {f: ['sniglet', 800], w: 494, x: 290, y: 432, a: .5}, 'fill="#140020" transform="translate(0 9)"'), T('PIXEL POD', {f: ['sniglet', 800], w: 494, x: 290, y: 432, a: .5}, 'fill="#fff3dc"'),
    txt('Press something. It likes that.', ['space-grotesk', 700], 27, 290, 494, '#ffd0ec'), script('four lights of feeling', 164, 546, 16, 'stroke="#8fe8ff"'),
    S('M660 196C650 90 720 46 800 62S900 96 920 72', '#ffd0ec', 15), bead(696, 82, 25, c[0]), bead(762, 58, 27, c[1]), bead(836, 68, 25, c[2]), bead(922, 70, 29, c[4]),
    R(636, 556, 56, 30, 'fill="#ffd0ec"', 12), R(852, 556, 56, 30, 'fill="#ffd0ec"', 12),
    F(body, '#a02858', 'transform="translate(12 6)"'), F(body, shell.url), S('M610 500C600 420 608 300 632 250C650 208 680 186 720 176', '#fff', 14, 'opacity=".55"'),
    C(776, 306, 126, 'fill="#ffd0ec"'), C(776, 306, 114, 'fill="#4fc3ff"'), C(776, 306, 106, 'fill="#c07bff"'), C(776, 306, 96, 'fill="#14041f"'),
    ...[[724, '#ff5fa8'], [782, '#ffd23a']].map(([x, col]) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => i === 4 ? '' : R(x - 6 + (i % 3) * 17, 262 + Math.floor(i / 3) * 17, 15, 15, `fill="${col}"`, 3)).join('')),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => R(726 + i * 15, 340 + (i === 0 || i === 6 ? 0 : i === 1 || i === 5 ? 14 : 22), 14, 14, 'fill="#4fe8ff"', 3)),
    S('M706 262Q730 226 772 220', '#fff', 8, 'opacity=".5"'),
    R(624, 450, 296, 104, 'fill="#ff9a4a" stroke="#ffd0a8" stroke-width="5"', 36),
    F('M672 468h34v18h18v34h-18v18h-34v-18h-18v-34h18Z', '#9be322', 'stroke="#4f8a08" stroke-width="5" stroke-linejoin="round"'),
    bead(860, 502, 33, '#2b7cff'), bead(774, 510, 13, '#ff5fa8')])
}}
