// Garden and water makers: Stillgrove's engraved gold labels, then five makers with their own hands.
import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, spark, rays, guilloche, topo, waves, halftone, dots, script, code, ringcode, svg, rng} = K
const D = {}
export default D

const clip = (id, d, inside) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${[].concat(inside).join('')}</g>`
const st = (col, wd, more = '') => `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" ${more}`

// ---- STILLGROVE: the same engraved gold label as the Turning Tree, each garden in its own light
function grove(w, h, {sky, ink = '#04140f', name, tag, art, size = 1, pill = '#0c2a22', engr = '#ffe3a0', ty = 0, defs = []}) {
  const bg = lin(sky), gold = lin(['#fff0b8', '#e8bd5a', '#a8741f', '#f4d98c'])
  const corner = (x, y, sx, sy) => P('M0 110C0 40 40 0 110 0M25 80C25 45 45 25 80 25C105 30 95 65 72 55M0 110C30 120 45 95 28 85M110 0C120 30 95 45 85 28', `transform="translate(${x} ${y}) scale(${sx * size} ${sy * size})" fill="none" stroke="${gold.url}" stroke-width="7" stroke-linecap="round"`)
  const tw = w * (w < 900 ? .75 : .76)
  const title = type('STILLGROVE', {f: ['bodoni-moda', 800], w: tw, x: w / 2, y: 158 + ty, a: .5, warp: W.arch(28)})
  const nm = type(name, {f: ['cormorant-garamond', 700], h: 54, x: w / 2, y: 252 + ty, a: .5, t: .1})
  const sub = nm.w > w - 150 ? type(name, {f: ['cormorant-garamond', 700], w: w - 150, x: w / 2, y: 252 + ty, a: .5, t: .06}) : nm
  const pw = Math.min(w - 250, 620)
  const tg = type(tag, {f: ['cormorant-garamond', 700], h: 34, x: w / 2, y: h - 61, a: .5})
  const t2 = tg.w > pw - 50 ? type(tag, {f: ['cormorant-garamond', 700], w: pw - 50, x: w / 2, y: h - 61, a: .5}) : tg
  return svg(w, h, [bg, gold, ...defs], [R(0, 0, w, h, `fill="${bg.url}"`), guilloche(w / 2, h * .56, Math.min(w, h) * .46, {n: 16, k: .07, lines: 14}, `fill="none" stroke="${engr}" stroke-width="1.8" opacity=".35"`),
    art(gold),
    P(title.d, `fill="${gold.url}" stroke="${ink}" stroke-width="11" stroke-linejoin="round" paint-order="stroke"`),
    P(sub.d, `fill="#fff6d8" stroke="${ink}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"`),
    R(w / 2 - pw / 2, h - 102, pw, 60, `fill="${pill}" stroke="${gold.url}" stroke-width="6"`, 30), P(t2.d, 'fill="#fff6d8"'),
    R(22, 22, w - 44, h - 44, `fill="none" stroke="${gold.url}" stroke-width="9"`, 8), corner(40, 40, 1, 1), corner(w - 40, 40, -1, 1), corner(40, h - 40, 1, -1), corner(w - 40, h - 40, -1, -1),
  ])
}
function grass(x0, x1, y0, n, len, col, wd, seed) { const r = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const x = x0 + i * (x1 - x0) / n + r() * 16, l = len * (.5 + r() * .8), b = r() * 50 - 20; d += `M${x.toFixed(0)} ${(y0 + r() * 16).toFixed(0)}q${(b * .2).toFixed(0)} ${(-l * .7).toFixed(0)} ${b.toFixed(0)} ${(-l).toFixed(0)}` } return P(d, st(col, wd)) }
const tube = (d, wd, c, hi, edge) => P(d, st(edge, wd + 10)) + P(d, st(c, wd)) + P(d, st(hi, wd * .28, `transform="translate(${-wd * .18} ${-wd * .2})"`))
const moss = (x, y, rx, seed, c = '#5f8a22', hi = '#b4d24a', lo = '#2c4a14') => { const r = rng(seed); return E(x, y + 6, rx, rx * .55, `fill="${lo}"`) + E(x, y - 4, rx * .92, rx * .52, `fill="${c}"`) + dots(Math.round(rx * .7), seed, x - rx * .75, y - rx * .46, rx * 1.3, rx * .55, 2, 7, `fill="${hi}"`) }
const stones = (x0, x1, yf, rows, ht, seed, cols) => { const r = rng(seed); let o = ''; for (let j = 0; j < rows; j++) { let x = x0 - (j % 2) * 24; while (x < x1) { const wd = 52 + r() * 56, a = Math.max(x, x0), b = Math.min(x + wd, x1); if (b - a > 20) { const y = yf((a + b) / 2) - (j + 1) * ht; o += R(a + 2, y + 2, b - a - 4, ht - 3, `fill="${cols[Math.floor(r() * cols.length)]}" stroke="#2a1a10" stroke-width="4"`, 11) + P(`M${a + 10} ${y + 9}H${b - 12}`, st('#ffffff55', 5)) } x += wd } } return o }
// loops of ribbed jade with amber dew: the Stillgrove plant
const loopPlant = (x, y, s) => G([
  [['M0 0C-10-80-120-120-130-200C-138-262-60-275-45-215C-35-170-20-100 0 0', 26], ['M8 0C0-130-50-250 20-300C90-345 130-270 80-225C45-190 20-110 8 0', 28], ['M16 0C30-70 70-190 140-185C205-175 185-95 125-105C80-110 40-60 16 0', 24]].map(([d, wd]) => tube(d, wd, '#5fae3c', '#d9f59a', '#163a14') + P(d, st('#2f6e24', 4, 'stroke-dasharray="3 16"'))),
  [[-96, -205], [52, -275], [152, -130]].map(([px, py]) => P(`M${px} ${py}c-8 18-20 28-18 44a18 18 0 0 0 36 0c2-16-10-26-18-44Z`, 'fill="#ffb427" stroke="#7a4304" stroke-width="5"') + C(px - 5, py + 38, 6, 'fill="#fff4c0"')),
], `transform="translate(${x} ${y}) scale(${s})"`)

D['elk-and-bear-garden-kit'] = {size: [1000, 1000], draw(w, h) {
  const glow = rad([['#ffd66b', 0, .95], ['#ff9a1f', .4, .45], ['#ff8a00', 1, 0]])
  // lanterns are glass seed bulbs hung from curled copper stalks
  const lamp = (x, y, hgt, lean) => { const tx = x + lean, ty = y - hgt; return E(tx, ty + 44, 115, 115, `fill="${glow.url}"`) + tube(`M${x} ${y}C${x - lean * .5} ${y - hgt * .7} ${tx - lean} ${ty - 70} ${tx} ${ty - 34}c${lean * .4} 20 0 26 0 34`, 11, '#c8622c', '#ffc08a', '#2a0e04') + P(`M${tx} ${ty}C${tx + 14} ${ty + 24} ${tx + 46} ${ty + 34} ${tx + 40} ${ty + 70}C${tx + 34} ${ty + 104} ${tx - 34} ${ty + 104} ${tx - 40} ${ty + 70}C${tx - 46} ${ty + 34} ${tx - 14} ${ty + 24} ${tx} ${ty}Z`, 'fill="#ffd05a" stroke="#6a3506" stroke-width="7"') + E(tx, ty + 66, 17, 25, 'fill="#fff8d6"') + P(`M${tx} ${ty + 8}Q${tx - 30} ${ty + 55} ${tx} ${ty + 94}M${tx} ${ty + 8}Q${tx + 30} ${ty + 55} ${tx} ${ty + 94}`, st('#b96a0c', 4)) }
  return grove(w, h, {sky: [['#0b1030', 0], ['#2a1d5c', .5], ['#8c3f6a', .8], ['#241238', 1]], ink: '#0b0620', pill: '#1c1242', name: 'LANTERN TERRACE', tag: 'Stays up later than you.', defs: [glow], art: gold => [
    dots(60, 4, 60, 290, 880, 250, 1.5, 4, 'fill="#fff0c8"'),
    // ribbon of copper wood sweeping over
    tube('M175 800C60 640 90 430 260 390C420 355 520 470 420 520C330 560 300 440 430 390', 40, '#a85a24', '#f0b070', '#2a1004'), tube('M205 800C120 660 130 480 270 430C380 395 450 455 420 500', 13, '#c98040', '#ffd49a', '#2a1004'),
    lamp(640, 640, 230, -60), lamp(850, 690, 240, 40),
    stones(120, 880, x => 700 - 40 * Math.sin((x - 120) / 760 * 3.14), 3, 42, 8, ['#c9a06a', '#a98158', '#dcb981', '#8f6f55']),
    stones(70, 500, x => 815 - (x - 70) * .02, 2, 40, 12, ['#d8ae74', '#b88c5e', '#a57a50']),
    stones(560, 930, () => 800, 2, 40, 31, ['#d8ae74', '#b88c5e', '#a57a50']),
    [250, 500, 750].map(x => E(x, 640, 75, 55, `fill="${glow.url}"`) + R(x - 26, 628, 52, 14, 'fill="#fff4c0"', 7)),
    E(510, 790, 165, 55, `fill="#5a3a26" stroke="${gold.url}" stroke-width="9"`), E(510, 794, 125, 35, 'fill="#1d5a68"'), E(470, 786, 45, 8, 'fill="#a8f0ff" opacity=".8"'),
    loopPlant(680, 735, .82), moss(155, 700, 70, 2), moss(330, 705, 55, 3), moss(720, 750, 75, 5), moss(860, 725, 60, 6), moss(590, 735, 38, 9), moss(120, 865, 80, 11), moss(880, 860, 90, 13), moss(285, 855, 50, 15),
    grass(40, 960, 945, 90, 52, '#1c3a1a', 9, 3),
  ]})
}}

D['hanson-field-cart'] = {size: [1000, 750], draw(w, h) {
  const wheel = (x, y, r) => C(x, y, r, 'fill="#201410" stroke="#0e0806" stroke-width="6"') + C(x, y, r * .86, 'fill="none" stroke="#453229" stroke-width="12" stroke-dasharray="14 13"') + C(x, y, r * .6, 'fill="#e9eef2" stroke="#6b7480" stroke-width="7"') + [0, 1, 2, 3, 4].map(i => C(x + Math.cos(i * 1.257) * r * .34, y + Math.sin(i * 1.257) * r * .34, r * .1, 'fill="#5d6672"')).join('') + C(x, y, r * .14, 'fill="#ffd23a" stroke="#7a5200" stroke-width="4"')
  return grove(w, h, {sky: [['#8a1f0e', 0], ['#e8521c', .42], ['#ffb22e', .76], ['#c96a14', 1]], ink: '#3a0c02', pill: '#3d1006', name: 'FIELD CART', tag: 'Hauls moss. Refuses opinions.', size: .85, ty: -12, art: gold => [
    C(500, 500, 230, 'fill="#ffe08a" opacity=".5"'), P('M22 570Q260 500 520 560T978 530V728H22Z', 'fill="#7a3210"'), P('M22 625Q300 590 560 630T978 610V728H22Z', 'fill="#5a2408"'),
    // seat and wheel
    tube('M135 450V325Q135 305 158 305H235Q258 305 258 325V450', 17, '#1f7a44', '#7fe0a0', '#06220f'), P('M160 452L152 368Q154 346 180 346Q205 346 205 372V425H262Q280 450 250 462H170Z', 'fill="#ffc91f" stroke="#6a4600" stroke-width="7"'), tube('M292 455L322 388M298 376L350 397', 11, '#2c2c30', '#888', '#000'),
    // bed: slatted sides heaped with a load of moss and seed pods
    moss(350, 398, 62, 51), moss(452, 390, 70, 52), loopPlant(545, 410, .48), moss(580, 402, 52, 53),
    [[398, 372, '#a0389a'], [500, 380, '#e8431c']].map(([x, y, c]) => P(`M${x} ${y - 42}C${x + 34} ${y - 20} ${x + 32} ${y + 22} ${x} ${y + 22}C${x - 32} ${y + 22} ${x - 34} ${y - 20} ${x} ${y - 42}Z`, `fill="${c}" stroke="#2a0e14" stroke-width="6"`) + E(x - 11, y - 6, 5, 11, 'fill="#fff" opacity=".8"')),
    [300, 408, 516, 624].map(x => tube(`M${x} 455V388`, 14, '#1f7a44', '#7fe0a0', '#06220f')), [402, 434].map(y => tube(`M298 ${y}H626`, 13, '#c4843f', '#f0c080', '#2a1404')),
    P('M95 455H645L628 560H112Z', 'fill="#146238" stroke="#06220f" stroke-width="9" stroke-linejoin="round"'), P('M108 470H632', st('#8fe8ae', 9)), R(130, 492, 480, 46, 'fill="#0b3f24"', 10),
    moss(182, 512, 34, 21), tube('M250 515H350', 13, '#c9d0d8', '#fff', '#222'), tube('M345 515L385 500M345 515L385 530', 8, '#ff8a2a', '#ffd0a0', '#3a1404'),
    [440, 500, 560].map(x => C(x, 515, 19, `fill="#ffb427" stroke="${gold.url}" stroke-width="7"`) + C(x - 6, 509, 5, 'fill="#fff4c0"')),
    wheel(230, 575, 70), wheel(400, 575, 70),
    // tow bar and trailing bed garden
    tube('M645 540H735', 15, '#c9d0d8', '#fff', '#222'),
    E(830, 582, 118, 36, 'fill="#0b3f24"'), P('M712 535H948V580Q830 632 712 580Z', 'fill="#146238" stroke="#06220f" stroke-width="8"'), E(830, 535, 118, 36, `fill="#4a2a14" stroke="${gold.url}" stroke-width="9"`),
    loopPlant(830, 520, .72), moss(770, 537, 42, 41), moss(886, 538, 45, 42), P('M785 520H875L860 560H800Z', 'fill="#d8602c" stroke="#4a1404" stroke-width="6"'), moss(830, 515, 40, 44),
    grass(40, 960, 690, 80, 44, '#2f5a22', 9, 7), grass(40, 960, 700, 80, 28, '#c9c23c', 5, 9),
  ]})
}}

D['noahs-ark-terrace'] = {size: [1000, 714], draw(w, h) {
  const body = lin(['#2f9a62', '#0f5c3c', '#06301f'])
  return grove(w, h, {sky: [['#2a1a78', 0], ['#3f5fd0', .45], ['#58cfe0', .78], ['#c8f4e4', 1]], ink: '#120a40', pill: '#14104a', engr: '#d8f4ff', name: 'DRIFTING TERRACE', tag: 'A garden with a handle on things.', size: .8, ty: -14, defs: [body], art: gold => [
    dots(40, 14, 60, 260, 880, 180, 2, 5, 'fill="#fff"'),
    E(500, 610, 330, 24, 'fill="#16205a" opacity=".4"'),
    // the carry case: low crescent with a handle cut through its high end
    P('M92 420Q90 390 122 392C330 420 600 410 735 345C790 300 830 262 885 270Q948 285 935 370C910 520 760 585 500 585C260 585 110 535 92 420ZM822 322Q816 352 850 350Q896 345 900 318Q900 298 874 303Q830 310 822 322Z', `fill="${body.url}" fill-rule="evenodd" stroke="#03180f" stroke-width="9" stroke-linejoin="round"`),
    P('M112 450C190 540 340 556 500 556C720 556 870 500 915 385', st(gold.url, 12)), P('M125 412C340 440 610 428 745 362', st('#8fe8b8', 8)),
    // planter and golden trunk
    P('M160 370H345L322 440H185Z', 'fill="#c8502c" stroke="#4a1404" stroke-width="8"'), E(252, 370, 94, 24, 'fill="#5a2a14" stroke="#e8784a" stroke-width="9"'), P('M225 438L252 468L280 438', 'fill="#e8784a" stroke="#4a1404" stroke-width="5"'),
    loopPlant(250, 366, .35), C(254, 366, 14, `fill="${gold.url}"`),
    moss(440, 408, 40, 5), moss(690, 375, 42, 7), stones(385, 735, x => 434 - Math.max(0, x - 560) * .3, 1, 38, 4, ['#e3bd84', '#c99c66', '#f0d29c']),
    [450, 560, 660].map(x => R(x - 16, 432 - Math.max(0, x - 560) * .3, 32, 9, 'fill="#fff4b0"', 4)),
    // the hinged wall swung down into steps
    P('M300 462H760L790 510H270Z', 'fill="#dfb57a" stroke="#3a2008" stroke-width="7"'), stones(270, 790, () => 552, 1, 42, 16, ['#c9a06a', '#b08658', '#dcb981']),
    [[390, '#a0389a', '#e790e0'], [530, '#e8a50c', '#ffe27a'], [670, '#e8431c', '#ff9a78']].map(([x, c, hi]) => E(x, 488, 58, 17, 'fill="#6a4424"') + P(`M${x} 405C${x + 46} 425 ${x + 46} 494 ${x} 494C${x - 46} 494 ${x - 46} 425 ${x} 405Z`, `fill="${c}" stroke="#2a0e14" stroke-width="7"`) + P(`M${x} 416Q${x - 18} 455 ${x} 486M${x} 416Q${x + 18} 455 ${x} 486`, st(hi, 5)) + E(x - 20, 452, 6, 14, 'fill="#fff" opacity=".8"')),
    [305, 752].map(x => R(x - 24, 452, 48, 22, `fill="${gold.url}" stroke="#3a2008" stroke-width="5"`, 9)),
  ]})
}}

D['relax-ripple'] = {size: [1000, 833], draw(w, h) {
  const base = lin(['#2aa08a', '#0f6a5c', '#063b36']), chrome = lin(FOIL.silver, [0, 0, 1, 1])
  const cup = (x, y) => P(`M${x - 70} ${y}V${y + 34}Q${x} ${y + 74} ${x + 70} ${y + 34}V${y}`, 'fill="#c06a3c" stroke="#3a1a08" stroke-width="7"') + E(x, y, 70, 27, 'fill="#f4d98c" stroke="#6a4600" stroke-width="7"') + E(x, y + 3, 46, 15, 'fill="#4a2008"')
  return grove(w, h, {sky: [['#084a66', 0], ['#14909c', .4], ['#8fe8e0', .72], ['#e4fbf2', 1]], ink: '#032a36', pill: '#06343c', engr: '#eafffa', name: 'RIPPLE', tag: 'Push the drop. Wake a sprout.', size: .9, ty: -4, defs: [base, chrome], art: gold => [
    E(500, 710, 410, 32, 'fill="#0a4a50" opacity=".35"'),
    // rail and arch
    tube('M230 470H830', 20, '#cfd8e2', '#fff', '#3a4656'), [260, 500, 800].map(x => C(x, 470, 17, `fill="${chrome.url}" stroke="#3a4656" stroke-width="5"`)),
    tube('M640 590V430Q640 372 575 372H525Q500 372 500 400V425', 32, '#cfd8e2', '#fff', '#3a4656'), R(476, 418, 48, 30, `fill="${chrome.url}" stroke="#3a4656" stroke-width="6"`, 8),
    R(530, 340, 76, 34, `fill="${chrome.url}" stroke="#3a4656" stroke-width="6"`, 9), P('M568 276C590 310 626 318 624 345C620 372 516 372 512 345C510 318 546 310 568 276Z', 'fill="#19d8f0" stroke="#056a86" stroke-width="7"'), P('M530 345Q550 325 568 340T608 338', st('#c8fbff', 8)), C(545, 322, 7, 'fill="#fff"'),
    // base
    P('M110 590Q110 540 180 540H820Q890 540 890 590V640Q890 695 820 695H180Q110 695 110 640Z', `fill="${base.url}" stroke="#032a26" stroke-width="9"`), P('M115 600Q120 650 190 650H810Q880 650 885 600', st(gold.url, 9)),
    [270, 500, 730].map(x => [118, 96].map(r => E(x, 590, r, r * .34, st('#d8f4ee', 4))).join('')),
    cup(270, 572), cup(500, 572), cup(730, 572),
    P('M270 525C312 540 320 590 270 590C220 590 228 540 270 525Z', 'fill="#8a2c78" stroke="#2a0824" stroke-width="7"'), P('M270 532Q248 560 270 584M270 532Q292 560 270 584', st('#e08ad0', 5)),
    P('M500 575V495', st('#e8bd5a', 12)), loopPlant(490, 516, .36), P('M470 578Q480 530 500 540Q520 530 530 578Z', 'fill="#8a2c78" stroke="#2a0824" stroke-width="6"'),
    E(730, 575, 16, 7, 'fill="#000"'),
    [[180, 430, 26], [872, 400, 34], [140, 340, 14], [830, 300, 16]].map(([x, y, r]) => P(spark(x, y, r), 'fill="#fff"')),
  ]})
}}

D['tom-neff-tile-mist-alcove'] = {size: [776, 1000], draw(w, h) {
  const inner = lin(['#0e4a50', '#1f7a74', '#0a3138']), shell = lin(['#ffe0b4', '#d99a6c', '#8a4a34'], [0, 0, 1, 1]), glow = rad([['#ffe9a8', 0, .9], ['#ffb02a', 1, 0]]), glass = lin([['#ffffff', 0, .55], ['#bfeef0', .3, .12], ['#ffffff', .75, .05], ['#ffffff', 1, .4]], [0, 0, 1, 0])
  // a leaning seed-shell hood, not an arch of masonry
  const hood = 'M150 830C78 640 118 430 300 345C375 310 430 325 520 295C545 286 545 318 528 330C650 385 705 520 670 660C655 735 640 790 625 830Z'
  const hole = 'M190 830C138 650 170 470 310 392C390 355 470 362 525 368C615 430 650 530 625 655C610 730 595 790 585 830Z'
  return grove(w, h, {sky: [['#2e0b34', 0], ['#8a2446', .45], ['#e8743c', .82], ['#4a1a20', 1]], ink: '#1e0418', pill: '#2e0b28', name: 'MISTING ALCOVE', tag: 'Personal weather, small size.', size: .8, ty: -2, defs: [inner, shell, glow, glass], art: gold => {
    let tiles = ''; const c = ['#e8f0e0', '#2a9a8c', '#8fd0b8', '#145a60']
    for (let j = 0; j < 12; j++) for (let i = 0; i < 10; i++) { const x = 160 + i * 56 + (j % 2) * 28, y = 370 + j * 42; tiles += P(`M${x} ${y - 30}Q${x + 30} ${y - 4} ${x} ${y + 30}Q${x - 30} ${y - 4} ${x} ${y - 30}Z`, `fill="${c[(i * 3 + j) % 7 % 4]}" stroke="#0a2a2c" stroke-width="4"`) }
    return [P(hood, `fill="${shell.url}" stroke="#2a0c14" stroke-width="10"`), P('M135 790C90 620 140 440 305 367C390 330 440 345 520 320', st('#fff0d8', 8)),
      P(hole, `fill="${inner.url}"`), clip('g27-al', hole, tiles + E(388, 440, 250, 200, `fill="${glow.url}"`)), P(hole, st(gold.url, 12)),
      P('M388 300V436', st('#c8622c', 12)), R(362, 426, 52, 28, `fill="${gold.url}" stroke="#3a1408" stroke-width="5"`, 7),
      loopPlant(380, 740, .66),
      P('M270 728H506Q500 810 388 812Q276 810 270 728Z', 'fill="#c8502c" stroke="#3a0e04" stroke-width="8"'), E(388, 728, 118, 24, 'fill="#e8784a" stroke="#3a0e04" stroke-width="6"'), moss(388, 724, 80, 8),
      P('M250 790V590C250 420 526 420 526 590V790Z', `fill="${glass.url}" stroke="#d8fbff" stroke-width="7"`), P('M278 740V590Q280 510 340 476', st('#fff', 11)),
      [[310, 700, 40], [460, 690, 52], [430, 600, 34], [330, 620, 28], [395, 690, 30]].map(([x, y, r]) => E(x, y, r, r * .55, 'fill="#fff" opacity=".28"')), dots(70, 6, 280, 500, 220, 260, 2, 6, 'fill="#eaffff"'),
      [116, 660].map(x => E(x, 640, 70, 110, `fill="${glow.url}"`) + P(`M${x} 570C${x + 34} 610 ${x + 30} 690 ${x} 700C${x - 30} 690 ${x - 34} 610 ${x} 570Z`, `fill="#ffe08a" stroke="#6a3506" stroke-width="7"`) + P(`M${x} 700V735`, st(gold.url, 12))),
      E(388, 835, 300, 34, `fill="#6a2a24" stroke="${gold.url}" stroke-width="8"`), moss(130, 855, 62, 4), moss(650, 850, 70, 17),
      grass(40, 736, 895, 50, 40, '#3c5a20', 9, 5),
    ]
  }})
}}

// ---- MUDBERRY GARDEN CLUB: letters of poked clay planted in a bed
D['mudberry-garden-club-clay-letters'] = {size: [1000, 667], draw(w, h) {
  const bg = rad([['#ffe2a0', 0], ['#ff9c3c', .65], ['#d8591c', 1]], [.5, .3, .8])
  const cols = [['#7a9a1c', '#c6e05a', '#3c5208'], ['#e8361f', '#ff9a7a', '#7a1204'], ['#1f56c8', '#7aa8ff', '#0a2668'], ['#ff8c0a', '#ffd06a', '#8a3c00'], ['#1f9a72', '#72e8bc', '#04503a'], ['#8a2aa8', '#d88af0', '#44085a'], ['#e8206a', '#ff8ab4', '#72002e'], ['#a8b814', '#eaf46a', '#525a00']]
  const F = K.font('chango', 400), word = 'Mudberry', adv = [...word].map(c => F.getAdvanceWidth(c, 100) - 3), k = 860 / adv.reduce((a, b) => a + b)
  let pen = 70
  const letters = [...word].map((c, i) => {
    const cx = pen + adv[i] * k / 2; pen += adv[i] * k
    const y = 270 + (i % 2 ? -18 : 8), r = [-7, 5, -4, 6, -6, 4, -3, 8][i], [col, hi, lo] = cols[i]
    const d = type(c, {f: ['chango', 400], s: 100 * k, x: cx, y, a: .5}).d
    return P(`M${cx} ${y - 20}V430`, st('#8a5a2c', 16)) + G([P(d, `transform="translate(4 14)" fill="${lo}" stroke="${lo}" stroke-width="15" stroke-linejoin="round"`), P(d, `fill="${col}" stroke="${col}" stroke-width="11" stroke-linejoin="round"`), P(d, `transform="translate(-4 -5)" fill="${hi}" opacity=".35"`), clip('g27-mb' + i, d, dots(60, i + 3, cx - 80, y - 150, 160, 160, 2.5, 7, `fill="${lo}" opacity=".55"`))], `transform="rotate(${r} ${cx} ${y - 50})"`) + C(cx - 22 + (i * 17) % 40, y - 130 - (i % 3) * 14, 13, `fill="${cols[(i + 3) % 8][0]}" stroke="${cols[(i + 3) % 8][2]}" stroke-width="5"`)
  })
  let gc = '', p2 = 0
  const F2 = K.font('sniglet', 800), g = 'GARDEN CLUB', a2 = [...g].map(c => F2.getAdvanceWidth(c, 100) + 2), k2 = 610 / a2.reduce((a, b) => a + b)
  p2 = 195
  ;[...g].forEach((c, i) => { if (c !== ' ') gc += T(c, {f: ['sniglet', 800], s: 100 * k2, x: p2 + a2[i] * k2 / 2, y: 449 + (i % 2 ? -4 : 4), a: .5}, `fill="${cols[(i + 1) % 8][0]}" stroke="${cols[(i + 1) % 8][2]}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`); p2 += a2[i] * k2 })
  const lump = (x, y, r, i) => { const q = rng(i + 40); const d = curve(Array.from({length: 9}, (_, j) => { const a = j / 9 * 6.283, m = r * (.8 + q() * .35); return [x + m * Math.cos(a), y + m * .72 * Math.sin(a)] })); return P(d, `fill="${cols[i][0]}" stroke="${cols[i][2]}" stroke-width="7"`) + E(x - r * .3, y - r * .3, r * .3, r * .15, `fill="${cols[i][1]}"`) }
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(500, 330, 18, 800, 'fill="#fff2c0" opacity=".16"'),
    E(500, 438, 455, 48, 'fill="#5a2e12"'), dots(130, 2, 80, 405, 840, 50, 3, 10, 'fill="#3a1c08"'),
    letters,
    P('M45 420Q60 530 500 535Q940 530 955 420Q800 462 500 462Q200 462 45 420Z', 'fill="#1f5a3c" stroke="#08241a" stroke-width="8"'), P('M75 455Q200 505 500 505Q800 505 925 455', st('#7fd0a0', 8)),
    P('M175 385Q330 368 500 378Q700 368 825 388Q850 430 820 470Q660 486 500 474Q330 488 180 470Q152 425 175 385Z', 'fill="#f4dcae" stroke="#7a4a20" stroke-width="9"'), gc,
    R(185, 543, 630, 96, 'fill="#4a2008" stroke="#ffe2a0" stroke-width="7"', 48), T('CLAY LETTER BED', {f: ['sniglet', 800], w: 540, x: 500, y: 611, a: .5}, 'fill="#fff2d0"'),
    lump(92, 575, 58, 3), lump(150, 618, 36, 1), lump(915, 570, 56, 4), lump(858, 622, 34, 5), [[40, 640, 1], [960, 635, 6], [60, 60, 4], [945, 55, 2], [35, 300, 6], [968, 290, 0]].map(([x, y, i]) => C(x, y, 17, `fill="${cols[i][0]}" stroke="${cols[i][2]}" stroke-width="6"`)),
    T('NO SEEDS. ONLY VOWELS.', {f: ['sniglet', 800], w: 440, x: 500, y: 68, a: .5, t: .04}, 'fill="#5a1e04"'),
  ])
}}

// ---- GYREWAY: a riveted iron gate, a ring of cold light, somewhere else inside
D['renewal-portal'] = {size: [909, 1000], draw(w, h) {
  const cx = 454, cy = 480, bg = lin(['#101a3a', '#070a1a']), iron = lin(['#8a8c9a', '#3a3a48', '#12121c'], [0, 0, 1, 1]), sky = lin(['#2a2a8a', '#8a6ae0', '#ffb8c8']), glow = rad([['#28e0ff', 0, 0], ['#28e0ff', .62, .75], ['#28e0ff', 1, 0]]), chrome = lin(FOIL.silver, [0, 0, 0, 1])
  const rock = (x, y, s) => G([P('M-60 0Q0-22 62-2L25 16L8 52L-8 20L-36 30Z', 'fill="#2a1c58"'), P('M-60 0Q0-22 62-2Q0 10-60 0Z', 'fill="#f4d0ff"')], `transform="translate(${x} ${y}) scale(${s})"`)
  const coil = (x, y, s, f) => { const pts = Array.from({length: 40}, (_, i) => { const a = i / 39 * 9, r = 62 * (1 - i / 50); return [x + f * s * r * Math.cos(a), y - s * r * Math.sin(a)] }); return P(line([[x + f * s * 90, y + s * 120], ...pts]), st('#ff5a7a', 17 * s)) + P(line(pts), st('#ffc0cc', 5 * s)) }
  const hole = `M${cx - 232} ${cy}a232 232 0 1 0 464 0a232 232 0 1 0-464 0Z`
  return svg(w, h, [bg, iron, sky, glow, chrome], [R(0, 0, w, h, `fill="${bg.url}"`), topo(cx, cy, 640, 16, 3, st('#3a4a90', 4)), C(cx, cy, 420, `fill="${glow.url}"`),
    C(cx, cy, 335, `fill="${iron.url}" stroke="#000" stroke-width="10"`), dots(150, 8, cx - 320, cy - 320, 640, 640, 2, 6, 'fill="#00000030"'),
    C(cx, cy, 290, 'fill="#160a10"'), C(cx, cy, 290, st('#ff6a1f', 13, 'stroke-dasharray="90 38 30 46"')), C(cx, cy, 290, st('#ffd06a', 4, 'stroke-dasharray="60 68 20 56"')),
    Array.from({length: 12}, (_, i) => { const a = i * .5236 + .26; return C(cx + 313 * Math.cos(a), cy + 313 * Math.sin(a), 11, `fill="${chrome.url}" stroke="#000" stroke-width="4"`) }),
    clip('g27-gw', hole, [R(200, 200, 510, 560, `fill="${sky.url}"`), C(350, 355, 42, 'fill="#fff0d8"'), P('M720 250C560 300 560 380 480 420C420 450 440 500 520 540C440 520 370 470 420 420C500 350 520 280 620 240Z', 'fill="#c8fff0" opacity=".75"'), P('M200 560L260 480L300 520L330 470L400 560Z', 'fill="#5a3a9a"'), P('M200 555H710V760H200Z', 'fill="#3a2a80"'), waves(220, 575, 470, 90, {rows: 6, amp: 5, n: 4}, st('#c8a8ff', 5)), P('M200 640Q300 605 380 650T560 690L540 760H200Z', 'fill="#e8d8ff"'), P('M225 660Q300 640 370 675T520 705', st('#9a78d8', 7)), rock(330, 440, 1), rock(545, 455, .75), rock(440, 370, .45), coil(618, 610, 1, -1), coil(560, 680, .6, 1)]),
    C(cx, cy, 250, st('#0a5a90', 36)), C(cx, cy, 250, st('#28e0ff', 22)), C(cx, cy, 250, st('#e8ffff', 7)),
    T('GYREWAY', {f: ['syncopate', 700], w: 600, x: cx + 46, y: 112, a: .5, t: .08}, 'fill="#fff"'), P('M88 88a10 10 0 0 1 20 0a22 22 0 0 1-44 0a34 34 0 0 1 68 0a46 46 0 0 1-46 46', st('#28e0ff', 10)),
    P('M95 735H815L855 775V865L815 905H95L55 865V775Z', `fill="${chrome.url}" stroke="#05060e" stroke-width="10"`), P('M105 750H803L838 785V855L803 888H105L72 855V785Z', 'fill="#121a3c"'),
    T('Renewal', {f: ['unbounded', 800], w: 660, x: cx, y: 838, a: .5}, `fill="${chrome.url}" stroke="#000" stroke-width="7" paint-order="stroke"`),
    T('TURN GATE', {f: ['michroma', 400], w: 430, x: cx, y: 878, a: .5, t: .2}, 'fill="#28e0ff"'),
    [95, 815].map(x => C(x, 820, 13, `fill="${chrome.url}" stroke="#000" stroke-width="4"`) + P(`M${x - 7} 813l14 14`, st('#222', 5))),
    T('come out slightly newer', {f: ['outfit', 600], w: 480, x: cx, y: 958, a: .5}, 'fill="#ffb0c0"'),
  ])
}}

// ---- THINK DRIP: a severe pale sleeve, a black pull tab, and a lit maze cut through it
D['think-drip-makers'] = {size: [1000, 1000], draw(w, h) {
  const cx = 500, cy = 590, neon = lin(['#22f4ff', '#8a6aff', '#ff2aa8'], [200, 0, 800, 0], 'gradientUnits="userSpaceOnUse"')
  const win = 'M500 232C565 325 815 405 815 590A315 315 0 1 1 185 590C185 405 435 325 500 232Z'
  const arc = (r, a, b) => `M${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}`
  const walls = [[275, -1.25, 4.3], [222, .2, 3.6], [222, 4.05, 6.1], [170, -2.6, 1.9], [118, .9, 5.4], [68, -1.2, 3.2]].map(([r, a, b]) => arc(r, a, b)).join('') + 'M500 315V368M500 760V812M325 590H278M670 590H722M580 670L620 710M420 510L380 470'
  let tr = ''; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = 400 + i * 100, x = cx + s * 440; tr += `M${x} ${y}h${-s * (40 + (i % 2) * 40)}l${-s * 30} 30h${-s * 40}` }
  return svg(w, h, [neon], [R(0, 0, w, h, 'fill="#f1ede2"'), R(960, 0, 40, h, 'fill="#dcd6c6"'),
    R(440, -30, 120, 84, 'fill="#0d0c12"', 34), C(500, 26, 12, 'fill="#f1ede2"'),
    P(win, 'transform="translate(12 14)" fill="#00000022"'), P(win, 'fill="#0e0a1e" stroke="#0d0c12" stroke-width="12"'),
    clip('g27-td', win, [P(tr, st(neon.url, 6)), halftone(180, 250, 640, 660, 26, () => .08, 'fill="#4a3a88"')]),
    P(walls, st(neon.url, 34, 'opacity=".25"')), P(walls, st(neon.url, 17)), P(walls, st('#fff', 4)),
    // the eye at the middle, and the ink bead on its way
    P(`M${cx - 48} ${cy}Q${cx} ${cy - 46} ${cx + 48} ${cy}Q${cx} ${cy + 46} ${cx - 48} ${cy}Z`, 'fill="#f4ffff" stroke="#22f4ff" stroke-width="6"'), C(cx, cy, 20, 'fill="#ff2aa8"'), E(cx, cy, 6, 17, 'fill="#0e0a1e"'),
    P('M372 730Q420 790 500 788', st('#22f4ff', 8, 'stroke-dasharray="2 20"')), C(348, 704, 33, 'fill="#000" stroke="#22f4ff" stroke-width="6"'), C(336, 692, 9, 'fill="#fff"'),
    T('THINK DRIP', {f: ['space-grotesk', 700], w: 860, x: 500, y: 186, a: .5}, 'fill="#0d0c12"'),
    T('ONE BEAD.', {f: ['space-grotesk', 700], h: 28, x: 50, y: 955, t: .06}, 'fill="#0d0c12"'), T('SEVERAL IDEAS.', {f: ['space-grotesk', 700], h: 28, x: 915, y: 955, a: 1, t: .06}, 'fill="#c8107a"'),
    script('tilt it', 425, 955, 30, 'stroke="#0d0c12"'),
  ])
}}

// ---- TIDEFORM: a lit slate blade sign, the solved drop
D['tideform-makers'] = {size: [1000, 1000], draw(w, h) {
  const cx = 500, cy = 500, slate = lin(['#2a3a44', '#131c24', '#080d14'], [0, 0, 1, 1]), water = lin(['#c8fff8', '#1fd8e8', '#0a62b8']), glow = rad([['#1fe8ff', 0, .55], ['#1fe8ff', 1, 0]])
  const drop = 'M500 68C540 190 760 340 760 510A260 260 0 1 1 240 510C240 340 460 190 500 68Z'
  const spiral = o => line(Array.from({length: 90}, (_, i) => { const t = i / 89, a = o + t * 7.2, r = 14 + 250 * t ** 1.15; return [cx + r * Math.cos(a), cy + 20 + r * Math.sin(a)] }))
  const r = rng(5); let runes = ''
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = 325; if (cy + 20 + q * Math.sin(a) < 780) runes += script('tide form'[Math.floor(r() * 4)], cx + q * Math.cos(a) - 9, cy + 20 + q * Math.sin(a) + 12, 24, 'stroke="#62c8dc"') }
  return svg(w, h, [slate, water, glow], [R(0, 0, w, h, `fill="${slate.url}"`), dots(260, 9, 0, 0, w, h, 1.5, 5, 'fill="#8ab0c0" opacity=".16"'),
    C(cx, 480, 520, `fill="${glow.url}"`),
    C(cx, 520, 300, st('#2a7a90', 4)), runes,
    P(drop, st('#1fe8ff', 46, 'opacity=".25"')), P(drop, `fill="${water.url}"`),
    clip('g27-tf', drop, [0, 1, 2, 3].map(i => P(spiral(i * 1.571), st('#04305c', 34)) + P(spiral(i * 1.571 + .5), st('#e8ffff', 11))).concat(dots(60, 3, 240, 200, 520, 560, 2, 7, 'fill="#fff"'))),
    P(drop, st('#e8ffff', 13)), P('M300 470C310 390 380 330 430 270', st('#fff', 18)), C(cx, cy + 20, 22, 'fill="#fff"'),
    T('TIDEFORM', {f: ['yeseva-one', 400], w: 850, x: 500, y: 912, a: .5, t: .04}, 'fill="#8ff4ff" stroke="#02080e" stroke-width="14" stroke-linejoin="round" paint-order="stroke"'),
    T('turn until the sea agrees', {f: ['instrument-serif', 400], w: 440, x: 500, y: 963, a: .5}, 'fill="#e8ffff"'),
    [[58, 58], [942, 58], [58, 942], [942, 942]].map(([x, y]) => C(x, y, 21, 'fill="#8a9aa8" stroke="#02080e" stroke-width="7"') + C(x - 5, y - 5, 6, 'fill="#e8f4ff"')),
  ])
}}

// ---- ARCHWAYS: chunky stone A, tiles that click into roads
D['abes-habitat-tiles'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#062a8a', '#1668e0', '#7ad8ff']), stone = lin(['#fffaf0', '#cfc8ba'], [0, 0, 1, 1])
  const A = 'M395 312H605L815 670H645L590 570H410L355 670H185ZM500 395L445 490H555Z'
  const tile = (d, top = '#f4ead4') => P(d, 'transform="translate(0 30)" fill="#3a4458" stroke="#111a30" stroke-width="8" stroke-linejoin="round"') + P(d, `fill="#6ab828" stroke="#111a30" stroke-width="8" stroke-linejoin="round"`)
  const frond = (x, y, s) => G([tube('M0 0C-50-20-55-90 0-105M0 0C-20-40-15-70 25-80', 19, '#d8f024', '#fbffb0', '#3a5200'), C(12, -30, 23, 'fill="#1f5ae8" stroke="#08246a" stroke-width="6"'), C(5, -38, 7, 'fill="#fff"')], `transform="translate(${x} ${y}) scale(${s})"`)
  return svg(w, h, [bg, stone], [R(0, 0, w, h, `fill="${bg.url}"`), rays(500, 500, 22, 800, 'fill="#fff" opacity=".07"'), dots(30, 3, 50, 250, 900, 220, 2, 6, 'fill="#fff"'),
    tile('M60 700L215 610H785L940 700L850 800L640 815H360L150 800Z'),
    P(A, 'transform="translate(26 -4)" fill="#6a7088" fill-rule="evenodd" stroke="#111a30" stroke-width="10" stroke-linejoin="round"'), P(A, `fill="${stone.url}" fill-rule="evenodd" stroke="#111a30" stroke-width="10" stroke-linejoin="round"`), clip('g27-ar', 'M395 312H605L815 670H645L590 570H410L355 670H185Z', dots(150, 7, 190, 320, 620, 350, 2, 5, 'fill="#8a8274" opacity=".7"')), P('M400 328L205 662', st('#fff', 10)),
    P('M500 395L555 490H445Z', 'fill="#0a3aa0" stroke="#111a30" stroke-width="8"'),
    // the road: separate tiles with knobs, widening toward the player
    ['M435 580H565L580 638Q530 620 500 645Q470 665 418 640Z', 'M414 652Q470 678 500 657Q530 633 584 650L612 720Q550 700 515 728Q470 750 382 722Z', 'M376 735Q470 763 518 740Q550 713 617 733L655 828H330Z'].map(d => P(d, 'transform="translate(0 9)" fill="#8a7a5c" stroke="#111a30" stroke-width="7" stroke-linejoin="round"') + P(d, 'fill="#ffe9b0" stroke="#111a30" stroke-width="7" stroke-linejoin="round"')),
    P('M500 590V622M500 675V710M500 765V812', st('#e8862a', 13)),
    frond(175, 710, 1.3), frond(850, 700, 1.1), frond(760, 790, .65),
    // a little three-wheeled roller with its eyes on stalks
    G([tube('M340 655L325 600M372 655L395 605', 9, '#ff8a1f', '#ffd08a', '#5a2400'), C(325, 596, 17, 'fill="#fff" stroke="#5a2400" stroke-width="6"'), C(397, 601, 17, 'fill="#fff" stroke="#5a2400" stroke-width="6"'), C(328, 598, 7, 'fill="#111"'), C(400, 603, 7, 'fill="#111"'),
      P('M290 720Q290 640 355 640Q425 640 425 720Z', 'fill="#ff8a1f" stroke="#5a2400" stroke-width="8"'), R(282, 710, 152, 26, 'fill="#8a2aa8" stroke="#2a0844" stroke-width="7"', 13), [310, 358, 406].map(x => C(x, 742, 20, 'fill="#2a1a3a" stroke="#d88af0" stroke-width="7"'))], 'transform="translate(-45 25)"'),
    T('ARCHWAYS', {f: ['bowlby-one', 400], w: 884, x: 500, y: 198, a: .5}, 'transform="translate(0 14)" fill="#0a1a50" stroke="#0a1a50" stroke-width="22" stroke-linejoin="round"'),
    T('ARCHWAYS', {f: ['bowlby-one', 400], w: 884, x: 500, y: 198, a: .5}, 'fill="#d9f224" stroke="#2a3a00" stroke-width="9" stroke-linejoin="round" paint-order="stroke"'),
    T('TILES', {f: ['bowlby-one', 400], h: 62, x: 500, y: 290, a: .5, t: .34}, 'fill="#fff" stroke="#0a1a50" stroke-width="12" stroke-linejoin="round" paint-order="stroke"'),
    R(50, 852, 900, 100, 'fill="#0a1a50"', 20), T('EVERY ROAD IS THE MAIN ROAD', {f: ['anton', 400], w: 800, x: 500, y: 925, a: .5}, 'fill="#d9f224"'),
  ])
}}
