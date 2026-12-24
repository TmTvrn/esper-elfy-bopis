import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, poly, line, curve, star, spark, rays, guilloche, topo, waves, halftone, dots, script, ringcode, svg, rng, FOIL} = K
const D = {}
export default D
const S = (col, wd, more = '') => `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const F = c => `fill="${c}"`
const at = (x, y, r = 0, s = 1) => `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`

// ---- CALYX ORBIT: an opal flower on a rose-gold orbit holding one cut prism. Wide-spaced thin capitals, as the house writes it.
const petal = (l, w) => `M0 0C${-w} ${-l * .25} ${-w * .9} ${-l * .7} 0 ${-l}C${w * .9} ${-l * .7} ${w} ${-l * .25} 0 0Z`
const calyx = (key, c) => { D[key] = {size: [857, 1000], draw(w, h) {
  const bg = rad([[c.hi, 0], [c.mid, .5], [c.lo, 1]], [.5, .56, .78]), gold = lin(FOIL.rose, [0, 0, 1, .7]), opal = lin(['#ffffff', '#fbeee6', c.opal], [0, 0, .3, 1]), g1 = lin(['#ffffff', c.g1], [0, 0, 1, 1]), g2 = lin([c.g1, c.g2], [0, 0, 0, 1]), g3 = lin([c.g2, c.g3], [0, 0, 1, 1])
  const cx = 428, cy = 600
  // the house calyx: three long sepals curled like claws round a twisted cup, a bead on every tip
  const claw = 'M-10 40C-150 40 -238 -60 -228 -170C-224 -222 -196 -262 -160 -272C-124 -280 -100 -250 -112 -222C-122 -202 -148 -206 -150 -224C-176 -204 -182 -160 -168 -118C-146 -52 -84 -30 20 -34Z'
  const sepal = m => G([P(claw, F(opal.url)), P(claw, S(gold.url, 9)), P('M-20 12C-130 10 -204 -74 -200 -168C-198 -206 -180 -238 -156 -250', S(c.opal, 8)), C(-150, -224, 19, F(opal.url) + ` stroke="${gold.url}" stroke-width="6"`)], `transform="translate(${cx} ${cy + 150}) scale(${m} 1)"`)
  const back = [sepal(1), sepal(-1)]
  const cup = 'M-108 -44C-60 -8 -34 -46 0 -16C34 -46 60 -8 108 -44C104 36 56 74 0 76C-56 74 -104 36 -108 -44Z'
  const front = [G([P('M0 60C4 92 44 104 66 84C80 66 60 50 48 62', S(gold.url, 16)), P(cup, F(opal.url)), P(cup, S(gold.url, 8)), P('M-86 -22C-70 34 -24 62 22 72M-30 -24C-16 20 24 46 74 40M34 -30C44 -4 68 8 98 4', S(gold.url, 6)), C(48, 62, 13, F(opal.url))], at(cx, cy + 150))]
  const facet = (p, f) => P(poly(p), `${F(f)} stroke="#fff" stroke-width="4" stroke-linejoin="round"`)
  // one stone, one cut: pts are top, shoulders and foot
  const point = (x, y, len, q, lean) => G([facet([[0, -len], [-q, -len + q * 1.3], [-q * .8, 0], [-q * .1, 0], [-q * .2, -len + q * 1.6]], g1.url), facet([[0, -len], [-q * .2, -len + q * 1.6], [-q * .1, 0], [q * .5, 0], [q * .45, -len + q * 1.5]], '#ffffff'), facet([[0, -len], [q * .45, -len + q * 1.5], [q * .5, 0], [q * .9, 0], [q, -len + q * 1.2]], g3.url)], at(x, y, lean))
  const cuts = {
    shard: () => [point(cx, cy + 122, 366, 78, 0)],
    cluster: () => [point(cx - 56, cy + 122, 275, 48, -27), point(cx + 58, cy + 122, 305, 50, 25), point(cx, cy + 124, 400, 62, -2), point(cx - 30, cy + 132, 160, 36, -50), point(cx + 34, cy + 132, 150, 34, 52)],
    sphere: () => { const x = cx, y = cy - 66, o = Array.from({length: 10}, (_, i) => { const a = i / 10 * 2 * Math.PI; return [x + 166 * Math.sin(a), y - 166 * Math.cos(a)] }), n = Array.from({length: 5}, (_, i) => { const a = (i * 2 + 1) / 10 * 2 * Math.PI; return [x + 88 * Math.sin(a), y - 88 * Math.cos(a)] })
      const fills = [g1.url, '#ffffff', g2.url, g1.url, g3.url, g2.url, g3.url, g2.url, g1.url, '#ffffff'], out = []
      for (let i = 0; i < 5; i++) { const k = i * 2; out.push(facet([o[k], o[(k + 1) % 10], n[i]], fills[k]), facet([o[(k + 1) % 10], o[(k + 2) % 10], n[i]], fills[k + 1]), facet([n[i], o[(k + 2) % 10], n[(i + 1) % 5]], fills[(k + 4) % 10])) }
      return [...out, facet(n, g1.url), P(spark(x - 30, y - 34, 40), F('#fff'))] },
    spire: () => { const n = 7, y0 = cy + 120, out = [], pt = i => { const t = i / n, q = 130 * (1 - t) + 10, a = i * .95; return [[cx - q + 26 * Math.sin(a), y0 - t * 292 - 22 * Math.sin(a)], [cx + 34 * Math.cos(a), y0 - t * 292 + 14], [cx + q + 26 * Math.sin(a), y0 - t * 292 + 22 * Math.sin(a)]] }
      for (let i = 0; i < n; i++) { const [a0, b0, c0] = pt(i), [a1, b1, c1] = pt(i + 1); out.push(facet([a0, b0, b1, a1], i % 2 ? g1.url : g2.url), facet([b0, c0, c1, b1], i % 2 ? g3.url : g1.url)) }
      const [a, b, d] = pt(n), tip = [cx + 18, y0 - 362]; return [...out, facet([a, b, tip], '#ffffff'), facet([b, d, tip], g2.url)] },
  }
  const gem = cuts[c.cut]()
  const orbit = (a) => P(`M${cx - 262} ${cy + 30}A262 82 0 0 ${a} ${cx + 262} ${cy + 30}`, S(gold.url, 14), )
  const a = type('CALYX', {f: ['cormorant-garamond', 600], w: 520, x: cx, y: 172, a: .5, t: .12}), b = type('ORBIT', {f: ['cormorant-garamond', 600], w: 520, x: cx, y: 292, a: .5, t: .12})
  return svg(w, h, [bg, gold, opal, g1, g2, g3], [R(0, 0, w, h, F(bg.url)), c.back(cx, cy, c),
    orbit(1), ...back, ...gem, ...front, orbit(0), C(cx - 262, cy + 30, 22, F(opal.url)), C(cx + 262, cy + 30, 22, F(opal.url)),
    P(spark(cx - 30, 440, 40), F('#fff')), P(spark(cx + 190, 420, 26), F('#fff')), P(spark(cx - 200, 700, 18), F('#fff')),
    P(a.d + b.d, `${F(c.type)} stroke="${c.type}" stroke-width="4"`),
    R(0, 848, w, 152, F(c.foot)), R(0, 848, w, 7, F(gold.url)),
    T(c.name, {f: ['cormorant-garamond', 700], w: 500, x: cx, y: 933, a: .5, t: .08}, F('#fff4ea')), T(c.say, {f: ['outfit', 500], s: 27, x: cx, y: 973, a: .5}, F(c.g1))])
}} }
calyx('calyx-dawn', {hi: '#ffd3a1', mid: '#f2794f', lo: '#8e2740', foot: '#561426', type: '#3d0b1c', opal: '#f6c9b8', g1: '#ffe7a3', g2: '#ffab3d', g3: '#d9552b', cut: 'shard', name: 'DAWN PRISM', say: 'Wear it before anyone else is up.',
  back: (x, y) => rays(x, y, 28, 800, F('#fff3c9') + ' opacity=".2"', .4) + C(x, y - 70, 250, F('#fff1c4') + ' opacity=".55"')})
calyx('calyx-dusk', {hi: '#8c4f9e', mid: '#4f1f5c', lo: '#1e0a2c', foot: '#150620', type: '#ffe3f1', opal: '#dcc2ee', g1: '#ffc4e6', g2: '#e8579f', g3: '#7d2b8f', cut: 'cluster', name: 'DUSK PRISM', say: 'Catches the last light. Keeps it.',
  back: (x, y) => dots(80, 9, 0, 300, 857, 540, 1.5, 5, F('#ffd6ee')) + P('M690 332A58 58 0 1 0 746 406A48 48 0 0 1 690 332Z', F('#ffc4e6')) + C(150, 420, 24, F('#c59bff'))})
calyx('calyx-moss', {hi: '#b9d86a', mid: '#4d7c2e', lo: '#12301c', foot: '#0c2314', type: '#f6ffd8', opal: '#d5e8c0', g1: '#eaffb0', g2: '#7fd64a', g3: '#1f7a45', cut: 'sphere', name: 'MOSS PRISM', say: 'Forest floor, but make it formal.',
  back: () => [[90, 850, 20, 1], [767, 850, -20, -1], [20, 640, 46, 1], [837, 640, -46, -1]].map(([x, y, r, m]) => G([P('M0 0Q-20 -210 40 -360', S('#9fd05a', 10)), ...[1, 2, 3, 4, 5, 6].map(i => [-1, 1].map(s => P(petal(96 - i * 10, 24), F(i % 2 ? '#7cb342' : '#a9d65a'), ).replace('/>', ` transform="translate(${s * 2 + (i > 4 ? 22 : i - 4)} ${-i * 52}) rotate(${s * 62})"/>`)).join(''))], `transform="translate(${x} ${y}) rotate(${r}) scale(${m} 1)"`)).join('')})
calyx('calyx-tide', {hi: '#7fe6dc', mid: '#12808f', lo: '#062c45', foot: '#041d31', type: '#eafffb', opal: '#bfe6ee', g1: '#d8fffb', g2: '#46d3e8', g3: '#1566b8', cut: 'spire', name: 'TIDE PRISM', say: 'Comes and goes. Mostly stays on.',
  back: () => waves(-20, 330, 900, 500, {rows: 17, amp: 20, n: 2.5, ph: .45}, S('#c6fff4', 5, 'opacity=".32"'))})

// ---- RIFTWICK: the four-eyed spring smith himself, in his crystal hat
const rift = (key, c) => { D[key] = {size: [857, 1000], draw(w, h) {
  const bg = rad([[c.hi, 0], [c.mid, .45], [c.lo, 1]], [.5, .52, .75]), hat = lin([c.h1, c.h2], [0, 0, .5, 1]), cr = lin(['#ffffff', c.cr, c.cr2], [0, 0, 1, 1]), spr = lin([c.s2, c.s1, c.s2], [0, 0, 1, 0]), eye = rad([['#fff7b0', 0], [c.eye, .55], [c.eye2, 1]], [.4, .3, .8]), gold = lin(FOIL.gold, [0, 0, 1, 1])
  const ink = c.ink, ol = `stroke="${ink}" stroke-width="11" stroke-linejoin="round"`
  const shard = (x, y, s, r) => G([P('M-26 0L-34 -70L0 -120L34 -70L26 0Z', `${F(cr.url)} ${ol}`), P('M0 -120L6 -66L0 0', S('#fff', 5))], at(x, y, r, s))
  const coil = [0, 1, 2, 3].map(i => R(318 - i * 3, 618 + i * 45, 220 + i * 6, 46, `${F(spr.url)} ${ol}`, 23) + P(`M350 ${632 + i * 45}h60`, S('#fff', 7, 'opacity=".6"')))
  const foot = (m) => G([P('M0 0L120 -10L172 70L132 84L96 40L30 46Z', `${F(hat.url)} ${ol}`), P('M128 56L190 62L196 98L124 104Z', `${F(c.toe)} ${ol}`)], `transform="translate(${428 + m * 30} 812) scale(${m} 1)"`)
  const logo = type('RIFTWICK', {f: ['rubik-mono-one', 400], w: 548, h: 118, x: 428, y: c.sub ? 172 : 200, a: .5, warp: W.arch(22)})
  const eyes = [[300, 1], [386, 1.14], [478, 1.14], [562, 1]].map(([x, s]) => G([R(-40, -46, 80, 92, `${F(c.rim)} ${ol}`, 26), R(-28, -34, 56, 68, F(eye.url), 20), E(6, 8, 13, 19, F(ink)), C(-10, -16, 10, F('#fff'))], at(x + (x < 428 ? 0 : 0), 510, x < 428 ? 6 : -6, s)))
  const key_ = G([P(star(0, 0, 5, 86, .6), S(ink, 40)), P(star(0, 0, 5, 86, .6), S(gold.url, 24)), R(-13, 70, 26, 160, `${F(gold.url)} ${ol}`, 8), P('M13 170h38v24h-18v20h-20z', `${F(gold.url)} ${ol}`)], at(678, 500, 18, .82))
  return svg(w, h, [bg, hat, cr, spr, eye, gold], [R(0, 0, w, h, F(bg.url)), c.back(),
    P('M330 690C220 690 150 760 190 700', S(ink, 38)), P('M330 690C250 700 200 690 200 620', S(c.arm, 22)), shard(200, 634, .9, -14),
    P('M530 690C620 720 690 690 690 640', S(ink, 38)), P('M530 690C620 720 690 690 690 640', S(c.arm, 22)), key_, C(690, 646, 28, `${F(c.arm)} ${ol}`),
    foot(-1), foot(1), ...coil, R(330, 790, 196, 58, `${F(hat.url)} ${ol}`, 16),
    shard(520, 390, 1.15, 4), shard(570, 400, .75, 32), shard(468, 388, .7, -26),
    P('M160 470L186 322L228 262L232 344L330 372L600 388L700 452L640 486L600 570L520 620L330 620L256 566L230 490Z', `${F(hat.url)} ${ol}`),
    P('M186 322L262 404L230 490M262 404L440 420L600 388M440 420L640 486', S(c.facet, 6, 'opacity=".7"')),
    ...eyes, P('M340 588L380 574L428 592L476 572L520 586', S(c.grin, 12)), ...c.front(),
    P(logo.d, `${F(ink)} stroke="${ink}" stroke-width="30" stroke-linejoin="round" transform="translate(0 10)"`), P(logo.d, `${F(c.logo)}`),
    // the rift itself runs through the name
    P(line([[140, logo.y0 + 40], [268, logo.y0 + 66], [292, logo.y0 + 52], [430, logo.y0 + 92], [452, logo.y0 + 70], [590, logo.y0 + 84], [612, logo.y0 + 64], [720, logo.y0 + 78]]), S(ink, 7, 'style="stroke-linecap:butt;stroke-linejoin:miter"')),
    c.sub ? G([P('M250 202L606 202L630 244L606 286L250 286L226 244Z', `${F(ink)} stroke="#fff" stroke-width="5"`), T('FROST', {f: ['rubik-mono-one', 400], w: 300, x: 428, y: 266, a: .5, t: .06}, F('#bff4ff'))]) : '',
    R(0, 912, w, 88, F(ink)), T(c.say, {f: ['bowlby-one', 400], w: 500, x: 428, y: 964, a: .5}, F(c.logo))])
}} }
rift('riftwick-box', {hi: '#ffb24a', mid: '#a4355a', lo: '#1c0b30', ink: '#1a0a26', h1: '#7a3fd0', h2: '#24365e', facet: '#b98cff', cr: '#e07bff', cr2: '#7a1fc0', s1: '#ff5a36', s2: '#9c1420', eye: '#ffc31a', eye2: '#e2640a', rim: '#c4522a', arm: '#d9824a', toe: '#24c7bc', grin: '#8effd8', logo: '#ffd64a', say: 'FOUR EYES. ONE TRICK.',
  back: () => rays(428, 560, 18, 800, F('#ffd27a') + ' opacity=".13"') + [[40, 912, 1.7, 18], [130, 912, 1, -8], [812, 912, 1.8, -20], [720, 912, .9, 10]].map(([x, y, s, r]) => G(P('M-30 0L-36 -80L0 -130L36 -80L30 0Z', F('#6a2a8e')), at(x, y, r, s))).join(''), front: () => [P(spark(172, 392, 30), F('#fff')), P(spark(690, 340, 22), F('#ffd64a'))]})
const flake = (x, y, r) => P([0, 1, 2].map(i => { const a = i * Math.PI / 3, dx = r * Math.cos(a), dy = r * Math.sin(a); return `M${x - dx} ${y - dy}L${x + dx} ${y + dy}` }).join(''), S('#fff', Math.max(4, r * .16)))
rift('riftwick-frost', {hi: '#f2feff', mid: '#62c6ee', lo: '#0d2a6b', ink: '#071a45', h1: '#c6f3ff', h2: '#2f6fd0', facet: '#ffffff', cr: '#9ff4ff', cr2: '#1c9fd8', s1: '#e9fbff', s2: '#5aa6d8', eye: '#ff7ad9', eye2: '#a2208f', rim: '#3652a8', arm: '#a9c8e8', toe: '#ff6fb5', grin: '#1b47b0', logo: '#ffffff', sub: true, say: 'SAME SPRING. COLDER.',
  back: () => [[120, 380, 46], [760, 320, 34], [90, 640, 28], [780, 760, 48], [130, 830, 34], [720, 190, 22], [110, 140, 26]].map(a => flake(...a)).join('') + P('M0 912L0 850Q120 800 230 862Q330 912 430 868Q560 822 660 870Q760 830 857 846L857 912Z', F('#eafcff')),
  front: () => [P('M236 354q14 62 30 2zM330 618q14 70 30 2zM486 618q12 54 26 0zM600 572q14 66 26 -2zM168 468q10 48 24 2z', F('#eafcff') + ' stroke="#071a45" stroke-width="5"'), P('M330 372Q400 340 470 382Q540 350 600 388L520 396Q430 410 330 372Z', F('#fff'))]})

// ---- FINDERS & KEEPERS: a plum-and-gold seek book. Nine odd things, one big lens.
const thing = [
  () => [P('M-34 34V-8a34 34 0 0 1 68 0V34Z', F('#bff3ff') + ' opacity=".45" stroke="#e8ffff" stroke-width="5"'), P('M0 30C-34 26 -18 -26 6 -16C30 -6 16 14 2 8', S('#9df25a', 20)), C(-7, -6, 5, F('#1b0b22')), C(9, -7, 5, F('#1b0b22')), R(-44, 34, 88, 14, F('#d9a54e'), 6), C(0, -46, 7, F('#d9a54e'))],
  () => [P('M-20 30C-44 0 -8 -10 -30 -44M2 30C-6 -10 30 -20 8 -52M22 30C40 10 14 -6 38 -26', S('#38d1c0', 12)), E(0, 34, 46, 18, F('#6a48c8'))],
  () => [P(K.ngon(0, 0, 6, 46), F('#e0a23c')), P(K.ngon(0, 0, 6, 32), F('#14485a')), P(star(0, 0, 3, 24, .3), F('#bff3ff')), C(0, 0, 6, F('#e0a23c'))],
  () => [P('M-28 40C-46 10 -30 -10 -8 -16L-10 -30H14L12 -16C40 -8 44 22 26 40Z', F('#3457d6')), P('M-24 4C-48 -2 -48 -30 -34 -38M26 2C52 2 50 28 30 30', S('#e7b95a', 8)), R(-16, -44, 34, 14, F('#e7b95a'), 6), C(2, 14, 10, F('#e7b95a'))],
  () => [R(-38, -38, 76, 76, F('#fff1e0'), 24), P('M0 0C10 -8 18 6 6 14C-12 22 -26 -2 -10 -18C8 -36 34 -18 30 8C24 34 -6 38 -24 26', S('#e8364f', 9))],
  () => [C(0, -36, 13, S('#c9d2e8', 6)), P('M-38 30C-44 -2 -10 -26 14 -12C44 0 44 36 18 42C-6 46 -30 46 -38 30Z', F('#c8e85a')), P('M-24 18q26 18 46 -2', S('#5a7a1a', 7)), C(-10, 2, 5, F('#1b0b22')), C(12, 2, 5, F('#1b0b22'))],
  () => [E(0, 16, 44, 30, F('#d0184e')), E(-16, 16, 16, 28, F('#f2386a')), E(16, 16, 16, 28, F('#f2386a')), P('M0 -12Q-6 -40 -20 -44M2 -12Q12 -34 28 -34', S('#ffb33c', 9)), C(-20, -44, 9, F('#ffb33c')), C(28, -34, 9, F('#ffb33c'))],
  () => [P('M0 -46L44 36H-44Z', S('#f2813c', 18)), C(0, 8, 11, F('#ffe6a8'))],
  () => [P('M-20 -10C-60 -40 -62 -4 -42 4C-58 16 -34 26 -16 12M20 -10C60 -40 62 -4 42 4C58 16 34 26 16 12', F('#eadcff')), P('M-20 -36H20C20 -12 4 -8 4 0C4 8 20 12 20 36H-20C-20 12 -4 8 -4 0C-4 -8 -20 -12 -20 -36Z', F('#b58cff')), R(-27, -45, 54, 11, F('#e7b95a'), 4), R(-27, 34, 54, 11, F('#e7b95a'), 4)],
]
const item = (i, x, y, s, r = 0) => G(thing[i](), at(x, y, r, s))
D['finders-and-keepers'] = {size: [857, 1000], draw(w, h) {
  const bg = lin(['#4a1d55', '#2a0e36'], [0, 0, 0, 1]), room = rad(['#2d7d78', '#173c52', '#1c0d30'], [.5, .5, .7]), lens = rad(['#fffbe8', '#ffe2a0', '#e59a4c'], [.42, .36, .7]), gold = lin(FOIL.gold, [0, 0, 1, 1])
  const r = rng(31), hoard = []
  for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) hoard.push(item((row * 3 + col * 4 + row) % 9, 92 + col * 112 + (r() - .5) * 46 + (row % 2) * 34, 400 + row * 112 + (r() - .5) * 40, .9 + r() * .45, (r() - .5) * 70))
  const a = type('Finders', {f: ['fraunces', 900, 'italic'], w: 650, x: 400, y: 160, a: .5}), b = type('Keepers', {f: ['fraunces', 900, 'italic'], w: 560, x: 488, y: 300, a: .5})
  const cx = 470, cy = 600
  return svg(w, h, [bg, room, lens, gold, '<clipPath id="fk-room"><rect x="34" y="326" width="789" height="560" rx="26"/></clipPath>'], [R(0, 0, w, h, F(bg.url)),
    R(34, 326, 789, 560, F(room.url), 26), G([...hoard, R(34, 326, 789, 560, F('#140a28') + ' opacity=".25"')], 'clip-path="url(#fk-room)"'), R(34, 326, 789, 560, S(gold.url, 9), 26),
    P(`M${cx + 130} ${cy + 140}L${cx + 290} ${cy + 310}`, S('#140622', 80)), P(`M${cx + 130} ${cy + 140}L${cx + 290} ${cy + 310}`, S('#c23b5e', 54)), P(`M${cx + 146} ${cy + 157}l34 36`, S(gold.url, 66, 'style="stroke-linecap:butt"')),
    C(cx, cy, 214, F('#140622')), C(cx, cy, 192, F(lens.url)), item(0, cx, cy + 14, 3, -8), C(cx, cy, 200, S(gold.url, 30)),
    P(`M${cx - 158} ${cy - 40}A164 164 0 0 1 ${cx - 40} ${cy - 158}`, S('#fff', 18)), P(spark(cx + 120, cy - 110, 44), F('#fff')),
    P(a.d + b.d, `${F('#140622')} stroke="#140622" stroke-width="22" stroke-linejoin="round" transform="translate(0 9)"`), P(a.d + b.d, F('#ffe7ae')),
    T('&', {f: ['fraunces', 900, 'italic'], s: 150, x: 112, y: 298, a: .5}, F('#7fe8d0')),
    T('NINE WORLDS. ONE OF THEM HAS YOUR SOCK.', {f: ['outfit', 800], w: 710, x: 428, y: 940, a: .5}, F('#7fe8d0')), script('look twice then look under', 270, 976, 19, 'stroke="#f3c478"')])
}}

// ---- TALLYMARK PRESS: two-colour field printing. The stacked serif masthead with its off-register box, a glass Vitreel on the cover.
D['field-office-press-pocket-guide'] = {size: [682, 1000], draw(w, h) {
  const ink = '#171412', red = '#e8391d', blue = '#1d4ed8', paper = '#f2dfba'
  const lead = (p, f) => P(poly(p), `${F(f)} stroke="${ink}" stroke-width="10" stroke-linejoin="round"`)
  const A = '#e8391d', B = '#f6a21c', U = '#1d4ed8', V = '#123079', O = '#ff6a1f'
  const glass = [
    [[[341, 318], [262, 420], [341, 440]], A], [[[341, 318], [420, 420], [341, 440]], O],
    [[[262, 420], [236, 560], [300, 540], [341, 440]], U], [[[420, 420], [446, 560], [382, 540], [341, 440]], V],
    [[[236, 560], [258, 710], [341, 690], [300, 540]], A], [[[446, 560], [424, 710], [341, 690], [382, 540]], B], [[[300, 540], [341, 690], [382, 540], [341, 440]], U],
    [[[236, 560], [140, 650], [118, 782], [200, 718], [258, 710]], B], [[[446, 560], [542, 650], [564, 782], [482, 718], [424, 710]], A],
    [[[258, 710], [284, 762], [398, 762], [424, 710], [341, 690]], V],
    [[[296, 778], [272, 838], [312, 816]], B], [[[341, 782], [320, 852], [342, 884], [364, 850]], A], [[[388, 778], [412, 838], [372, 816]], U],
  ].map(([p, f]) => lead(p, f))
  const trail = curve([[40, 800], [130, 770], [210, 826], [350, 866], [480, 816], [570, 830], [650, 760]], false)
  const tw = type('Tallymark', {f: ['dm-serif-display', 400], w: 522, x: 66, y: 148}), pr = type('Press', {f: ['dm-serif-display', 400, 'italic'], w: 190, x: 410, y: 232})
  return svg(w, h, [], [R(0, 0, w, h, F(paper)), halftone(0, 250, w, 750, 17, (u, v) => .26 * v * v, F('#b9793a') + ' opacity=".45"'),
    R(56, 56, 588, 204, F(blue)), R(40, 40, 588, 204, F(ink)), R(50, 172, 568, 62, F(red)),
    P(tw.d, F(paper)), P(pr.d, F(ink)),
    ...[0, 1, 2, 3].map(i => R(70 + i * 52, 182, 52, 42, F(['#f2dfba', '#c4b89c', '#857d70', '#3c3732'][i]))), C(328, 203, 15, S(ink, 5)), P('M302 203h52M328 177v52', S(ink, 4)),
    P(trail, S(blue, 7, 'stroke-dasharray="2 16"')), ...[[130, 770], [480, 816], [650, 760]].map(p => C(...p, 14, F(red) + ` stroke="${ink}" stroke-width="6"`)),
    C(341, 580, 252, S(blue, 5, 'opacity=".5"')), P('M40 580h70M572 580h70', S(blue, 5)),
    G(glass, `transform="translate(0 -6)"`),
    P('M270 502Q341 438 412 502Q341 566 270 502Z', `${F('#fff6dc')} stroke="${ink}" stroke-width="10"`), C(341, 502, 31, F(B) + ` stroke="${ink}" stroke-width="8"`), E(341, 502, 9, 24, F(ink)), C(330, 490, 8, F('#fff')),
    P('M300 392l34 -50M356 570l28 -34M268 620l16 76', S('#fff', 8, 'opacity=".75"')),
    T('VITREEL', {f: ['big-shoulders-display', 900], w: 400, h: 106, x: 44, y: 1000 - 46}, `${F(red)} stroke="${paper}" stroke-width="14" style="paint-order:stroke"`),
    T('GUIDE', {f: ['big-shoulders-display', 900], w: 164, h: 106, x: 474, y: 954}, `${F(ink)} stroke="${paper}" stroke-width="14" style="paint-order:stroke"`),
    T('Fits one pocket. Vitreels do not.', {f: ['dm-serif-display', 400, 'italic'], s: 27, x: 341, y: 297, a: .5}, F(ink))])
}}

// ---- GLOWCURL: rings of fern turning round a warm light in a walnut frame
D['fern-spiral-grove'] = {size: [1000, 933], draw(w, h) {
  const bg = lin(['#1f5b47', '#0a2a24'], [0, 0, .4, 1]), wood = lin(['#c98a52', '#7c4526', '#b0703f', '#4d2713'], [0, 0, 1, 1]), glow = rad([['#ffffff', 0], ['#ffe27a', .18], ['#ff9a2b', .45], ['#ff7a1a', 1, 0]]), cx = 500, cy = 588
  const frond = (r, n, len, col, col2, off) => { let o = C(cx, cy, r, S(col2, len * .09)); const pin = (x, y, l, a) => `<path d="${petal(l, l * .24)}" ${F(col)} transform="translate(${x} ${y}) rotate(${a})"/>`
    for (let i = 0; i < n; i++) { let f = P(`M0 0Q${len * .55} ${-len * .1} ${len} ${-len * .42}`, S(col, len * .07)); for (let j = 1; j < 7; j++) { const t = j / 7, x = len * (1.1 * t - .1 * t * t), y = -len * (.2 * t + .22 * t * t), l = len * .34 * (1 - t * .75); f += pin(x, y, l, 25) + pin(x, y, l, 140) } o += `<g transform="rotate(${off + i * 360 / n} ${cx} ${cy}) translate(${cx} ${cy - r})">${f}</g>` } return o }
  const logo = type('Glowcurl', {f: ['oleo-script', 700], w: 760, x: 500, y: 190, a: .5, warp: W.arch(30)})
  return svg(w, h, [bg, wood, glow], [R(0, 0, w, h, F(bg.url)), topo(500, 600, 760, 22, 12, S('#7fd59a', 3, 'opacity=".18"')),
    C(cx + 14, cy + 20, 338, F('#04140f') + ' opacity=".6"'), C(cx, cy, 338, F(wood.url)), C(cx, cy, 300, F('#2c160b')), C(cx, cy, 289, F('#173d22')),
    frond(232, 20, 90, '#9be060', '#4c9a3a', 0), C(cx, cy, 185, S(wood.url, 16)), frond(142, 14, 72, '#d0ea52', '#74a82c', 8), C(cx, cy, 101, S(wood.url, 14)), frond(68, 9, 50, '#ffd545', '#e2921c', 3),
    C(cx, cy, 120, F(glow.url)), P((() => line(Array.from({length: 80}, (_, i) => { const a = i * .17, r = 3 + i * .55; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] })))(), S('#7a3405', 9)),
    ...[30, 150, 270].map(a => G([R(-22, -13, 44, 26, F('#f0cf8a') + ' stroke="#4d2713" stroke-width="6"', 13)], `transform="rotate(${a} ${cx} ${cy}) translate(${cx} ${cy - 319})"`)),
    P(logo.d, `${F('#04140f')} stroke="#04140f" stroke-width="30" stroke-linejoin="round" transform="translate(0 10)"`), P(logo.d, F('#fff0c2')),
    P(spark(96, 320, 30), F('#ffe27a')), P(spark(900, 300, 20), F('#ffe27a')), P(spark(876, 720, 14), F('#ffe27a')),
    T('WALL', {f: ['outfit', 800], s: 50, x: 45, y: 840, t: .08}, F('#ffd545')), T('PUZZLE', {f: ['outfit', 800], w: 190, x: 45, y: 893}, F('#ffd545')),
    ...['Three rings.', 'One way home.'].map((s, i) => T(s, {f: ['fraunces', 500, 'italic'], s: 29, x: 958, y: 854 + i * 36, a: 1}, F('#d8f4c8'))), script('turn slowly', 830, 920, 18, 'stroke="#8ad65a"')])
}}

// ---- CHIMEPUFF: the one-eyed steam bellows with three pipes, puffing its own snack
D['express-puff'] = {size: [856, 1000], draw(w, h) {
  const night = '#271a4c', cream = '#fff2cf', bg = lin(['#ff577b', '#ff8a5c', '#ffb634'], [0, 0, 0, 1]), jade = lin(['#8df0cf', '#36c8ad', '#077980'], [.2, 0, .8, 1]), brass = lin(FOIL.gold, [0, 0, 1, 0]), puffg = rad(['#fffdf2', '#ffe7a8', '#f0a83c'], [.38, .32, .75])
  const ol = `stroke="${night}" stroke-width="10" stroke-linejoin="round"`
  const pipe = (x, y, l, r) => G([R(-30, -l, 60, l, `${F(brass.url)} ${ol}`, 10), P(`M-30 ${-l}L-50 ${-l - 44}H50L30 ${-l}Z`, `${F(brass.url)} ${ol}`), E(0, -l - 44, 50, 15, `${F(night)} ${ol}`)], at(x, y, r))
  const puff = (x, y, s, r = 0) => { const l = [[0, -20, 26], [22, 2, 24], [-22, 4, 25], [6, 20, 24]]; return G([...l.map(([a, b, q]) => C(a, b, q + 7, F(night))), ...l.map(([a, b, q]) => C(a, b, q, F(puffg.url))), P('M-8 0q12 -12 20 2', S('#d98a2a', 5))], at(x, y, r, s)) }
  const fold = (y, rx, f) => R(428 - rx, y, rx * 2, 58, `${F(f)} ${ol}`, 29)
  const a = type('CHIME', {f: ['bagel-fat-one', 400], w: 500, x: 428, y: 168, a: .5, warp: W.arch(16)}), b = type('PUFF', {f: ['bagel-fat-one', 400], w: 500, h: 148, x: 428, y: 334, a: .5})
  return svg(w, h, [bg, jade, brass, puffg], [R(0, 0, w, h, F(bg.url)), rays(428, 620, 20, 800, F(cream) + ' opacity=".16"'),
    pipe(330, 540, 100, -30), pipe(440, 500, 120, 2), pipe(536, 540, 80, 34),
    fold(760, 232, '#077980'), fold(716, 204, '#aff6df'), fold(672, 244, '#36c8ad'),
    P('M208 690C190 560 290 462 428 462C566 462 666 560 648 690C560 720 300 720 208 690Z', `${F(jade.url)} ${ol}`),
    P('M250 600C270 540 320 502 372 492', S('#fff', 18, 'opacity=".75"')),
    C(428, 586, 78, `${F(cream)} ${ol}`), C(436, 592, 46, F(night)), C(416, 572, 17, F('#fff')), C(456, 612, 8, F('#fff')),
    P('M376 668q52 38 104 0', `${F('#ff577b')} ${ol}`), E(296, 648, 30, 17, F('#ff577b')), E(562, 648, 30, 17, F('#ff577b')),
    E(300, 828, 66, 24, `${F('#ff577b')} ${ol}`), E(556, 828, 66, 24, `${F('#ff577b')} ${ol}`),
    puff(196, 420, 1.15, 20), puff(678, 400, 1.3, -15), puff(712, 560, .8, 30), puff(150, 570, .75, -20), puff(108, 760, 1.2, 10), puff(752, 748, 1.1, 40), puff(778, 300, .6), puff(70, 310, .7, 50),
    P(a.d + b.d, `${F(night)} stroke="${night}" stroke-width="30" stroke-linejoin="round" transform="translate(0 10)"`), P(a.d + b.d, F(cream)),
    P('M0 864Q428 832 856 864V1000H0Z', F(night)), T('TOOTS WHEN CHEWED', {f: ['bagel-fat-one', 400], w: 500, x: 428, y: 922, a: .5}, F('#ffb634')), T('steam-puffed geyser crisps', {f: ['outfit', 600], s: 29, x: 428, y: 964, a: .5}, F('#aff6df'))])
}}

// ---- GARDEN HAVEN: the green-and-cream crest with its big leaf, over a dry-stone bed
D['garden-eden'] = {size: [1000, 750], draw(w, h) {
  const deep = '#0c3b26', cream = '#f8ebc4', sky = lin(['#f6e7b0', '#b9d98a', '#5f9c58'], [0, 0, 0, 1]), leafg = lin(['#a9d64a', '#2f7d32', '#0f4a28'], [0, 0, 1, 1]), letter = lin(['#fffdf0', '#f4e2ac', '#d9bb72'], [0, 0, 0, 1])
  const blade = (x, y, r, s, edge = '#e8d85a') => G([P(petal(170, 60), `${F(leafg.url)} stroke="${edge}" stroke-width="8"`), P('M0 -8V-150M0 -50l-28 -36M0 -50l28 -36M0 -92l-22 -30M0 -92l22 -30', S('#d6ee8a', 4))], at(x, y, r, s))
  const r = rng(8), stones = []
  for (let row = 0; row < 3; row++) { let x = -40 - row * 35; while (x < 1000) { const q = 90 + r() * 60, y = 532 + row * 72, u = (x + q / 2 - 500) / 500, dy = -u * u * 36 + 18; stones.push(R(x, y + dy, q - 8, 64, F(['#c9ae88', '#a68b6c', '#dcc39c', '#8f7760'][Math.floor(r() * 4)]) + ' stroke="#3c2b1e" stroke-width="7"', 18), P(`M${x + 14} ${y + dy + 14}h${q * .4}`, S('#fff', 6, 'opacity=".4"'))); x += q } }
  const bulb = (x, y, s, col) => G([P('M0 120C-10 70 14 40 0 0', S('#1f6b30', 10)), C(0, -6, 34, F(col)), C(0, -6, 15, F('#ffe27a')), ...[0, 1, 2, 3, 4, 5, 6].map(i => C(52 * Math.cos(i * .9), -6 + 52 * Math.sin(i * .9), 9, F(col)))], at(x, y, 0, s))
  const garden = type('GARDEN', {f: ['gloock', 400], w: 800, h: 112, x: 500, y: 180, a: .5, warp: W.arch(28)}), haven = type('HAVEN', {f: ['gloock', 400], w: 700, h: 112, x: 500, y: 310, a: .5})
  return svg(w, h, [sky, leafg, letter], [R(0, 0, w, h, F(sky.url)), rays(500, 420, 24, 800, F('#fff8d8') + ' opacity=".35"'),
    P('M44 210C150 20 650 -30 962 40C910 220 700 350 380 360C220 366 90 340 44 210Z', `${F(deep)} stroke="${cream}" stroke-width="10"`),
    blade(130, 570, -52, 1.15), blade(150, 570, -14, 1.3), blade(160, 570, 24, 1), blade(850, 570, 54, 1.15), blade(832, 570, 14, 1.3), blade(820, 570, -24, .95), bulb(262, 430, 1.05, '#e8477e'), bulb(744, 420, 1.1, '#8a5ad8'), bulb(636, 472, .7, '#ff7a45'), bulb(384, 470, .7, '#5a7ae8'), blade(500, 560, 0, 1), blade(474, 564, -46, .8), blade(526, 564, 46, .8),
    P('M40 540Q500 470 960 540L960 560H40Z', F('#4a2c18')), ...stones,
    ...[garden, haven].map(t => P(t.d, `${F('#062416')} stroke="#062416" stroke-width="30" stroke-linejoin="round" transform="translate(0 9)"`) + P(t.d, F(letter.url))),
    R(236, 584, 528, 80, F(deep) + ` stroke="${cream}" stroke-width="8"`, 40), T('STARTER BED KIT', {f: ['outfit', 800], w: 440, x: 500, y: 640, a: .5, t: .06}, F(cream)),
    R(0, 680, w, 70, F(deep)), T('Some stacking. Much smugness.', {f: ['fraunces', 700, 'italic'], s: 36, x: 500, y: 727, a: .5}, F(cream)), script('dig in', 60, 724, 22, 'stroke="#a9d64a"'), script('keep odd', 838, 724, 22, 'stroke="#a9d64a"')])
}}

// ---- CLEARSPACE: chalk, thin serif and three rings of coloured glass whose overlaps mix
D['clearspace-grove'] = {size: [1000, 300], draw(w, h) {
  const chalk = lin(['#fbf8f2', '#e9e4ee'], [0, 0, 1, 1]), copper = lin(FOIL.copper, [0, 0, 1, 0])
  const ring = (x, y, col, op = .78) => C(x, y, 82, S(col, 42, `opacity="${op}" style="mix-blend-mode:multiply"`))
  const rings = [[742, 128, '#38b6d8'], [846, 138, '#a46ad2'], [790, 196, '#58cfa4']]
  return svg(w, h, [chalk, copper], [R(0, 0, w, h, F(chalk.url)), P('M560 0H700L640 300H500Z', F('#ffd9a0') + ' opacity=".3"'),
    E(808, 290, 150, 12, F('#8b6aa8') + ' opacity=".2"'), ...rings.map(([x, y]) => P(`M${x} 20L${x} ${y - 100}`, S('#7a6a78', 3))), P('M650 22Q795 6 940 22', S(copper.url, 12)),
    ...rings.map(a => ring(...a)), ...rings.map(([x, y]) => P(`M${x - 66} ${y - 50}A82 82 0 0 1 ${x - 20} ${y - 80}`, S('#fff', 7))),
    ...[[0, '#38b6d8'], [1, '#a46ad2'], [2, '#58cfa4']].map(([i, c]) => C(63 + 17 * Math.sin(i * 2.1), 56 - 17 * Math.cos(i * 2.1), 21, S(c, 10, 'opacity=".75"'))),
    T('Clearspace', {f: ['cormorant-garamond', 700], w: 270, x: 118, y: 72}, F('#2b2440')),
    T('HALO STACK', {f: ['syne', 800], w: 560, h: 82, x: 40, y: 190}, F('#2b2440')),
    T('COLOR MOBILE', {f: ['outfit', 800], w: 340, x: 42, y: 238, t: .12}, F('#7a45a8')),
    T('Turns slowly. So should you.', {f: ['cormorant-garamond', 600, 'italic'], s: 31, x: 42, y: 278}, F('#2b2440'))])
}}
