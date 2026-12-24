import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, ngon, spark, rays, waves, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const S = (col, sw, more = '') => `fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const F = (col, more = '') => `fill="${col}" ${more}`
const at = (x, y, s, r, inside, sx = 1) => G(inside, `transform="translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s})"`)
// lettering with stacked outlines: layers are [stroke colour, width] from the outside in
const word = (text, o, fill, layers = [], drop) => { const d = type(text, o).d; return (drop ? P(d, `transform="translate(${drop[0]} ${drop[1]})" ${F(drop[2])} stroke="${drop[2]}" stroke-width="${layers[0]?.[1] ?? 0}" stroke-linejoin="round"`) : '') + layers.map(([c, sw]) => P(d, S(c, sw))).join('') + P(d, F(fill)) }
// a tyre with tread blocks, a rim and spokes
const wheel = (x, y, r, {tyre = '#17121a', rim = '#d9dee8', hub = '#8b93a5', knob = 22, spokes = 9, turn = 0} = {}) => {
  let g = P(poly(Array.from({length: knob * 4}, (_, i) => { const a = turn + i / (knob * 4) * 2 * Math.PI, q = i % 4 < 2 ? r : r * .9; return [x + q * Math.sin(a), y - q * Math.cos(a)] })), F(tyre) + ' stroke="' + tyre + '" stroke-width="6" stroke-linejoin="round"')
  g += C(x, y, r * .8, S('#fff', r * .025, 'opacity=".18"')) + C(x, y, r * .62, F(rim)) + C(x, y, r * .52, F(tyre))
  for (let i = 0; i < spokes; i++) { const a = turn + i * 2 * Math.PI / spokes; g += P(line([[x, y], [x + r * .56 * Math.sin(a), y - r * .56 * Math.cos(a)]]), S(rim, r * .065)) }
  return g + C(x, y, r * .2, F(hub)) + C(x, y, r * .08, F(tyre)) + P(`M${x - r * .7} ${y - r * .35}A${r * .78} ${r * .78} 0 0 1 ${x - r * .1} ${y - r * .77}`, S('#fff', r * .05, 'opacity=".4"'))
}

// ================= DIRT ANGEL: hot pink, chrome wings, bikes in the air =================
// dirt bike drawn around 0,0: about 860 wide, faces right
const bike = ({body, dark, frame, lite}) => [
  wheel(-275, 110, 158, {rim: '#e9edf5', turn: .1}), wheel(285, 110, 158, {rim: '#e9edf5', turn: .2}),
  // swing arm and fork
  P('M-275 110L-60 60', S('#141018', 46)), P('M-275 110L-60 60', S('#cfd6e4', 26)),
  P('M285 110L170 -190', S('#141018', 50)), P('M285 110L215 -70', S('#e9edf5', 28)), P('M225 -46L170 -190', S(frame, 32)),
  // exhaust
  P('M20 100C-80 120 -60 -10 -200 -40L-330 -92', S('#141018', 52)), P('M20 100C-80 120 -60 -10 -200 -40', S('#b8a089', 30)), P('M-170 -28L-345 -98', S('#e3e8f2', 38)), P('M-180 -42L-335 -104', S('#fff', 7)),
  // frame and engine
  P('M-60 70L-110 -90L150 -150L70 105Z', S('#141018', 44)), P('M-60 70L-110 -90L150 -150L70 105Z', S(frame, 22)),
  P('M-80 0L60 -30L100 30L70 115L-40 125L-95 70Z', F('#7d8598') + ' stroke="#141018" stroke-width="12" stroke-linejoin="round"'),
  [0, 1, 2, 3, 4].map(i => P(`M${-60 + i * 3} ${-18 + i * 17}L${62 + i * 6} ${-44 + i * 17}`, S('#e3e8f2', 9))).join(''),
  C(5, 82, 40, F('#c9cfdd') + ' stroke="#141018" stroke-width="10"'), C(5, 82, 16, F('#141018')),
  // rear fender and side plate
  P('M-400 -150C-300 -190 -180 -170 -60 -140L30 -130L-60 -20L-160 -70C-240 -110 -300 -110 -400 -150Z', F(body) + ' stroke="#141018" stroke-width="12" stroke-linejoin="round"'),
  P('M-150 -115L0 -110L-55 -40Z', F(dark)),
  // seat
  P('M-270 -170C-160 -205 -60 -178 40 -185L90 -160L60 -130L-60 -138Z', F('#1d1722') + ' stroke="#141018" stroke-width="10" stroke-linejoin="round"'),
  // tank and shroud
  P('M-20 -180C40 -240 140 -240 185 -190L235 -60L130 -20L70 -110L-10 -125Z', F(body) + ' stroke="#141018" stroke-width="12" stroke-linejoin="round"'),
  P('M60 -175L165 -185L205 -80L150 -55L105 -130Z', F(lite)), P('M5 -185C50 -225 120 -228 165 -200', S('#fff', 10, 'opacity=".7"')),
  // front fender
  P('M170 -130C250 -185 350 -175 430 -110C340 -135 270 -115 220 -80Z', F(body) + ' stroke="#141018" stroke-width="12" stroke-linejoin="round"'),
  // bars
  P('M170 -190L140 -285L75 -300', S('#141018', 28)), P('M95 -297L45 -310', S(body, 34)), P('M140 -285L200 -305', S('#141018', 24)),
  // number plate
  at(208, -186, 1, 10, [P('M-52 -68L52 -62L62 34Q10 66 -40 40Z', F('#fff') + ' stroke="#141018" stroke-width="11" stroke-linejoin="round"'), T('14', {f: ['racing-sans-one', 400], h: 62, x: 4, y: 14, a: .5}, F('#141018'))]),
].join('')

const wing = (x, y, s, flip) => at(x, y, s, 0, [0, 1, 2, 3].map(i => P(`M0 ${-52 + i * 30}C90 ${-78 + i * 30} 170 ${-96 + i * 34} ${262 - i * 48} ${-104 + i * 40}C${214 - i * 40} ${-58 + i * 36} ${130 - i * 20} ${-28 + i * 32} 0 ${-22 + i * 30}Z`, F('#eef1f8') + ' stroke="#1b0b18" stroke-width="10" stroke-linejoin="round"') + P(`M20 ${-40 + i * 30}C90 ${-58 + i * 31} 150 ${-74 + i * 35} ${220 - i * 44} ${-86 + i * 39}`, S('#9aa3b8', 8))).join(''), flip ? -1 : 1)
const daLogo = (y, k = 1) => { const o = {f: ['shrikhand', 400], w: 610 * k, x: 500, y, a: .5}, b = type('dirt Angel', o), my = (b.y0 + b.y1) / 2; return wing(500 - 250 * k, my, .72 * k, true) + wing(500 + 250 * k, my, .72 * k) + word('dirt Angel', o, '#ff3d9a', [['#1b0b18', 40 * k], ['#fff', 22 * k], ['#c3126a', 7 * k]], [0, 14 * k, '#1b0b18']) + P(spark(b.x0 + 140 * k, b.y0 + 6, 34 * k), F('#fff')) + P(spark(b.x1 - 6, b.y1 - 8, 26 * k), F('#fff')) }
const checker = (x, y, cols, rows, s, col) => { let d = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2 === 0) d += `M${x + i * s} ${y + j * s}h${s}v${s}h${-s}z`; return P(d, F(col)) }
const dirt = (x, y, n, seed, cols) => { const r = rng(seed); return Array.from({length: n}, () => { const a = r(), q = 5 + r() ** 2 * 26, u = x - a * 360 + r() * 70, v = y - r() * 190 * a + r() * 50; return P(ngon(u, v, 5 + (r() * 3 | 0), q * (1 - a * .5), r() * 6), F(cols[r() * cols.length | 0])) }).join('') }

D['dirt-angel-14'] = {size: [1000, 933], draw(w, h) {
  const sky = lin(['#2b0a35', '#a8135f', '#ff5c8a', '#ffc08a'])
  return svg(w, h, [sky], [R(0, 0, w, h, F(sky.url)), rays(560, 560, 28, 900, F('#fff', 'opacity=".07"')),
    C(850, 345, 78, F('#ffe3d3')), C(825, 325, 17, F('#f3b9b0')), C(880, 370, 24, F('#f3b9b0')), C(140, 395, 34, F('#ffd0e4')),
    checker(0, 0, 25, 2, 40, '#160611'),
    T('#14', {f: ['racing-sans-one', 400], h: 250, x: 66, y: 580}, F('#fff', 'opacity=".2"')),
    P('M0 800L90 735L170 770L300 700L370 790L520 760L690 820L860 700L1000 745V933H0Z', F('#6d1147')),
    P('M0 800C120 800 250 760 340 830C520 900 760 850 1000 790V933H0Z', F('#2a0820')),
    dirt(330, 750, 90, 4, ['#2a0820', '#6d1147', '#ffb27a', '#ff5c8a']),
    E(560, 790, 300, 22, F('#12040d', 'opacity=".55"')),
    at(525, 555, .93, -13, bike({body: '#ff2e91', dark: '#1b0b18', frame: '#ff78bb', lite: '#fff'})),
    R(0, 815, w, 118, F('#1b0b18')), P('M0 815H1000', S('#ff2e91', 12)),
    daLogo(205),
    T('DIRT ANGEL #14', {f: ['racing-sans-one', 400], w: 880, x: 500, y: 909, a: .5}, F('#fff')),
    T('halo sold separately', {f: ['space-grotesk', 700], s: 36, x: 60, y: 334}, F('#fff'))]) }}

D['vendor/toys__dirt-angel-trail-racer'] = {size: [1000, 700], draw(w, h) {
  const sky = lin(['#06222e', '#0b6c78', '#3fd6c2', '#d9ffd9'])
  const hill = (y, amp, col, s) => { const r = rng(s), pts = [[0, 700], [0, y]]; for (let x = 100; x <= 1000; x += 100) pts.push([x, y + (r() - .5) * amp]); pts.push([1000, 700]); return P(poly(pts), F(col)) }
  return svg(w, h, [sky], [R(0, 0, w, h, F(sky.url)), C(150, 320, 62, F('#effff0')), E(150, 320, 112, 22, S('#effff0', 9, 'opacity=".8" transform="rotate(-18 150 320)"')),
    hill(410, 130, '#0f5663', 3), hill(480, 90, '#0a3a47', 9),
    // the ridge it just left
    P('M0 700V640C150 640 330 610 500 512L560 548L640 600C760 640 880 590 1000 570V700Z', F('#1b0b18')), P('M60 632C200 626 350 590 500 512', S('#ff3d9a', 10)),
    [0, 1, 2, 3].map(i => P(`M${30 + (i % 2) * 50} ${240 + i * 46}H${230 + (i % 3) * 36}`, S(i % 2 ? '#ff3d9a' : '#fff', 12, 'opacity=".75"'))).join(''),
    dirt(450, 540, 130, 11, ['#1b0b18', '#1b0b18', '#ff3d9a', '#d9ffd9', '#0a3a47']),
    at(628, 338, .69, -23, bike({body: '#ff2e91', dark: '#1b0b18', frame: '#e3e8f2', lite: '#3fd6c2'})),
    dirt(470, 570, 36, 23, ['#1b0b18', '#ff3d9a', '#d9ffd9']),
    G(daLogo(155, .62), 'transform="translate(-184 -26)"'),
    P('M0 588L620 588L590 700H0Z', F('#ff2e91')), checker(626, 646, 14, 2, 27, '#ff2e91'),
    T('TRAIL RACER', {f: ['racing-sans-one', 400], w: 520, x: 42, y: 662}, F('#fff')),
    T('takes the long way. fast.', {f: ['space-grotesk', 700], s: 29, x: 958, y: 626, a: 1}, F('#d9ffd9'))]) }}

// ================= RADBUG: toy-brick colours, rubber plate, four fat tyres =================
const RC = ['#ff3b30', '#ffd21e', '#2b7bff', '#f4f6fb', '#49c92d', '#ff8a1c']
const spring = (x1, y1, x2, y2, col) => { const n = 9, pts = [], dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), px = -dy / l * 22, py = dx / l * 22; for (let i = 0; i <= n; i++) pts.push([x1 + dx * i / n + (i % 2 ? px : -px), y1 + dy * i / n + (i % 2 ? py : -py)]); return P(line([[x1, y1], [x2, y2]]), S('#c9ced9', 16)) + P(line(pts), S(col, 11)) }
const buggy = () => { const ink = ' stroke="#0a0d18" stroke-width="11" stroke-linejoin="round"'; return [
  wheel(150, -30, 100, {rim: '#ff8a1c', hub: '#ffd21e', knob: 14, spokes: 6}), wheel(-245, -20, 108, {rim: '#ff8a1c', hub: '#ffd21e', knob: 14, spokes: 6, turn: .3}),
  // cage
  P('M-190 -100L-110 -240L90 -240L170 -110', S('#0a0d18', 34)), P('M-190 -100L-110 -240L90 -240L170 -110M-20 -238V-110', S('#4b5268', 15)),
  [-80, -20, 40].map(x => E(x + 10, -258, 26, 20, F('#ffe98a') + ink)).join(''),
  P('M-240 -90L-130 -130H70L130 -95L270 -75L300 -10L200 40H-200L-260 0Z', F('#2b5bff') + ink),
  P('M-130 -205H20L75 -122H-165Z', F('#8fd4ff') + ink), P('M-112 -192L-60 -192L-112 -135Z', F('#fff', 'opacity=".7"')),
  P('M70 -130L255 -85L275 -55L60 -85Z', F('#b8f21a') + ink),
  P('M-200 -40H150L120 5H-180Z', F('#151a2e')), [-150, -105, -60].map(x => P(`M${x} -35l28 0l-24 34l-28 0z`, F('#b8f21a'))).join(''),
  P('M-230 -78L-140 -112', S('#8fb0ff', 14)),
  // front bumper
  P('M230 0L350 10L360 70L300 95L215 60Z', F('#b8f21a') + ink), P('M260 30h70M262 55h55', S('#151a2e', 12)),
  C(292, -28, 24, F('#fff7b0') + ink),
  spring(-180, -20, -230, 85, '#ff3b30'), spring(150, -10, 215, 100, '#ff3b30'),
  wheel(-240, 100, 128, {rim: '#ff8a1c', hub: '#ffd21e', knob: 15, spokes: 6, turn: .15}), wheel(225, 110, 136, {rim: '#ff8a1c', hub: '#ffd21e', knob: 15, spokes: 6, turn: .4}),
].join('') }
const pad = () => [P('M-130 -50Q-130 -95 -80 -90Q0 -66 80 -90Q130 -95 130 -50L150 70Q150 130 100 105L55 52H-55L-100 105Q-150 130 -150 70Z', F('#1b2036') + ' stroke="#b8f21a" stroke-width="12" stroke-linejoin="round"'),
  [-68, 68].map(x => C(x, -15, 38, F('#ff8a1c')) + C(x, -15, 27, F('#0a0d18')) + C(x - 6, -21, 15, F('#59627d'))).join(''), C(0, -30, 11, F('#ff3b30')), C(0, 8, 11, F('#2b7bff')), P('M-92 -102L-108 -180', S('#c9ced9', 10)), C(-108, -186, 14, F('#ff3b30'))].join('')
D['vendor/gear__radbug-remote-runner'] = {size: [1000, 714], draw(w, h) {
  const bg = rad(['#2f6bff', '#10276e', '#070d2b'], [.45, .55, .75]), o = {f: ['bungee', 400], w: 790, x: 500, y: 196, a: .5, warp: W.arch(26), each: (i) => ({s: i === 0 ? 1.16 : 1, r: i % 2 ? 3 : -3})}
  const full = type('RADBUG', o)
  // one colour per letter: clip the whole word into columns
  const cuts = [.0, .192, .355, .515, .675, .84, 1].map(u => full.x0 + full.w * u)
  return svg(w, h, [bg, ...RC.map((c, i) => `<clipPath id="rb25-${i}"><rect x="${cuts[i]}" y="0" width="${cuts[i + 1] - cuts[i]}" height="300"/></clipPath>`)], [R(0, 0, w, h, F(bg.url)),
    rays(470, 450, 22, 800, F('#fff', 'opacity=".06"')),
    P('M0 560L1000 500V714H0Z', F('#0a0d18')), P('M0 560L1000 500', S('#b8f21a', 14)),
    // rubber plate with bolts
    P('M80 40Q110 14 190 30H350L400 12H610L660 30H810Q900 14 925 45L950 190Q950 245 885 238L800 222H200L115 240Q48 245 52 190Z', F('#151a2e') + ' stroke="#59627d" stroke-width="10" stroke-linejoin="round"'),
    [[92, 62], [912, 62], [90, 204], [912, 204]].map(([x, y]) => C(x, y, 15, F('#c9ced9')) + P(`M${x - 8} ${y}h16`, S('#3a4058', 6))).join(''),
    P(full.d, S('#000', 30)), P(full.d, S('#fff', 14)), RC.map((c, i) => P(full.d, F(c, `clip-path="url(#rb25-${i})"`))).join(''),
    E(400, 616, 340, 24, F('#000', 'opacity=".7"')),
    [0, 1, 2].map(i => P(`M${20 + i * 12} ${380 + i * 55}h${100 - i * 20}`, S('#ffd21e', 14))).join(''),
    at(430, 468, .9, -5, buggy()),
    at(852, 410, .84, 8, pad()),
    [0, 1, 2].map(i => P(`M${768 - i * 16} ${284 - i * 22}q22 -20 48 -12`, S('#b8f21a', 9))).join(''),
    P('M40 640H600L570 700H40Z', F('#ffd21e')),
    T('RADBUG RUNNER', {f: ['bungee', 400], w: 500, x: 58, y: 688}, F('#0a0d18')),
    T('climbs the sofa. twice.', {f: ['outfit', 800], s: 34, x: 958, y: 682, a: 1}, F('#fff'))]) }}

// ================= ZOOMKIN: night blue, orange slash, hover =================
D['zoomkin'] = {size: [1000, 400], draw(w, h) {
  const bg = lin(['#031041', '#0636b8', '#031041'], [0, 0, 1, 1]), glow = rad([['#7fe9ff', 0, 1], ['#1a7cff', .5, .7], ['#1a7cff', 1, 0]]), o = {f: ['racing-sans-one', 400], w: 530, x: 44, y: 196}
  const deck = 'M530 278L560 260H860C885 260 900 240 915 215L945 218C935 285 900 305 850 305H565Z'
  return svg(w, h, [bg, glow], [R(0, 0, w, h, F(bg.url)),
    P('M560 0H790C700 90 560 110 470 175L900 170C740 250 600 330 500 400H260C400 300 520 250 640 218L260 222C360 130 500 110 560 0Z', F('#1668ff', 'opacity=".55"')),
    P('M1000 0C900 80 800 110 690 190C800 160 880 160 1000 90Z', F('#ff6a13')), P('M1000 112C900 170 850 190 760 250C860 232 930 225 1000 180Z', F('#ff9b2f')), dots(70, 6, 600, 0, 400, 260, 1.5, 6, F('#fff', 'opacity=".8"')),
    E(576, 380, 150, 30, F(glow.url)), E(844, 380, 140, 30, F(glow.url)),
    [0, 1, 2].map(i => P(`M${240 - i * 40} ${246 + i * 24}H${420 - i * 20}`, S(i % 2 ? '#ff6a13' : '#8fd4ff', 9))).join(''),
    // scooter
    `<g transform="translate(-174 -15) scale(1.2)">`,
    // stem: a lit tube with a folding collar and a brake cable
    P('M730 74C700 130 760 190 790 250', S('#02071c', 9)), P('M815 272L752 62', S('#02071c', 42)), P('M815 272L752 62', S('#2b3a6e', 30)), P('M809 272L746 64', S('#6f8ae0', 9)), P('M806 262L749 72', S('#cfe0ff', 3)), P('M825 268L764 66', S('#ff6a13', 6)),
    at(797, 212, 1, -17, [R(-23, -17, 46, 34, F('#c5cede') + ' stroke="#02071c" stroke-width="6"', 6), P('M-19 -7H19', S('#fff', 5)), P('M-19 8H19', S('#6b768f', 5)), C(24, 0, 9, F('#ff6a13') + ' stroke="#02071c" stroke-width="4"')]),
    // bars and ribbed grips
    P('M686 70L826 44', S('#02071c', 24)), P('M690 69L822 45', S('#c5cede', 12)),
    [[702, 67], [808, 47]].map(([x, y]) => at(x, y, 1, -10.5, [R(-28, -17, 56, 34, F('#1e6fe8') + ' stroke="#02071c" stroke-width="6"', 13), R(-22, -12, 44, 9, F('#8fd4ff'), 4), [-14, -2, 10].map(k => P(`M${k} 2v12`, S('#0b2a78', 5))).join('')])).join(''),
    R(668, 61, 10, 30, F('#ff6a13') + ' stroke="#02071c" stroke-width="4" transform="rotate(-10 673 76)"', 4), R(833, 30, 10, 30, F('#ff6a13') + ' stroke="#02071c" stroke-width="4" transform="rotate(-10 838 45)"', 4),
    C(754, 58, 21, F('#02071c')), C(754, 58, 15, F('#ff6a13')), C(749, 53, 5, F('#ffd2ab')),
    // deck: thick side, grip tape, vents, tail light
    P('M530 278L560 258H860C885 258 900 236 915 213L949 217C940 290 905 312 850 312H565Z', F('#1a2a66') + ' stroke="#02071c" stroke-width="10" stroke-linejoin="round"'),
    P('M536 280H850C895 280 925 260 944 222C936 285 902 306 850 306H566Z', F('#0a1438')), P('M545 277H855C892 277 915 258 934 226', S('#7f9cf0', 5)),
    P('M562 259H852', S('#05091c', 14)), Array.from({length: 17}, (_, i) => P(`M${572 + i * 16} 264l8 -10`, S('#7784ad', 3))).join(''),
    P('M560 250H860C884 250 898 232 913 211', S('#ff6a13', 6)), [0, 1, 2, 3, 4].map(i => P(`M${640 + i * 22} 287l12 14`, S('#8ff0ff', 7))).join(''),
    [580, 768, 845].map(x => C(x, 293, 7, F('#c5cede')) + C(x, 293, 3, F('#02071c'))).join(''), at(929, 233, 1, 28, R(-6, -13, 12, 26, F('#ff3b30') + ' stroke="#02071c" stroke-width="4"', 5)),
    P('M528 279l38 -16l2 30z', F('#fff') + ' stroke="#02071c" stroke-width="5" stroke-linejoin="round"'),
    // hover pads
    [[625, 62], [848, 58]].map(([x, rx]) => P(`M${x - rx} 311v8a${rx} 14 0 0 0 ${rx * 2} 0v-8z`, F('#566a9c') + ' stroke="#02071c" stroke-width="6"') + E(x, 311, rx, 12, F('#c5cede') + ' stroke="#02071c" stroke-width="6"') + E(x, 320, rx * .72, 9, F('#8ff0ff')) + E(x, 320, rx * .35, 4, F('#fff'))).join(''),
    '</g>',
    word('Zoomkin', o, '#fff', [['#02071c', 20]], [10, 10, '#ff6a13']),
    T('feet on. ground off.', {f: ['space-grotesk', 700], s: 38, x: 48, y: 362}, F('#bfe2ff')),
    script('hover class two', 52, 56, 24, 'stroke="#6fb8ff"')]) }}

// ================= FOAMLINE: one family, three flavours =================
const foam = ({bg, deep, mid, hot, cream, say, layout}) => ({size: [1000, 903], draw(w, h) {
  const g = rad([mid, bg, deep], [.6, .5, .75])
  const track = {
    bend: 'M70 390C420 300 900 340 880 500C860 640 560 590 340 640C200 672 130 700 80 745',
    loop: 'M70 400C330 380 520 700 690 660C900 610 880 340 680 350C470 362 500 650 330 700C230 728 150 735 75 745',
    wave: 'M70 420C230 300 330 620 500 560C660 500 660 340 800 380C960 430 900 650 720 660C500 672 300 640 80 745',
  }[layout]
  // squeeze the run into the field between the masthead and the name
  const run = track.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${x} ${Math.round(+y * .8 + 56)}`)
  const nums = run.match(/-?\d+/g).map(Number), samples = []
  for (let i = 2, px = nums[0], py = nums[1]; i < nums.length; i += 6) { const [x1, y1, x2, y2, x, y] = nums.slice(i, i + 6); for (let k = 1; k <= 60; k++) { const t = k / 60, u = 1 - t; samples.push([u ** 3 * px + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x, u ** 3 * py + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y]) } px = x; py = y }
  const len = [0]; samples.slice(1).forEach((q, i) => len.push(len[i] + Math.hypot(q[0] - samples[i][0], q[1] - samples[i][1])))
  const spot = f => { const i = Math.max(1, len.findIndex(l => l >= f * len[len.length - 1])), a = samples[i - 1], b = samples[i]; return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI] }
  const [ox, oy] = spot({bend: .36, loop: .5, wave: .46}[layout]), r = 50, bx = ox, by = oy - 30
  // the track comes in pieces: four lengths in two colours, with side walls, a floor and a groove for the ball
  const dash = (col, sw) => P(run, `pathLength="100" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="25 25"`)
  const flat = (col, sw, more = '') => P(run, `fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" ${more}`)
  const pieces = sw => flat(cream, sw) + dash(hot, sw)
  const shade = (sw, op, col = '#000') => flat(col, sw, `opacity="${op}"`)
  const tab = 'M0 -13H12C10 -40 62 -38 62 0C62 38 10 40 12 13H0'
  const tube = () => [G([shade(150, 1, deep), pieces(136), shade(136, .45)], 'transform="translate(0 28)"'),
    shade(150, 1, deep), pieces(136), shade(136, .4, '#fff'), pieces(118), shade(90, .42), pieces(72), shade(72, .1), shade(16, .32),
    [.25, .5, .75].map((f, i) => { const [x, y, a] = spot(f), col = i % 2 ? hot : cream, other = i % 2 ? cream : hot; return at(x, y, 1.05, a, [P('M0 -66V66', S(deep, 7)), P(tab, F(col)), P(tab, F('#000', 'opacity=".1"')), P(tab, S(deep, 7)), P('M2 -9V9', S(col, 8, 'opacity=".9"'))]) }).join('')].join('')
  const pores = dots(260, layout.length * 7, 0, 320, 1000, 460, 2, 6, F('#fff', 'opacity=".25"'))
  const shield = at(112, 122, 1, 0, [P('M-66 -80H70L58 44L-6 92L-70 44Z', F(cream) + ` stroke="${deep}" stroke-width="10" stroke-linejoin="round"`), P('M-58 58L58 -10L52 40L-6 84Z', F(hot)), T('F', {f: ['racing-sans-one', 400], h: 112, x: -4, y: 48, a: .5}, F(deep))])
  const n = type('FOAMLINE', {f: ['anton', 400], w: 720, x: 212, y: 196, skew: .2})
  return svg(w, h, [g], [R(0, 0, w, h, F(g.url)), halftone(0, 250, 1000, 550, 30, (u, v) => .3 * v, F(deep, 'opacity=".5"')),
    R(0, 0, w, 236, F(deep)), P('M0 236H1000L1000 252L0 268Z', F(hot)), shield,
    P(n.d, F(cream)), `<clipPath id="fn25-${layout}"><rect x="${212 + 720 * .5}" y="0" width="500" height="300"/></clipPath>`, P(n.d, F(hot, `clip-path="url(#fn25-${layout})"`)),
    tube(),
    pores,
    E(bx + 8, by + 66, 76, 18, F('#000', 'opacity=".35"')), C(bx, by, r + 8, F(deep)), C(bx, by, r, F(hot)), C(bx - 20, by - 22, r * .42, F('#fff', 'opacity=".35"')), C(bx - 27, by - 30, r * .16, F('#fff')),
    [0, 1, 2].map(i => P(`M${bx - 100 - i * 10} ${by - 40 + i * 34}h-${80 - i * 14}`, S(cream, 11))).join(''),
    R(0, 768, w, 135, F(deep)),
    T('ROLL TRACK', {f: ['anton', 400], w: 540, x: 46, y: 866, skew: .2}, F(cream)),
    say.map((s, i) => T(s, {f: ['space-grotesk', 700], s: 34, x: 950, y: 827 + i * 40, a: 1}, F(i ? hot : cream))).join('')]) }})
D['foamline'] = foam({bg: '#d9530c', deep: '#161a2b', mid: '#ff9a3d', hot: '#ff6d14', cream: '#fff0d2', say: ['soft bends.', 'hard racing.'], layout: 'bend'})
D['foamline-grape'] = foam({bg: '#5b18a8', deep: '#1d0838', mid: '#9b4dee', hot: '#b25cff', cream: '#f1e3ff', say: ['now with', 'a full loop.'], layout: 'loop'})
D['foamline-surf'] = foam({bg: '#0a8f68', deep: '#062a2c', mid: '#3fe0a0', hot: '#17d97e', cream: '#e4fff0', say: ['ride the', 'double wave.'], layout: 'wave'})

// ================= BREAK FORM: concrete, one orange slash =================
const block = (x, y, bw, bh, r, col, top) => at(x, y, 1, r, [P(`M${-bw / 2} ${-bh / 2}l22 -20h${bw}l-22 20z`, F(top)), P(`M${bw / 2} ${-bh / 2}l22 -20v${bh}l-22 20z`, F('#000', 'opacity=".35"')), R(-bw / 2, -bh / 2, bw, bh, F(col) + ' stroke="#16161a" stroke-width="5"'), dots(16, (x * y | 0) + 3, -bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16, 2, 6, F('#000', 'opacity=".22"'))])
D['drop-wall'] = {size: [1000, 839], draw(w, h) {
  const bg = lin(['#cfc9bf', '#8f8a82']), L = ['#ecebe6', '#fff'], Dk = ['#45454c', '#66666e']
  const b = (x, y, bw, r, c) => block(x, y, bw, 82, r, c[0], c[1])
  return svg(w, h, [bg], [R(0, 0, w, h, F(bg.url)), R(0, 640, w, 200, F('#2b2b30')),
    P('M0 0H170L0 330Z', F('#ff6414')), P('M200 0H260L0 510V390Z', F('#1d1d22')),
    E(440, 660, 380, 30, F('#000', 'opacity=".4"')),
    // B of blocks
    b(235, 605, 210, 0, L), b(180, 519, 100, 0, L), b(255, 433, 250, 0, L), b(180, 347, 100, 0, L), b(346, 562, 80, 0, L), b(346, 345, 80, 7, L), b(262, 270, 230, 12, L),
    // F falling
    b(500, 605, 100, 0, Dk), b(500, 519, 100, 0, Dk), b(560, 433, 220, 3, Dk), b(560, 336, 100, 17, Dk), b(680, 285, 190, 34, Dk), b(690, 590, 90, -28, Dk),
    P('M452 190L408 330L452 405L396 520L438 560L405 665', S('#ff6414', 18)),
    [[410, 215, 26], [700, 420, 20], [755, 510, 34], [380, 160, 16], [620, 215, 22]].map(([x, y, q], i) => P(ngon(x, y, 5, q, i), F(i % 2 ? '#ecebe6' : '#45454c'))).join(''),
    // digger arm
    P('M985 520L860 270L690 380', S('#16161a', 66)), P('M985 520L860 270L690 380', S('#ff6414', 44)), P('M955 440L875 300', S('#c9ccd4', 13)), C(860, 270, 24, F('#16161a')), C(860, 270, 9, F('#c9ccd4')),
    P('M720 345L650 355L615 445L660 435L668 468L702 438L712 470L745 425Z', F('#3a3a42') + ' stroke="#16161a" stroke-width="10" stroke-linejoin="round"'), C(700, 375, 17, F('#c9ccd4')),
    R(840, 500, 200, 110, F('#ff6414') + ' stroke="#16161a" stroke-width="10"', 16), R(880, 515, 80, 55, F('#8fb6c9') + ' stroke="#16161a" stroke-width="8"', 8),
    R(790, 600, 260, 76, F('#16161a'), 38), [835, 900, 965].map(x => C(x, 638, 24, F('#77767d')) + C(x, 638, 8, F('#16161a'))).join(''),
    T('BREAK FORM', {f: ['big-shoulders-display', 900], w: 660, x: 286, y: 156}, F('#1d1d22')),
    T('build it. regret nothing.', {f: ['space-grotesk', 700], s: 33, x: 946, y: 204, a: 1}, F('#1d1d22')),
    R(0, 690, w, 150, F('#1d1d22')), P('M0 690H1000', S('#ff6414', 14)),
    T('DROP WALL', {f: ['big-shoulders-display', 900], w: 900, h: 100, x: 500, y: 816, a: .5}, F('#ff6414'))]) }}

// ================= BOLT CREW: hazard yellow and blue =================
const gear = (x, y, r, col, n = 10) => P(poly(Array.from({length: n * 4}, (_, i) => { const a = (i + .5) / (n * 4) * 2 * Math.PI, q = i % 4 < 2 ? r : r * .78; return [x + q * Math.sin(a), y - q * Math.cos(a)] })) + `M${x - r * .36} ${y}a${r * .36} ${r * .36} 0 1 0 ${r * .72} 0a${r * .36} ${r * .36} 0 1 0 ${-r * .72} 0`, F(col, 'fill-rule="evenodd"'))
const boltLogo = (x, y, wd, a = 0) => word('BOLT CREW', {f: ['bowlby-one', 400], w: wd, x, y, a}, '#ffcb14', [['#0a1330', wd * .075], ['#2454c9', wd * .042]])
const stripes = (x, y, wd, ht, id) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${wd}" height="${ht}"/></clipPath>` + G([R(x, y, wd, ht, F('#ffcb14')), Array.from({length: Math.ceil(wd / 60) + 2}, (_, i) => P(`M${x + i * 60} ${y}h30l${-ht} ${ht}h-30z`, F('#14161c'))).join('')], `clip-path="url(#${id})"`)

D['lk-link-kit'] = {size: [567, 1000], draw(w, h) {
  const bg = lin(['#0d1a2e', '#22395c', '#0b1424']), sil = lin(FOIL.silver, [0, 0, 1, 1]), red = lin(['#f0433a', '#a3161b'])
  const rivet = (x, y) => C(x, y, 9, F('#e8edf5')) + C(x, y, 4, F('#56627a'))
  const big = (t, x, y, ht, fill) => word(t, {f: ['dm-serif-display', 400], h: ht, x, y}, fill, [['#08101f', 30], ['#d9dfea', 14]], [8, 12, '#08101f'])
  return svg(w, h, [bg, sil, red], [R(0, 0, w, h, F(bg.url)), Array.from({length: 40}, (_, i) => P(`M0 ${i * 26}H${w}`, S('#fff', 4, 'opacity=".05"'))).join(''),
    boltLogo(283, 122, 490, .5),
    P('M283 160L527 290V650L283 800L40 650V290Z', F('#182a47') + ` stroke="${sil.url}" stroke-width="20" stroke-linejoin="round"`),
    P('M62 400L170 265L215 320L295 205L370 310L410 270L505 400Z', F(sil.url)), P('M170 265L160 345L215 320L235 380L295 205M295 205L330 330L370 310L395 370L410 270', S('#24385c', 10)),
    big('L', 92, 558, 228, red.url), big('K', 258, 560, 184, sil.url),
    [[121, 362], [121, 448], [123, 538], [215, 538], [289, 402], [289, 536]].map(([x, y]) => rivet(x, y)).join(''),
    P('M290 520L440 470', S('#08101f', 40)), P('M290 520L440 470', S('#c5ccd9', 22)), rivet(300, 516), C(440, 470, 30, F('#c9a35f') + ' stroke="#08101f" stroke-width="10"'), C(440, 470, 9, F('#08101f')),
    R(20, 615, 527, 112, F('#0b1528') + ` stroke="${sil.url}" stroke-width="10"`, 14),
    T('LINK KIT', {f: ['big-shoulders-display', 900], w: 430, x: 283, y: 705, a: .5, t: .04}, F('#f4ead6')),
    // piston
    P('M235 760H331V822H235Z', F(sil.url) + ' stroke="#08101f" stroke-width="8"'), P('M237 778h92M237 794h92', S('#56627a', 6)), P('M270 822L262 882h42L296 822', F('#98a3b5') + ' stroke="#08101f" stroke-width="8"'), C(283, 893, 26, F('#c5ccd9') + ' stroke="#08101f" stroke-width="8"'), C(283, 893, 9, F('#08101f')),
    gear(100, 840, 54, '#c9a35f'), gear(160, 880, 30, '#8e99ad', 8), gear(468, 850, 46, '#f0433a', 9),
    T('some links required.', {f: ['space-grotesk', 700], s: 31, x: 283, y: 955, a: .5}, F('#ffd98a'))]) }}

D['mobile-mechanic'] = {size: [1000, 750], draw(w, h) {
  const bg = lin(['#123a9c', '#4b86e8', '#cfe2f7']), ink = ' stroke="#0a0d16" stroke-width="10" stroke-linejoin="round"'
  const claw = (x, f) => at(x, 390, 1, 0, [P('M0 50L-42 6L-5 -42', S('#0a0d16', 30)), P('M0 50L-42 6L-5 -42', S('#ffcb14', 17)), P('M-5 -42q34 -14 40 18M-5 -42q6 30 -14 42', S('#d9dee8', 12)), C(-42, 6, 13, F('#d9dee8') + ' stroke="#0a0d16" stroke-width="6"'), R(-26, 45, 52, 24, F('#ffcb14') + ink)], f)
  return svg(w, h, [bg], [R(0, 0, w, h, F(bg.url)), C(905, 118, 60, F('#f4f8ff')), C(885, 100, 14, F('#c3d3ee')), C(925, 135, 20, F('#c3d3ee')),
    P('M0 500L130 340L230 440L330 300L450 470L640 390L790 470L890 320L1000 430V640H0Z', F('#7f9ccc')), P('M0 560L170 480L380 555L640 505L1000 560V750H0Z', F('#35456e')),
    E(520, 590, 440, 24, F('#000', 'opacity=".45"')),
    // van
    P('M80 280Q80 245 118 245H690Q720 245 745 275L820 385L920 410Q955 420 955 455V535Q955 555 930 555H90Q70 555 70 530Z', F('#23262f') + ink),
    P('M705 280H722L800 385H705Z', F('#9fd4ff') + ink), P('M720 300L750 345', S('#fff', 9)),
    P('M70 430H165L215 555H155L90 430ZM640 555L780 410L850 425L725 555Z', F('#ffcb14')),
    R(180, 290, 460, 200, F('#0d1018') + ' stroke="#ffcb14" stroke-width="10"', 10),
    Array.from({length: 11}, (_, i) => P(`M${228 + i * 23} 308v${46 - i * 2}`, S('#c9d0de', 9)) + C(228 + i * 23, 308, 7, F('#c9d0de'))).join(''),
    R(545, 370, 80, 115, F('#d5242b') + ink), [0, 1, 2].map(i => P(`M560 ${396 + i * 30}h50`, S('#ffd9d9', 7))).join(''),
    claw(300, 1), claw(450, -1), P(ngon(375, 418, 6, 25), F('#d9dee8') + ink), C(375, 418, 8, F('#0a0d16')),
    P('M150 490H670L700 525H120Z', F('#c5ccd9') + ink), stripes(122, 525, 576, 24, 'mm25-a'),
    R(150, 212, 350, 33, F('#14161c'), 8), R(175, 200, 130, 14, F('#ffcb14')), [545, 615].map(x => R(x, 215, 52, 30, F('#ffb01e') + ink, 12)).join(''),
    [545, 615].map(x => P(spark(x + 26, 220, 42), F('#fff3a0'))).join(''),
    E(938, 455, 16, 26, F('#fff3a0') + ink),
    wheel(230, 555, 82, {rim: '#ffcb14', hub: '#23262f', knob: 16, spokes: 6}), wheel(800, 555, 82, {rim: '#ffcb14', hub: '#23262f', knob: 16, spokes: 6}),
    boltLogo(46, 140, 620), gear(722, 86, 46, '#ffcb14'), gear(785, 130, 29, '#fff', 8),
    T('the garage comes to you', {f: ['space-grotesk', 700], s: 34, x: 48, y: 188}, F('#fff')),
    stripes(0, 618, 1000, 132, 'mm25-b'), P('M24 628H858L828 736H24Z', F('#14161c') + ' stroke="#fff" stroke-width="7" stroke-linejoin="round"'),
    T('MOBILE MECHANIC', {f: ['big-shoulders-display', 900], w: 750, h: 74, x: 52, y: 720, skew: .14}, F('#fff')),
    // wrench
    at(928, 682, .66, 40, [P('M-20 -55V55', S('#0a0d16', 52)), P('M-20 -55V55', S('#d9dee8', 34)), [-1, 1].map(s => at(-20, s * 70, 1, s > 0 ? 180 : 0, P('M-14 -44Q-48 -30 -44 8Q-30 40 0 36Q30 40 44 8Q48 -30 14 -44V-8L0 4L-14 -8Z', F('#d9dee8') + ' stroke="#0a0d16" stroke-width="9" stroke-linejoin="round"'))).join('')])]) }}

// ================= ARC FORGE: carbon, ember sunset, one lime edge =================
D['arc-forge'] = {size: [1000, 375], draw(w, h) {
  const sky = lin(['#0c0a12', '#2a1b2c', '#b8431a', '#ffb13d', '#1a1216', '#0c0a10'].map((c, i) => [c, [0, .35, .62, .72, .76, 1][i]])), glow = rad([['#d9ff3d', 0, .95], ['#d9ff3d', 1, 0]]), steel = lin(['#e8ecf2', '#59606e', '#c3c9d4'])
  const pads = (d, sp) => P(d, F('#e8531c') + ' stroke="#140d10" stroke-width="7" stroke-linejoin="round"') + P(spark(...sp, .16), F('#ff9b63'))
  return svg(w, h, [sky, glow, steel], [R(0, 0, w, h, F(sky.url)),
    P('M0 275L180 248L300 270L520 262L1000 275V375H0Z', F('#100b12')),
    P('M250 375Q620 290 1000 300', S('#d9ff3d', 9, 'opacity=".85"')), P('M420 375Q700 325 1000 335', S('#fff', 4, 'opacity=".4"')),
    [0, 1, 2, 3].map(i => P(`M${30 + i * 55} ${230 + i * 30}h${230 - i * 20}`, S(i % 2 ? '#d9ff3d' : '#ffb13d', 5, 'opacity=".8"'))).join(''),
    E(590, 320, 290, 16, F('#000', 'opacity=".6"')), E(420, 258, 120, 55, F(glow.url)),
    // board
    P('M400 258L600 176L720 190L920 66Q972 50 966 92L880 160L760 250L640 284Z', F('#16141b') + ` stroke="${steel.url}" stroke-width="10" stroke-linejoin="round"`),
    P('M400 258L640 284L760 250L880 160L966 92L960 122L768 282L640 312Z', F('#3b3944') + ' stroke="#09080c" stroke-width="6" stroke-linejoin="round"'),
    P('M400 258L600 222L690 232L610 244L640 284L566 250Z', F(steel.url)),
    pads('M558 214L640 182L730 196L754 228L660 258L620 232Z', [660, 218, 30]), pads('M810 152L900 82Q945 68 946 92L870 154L834 168Z', [875, 118, 25]),
    P('M412 259L560 228L512 258Z', F('#e6ff6a')), [[606, 190], [746, 234], [900, 134], [632, 274]].map(([x, y]) => C(x, y, 7, F('#e8ecf2'))).join(''),
    P(spark(412, 258, 46), F('#fbffd9')),
    word('ARC', {f: ['big-shoulders-display', 900], h: 104, x: 46, y: 148, skew: .2}, '#d9ff3d', [['#0c0a12', 14]]),
    P('M258 172L306 26', S('#d9ff3d', 11)),
    word('FORGE', {f: ['gloock', 400], h: 90, w: 310, x: 310, y: 142}, '#f4f1ea', [['#0c0a12', 14]]),
    T('hammered flat. then taught to fly.', {f: ['space-grotesk', 700], s: 29, x: 48, y: 198}, F('#ffd9b0'))]) }}
