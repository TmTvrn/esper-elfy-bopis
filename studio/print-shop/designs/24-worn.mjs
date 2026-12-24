import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, topo, halftone, dots, script, code, svg, rng} = K
const D = {}
export default D

const f = (n, w = 400, s = 'normal') => [n, w, s]
const S = (col, w, more = '') => `fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}`
const F = col => `fill="${col}"`
// lettering with stacked outlines: layers are [colour, width] from the outermost in; drop = [dx, dy, colour]
const word = (text, o, fill, layers = [], drop) => {
  const t = type(text, o), w0 = layers[0]?.[1] ?? 0
  return (drop ? P(t.d, `transform="translate(${drop[0]} ${drop[1]})" fill="${drop[2]}" stroke="${drop[2]}" stroke-width="${w0}" stroke-linejoin="round"`) : '') +
    layers.map(([c, w]) => P(t.d, S(c, w))).join('') + P(t.d, F(fill))
}
const at = (x, y, inner, r = 0, s = 1) => G(inner, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)
const clip = (id, d, inner) => `<clipPath id="${id}"><path d="${d}"/></clipPath>` + G(inner, `clip-path="url(#${id})"`)
const drop = (x, y, s, col) => P(`M${x} ${y - s * 1.7}C${x + s * .25} ${y - s} ${x + s} ${y - s * .45} ${x + s} ${y}A${s} ${s} 0 0 1 ${x - s} ${y}C${x - s} ${y - s * .45} ${x - s * .25} ${y - s} ${x} ${y - s * 1.7}Z`, F(col)) + P(`M${x - s * .55} ${y}Q${x - s * .5} ${y + s * .55} ${x} ${y + s * .65}`, S('#ffffff', s * .2))

// ---- BASEMENT UFO: a satin jacket, one huge back patch: a saucer squeezing up out of the cellar hatch
D['basement-ufo-star-jacket'] = {size: [600, 1000], draw(w, h) {
  const sat = lin(['#1c0a45', '#5b24b8', '#24105c', '#7a35d6', '#160836'], [0, 0, 1, .35])
  const beam = lin([['#c8ff3a', 0, .95], ['#c8ff3a', 1, .05]], [0, 1, 0, 0])
  const dome = rad(['#e8fffd', '#57e0ee', '#2467a8'], [.35, .3, .8])
  const hull = lin(['#f4f8ff', '#a9a2d8', '#4d3f8f'])
  const uf = lin(['#ffffff', '#ffb3f2', '#b14cf0', '#e8d3ff', '#7a2ad0'])
  const rib = y => R(0, y, w, 62, F('#b9f227')) + P(Array.from({length: 30}, (_, i) => `M${i * 21 + 6} ${y}v62`).join(''), S('#1c0a45', 6))
  const patch = 'M300 170C470 170 556 232 556 320V690C556 800 440 850 300 888C160 850 44 800 44 690V320C44 232 130 170 300 170Z'
  return svg(w, h, [sat, beam, dome, hull, uf], [R(0, 0, w, h, F(sat.url)),
    P('M70 0Q40 300 90 560T60 1000M530 0Q565 330 505 600T545 1000', S('#c9a6ff', 18, 'opacity=".3"')),
    // collar and hem
    P('M170 0Q300 190 430 0Z', F('#0c0522')), P('M160 0Q300 205 440 0', S('#b9f227', 38)), P('M160 0Q300 205 440 0', S('#1c0a45', 38, 'stroke-dasharray="6 16" style="stroke-linecap:butt"')),
    rib(938),
    P(patch, F('#0d0726')), P(patch, S('#b9f227', 18)), P(patch, S('#1c0a45', 4, 'stroke-dasharray="14 9"')),
    clip('bufo-p', patch, [dots(90, 7, 50, 180, 500, 640, 1, 4, F('#b9a7ff')),
      P('M190 620L120 790H480L410 620Z', F(beam.url)),
      // the hatch in the floor, doors thrown open
      E(300, 792, 186, 44, F('#05020f')), E(300, 792, 186, 44, S('#8d6bd8', 9)),
      P('M114 792L58 716L92 694L160 766ZM486 792L542 716L508 694L440 766Z', F('#6b47ad')),
      E(300, 792, 120, 24, F('#c8ff3a'))]),
    // saucer
    at(300, 578, [P('M-112 -22C-108 -150 108 -150 112 -22Z', F(dome.url)),
      // the pilot: a three-eyed something
      P('M-42 -22C-52 -96 52 -96 42 -22Z', F('#ff6fd0')), C(-22, -62, 11, F('#fff')), C(0, -78, 11, F('#fff')), C(22, -62, 11, F('#fff')), C(-20, -61, 5, F('#1c0a45')), C(2, -77, 5, F('#1c0a45')), C(20, -61, 5, F('#1c0a45')), P('M-14 -42Q0 -32 14 -42', S('#1c0a45', 5)),
      P('M-84 -62Q-70 -104 -30 -118', S('#fff', 9)),
      E(0, 8, 232, 58, F(hull.url)), E(0, -12, 140, 26, F('#2a1a66')), E(0, -20, 116, 18, F(dome.url)),
      [-180, -105, -22, 62, 142].map((x, i) => E(x + 20, 30 - Math.abs(x + 20) * .05, 22, 13, F(i % 2 ? '#ff4fc0' : '#c8ff3a'))).join('')], -6),
    word('Basement', {f: f('shrikhand'), w: 446, x: 300, y: 298, a: .5, warp: W.arch(22)}, '#c8ff3a', [['#0d0726', 22]], [0, 9, '#2f8c1d']),
    word('UFO', {f: f('dela-gothic-one'), w: 392, h: 114, x: 300, y: 438, a: .5}, uf.url, [['#fff', 18], ['#2a0d63', 9]], [0, 10, '#05020f']),
    P([[80, 500, 30], [526, 470, 24], [96, 690, 18], [506, 660, 30]].map(([x, y, r]) => spark(x, y, r)).join(''), F('#fff')),
    R(108, 868, 384, 62, F('#c8ff3a'), 31),
    T('STAR JACKET', {f: f('unbounded', 800), w: 326, x: 300, y: 911, a: .5}, F('#1c0a45')),
    script('under the stairs', 222, 148, 20, 'stroke="#c8ff3a"'),
  ])
}}

// ---- CLOUDBERRY RAIN: a sea-glass rain cape, candy bubble letters, one giant berry that rains
D['cloudberry-rain-loop-cape'] = {size: [545, 1000], draw(w, h) {
  const bg = lin(['#d9fbf6', '#47cfc6', '#0d7f93'])
  const amber = rad(['#fff2a6', '#ffb21e', '#e4540d'], [.34, .3, .75])
  const sky = lin(['#3b62e8', '#1a2a8c'])
  const word2 = (t, y, width, cols) => { const n = t.length
    const a = type(t, {f: f('bagel-fat-one'), w: width, x: 272, y, a: .5, warp: W.arch(20)})
    // one path per letter so each takes its own colour
    let pen = 272 - width / 2
    const widths = [...t].map(c => type(c === ' ' ? 'i' : c, {f: f('bagel-fat-one'), s: 100}).w + 6), tot = widths.reduce((p, q) => p + q, 0)
    const letters = [...t].map((c, i) => { const lw = widths[i] / tot * width, cx = pen + lw / 2, u = (cx - 272) / (width / 2); pen += lw
      return word(c, {f: f('bagel-fat-one'), w: lw - 4, x: cx, y: y + 20 * u * u, a: .5}, cols[i % cols.length], [['#fff', 17]], [0, 7, '#0b4a68']) })
    return letters.join('') }
  const berry = [[-92, 12, 66], [92, 12, 66], [-58, -66, 66], [58, -66, 66], [0, -106, 62], [-52, 66, 68], [52, 66, 68], [0, -20, 76]]
  return svg(w, h, [bg, amber, sky], [R(0, 0, w, h, F(bg.url)),
    P(Array.from({length: 46}, (_, i) => { const r = rng(i + 3); return `M${r() * 600 | 0} ${r() * 1000 | 0}l-12 46` }).join(''), S('#fff', 5, 'opacity=".55"')),
    // the hang loop and hood seam
    P('M222 74C200 -6 345 -6 323 74', S('#ffcf1f', 20)),
    P('M40 0L272 190L505 0', S('#ffcf1f', 22)), P('M40 0L272 190L505 0', S('#c47a00', 3, 'stroke-dasharray="11 9"')),
    P('M-10 935Q68 1000 140 945Q210 1005 272 948Q340 1005 405 945Q480 1000 560 935V1010H-10Z', F('#ffcf1f')),
    C(232, 190, 11, F('#ffcf1f')), C(313, 190, 11, F('#ffcf1f')), P('M232 190q-14 50 0 74M313 190q14 50 0 74', S('#ffcf1f', 8)),
    word2('Cloud', 252, 420, ['#ff3f74', '#ff8a12', '#f2b500', '#16a85a', '#2a6cf0']),
    word2('berry', 368, 420, ['#8b37d8', '#ff3f74', '#ff8a12', '#16a85a', '#2a6cf0']),
    // the big patch: a cloudberry raincloud
    at(272, 572, [berry.map(([x, y, r]) => C(x, y, r + 14, F('#fff'))).join(''), berry.map(([x, y, r]) => C(x, y, r, F(amber.url)) + C(x - r * .34, y - r * .36, r * .17, F('#fff'))).join(''),
      P('M-10 -168q-6 -42 -44 -46q10 40 44 46q8 -52 56 -46q-12 40 -56 46', F('#1c8a55')),
      C(-32, -10, 12, F('#4a1604')), C(32, -10, 12, F('#4a1604')), P('M-24 22Q0 46 24 22', S('#4a1604', 9)), C(-28, -15, 4, F('#fff')), C(36, -15, 4, F('#fff'))]),
    drop(108, 735, 24, '#2a6cf0'), drop(190, 772, 22, '#1747c9'), drop(356, 772, 24, '#2a6cf0'), drop(440, 732, 22, '#1747c9'), drop(272, 786, 23, '#1747c9'),
    word('RAIN', {f: f('bagel-fat-one'), w: 340, x: 272, y: 909, a: .5}, '#fff', [['#0b4a68', 20]], [0, 8, '#0b4a68']),
    R(130, 924, 285, 46, F('#0b4a68'), 23), T('LOOP CAPE', {f: f('outfit', 800), w: 230, x: 272, y: 956, a: .5, t: .08}, F('#fff')),
  ])
}}

// ---- RAVINE CLUB: canyon strata, a river stitched down the pack, rope lettering
D['ravine-club-trail-pack'] = {size: [778, 1000], draw(w, h) {
  const navy = '#0f2240', cream = '#ffe7bd'
  const water = lin(['#9ff1f2', '#20b2c9', '#0b6e9a'])
  const strata = (y, col, seed) => { const r = rng(seed); const pts = Array.from({length: 9}, (_, i) => [i * 100 - 10, y + (r() - .5) * 70]); return P(curve(pts, false) + `L800 1010L-10 1010Z`, F(col)) + P(curve(pts.map(([a, b]) => [a, b + 17]), false), S(cream, 4, 'stroke-dasharray="14 12" opacity=".7"')) }
  const pack = 'M389 312C590 312 690 420 700 600L712 900Q712 960 640 968H138Q66 960 66 900L78 600C88 420 188 312 389 312Z'
  const river = 'M352 312C330 420 520 440 470 540C420 630 240 610 250 720C258 800 470 800 440 880C420 930 340 930 350 1000L530 1000C520 940 580 930 575 850C560 750 360 780 355 715C350 660 560 670 575 545C590 440 400 410 420 312Z'
  return svg(w, h, [water], [R(0, 0, w, h, F(navy)), topo(389, 560, 640, 17, 5, S('#2a4a78', 5)),
    P('M300 325C290 235 488 235 478 325', S('#6e3410', 30)),
    clip('ravine-b', pack, [R(0, 0, w, h, F('#f7901e')), strata(470, '#e4641a', 2), strata(600, '#c94716', 4), strata(730, '#9e2f16', 9), strata(850, '#6d2119', 12),
      P(river, F(water.url)), P(river, S(cream, 12)), P('M386 340C380 420 500 450 478 540M320 640C270 700 330 745 420 768M490 860C495 920 440 940 440 990', S('#e9ffff', 9, 'stroke-dasharray="40 30"'))]),
    P(pack, S('#431608', 18)), P('M104 590C120 450 220 346 389 346S658 450 674 590', S('#3a2b12', 26)), P('M104 590C120 450 220 346 389 346S658 450 674 590', S('#ffd35a', 9, 'stroke-dasharray="8 9"')),
    R(636, 560, 32, 90, F('#ffd35a'), 12),
    word('Ravine', {f: f('shrikhand'), w: 640, x: 389, y: 180, a: .5, warp: W.flag(12, 1)}, '#ff9a2e', [[cream, 30], ['#5a1d08', 14]], [0, 12, '#050d1c']),
    word('CLUB', {f: f('titan-one'), w: 290, x: 389, y: 279, a: .5, t: .06}, '#ffd35a', [['#07162e', 24]], [0, 6, '#050d1c']),
    R(104, 816, 570, 116, F(navy), 22), R(114, 826, 550, 96, S(cream, 4, 'stroke-dasharray="12 9"'), 16),
    T('CANYON DAYPACK', {f: f('big-shoulders-display', 900), w: 520, x: 389, y: 898, a: .5}, F(cream)),
    R(170, 940, 438, 38, F('#431608'), 19), T('snacks travel downstream.', {f: f('outfit', 700), w: 390, x: 389, y: 966, a: .5}, F(cream)),
  ])
}}

// ---- ZIPZAP: the camp that unzips; a stitched felt play-map
D['zipzap-camp-goods-foldout'] = {size: [1000, 667], draw(w, h) {
  const stitch = (d, col, sw = 6) => P(d, S(col, sw, 'stroke-dasharray="13 11"'))
  const map = 'M52 236Q280 210 500 250Q720 210 948 236L962 592Q730 566 500 604Q270 566 38 592Z'
  const cols = ['#ff8b1f', '#ffc61a', '#8ed12e', '#27c4e0', '#ff8b1f', '#ffc61a']
  let pen = 190
  const letters = [...'ZipZap'].map((c, i) => { const lw = [118, 52, 108, 118, 112, 108][i], x = pen + lw / 2; pen += lw + 2
    return word(c, {f: f('titan-one'), s: 158, x, y: 146, a: .5}, cols[i], [['#fff5dc', 26], ['#202b12', 8]], [0, 9, '#141a0b']) }).join('')
  return svg(w, h, [], [R(0, 0, w, h, F('#4d5b22')), halftone(0, 0, w, h, 16, () => .16, F('#3d4a19')),
    P(map, `fill="#14120c" opacity=".4" transform="translate(0 16)"`), P(map, F('#233f66')), P(map, S('#c9d2dc', 16)), P(map, S('#202b12', 12, 'stroke-dasharray="4 10" style="stroke-linecap:butt"')),
    P('M500 254V596', S('#132640', 8)),
    // a ringed moon, sparkles, a pond and grass tufts stitched on
    C(590, 310, 30, F('#fff0c9')), E(590, 312, 52, 12, S('#27c4e0', 7, 'transform="rotate(-18 590 312)"')),
    P([[120, 285, 16], [470, 300, 11], [545, 395, 9], [915, 300, 14], [450, 545, 10]].map(([x, y, r]) => spark(x, y, r)).join(''), F('#fff5dc')),
    P([[265, 432], [456, 462], [560, 560], [905, 520], [762, 372]].map(([x, y]) => `M${x - 22} ${y - 26}L${x - 8} ${y}L${x} ${y - 36}L${x + 8} ${y}L${x + 22} ${y - 26}`).join(''), S('#8ed12e', 9)),
    // one path
    P('M262 532C390 590 450 420 570 450S720 560 776 500', S('#132640', 30)), stitch('M262 532C390 590 450 420 570 450S720 560 776 500', '#ffc61a', 14),
    // tent with somebody home
    at(275, 420, [P('M-190 95Q-90 -180 45 -142Q150 -100 196 95Z', F('#ff7a1a')), P('M45 -142Q150 -100 196 95L64 95Z', F('#d6520d')), P('M-92 95Q-52 -52 20 -84Q56 -30 68 95Z', F('#1d0c04')),
      stitch('M-168 86Q-82 -158 40 -124', '#fff0c9', 9), [[-30, 30, 27], [30, 30, 27]].map(([x, y, r]) => C(x, y, r, F('#b9f23a')) + C(x + 4, y + 3, r * .5, F('#141a0b')) + C(x - 3, y - 6, r * .2, F('#fff'))).join(''),
      P('M20 -84Q-30 0 -48 95H-92Q-52 -52 20 -84Z', F('#fff0c9'))]),
    // sleeping roll
    at(520, 520, [R(-112, -54, 224, 108, F('#e4491c'), 54), E(-62, 0, 48, 54, F('#ff9a55')), P('M-62 0a9 10 0 1 1 14 8a22 25 0 1 1 -36 -18a35 38 0 1 1 56 30', S('#8a2408', 9)), R(10, -58, 22, 116, F('#27c4e0'), 8), R(62, -58, 22, 116, F('#27c4e0'), 8)], -8),
    // one odd plant: a coil-stalked bulb tree with eyes on nothing, just fat lantern pods
    at(790, 500, [E(0, 58, 112, 22, F('#7ea026')),
      P('M0 56C10 -10 -70 -30 -54 -90M4 20C50 0 80 -40 66 -100M-2 -10C0 -90 40 -130 8 -180', S('#8ed12e', 20)),
      [[-56, -112, 42, '#ff5a9a'], [72, -122, 36, '#ffc61a'], [6, -196, 50, '#27c4e0']].map(([x, y, r, c]) => C(x, y, r, F(c)) + C(x, y, r, S('#fff5dc', 8)) + P(`M${x - r * .5} ${y + r * .15}Q${x} ${y + r * .7} ${x + r * .5} ${y + r * .15}`, S('#132640', 7)) + C(x - r * .25, y - r * .35, r * .17, F('#fff5dc'))).join('')]),
    P([[520, 320, 26], [640, 385, 15], [110, 290, 18]].map(([x, y, r]) => spark(x, y, r)).join(''), F('#fff5dc')),
    // zip pull
    at(955, 590, [R(-12, -6, 24, 30, F('#f3c45a'), 6), P('M0 18q30 20 6 46', S('#ff7a1a', 12))], -20),
    letters,
    R(388, 190, 224, 58, F('#fff5dc'), 29), R(388, 190, 224, 58, S('#202b12', 7), 29), T('CAMP', {f: f('titan-one'), w: 150, x: 500, y: 232, a: .5, t: .12}, F('#233f66')),
    T('unzip a whole weekend.', {f: f('sniglet', 800), w: 540, x: 500, y: 646, a: .5}, F('#fff5dc')),
    script('camp goods', 796, 205, 22, 'stroke="#ffc61a"'),
  ])
}}

// ---- BUNKER BOY: riveted field gear, a beacon that shouts
D['bunker-boy-trail-beacon'] = {size: [667, 1000], draw(w, h) {
  const ol = lin(['#7d8a4a', '#4b5528', '#2c3317'], [0, 0, 1, 1]), steel = lin(['#eef2ef', '#8d9692', '#4a524f'], [0, 0, 1, 0])
  const orange = '#f4671b', cream = '#f7ead0', ink = '#1b2014'
  const rivet = (x, y) => C(x, y, 12, F('#c9c2a4')) + P(`M${x - 6} ${y + 6}L${x + 6} ${y - 6}`, S(ink, 4))
  const lens = rad(['#f4ffe0', '#7dff5a', '#127a2a'], [.4, .35, .7])
  return svg(w, h, [ol, steel, lens], [R(0, 0, w, h, F('#cdbb92')),
    P('M0 0H667V318L0 392Z', F(ink)), P('M0 392L667 318V352L0 426Z', F(orange)), P('M0 434L667 360V378L0 452Z', F('#2467a8')),
    R(258, 26, 150, 30, F('#cdbb92'), 15),
    word('BUNKER', {f: f('big-shoulders-display', 900), w: 540, h: 140, x: 333, y: 214, a: .5}, cream, [['#000', 18]], [0, 9, '#000']),
    R(156, 230, 355, 112, F(orange), 16), R(156, 230, 355, 112, S(cream, 7), 16),
    word('BOY', {f: f('big-shoulders-display', 900), w: 250, h: 84, x: 333, y: 328, a: .5, t: .1}, ink), rivet(184, 286), rivet(483, 286), rivet(46, 46), rivet(621, 46),
    // signal rings
    [128, 190, 254].map((r, i) => P(`M${333 - r * .9} ${560 - r * .44}A${r} ${r} 0 0 0 ${333 - r * .9} ${560 + r * .44}M${333 + r * .9} ${560 - r * .44}A${r} ${r} 0 0 1 ${333 + r * .9} ${560 + r * .44}`, S(i % 2 ? '#2467a8' : orange, 18 - i * 3))).join(''),
    // carabiner and body
    P('M290 500V440Q290 400 333 400T376 440V500', S(steel.url, 28)), P('M290 458V486', S(orange, 34)),
    P('M250 486H416L450 520V792L416 828H250L216 792V520Z', F(ol.url)), P('M250 486H416L450 520V792L416 828H250L216 792V520Z', S(ink, 13)),
    P('M232 530V782', S('#a5b36a', 9)),
    C(333, 586, 74, F(ink)), C(333, 586, 58, F(lens.url)), P('M296 572Q308 546 336 540', S('#fff', 10)),
    R(262, 684, 142, 104, F(ink), 14), P('M284 736H302L318 704L342 772L358 736H382', S('#8dff5a', 10)),
    R(448, 590, 30, 120, F(orange), 9), R(188, 590, 30, 120, F('#2467a8'), 9),
    rivet(250, 520), rivet(416, 520),
    R(34, 852, 599, 112, F(ink), 18), T('CLIP-ON BEACON', {f: f('big-shoulders-display', 900), w: 535, x: 333, y: 918, a: .5}, F(cream)),
    T('found, whether you like it or not.', {f: f('space-grotesk', 700), w: 480, x: 333, y: 948, a: .5}, F('#ffb27d')),
    script('field issue', 510, 834, 19, 'stroke="#1b2014"'),
  ])
}}

// ---- NIGHTCRAWLER CLUB: dripping script, a lamp beam that finds a neighbour
D['nightcrawler-field-lamp'] = {size: [635, 1000], draw(w, h) {
  const bg = lin(['#35106a', '#190635', '#0c031d']), beam = lin([['#f4ff8a', 0, .95], ['#d4ff3a', .45, .5], ['#b8f21c', 1, 0]], [180, 730, 620, 440], 'gradientUnits="userSpaceOnUse"')
  const body = lin(['#e0b3ff', '#8a35d6', '#3a0c70'], [0, 0, 1, 0]), lime = '#c6fb1f'
  const drips = [[110, 296, 34], [208, 306, 22], [455, 298, 44], [545, 278, 22]]
  return svg(w, h, [bg, beam, body], [R(0, 0, w, h, F(bg.url)), dots(70, 11, 20, 20, 595, 640, 1, 4, F('#c9a6ff')),
    R(240, 22, 156, 30, F('#000'), 15),
    drips.map(([x, y, l]) => P(`M${x} ${y - 40}v${l + 30}`, S(lime, 17)) + C(x, y + l, 13, F(lime))).join(''),
    word('Night', {f: f('pacifico'), w: 390, x: 300, y: 192, a: .5}, '#b96cff', [[lime, 30], ['#1a0536', 15]], [0, 10, '#000']),
    word('crawler', {f: f('pacifico'), w: 525, x: 325, y: 304, a: .5}, '#d8a8ff', [[lime, 30], ['#1a0536', 15]], [0, 10, '#000']),
    at(318, 392, [R(-112, -38, 224, 70, F('#5d2a16'), 14), R(-112, -38, 224, 70, S(lime, 6), 14), word('CLUB', {f: f('bowlby-one'), w: 160, x: 0, y: 18, a: .5}, lime)], -4),
    // the beam: from the lens, widening, fading to nothing
    [[1, .5], [.62, .7], [.3, .9]].map(([k]) => P(`M188 690Q${330 - 150 * k} ${560 - 170 * k} ${560 - 120 * k} ${430 - 150 * k}L${700} ${430 - 150 * k}V${660 + 170 * k}Q${470} ${700 + 110 * k} 262 752Z`, F(beam.url) + ' opacity=".5"')).join(''),
    // more of them, waiting outside the beam
    [[70, 470, 13], [92, 578, 9], [556, 735, 14], [376, 800, 8]].map(([x, y, r]) => [-1, 1, 3].map(k => C(x + k * r * 1.1, y - (k === 1 ? r : 0), r * .8, F(lime)) + C(x + k * r * 1.1, y - (k === 1 ? r : 0), r * .35, F('#10022a'))).join('')).join(''),
    [[268, 706, 15], [318, 668, 19], [352, 624, 14]].map(([x, y, r]) => E(x, y, r, r * .55, S(lime, 6)) + E(x + r * 1.7, y + r * .3, r, r * .55, S(lime, 6))).join(''),
    // the neighbour: a long crawler in an S, nine plates, legs like hooks, lit from the lamp side
    (() => {
      const spine = [[566, 800], [604, 742], [590, 676], [528, 650], [456, 668], [394, 652], [368, 596], [392, 536], [450, 512]]
      const rim = '#eaff6a', skin = ['#7b2fd0', '#8c3ade']
      const legs = spine.slice(0, 8).map(([x, y], i) => { const [nx, ny] = spine[i + 1], dx = nx - x, dy = ny - y, l = Math.hypot(dx, dy), ux = -dy / l, uy = dx / l, r = 25 + i * 3.4
        return [1, -1].map(k => { const d = `M${x + ux * k * r * .6} ${y + uy * k * r * .6}Q${x + ux * k * (r + 34)} ${y + uy * k * (r + 34)} ${x + ux * k * (r + 30) - dx / l * 26} ${y + uy * k * (r + 30) - dy / l * 26}`; return P(d, S('#12022a', 19)) + P(d, S('#a95cf5', 9)) }).join('') }).join('')
      const body = spine.slice(0, 8).map(([x, y], i) => { const r = 25 + i * 3.4
        return C(x, y, r + 6, F('#12022a')) + C(x, y, r, F(skin[i % 2])) + P(`M${x - r * .86} ${y + r * .3}A${r * .9} ${r * .9} 0 0 1 ${x + r * .1} ${y - r * .9}`, S(rim, 8)) + C(x + r * .12, y - r * .05, r * .27, F('#d8ff2e')) + C(x + r * .06, y - r * .12, r * .09, F('#fff')) + C(x + r * .45, y + r * .45, r * .11, F('#d8ff2e')) }).join('')
      const [hx, hy] = [468, 505]
      const head = [P(`M${hx - 30} ${hy - 58}q-40 -52 -82 -30M${hx + 32} ${hy - 62}q20 -62 82 -48`, S('#12022a', 20)), P(`M${hx - 30} ${hy - 58}q-40 -52 -82 -30M${hx + 32} ${hy - 62}q20 -62 82 -48`, S('#a95cf5', 10)), C(hx - 112, hy - 88, 14, F('#d8ff2e')), C(hx + 114, hy - 110, 14, F('#d8ff2e')),
        E(hx, hy, 92, 76, F('#12022a')), E(hx, hy, 85, 69, F('#9443e6')), P(`M${hx - 76} ${hy + 22}C${hx - 80} ${hy - 50} ${hx - 20} ${hy - 70} ${hx + 34} ${hy - 58}`, S(rim, 9)),
        [[-42, -14, 26], [18, -22, 31], [62, 2, 17], [-64, 22, 13], [-14, -56, 11]].map(([x, y, r]) => C(hx + x, hy + y, r + 5, F('#12022a')) + C(hx + x, hy + y, r, F('#fbffd6')) + C(hx + x - r * .14, hy + y + r * .14, r * .52, F('#12022a')) + C(hx + x - r * .34, hy + y - r * .14, r * .2, F('#fff'))).join(''),
        P(`M${hx - 36} ${hy + 34}Q${hx - 4} ${hy + 60} ${hx + 36} ${hy + 30}`, S('#12022a', 8)), P(`M${hx - 30} ${hy + 40}l8 20l10 -13M${hx + 30} ${hy + 36}l-5 21l-11 -12`, `fill="#fff"`)].join('')
      return legs + body + head
    })(),
    // lamp
    at(175, 735, [R(-62, -30, 124, 205, F(body), 22), P('M-96 -96H96L62 -16H-62Z', F(body.url)), E(0, -96, 96, 30, F('#3a0c70')), E(0, -96, 74, 20, F('#f6ffb0')),
      R(-62, -30, 124, 205, F(body.url), 22), P('M-96 -96H96L62 -16H-62Z', F(body.url)), E(0, -96, 96, 30, F('#3a0c70')), E(0, -96, 74, 20, F('#f6ffb0')),
      R(-19, 30, 38, 72, F(lime), 19), P('M-62 135H62M-62 155H62', S('#2a0b4d', 8))], 36),
    P('M0 912Q90 858 190 896Q300 850 400 894Q520 850 635 900V1000H0Z', F('#4f7d12')), dots(120, 4, 0, 892, 635, 70, 3, 10, F('#8cc41c')),
    R(38, 872, 559, 92, F('#10022a'), 46), R(38, 872, 559, 92, S(lime, 7), 46),
    T('AFTER-DARK LAMP', {f: f('bowlby-one'), w: 490, x: 317, y: 930, a: .5}, F('#fff')),
    T('they were there all along.', {f: f('sniglet', 800), w: 330, x: 418, y: 856, a: .5}, F(lime)),
  ])
}}

// ---- GLOWCLIP: two cells, one lit, hard diagonal
D['chargepoint-duo'] = {size: [692, 1000], draw(w, h) {
  const dk = '#06231f', lime = '#8dff1f'
  const shell = lin(['#d7dee0', '#6d777c', '#2a3135'], [0, 0, 1, .4]), glow = rad([['#8dff1f', 0, .75], ['#8dff1f', 1, 0]])
  const body = 'M-92 -190Q-92 -232 -50 -232H50Q92 -232 92 -190V180L60 222H-60L-92 180Z'
  const cell = (x, lit) => at(x, 560, [P(body, `fill="#000" opacity=".45" transform="translate(16 20)"`), P(body, F(shell.url)), P(body, S('#0b0f10', 10)),
    R(-68, -204, 136, 362, F('#10161a'), 40),
    lit ? [
      // lamp cell: a fat lens throwing light
      C(0, -108, 100, F(glow.url)), rays(0, -108, 14, 118, 'fill="#eaffd0" opacity=".3"', .35),
      C(0, -108, 66, F('#c9d2d6')), C(0, -108, 54, F('#16420a')), C(0, -108, 44, F('#8dff1f')), C(0, -108, 25, F('#e8ffc4')), C(0, -108, 11, F('#fff')),
      P('M-30 -128Q-18 -146 6 -148', S('#fff', 7)),
      // the light ladder
      [0, 1, 2].map(i => R(-42 + i * 6, -14 + i * 38, 84 - i * 12, 20, F('#8dff1f'), 10)).join(''), C(0, 124, 17, S('#8dff1f', 7)), P('M0 100V118', S('#8dff1f', 7)),
    ].join('') : [
      // charge cell: a battery filling up, with the bolt across it
      R(-22, -188, 44, 24, F('#c9d2d6'), 6), R(-50, -168, 100, 300, F('#0b0f10'), 20), R(-50, -168, 100, 300, S('#c9d2d6', 8), 20),
      [0, 1, 2, 3].map(i => R(-35, 66 - i * 58, 70, 46, F(i === 3 ? '#24510f' : '#8dff1f'), 8) + (i < 3 ? R(-27, 72 - i * 58, 54, 8, F('#e8ffc4'), 4) : '')).join(''),
      E(0, -10, 96, 132, F(glow.url) + ' opacity=".7"'),
      P('M26 -126L-52 14H-6L-28 112L56 -38H8L40 -126Z', `fill="#ffe13a" stroke="#0b0f10" stroke-width="12" stroke-linejoin="round"`), P('M18 -108L-24 -14', S('#fff', 8)),
    ].join(''),
    R(-44, 172, 88, 30, F('#0b0f10'), 8), P('M-24 179V195M0 179V195M24 179V195', S('#ffcf3a', 8))])
  return svg(w, h, [shell, glow], [R(0, 0, w, h, F(dk)), P('M0 700L692 270V430L0 860Z', F(lime)), P('M0 885L692 455V485L0 915Z', F(lime)),
    R(270, 26, 152, 30, F('#000'), 15), E(346, 540, 340, 300, F(glow.url)),
    word('GlowClip', {f: f('racing-sans-one'), w: 590, x: 346, y: 205, a: .5}, '#fff', [['#000', 16]], [8, 9, lime]),
    T('two cells. zero excuses.', {f: f('space-grotesk', 500), w: 420, x: 346, y: 270, a: .5}, F('#c8ffd9')),
    cell(232, true), cell(462, false),
    P('M140 372Q116 380 118 440', S('#fff', 9, 'opacity=".7"')),
    R(0, 830, w, 170, F(dk)), R(0, 830, w, 9, F(lime)),
    T('POWER DUO', {f: f('syncopate', 700), w: 590, x: 346, y: 925, a: .5}, F('#fff')),
    script('one lit one waiting', 200, 964, 19, `stroke="${lime}"`),
  ])
}}

// ---- WINGMAN: two alien flyers, chrome script with swept wings
D['wingman-pilot-duo'] = {size: [1000, 952], draw(w, h) {
  const sky = lin(['#0b1650', '#2547b8', '#ff8a2a'], [0, 0, 0, 1]), chrome = lin(['#ffffff', '#cfe0f5', '#7d93bd', '#ffffff', '#aebbd8'])
  const ink = '#0a1030', or = '#ff8416'
  const eye = (x, y, r) => C(x, y, r, F('#fff3b8')) + C(x + r * .1, y + r * .12, r * .52, F(ink)) + C(x - r * .2, y - r * .2, r * .2, F('#fff'))
  const goggle = (x, y) => C(x, y, 42, F('#b96b25')) + C(x, y, 28, F('#5a2710')) + P(`M${x - 17} ${y - 5}Q${x - 10} ${y - 19} ${x + 5} ${y - 18}`, S('#ffd9a0', 8))
  const wing = s => at(500, 622, G([[0, 0, 468], [34, 40, 416], [68, 72, 356]].map(([y, a, L]) => P(`M250 ${y - 30}Q${L - 70} ${y - 48} ${L + 6} ${y - 116 + a * .2}Q${L - 30} ${y - 8} 250 ${y + 6}Z`, `fill="${chrome.url}" stroke="${ink}" stroke-width="10" stroke-linejoin="round"`)).join(''), `transform="scale(${s} 1)"`))
  return svg(w, h, [sky, chrome], [R(0, 0, w, h, F(sky.url)), rays(500, 500, 30, 800, 'fill="#fff" opacity=".09"'),
    P('M-20 190l190 -40M820 110l200 -44M-20 260l110 -22M880 180l150 -32', S('#fff', 11, 'opacity=".7"')),
    // pilot one: long neck, flat head, three eyes
    P('M300 700C270 560 360 500 320 330L398 320C450 500 390 580 450 700Z', F('#f4d9a8')), P('M322 390Q360 404 402 388M330 440Q372 456 416 436M322 492Q362 508 410 492', S('#c4452c', 16)),
    P('M188 270Q200 190 350 182T512 262Q500 340 352 344T188 270Z', F('#ffe7bd')), P('M188 270Q200 190 350 182T512 262Q500 340 352 344T188 270Z', S(ink, 11)),
    eye(262, 272, 37), eye(350, 282, 43), eye(438, 272, 37), P('M318 325Q354 342 396 322', S(ink, 9)),
    goggle(255, 176), goggle(350, 160), goggle(445, 176),
    // pilot two: hooded, wedge face, grinning, one claw up
    P('M526 700C500 420 560 190 690 150C826 186 862 430 842 700Z', F('#1a2246')), P('M526 700C500 420 560 190 690 150C826 186 862 430 842 700Z', S(or, 12)),
    E(690, 372, 126, 140, F('#050818')), P('M584 310Q690 274 800 310Q760 440 692 498Q620 440 584 310Z', F('#3fc4ff')),
    P('M628 352q24 -30 48 0M712 352q24 -30 48 0', S(ink, 13)), P('M636 394Q692 476 750 394Z', F(ink)), P('M668 428Q692 410 718 428Q694 462 668 428Z', F('#ff5a7a')),
    P('M604 250Q690 200 778 250', S('#c7d4ef', 18)),
    P('M830 600Q900 560 896 470', S('#1a2246', 58)), P('M896 478L858 378M898 472L904 360M900 478L950 386', S('#8fdcff', 30)), C(896, 478, 34, F('#8fdcff')),
    wing(1), wing(-1),
    word('Wingman', {f: f('oleo-script', 700), w: 816, x: 500, y: 755, a: .5, warp: W.arch(-20)}, chrome.url, [['#fff', 46], ['#1f4bd0', 30], [ink, 11]], [0, 20, ink]),
    R(232, 814, 536, 76, F(or), 38), R(232, 814, 536, 76, S(ink, 8), 38),
    T('PILOT DUO', {f: f('racing-sans-one'), w: 410, x: 500, y: 872, a: .5}, F(ink)),
    T('one flies. one takes the credit.', {f: f('outfit', 700), w: 480, x: 500, y: 928, a: .5}, F(ink)),
    script('wingman', 60, 90, 30, 'stroke="#ffd9a0"'),
  ])
}}

// ---- POD GUARD: a brass-shelled, four-eyed sentry on seed duty
D['spartan-pod-guard'] = {size: [789, 1000], draw(w, h) {
  const bg = lin(['#1f5a46', '#0e2f27']), brass = rad(['#fff0b8', '#d79a3a', '#7a4612'], [.36, .3, .8])
  const ink = '#1e1206', cream = '#ffedc0', red = '#c6382a', mint = '#9cf06a'
  const thorns = Array.from({length: 13}, (_, i) => { const a = Math.PI * (1.02 + i / 12 * .96), c = Math.cos(a), s = Math.sin(a), p = (r, da) => [394 + r * Math.cos(a + da), 462 + r * Math.sin(a + da)]; return P(poly([p(300, -.11), p(372, .09), p(300, .11)]), `fill="${i % 2 ? red : '#e0672f'}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"`) }).join('')
  const eye = (x, y, r) => C(x, y, r + 9, F('#5a3208')) + C(x, y, r, F('#fff7d6')) + C(x, y + r * .15, r * .55, F(ink)) + C(x - r * .22, y - r * .15, r * .2, F('#fff'))
  const sprout = (x, s, lean) => at(x, 668, [P(`M0 0q${lean} -30 ${lean * .4} -62`, S(mint, 11)), P(`M${lean * .4} -62q-34 -4 -34 -34q32 0 34 34q4 -40 36 -38q0 34 -36 38`, F(mint)), P('M-36 4C-34 -40 34 -40 36 4Z', F('#e2559a')), C(-12, -14, 5, F('#fff')), C(12, -14, 5, F('#fff'))], 0, s)
  return svg(w, h, [bg, brass], [R(0, 0, w, h, F(bg.url)), rays(394, 462, 28, 760, 'fill="#fff" opacity=".05"'),
    thorns, C(394, 462, 298, F('#f3b64a')), C(394, 462, 298, S(ink, 12)), C(394, 462, 270, F('#2b7a5a')),
    // legs
    P('M320 540L246 600L262 668M394 560V668M468 540L540 600L524 668', S(ink, 46)), P('M320 540L246 600L262 668M394 560V668M468 540L540 600L524 668', S('#b97a26', 28)),
    // shell
    P('M248 472C240 250 548 250 540 472Q500 590 394 590T248 472Z', F(brass.url)), P('M248 472C240 250 548 250 540 472Q500 590 394 590T248 472Z', S(ink, 13)),
    P('M394 292V250', S(ink, 14)), C(394, 244, 22, F(red)), C(394, 244, 22, S(ink, 7)),
    eye(336, 398, 36), eye(452, 398, 36), eye(394, 462, 26), eye(394, 340, 20),
    P('M300 376L372 388M416 388L488 376', S(ink, 15)), P('M356 532Q394 514 432 532', S(ink, 11)),
    // shield arm and prod
    P('M520 500Q580 500 610 450', S('#b97a26', 30)), P('M612 626V262', S(ink, 26)), P('M612 626V262', S('#d9c08a', 12)), P('M612 214q40 36 0 76q-40 -40 0 -76', `fill="${mint}" stroke="${ink}" stroke-width="8"`),
    P('M268 500Q218 500 200 480', S('#b97a26', 30)),
    at(196, 486, [P('M0 -104Q84 -70 80 0Q70 80 0 112Q-70 80 -80 0Q-84 -70 0 -104Z', F(red)), P('M0 -104Q84 -70 80 0Q70 80 0 112Q-70 80 -80 0Q-84 -70 0 -104Z', S(ink, 12)), P('M0 -72V84M0 -20L40 -48M0 24L-42 -6', S(cream, 10)), C(0, 0, 18, F('#f3b64a'))]),
    R(170, 664, 450, 40, F('#8a4f1e'), 10), sprout(236, .9, -18), sprout(342, 1.05, 12), sprout(455, .85, -10), sprout(555, 1, 18),
    R(170, 664, 450, 40, F('#8a4f1e'), 10), R(170, 664, 450, 40, S(ink, 8), 10),
    word('POD  GUARD', {f: f('gloock'), w: 690, h: 140, x: 394, y: 850, a: .5}, cream, [[ink, 30], ['#8a4f1e', 14]], [0, 13, '#050f0b']),
    P('M108 882H681L650 920L681 958H108L139 920Z', `fill="${red}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"`),
    T('SEED DUTY', {f: f('yeseva-one'), w: 340, x: 394, y: 940, a: .5, t: .08}, F(cream)),
    T('nobody touches the babies.', {f: f('outfit', 700), w: 430, x: 394, y: 68, a: .5}, F(cream)),
  ])
}}

// ---- SECTOR 13: a vault door with two number drums
D['sector-13-puzzle-vault'] = {size: [1000, 1000], draw(w, h) {
  const steel = lin(['#6c737d', '#343a44', '#171a21'], [0, 0, 1, 1]), drum = lin(['#05060a', '#4a505c', '#9aa1ac', '#3d424d', '#05060a'])
  const paper = lin(['#ffffff', '#f3ead6', '#b9ad94']), glow = rad([['#fff1b0', 0], ['#ff9a1f', .45], ['#ff9a1f', 1, 0]])
  const ink = '#0b0d12', red = '#f0461f', yel = '#ffc414'
  const bolt = (x, y) => C(x, y, 24, F('#8f969f')) + C(x, y, 24, S(ink, 6)) + P(ngon(x, y, 6, 11, .3), F('#2a2f38'))
  const hazard = (id, x, y, ww, hh) => clip(id, `M${x} ${y}h${ww}v${hh}h${-ww}z`, [R(x, y, ww, hh, F(yel)), P(Array.from({length: Math.ceil(ww / 52) + 2}, (_, i) => `M${x + i * 52 - 30} ${y + hh}l${hh} ${-hh}h24l${-hh} ${hh}z`).join(''), F(ink))])
  const reel = (x, d, col) => [R(x - 134, 548, 268, 312, F(drum.url), 26), R(x - 134, 548, 268, 312, S(ink, 12), 26), P([588, 612, 794, 820].map(y => `M${x - 122} ${y}h244`).join(''), S(ink, 8)),
    word(d, {f: f('rubik-mono-one'), h: 186, x, y: 798, a: .5}, col, [[ink, 22]], [0, 8, '#000'])].join('')
  return svg(w, h, [steel, drum, paper, glow], [R(0, 0, w, h, F(steel.url)),
    P('M92 34H908L966 92V908L908 966H92L34 908V92Z', S(ink, 20)), P('M106 56H894L944 106V894L894 944H106L56 894V106Z', S('#868d97', 5)),
    bolt(104, 104), bolt(896, 104), bolt(104, 896), bolt(896, 896),
    P('M300 150Q500 42 700 150', S(ink, 60)), P('M300 150Q500 42 700 150', S(red, 36)), P('M400 116Q500 88 600 116', S('#ffd08a', 12)),
    word('SECTOR', {f: f('dela-gothic-one'), w: 832, h: 236, x: 500, y: 388, a: .5}, paper.url, [['#05060a', 50], [red, 26], [ink, 12]], [0, 16, '#05060a']),
    hazard('s13-a', 108, 438, 784, 56), R(108, 438, 784, 56, S(ink, 9)),
    R(172, 524, 656, 360, F(ink), 34),
    reel(348, '1', red), reel(652, '3', yel),
    C(112, 704, 66, F(glow.url)), C(888, 704, 66, F(glow.url)), C(112, 704, 22, F('#ffe9a8')), C(888, 704, 22, F('#ffe9a8')),
    T('the last twelve opened easy.', {f: f('space-grotesk', 700), w: 610, x: 500, y: 932, a: .5}, F('#fff')),
    script('keep shut', 184, 80, 24, `stroke="${yel}"`), script('or do not', 660, 80, 24, `stroke="${yel}"`),
  ])
}}
