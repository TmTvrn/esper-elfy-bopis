import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, spark, guilloche, topo, waves, halftone, dots, script, code, svg, rng} = K
const D = {}
export default D
const S = (col, w, more = '') => `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const F = c => `fill="${c}"`
const glow = (x, y, rx, ry, col, op = .9) => { const g = rad([[col, 0, op], [col, .5, op * .35], [col, 1, 0]]); return g.def + E(x, y, rx, ry, F(g.url)) }

// a smooth stroke that thins: points, width at the start and end
const taper = (pts, w0, w1) => { const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))], s = []
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 14; j++) { const t = j / 14, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; s.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))) }
  s.push(pts.at(-1))
  const L = [], Rr = []
  s.forEach(([x, y], i) => { const [ax, ay] = s[Math.max(0, i - 1)], [bx, by] = s[Math.min(s.length - 1, i + 1)], m = Math.hypot(bx - ax, by - ay) || 1, q = (w0 + (w1 - w0) * i / (s.length - 1)) / 2; const nx = -(by - ay) / m * q, ny = (bx - ax) / m * q; L.push([x + nx, y + ny]); Rr.push([x - nx, y - ny]) })
  return {d: poly([...L, ...Rr.reverse()]), spine: line(s), pts: s}
}

// ---- EMBER GLASS: one egg of hand-blown glass with a flame that behaves. Engraved, quiet, copper.
D['ember-glass-grove'] = {size: [667, 1000], draw(w, h) {
  const bg = lin(['#2a0f12', '#5a241a', '#1b090d']), cop = lin(FOIL.copper, [0, 0, 1, 1]), gl = lin([['#ffe9b0', 0], ['#ff9a32', .45], ['#c23a16', .8], ['#5e130f', 1]])
  const egg = 'M333 232C440 232 510 420 510 545C510 672 430 736 333 736C236 736 156 672 156 545C156 420 226 232 333 232Z'
  const flame = 'M340 318C372 396 312 428 370 488C384 462 386 440 380 420C452 484 462 560 436 612C414 660 376 678 333 678C262 678 222 628 222 568C222 510 258 478 286 444C280 484 286 506 304 520C292 442 344 420 340 318Z'
  const inner = 'M338 476C356 526 318 548 366 590C390 622 372 662 333 662C298 662 278 638 278 606C278 560 330 540 338 476Z'
  let facets = ''
  for (let i = -3; i <= 3; i++) facets += `M333 232Q${333 + i * 82} 340 ${333 + i * 58} 545Q${333 + i * 45} 680 333 736`
  return svg(w, h, [bg, cop, gl], [R(0, 0, w, h, F(bg.url)), waves(-10, 180, 690, 640, {rows: 40, amp: 7, n: 4}, S('#c9744a', 1.6, 'opacity=".22"')),
    glow(333, 520, 340, 400, '#ff8a2a', .85),
    P(egg, F(gl.url)), P(flame, F('#fff0c4')), P(inner, F('#ffb03c')), P(facets, S('#fff3d0', 2.5, 'opacity=".4"')),
    P(egg, S(cop.url, 14)), P('M192 530C194 440 236 350 288 290', S('#fff8e8', 13, 'opacity=".75"')), P('M186 572v18', S('#fff8e8', 13, 'opacity=".75"')),
    P('M248 726H418L444 772Q333 800 222 772Z', F(cop.url)), P('M240 748Q333 768 426 748', S('#4a1f10', 4)),
    R(316, 196, 34, 40, F(cop.url), 8), C(333, 172, 27, S(cop.url, 10)),
    T('EMBER GLASS', {f: ['cormorant-garamond', 700], w: 490, x: 333, y: 108, a: .5, t: .08}, F('#ffdcb4')),
    P(spark(333, 134, 13), F('#f2a270')),
    T('LANTERN', {f: ['cormorant-garamond', 600], w: 400, x: 333, y: 872, a: .5, t: .26}, F('#fff1de')),
    T('Holds one evening. Refillable.', {f: ['cormorant-garamond', 700, 'italic'], w: 440, x: 333, y: 920, a: .5}, F('#f2a270')),
    script('blown by breath', 240, 960, 20, 'stroke="#c9744a"')])
}}

// ---- LOAMLIGHT: a root that glows. Dug up, not designed.
D['earth-love-rootlight'] = {size: [833, 1000], draw(w, h) {
  const sky = lin([['#14324a', 0], ['#0b1c2c', 1]]), soil = lin([['#2a1420', 0], ['#100710', 1]]), body = lin([['#fbffc2', 0], ['#b6ff3f', .45], ['#22c98a', .8], ['#12a89a', 1]], [0, 330, 0, 860], 'gradientUnits="userSpaceOnUse"')
  const r = rng(5)
  // one upright knotted taproot, dividing downward
  const main = taper([[414, 376], [414, 440], [396, 508], [428, 580], [406, 652], [420, 726], [404, 800], [414, 866]], 150, 5)
  const forks = [[[404, 480], [330, 506], [296, 566], [224, 578], [180, 640], [112, 650]], [[418, 540], [500, 560], [540, 624], [620, 630], [650, 696], [722, 716]], [[406, 620], [336, 660], [318, 736], [250, 752], [214, 810]], [[414, 660], [486, 710], [492, 776], [562, 804], [590, 856]], [[410, 720], [370, 782], [380, 830], [340, 872]]].map((p, i) => taper(p, [44, 50, 34, 32, 22][i], 3))
  const all = [main, ...forks]
  const hairs = all.map((t, k) => t.pts.filter((_, i) => i % 4 === 2 && i > 12).map(([x, y], i) => { const d = (i + k) % 2 ? 1 : -1, l = 36 + r() * 46; return `M${x.toFixed(1)} ${y.toFixed(1)}q${(d * l * .7).toFixed(1)} ${(l * .1).toFixed(1)} ${(d * l).toFixed(1)} ${(l * .8).toFixed(1)}` }).join('')).join('')
  return svg(w, h, [sky, soil, body], [R(0, 0, w, h, F(sky.url)), P('M0 390Q140 340 300 372T620 360T833 384V1000H0Z', F(soil.url)),
    P('M0 390Q140 340 300 372T620 360T833 384', S('#ff7a59', 8)), dots(170, 9, 0, 420, w, 560, 2, 13, F('#7a3a48')), dots(60, 3, 0, 420, w, 500, 1.5, 4, F('#d8ff7a')),
    glow(414, 590, 390, 350, '#9dff4a', .7),
    P(hairs, S('#9ff0b8', 4)),
    all.map(t => P(t.d, S('#eaffb0', 11))).join(''), all.map(t => P(t.d, F(body.url))).join(''),
    // veins of light
    P(main.spine, S('#fdfff0', 11)), forks.map(t => P(t.spine, S('#fdfff0', 5.5))).join(''),
    P('M414 430Q376 470 368 512M414 470Q452 500 462 548M408 610Q452 640 462 674M418 620Q382 650 378 688', S('#fdfff0', 5)),
    // knots and bark folds
    [[370, 452, 17], [452, 566, 20], [388, 640, 13]].map(([x, y, q]) => E(x, y, q * 1.25, q, F('#1f9a6a')) + E(x, y, q * .6, q * .48, F('#fff6a0'))).join(''),
    P('M352 420q30 20 56 8M440 480q24 10 40 -6M368 540q24 20 48 14M424 684q16 10 34 2', S('#0f7a5c', 8, 'opacity=".8"')),
    // odd sprout above the ground line
    E(414, 374, 92, 22, F('#2a1420')),
    P('M412 374C400 344 422 326 410 300', S('#ff7a59', 19)), P('M408 350C368 352 326 332 324 300C326 274 362 276 360 298', S('#ff7a59', 13)), P('M416 336C460 340 506 322 508 292C506 266 470 270 474 292', S('#ff7a59', 13)),
    glow(410, 280, 80, 70, '#fff08a', .9), E(410, 282, 32, 36, F('#ffe9a0') + ' stroke="#ff7a59" stroke-width="8"'), C(400, 270, 9, F('#fff')),
    T('Rootlight', {f: ['fraunces', 900, 'italic'], w: 700, x: 416, y: 200, a: .5}, F('#f4ffd0')),
    T('LOAMLIGHT', {f: ['syne', 800], s: 38, x: 416, y: 70, a: .5, t: .42}, F('#ff9a78')),
    R(116, 892, 601, 70, F('#d8ff7a'), 35),
    T('Glows first. Explains never.', {f: ['syne', 700], w: 530, x: 416, y: 938, a: .5}, F('#14201c')),
    script('water it', 90, 310, 26, 'stroke="#8fe8c4"')])
}}

// ---- BLOBLIGHT: jelly letters, two soft lamps.
D['bloblight-lamp-pair'] = {size: [803, 1000], draw(w, h) {
  const g = (a, b, c) => lin([[a, 0], [b, .55], [c, 1]])
  const cols = [['#ffd24a', '#ff9a00', '#e86a00'], ['#8d7bff', '#5436e8', '#2d18a8'], ['#66eaf0', '#00b6d8', '#00749e'], ['#ffb15a', '#ff6238', '#d8322c'], ['#ffdfa8', '#ffb46a', '#f4743e'], ['#5f86ff', '#2e47e0', '#17249a'], ['#ff8a7a', '#f4424f', '#bd1e48'], ['#ffc46a', '#ff7a30', '#d84a18'], ['#ff7a90', '#ee3a68', '#a91b55']]
  const grads = cols.map(c => g(...c)), bg = rad([['#3a1d6e', 0], ['#140a2c', 1]], [.5, .55, .75])
  const letters = (str, y, width, off) => { // each glyph its own jelly
    const all = type(str, {f: ['bagel-fat-one', 400], w: width, x: 401, y, a: .5}); let pen = all.x0, out = ''
    const widths = [...str].map(ch => type(ch, {f: ['bagel-fat-one', 400], s: 200}).w); const k = width / widths.reduce((a, b) => a + b * .96, 0)
    ;[...str].forEach((ch, i) => { const cw = widths[i] * k, dy = [0, 10, -6, 6, -8, 8, -4, 6, 0][i % 9]
      const l = type(ch, {f: ['bagel-fat-one', 400], s: 200 * k, x: pen, y: y + dy})
      out += P(l.d, S('#fff6ea', 20)) + P(l.d, F(grads[(i + off) % 9].url)) + E(pen + cw * .3, l.y0 + l.h * .2, Math.max(5, cw * .08), l.h * .09, F('#fff') + ' opacity=".8"'); pen += cw * .96 })
    return out }
  const lamp = (cx, cy, s, a, b, c, seed) => { const lg = lin([[a, 0], [b, .6], [c, 1]])
    const body = curve([[0, -200], [66, -168], [82, -100], [62, -52], [112, 10], [124, 90], [76, 140], [0, 148], [-80, 140], [-122, 82], [-104, 12], [-56, -46], [-78, -104], [-62, -170]])
    return glow(cx, cy, 250 * s, 270 * s, b, .75) + lg.def + G([P(body, F(lg.url) + ' stroke="#fff6ea" stroke-width="6"'),
      E(0, 70, 66, 56, F('#fff3c8') + ' opacity=".85"'), C(14, -112, 36, F('#fff3c8') + ' opacity=".9"'), C(-34, -12, 17, F('#fff3c8') + ' opacity=".8"'),
      P('M-78 60C-90 20 -74 -6 -56 -20M-46 -116C-48 -146 -34 -164 -14 -174', S('#fff', 14, 'opacity=".85"')),
      P('M-86 138H86L66 184H-66Z', F('#2a1a52')), R(-86, 134, 172, 13, F('#fff6ea'), 6)], `transform="translate(${cx} ${cy}) scale(${s})"`) }
  return svg(w, h, [bg, ...grads], [R(0, 0, w, h, F(bg.url)),
    P(curve([[0, 200], [130, 90], [290, 180], [470, 60], [640, 180], [803, 100], [850, 340], [680, 400], [480, 330], [300, 420], [90, 370], [-40, 420]]), F('#7a3ab8') + ' opacity=".45"'),
    letters('BlobLight', 255, 718, 0),
    lamp(256, 614, 1.28, '#ffe36a', '#ff8a1e', '#e2356a', 1), lamp(566, 650, 1.1, '#8ff6ff', '#35a8ff', '#6a32d8', 2),
    T('LAMP PAIR', {f: ['bagel-fat-one', 400], w: 570, x: 401, y: 932, a: .5, t: .04}, F('#fff6ea')),
    T('Two blobs. No custody fights.', {f: ['outfit', 700], s: 30, x: 401, y: 973, a: .5}, F('#ffc46a'))])
}}

// ---- PEPPERMOON: velvet, ivory, a swirled serif. Crescent is the product.
const pepper = (name, say, c) => ({size: [1000, 808], draw(w, h) {
  const bg = lin([c.bg2, c.bg], [0, 0, 0, 1]), vel = rad([[c.v1, 0], [c.v2, .6], [c.v3, 1]], [.35, .3, .85]), iv = lin(['#fffaf0', '#f6dcae'], [0, 0, 1, 1])
  const cx = 500, cy = 446
  const moon = 'M560 236C440 236 312 320 312 450C312 580 430 670 556 664C630 660 690 626 722 576C640 604 530 584 488 520C446 456 456 372 502 312C520 290 540 270 586 250Q596 236 560 236Z'
  const glass = lin([[c.g1, 0], [c.v1, .45], [c.v2, .8], [c.v3, 1]], [.1, 0, .8, 1])
  const swirls = [0, 1, 2, 3, 4, 5].map(i => { const y = 206 + i * 92; return `M270 ${y}C390 ${y - 10} 430 ${y + 130} 560 ${y + 100}S700 ${y + 20} 760 ${y + 40}` }).join('')
  const sea = !c.tide ? '' : [[492, '#0d6a6c', [[-60, 380], [320, 260], [580, 480]]], [560, '#0f8a80', [[-200, 330], [130, 520], [650, 420]]], [628, '#19a892', [[-80, 470], [390, 300], [690, 390]]]].map(([y, col, ws]) => ws.map(([x, l], i) => { const k = 46 + (l % 70); return P(`M${x} ${y + 40}C${x + l * .3} ${y + 30} ${x + l * .42} ${y - k} ${x + l * .72} ${y - k}C${x + l * .9} ${y - k} ${x + l * .94} ${y - k * .2} ${x + l * .8} ${y - k * .15}C${x + l * .86} ${y - k * .55} ${x + l * .72} ${y - k * .6} ${x + l * .68} ${y - k * .2}C${x + l * .66} ${y + 20} ${x + l * .85} ${y + 40} ${x + l + 30} ${y + 40}V700H${x}Z`, F(col)) + P(`M${x + l * .2} ${y + 22}C${x + l * .36} ${y} ${x + l * .46} ${y - k + 8} ${x + l * .72} ${y - k + 8}`, S('#bffbe8', 7)) }).join('') + P(`M0 ${y + 38}H1000V700H0Z`, F(col))).join('') + P('M0 690H1000V808H0Z', F(c.bg))
  const side = (x, flip) => { if (c.tide) return ''
    let d = 'M40 700C190 640 70 520 180 450C260 404 250 320 176 330C130 340 146 400 190 384M180 450C120 450 70 410 80 360M132 590C190 590 236 560 240 510'
    return G([P(d, S(c.orn, 6)), [[80, 350, -30], [240, 500, 24], [60, 690, 50]].map(([a, b, t]) => G([P('M0 -44C34 -20 34 24 0 42C-34 24 -34 -20 0 -44Z', F(c.pet)), [-18, 2, 22].map((y, i) => C(0, y, 7 + (i % 2) * 3, F('#f6dcae'))).join('')], `transform="translate(${a} ${b}) rotate(${t})"`)).join('')], flip ? 'transform="translate(1000 0) scale(-1 1)"' : '') }
  return svg(w, h, [bg, glass, iv], [R(0, 0, w, h, F(bg.url)), dots(150, c.seed, 20, 230, 960, 460, 1, 3.4, F('#f6e6c8') + ' opacity=".6"'),
    side(0), side(0, true), sea,
    glow(490, 450, 330, 290, c.glow, .8),
    // brass clip at the back
    P('M360 330C262 300 234 368 270 408C292 432 334 424 356 402', S('#7a5418', 34)), P('M360 330C262 300 234 368 270 408C292 432 334 424 356 402', S('#e8c372', 22)), C(358, 402, 20, F('#e8c372') + ' stroke="#7a5418" stroke-width="6"'),
    `<clipPath id="pm-${c.seed}"><path d="${moon}"/></clipPath>`,
    P(moon, F(glass.url)), G([P(swirls, S('#fff8ee', 30, 'opacity=".85"')), P(swirls, S(c.v2, 9, 'transform="translate(0 42)"')), glow(410, 480, 130, 180, '#fff2c0', .85)], `clip-path="url(#pm-${c.seed})"`),
    P(moon, S(iv.url, 11)), P('M346 440C350 370 396 308 462 276', S('#fff', 17, 'opacity=".9"')), P('M350 482v14', S('#fff', 17)),
    T('Peppermoon', {f: ['gloock', 400], w: 800, x: 500, y: 176, a: .5}, F('#fdf1dc')),
    P('M130 208C260 232 340 192 440 208M870 208C740 232 660 192 560 208', S(c.orn, 6)), C(500, 208, 13, F('#f6dcae')), C(468, 208, 6, F(c.pet)), C(532, 208, 6, F(c.pet)),
    T(name, {f: ['dm-serif-display', 400], s: 56, x: 500, y: 742, a: .5, t: .12}, F('#fdf1dc')),
    T(say, {f: ['instrument-serif', 400, 'italic'], s: 34, x: 500, y: 777, a: .5}, F(c.say)),
    script('sleep softly', 70, 70, 20, `stroke="${c.say}"`), script('one moon', 800, 70, 20, `stroke="${c.say}"`)])
}})
D['peppermoon-crescent-light'] = pepper('CRESCENT LIGHT', 'Clip it on. The dark can wait.', {g1: '#ffd9e4', bg: '#141c46', bg2: '#2a2766', v1: '#f0528a', v2: '#a4144f', v3: '#4a0630', orn: '#c2336f', pet: '#e8558c', glow: '#ff6aa0', say: '#ff9fc0', seed: 4})
D['peppermoon-tide'] = pepper('TIDE', 'For when the dark comes in waves.', {g1: '#e0fff2', bg: '#04282f', bg2: '#0d4a52', v1: '#59f0c4', v2: '#0f8c7c', v3: '#033c42', orn: '#2fb8a2', pet: '#ff9a78', glow: '#4dffd0', say: '#8ff2d6', seed: 11, tide: true})

// ---- KILN AND LINE: poured glass tiles that turn; lettering on its own poured slab.
D['kiln-and-line-light-tiles'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#0b3138', '#061a20']), wood = lin(['#7a3f1c', '#3a1b0c']), brass = lin(FOIL.gold, [0, 0, 1, 0]), slab = lin(['#fffdf4', '#f3e2bd'], [0, 0, 1, 1])
  const tile = (x, y, rot, id, base, a, b, art) => G([`<clipPath id="kl-${id}"><rect x="-140" y="-160" width="280" height="320" rx="44"/></clipPath>`, R(-140, -160, 280, 320, F(base) + ' opacity=".9"', 44), G(art, `clip-path="url(#kl-${id})"`), R(-140, -160, 280, 320, S('#fff4da', 10, 'opacity=".9"'), 44), R(-118, -138, 236, 276, S('#fff', 3, 'opacity=".45"'), 30), P('M-112 -60V-108Q-108 -134 -80 -136H-10', S('#fff', 13)), dots(34, id.length * 7, -120, -140, 240, 280, 2, 7, F('#fff') + ' opacity=".75"')], `transform="translate(${x} ${y}) rotate(${rot})"`)
  const spiral = line(Array.from({length: 140}, (_, i) => { const t = i / 139 * 12.5, r = 12 + t * 13; return [20 + r * Math.cos(t), r * Math.sin(t)] }))
  const slabPath = 'M70 70C130 40 250 76 290 130C318 180 268 250 292 330C320 420 300 470 310 560C320 660 260 720 170 706C80 696 92 620 68 540C40 460 82 400 66 310C50 220 20 110 70 70Z'
  return svg(w, h, [bg, wood, brass, slab], [R(0, 0, w, h, F(bg.url)),
    G([P('M640 420L1000 40V210ZM640 440L1000 300V390Z', F('#ffc25a') + ' opacity=".16"'), P('M520 420L330 0H470ZM500 440L330 210V100Z', F('#4aa8ff') + ' opacity=".16"')]),
    glow(640, 440, 420, 420, '#ffab3c', .6),
    tile(478, 510, -9, 'blue', '#cdeaf4', 0, 0, [P('M-160 90C-60 -10 -40 140 40 30C100 -60 90 -130 170 -150V-40C110 -30 110 90 30 130C-40 170 -90 90 -160 180Z', F('#1a63d8')), P('M-160 130C-60 40 -40 180 50 70C110 -10 100 -70 170 -80', S('#0a2f88', 30)), P('M-160 108C-60 8 -40 158 45 48C105 -40 95 -100 170 -112', S('#8fe0ff', 10))]),
    tile(782, 440, 8, 'amber', '#ffe2a6', 0, 0, [P(spiral, S('#e8780f', 40)), P(spiral, S('#8a3306', 12)), P(spiral, S('#fff0b0', 5, 'transform="translate(-9 -9)"'))]),
    P('M300 706C300 672 940 640 950 684V742C940 800 310 806 300 760Z', F(wood.url)), E(625, 692, 325, 38, F('#9a5426')),
    E(478, 684, 108, 17, F(brass.url)), E(782, 660, 108, 17, F(brass.url)), P('M330 750Q625 800 920 738', S('#c98a4a', 4, 'opacity=".7"')),
    P('M404 790C520 838 760 830 868 782', S(brass.url, 9)), P('M856 764l20 14 -24 16', S('#f1cf77', 9)),
    P(slabPath, F(slab.url) + ' stroke="#e8a33d" stroke-width="10"'), P('M70 560C90 640 140 690 200 690', S('#1a63d8', 18)), P('M254 110C300 160 270 230 284 300', S('#e8780f', 16)),
    T('Kiln', {f: ['instrument-serif', 400], w: 172, x: 178, y: 270, a: .5}, F('#1a1208')),
    T('&', {f: ['instrument-serif', 400, 'italic'], h: 130, x: 178, y: 446, a: .5}, F('#c2630a')),
    T('Line', {f: ['instrument-serif', 400], w: 176, x: 180, y: 624, a: .5}, F('#1a1208')),
    T('TURNING', {f: ['fraunces', 300], w: 470, x: 640, y: 130, a: .5, t: .12}, F('#ffd48a')),
    T('LIGHT TILES', {f: ['fraunces', 900], w: 590, x: 645, y: 222, a: .5}, F('#fff4da')),
    T('Rotate until the room agrees with you.', {f: ['fraunces', 500, 'italic'], w: 700, x: 500, y: 918, a: .5}, F('#9fd8d8')),
    script('fired twice drawn once', 320, 960, 20, 'stroke="#e8a33d"')])
}}

// ---- WILDFLOWER FREQUENCY: a grown, pored, three-footed horn-pod that sings ribbons.
D['ribbon-vase'] = {size: [556, 1000], draw(w, h) {
  const bg = lin(['#063b30', '#04241f']), pod = rad([['#b07cff', 0], ['#5a34d0', .5], ['#22106e', 1]], [.35, .3, .85]), ground = lin(['#e2552a', '#8e2414'])
  const rib = (d, col, hi) => P(d, S('#04241f', 40)) + P(d, S(col, 28)) + P(d, S(hi, 6, 'transform="translate(-5 -4)"'))
  const body = 'M178 556C130 566 86 624 98 688C108 742 154 748 156 784C158 808 134 836 108 884C154 876 182 848 204 812C232 826 250 838 262 892C284 846 290 826 316 818C344 832 374 862 432 872C408 836 392 804 396 776C468 750 488 668 446 610C416 570 392 596 366 566C326 520 224 532 178 556Z'
  const mouth = (x, y, rx, a) => G([E(0, 0, rx, rx * .48, F('#ffb03a')), E(0, -2, rx * .68, rx * .28, F('#2a0c58'))], `transform="translate(${x} ${y}) rotate(${a})"`)
  const tube = (d) => P(d, S('#4a26b8', 50)) + P(d, S('#8a5cf0', 12, 'transform="translate(-10 0)"'))
  return svg(w, h, [bg, pod, ground], [R(0, 0, w, h, F(bg.url)),
    [0, 1, 2, 3, 4, 5].map(i => waves(0, 250 + i * 6, w, 420, {rows: 2, amp: 14 + i * 3, n: 2 + i % 3, ph: i}, S('#f0c23a', 2, 'opacity=".22"'))).join(''),
    P('M0 830Q278 790 556 830V1000H0Z', F(ground.url)), E(280, 882, 190, 24, F('#5e1408')),
    tube('M190 570C160 530 150 500 146 478'), tube('M286 548V446'), tube('M372 574C400 540 420 520 424 492'),
    rib('M148 470C60 380 80 290 140 300C200 312 190 400 148 470', '#c98cff', '#f0dcff'),
    rib('M286 440C190 340 204 262 282 260C372 260 364 350 286 440', '#ff4d3a', '#ffb0a0'),
    rib('M424 482C380 390 410 300 462 306C520 320 500 420 424 482', '#ffc21f', '#fff0a8'),
    mouth(146, 478, 40, -14), mouth(286, 446, 46, 0), mouth(424, 490, 40, 18),
    P(body, F(pod.url) + ' stroke="#c9a6ff" stroke-width="5"'),
    P('M140 640C190 690 250 610 300 660S400 690 446 650', S('#ffb03a', 16)), P('M146 692C210 732 250 668 306 708S380 736 430 712', S('#ff5a3a', 9)),
    [[170, 590, 9], [210, 578, 13], [258, 572, 17], [312, 574, 17], [362, 586, 13], [404, 602, 9]].map(([x, y, q]) => E(x, y, q + 5, q * .8 + 4, F('#ffb03a')) + E(x, y, q, q * .6, F('#1a0850'))).join(''),
    P('M190 742Q286 782 392 732M214 772Q290 800 372 764', S('#c9a6ff', 8, 'stroke-dasharray="1 24"')),
    P('M122 668C126 626 148 596 178 580', S('#fff', 10, 'opacity=".55"')),
    T('Wildflower', {f: ['shrikhand', 400], w: 412, h: 100, x: 278, y: 134, a: .5, warp: W.arch(20)}, S('#f0c23a', 22)),
    T('Wildflower', {f: ['shrikhand', 400], w: 412, h: 100, x: 278, y: 134, a: .5, warp: W.arch(20)}, F('#fff3d4') + ' stroke="#04241f" stroke-width="3"'),
    R(78, 168, 400, 58, F('#f0c23a'), 29),
    T('FREQUENCY', {f: ['outfit', 800], w: 336, x: 278, y: 209, a: .5, t: .16}, F('#04241f')),
    T('Flowers not included.', {f: ['shrikhand', 400], w: 380, x: 278, y: 950, a: .5}, F('#fff3d4')),
    script('hum at it first', 190, 984, 17, 'stroke="#ffd9a0"')])
}}

// ---- VIBRANCE: a gallery mobile. One leaning spine, slung beams, hanging weights. No cups, no pot.
D['vibrance-balance-tree'] = {size: [750, 1000], draw(w, h) {
  const bg = lin(['#fbf0dc', '#efd5b0']), br = lin(FOIL.gold, [0, 0, 1, 1]), teal = lin(['#17808a', '#063b47'], [0, 0, 1, 1]), gar = rad([['#ff9a72', 0], ['#c01f2e', .45], ['#56061a', 1]], [.35, .3, .8])
  const orb = (x, y, r) => C(x, y, r, F(gar.url)) + E(x - r * .3, y - r * .38, r * .22, r * .14, F('#fff'))
  const wire = (x, y, y2) => P(`M${x} ${y}V${y2}`, S('#7a5418', 5)) + C(x, y, 10, F(br.url))
  return svg(w, h, [bg, br, teal, gar], [R(0, 0, w, h, F(bg.url)), C(420, 440, 250, F('#e96a43')), C(420, 440, 252, S('#17808a', 3)),
    E(352, 780, 250, 26, F('#8a5a30') + ' opacity=".3"'),
    P('M160 740C160 700 540 690 548 738V758C540 810 170 812 160 764Z', F(teal.url)), E(354, 740, 194, 35, F('#17808a')), E(330, 738, 68, 14, F(br.url)),
    P('M330 738C270 620 420 540 380 430C350 345 330 320 396 232', S(br.url, 24)), P('M324 730C270 626 412 540 374 432', S('#fff3c4', 5)),
    // three slung beams
    P('M150 318Q390 204 640 250', S(br.url, 13)), P('M236 486Q390 400 560 452', S(br.url, 11)), P('M262 626Q330 586 476 560', S(br.url, 9)),
    C(396, 232, 25, F(br.url)), C(380, 430, 19, F(br.url)), C(340, 603, 15, F(br.url)),
    wire(150, 318, 396), P('M82 396H218C214 452 186 474 150 474S86 452 82 396Z', F(teal.url)), P('M86 396H214', S('#f7dd8f', 9)),
    wire(640, 250, 372), C(640, 424, 52, S(br.url, 17)), orb(640, 424, 25),
    wire(236, 486, 546), orb(236, 584, 40),
    wire(560, 452, 512), P('M520 514L612 530L548 610Z', F(teal.url) + ' stroke="#f7dd8f" stroke-width="7" stroke-linejoin="round"'),
    wire(476, 560, 640), E(476, 660, 40, 22, F(br.url)),
    orb(470, 724, 30),
    P('M110 824Q110 812 130 812H620Q640 812 640 824Q662 868 640 912Q640 924 620 924H130Q110 924 110 912Q88 868 110 824Z', F(teal.url) + ' stroke="#c9973c" stroke-width="7"'),
    T('VIBRANCE', {f: ['bodoni-moda', 700], w: 472, x: 375, y: 897, a: .5, t: .03}, F('#fff1d4')),
    T('Balance Tree', {f: ['bodoni-moda', 600, 'italic'], w: 590, x: 375, y: 138, a: .5}, F('#07424d')),
    T('Poise, sold by the piece.', {f: ['bodoni-moda', 500], s: 33, x: 375, y: 968, a: .5}, F('#7a1622')),
    script('nothing here grows', 250, 174, 18, 'stroke="#8a5a20"')])
}}

// ---- ECHO PULSE: the whole wheel is a laced drumskin.
D['echo-pulse'] = {size: [1000, 1000], draw(w, h) {
  const skin = rad([['#fff6dc', 0], ['#efd6a2', .7], ['#c89a5c', 1]]), rim = lin(['#2d1f63', '#140c36']), sea = lin(['#19b8c8', '#0d4a9a'])
  const n = 16, pt = (a, r) => [500 + r * Math.sin(a), 500 - r * Math.cos(a)]
  const lace = line(Array.from({length: n * 2 + 1}, (_, i) => pt(i * Math.PI / n, i % 2 ? 478 : 420)))
  const wave = 'M112 652C200 640 246 560 330 508C430 440 580 402 672 468C744 520 738 614 668 626C620 634 590 596 612 562C560 556 522 602 546 650C580 716 720 702 890 640C850 720 760 764 640 758C560 754 520 722 450 734C340 754 210 730 112 652Z'
  return svg(w, h, [skin, rim, sea], [R(0, 0, w, h, F(rim.url)), C(500, 500, 496, F('#1d1248')),
    P(lace, S('#ff8a3c', 13)), C(500, 500, 424, F(skin.url)), C(500, 500, 424, S('#8a5424', 12)),
    Array.from({length: n}, (_, i) => { const [x, y] = pt((2 * i + 1) * Math.PI / n, 476); return C(x, y, 14, F('#f1cf77')) + C(x, y, 5, F('#1d1248')) }).join(''),
    dots(220, 17, 170, 170, 660, 660, 1.5, 7, F('#a8743c') + ' opacity=".32"'),
    [1, 2, 3].map(i => C(500, 590, 78 * i + 40, S('#e2502c', 7 - i, `stroke-dasharray="2 ${12 + i * 3}" opacity=".45"`))).join(''),
    P(wave, F(sea.url) + ' stroke="#1d1248" stroke-width="11" stroke-linejoin="round"'),
    P('M160 656C260 640 330 540 450 486C540 448 640 458 680 512M190 686C300 680 360 590 470 532C540 500 610 502 650 530M300 716C380 700 420 660 500 612M560 696C640 726 760 710 830 678', S('#bff4f0', 9)),
    P('M140 610C230 520 330 420 470 388C610 358 740 410 772 500', S('#1d1248', 6, 'stroke-dasharray="16 16"')),
    C(770, 566, 46, F('#e2362c') + ' stroke="#1d1248" stroke-width="9"'), P('M742 544q20 -20 46 -8', S('#ffb0a0', 9)), P('M806 596C860 640 870 690 850 716', S('#1d1248', 7)),
    T('ECHO', {f: ['unbounded', 900], w: 420, x: 500, y: 254, a: .5}, F('#1d1248')),
    T('PULSE', {f: ['unbounded', 900], w: 540, x: 500, y: 372, a: .5}, F('#1d1248')),
    T('Hit it. It remembers.', {f: ['space-grotesk', 700], s: 36, x: 500, y: 822, a: .5}, F('#5a2a10')),
    script('deep drum', 418, 870, 24, 'stroke="#8a5424"')])
}}

// ---- PLANT ROOM: a boutique window, one peculiar specimen.
D['plant-room-trail-display'] = {size: [667, 1000], draw(w, h) {
  const wall = lin(['#203a2a', '#102318']), light = rad([['#e8d28a', 0, .55], ['#e8d28a', 1, 0]], [.5, .45, .55]), br = lin(FOIL.gold, [0, 0, 1, 1]), leaf = lin(['#d9f06a', '#3f9a4a', '#1d5a3c']), clay = lin(['#e8844e', '#8e3a22'], [0, 0, 1, 0])
  const glass = lin([['#bff0e0', 0, .5], ['#3f9a8a', 1, .65]], [0, 0, 1, 1]), back = lin(['#e0508a', '#701a58'])
  // a ribbon leaf that shows its pink underside, one coil that is still thinking
  const coil = taper([[332, 690], [300, 590], [312, 470], [372, 396], [456, 406], [486, 480], [444, 536], [382, 524], [372, 466], [414, 440], [440, 470], [418, 488]], 58, 10)
  const left = taper([[326, 690], [262, 610], [176, 636], [150, 560], [196, 490], [250, 500]], 66, 6), right = taper([[344, 690], [420, 640], [500, 668], [526, 596], [480, 562]], 52, 6)
  const blade = t => P(t.d, F(leaf.url) + ' stroke="#0d2416" stroke-width="7" stroke-linejoin="round"') + P(t.spine, S('#f0ffb0', 5))
  const drop = (x, y, l, q) => P(`M${x} ${y}v${l}`, S('#d9e8a8', 3)) + glow(x, y + l + q, q * 3, q * 3, '#ffc24b', .8) + C(x, y + l + q, q, F('#ffb02e')) + C(x - q * .3, y + l + q * .7, q * .3, F('#fff'))
  return svg(w, h, [wall, light, br, leaf, clay, glass, back], [R(0, 0, w, h, F(wall.url)),
    P('M92 830V440C92 130 575 130 575 440V830Z', F('#18301f')), P('M92 830V440C92 130 575 130 575 440V830Z', F(light.url)),
    P('M92 830V440C92 130 575 130 575 440V830', S(br.url, 17)), P('M116 830V440C116 162 551 162 551 440V830', S(br.url, 4)),
    R(0, 830, w, 170, F('#9a4a2c')), P('M0 830H667M0 884H667M120 830L60 884M333 830V884M547 830L607 884', S('#6a2c1a', 4)),
    E(334, 842, 170, 18, F('#3a140a')),
    P('M250 778L206 840M418 778L462 840M334 800V846', S(br.url, 13)),
    blade(left), blade(right), P(taper([[320, 690], [236, 540], [218, 420], [262, 368]], 46, 4).d, F(back.url) + ' stroke="#2a0a24" stroke-width="6"'), blade(coil),
    drop(250, 500, 24, 15), drop(480, 562, 30, 13), drop(418, 488, 4, 17), drop(262, 368, 34, 11),
    C(334, 736, 92, F(glass.url)), P('M334 664C300 710 380 726 330 752S300 800 350 806M330 670C380 708 276 744 300 784M340 690C420 720 360 760 396 780', S('#ffe6b0', 6)),
    C(334, 736, 92, S('#dffff4', 6)), P('M266 718Q276 680 308 664', S('#fff', 11)), R(268, 650, 132, 30, F(br.url), 15),
    T('The Plant Room.', {f: ['instrument-serif', 400], w: 520, x: 333, y: 132, a: .5}, F('#fbf0d4')),
    T('SPECIMEN', {f: ['instrument-serif', 400], w: 440, x: 333, y: 918, a: .5, t: .1}, F('#fff3dc')),
    T('WINDOW', {f: ['instrument-serif', 400], s: 44, x: 333, y: 958, a: .5, t: .55}, F('#ffd48a')),
    T('It watches back, politely.', {f: ['instrument-serif', 400, 'italic'], s: 34, x: 333, y: 188, a: .5}, F('#d9e8a8'))])
}}
