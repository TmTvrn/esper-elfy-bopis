import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, poly, line, curve, spark, rays, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const sk = (col, sw, more = '') => `fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${more}`
const txt = (s, f, sz, x, y, fill, o = {}, more = '') => { let t = type(s, {f, s: sz, x, y, a: .5, ...o}); if (o.max && t.w > o.max) t = type(s, {f, x, y, a: .5, ...o, w: o.max}); return P(t.d, `fill="${fill}" ${more}`) }
// layered sign lettering: outer rims first, then the face, then a wet shine clipped to the face
const gloss = (id, d, fill, rims, {shine = .5, y0, h, drop} = {}) => {
  let o = drop ? P(d, sk(drop, rims[0][1], 'transform="translate(0 12)"') + ` style="fill:${drop}"`) : ''
  for (const [c, sw] of rims) o += P(d, sk(c, sw))
  o += P(d, `fill="${fill}"`)
  if (shine) o += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + G([R(-100, y0, 1400, h * .42, `fill="#fff" opacity="${shine * .55}"`), P(d, sk('#fff', 5, `transform="translate(3 6)" opacity="${shine}"`))], `clip-path="url(#${id})"`)
  return o
}
const word = (id, s, o, fill, rims, more = {}) => { const t = type(s, {a: .5, ...o}); return gloss(id, t.d, fill, rims, {y0: t.y0, h: t.h, ...more}) }

// ---- BAD APPLE: a wicked fruit that is also the bottle
D['bad-apple-fragrance'] = {size: [600, 1000], draw(w, h) {
  const fruit = lin(['#d8ff3a', '#6fd01e', '#8b2bb4', '#3d0b5c'], [.2, 0, .6, 1]), red = lin(['#ff8a6a', '#f01f2d', '#8d0718']), bg = rad(['#2f3b14', '#0c0a10'], [.5, .55, .75]), gold = lin(['#fff2b0', '#d99a22', '#7a4a0c'], [0, 0, 1, 0])
  const body = 'M300 428C352 382 468 380 506 464C536 530 516 576 478 596C524 612 514 650 490 662C500 744 414 836 342 806Q300 790 258 808C172 840 82 730 80 604C78 488 142 404 226 404C262 404 284 414 300 428Z'
  return svg(w, h, [fruit, red, bg, gold], [R(0, 0, w, h, `fill="${bg.url}"`),
    halftone(0, 250, w, 700, 26, (u, v) => Math.max(0, Math.hypot(u - .5, v - .5) - .22) * .8, 'fill="#b6f51f" opacity=".45"'),
    P('M40 560C30 330 330 290 490 366M560 620C590 830 380 930 170 866', sk('#b6f51f', 20, 'opacity=".85"')),
    P('M66 530C70 380 270 320 440 356', sk('#b6f51f', 6)),
    // the logo
    word('ba1', 'Bad', {f: ['titan-one', 400], x: 236, y: 122, w: 250}, red.url, [['#0c0a10', 34], ['#fff3dc', 20], ['#4a0610', 8]]),
    word('ba2', 'Apple', {f: ['titan-one', 400], x: 316, y: 232, w: 406}, red.url, [['#0c0a10', 34], ['#fff3dc', 20], ['#4a0610', 8]]),
    G([R(96, 274, 408, 66, 'fill="#f4efe2" stroke="#0c0a10" stroke-width="7"', 10), P(Array.from({length: 4}, (_, i) => `M${104 + i * 13} 332l24 -50h8l-24 50zM${442 + i * 13} 332l24 -50h8l-24 50z`).join(''), 'fill="#e8a500"'), txt('RESEARCH LAB', ['anton', 400], 34, 300, 319, '#17121c', {w: 236})]),
    // stem sprayer
    '<g transform="translate(300 862) scale(.9) translate(-300 -840)">',
    P('M286 420C276 392 280 374 288 362H330C330 380 318 398 322 420Z', `fill="${gold.url}" stroke="#0c0a10" stroke-width="6"`),
    R(270, 352, 80, 22, `fill="${gold.url}" stroke="#0c0a10" stroke-width="6"`, 8),
    P('M326 362C382 326 438 356 478 336C468 396 386 422 326 362Z', 'fill="#8ee01c" stroke="#0c0a10" stroke-width="7"'), P('M340 364Q402 368 462 344', sk('#3b6b0c', 5)),
    P(body, `fill="${fruit.url}" stroke="#e9ffb0" stroke-width="7"`),
    P('M478 596C440 590 440 560 470 548M478 596C446 614 450 640 490 662', sk('#f7ffd9', 12)),
    P('M112 560C118 492 160 438 222 434', sk('#fff', 18, 'opacity=".75"')), C(114, 600, 10, 'fill="#fff" opacity=".75"'),
    // a slit eye and too many teeth
    P('M166 566Q234 500 330 582Q236 632 166 566Z', 'fill="#fff6c9" stroke="#1c0626" stroke-width="10"'), E(252, 572, 17, 37, 'fill="#1c0626"'), C(244, 556, 7, 'fill="#fff"'), P('M150 516L346 562', sk('#1c0626', 22)),
    P('M160 668Q296 742 450 634Q420 778 296 772Q200 762 160 668Z', 'fill="#1c0626"'),
    P('M180 682L204 720L228 696L256 742L286 712L318 748L346 708L378 728L398 680L430 656Q362 708 290 712Q228 712 180 682Z', 'fill="#fff6e0"'),
    P('M246 764L270 738L292 768L322 742L346 764Q296 780 246 764Z', 'fill="#fff6e0"'),
    P('M416 758q-6 44 10 50q18 -6 8 -52z', 'fill="#8b2bb4"'),
    '</g>',
    txt('NOT SO SWEET', ['anton', 400], 62, 300, 908, '#d8ff3a', {w: 400}),
    txt('Bites back. Smells amazing.', ['space-grotesk', 700], 26, 300, 946, '#fff3dc', {max: 420}),
    script('vel nara tosk', 224, 976, 16, 'stroke="#c06be0"')])
}}

// ---- DEAD BATTERY SOCIETY
const battery = (x, y, r, col, n) => G([R(-23, -80, 46, 80, 'fill="#1b1024" stroke="#fff" stroke-width="6"', 9), R(-10, -92, 20, 12, 'fill="#fff"'), ...Array.from({length: n}, (_, i) => R(-14, -23 - i * 23, 28, 17, `fill="${col}"`, 3))], `transform="translate(${x} ${y}) rotate(${r})"`)
D['dead-battery-society-fragrance'] = {size: [581, 1000], draw(w, h) {
  const bg = lin(['#4b146b', '#7a2390']), green = lin(['#e9ff4a', '#39d418']), skin = lin(['#8fe6d2', '#2d9c9a', '#1c5c78']), juice = lin(['#ff9ad5', '#e0338f'])
  const eye = (x, y, r) => C(x, y, r, 'fill="#fff6d8" stroke="#143a48" stroke-width="7"') + C(x + 4, y + r * .34, r * .4, 'fill="#143a48"') + C(x - 3, y + r * .2, r * .12, 'fill="#fff"') + P(`M${x - r - 3} ${y + 2}A${r + 3} ${r + 3} 0 0 1 ${x + r + 3} ${y + 2}Q${x} ${y + 14} ${x - r - 3} ${y + 2}Z`, 'fill="#a25bc4" stroke="#143a48" stroke-width="7"')
  return svg(w, h, [bg, green, skin, juice], [R(0, 0, w, h, `fill="${bg.url}"`),
    P('M0 560L70 530L130 575L215 515L300 548L372 470L450 505L520 440L581 470V1000H0Z', 'fill="#fff3dc"'),
    P('M0 578L70 548L130 593L215 533L300 566L372 488L450 523L520 458L581 488V1000H0Z', 'fill="#ff6a21"'),
    halftone(0, 500, w, 500, 20, (u, v) => v * .32, 'fill="#c43a12" opacity=".6"'),
    battery(120, 140, -18, '#62e62a', 3), battery(200, 126, -8, '#b9ee26', 3), battery(280, 120, 0, '#ffc21f', 2), battery(360, 126, 8, '#ff7a1a', 1), battery(440, 146, 22, '#ff2f4a', 0),
    P('M482 56l-24 40h20l-14 36l42 -48h-22l16 -28z', 'fill="#ffd21f" stroke="#1b1024" stroke-width="5"'),
    word('db1', 'DEAD', {f: ['bowlby-one', 400], x: 290, y: 246, w: 450, warp: W.arch(12)}, green.url, [['#1b1024', 30], ['#fff', 14], ['#1b1024', 6]], {shine: .6}),
    word('db2', 'BATTERY', {f: ['bowlby-one', 400], x: 290, y: 326, w: 440}, '#fff', [['#1b1024', 22]], {shine: 0}),
    R(126, 344, 330, 48, 'fill="#1b1024" stroke="#fff" stroke-width="5"', 24), txt('SOCIETY', ['space-grotesk', 700], 32, 291, 379, '#c9ff4a', {t: .32}),
    // the member: a slumped jelly creature with three tired eyes on stalks
    P('M150 640C130 560 96 540 108 494M232 610C230 540 216 500 226 462M306 646C344 590 330 540 368 520', sk('#143a48', 36)),
    P('M150 640C130 560 96 540 108 494M232 610C230 540 216 500 226 462M306 646C344 590 330 540 368 520', sk('#3fb4a8', 24)),
    P('M46 850C30 700 110 596 228 596C338 596 398 688 398 790L410 850Z', `fill="${skin.url}" stroke="#143a48" stroke-width="8"`),
    eye(108, 488, 40), eye(227, 456, 48), eye(370, 514, 37),
    P('M140 732Q196 716 262 738', sk('#143a48', 11)), P('M236 735q4 46 20 44q16 -4 6 -40', 'fill="#8fe6d2" stroke="#143a48" stroke-width="6"'),
    C(96, 700, 12, 'fill="#c9ff4a" opacity=".8"'), C(122, 678, 7, 'fill="#c9ff4a" opacity=".8"'), C(336, 724, 10, 'fill="#c9ff4a" opacity=".8"'),
    // the bottle
    R(414, 556, 72, 52, 'fill="#1b1024" stroke="#fff" stroke-width="6"', 10), P('M434 568l32 28M466 568l-32 28', sk('#ff4fb0', 9)),
    R(428, 606, 44, 26, 'fill="#e8d8ff" stroke="#1b1024" stroke-width="6"'),
    R(362, 628, 176, 222, `fill="${juice.url}" stroke="#1b1024" stroke-width="9"`, 30), R(378, 646, 16, 180, 'fill="#fff" opacity=".6"', 8),
    R(400, 700, 118, 80, 'fill="#1b1024"', 10), txt('0%', ['bowlby-one', 400], 48, 459, 758, '#c9ff4a'),
    P('M340 830C380 880 440 790 500 800C540 808 540 760 514 752', sk('#143a48', 40)), P('M340 830C380 880 440 790 500 800C540 808 540 760 514 752', sk('#3fb4a8', 26)),
    R(0, 846, w, 154, 'fill="#1b1024"'),
    txt('CHARGED WITH', ['anton', 400], 44, 290, 901, '#fff', {t: .12}), txt('ATTITUDE', ['anton', 400], 62, 290, 962, '#c9ff4a', {t: .08}),
    script('omm tuk vessa', 224, 988, 13, 'stroke="#ff8ad0"')])
}}

// ---- VELVET CHAINSAW: fur lettering over a toothed bar
const fur = (id, s, o, deep, face, lite) => { const t = type(s, {a: .5, ...o}); const hair = (n, col, sw, off) => P(t.d, `fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="2.5 ${n}" transform="translate(0 ${off})"`); return P(t.d, sk('#10030a', 26)) + hair(5, deep, 20, 3) + P(t.d, `fill="${face}" stroke="${deep}" stroke-width="5"`) + hair(6, lite, 9, 0) + `<clipPath id="${id}"><path d="${t.d}"/></clipPath>` + G(dots(900, 5, t.x0, t.y0, t.w, t.h, 1.5, 4, `fill="${lite}" opacity=".65"`), `clip-path="url(#${id})"`) }
D['velvet-chainsaw-scent-trio'] = {size: [1000, 667], draw(w, h) {
  const bg = rad(['#7a0b2c', '#2a0412', '#10030a'], [.5, .65, .75]), steel = lin(['#f4f6fb', '#8d93a6', '#d8dce6']), a = lin(['#ff9dbb', '#e01257']), b = lin(['#ff5a4a', '#8d0418']), c = lin(['#d79bff', '#5c1c9c']), gold = lin(['#fff0bc', '#c98e2e'])
  const cap = (x, y) => R(x - 24, y, 48, 40, `fill="${gold.url}" stroke="#10030a" stroke-width="5"`, 8) + R(x - 16, y + 40, 32, 16, 'fill="#e8c6cf" stroke="#10030a" stroke-width="5"')
  const tag = (x, y, s) => R(x - 54, y - 26, 108, 42, 'fill="#fff0e6"', 8) + txt(s, ['anton', 400], 27, x, y + 5, '#4a0418', {max: 94})
  const teeth = Array.from({length: 15}, (_, i) => `M${108 + i * 52} 320l34 -30l4 30zM${108 + i * 52} 350l4 30l34 -30z`).join('')
  return svg(w, h, [bg, steel, a, b, c, gold], [R(0, 0, w, h, `fill="${bg.url}"`),
    P(teeth, 'fill="#ffd3df" stroke="#10030a" stroke-width="5"'), R(90, 316, 820, 38, `fill="${steel.url}" stroke="#10030a" stroke-width="6"`, 19), P(Array.from({length: 13}, (_, i) => `M${158 + i * 57} 335h18`).join(''), sk('#5b6072', 8)),
    fur('vc1', 'Velvet', {f: ['shrikhand', 400], x: 496, y: 196, h: 132, w: 540, warp: W.arch(14)}, '#8d0a3a', '#f0336f', '#ffb3cb'),
    fur('vc2', 'CHAINSAW', {f: ['bowlby-one', 400], x: 500, y: 304, w: 760, h: 90, each: i => ({r: i % 2 ? 3 : -3})}, '#8d0a3a', '#ff4d86', '#ffd0df'),
    // heart, drop-jar and faceted minis
    cap(250, 388), P('M250 606C150 552 130 500 144 468C164 424 222 430 250 468C278 430 336 424 356 468C370 500 350 552 250 606Z', `fill="${a.url}" stroke="#ffd3df" stroke-width="7"`), P('M172 494q0 -36 34 -36', sk('#fff', 11)), tag(250, 516, 'PURR'),
    cap(500, 388), R(420, 444, 160, 164, `fill="${b.url}" stroke="#ffb9a8" stroke-width="7"`, 60), P('M442 516q-2 -40 34 -50', sk('#fff', 11)), tag(500, 540, 'BITE'),
    cap(750, 388), P('M712 444H788L846 500V556L788 608H712L654 556V500Z', `fill="${c.url}" stroke="#ecd0ff" stroke-width="7"`), P('M712 444L694 500V556L712 608M788 444L806 500V556L788 608M654 500H846M654 556H846', sk('#ecd0ff', 3, 'opacity=".5"')), tag(750, 536, 'REV'),
    txt('M I N I A T U R E S', ['syne', 700], 34, 500, 66, '#ffd3df', {w: 420}),
    txt('Cute, but feral. Three small ones.', ['fraunces', 600, 'normal'], 27, 500, 645, '#ffb3cb'),
    P(spark(110, 130, 34) + spark(895, 200, 26) + spark(880, 90, 14) + spark(105, 500, 18) + spark(905, 560, 22), 'fill="#ffd3df"')])
}}

// ---- VELVET COMET: quilted night-blue pouch
D['velvet-comet-orbit-pouch'] = {size: [670, 1000], draw(w, h) {
  const bg = rad(['#8a1d55', '#4a0b33', '#22041b'], [.5, .6, .75]), vel = lin(['#3550d0', '#14207a', '#070c3c'], [0, 0, .5, 1]), pink = lin(['#ffc2da', '#ff3f8e', '#a80f55']), cream = lin(['#fff6d9', '#ffc9a0'])
  const bag = 'M118 484Q335 420 556 468Q606 580 576 750Q560 826 500 838Q330 870 164 836Q100 820 90 740Q70 590 118 484Z'
  let quilt = '', tufts = ''
  for (let k = -6; k <= 12; k++) quilt += `M${k * 100} 360L${k * 100 + 560} 920M${k * 100 + 560} 360L${k * 100} 920`
  for (let x = 85; x < 620; x += 100) for (let y = 445; y < 880; y += 100) tufts += spark(x, y, 9)
  return svg(w, h, [bg, vel, pink, cream], [R(0, 0, w, h, `fill="${bg.url}"`),
    dots(220, 9, 0, 0, w, h, 1, 3.5, 'fill="#ffd9c2" opacity=".7"'),
    E(335, 190, 300, 110, sk('#ff8fb8', 4, 'transform="rotate(-10 335 190)" opacity=".8"')), C(62, 236, 14, `fill="${pink.url}"`), C(612, 132, 10, 'fill="#ffd9a0"'),
    word('vm1', 'Velvet', {f: ['oleo-script', 700], x: 320, y: 180, w: 440}, cream.url, [['#22041b', 24], ['#c9457a', 10]]),
    word('vm2', 'Comet', {f: ['oleo-script', 700], x: 360, y: 312, w: 450}, cream.url, [['#22041b', 24], ['#3550d0', 10]]),
    E(336, 862, 260, 26, 'fill="#12020f" opacity=".6"'),
    P(bag, `fill="${vel.url}"`), `<clipPath id="vmbag"><path d="${bag}"/></clipPath>`,
    G([P(quilt, sk('#050826', 12)), P(quilt, sk('#6f8cff', 3, 'transform="translate(0 8)" opacity=".65"')), P(tufts, 'fill="#ffd9a0"')], 'clip-path="url(#vmbag)"'),
    P(bag, sk('#7d98ff', 5)),
    P('M118 494Q330 582 556 478', sk('#050826', 30)), P('M118 494Q330 582 556 478', sk(pink.url.startsWith('url') ? '#ff5a9e' : '#fff', 13)), P('M118 494Q330 582 556 478', sk('#ffd9a0', 4, 'stroke-dasharray="3 9"')),
    // comet zip pull
    P('M372 548C318 600 250 660 168 708C262 692 290 690 322 668C292 710 268 746 250 774C322 740 372 688 418 578Z', `fill="${pink.url}" stroke="#fff0f6" stroke-width="5"`), P('M362 578C330 618 290 654 240 682M386 586C360 640 328 690 298 724', sk('#fff', 6, 'opacity=".8"')),
    C(392, 556, 46, `fill="${pink.url}" stroke="#fff0f6" stroke-width="5"`), C(376, 540, 13, 'fill="#fff"'),
    P('M424 524q26 -22 46 -12', sk('#ffd9a0', 9)),
    P('M128 520Q80 600 96 660', sk('#ffd9a0', 4)), G([R(-34, 0, 68, 96, 'fill="#fff6d9" stroke="#22041b" stroke-width="5"', 16), C(0, 17, 8, 'fill="#8a1d55"'), P(spark(0, 58, 24), 'fill="#ff3f8e"')], 'transform="translate(98 652) rotate(9)"'),
    R(0, 882, w, 118, 'fill="#22041b"'),
    txt('ORBIT POUCH', ['syne', 800], 50, 335, 928, '#ffe3c6', {w: 420}),
    txt('Holds small things and big secrets.', ['cormorant-garamond', 700], 30, 335, 969, '#ff9fc4', {max: 500}),
    P(spark(92, 372, 30) + spark(590, 396, 20) + spark(548, 660, 14), 'fill="#fff6d9"')])
}}

// ---- STATIC BLOOM: chrome and acid, cuffs on a test card
D['static-bloom-ear-cuffs'] = {size: [600, 1000], draw(w, h) {
  const bg = lin(['#0b3f4a', '#07202e', '#1b0b30']), chrome = lin(['#ffffff', '#b9c6dc', '#5b6784', '#eef3ff', '#7d89a6']), acid = lin(['#f7ff6a', '#b6f500', '#62b300']), orb = rad(['#ffd0a8', '#ff4a2a', '#8d0b14'], [.35, .35, .7])
  const bloom = (x, y, r, a) => G([...Array.from({length: 4}, (_, i) => P(`M0 0C${-r * .9} ${-r * .5} ${-r * .5} ${-r * 1.6} 0 ${-r * 1.15}C${r * .5} ${-r * 1.6} ${r * .9} ${-r * .5} 0 0Z`, `fill="#ff6a55" stroke="#2a0710" stroke-width="5" transform="rotate(${i * 90 + a})"`)), C(0, 0, r * .4, 'fill="#f7ff6a" stroke="#2a0710" stroke-width="5"')], `transform="translate(${x} ${y})"`)
  // an open C cuff with a deep wall: the far edge is pushed up and right, so inside and outside both show
  const cuff = (x, y, k, r) => {
    const arc = 'M94.5 -112.6A147 147 0 1 0 144.8 -25.5', far = 'translate(34 -30)'
    const wall = Array.from({length: 11}, (_, i) => P(arc, sk(i < 4 ? '#3d4868' : '#66728f', 52, `transform="translate(${34 - i * 3.1} ${-30 + i * 2.7})"`))).join('')
    return G([
      P(arc, sk('#04121c', 70, `transform="${far}"`)), P(arc, sk('#04121c', 70)), P(arc, sk('#04121c', 70, 'transform="translate(17 -15)"')), wall,
      P(arc, sk('#1fb6b0', 5, `transform="${far}"`)),
      P(arc, sk(chrome.url, 54)), P(arc, sk('#fff', 9, 'transform="translate(-9 -9)"')), P(arc, sk('#ff3355', 8, 'transform="translate(5 5)"')),
      ...[[94.5, -112.6], [144.8, -25.5]].map(([u, v]) => C(u, v, 37, `fill="${orb.url}" stroke="#04121c" stroke-width="8"`)),
    ], `transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`)
  }
  const zap = (x, y, r, k) => P('M0 0l26 -30l-6 24l34 -14l-30 40l6 -22z', `fill="#f7ff6a" stroke="#04121c" stroke-width="5" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`)
  const bolt = y => line([[0, y], [90, y - 26], [150, y + 14], [250, y - 30], [330, y + 10], [450, y - 36], [600, y - 4]])
  return svg(w, h, [bg, chrome, acid, orb], [R(0, 0, w, h, `fill="${bg.url}"`),
    P(Array.from({length: 7}, (_, i) => `M300 610m${-70 - i * 46} 0a${70 + i * 46} ${70 + i * 46} 0 1 0 ${140 + i * 92} 0a${70 + i * 46} ${70 + i * 46} 0 1 0 ${-140 - i * 92} 0`).join(''), sk('#1fb6b0', 3, 'opacity=".4"')),
    R(250, 34, 100, 30, 'fill="#8d8a94" stroke="#d9e2f4" stroke-width="5"', 15),
    P('M70 140Q300 50 500 100M90 176Q300 92 470 126', sk('#b6f500', 14)), C(516, 112, 30, `fill="${orb.url}" stroke="#fff" stroke-width="5"`),
    word('sb1', 'STATIC', {f: ['racing-sans-one', 400], x: 292, y: 258, w: 468, skew: .12}, chrome.url, [['#04121c', 30], ['#ff3355', 16], ['#04121c', 6]], {shine: 0}),
    P('M70 216H530', sk('#ff3355', 7)), P('M70 216H530', sk('#fff', 2)),
    word('sb2', 'BLOOM', {f: ['racing-sans-one', 400], x: 298, y: 372, w: 480, skew: .12}, acid.url, [['#04121c', 30], ['#1fb6b0', 16], ['#04121c', 6]], {shine: .7}),
    P(bolt(620), sk('#ff3355', 12, 'opacity=".55"')), P(bolt(620), sk('#ffd9de', 3)),
    cuff(444, 508, .45, 24),
    cuff(286, 626, 1.02, -6),
    bloom(166, 694, 62, 12), bloom(248, 752, 34, 50), bloom(122, 612, 30, 30),
    zap(94, 716, -110, 1.3), zap(262, 604, -30, 1.3), zap(322, 640, 70, 1.1), zap(500, 676, 0, 1.2),
    P(spark(92, 500, 30) + spark(500, 752, 28) + spark(214, 472, 18), 'fill="#fff"'),
    txt('EAR CUFFS', ['anton', 400], 90, 300, 894, '#fff', {w: 420}),
    txt('A pair. No holes, much voltage.', ['space-grotesk', 700], 27, 300, 942, '#b6f500', {max: 430}),
    script('zik orra lum', 232, 975, 15, 'stroke="#ff8a95"')])
}}

// ---- WINDVEIL: a fin blade that unfolds, ribs of unequal length, all swept one way
D['windveil-makers'] = {size: [417, 1000], draw(w, h) {
  const bg = lin(['#06101f', '#0e2b47', '#07101c']), skin = lin([['#e8fdff', 0], ['#43d5ea', .3], ['#3455c8', .7], ['#2a1760', 1]], [1, 0, 0, 1]), bone = lin(['#fff8e4', '#cbb98e', '#7d6a48'], [0, 0, 1, 0])
  const root = [112, 742]
  // tip, and the bend of each rib
  const ribs = [[[318, 196], [40, 390]], [[380, 330], [150, 420]], [[392, 462], [210, 500]], [[376, 580], [240, 590]], [[330, 676], [240, 668]]]
  let web = `M${root}Q${ribs[0][1]} ${ribs[0][0]}`
  for (let i = 1; i < ribs.length; i++) { const [a] = ribs[i - 1], [b] = ribs[i]; web += `Q${(a[0] + b[0]) / 2 - 52} ${(a[1] + b[1]) / 2 + 12} ${b}` }
  web += `Q200 722 ${root}Z`
  const veins = ribs.slice(1).map(([t, c], i) => { const [s, sc] = ribs[i]; return `M${root}Q${(c[0] + sc[0]) / 2} ${(c[1] + sc[1]) / 2} ${(t[0] + s[0]) / 2 - 34} ${(t[1] + s[1]) / 2 + 10}` }).join('')
  return svg(w, h, [bg, skin, bone], [R(0, 0, w, h, `fill="${bg.url}"`),
    dots(150, 3, 0, 0, w, h, 1, 2.6, 'fill="#bfefff" opacity=".6"'),
    P('M-20 300C130 220 330 250 440 170M-20 812C150 720 330 830 440 704M20 350C120 310 220 330 300 290', sk('#5fe0f0', 6, 'opacity=".35"')),
    txt('WINDVEIL', ['cormorant-garamond', 700], 90, 208, 116, '#eafcff', {w: 320, t: .04}),
    P('M70 146Q208 126 346 146', sk('#43d5ea', 4)),
    script('ysa vorr wen', 140, 185, 15, 'stroke="#8fd8e8"'),
    '<g transform="translate(10 58) scale(.92)">',
    P(web, `fill="${skin.url}" stroke="#bff6ff" stroke-width="4"`),
    P(veins, sk('#eafcff', 3, 'opacity=".75"')),
    P('M300 420q30 30 2 56q-34 22 -50 -12q-6 -34 30 -34q22 10 6 28', sk('#fff', 4, 'opacity=".7"')),
    ...ribs.map(([t, c]) => { const n = [root[0] - 14, root[1] - 6], m = [root[0] + 14, root[1] + 6]; return P(`M${n}Q${c[0] - 12} ${c[1] - 10} ${t}Q${c[0] + 12} ${c[1] + 8} ${m}Z`, `fill="${bone.url}" stroke="#1c1630" stroke-width="4"`) }),
    ...ribs.map(([t]) => P(`M${t[0]} ${t[1]}q22 -14 16 -40q28 30 -4 52z`, 'fill="#fff8e4" stroke="#1c1630" stroke-width="3"')),
    P('M112 742L76 838', sk('#1c1630', 50)), P('M112 742L76 838', sk('#cbb98e', 38)), P('M88 764l42 18M82 781l42 18M76 798l42 18M70 815l40 17', sk('#2a6f8c', 10)),
    C(112, 742, 30, 'fill="#43d5ea" stroke="#fff8e4" stroke-width="9"'), C(103, 733, 8, 'fill="#fff"'), C(72, 850, 17, 'fill="#cbb98e" stroke="#1c1630" stroke-width="4"'), '</g>',
    txt('FOLDING FAN', ['syncopate', 700], 36, 208, 912, '#eafcff', {w: 320}),
    txt('Unfurls like a bad mood.', ['cormorant-garamond', 700], 32, 208, 958, '#7fe6f4', {max: 320})])
}}

// ---- HAZARD PULSE: berry candy charms behind hazard tape
const berry = (x, y, s, a, b) => G([...[[-30, -16], [0, -24], [30, -16], [-42, 12], [-14, 8], [14, 8], [42, 12], [-28, 38], [0, 34], [28, 38], [-13, 62], [15, 62]].map(([u, v]) => C(u, v, 21, `fill="${a}" stroke="#14041c" stroke-width="5"`) + C(u - 7, v - 7, 5, `fill="${b}"`)), P('M0 -38C-20 -64 -46 -52 -50 -40C-30 -30 -12 -30 0 -38C14 -68 40 -62 52 -46C30 -30 12 -28 0 -38Z', 'fill="#7ee03a" stroke="#14041c" stroke-width="5"')], `transform="translate(${x} ${y}) scale(${s})"`)
D['hazard-berry-charm-set'] = {size: [758, 1000], draw(w, h) {
  const bg = rad(['#7a1488', '#2c0638', '#12020f'], [.5, .6, .7]), pink = lin(['#ff9ad0', '#ff1f8f', '#b80a68']), purple = lin(['#d68bff', '#8a1fe0', '#4a0a90']), steel = lin(['#ffffff', '#8f8aa8', '#e8e4f4'])
  const tape = y => R(-40, y, 840, 54, 'fill="#ffd414"') + P(Array.from({length: 15}, (_, i) => `M${-60 + i * 62} ${y + 54}l40 -54h30l-40 54z`).join(''), 'fill="#14041c"')
  const link = (x, y) => P(`M${x} ${y}L${x} ${y + 62}`, sk(steel.url.startsWith('url') ? '#d9d4ec' : '#fff', 9, 'stroke-dasharray="3 14"')) + C(x, y + 70, 13, sk('#e8e4f4', 6))
  const chain = 'M40 488Q380 632 718 488'
  return svg(w, h, [bg, pink, purple, steel], [R(0, 0, w, h, `fill="${bg.url}"`),
    halftone(0, 360, w, 600, 24, (u, v) => Math.abs(u - .5) * .6, 'fill="#ff2f9a" opacity=".45"'),
    G(tape(0), 'transform="rotate(-4 380 30)"'),
    P('M-20 66H780V84C750 84 752 150 728 150S712 92 672 92C640 92 646 122 624 122S606 90 560 90H200C170 90 176 140 152 140S140 88 100 88C76 88 82 170 56 170S38 86 -20 86Z', `fill="${pink.url}" stroke="#14041c" stroke-width="7"`), P('M52 104V150M725 100V132', sk('#ffd0e8', 8)),
    R(319, 62, 120, 32, 'fill="#8d8a94" stroke="#fff" stroke-width="5"', 16),
    word('hp1', 'HAZARD', {f: ['chango', 400], x: 379, y: 242, w: 650, warp: W.arch(22)}, pink.url, [['#14041c', 34], ['#fff', 15], ['#14041c', 6]], {shine: .8}),
    word('hp2', 'Pulse', {f: ['pacifico', 400], x: 379, y: 426, w: 400}, purple.url, [['#14041c', 32], ['#fff', 14], ['#14041c', 6]], {shine: .7}),
    P('M50 384h60l20 -34l26 68l20 -34h26M556 384h36l18 -40l26 70l20 -30h52', sk('#c8ff2a', 9)),
    P(chain, sk('#14041c', 34)), P(chain, sk('#e8e4f4', 20, 'stroke-dasharray="30 8"')), P(chain, sk('#7d7896', 6, 'stroke-dasharray="14 24" stroke-dashoffset="-8"')),
    link(178, 536), link(379, 558), link(580, 536),
    berry(178, 668, 1.3, '#e8104f', '#ffd0dd'), berry(580, 668, 1.3, '#6a2ae0', '#e0d0ff'),
    G([P('M356 626Q379 590 402 626L504 802Q520 844 478 846H280Q238 844 254 802Z', 'fill="#ffd414" stroke="#14041c" stroke-width="12"'), P('M362 682H396L387 770H371Z', 'fill="#14041c"'), C(379, 804, 17, 'fill="#14041c"'), P('M282 798L360 660', sk('#fff6b0', 13))], 'transform="translate(0 16)"'),
    P(spark(58, 610, 30) + spark(705, 790, 34) + spark(684, 420, 18) + spark(122, 802, 20), 'fill="#fff"'),
    G(tape(872), 'transform="rotate(3 380 900)"'),
    txt('Three charms. Handle sweetly.', ['outfit', 800], 36, 379, 976, '#fff', {max: 600})])
}}

// ---- CRUSH PROTOCOL: a heart that is a gadget
const heart = (x, y, s) => `M${x} ${y + 90 * s}C${x - 130 * s} ${y + 20 * s} ${x - 120 * s} ${y - 80 * s} ${x - 58 * s} ${y - 80 * s}C${x - 24 * s} ${y - 80 * s} ${x - 6 * s} ${y - 58 * s} ${x} ${y - 40 * s}C${x + 6 * s} ${y - 58 * s} ${x + 24 * s} ${y - 80 * s} ${x + 58 * s} ${y - 80 * s}C${x + 120 * s} ${y - 80 * s} ${x + 130 * s} ${y + 20 * s} ${x} ${y + 90 * s}Z`
D['crush-protocol-heart-lock'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#241a6e', '#120b3d', '#2b0b45']), red = lin(['#ff8b96', '#ff1d4d', '#a3052c']), pink = lin(['#ff9fd2', '#ff2d95', '#b60d66']), dial = rad(['#ffd5ea', '#ff5cac', '#c4106f'], [.4, .35, .7])
  const grid = Array.from({length: 26}, (_, i) => `M${i * 40} 0V1000M0 ${i * 40}H1000`).join('')
  const pix = [[0, 0], [1, 0], [2, -1], [3, -2], [4, -1], [5, 0], [6, 1], [7, 2], [8, 1], [9, 0], [10, -1], [11, -1], [12, 0]].map(([i, j]) => R(415 + i * 13.5, 607 + j * 13, 12, 12, 'fill="#ff7ccb"')).join('')
  return svg(w, h, [bg, red, pink, dial], [R(0, 0, w, h, `fill="${bg.url}"`), P(grid, sk('#6a55d8', 2, 'opacity=".35"')),
    P(heart(500, 610, 4.1), sk('#ff2d95', 6, 'opacity=".4"')),
    // horns and the arrow through the name
    P('M205 92Q188 36 226 30Q214 68 262 76ZM372 70Q390 26 424 34Q402 50 410 90Z', `fill="${red.url}" stroke="#fff" stroke-width="7"`),
    P('M640 170L872 66', sk('#fff', 12)), P('M896 54L838 54L866 100Z', `fill="${red.url}" stroke="#fff" stroke-width="6"`),
    word('cp1', 'Crush', {f: ['oleo-script', 700], x: 490, y: 232, w: 570}, red.url, [['#0b0626', 38], ['#fff', 18], ['#0b0626', 6]], {shine: .8}),
    P('M232 262H796L760 346H196Z', 'fill="#0b0626" stroke="#6fe4ff" stroke-width="7"'), txt('PROTOCOL', ['racing-sans-one', 400], 66, 496, 327, '#fff', {w: 440, skew: .12}),
    P(heart(500, 582, 2.72), 'fill="#0b0626" opacity=".6" transform="translate(0 22)"'),
    P(heart(500, 582, 2.72), `fill="${pink.url}" stroke="#ffd1e8" stroke-width="10"`), P('M208 510Q214 404 316 390', sk('#fff', 18, 'opacity=".75"')),
    R(398, 552, 204, 110, 'fill="#1c0b45" stroke="#ffb3da" stroke-width="7"', 18), pix, ...[455, 500, 545].map(x => P(heart(x, 521, .17), 'fill="#ff2d55"')),
    ...[298, 702].map(x => C(x, 560, 84, `fill="${dial.url}" stroke="#ffe6f3" stroke-width="10"`) + C(x, 560, 52, sk('#a80a5e', 6)) + C(x, 560, 28, sk('#a80a5e', 6)) + C(x, 560, 8, 'fill="#fff"')),
    P('M482 724V702Q482 680 504 680T526 702', sk('#e8ecf8', 10)), R(466, 722, 68, 52, 'fill="#e8ecf8"', 8), C(500, 744, 8, 'fill="#1c0b45"'), R(496, 746, 8, 16, 'fill="#1c0b45"'),
    P('M590 724Q652 760 640 800', sk('#e8ecf8', 14, 'stroke-dasharray="7 12"')), C(590, 722, 14, sk('#e8ecf8', 8)),
    P(heart(636, 852, .7), `fill="${pink.url}" stroke="#e8ecf8" stroke-width="9"`), P('M644 815l-30 40h20l-14 36l38 -48h-20l16 -28z', 'fill="#fff"'),
    txt('HEART LOCK', ['anton', 400], 62, 270, 934, '#fff', {w: 380}), txt('Access: one crush only.', ['space-grotesk', 700], 30, 746, 946, '#6fe4ff', {max: 380}),
    P(spark(98, 250, 36) + spark(906, 300, 26) + spark(110, 790, 22) + spark(890, 760, 32), 'fill="#6fe4ff"')])
}}

// ---- CHARMSTORM: every letter a different bead
const COL = ['#ff3d94', '#ffc41f', '#37cf5a', '#ff7a1f', '#8b4dff', '#2fa8ff', '#ff4f5e']
const bead = (x, y, r, col, kind) => C(x, y, r, `fill="${col}" stroke="#2a0f55" stroke-width="6"`) + (kind === 1 ? dots(16, x | 0, x - r * .65, y - r * .65, r * 1.3, r * 1.3, 3, 8, 'fill="#fff" opacity=".85"') : kind === 2 ? P(`M${x - r} ${y}Q${x} ${y + r * .5} ${x + r} ${y}`, sk('#fff', 8, 'opacity=".7"')) : '') + E(x - r * .32, y - r * .45, r * .34, r * .2, 'fill="#fff" opacity=".8"')
D['charmstorm-letter-studio'] = {size: [1000, 667], draw(w, h) {
  const gold = rad(['#fff6c0', '#ffc21f', '#b56f00'], [.35, .3, .75])
  const t = 'Charmstorm'.split(''), F = ['titan-one', 400]
  const widths = t.map(c => type(c, {f: F, s: 140}).w), total = widths.reduce((a, b) => a + b, 0) + 9 * 6, k = 800 / total
  let pen = 100, letters = ''
  t.forEach((c, i) => { const l = type(c, {f: F, s: 140 * k, x: pen, y: 200 + (i % 2 ? 9 : -5) + (c === 'h' ? 0 : 0)}); letters += P(l.d, sk('#2a0f55', 26)) + P(l.d, sk('#fff', 14)) + P(l.d, `fill="${COL[i % 7]}"`) + dots(5, i + 4, l.x0 + 10, l.y0 + 14, l.w - 20, l.h - 28, 3, 6, 'fill="#fff" opacity=".9"'); pen += widths[i] * k + 6 * k })
  const studio = 'Studio'.split('').map((c, i) => { const x = 295 + i * 82, y = 312 + [0, 12, 18, 18, 12, 0][i]; return P(`M${x} ${y - 66}V${y - 34}`, sk('#2a0f55', 7)) + R(x - 36, y - 40, 72, 78, `fill="${['#fff8ea', COL[0], '#19b8a8', '#fff8ea', COL[4], COL[3]][i]}" stroke="#2a0f55" stroke-width="7"`, 24) + txt(c, F, 60, x, y + 20, i === 0 || i === 3 ? '#2a0f55' : '#fff') }).join('')
  const string = 'M40 470C180 570 340 488 500 508C660 528 820 578 960 456'
  return svg(w, h, [gold], [R(0, 0, w, h, 'fill="#7a2fd0"'), rays(500, 300, 28, 800, 'fill="#8b40e0"'),
    P('M50 130C40 30 240 40 400 46C600 20 960 10 960 160C990 330 940 420 800 414C640 390 620 430 460 426C300 420 80 450 50 340C20 270 60 220 50 130Z', 'fill="#17c3c0" stroke="#b4fff4" stroke-width="10"'),
    letters,
    P('M250 236Q500 300 750 236', sk('#ff3d94', 10)), studio,
    P(string, sk('#2a0f55', 20)), P(string, sk('#ff3d94', 10)),
    ...[[92, 500, 36, 1], [170, 524, 42, 2], [260, 522, 46, 1], [356, 508, 40, 0], [444, 508, 46, 2], [544, 514, 44, 1], [636, 530, 46, 0], [732, 538, 42, 2], [820, 528, 40, 1], [898, 500, 36, 2]].map(([x, y, r, q], i) => i % 4 === 3 ? bead(x, y, r, '#c9d2e8', 0) : bead(x, y, r, COL[(i + 1) % 7], q)),
    bead(924, 80, 48, gold.url, 1), P(spark(76, 70, 44) + spark(930, 380, 30) + spark(108, 392, 22), 'fill="#fff"'),
    txt('String it. Spell it. Flaunt it.', ['outfit', 800], 46, 500, 632, '#fff')])
}}

// ---- blinkcase: bubble chrome and a floating shaker charm
D['blinkcase-orbit-charm'] = {size: [600, 1000], draw(w, h) {
  const bg = lin(['#b99bff', '#4b2fa8', '#1a1054']), holo = lin(['#fdf6ff', '#ff9fe4', '#b98cff', '#7ff0ff', '#e4ffb0'], [0, 0, 1, .7]), planet = rad(['#ffe0f4', '#ff6fc4', '#a0208c'], [.35, .3, .75]), steel = lin(['#fff', '#9b97c0', '#eceaff'])
  const r = rng(21)
  const confetti = Array.from({length: 46}, () => { const x = 176 + r() * 248, y = 670 + r() * 90 - Math.abs(x - 300) * .35; return P(spark(Math.round(x), Math.round(y), 10 + Math.round(r() * 12), .28), `fill="${['#ffe45c', '#7ff0ff', '#ff6fc4', '#b6ff6a', '#fff'][r() * 5 | 0]}" stroke="#2a1570" stroke-width="2"`) }).join('')
  return svg(w, h, [bg, holo, planet, steel], [R(0, 0, w, h, `fill="${bg.url}"`),
    dots(70, 12, 0, 0, w, h, 2, 6, 'fill="#fff" opacity=".6"'),
    R(245, 34, 110, 30, 'fill="#8d8a94" stroke="#fff" stroke-width="5"', 15),
    E(300, 196, 262, 76, sk('#e8dcff', 7, 'transform="rotate(-9 300 196)"')),
    word('bk1', 'blinkcase', {f: ['sniglet', 800], x: 300, y: 234, w: 472, each: i => ({r: i % 2 ? 5 : -5})}, holo.url, [['#fff', 36], ['#1a1054', 23]], {shine: .5}),
    P(spark(84, 108, 30) + spark(522, 124, 40) + spark(498, 300, 18) + spark(92, 308, 16), 'fill="#fff"'),
    // clasp
    C(300, 346, 34, sk(steel.url, 14)), R(286, 376, 28, 46, `fill="${steel.url}" stroke="#2a1570" stroke-width="5"`, 12), C(300, 444, 30, sk('#eceaff', 11)),
    C(300, 634, 170, 'fill="#e9e2ff" fill-opacity=".2" stroke="#fff" stroke-width="12"'), C(300, 634, 148, sk('#9fe8ff', 4)),
    E(300, 596, 122, 34, sk('#fff', 10, 'transform="rotate(-18 300 596)"')),
    C(300, 596, 66, `fill="${planet.url}"`), P('M243 590Q300 624 360 582', sk('#ffd0ef', 8, 'opacity=".8"')),
    P('M185 612A122 34 0 0 0 415 576', sk('#fff', 10, 'transform="translate(2 6) rotate(-3 300 596)"')),
    confetti,
    P('M162 590Q180 508 256 482', sk('#fff', 14)), C(440, 690, 9, 'fill="#fff"'),
    txt('ORBIT CHARM', ['unbounded', 800], 52, 300, 888, '#fff', {w: 440}),
    txt('Gives your zipper a moon.', ['outfit', 700], 31, 300, 934, '#c7f6ff', {max: 420}),
    script('pli nomu tessa', 224, 972, 15, 'stroke="#ffb8e6"')])
}}
