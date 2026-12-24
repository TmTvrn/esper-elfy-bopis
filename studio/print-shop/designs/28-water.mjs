import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, poly, line, curve, star, spark, rays, waves, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const S = (col, w, more = '') => `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const F = c => `fill="${c}"`
const rot = (inside, x, y, r, s = 1) => G(inside, `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`)
// outlined lettering: a stroke behind, then the fill
const O = (d, fill, edge, ew, drop) => (drop ? P(d, `${S(drop, ew)} transform="translate(0 ${ew * .45})"`) : '') + P(d, S(edge, ew)) + P(d, F(fill))
// pool light: a net of soft bright curves
const caustic = (x, y, w, h, step, seed, col, sw, op = .5) => { const r = rng(seed); let pts = []; const nx = Math.ceil(w / step) + 2, ny = Math.ceil(h / (step * .6)) + 2
  for (let j = 0; j < ny; j++) pts.push(Array.from({length: nx}, (_, i) => [x + (i - .5 + (j % 2) * .5 + (r() - .5) * .5) * step, y + (j - .3 + (r() - .5) * .6) * step * .6]))
  let d = ''
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pts[j][i]; for (const b of [pts[j][i + 1], pts[j + 1]?.[i], j % 2 ? pts[j + 1]?.[i + 1] : pts[j + 1]?.[i - 1]]) if (b && r() < .72) d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2 + (r() - .5) * step * .45).toFixed(1)} ${((a[1] + b[1]) / 2 + (r() - .5) * step * .3).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}` }
  return P(d, S(col, sw, `opacity="${op}"`)) }
const drop = (x, y, r, col, a = 0) => rot([P(`M0 ${-r * 1.7}C${r * .3} ${-r} ${r} ${-r * .5} ${r} ${r * .15}A${r} ${r} 0 1 1 ${-r} ${r * .15}C${-r} ${-r * .5} ${-r * .3} ${-r} 0 ${-r * 1.7}Z`, F(col)), E(-r * .38, r * .1, r * .18, r * .34, F('#fff') + ' opacity=".8"')], x, y, a)
const bubble = (x, y, r) => C(x, y, r, `fill="#fff" fill-opacity=".16" stroke="#fff" stroke-width="${Math.max(4, r * .1)}"`) + P(`M${x - r * .6} ${y - r * .1}A${r * .62} ${r * .62} 0 0 1 ${x - r * .1} ${y - r * .6}`, S('#fff', Math.max(5, r * .16)))

// ---- BLUE BASIN: quiet architectural tile puzzle. Same plan, two tides.
const basin = (key, {name, say, bg, bg2, water, water2, stone, shade, tab}) => { D[key] = {size: [1000, 1000], draw(w, h) {
  const g = lin([bg, bg2]), wg = lin([water, water2]), sg = lin(['#fffaf0', stone])
  const shape = (cx, cy, a, b) => `M${cx - a + 90} ${cy - b}H${cx - 190}V${cy - b - 34}H${cx + 190}V${cy - b}H${cx + a - 90}C${cx + a - 20} ${cy - b} ${cx + a + 20} ${cy - 90} ${cx + a + 20} ${cy}S${cx + a - 20} ${cy + b} ${cx + a - 90} ${cy + b}H${cx + 190}V${cy + b + 34}H${cx - 190}V${cy + b}H${cx - a + 90}C${cx - a + 20} ${cy + b} ${cx - a - 20} ${cy + 90} ${cx - a - 20} ${cy}S${cx - a + 20} ${cy - b} ${cx - a + 90} ${cy - b}Z`
  // walls grow from the rim; each carries a solid stair flush to one side
  const cy = 480, wall = (x, y0, y1, dir) => { const top = y0 < cy - 100, H = y1 - y0; let o = R(x + 14, y0 + 12, 44, H, F('#06263c') + ' opacity=".35"') + R(x, y0, 44, H, F(sg.url)); if (dir) for (let i = 0; i < 3; i++) { const L = (3 - i) * 24, yy = top ? y0 + i * 34 : y1 - (i + 1) * 34; o += R(dir > 0 ? x + 44 : x - L, yy, L, 34, F(i % 2 ? stone : '#fffaf0')) } return o }
  const cap = type(name, {f: ['gloock', 400], w: 820, x: 500, y: 922, a: .5})
  const nm = cap.h > 80 ? type(name, {f: ['gloock', 400], h: 80, x: 500, y: 915, a: .5}) : cap
  return svg(w, h, [g, wg, sg, {def: `<clipPath id="bb-${key}"><path d="${shape(500, cy, 345, 170)}"/></clipPath>`}], [
    R(0, 0, w, h, F(g.url)), caustic(0, 0, w, h, 150, 3, water, 3, .16),
    P(type('BLUE BASIN', {f: ['gloock', 400], w: 790, x: 500, y: 150, a: .5}).d, F('#fff7e8')),
    P('M110 190H455M545 190H890', S(tab, 5)), P('M500 170L520 190L500 210L480 190Z', F(tab)),
    P(shape(500, cy + 26, 400, 232), F('#000') + ' opacity=".35"'), P(shape(500, cy, 400, 225), F(sg.url)), P(shape(500, cy, 378, 204), S(shade, 8)), P(shape(500, cy, 345, 170), F(wg.url)),
    G([caustic(120, 320, 760, 380, 95, 11, '#ffffff', 7, .55), P(shape(500, cy, 345, 170), S('#06263c', 34, 'opacity=".28"')),
      wall(270, 300, 545, 1), wall(385, 415, 660, -1), wall(505, 300, 520, 1), wall(625, 440, 660, -1), wall(720, 300, 545, -1)], `clip-path="url(#bb-${key})"`),
    ...[[190, 480], [810, 480]].map(([x, y]) => P(`M${x} ${y - 38}L${x + 38} ${y}L${x} ${y + 38}L${x - 38} ${y}Z`, F(shade))),
    ...[[345, 277], [655, 683]].map(([x, y]) => R(x - 24, y - 20, 48, 40, F(tab), 4)),
    C(575, 570, 36, F('#06263c') + ' opacity=".3"'), C(568, 558, 35, F(tab)), C(557, 546, 10, F('#fff') + ' opacity=".8"'),
    bubble(838, 290, 26), bubble(880, 340, 12),
    P(nm.d, F('#fff7e8')), T(say, {f: ['instrument-serif', 400, 'italic'], s: 50, x: 500, y: 820, a: .5}, F(tab)),
    script('tilt the basin', 385, 958, 24, `stroke="${stone}"`)]) }} }
basin('tide-coral', {name: 'TIDE CORAL', say: 'Low stress. High tide.', bg: '#7d2436', bg2: '#3d0d22', water: '#ffb08a', water2: '#e8455a', stone: '#f1ddc6', shade: '#c2503f', tab: '#ffb45c'})
basin('tide-tide', {name: 'TIDE MAZE', say: 'The water knows the way.', bg: '#14507a', bg2: '#071d38', water: '#5ee0ee', water2: '#0877b4', stone: '#e6dcc8', shade: '#d0603a', tab: '#ff8a52'})

// ---- BLUEBERRY CURRENT: liquid script over a racing pool
const racer = (key, {heel, name, say, sky, sky2, pool, pool2, hull, hull2, sail, sail2, ink, corner, corner2, pop}) => { D[key] = {size: [1000, 855], draw(w, h) {
  const bg = lin([sky, sky2]), pg = lin([pool, pool2]), sl = lin([sail2, sail], [0, 0, 1, 0]), lg = lin([sail, ink, ink])
  const word = (t, y, wd) => { const o = type(t, {f: ['pacifico', 400], w: wd, x: 500, y, a: .5, warp: W.flag(9, 1, .5)}); return O(o.d, lg.url, '#fff', 24, ink) }
  const gate = (x, y, s) => rot([E(0, 52, 62, 16, F(ink) + ' opacity=".25"'), P('M-42 40V-42Q0 -96 42 -42V40', S('#fff', 30)), P('M-42 40V-42Q0 -96 42 -42V40', `fill="none" stroke="${pop}" stroke-width="18" stroke-dasharray="20 18"`), E(-42, 42, 26, 16, F(corner)), E(42, 42, 26, 16, F(corner))], x, y, 0, s)
  const jet = 'M232 648Q380 520 520 530'
  const spray = P(jet, S('#1668b8', 34, 'opacity=".35"')) + P(jet, S('#fff', 24)) + P('M236 638Q372 522 505 522', S(pool, 7)) + P('M505 530q35 -40 60 -30M515 535q40 -8 58 18M500 520q8 -40 32 -55', S('#fff', 9)) + [[575, 490, 11], [592, 540, 9], [540, 455, 10], [380, 590, 9], [440, 505, 8]].map(([x, y, r]) => drop(x, y, r, '#fff', 55)).join('')
  const boat = [
    E(615, 692, 225, 28, F(ink) + ' opacity=".3"'),
    P('M410 618Q600 575 835 605Q850 625 812 645Q780 690 700 692H505Q430 680 410 618Z', F(hull2)), P('M410 618Q600 575 835 605Q820 645 700 652H520Q435 648 410 618Z', F(hull)), E(690, 615, 65, 17, F(hull2)), P('M445 615Q520 596 570 597', S('#fff', 10, 'opacity=".75"')),
    P('M585 620L600 402', S(pop, 14)), P('M606 412C760 455 800 535 785 586Q690 565 595 598Z', F(sl.url)), P('M592 425C540 480 500 530 472 580Q530 565 582 582Z', F(sail)), P('M620 455Q715 505 745 560M610 510Q670 535 700 568', S('#fff', 6, 'opacity=".55"')), C(600, 398, 14, F(corner)),
  ]
  const calm = [
    gate(120, 495, .9), gate(880, 480, .9),
    P('M180 712Q330 668 520 690M230 755Q420 715 640 735M780 690Q880 680 960 700', S('#fff', 12, 'opacity=".85"')),
    ...boat,
    // squeeze bulb
    rot([E(0, 0, 82, 66, F(corner)), P('M62 -34L140 -30V4L70 36Z', F(corner)), R(132, -34, 26, 42, F(pop), 9), E(-24, -26, 30, 16, F('#fff') + ' opacity=".65" transform="rotate(-25 -24 -26)"')], 118, 690, -18),
    spray,
  ]
  // hard heel through a wave gate: a curling arch of water, the hull up on one edge
  const arch = 'M190 700C170 510 330 440 520 446S850 520 845 690'
  const heeled = [
    P(arch, S(ink, 74)), P(arch, S(corner, 52)), P(arch, `fill="none" stroke="#fff" stroke-width="52" stroke-dasharray="44 46"`), E(190, 706, 62, 30, F(corner2)), E(845, 696, 62, 30, F(corner2)),
    G(boat, 'transform="translate(590 640) rotate(27) scale(1.08) translate(-620 -640)"'),
    P('M250 720C330 640 420 650 455 700C500 655 575 690 590 725Q420 765 250 720Z', F('#fff')), P('M300 708q50 -38 105 -8M660 730q80 -30 150 -8M90 700Q170 660 250 705', S('#fff', 14)),
    ...[[300, 625, 14], [255, 665, 10], [370, 610, 9], [430, 640, 12], [215, 610, 8], [720, 700, 10], [780, 660, 8]].map(([x, y, r]) => drop(x, y, r, '#fff', -45)),
  ]
  return svg(w, h, [bg, pg, sl, lg], [
    R(0, 0, w, h, F(bg.url)),
    P('M0 418Q250 392 500 416T1000 408V855H0Z', F(pg.url)), caustic(0, 430, 1000, 430, 120, 7, '#fff', 8, .5),
    P('M0 0H190C200 80 110 80 100 150S20 190 0 250Z', F(corner)), P('M0 0H105C105 55 50 40 40 100S10 110 0 130Z', F(corner2)),
    P('M1000 0H810C800 80 890 80 900 150S980 190 1000 250Z', F(corner2)), P('M1000 0H895C895 55 950 40 960 100S990 110 1000 130Z', F(corner)),
    word('Blueberry', 190, 660), word('Current', 362, 520),
    ...(heel ? heeled : calm),
    ...[[215, 400, 26], [800, 355, 34], [850, 410, 15], [930, 565, 22]].map(b => bubble(...b)),
    P('M0 752Q260 722 500 752T1000 738V855H0Z', F(ink)),
    (() => { const n = type(name, {f: ['titan-one', 400], h: 58, x: 50, y: 828}); return P(n.d, F('#fff')) + T(say, {f: ['outfit', 700], s: 29, x: 952, y: 815, a: 1}, F(pool)) })(),
    script('squeeze to sail', 700, 846, 15, `stroke="${sail2}"`)]) }} }
racer('tide-racer', {name: 'SAIL RACER', say: 'Wind sold separately.', sky: '#fff6e4', sky2: '#c8f2ff', pool: '#69e6ee', pool2: '#0b82d2', hull: '#3b7cf0', hull2: '#1d3f9e', sail: '#7a46d6', sail2: '#c9a4ff', ink: '#14247a', corner: '#ff5a66', corner2: '#16b7b4', pop: '#ffc52e'})
racer('tide-racer-violet', {heel: true, name: 'RACER VIOLET', say: 'Faster than your cousin.', sky: '#f3ffd2', sky2: '#d9c6ff', pool: '#c7a6ff', pool2: '#5a2bbf', hull: '#8fd92e', hull2: '#3f8a1c', sail: '#e0308f', sail2: '#ff9ccd', ink: '#2c105c', corner: '#ffb21f', corner2: '#64c92f', pop: '#ff5a66'})

// ---- TUMBLETUB: inflatable letters and rings bobbing in bright water
D['tide-rings'] = {size: [881, 1000], draw(w, h) {
  const bg = lin(['#b9fbf2', '#27d3e0', '#0780c9'])
  const cols = ['#ffc414', '#ff4f9a', '#2f8cff', '#4fd06a', '#9b5cf0', '#ff8a2b']
  const balloon = (t, y, wd, c0) => { const F0 = ['bagel-fat-one', 400], n = t.length, all = type(t, {f: F0, s: 200}), k = wd / all.w; let x = 441 - wd / 2, o = ''
    for (let i = 0; i < n; i++) { const adv = K.font(...F0).getAdvanceWidth(t[i], 200 * k), l = type(t[i], {f: F0, s: 200 * k, x: x + adv / 2, y: y + (i % 2 ? 12 : -8), a: .5}); o += O(l.d, cols[(i + c0) % 6], '#fff', 22, '#064a86') + P(l.d, `fill="none" stroke="#000" stroke-width="3" opacity=".25"`) + E(l.x0 + l.w * .28, l.y0 + l.h * .2, l.w * .07, l.h * .1, F('#fff') + ' opacity=".85"'); x += adv }
    return o }
  const ring = (x, y, rx, col, dark, lite, tilt) => { const ry = rx * .52, hole = `M${-rx * .42} ${-ry * .08}a${rx * .42} ${ry * .36} 0 1 0 ${rx * .84} 0a${rx * .42} ${ry * .36} 0 1 0 ${-rx * .84} 0`, out = `M${-rx} 0C${-rx} ${-ry * 1.33} ${rx} ${-ry * 1.33} ${rx} 0C${rx} ${ry * 1.33} ${-rx} ${ry * 1.33} ${-rx} 0Z`
    return rot([E(14, ry * .78, rx * 1.03, ry * .6, F('#03518c') + ' opacity=".35"'), P(out + hole, F(dark) + ' fill-rule="evenodd"'), rot(P(out + hole, F(col) + ' fill-rule="evenodd"'), 0, -ry * .1, 0, .97), P(`M${-rx * .75} ${-ry * .25}C${-rx * .65} ${-ry * .72} ${-rx * .2} ${-ry * .9} ${rx * .25} ${-ry * .82}`, S(lite, rx * .13)), C(rx * .47, -ry * .66, rx * .04, F('#fff')), P(`M${-rx * .55} ${ry * .5}Q0 ${ry * .88} ${rx * .6} ${ry * .46}`, S(lite, rx * .05, 'opacity=".8"')), P(`M${-rx * 1.12} ${ry * .5}Q${-rx * .5} ${ry * 1.08} 0 ${ry * .9}T${rx * 1.12} ${ry * .55}`, S('#fff', 11))], x, y, tilt) }
  return svg(w, h, [bg], [
    R(0, 0, w, h, F(bg.url)), caustic(0, 0, w, h, 130, 21, '#fff', 9, .5),
    balloon('Tumble', 205, 690, 0), balloon('Tub', 372, 400, 4),
    ring(255, 502, 185, '#b86cf5', '#6f30b8', '#edd5ff', -9), ring(635, 540, 195, '#ff5aa0', '#bb1f66', '#ffd0e4', 8), ring(425, 658, 280, '#ffcb1f', '#d97b00', '#fff3a8', -4),
    drop(88, 420, 18, '#eaffff', -25), drop(795, 385, 22, '#eaffff', 25), drop(755, 670, 15, '#eaffff', 30), bubble(110, 700, 28), bubble(785, 760, 20),
    P('M0 800Q220 760 440 800T881 792V1000H0Z', F('#064a86')), P('M0 800Q220 760 440 800T881 792', S('#fff', 10)),
    T('FLOAT RINGS', {f: ['bagel-fat-one', 400], w: 750, x: 441, y: 902, a: .5}, F('#ffe04a')),
    T('Three holes. No leaks. Ideally.', {f: ['sniglet', 800], s: 36, x: 441, y: 950, a: .5}, F('#fff')),
    script('round and round', 325, 982, 18, 'stroke="#7fe6ff"')]) }}

// ---- SUNCLUB: surf-shop sticker lettering, a giant wet stencil print
D['tide-stencil'] = {size: [733, 1000], draw(w, h) {
  const bg = lin(['#ffd42e', '#ff8b3d', '#ff4f7b']), deck = lin(['#ffd2ae', '#f5a27c']), can = lin(['#fff06a', '#ffc21c', '#e98a00'], [0, 0, 0, 1])
  const bgw = [R(0, 0, w, h, F(bg.url)), rays(366, 190, 22, 900, F('#fff') + ' opacity=".16"')]
  const logo = type('Sunclub', {f: ['racing-sans-one', 400], w: 610, x: 366, y: 205, a: .5, warp: W.arch(30)})
  const th = type('30', {f: ['titan-one', 400], h: 138, x: 62, y: 405})
  const print = (x, y, r, col) => { let o = C(x, y, r * .5, F(col)); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; o += rot(P(`M${-r * .15} ${-r * .62}Q${r * .08} ${-r * .8} ${r * .02} ${-r * 1.05}Q${r * .36} ${-r * .82} ${r * .17} ${-r * .6}Z`, F(col)), x, y, a * 180 / Math.PI) } return o + P(`M${x - r * .32} ${y + r * .08}q${r * .16} ${-r * .24} ${r * .32} 0t${r * .32} 0`, S('#ffcaa8', r * .11)) }
  const card = (x, y, a, c, ic) => rot([R(-76, -70, 152, 140, F('#8a2a44') + ' opacity=".25" transform="translate(10 12)"', 16), R(-76, -70, 152, 140, F(c), 16), print(0, 0, 50, ic)], x, y, a)
  return svg(w, h, [bg, deck, can], [...bgw,
    E(105, 72, 40, 40, F('#fff6c0')), E(162, 48, 19, 19, F('#ff2f7d')),
    O(logo.d, '#fff', '#152a6b', 26, '#152a6b'),
    P(th.d, S('#152a6b', 22)), P(th.d, F('#ff2f7d')),
    T('SPLASH', {f: ['titan-one', 400], w: 390, x: 288, y: 328}, `${S('#152a6b', 14)}`), T('SPLASH', {f: ['titan-one', 400], w: 390, x: 288, y: 328}, F('#fff')),
    T('STENCILS', {f: ['titan-one', 400], w: 390, x: 288, y: 405}, S('#fff', 14)), T('STENCILS', {f: ['titan-one', 400], w: 390, x: 288, y: 405}, F('#0a7fa8')),
    P('M0 500Q180 445 370 480T733 465V1000H0Z', F(deck.url)), halftone(0, 500, 733, 400, 24, () => .09, F('#fff') + ' opacity=".5"'),
    // wet print
    P(curve([[180, 700], [300, 615], [470, 640], [550, 745], [470, 850], [320, 830], [210, 850]]), F('#c96d62') + ' opacity=".35"'),
    print(370, 735, 150, '#0a7fa8'),
    ...[[190, 650, 14], [545, 660, 10], [565, 800, 17], [190, 812, 9], [520, 855, 11]].map(([x, y, r]) => drop(x, y, r, '#2bbbd8', 30)),
    card(590, 555, 15, '#2fd0c8', '#fff'), card(580, 665, -9, '#ffe23c', '#ff2f7d'),
    // roller can
    rot([R(-150, -58, 300, 116, F('#7a2a20') + ' opacity=".25" transform="translate(14 22)"', 30), R(-150, -58, 270, 116, F(can.url), 26), P('M-95 58C-105 0 -55 -44 0 -30C40 -18 30 28 -2 20C-22 14 -12 -8 4 -2C-20 -30 -55 0 -45 30C-25 55 25 48 70 25V58Z', F('#1298c8')), P('M-95 58C-105 0 -55 -44 0 -30', S('#fff', 9)), R(100, -68, 66, 136, F('#ff2f7d'), 18), P('M118 -55V55M142 -55V55', S('#b5124f', 9)), P('M-125 -34H80', S('#fff', 12, 'opacity=".8"'))], 195, 555, -27),
    P('M0 878Q200 850 370 878T733 868V1000H0Z', F('#152a6b')),
    T('Temporary art. Permanent smug.', {f: ['outfit', 700], s: 34, x: 366, y: 935, a: .5}, F('#fff')),
    script('wet the wall', 290, 975, 20, 'stroke="#2fd0c8"')]) }}

// ---- POP OPS: hazard-bright action toys. Stamped slab letters, seven-point burst in the O.
const ops = (x, y, wd, col, col2, ink) => { const f = ['bowlby-one', 400], a = type('POP', {f, s: 200, skew: .08}), gap = 24, o0 = type('O', {f, s: 200}), ps = type('PS', {f, s: 200, skew: .08}), tot = a.w + gap + o0.w + 8 + ps.w, k = wd / tot, s = 200 * k
  const p = type('POP', {f, s, skew: .08, x: x - wd / 2, y}), o = type('O', {f, s, x: p.x1 + gap * k, y}), q = type('PS', {f, s, skew: .08, x: o.x1 + 8 * k, y}), ocx = (o.x0 + o.x1) / 2, ocy = (o.y0 + o.y1) / 2
  const disc = `M${o.x0} ${ocy}a${o.w / 2} ${o.h / 2} 0 1 0 ${o.w} 0a${o.w / 2} ${o.h / 2} 0 1 0 ${-o.w} 0`
  return O(p.d, col, ink, 30 * k * 1.6, ink) + O(disc, col2, ink, 30 * k * 1.6, ink) + O(q.d, col2, ink, 30 * k * 1.6, ink) + P(star(ocx, ocy, 7, o.h * .37, .52), F(ink)) }
const rock = (x, y, r, seed, col, hi, dk) => { const q = rng(seed), pts = Array.from({length: 11}, (_, i) => { const a = i / 11 * 2 * Math.PI, m = r * (.82 + q() * .3); return [x + m * Math.cos(a), y + m * Math.sin(a)] }); return P(curve(pts, true, .45), F(col)) + P(curve(pts.slice(6, 11), false), S(hi, r * .11)) + E(x + r * .25, y + r * .25, r * .2, r * .15, F(dk)) + E(x - r * .38, y + r * .05, r * .12, r * .09, F(dk)) }
D['junk-ops-cloud-stack'] = {size: [782, 1000], draw(w, h) {
  const bg = rad(['#ffb12a', '#e8341c', '#5a0b16'], [.5, .45, .7]), spr = lin(['#8d0f14', '#ff4a33', '#ffb09a', '#d51f1f', '#70090f'], [0, 0, 1, 0])
  const coil = (cx, y, wd, n) => Array.from({length: n}, (_, i) => R(cx - wd / 2, y + i * 27, wd, 27, F(spr.url), 13.5) + P(`M${cx - wd / 2 + 8} ${y + i * 27 + 25}H${cx + wd / 2 - 8}`, S('#4a060a', 5))).join('')
  // a plump sculpted cloud block: scalloped all round, flat-ish faces, cream on top to orange under
  const cf = lin(['#fffaf0', '#ffe6b8', '#ff9a2e'])
  const slab = (cx, y, wd, a) => { const x = wd / 2, out = `M${-x} 20C${-x - 34} 6 ${-x - 24} -42 ${-x + 22} -40C${-x + 20} -82 ${-x * .42} -92 ${-x * .3} -62C${-x * .2} -108 ${x * .34} -108 ${x * .4} -64C${x * .6} -90 ${x - 12} -80 ${x - 16} -40C${x + 30} -42 ${x + 36} 12 ${x - 2} 24C${x + 4} 62 ${x * .5} 70 ${x * .36} 50C${x * .18} 76 ${-x * .28} 76 ${-x * .4} 52C${-x * .6} 70 ${-x - 6} 60 ${-x} 20Z`
    return rot([P(out, `fill="${cf.url}" stroke="#4a0d12" stroke-width="12" stroke-linejoin="round"`), P(`M${-x + 4} -14Q${-x + 12} -32 ${-x + 38} -26M${-x * .26} -66Q0 -96 ${x * .28} -72M${x * .55} -64Q${x * .76} -70 ${x * .8} -46`, S('#fff', 12)), P(`M${-x * .72} 12Q${-x * .52} 34 ${-x * .24} 18M${x * .2} 20Q${x * .48} 40 ${x * .72} 12`, S('#e8701c', 9)), ...[[-.5, -30, 11], [-.08, -8, 7], [.3, -34, 13], [.62, -6, 8], [-.74, -2, 6]].map(([u, v, r]) => E(u * x, v, r, r * .66, F('#d9863a')) + P(`M${u * x - r} ${v + 2}q${r} ${r} ${2 * r} 0`, S('#fff6dc', 4)))], cx, y, a) }
  return svg(w, h, [bg, spr, cf], [R(0, 0, w, h, F(bg.url)), rays(391, 450, 18, 900, F('#ffe35a') + ' opacity=".13"'),
    coil(430, 240, 90, 4), coil(360, 415, 110, 4), coil(400, 585, 180, 2),
    slab(462, 195, 235, 17), slab(308, 372, 245, -15), slab(432, 545, 285, 7),
    ...[[130, 270, 30, 4], [660, 230, 38, 9], [645, 385, 20, 2], [115, 470, 18, 7]].map(([x, y, r, s]) => rock(x, y, r, s, '#332c3d', '#8e829c', '#1b1522')),
    P('M160 110q-35 30 -35 70M620 90q45 30 48 75M120 380q-28 24 -26 55M668 455q26 24 24 56', S('#fff3c4', 12)),
    P('M205 640H577L645 745H137Z', `fill="#2b2431" stroke="#14070c" stroke-width="12" stroke-linejoin="round"`), R(235, 615, 312, 50, F('#574a5e'), 12),
    E(391, 700, 90, 34, F('#7c0d0d')), E(391, 688, 80, 32, F('#ff3b26')), P(star(391, 687, 7, 26, .5), F('#ffe35a')),
    P('M596 700L660 615', S('#14070c', 26)), C(664, 610, 27, F('#ffd21f')),
    P('M0 745L782 715V1000H0Z', F('#17080d')), P('M0 745L782 715', S('#ffd21f', 14)),
    ops(391, 852, 680, '#fff3df', '#ff3b26', '#17080d'),
    T('CLOUD STACK', {f: ['anton', 400], w: 440, x: 391, y: 950, a: .5, t: .06}, F('#ffd21f')),
    T('Gravity has been notified.', {f: ['space-grotesk', 700], s: 34, x: 391, y: 78, a: .5}, F('#fff3df')),
    script('pop it up', 325, 985, 18, 'stroke="#ff8a5c"')]) }}

D['junk-ops-rock-drop'] = {size: [782, 1000], draw(w, h) {
  const bg = lin(['#123a8c', '#0a1440']), tr = lin(['#ffb02a', '#ff5a10']), ball = rad(['#8d8796', '#413b4a', '#1c1822'], [.38, .32, .7])
  const track = 'M64 300C120 300 160 430 250 530S400 650 520 625'
  return svg(w, h, [bg, tr, ball], [R(0, 0, w, h, F(bg.url)), rays(380, 440, 24, 900, F('#4aa0ff') + ' opacity=".12"'),
    C(400, 420, 268, S('#0a0f30', 62)), C(400, 420, 268, S('#c8f31d', 34)), C(400, 420, 250, S('#f4ffc0', 6)),
    P('M105 420V700M215 520V700M95 500L225 630M225 500L95 630', S('#e0480c', 20)),
    P(track, S('#0a0f30', 92)), P(track, S(tr.url, 72)), P(track, S('#a82e00', 30)), P(track, S('#ffd9a0', 7, 'transform="translate(0 -28)"')),
    P('M150 215l78 78M230 190l55 82M330 215l15 85', S('#fff', 14, 'opacity=".8"')),
    C(385, 455, 122, `fill="${ball.url}" stroke="#0a0f30" stroke-width="12"`), P('M300 420L330 380L385 372M470 420L440 385M285 495L325 535L380 548M490 500L455 540', S('#16121c', 12)), P(star(388, 462, 7, 70, .48, .2), F('#c8f31d')), P('M300 405Q330 355 385 350', S('#fff', 11, 'opacity=".6"')),
    // spring and cloud bumper
    ...[0, 1, 2, 3].map(i => R(578, 560 + i * 30, 128, 28, F(i % 2 ? '#c71520' : '#ff3b30'), 14)),
    P('M555 562C515 545 540 485 585 500C585 450 660 440 680 488C730 470 770 535 722 562Q640 588 555 562Z', `fill="#16121c" stroke="#8d8796" stroke-width="6"`), P('M592 500Q610 475 640 478M690 500Q712 500 722 515', S('#8d8796', 9)),
    P('M430 690L478 615H740L760 690Z', `fill="#c8f31d" stroke="#0a0f30" stroke-width="12" stroke-linejoin="round"`), P(star(560, 652, 7, 32, .55), F('#0a0f30')), P('M620 652H718', S('#0a0f30', 14)), C(620, 652, 14, F('#dfe6f5')), C(718, 652, 14, F('#dfe6f5')),
    P('M0 715L782 690V1000H0Z', F('#c8f31d')),
    ops(391, 822, 690, '#fffbe8', '#ff5a10', '#0a0f30'),
    T('ROCK DROP', {f: ['anton', 400], w: 370, x: 391, y: 945, a: .5, t: .07}, F('#0a0f30')),
    P('M60 910H160M75 935H160M622 910H722M622 935H707', S('#0a0f30', 12)),
    T('Aim low. It will anyway.', {f: ['space-grotesk', 700], s: 34, x: 391, y: 86, a: .5}, F('#fff')),
    script('one rock many regrets', 240, 980, 15, 'stroke="#3d5a10"')]) }}

// ---- UPDRAFT: the launcher itself, seeds riding a green column
D['jireh-updraft'] = {size: [782, 1000], draw(w, h) {
  const bg = lin(['#ff9d3c', '#ffd58a', '#8fe0d4']), glass = lin([['#e9fff0', 0, .75], ['#9ff08a', .35, .45], ['#cbffb0', .7, .35], ['#ffffff', 1, .8]], [0, 0, 1, 0]), lid = lin(['#35507a', '#152443'])
  const jar = 'M278 330H504C505 500 530 610 625 730Q391 790 157 730C252 610 277 500 278 330Z'
  const seed = (x, y, r, c, d) => rot([E(0, 0, 54, 32, F(c)), P('M-54 0Q0 22 54 0Q40 32 0 32T-54 0Z', F(d)), E(-18, -13, 18, 8, F('#fff') + ' opacity=".85"'), P('M-50 2Q0 20 50 2', S('#fff', 5, 'opacity=".6"'))], x, y, r)
  const nm = type('UPDRAFT', {f: ['big-shoulders-display', 900], w: 470, x: 391, y: 290, a: .5, warp: W.arch(22)})
  return svg(w, h, [bg, glass, lid], [R(0, 0, w, h, F(bg.url)),
    ...[[40, 620, 120], [700, 520, 190], [90, 260, 90], [730, 180, 100]].map(([x, y, l]) => P(`M${x} ${y}v${-l}m-24 30l24 -30l24 30`, S('#fff', 13, 'opacity=".65"'))),
    P('M318 130V85Q318 62 345 62H437Q464 62 464 85V130', S('#e8561c', 26)),
    P(jar, F(glass.url)), P(jar, S('#2d6e68', 10)),
    P('M320 710C560 660 250 610 440 560S300 470 430 430S350 380 400 340', S('#fff', 20, 'opacity=".9"')), P('M450 715C250 660 540 610 345 545S480 450 350 405', S('#4ccf5a', 12, 'opacity=".8"')),
    seed(405, 420, -22, '#ff4d36', '#a81c14'), seed(335, 540, 18, '#2f8cff', '#12489c'), seed(455, 640, -14, '#6fd420', '#2f7d0c'),
    P('M305 350C305 500 285 590 215 705', S('#fff', 14, 'opacity=".8"')), dots(40, 5, 250, 360, 280, 340, 3, 10, F('#fff')),
    P('M150 155Q391 95 632 155L668 300Q391 372 114 300Z', `fill="${lid.url}" stroke="#0b1530" stroke-width="10" stroke-linejoin="round"`), P('M165 170Q391 115 617 170', S('#5d7fb0', 9)),
    R(366, 112, 50, 52, F('#9bd62c'), 8), C(128, 270, 24, F('#0b1530')), C(128, 270, 11, F('#c8ff4a')), C(654, 270, 24, F('#0b1530')), C(654, 270, 11, F('#c8ff4a')),
    O(nm.d, '#ff6a1f', '#fff4dc', 13),
    P('M135 735Q391 795 647 735L680 870Q391 935 102 870Z', `fill="#f6edd8" stroke="#0b1530" stroke-width="10" stroke-linejoin="round"`),
    T('SKY SEEDS', {f: ['big-shoulders-display', 900], w: 440, x: 391, y: 858, a: .5, t: .03}, F('#152443')),
    R(316, 892, 150, 34, F('#e8561c'), 10), P('M338 898V920M364 898V920M390 898V920M416 898V920M442 898V920', S('#8c2d08', 7)),
    T('They go up. Mostly.', {f: ['space-grotesk', 700], s: 36, x: 391, y: 966, a: .5}, F('#10323a')),
    script('seeds of the sky', 290, 40, 18, 'stroke="#7a3510"')]) }}

// ---- FIX FLOW: machined metal, one dial, blue into orange
D['fix-flow'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#2a3242', '#080a10']), metal = lin(['#f4f7fc', '#8b94a6', '#dfe4ee', '#6a7386']), blue = lin(['#8fe0ff', '#1478ff', '#0a3fb0']), org = lin(['#ffd27a', '#ff7a12', '#c94a00']), knob = lin(['#ffffff', '#7c8598', '#e8ecf4', '#565e70'], [0, 0, 1, 1])
  const word = (t, x, fill) => { const o = type(t, {f: ['unbounded', 900], s: 150, x, y: 205, skew: .22}); return {o, s: O(o.d, fill, '#05070c', 18) } }
  const tot = [['Fix', 0], ['&', 0], ['Flow', 0]].map(([t]) => type(t, {f: ['unbounded', 900], s: 150, skew: .22}).w), k = 860 / (tot[0] + tot[1] + tot[2] + 24)
  let x = 70; const logo = [['Fix', metal.url], ['&', org.url], ['Flow', blue.url]].map(([t, f], i) => { const o = type(t, {f: ['unbounded', 900], s: 150 * k, x, y: 215, skew: .22}); x += o.w + 12; return O(o.d, f, '#05070c', 18) }).join('')
  const swoosh = 'M90 320C400 320 465 390 530 505S700 660 910 645'
  return svg(w, h, [bg, metal, blue, org, knob], [R(0, 0, w, h, F(bg.url)), halftone(0, 0, 1000, 1000, 22, () => .1, F('#fff') + ' opacity=".12"'),
    P('M0 0H330L0 250Z', F(blue.url) + ' opacity=".55"'), P('M1000 1000H620L1000 700Z', F(org.url) + ' opacity=".6"'),
    logo,
    R(62, 292, 876, 450, F('#000') + ' opacity=".5"', 60), R(70, 275, 860, 450, `fill="${metal.url}" stroke="#05070c" stroke-width="10"`, 56), R(90, 295, 820, 410, F('#171c28'), 40),
    P(swoosh, S(blue.url, 44, 'opacity=".35"')), P('M90 320C400 320 465 390 530 505', S('#2a9dff', 22)), P('M530 505C595 620 700 660 910 645', S('#ff861c', 22)), P(swoosh, S('#fff', 5)),
    ...Array.from({length: 21}, (_, i) => { const a = (-135 + i * 13.5) * Math.PI / 180; return P(`M${275 + 152 * Math.sin(a)} ${552 - 152 * Math.cos(a)}L${275 + 170 * Math.sin(a)} ${552 - 170 * Math.cos(a)}`, S(i < 11 ? '#4cc4ff' : '#ff9a2e', 9)) }),
    C(285, 566, 135, F('#000') + ' opacity=".5"'), C(275, 552, 135, F(knob.url)), C(275, 552, 110, F(metal.url)), ...[105, 85, 65, 45].map(r => C(275, 552, r * .9, S('#fff', 3, 'opacity=".6"'))), P('M315 484L342 440', S('#171c28', 20)),
    R(610, 330, 265, 150, `fill="#05080f" stroke="#59657c" stroke-width="6"`, 18),
    ...Array.from({length: 9}, (_, i) => { const n = [3, 5, 7, 6, 4, 6, 3, 2, 4][i]; return Array.from({length: n}, (_, j) => R(630 + i * 26, 455 - j * 16, 18, 11, F(i < 5 ? '#4cc4ff' : '#ff9a2e'), 2)).join('') }),
    C(815, 560, 48, `fill="#05080f" stroke="#ff9a2e" stroke-width="8"`), P('M800 543a23 23 0 1 0 30 0M815 532v26', S('#ffb45c', 9)),
    T('ECHO MIX', {f: ['syncopate', 700], w: 830, x: 500, y: 852, a: .5, t: .1}, F(metal.url)),
    T('Turn it up. Then up again. again. again.', {f: ['space-grotesk', 700], s: 36, x: 500, y: 920, a: .5}, F('#8fd4ff')),
    script('twist for echo', 390, 965, 22, 'stroke="#ff9a2e"')]) }}

// ---- RIFT: riveted steel wordmark, three pads, sound rings
D['rift-drums'] = {size: [1000, 1000], draw(w, h) {
  const bg = rad(['#3a1b66', '#160a2c', '#05030b'], [.5, .35, .75]), steel = lin(['#ffffff', '#aab4c6', '#6d7689', '#e8edf6', '#848da0']), pad = rad(['#5b5f70', '#22242f', '#0c0d12'])
  const lime = '#c8ff2e', vio = '#a86bff'
  // three big glowing pads tipped toward the player, a stick over each side, rings bouncing off
  const drum = (x, y, r, c, a) => rot([E(0, 40, r * 1.14, r * .76, F(c) + ' opacity=".18"'), P(`M${-r} 0V46A${r} ${r * .62} 0 0 0 ${r} 46V0Z`, `fill="#232636" stroke="#05030b" stroke-width="8"`), P(`M${-r * .72} ${r * .44}v34M0 ${r * .62}v38M${r * .72} ${r * .44}v34`, S('#8d93a8', 12)), E(0, 0, r, r * .62, `fill="${c}" stroke="#05030b" stroke-width="8"`), E(0, 0, r * .84, r * .51, F(pad.url)), E(0, 0, r * .56, r * .33, S(c, 7)), E(0, 0, r * .24, r * .14, F(c))], x, y, a)
  const stick = (x1, y1, x2, y2) => P(`M${x1} ${y1}L${x2} ${y2}`, S('#05030b', 34)) + P(`M${x1} ${y1}L${x2} ${y2}`, S('#f3d9a4', 20)) + C(x2, y2, 19, `fill="#fff4d8" stroke="#05030b" stroke-width="7"`)
  const hit = (x, y, rx, c) => [1, 1.3].map((k, i) => P(`M${x - rx * k} ${y - 14 * i}Q${x} ${y - rx * .85 * k} ${x + rx * k} ${y - 14 * i}`, S(c, 10 - i * 4, `opacity="${1 - i * .4}"`))).join('')
  const nm = type('RIFT', {f: ['anton', 400], w: 560, h: 215, x: 500, y: 700, a: .5})
  const sub = type('ECHO DRUMS', {f: ['londrina-solid', 900], w: 610, x: 500, y: 820, a: .5, skew: .16})
  const zig = 'M0 858H330l25 -16l30 36l35 -54l40 68l38 -48l28 24l25 -10H1000'
  return svg(w, h, [bg, steel, pad], [R(0, 0, w, h, F(bg.url)),
    hit(500, 180, 130, lime), hit(235, 275, 95, vio), hit(765, 275, 95, vio),
    drum(245, 340, 140, vio, -13), drum(755, 340, 140, vio, 13), drum(500, 270, 185, lime, 0),
    stick(80, 120, 215, 315), stick(920, 120, 785, 315),
    P(spark(215, 318, 44), F('#fff')), P(spark(785, 318, 44), F('#fff')),
    O(nm.d, steel.url, '#05030b', 30, '#05030b'), P(nm.d, S('#fff', 4)),
    ...[[nm.x0 + 22, nm.y0 + 20], [nm.x1 - 24, nm.y0 + 20], [nm.x0 + 22, nm.y1 - 22]].map(([x, y]) => C(x, y, 9, `fill="#d9dfea" stroke="#3d4456" stroke-width="4"`)),
    O(sub.d, lime, '#05030b', 16),
    P(zig, S(lime, 8)),
    T('The neighbors are now in the band.', {f: ['space-grotesk', 700], s: 34, x: 500, y: 954, a: .5}, F('#e7dcff')),
    script('hit the rift', 415, 60, 22, `stroke="${vio}"`)]) }}
