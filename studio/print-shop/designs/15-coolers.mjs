import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, curve, spark, rays, waves, halftone, dots, script, svg, rng, line, star, ngon} = K
const D = {}
export default D
const put = (inside, x, y, s, r = 0) => G(inside, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)
const bead = (x, y, r, col = '#fff', o = .8) => C(x, y, r, `fill="${col}" opacity=".16"`) + C(x, y, r, `fill="none" stroke="${col}" stroke-width="${Math.max(2.5, r * .14)}" opacity="${o}"`) + C(x - r * .34, y - r * .36, r * .24, `fill="${col}"`)
const beads = (n, seed, x, y, w, h, r0, r1, col, o) => { const q = rng(seed); return Array.from({length: n}, () => bead(x + q() * w, y + q() * h, r0 + q() ** 2 * (r1 - r0), col, o)).join('') }

// ---- TIDEGLASS: the curling ribbon of the house, calm, rippled, then breaking
const CREST = 'M-20 318C100 300 108 40 330 22C476 12 574 122 548 268C524 176 440 130 366 158C292 188 286 298 392 338C262 372 180 290 196 176C150 236 156 396 -20 418Z'
const FOOT = 'M620 150C548 176 540 392 380 436C288 458 196 424 150 340C142 470 268 532 400 506C540 476 530 292 620 260Z'
const tide = (w, h, c) => {
  const bg = lin(c.bg), sea = lin(c.sea, [0, 0, 1, 1]), gl = lin([['#fff', 0, .0], ['#fff', .2, .55], ['#fff', .34, 0], ['#000', 1, .18]], [0, 0, 1, 0])
  const name = type('TIDEGLASS', {f: ['gloock', 400], w: 392, h: 84, x: 311, y: 196, a: .5, t: .04})
  const v = type(c.v, {f: ['syne', 800], w: c.v === 'STILL' ? 350 : 390, h: 112, x: 311, y: 874, a: .5, warp: c.warp})
  const wave = put([P(CREST, `fill="${sea.url}"`), P(FOOT, `fill="${sea.url}"`), P('M10 342C134 290 130 66 334 52C438 46 510 98 532 176', `fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".8"`), P('M-10 380C130 344 130 190 214 122M176 402C230 476 340 500 436 458C520 416 522 270 606 214', `fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"`), C(574, 330, 20, `fill="${c.sea[0]}"`), C(548, 368, 10, `fill="${c.sea[0]}"`), C(120, 462, 13, `fill="${c.sea[0]}"`)], 8, 268 + c.dy, '1.01,.9')
  return svg(w, h, [bg, sea, gl], [R(0, 0, w, h, `fill="${bg.url}"`), c.back(w, h), wave, c.front(w, h),
    P(name.d, `fill="${c.ink}"`), T('SPARKLING WATER', {f: ['outfit', 600], w: 360, x: 311, y: 256, a: .5, t: .22}, `fill="${c.ink}"`),
    P(v.d, `fill="${c.vink}"`), T(c.sub, {f: ['outfit', 600], s: 27, x: 311, y: 928, a: .5}, `fill="${c.ink}"`), script('drawn under the glass tide', 196, 964, 17, `stroke="${c.ink}"`, .13),
    R(0, 0, w, h, `fill="${gl.url}"`)]) }
D['car-wave-0'] = {size: [623, 1000], draw: (w, h) => tide(w, h, {v: 'STILL', bg: ['#f6fbfb', '#dbe9ea', '#a9c3c8'], sea: ['#35bcc0', '#0e8c98', '#075866'], ink: '#0c2c38', vink: '#0b6f7d', dy: 0, sub: 'Bubbles not invited.',
  back: () => [0, 1, 2, 3, 4].map(i => R(60 + i * 14, 744 + i * 15, 503 - i * 28, 6, 'fill="#0e8c98"', 3).replace('<rect', `<rect opacity="${.55 - i * .1}"`)).join(''), front: () => ''})}
D['car-wave-1'] = {size: [623, 1000], draw: (w, h) => tide(w, h, {v: 'RIPPLE', bg: ['#0b1668', '#1c3fc4', '#0b1668'], sea: ['#b8fff0', '#3fe6d0', '#10a7c4'], ink: '#ffffff', vink: '#c8ff5a', dy: -4, sub: 'A polite amount of fizz.', warp: W.flag(10, 2),
  back: () => [1, 2, 3, 4, 5, 6].map(i => E(330, 610, i * 66, i * 40, `fill="none" stroke="#7fd4ff" stroke-width="${10 - i}" opacity="${.75 - i * .09}"`)).join(''), front: () => beads(22, 7, 120, 300, 390, 460, 6, 20, '#fff')})}
D['car-wave-2'] = {size: [623, 1000], draw: (w, h) => tide(w, h, {v: 'SURGE', bg: ['#22063f', '#7a1280', '#ff4f6d'], sea: ['#fff1d8', '#ff9ec4', '#ff3f8e'], ink: '#fff4ea', vink: '#ffe14a', dy: 8, sub: 'Hold on to your face.', warp: W.rise(.34, 1),
  back: () => rays(360, 470, 26, 620, 'fill="#ffd1e8" opacity=".12"'), front: () => beads(56, 3, 60, 290, 500, 430, 5, 24, '#fff') + dots(90, 9, 200, 280, 380, 170, 3, 10, 'fill="#fff"') + P(spark(520, 330, 36) + spark(110, 690, 28), 'fill="#ffe14a"')})}

// ---- PRISMMILK: one, two, three drops inside each other; white light in, a flavor out
const drop = (cx, cy, r) => `M${cx} ${cy - r * 1.75}C${cx + r * .3} ${cy - r * 1.25} ${cx + r} ${cy - r * .62} ${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx - r} ${cy}C${cx - r} ${cy - r * .62} ${cx - r * .3} ${cy - r * 1.25} ${cx} ${cy - r * 1.75}Z`
const milk = (w, h, c) => {
  const bg = lin(c.bg), body = rad([['#ffffff', 0], [c.lite, .34], [c.mid, .72], [c.deep, 1]], [.38, .5, .72]), pour = lin(['#ffffff', c.lite])
  const RB = ['#ff4f7d', '#ffab3d', '#ffe95a', '#58e39a', '#45c4ff', '#8d6bff']
  const beam = RB.map((col, i) => P(`M326 540L${w + 10} ${350 + i * 52}V${402 + i * 52}Z`, `fill="${col}"`)).join('') + P('M-10 626L326 532V550L-10 668Z', 'fill="#fff" opacity=".92"')
  const rings = [[186, 1], [138, 2], [92, 3]].filter(x => x[1] <= c.n).map(([r, i]) => P(drop(326, 560 + (i - 1) * 30, r), `fill="none" stroke="${i === 3 && c.n === 3 ? c.deep : '#fff'}" stroke-width="${18 - i * 2}" stroke-linejoin="round"`)).join('')
  const v = type(c.v, {f: ['unbounded', 800], w: Math.min(560, c.v.length * 76), h: 78, x: 326, y: 888, a: .5})
  return svg(w, h, [bg, body, pour], [R(0, 0, w, h, `fill="${bg.url}"`), c.back(), beam,
    P(drop(344, 582, 208), `fill="${c.deep}" opacity=".45"`), P(drop(326, 560, 212), `fill="${body.url}"`), rings,
    P('M168 548C170 492 204 448 236 414', 'fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"'), C(160, 592, 11, 'fill="#fff"'), c.front(),
    P('M0 800C70 760 120 830 190 800C236 780 232 736 262 736C296 736 280 800 350 808C440 818 450 758 520 772C580 784 600 800 653 776V1000H0Z', `fill="${pour.url}"`), C(100, 746, 16, 'fill="#fff"'), C(560, 728, 22, 'fill="#fff"'), C(590, 686, 9, 'fill="#fff"'),
    R(0, 0, w, 196, 'fill="#ffffff"'), P('M0 196H653V214C500 236 420 190 300 214S90 236 0 212Z', 'fill="#fff"'), R(0, 0, w, 54, `fill="${c.deep}"`), Array.from({length: 17}, (_, i) => R(12 + i * 40, 8, 8, 38, 'fill="#fff" opacity=".28"', 4)).join(''),
    T('PRISMMILK', {f: ['outfit', 600], w: 560, x: 326, y: 164, a: .5, t: .2}, `fill="${c.ink}"`),
    P(v.d, `fill="${c.ink}"`), T(c.sub, {f: ['outfit', 500], s: 27, x: 326, y: 932, a: .5}, `fill="${c.ink}"`), script('milked from patient light', 204, 966, 17, `stroke="${c.ink}"`, .13)]) }
D['car-milk-0'] = {size: [653, 1000], draw: (w, h) => milk(w, h, {v: 'CASCADE', n: 1, bg: ['#0a3fb8', '#0ea6e8', '#9af1ff'], lite: '#bff6ff', mid: '#22b4ee', deep: '#0b47a8', ink: '#072a6e', sub: 'Falls upward in your mouth.',
  back: () => Array.from({length: 13}, (_, i) => { const x = 20 + i * 51; return P(`M${x} 200C${x + 26} 360 ${x - 26} 520 ${x} 800`, `fill="none" stroke="#fff" stroke-width="${i % 3 ? 7 : 18}" opacity=".24"`) }).join(''), front: () => beads(12, 4, 60, 260, 520, 440, 8, 22, '#fff')})}
D['car-milk-1'] = {size: [653, 1000], draw: (w, h) => milk(w, h, {v: 'TWILIGHT', n: 2, bg: ['#120a45', '#3d1f9e', '#b579ea'], lite: '#dccbff', mid: '#7b55e8', deep: '#2a1478', ink: '#24106b', sub: 'For sipping at both dusks.',
  back: () => dots(100, 12, 0, 220, 653, 420, 1.5, 5, 'fill="#fff"') + C(108, 320, 56, 'fill="#ffe6fb"') + C(132, 304, 50, 'fill="#21126a"') + C(560, 270, 28, 'fill="#ffb7d5"') + E(560, 270, 52, 11, 'fill="none" stroke="#ffe6fb" stroke-width="5" transform="rotate(-20 560 270)"'), front: () => P(spark(530, 650, 34) + spark(104, 720, 22) + spark(470, 300, 18), 'fill="#fff"')})}
D['car-milk-2'] = {size: [653, 1000], draw: (w, h) => milk(w, h, {v: 'SUNSPARK', n: 3, bg: ['#e8340f', '#ff7a12', '#ffd23a'], lite: '#ffeaa0', mid: '#ff9218', deep: '#b8290a', ink: '#7a1800', sub: 'Breakfast with a short fuse.',
  back: () => rays(326, 500, 24, 620, 'fill="#fff2a8" opacity=".38"'), front: () => [[96, 330, 44], [556, 296, 30], [540, 690, 24], [110, 716, 20]].map(([x, y, r]) => P(star(x, y, 8, r, .34), 'fill="#fff8c8"')).join('')})}
D['car-milk-3'] = {size: [653, 1000], draw: (w, h) => milk(w, h, {v: 'GLEAM', n: 3, bg: ['#a80a62', '#f02c92', '#ffb3d4'], lite: '#ffd3e8', mid: '#ff4ca6', deep: '#99055a', ink: '#7a0446', sub: 'You can see yourself in it.',
  back: () => Array.from({length: 7}, (_, i) => P(`M${i * 130 - 260} 800L${i * 130 + 160} 200h${i % 2 ? 26 : 56}L${i * 130 - 260 + (i % 2 ? 26 : 56)} 800Z`, 'fill="#fff" opacity=".2"')).join(''), front: () => P(spark(520, 320, 58) + spark(110, 390, 32) + spark(548, 660, 30) + spark(122, 700, 22) + spark(396, 262, 20), 'fill="#fff"')})}

// ---- BLOOM TONIC: the plum book serif, and a flower from nowhere near here
const petal = (len, wid, fill, hole, rim) => P(`M0 0C${wid * .3} ${-len * .2} ${wid} ${-len * .5} ${wid * .8} ${-len * .8}C${wid * .6} ${-len * 1.08} ${-wid * .6} ${-len * 1.08} ${-wid * .8} ${-len * .8}C${-wid} ${-len * .5} ${-wid * .3} ${-len * .2} 0 0Z`, `fill="${fill}" stroke="${rim}" stroke-width="5"`) + E(0, -len * .78, wid * .27, wid * .36, `fill="${hole}"`) + P(`M0 -14Q${wid * .16} ${-len * .3} 0 ${-len * .56}`, `fill="none" stroke="${rim}" stroke-width="5" stroke-linecap="round"`)
const whisk = (x0, y0, x1, y1, col, ball) => P(`M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1 - (x1 - x0) * .2} ${y1 - 30} ${x1} ${y1}`, `fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"`) + C(x1, y1, 15, `fill="${ball}" stroke="${col}" stroke-width="6"`) + C(x1 - 4, y1 - 4, 4, 'fill="#fff"')
const bloom = (w, h, c) => {
  const bg = lin(c.bg), pa = lin(c.pa), pb = lin(c.pb)
  const t1 = type('Bloom', {f: ['dm-serif-display', 400], w: 332, x: 274, y: 636, a: .5}), t2 = type('Tonic', {f: ['dm-serif-display', 400], w: 300, x: 274, y: 752, a: .5})
  return svg(w, h, [bg, pa, pb], [R(0, 0, w, h, `fill="${bg.url}"`), c.art(pa.url, pb.url), P(t1.d + t2.d, `fill="${c.ink}"`),
    P('M112 796H437', `stroke="${c.ink}" stroke-width="4"`), T(c.v, {f: ['syne', 800], h: 56, x: 274, y: 882, a: .5, t: .16}, `fill="${c.accent}"`), T(c.sub, {f: ['instrument-serif', 400], s: 36, x: 274, y: 936, a: .5}, `fill="${c.ink}"`), script('grown on the warm side', 182, 968, 16, `stroke="${c.ink}"`, .13)]) }
D['car-bloom-0'] = {size: [549, 1000], draw: (w, h) => bloom(w, h, {v: 'BUD', sub: 'Not open yet. Delicious anyway.', bg: ['#ffe3e6', '#ffc3cd', '#ffd9d2'], pa: ['#ff9aae', '#d8305f'], pb: ['#c8275c', '#6b0f42'], ink: '#54103a', accent: '#c22157',
  art: (a, b) => C(274, 270, 190, 'fill="#fff3ea"') + P('M274 420C270 480 300 500 286 546', 'fill="none" stroke="#2f7d63" stroke-width="20" stroke-linecap="round"') +
    P('M272 438C200 452 130 420 128 350C126 316 166 310 172 338C176 362 152 362 154 350C146 394 214 420 272 400ZM278 438C350 452 420 420 422 350C424 316 384 310 378 338C374 362 398 362 396 350C404 394 336 420 278 400Z', 'fill="#3d9c78"') +
    P('M274 434C150 420 132 290 204 214C240 176 268 140 262 80C340 120 418 224 410 310C402 396 350 430 274 434Z', `fill="${a}"`) + P('M262 80C340 120 418 224 410 310C402 396 350 430 274 434C340 380 360 300 318 230C286 176 250 140 262 80Z', `fill="${b}"`) +
    P('M274 434C196 390 188 290 258 222C292 188 300 134 262 80M274 434C262 384 270 322 318 272', 'fill="none" stroke="#fff1d0" stroke-width="7" stroke-linecap="round"') + [[222, 300, 14], [214, 338, 10], [228, 370, 7], [244, 262, 8]].map(q => C(...q, 'fill="#fff1d0"')).join('') +
    whisk(262, 82, 204, 76, '#6b0f42', '#ffd23f') + beads(9, 5, 120, 90, 310, 300, 8, 18, '#fff') + P(spark(408, 130, 26) + spark(134, 214, 18), 'fill="#d8305f"')})}
D['car-bloom-1'] = {size: [549, 1000], draw: (w, h) => bloom(w, h, {v: 'BLUSH', sub: 'It heard a compliment.', bg: ['#3b0a33', '#6e103f', '#360a2e'], pa: ['#ffd08a', '#ff5a4a'], pb: ['#ff7a86', '#c3155c'], ink: '#ffe6da', accent: '#ffb45c',
  art: (a, b) => C(274, 292, 196, 'fill="#ff4f6e" opacity=".16"') + [0, 1, 2, 3, 4, 5, 6].map(i => put(petal(184, 62, b, '#3b0a33', '#ffb3a0'), 274, 300, 1, i * 360 / 7)).join('') + [0, 1, 2, 3, 4, 5, 6].map(i => put(petal(120, 43, a, '#c3155c', '#fff0c4'), 274, 300, 1, i * 360 / 7 + 180 / 7)).join('') +
    C(274, 300, 52, 'fill="#4a0a38" stroke="#ffd08a" stroke-width="7"') + [[0, 0], [0, -28], [24, -14], [24, 14], [0, 28], [-24, 14], [-24, -14]].map(([x, y]) => C(274 + x, 300 + y, 9, 'fill="#ffe27a"')).join('') + whisk(302, 270, 402, 130, '#ffe6da', '#ffb45c') + whisk(246, 328, 136, 452, '#ffe6da', '#ffb45c') + dots(46, 8, 100, 80, 350, 440, 2, 6, 'fill="#ffd08a"')})}

// ---- CAP FIZZ: an engraved cap blown clean off, fat old-time letters
const crown = (c) => { const n = 17, teeth = []; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; teeth.push([150 * Math.cos(a), 52 * Math.sin(a)]) }
  const skirt = 'M-150 0' + teeth.slice(1).map(([x, y], i) => `L${x} ${y}`).join('') + teeth.slice().reverse().map(([x, y], i) => `L${x * 1.08} ${y * 1.08 + 46}Q${x * 1.02 + 9} ${y + 72} ${x * 1.02 + 16} ${y * 1.08 + 46}`).join('') + 'Z'
  return P(skirt, `fill="${c.cap}" stroke="${c.ink}" stroke-width="7" stroke-linejoin="round"`) + teeth.slice(1, -1).map(([x, y]) => P(`M${x} ${y + 6}l${x * .06} 46`, `stroke="${c.ink}" stroke-width="7" stroke-linecap="round"`)).join('') +
    E(0, 0, 150, 56, `fill="${c.top}" stroke="${c.ink}" stroke-width="7"`) + E(0, 0, 112, 39, `fill="none" stroke="${c.ink}" stroke-width="4"`) + [0, 1, 2, 3, 4, 5].map(i => P(`M${-134 + i * 6} ${14 - i * 9}q-6 8 2 17`, `fill="none" stroke="${c.ink}" stroke-width="4"`)).join('') + P('M-80 -18Q0 -46 74 -22', 'fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".85"') + P(star(0, 2, 6, 34, .4), `fill="${c.ink}" transform="scale(1 .62)"`) }
const cap = (w, h, c) => {
  const bg = rad([[c.bg0, 0], [c.bg1, 1]], [.5, .42, .7])
  const a = type('Cap', {f: ['shrikhand', 400], w: 262, x: 245, y: 624, a: .5}), b = type('Fizz', {f: ['shrikhand', 400], w: 300, x: 249, y: 772, a: .5})
  const both = a.d + b.d
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(249, 290, 30, 700, `fill="${c.ray}" opacity=".13"`), c.deco(), halftone(0, 800, w, 200, 17, (u, v) => .08 + v * .4, `fill="${c.ray}" opacity=".3"`),
    [[150, 440, 24], [204, 388, 15], [262, 432, 32], [330, 396, 20], [364, 446, 12], [128, 384, 10], [306, 466, 9]].map(([x, y, r]) => bead(x, y, r, c.ink, 1)).join(''),
    put(crown(c), 249, 260, .98, -13),
    P(both, `fill="${c.shade}" stroke="${c.shade}" stroke-width="20" stroke-linejoin="round" transform="translate(5 9)"`), P(both, `fill="${c.ink}" stroke="${c.halo}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"`),
    R(94, 812, 310, 92, `fill="${c.ink}"`, 46), T(c.v, {f: ['big-shoulders-display', 900], h: 56, x: 249, y: 886, a: .5, t: .12}, `fill="${c.halo}"`), T(c.sub, {f: ['fraunces', 700], s: 24, x: 249, y: 940, a: .5}, `fill="${c.ink}"`), script('cap it or chase it', 176, 974, 16, `stroke="${c.ink}"`, .13)]) }
D['car-cap-0'] = {size: [498, 1000], draw: (w, h) => cap(w, h, {v: 'HONEY', sub: 'Sticky situation, bottled.', bg0: '#fff0b4', bg1: '#f0a51c', ray: '#a85a00', ink: '#47200a', halo: '#fff4cf', shade: '#b96a06', cap: '#e08a10', top: '#ffd34a',
  deco: () => P('M0 0H498V74C480 74 478 164 454 164S432 90 404 90S386 122 360 122S340 66 300 66H190C164 66 164 104 138 104S118 76 100 76S88 196 62 196S38 80 0 84Z', 'fill="#c56a05"') + P('M62 110V170M454 100V140', 'stroke="#ffd978" stroke-width="11" stroke-linecap="round"') + [[76, 530], [426, 330]].map(([x, y]) => P(ngon(x, y, 6, 34), 'fill="none" stroke="#a85a00" stroke-width="8"')).join('')})}
D['car-cap-1'] = {size: [498, 1000], draw: (w, h) => cap(w, h, {v: 'SPICE', sub: 'Bites back, politely.', bg0: '#ff7448', bg1: '#8f0f1e', ray: '#ffd27a', ink: '#fff0cf', halo: '#4d0714', shade: '#4d0714', cap: '#8c2a12', top: '#e8622a',
  deco: () => [[62, 120, -34, 1], [440, 150, 38, 1.1], [56, 520, 24, .8], [446, 500, -28, .9]].map(([x, y, r, s]) => put(P('M0 -52C34 -40 40 14 8 46C-6 60 -28 62 -40 52C-10 40 -4 20 -12 -6C-20 -32 -20 -48 0 -52Z', 'fill="#ffc12e"') + P('M-2 -50C-6 -68 6 -80 20 -80', 'fill="none" stroke="#9be05a" stroke-width="10" stroke-linecap="round"') + P('M6 -34C20 -20 22 4 12 22', 'fill="none" stroke="#fff3b0" stroke-width="6" stroke-linecap="round"'), x, y, s, r)).join('') + dots(60, 6, 20, 30, 460, 740, 2, 6, 'fill="#ffd27a"')})}

// ---- GHOST CREAM: the house ghost wears the soft serve
D['car-ghost'] = {size: [512, 1000], draw(w, h) {
  const bg = lin(['#2a1450', '#6a3a9a', '#d98ac0']), cream = lin(['#fff0fb', '#e9b8e6', '#b97fd0'], [0, 0, 1, .4]), sheet = lin(['#ffffff', '#f3e9ff'], [0, 0, 1, 0]), ink = '#150a2a'
  // soft serve: one rope coiled four times, each coil leaning and grooved
  const coil = (x, y, rx, ry, tilt) => { const d = `M${-rx} 0C${-rx} ${-ry * .9} ${-rx * .5} ${-ry} 0 ${-ry}C${rx * .62} ${-ry} ${rx} ${-ry * .7} ${rx} ${-ry * .1}C${rx} ${ry * .8} ${rx * .4} ${ry} 0 ${ry}C${-rx * .6} ${ry} ${-rx} ${ry * .7} ${-rx} 0Z`
    return G([P(d, `fill="${cream.url}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"`), P(`M${-rx * .8} ${ry * .25}C${-rx * .2} ${ry * .5} ${rx * .35} ${ry * .15} ${rx * .78} ${-ry * .45}M${-rx * .45} ${ry * .66}C0 ${ry * .76} ${rx * .5} ${ry * .5} ${rx * .84} ${ry * .1}`, 'fill="none" stroke="#9a5cb8" stroke-width="6" stroke-linecap="round"'), P(`M${-rx * .74} ${-ry * .22}Q${-rx * .42} ${-ry * .72} ${rx * .08} ${-ry * .68}`, 'fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"')], `transform="translate(${x} ${y}) rotate(${tilt})"`) }
  const body = 'M104 650C110 470 122 318 256 318S402 470 408 650C384 676 362 678 340 654C316 628 290 634 272 660C250 690 222 690 204 662C186 634 162 636 148 660C132 682 112 676 104 650Z'
  const t1 = type('Ghost', {f: ['outfit', 900], w: 300, x: 256, y: 794, a: .5}), t2 = type('Cream', {f: ['outfit', 900], w: 318, x: 256, y: 892, a: .5})
  return svg(w, h, [bg, cream, sheet], [R(0, 0, w, h, `fill="${bg.url}"`), dots(90, 21, 0, 0, w, 640, 1.5, 5, 'fill="#fff" opacity=".75"'), C(256, 420, 210, 'fill="#ffd7f3" opacity=".14"'), C(256, 420, 280, 'fill="#ffd7f3" opacity=".1"'),
    P(body, `fill="${sheet.url}" stroke="${ink}" stroke-width="12" stroke-linejoin="round"`),
    coil(256, 324, 134, 45, -5), coil(264, 256, 106, 42, -9), coil(250, 193, 80, 38, -12), coil(264, 138, 54, 31, -15),
    P('M232 120C230 92 252 78 270 70C290 60 290 44 274 36C318 36 334 76 308 104C296 118 262 128 232 120Z', `fill="${cream.url}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"`), P(star(352, 62, 5, 40, .46, .25), `fill="#fff6b0" stroke="${ink}" stroke-width="7" stroke-linejoin="round"`),
    E(204, 462, 21, 28, `fill="${ink}"`), E(308, 462, 21, 28, `fill="${ink}"`), C(196, 451, 8, 'fill="#fff"'), C(300, 451, 8, 'fill="#fff"'), E(256, 532, 24, 30, `fill="${ink}"`), E(256, 547, 14, 11, 'fill="#ff6fae"'), E(166, 514, 25, 14, 'fill="#ff9ccb" opacity=".75"'), E(346, 514, 25, 14, 'fill="#ff9ccb" opacity=".75"'),
    P('M0 704Q256 668 512 704V1000H0Z', 'fill="#fff7fd"'), P('M0 704Q256 668 512 704', `fill="none" stroke="${ink}" stroke-width="10"`),
    P(t1.d + t2.d, `fill="${ink}"`), T('Gone before you are.', {f: ['outfit', 600], s: 29, x: 256, y: 942, a: .5}, 'fill="#7a2f86"'), script('served cold to the faint', 164, 976, 16, `stroke="${ink}"`, .13)]) }}
