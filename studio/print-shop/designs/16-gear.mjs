import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, guilloche, topo, waves, halftone, dots, script, code, ringcode, svg, rng} = K
const D = {}
export default D

const out = (d, fill, stroke, sw, extra = '') => P(d, `fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}`) + P(d, `fill="${fill}"`)
const S = (d, col, sw, extra = '') => P(d, `fill="none" stroke="${col}" stroke-width="${sw}" ${extra.includes('linecap') ? '' : 'stroke-linecap="round"'} stroke-linejoin="round" ${extra}`)
const at = (x, y, s, inner, rot = 0) => G(inner, `transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`)
/** Letters one by one, so each can have its own colour, tilt and lift. Returns [{d, cx, cy, w}] centred on x. */
function word(text, f, s, x, y, {t = 0, each = () => ({}), fit} = {}) {
  const F = K.font(...f)
  const adv = [...text].map(ch => F.getAdvanceWidth(ch, s))
  let total = adv.reduce((a, b) => a + b, 0) + t * s * (text.length - 1)
  const k = fit ? fit / total : 1
  s *= k; total *= k
  let pen = x - total / 2
  return [...text].map((ch, i) => { const w = adv[i] * k, e = each(i), o = {d: F.getPath(ch, pen, y + (e.dy || 0), s).toPathData(1), cx: pen + w / 2, cy: y + (e.dy || 0) - s * .33, r: e.r || 0, w, s, x: pen}; pen += w + t * s; return o })
}
const paint = (ls, fill, {stroke, sw = 0, dx = 0, dy = 0} = {}) => ls.map((l, i) => G(stroke ? out(l.d, typeof fill === 'function' ? fill(i) : fill, stroke, sw) : P(l.d, `fill="${typeof fill === 'function' ? fill(i) : fill}"`), `transform="translate(${dx} ${dy}) rotate(${l.r} ${l.cx} ${l.cy})"`)).join('')

// ---- knit: rows of little v stitches over colour bands
const knit = (w, h, step, dark, light, op = .32) => { let a = '', b = ''; const s = step
  for (let y = -s; y < h + s; y += s) for (let x = 0; x < w + s; x += s) { a += `M${x} ${y}q${s * .08} ${s * .7} ${s * .46} ${s}`; b += `M${x + s} ${y}q${-s * .08} ${s * .7} ${-s * .46} ${s}` }
  return S(a, light, s * .3, `opacity="${op}"`) + S(b, dark, s * .3, `opacity="${op}"`) }
const rib = (x, y, w, h, base, dk, lt) => R(x, y, w, h, `fill="${base}"`) + Array.from({length: Math.ceil(w / 22)}, (_, i) => R(x + i * 22 + 2, y, 7, h, `fill="${dk}" opacity=".7"`) + R(x + i * 22 + 12, y, 4, h, `fill="${lt}" opacity=".55"`)).join('')
const flower = (x, y, r, col, core, rot = 0) => at(x, y, r / 100, [0, 1, 2, 3, 4].map(i => G(P('M0 0C-20 -30 -52 -70 -30 -92C-14 -108 14 -108 30 -92C52 -70 20 -30 0 0Z', `fill="${col}"`), `transform="rotate(${i * 72})"`)).join('') + C(0, 0, 24, `fill="${core}"`), rot)
const oddLogo = (cx, y, s, cols, edge) => {
  const a = word('Odd', ['yeseva-one', 400], s, cx, y, {t: .02, each: i => ({r: [-6, 3, -2][i], dy: [0, -8, 4][i]})})
  const b = word('Orchid', ['yeseva-one', 400], s, cx, y + s * .9, {t: .01, each: i => ({r: [-4, 2, -3, 4, -2, 6][i], dy: [4, -4, 3, -6, 2, -4][i]})})
  const all = [...a, ...b]
  return paint(all, i => cols[i % cols.length], edge ? {stroke: edge, sw: s * .12} : {}) + flower(a[0].cx - 2, a[0].cy, s * .19, cols[2], cols[1], -10) }

D['odd-orchid-apparel-heart'] = {size: [545, 1000], draw(w, h) {
  const bg = lin(['#2a63f0', '#1348d8', '#111c77']), iv = lin(['#fff8e4', '#ffe9bd'])
  const heart = 'M272 810C190 735 36 640 36 470C36 372 104 312 176 316C222 318 256 344 272 384C288 344 322 318 368 316C440 312 509 372 509 470C509 640 354 735 272 810Z'
  const beads = []; const pts = [[272, 820], [200, 756], [120, 682], [52, 590], [24, 488], [38, 390], [100, 320], [180, 300], [240, 326], [272, 362], [304, 326], [364, 300], [444, 320], [506, 390], [521, 488], [493, 590], [425, 682], [345, 756]]
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let j = 0; j < 3; j++) beads.push([a[0] + (b[0] - a[0]) * j / 3, a[1] + (b[1] - a[1]) * j / 3]) }
  return svg(w, h, [bg, iv], [R(0, 0, w, h, `fill="${bg.url}"`), knit(w, h, 26, '#0a1250', '#7fa6ff', .5),
    S('M70 110Q20 260 8 560M475 110Q525 260 537 560', '#0a1250', 9, 'opacity=".7"'), S('M84 118Q36 260 24 560M461 118Q509 260 521 560', '#ff9abf', 4, 'stroke-dasharray="2 13"'),
    P('M140 0C160 130 385 130 405 0Z', 'fill="#0b1148"'), S('M128 0C150 158 395 158 417 0', '#111c77', 34), S('M128 0C150 158 395 158 417 0', '#4985f3', 30, 'stroke-dasharray="6 8" stroke-linecap="butt"'),
    ...[-1, 1].map(s => at(272 + s * 6, 92, 1, [P(`M0 30Q${s * 90} 6 ${s * 188} 34Q${s * 180} 148 ${s * 74} 178Q${s * 40} 96 0 30Z`, 'fill="#8fbcff" stroke="#111c77" stroke-width="6"'), S(`M${s * 20} 42Q${s * 100} 30 ${s * 170} 48Q${s * 160} 130 ${s * 82} 156Q${s * 52} 92 ${s * 20} 42`, '#111c77', 3, 'stroke-dasharray="3 9"'), flower(s * 110, 90, 26, '#ff9abf', '#d4f337', s * 20)])),
    at(0, 12, 1, P(heart, 'fill="#0a1250" opacity=".55"')), P(heart, `fill="${iv.url}" stroke="#111c77" stroke-width="14"`), S(heart, '#ec4890', 4, 'stroke-dasharray="14 10" transform="translate(16.3 33) scale(.94)"'),
    ...beads.map(([x, y], i) => C(x, y, 10, `fill="${['#ff9abf', '#d4f337', '#ffefce'][i % 3]}"`) + C(x - 3, y - 3, 3, 'fill="#fff"')),
    oddLogo(272, 494, 110, ['#8a1762', '#ec4890', '#b9c50e', '#1348d8', '#8a1762'], null),
    T('HEART SWEATER', {f: ['outfit', 800], w: 260, x: 272, y: 672, a: .5, t: .06}, 'fill="#111c77"'),
    T('WEAR IT ON YOUR FRONT', {f: ['outfit', 700], w: 420, x: 272, y: 888, a: .5, t: .08}, 'fill="#ffefce"'),
    rib(0, 928, w, 72, '#111c77', '#070c3c', '#4985f3')]) }}

D['odd-orchid-apparel-sorbet'] = {size: [545, 1000], draw(w, h) {
  const cols = ['#ec4890', '#ff9abf', '#d4f337', '#ffcadc']
  let bands = ''; const hs = [120, 92, 34, 88]; let y = -30
  for (let i = 0; y < h; i++) { const k = i % 4, q = hs[k]; bands += P(`M-10 ${y}Q272 ${y + 46} 560 ${y}V${y + q + 2}Q272 ${y + q + 48} -10 ${y + q + 2}Z`, `fill="${cols[k]}"`); y += q }
  const petalPatch = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return C(272 + 168 * Math.cos(a), 472 + 168 * Math.sin(a), 82, '') }).join('')
  const braid = (x, s) => { let o = ''; for (let i = 0; i < 17; i++) { const yy = 176 + i * 36, sway = Math.sin(i * .35) * 10 * s; o += E(x + sway - 9, yy, 15, 27, `fill="#8a1762" stroke="#ff9abf" stroke-width="3" transform="rotate(-32 ${x + sway - 9} ${yy})"`) + E(x + sway + 9, yy + 18, 15, 27, `fill="#fff3d6" stroke="#8a1762" stroke-width="3" transform="rotate(32 ${x + sway + 9} ${yy + 18})"`) }
    const e = x + Math.sin(17 * .35) * 10 * s; return o + [0, 1, 2].map(i => C(e, 800 + i * 28, 17 - i, `fill="${['#f7ac49', '#d4f337', '#8a1762'][i]}"`) + C(e - 5, 795 + i * 28, 4, 'fill="#fff"')).join('') + S(Array.from({length: 7}, (_, i) => `M${e} 872q${(i - 3) * 5} 20 ${(i - 3) * 11} 66`).join(''), '#8a1762', 7) }
  return svg(w, h, [], [bands, knit(w, h, 26, '#8a1762', '#fff', .34),
    P('M140 0C160 130 385 130 405 0Z', 'fill="#5a0f45"'), S('M128 0C150 158 395 158 417 0', '#ec4890', 34), S('M128 0C150 158 395 158 417 0', '#d4f337', 30, 'stroke-dasharray="6 14" stroke-linecap="butt"'),
    braid(56, 1), braid(489, -1),
    G(petalPatch, 'fill="#fff3d6" stroke="#fff3d6" stroke-width="22"'), G(petalPatch, 'fill="#3d0b38"'), C(272, 472, 178, 'fill="#3d0b38"'), C(272, 472, 208, 'fill="none" stroke="#ff9abf" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round"'),
    oddLogo(272, 458, 100, ['#ff9abf', '#d4f337', '#fff3d6', '#6da0ff', '#ff9abf'], null),
    T('SORBET SWEATER', {f: ['outfit', 800], w: 272, x: 272, y: 638, a: .5, t: .06}, 'fill="#fff3d6"'),
    at(272, 808, 1, [R(-150, -40, 300, 92, 'fill="#3d0b38"', 46), T('THREE SCOOPS.', {f: ['outfit', 800], w: 220, x: 0, y: -2, a: .5}, 'fill="#d4f337"'), T('NO DRIPS.', {f: ['outfit', 800], w: 150, x: 0, y: 34, a: .5}, 'fill="#ff9abf"')], -3),
    rib(0, 940, w, 60, '#ec4890', '#8a1762', '#ffcadc')]) }}

D['velvet-zip-letter-pockets'] = {size: [556, 1000], draw(w, h) {
  const vel = rad([['#67205c', 0], ['#3a0d3f', .6], ['#1c0522', 1]], [.4, .4, .8]), pink = lin(['#ff5fb0', '#d9106f']), teal = lin(['#5ff0dc', '#0a9d93']), sil = lin(['#ffffff', '#b9bfd6', '#eef0ff', '#8d93ad']), vio = lin(['#b476ff', '#6a22c9']), lime = lin(['#eaff6b', '#a8cf0e'])
  const puff = (ls, fills) => paint(ls, '#12021a', {stroke: '#12021a', sw: 34, dy: 12}) + paint(ls, i => fills[i % fills.length].url, {stroke: '#fff1fb', sw: 16}) + paint(ls, i => fills[i % fills.length].url, {stroke: '#2a0730', sw: 5}) + ls.map(l => G(S(l.d, '#fff', 2.5, 'stroke-dasharray="7 8" opacity=".75"'), `transform="rotate(${l.r} ${l.cx} ${l.cy}) translate(${l.cx} ${l.cy}) scale(.86) translate(${-l.cx} ${-l.cy})"`)).join('')
  const a = word('Velvet', ['bagel-fat-one', 400], 170, 268, 190, {fit: 440, each: i => ({r: [-9, 4, -3, 5, -4, 9][i], dy: [8, -6, 0, -10, 2, -12][i]})})
  const b = word('Zip', ['bagel-fat-one', 400], 190, 278, 345, {fit: 300, each: i => ({r: [-8, 3, 10][i], dy: [6, 0, -10][i]})})
  const big = word('VEX', ['bagel-fat-one', 400], 250, 260, 696, {fit: 440, t: .02, each: i => ({r: [-9, 2, 10][i], dy: [8, -10, 12][i]})})
  const clip = (x, y0, y1) => S(`M${x} ${y0}V${y1}`, '#0a9d93', 16) + C(x, y0, 13, `fill="${sil.url}"`) + R(x - 15, y1 - 14, 30, 34, `fill="none" stroke="${sil.url}" stroke-width="9"`, 14)
  let teeth = ''; for (let y = 0; y < h; y += 26) teeth += R(494, y, 24, 14, `fill="${sil.url}"`, 4) + R(514, y + 13, 24, 14, `fill="${sil.url}"`, 4)
  return svg(w, h, [vel, pink, teal, sil, vio, lime], [R(0, 0, w, h, `fill="${vel.url}"`), dots(1400, 8, 0, 0, w, h, 1, 2.6, 'fill="#c45ab4" opacity=".35"'),
    R(478, 0, 78, h, 'fill="#d9106f"'), S('M486 0V1000M546 0V1000', '#ffb3da', 3, 'stroke-dasharray="10 9"'), teeth,
    at(516, 800, 1, [R(-24, -40, 48, 62, `fill="${sil.url}" stroke="#2a0730" stroke-width="4"`, 12), C(0, -14, 9, 'fill="#3a0d3f"'), S('M0 10V60', '#c9cee2', 12), P('M0 140C-58 102 -46 52 -20 56Q-4 58 0 74Q4 58 20 56C46 52 58 102 0 140Z', `fill="${pink.url}" stroke="${sil.url}" stroke-width="10"`)]),
    R(24, 452, 444, 30, 'fill="#14061a"', 8), C(40, 467, 16, `fill="${sil.url}"`), C(452, 467, 16, `fill="${sil.url}"`),
    clip(big[0].cx, 467, 522), clip(big[1].cx, 467, 510), clip(big[2].cx, 467, 524),
    puff(a, [pink, teal, sil, pink, teal, sil]), puff(b, [pink, vio, lime]),
    puff(big, [pink, sil, vio]),
    S(`M${big[0].cx - 30} 566L${big[0].cx + 6} 650`, '#2a0730', 13), S(`M${big[0].cx - 30} 566L${big[0].cx + 6} 650`, '#f7d67a', 7, 'stroke-dasharray="4 4" stroke-linecap="butt"'), C(big[0].cx + 8, 660, 11, `fill="${sil.url}"`),
    P(star(58, 318, 5, 40, .48, -.2), `fill="${lime.url}" stroke="#2a0730" stroke-width="5"`), P(star(452, 386, 5, 30, .48, .3), `fill="${lime.url}" stroke="#2a0730" stroke-width="5"`), P(spark(440, 540, 22), 'fill="#fff"'), P(spark(60, 80, 26), 'fill="#5ff0dc"'),
    at(248, 832, 1, [R(-214, -54, 428, 108, `fill="${lime.url}" stroke="#2a0730" stroke-width="7"`, 20), T('LETTER POCKETS', {f: ['bagel-fat-one', 400], w: 380, x: 0, y: 4, a: .5}, 'fill="#2a0730"'), T('keeps secrets. mostly.', {f: ['space-grotesk', 700], w: 280, x: 0, y: 36, a: .5}, 'fill="#a10d5c"')], -3),
    script('zip it spell it wear it', 70, 940, 22, 'stroke="#ff8fcc"')]) }}

D['packier-expedition-pack'] = {size: [545, 1000], draw(w, h) {
  const body = lin(['#2c6bff', '#1348d8', '#0a1a80']), org = lin(['#ff9a2e', '#ff6410', '#cf3f00'], [0, 0, .4, 1]), met = lin(['#fff', '#8891ae', '#e6ebfe', '#5d6675'])
  let rip = ''; for (let x = -h; x < w + h; x += 24) rip += `M${x} 0l${h} ${h}M${x} 0l${-h} ${h}`
  const zip = d => S(d, '#0c0f33', 24) + S(d, '#c9d2ff', 12, 'stroke-dasharray="4 6" stroke-linecap="butt"')
  const pull = (x, y, r = 0) => at(x, y, 1, [R(-13, -16, 26, 34, `fill="${met.url}" stroke="#0c0f33" stroke-width="3"`, 8), S('M0 14C-30 44 -18 82 0 84C20 82 28 44 0 14', '#d4f337', 11)], r)
  const name = word('Packier', ['rammetto-one', 400], 120, 272, 196, {fit: 452, each: i => ({r: [-4, 3, -3, 4, -2, 3, -4][i], dy: [0, 6, -4, 5, -5, 4, -2][i]})})
  const tints = ['#ff7614', '#d4f337', '#b476ff', '#20d5bb', '#ffefce', '#ff5fa8', '#ffc24b']
  const Pd = 'M112 772V386Q112 350 148 350H298C404 350 462 420 462 500C462 586 400 646 300 646H258V772Q258 806 224 806H146Q112 806 112 772ZM258 448V548H298C326 548 344 528 344 498C344 468 326 448 298 448Z'
  return svg(w, h, [body, org, met], [R(0, 0, w, h, `fill="${body.url}"`), S(rip, '#7fa6ff', 2, 'opacity=".28"'),
    R(0, 0, 66, h, 'fill="#14122e"'), R(479, 0, 66, h, 'fill="#14122e"'), S('M16 0V1000M50 0V1000M495 0V1000M529 0V1000', '#6a6f9e', 4, 'stroke-dasharray="12 9"'),
    zip('M66 318C66 40 479 40 479 318'), R(40, 62, 465, 182, 'fill="#14122e" stroke="#d4f337" stroke-width="7"', 34),
    paint(name, '#05061c', {stroke: '#05061c', sw: 14, dy: 8}), paint(name, i => tints[i]),
    pull(455, 280, -18),
    at(0, 16, 1, P(Pd, 'fill="#050a3c" opacity=".55" fill-rule="evenodd"')), P(Pd, `fill="${org.url}" stroke="#0c0f33" stroke-width="12" fill-rule="evenodd" stroke-linejoin="round"`),
    S('M132 772V390Q132 370 152 370H298C392 370 442 430 442 500C442 574 388 626 298 626H238V772Q238 786 224 786H146Q132 786 132 772', '#ffe0b8', 3.5, 'stroke-dasharray="10 9"'), zip('M164 768V410Q164 400 178 400H296C360 400 402 444 402 498'), pull(402, 514),
    R(278, 672, 186, 134, 'fill="#19163a" stroke="#0c0f33" stroke-width="5"', 22), P('M278 694Q278 672 300 672H442Q464 672 464 694V718Q372 748 278 718Z', 'fill="#d4f337"'), R(348, 706, 46, 56, `fill="${met.url}" stroke="#0c0f33" stroke-width="4"`, 9), R(360, 718, 22, 24, 'fill="#19163a"', 5),
    at(452, 626, .86, [C(0, 0, 74, 'fill="#d4f337" stroke="#14122e" stroke-width="6" stroke-dasharray="none"'), C(0, 0, 60, 'fill="none" stroke="#14122e" stroke-width="3" stroke-dasharray="3 8"'), T('38', {f: ['rubik-mono-one', 400], w: 78, x: 0, y: 6, a: .5}, 'fill="#14122e"'), T('POCKETS', {f: ['outfit', 800], w: 80, x: 0, y: 36, a: .5}, 'fill="#14122e"')], 9),
    T('EXPEDITION PACK', {f: ['anton', 400], w: 400, x: 272, y: 878, a: .5, t: .04}, 'fill="#fff"'),
    T('brought the whole kitchen', {f: ['space-grotesk', 700], w: 330, x: 272, y: 918, a: .5}, 'fill="#d4f337"'),
    script('far side of the ridge and back', 126, 958, 15, 'stroke="#a9c0ff"')]) }}

D['campoodle-nesting-flask'] = {size: [698, 1000], draw(w, h) {
  const teal = lin([['#0b6d78', 0], ['#27c3c4', .3], ['#0d97a3', .65], ['#07505e', 1]], [0, 0, 1, 0]), pur = lin([['#4b1d8a', 0], ['#9a63e8', .32], ['#4b1d8a', 1]], [0, 0, 1, 0]), mug = lin([['#d9d2bd', 0], ['#fffdf2', .3], ['#f1ead5', .7], ['#b9b09a', 1]], [0, 0, 1, 0])
  const cs = ['#0f6b3c', '#f4761b', '#1747b5', '#6b35ad', '#e8a600', '#0c8f9c']
  const fat = (ls, off) => ls.map((l, i) => { const c = cs[(i + off) % cs.length], id = 'cmp' + off + i; return G(`<clipPath id="${id}"><path d="${l.d}"/></clipPath>` + out(l.d, c, '#fdf4dd', 14) + G([1, 2, 3, 4, 5, 6].map(k => C(l.cx - l.w * .3, l.cy + l.s * .2, k * 19, 'fill="none" stroke="#fdf4dd" stroke-width="2.5" opacity=".3"')), `clip-path="url(#${id})"`), `transform="rotate(${l.r} ${l.cx} ${l.cy})"`) }).join('')
  const a = word('Campoodle', ['bagel-fat-one', 400], 180, 349, 208, {fit: 620, t: -.015, each: i => ({r: [-7, 4, -4, 6, -5, 3, -6, 4, -3][i], dy: [4, -10, 6, -14, 4, 10, -8, 2, -6][i]})})
  const b = word('Outdoors', ['bagel-fat-one', 400], 116, 349, 302, {fit: 440, t: -.01, each: i => ({dy: Math.sin(i * 1.3) * 8, r: Math.cos(i * 2) * 5})})
  const wave = (y, col, ph) => P(`M0 ${y}C120 ${y - 50 + ph} 220 ${y + 56} 350 ${y + 8}S590 ${y - 56 - ph} 698 ${y - 6}V1000H0Z`, `fill="${col}"`)
  return svg(w, h, [teal, pur, mug], [R(0, 0, w, h, 'fill="#fdf4dd"'), topo(560, 560, 330, 9, 5, 'fill="none" stroke="#e4cf9d" stroke-width="3"'),
    fat(a, 0), fat(b, 4),
    wave(808, '#6b35ad', 8), wave(838, '#e8a600', -6), wave(866, '#0c8f9c', 14), wave(894, '#f4761b', -10), wave(924, '#0f6b3c', 4),
    E(380, 826, 210, 24, 'fill="#3d2a10" opacity=".22"'),
    // flask
    S('M290 372H260', '#4b1d8a', 0), C(418, 390, 34, 'fill="none" stroke="#6b35ad" stroke-width="17"'), R(276, 362, 130, 62, `fill="${pur.url}"`, 14), S('M292 372V414M314 372V414M336 372V414M358 372V414M380 372V414', '#3a1470', 4, 'opacity=".55"'), R(300, 420, 82, 28, 'fill="#c9cee2" stroke="#5d6675" stroke-width="4"', 6),
    P('M304 444H378Q382 468 420 478Q442 486 442 516V640H240V516Q240 486 262 478Q300 468 304 444Z', `fill="${teal.url}"`), R(262, 500, 20, 120, 'fill="#fff" opacity=".3"', 10),
    // mug
    S('M476 652C572 640 578 770 470 770', '#b9b09a', 42), S('M476 652C572 640 578 770 470 770', '#fffaea', 28),
    P('M204 600H484V766Q484 822 430 822H258Q204 822 204 766Z', `fill="${mug.url}"`), R(196, 586, 296, 30, 'fill="#1f4a3c"', 15), S('M212 596H476', '#7fc0a0', 4), dots(90, 3, 214, 624, 262, 184, 1.5, 3.5, 'fill="#4c5a50" opacity=".5"'),
    S('M330 450C370 500 290 540 330 586M330 620C378 650 300 690 344 724S300 760 290 774', '#ff8a1f', 9, 'stroke-dasharray="20 12"'), C(330, 540, 0, ''),
    P('M370 782L414 718L458 782Z', 'fill="#f4761b"'), P('M414 718L430 782H398Z', 'fill="#1f4a3c"'), S('M356 783H472', '#1f4a3c', 6), P(star(262, 724, 4, 34, .3), 'fill="#1747b5"'), C(262, 724, 6, 'fill="#fdf4dd"'),
    at(118, 516, 1, [C(0, 0, 76, 'fill="#f4761b"'), T('two', {f: ['sniglet', 800], w: 66, x: 0, y: -22, a: .5}, 'fill="#fff"'), T('cups,', {f: ['sniglet', 800], w: 100, x: 0, y: 12, a: .5}, 'fill="#fff"'), T('one trip', {f: ['sniglet', 800], w: 112, x: 0, y: 46, a: .5}, 'fill="#fff"')], -10),
    R(64, 888, 570, 74, 'fill="#fdf4dd"', 37), T('MAP FLASK & MUG', {f: ['sniglet', 800], w: 500, x: 349, y: 940, a: .5}, 'fill="#123f33"'),
    script('the trail ends in tea', 476, 470, 13, 'stroke="#6b35ad"')]) }}

// ---- FLIPSTONE: the camp cook is a holey stone with a hot bun of a head
D['buck-wild-camp-kitchen'] = {size: [886, 1000], draw(w, h) {
  const bg = rad([['#ffcf5a', 0], ['#f07a1c', .45], ['#8a2d0c', 1]], [.5, .52, .66]), stone = rad([['#8d868c', 0], ['#554e59', .6], ['#2a2532', 1]], [.35, .3, .8]), bun = rad([['#fbe4b0', 0], ['#dcb06a', .7], ['#9a6a34', 1]], [.4, .3, .8]), iron = lin(['#4a444a', '#1b171c']), plank = lin(['#7a3f1c', '#4a220e'])
  const big = type('FLIPSTONE', {f: ['chango', 400], w: 770, x: 443, y: 262, a: .5, warp: W.arch(46)})
  return svg(w, h, [bg, stone, bun, iron, plank], [R(0, 0, w, h, `fill="${bg.url}"`), rays(443, 560, 22, 900, 'fill="#ffe08a" opacity=".18"'),
    T('FUZZWICK PROVISIONS', {f: ['big-shoulders-display', 900], w: 470, x: 443, y: 82, a: .5, t: .12}, 'fill="#3a1406"'),
    out(big.d, '#3a1406', '#3a1406', 26, 'transform="translate(0 14)"'), out(big.d, '#fff0c8', '#3a1406', 20),
    R(202, 278, 482, 84, 'fill="#b3231b" stroke="#3a1406" stroke-width="9"', 40), T('CAMP KITCHEN', {f: ['big-shoulders-display', 900], w: 420, x: 443, y: 344, a: .5, t: .05}, 'fill="#fff0c8"'),
    // flames
    ...[[250, 1.1, '#ffdf4d'], [340, 1.5, '#ff9a1f'], [452, 1.2, '#ffdf4d'], [556, 1.6, '#ff9a1f'], [636, 1, '#ffdf4d']].map(([x, s, c]) => at(x, 846, s, P('M0 0C-52 -10 -46 -70 -8 -110C-8 -70 26 -76 22 -130C68 -90 56 -10 0 0Z', `fill="${c}"`))),
    // skillet
    S('M660 728L820 672', '#3a1406', 62), S('M660 728L820 672', '#3b353c', 44), C(812, 675, 10, 'fill="#f07a1c"'),
    // hero: the stone cook
    C(424, 560, 196, `fill="${stone.url}" stroke="#2a1008" stroke-width="10"`), dots(160, 12, 270, 420, 310, 270, 3, 12, 'fill="#1d1824" opacity=".55"'), dots(90, 13, 270, 420, 300, 250, 2, 6, 'fill="#c9c1c4" opacity=".5"'),
    C(424, 570, 58, 'fill="#1d0f14"'), C(424, 578, 46, 'fill="#ff9a1f"'), C(424, 586, 30, 'fill="#ffdf4d"'),
    S('M300 476Q430 530 560 462', '#b3231b', 44), P('M300 462L236 430L262 492L228 534L312 494Z', 'fill="#d2362a" stroke="#2a1008" stroke-width="7"'),
    P('M306 462Q300 390 416 364Q476 356 560 420Q576 462 540 466Q430 500 306 462Z', `fill="${bun.url}" stroke="#2a1008" stroke-width="10"`),
    ...[[376, 436], [436, 424], [496, 434]].map(([x, y]) => E(x, y, 15, 17, 'fill="#2a1008"') + C(x, y + 3, 9, 'fill="#ffb31f"') + C(x - 3, y - 1, 3.5, 'fill="#fff"')),
    P('M180 690H668Q660 800 560 810H290Q190 800 180 690Z', `fill="${iron.url}" stroke="#2a1008" stroke-width="10"`), R(166, 672, 516, 40, `fill="${iron.url}" stroke="#2a1008" stroke-width="10"`, 20), S('M192 684H650', '#b9aeb4', 7), S('M214 724Q230 782 300 790', '#8d828a', 9),
    // pincer arms
    ...[[250, 640, -1], [600, 640, 1]].map(([x, y, s]) => S(`M${x} ${y - 70}Q${x + s * 92} ${y - 40} ${x + s * 46} ${y + 46}`, '#2a1008', 52) + S(`M${x} ${y - 70}Q${x + s * 92} ${y - 40} ${x + s * 46} ${y + 46}`, '#6a626c', 34) + S(`M${x + s * 46} ${y + 46}q${-s * 26} 20 ${-s * 40} -4`, '#2a1008', 22)),
    // spoon
    at(158, 514, 1, [S('M20 30L110 140', '#3a1406', 40), S('M20 30L110 140', '#c98a45', 24), E(0, 0, 46, 66, 'fill="#c98a45" stroke="#3a1406" stroke-width="9" transform="rotate(-40)"'), E(2, 4, 26, 42, 'fill="#8f5b24" transform="rotate(-40)"')]),
    S('M660 560q-30 -34 0 -68t0 -68M716 590q-26 -30 0 -58t0 -56', '#fff0c8', 14, 'opacity=".85"'),
    R(0, 852, w, 148, `fill="${plank.url}"`), S('M0 854H886', '#ffcf5a', 6), S('M40 884q200 16 420 0M500 968q180 -14 350 0M70 976q90 -10 190 0', '#2a1008', 5, 'opacity=".5"'),
    T('FLIP IT. STACK IT. EAT IT.', {f: ['big-shoulders-display', 900], w: 700, x: 443, y: 940, a: .5, t: .03}, 'fill="#ffdf8a"'),
    script('supper for seven arms', 330, 978, 16, 'stroke="#ffdf8a"')]) }}

// ---- COAT / FIELD: a painter's monograph, one great brush pull and a room you can fold
const stroke = (x0, y0, x1, y1, wd, col, seed, n = 46) => { const r = rng(seed), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; let o = ''
  for (let i = 0; i < n; i++) { const q = (i / (n - 1) - .5) * wd, a = r() * .16 + Math.abs(q / wd) * .2 * r(), b = 1 - r() * .2 - Math.abs(q / wd) * .25 * r()
    o += S(`M${x0 + dx * a + nx * q} ${y0 + dy * a + ny * q}Q${x0 + dx * .5 + nx * (q + 14)} ${y0 + dy * .5 + ny * (q + 14)} ${x0 + dx * b + nx * q} ${y0 + dy * b + ny * q}`, col, wd / n * 2.1) } return o }
D['coat-field-folding-room'] = {size: [1000, 800], draw(w, h) {
  const bg = lin(['#0e2b50', '#0f4a50', '#0c3a40'], [0, 0, 1, 1])
  const pot = (x, y, col) => R(x - 36, y, 72, 80, `fill="${col}"`, 14) + R(x - 36, y + 34, 72, 26, 'fill="#f3e6c8"') + R(x - 38, y - 16, 76, 22, 'fill="#c9d0d6"', 5) + R(x - 26, y + 4, 10, 70, 'fill="#fff" opacity=".35"', 5) + P(`M${x - 34} ${y + 6}q20 22 34 4t34 2v-10h-68z`, `fill="${col}"`)
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`),
    stroke(-60, 640, 640, 250, 200, '#f3e6c8', 3), stroke(-10, 720, 640, 390, 96, '#e79a22', 7, 26), stroke(20, 800, 560, 530, 76, '#c4471f', 9, 22),
    // the folding room
    at(590, 250, 1, [P('M-26 410V150C-26 -30 90 -76 170 -76S366 -30 366 150V410Z', 'fill="#08182c" opacity=".55"'),
      P('M0 390V150C0 10 90 -40 170 -40S340 10 340 150V390Z', 'fill="#b9492a"'), P('M0 390V150C0 10 90 -40 170 -40V300Z', 'fill="#e8d3a8"'),
      P('M0 390L170 300L340 390Z', 'fill="#d9b77c"'), P('M112 332V172C112 120 140 100 170 100S228 120 228 172V332L170 302Z', 'fill="#0f4a50"'),
      P('M244 104L336 66V390L244 340Z', 'fill="#f0a52c"'), S('M258 122L322 96V352L258 318Z', '#b86d0c', 6), C(262, 236, 8, 'fill="#08182c"'),
      P('M38 300L92 284L130 306L76 324Z', 'fill="#fff6df"'), P('M38 300L76 324V366L38 342Z', 'fill="#c8ad7c"'), P('M76 324L130 306V348L76 366Z', 'fill="#e8d3a8"'),
      S('M0 390V150C0 10 90 -40 170 -40S340 10 340 150V390Z', '#f3e6c8', 12)]),
    T('COAT', {f: ['bodoni-moda', 700], w: 330, x: 60, y: 172}, 'fill="#fff6df"'), P('M432 186L492 46H510L450 186Z', 'fill="#f0a52c"'), T('FIELD', {f: ['bodoni-moda', 700], w: 380, x: 548, y: 172}, 'fill="#fff6df"'),
    R(40, 596, 500, 164, 'fill="#08182c"', 12),
    T('Folding Paint Room', {f: ['instrument-serif', 400], w: 440, x: 70, y: 670}, 'fill="#fff6df"'),
    T('redecorate. then put it away.', {f: ['space-grotesk', 500], w: 440, x: 70, y: 730}, 'fill="#f0a52c"'),
    R(570, 660, 396, 108, 'fill="#08182c"', 16), ...['#1f4f9a', '#f3e6c8', '#e79a22', '#c4471f', '#12807c'].map((c, i) => pot(618 + i * 76, 674, c).replace(/^/, '')),
    script('five walls in a small box', 64, 232, 18, 'stroke="#f3e6c8"')]) }}

// ---- CHROME FANG: a mirror ball of scent with a bite
D['chrome-fang-atomizer'] = {size: [500, 1000], draw(w, h) {
  const bg = lin(['#07040f', '#1c0a38', '#4a0f5e', '#0b0414']), ball = rad([['#ffffff', 0], ['#aab4cf', .12], ['#3a3552', .4], ['#0c0818', .72], ['#7a1d8f', .92], ['#ff4fd0', 1]], [.36, .28, .78]), chr = lin([['#ffffff', 0], ['#cfdcff', .3], ['#4a67c8', .5], ['#10163f', .54], ['#c9d3ee', .7], ['#ffffff', 1]]), met = lin([['#3b4050', 0], ['#ffffff', .25], ['#8b93a8', .45], ['#e8edf8', .7], ['#2c303d', 1]], [0, 0, 1, 0])
  const lt = (t, y, wd, ht) => { const q = type(t, {f: ['racing-sans-one', 400], w: wd, h: ht, x: 250, y, a: .5, t: .06, warp: W.then(W.arch(10), W.bulge(14)), skew: .06}); return out(q.d, '#e0182f', '#e0182f', 22, 'transform="translate(5 7)"') + out(q.d, '#10163f', '#10163f', 13) + out(q.d, chr.url, '#fff', 4) }
  return svg(w, h, [bg, ball, chr, met], [R(0, 0, w, h, `fill="${bg.url}"`), rays(250, 585, 28, 700, 'fill="#c15cff" opacity=".13"', .35),
    // atomizer head
    R(212, 90, 76, 64, `fill="${met.url}"`, 14), C(268, 120, 10, 'fill="#07040f"'), R(232, 150, 36, 40, `fill="${met.url}"`), R(160, 186, 180, 130, `fill="${met.url}"`, 16),
    P('M178 210h38l-19 58zM231 210h38l-19 58zM284 210h38l-19 58z', 'fill="#1b3fd6" stroke="#fff" stroke-width="4"'), S('M164 290H336', '#2c303d', 7),
    E(250, 882, 150, 22, 'fill="#ff4fd0" opacity=".4"'), C(250, 588, 282, `fill="${ball.url}"`), S('M40 690Q250 900 470 670', '#ff7fe0', 9, 'opacity=".85"'), S('M62 470Q110 350 230 326', '#fff', 16, 'opacity=".75"'), C(64, 512, 10, 'fill="#fff" opacity=".8"'),
    P('M70 500Q250 370 448 418Q330 430 290 466Q200 462 70 500Z', 'fill="#e0182f"'), P('M430 670Q290 800 92 776Q190 750 214 720Q330 730 430 670Z', 'fill="#1b3fd6"'),
    lt('CHROME', 566, 322, 118), lt('FANG', 736, 206, 128),
    ...[[112, 1], [388, -1]].map(([x, k]) => P(`M${x - 30} 606Q${x} 594 ${x + 30} 606Q${x + 30} 690 ${x + 14 * k} 748Q${x - 26} 680 ${x - 30} 606Z`, 'fill="#fff" stroke="#10163f" stroke-width="8" stroke-linejoin="round"')),
    P(spark(392, 370, 44), 'fill="#fff"'), P(spark(120, 800, 24), 'fill="#fff"'),
    T('BE SO GOOD', {f: ['syncopate', 700], w: 270, x: 250, y: 934, a: .5}, 'fill="#d4ff3f"'), T('IT HURTS', {f: ['syncopate', 700], w: 200, x: 250, y: 970, a: .5}, 'fill="#d4ff3f"'),
    script('one bite behind each ear', 138, 56, 15, 'stroke="#ff9ae8"')]) }}

// ---- COMMON SCENT: aubergine paper, an olive wall, amber on stone
D['common-scent-gift-set'] = {size: [600, 1000], draw(w, h) {
  const wall = lin(['#575a33', '#2f3320']), night = rad([['#4c2442', 0], ['#1e0e24', 1]], [.35, .6, .75]), amber = lin([['#5a2602', 0], ['#e8930f', .25], ['#ffc54a', .55], ['#a65305', 1]], [0, 0, 1, 0]), rock = lin(['#8a6d8a', '#46304c', '#241527']), cop = lin(['#8d4a22', '#ffd2a0', '#c2743c', '#ffe4c2', '#8d4a22'], [0, 0, 1, 1]), glow = rad([['#ffb030', 0, .9], ['#ffb030', 1, 0]])
  return svg(w, h, [wall, night, amber, rock, cop, glow], [R(0, 0, w, h, `fill="${wall.url}"`), dots(1100, 21, 0, 0, w, h, .8, 2.2, 'fill="#000" opacity=".22"'),
    C(300, 590, 290, `fill="${night.url}"`), S('M16 530A290 290 0 0 1 390 314', '#d9a35c', 5),
    T('Common', {f: ['cormorant-garamond', 700], w: 484, x: 300, y: 152, a: .5}, `fill="${cop.url}"`), T('Scent', {f: ['cormorant-garamond', 700], w: 320, x: 300, y: 272, a: .5}, `fill="${cop.url}"`),
    // dried pods
    S('M92 800Q50 560 176 380', '#c2894c', 5), ...[[176, 390, 27], [132, 430, 23], [106, 484, 20], [92, 542, 17], [88, 600, 14]].map(([x, y, r]) => E(x, y, r * 1.2, r, `fill="#b8741f" transform="rotate(-24 ${x} ${y})"`) + E(x - r * .3, y - r * .3, r * .5, r * .3, 'fill="#ffe0a0" opacity=".8"')),
    E(320, 782, 210, 50, `fill="${glow.url}"`),
    P('M0 800L90 764L520 776L600 808V900L0 904Z', `fill="${rock.url}"`), P('M0 800L90 764L520 776L600 808L430 830L150 822Z', 'fill="#8a6d8a"'), dots(260, 22, 0, 776, 600, 116, 1, 5, 'fill="#1b0e1f" opacity=".45"'),
    E(328, 800, 150, 16, `fill="${glow.url}"`),
    S('M512 790Q540 640 478 520M524 690Q566 660 556 606', '#7a5a8c', 5), ...[[478, 518], [556, 604], [506, 566], [534, 640]].map(([x, y]) => S(`M${x - 18} ${y - 6}Q${x} ${y - 38} ${x + 18} ${y - 6}`, '#b58ac4', 7) + C(x, y, 8, 'fill="#ffdcae"')),
    // bottle
    '<g transform="translate(320 794) scale(1.05) translate(-320 -794)">',
    R(262, 342, 118, 112, 'fill="#1b0f12" stroke="#a9713f" stroke-width="4"', 10), R(280, 352, 12, 92, 'fill="#8d5c4c" opacity=".7"', 6), R(286, 450, 70, 30, `fill="${cop.url}"`),
    R(188, 476, 266, 318, `fill="${amber.url}" stroke="#ffe3ad" stroke-width="5"`, 34), R(204, 752, 234, 26, 'fill="#ffe3ad" opacity=".55"', 13), R(208, 500, 16, 240, 'fill="#fff" opacity=".4"', 8),
    P('M236 548H406L424 566V706L406 724H236L218 706V566Z', 'fill="#2b1230" stroke="#d9a35c" stroke-width="3"'),
    S('M250 650Q284 594 322 634M310 660Q350 610 392 646', cop.url, 9),
    '</g>',
    R(46, 850, 508, 132, 'fill="#1e0e24" stroke="#d9a35c" stroke-width="3"', 4),
    T('Amber and stone', {f: ['cormorant-garamond', 600], w: 450, x: 300, y: 916, a: .5}, 'fill="#ffdcae"'),
    T('nobody will ask. they will sniff.', {f: ['space-grotesk', 500], w: 420, x: 300, y: 958, a: .5}, 'fill="#d9a35c"'),
    ]) }}

// ---- BOHEMIAN BLENDS: a sunset-dyed wrap, spiral and melting letters
D['bohemian-blends-hangtag'] = {size: [556, 1000], draw(w, h) {
  const bg = lin(['#ff8a12', '#f4461a', '#d3135c', '#7a1478']), gold = lin(['#fff27a', '#ffc21f', '#fff0a8']), spir = lin(['#4a1a8c', '#8a2a86', '#ffcf4a'], [0, 0, .5, 1])
  const spiral = (cx, cy, R0, turns) => line(Array.from({length: 320}, (_, i) => { const u = i / 319, a = u * turns * 2 * Math.PI - 1.2, r = 8 + R0 * u; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }))
  const stripes = Array.from({length: 15}, (_, i) => S(`M-20 ${30 + i * 78}C120 ${-30 + i * 78} 260 ${110 + i * 78} 576 ${20 + i * 78}`, i % 2 ? '#ffc21f' : '#4a1a8c', i % 3 ? 7 : 18, 'opacity=".28"') + Array.from({length: 9}, (_, j) => C(30 + j * 62, 66 + i * 78 + Math.sin(j * 1.3) * 16, 6, 'fill="#fff3b0" opacity=".35"')).join('')).join('')
  const word2 = (t, y, wd, k) => { const q = type(t, {f: ['caprasimo', 400], w: wd, h: k, x: 278, y, a: .5, warp: W.bulge(20, 6)}); return out(q.d, '#4a0f55', '#4a0f55', 20, 'transform="translate(0 9)"') + out(q.d, gold.url, '#4a0f55', 11) }
  return svg(w, h, [bg, gold, spir], [R(0, 0, w, h, `fill="${bg.url}"`), stripes, knit(w, h, 18, '#5a0830', '#ffd9a0', .16),
    C(278, 290, 232, 'fill="#ffe2a1"'), C(278, 290, 248, 'fill="none" stroke="#ffe2a1" stroke-width="10" stroke-dasharray="2 24" stroke-linecap="round"'),
    S(spiral(278, 290, 186, 4), spir.url, 30), C(289, 118, 18, 'fill="#4a1a8c"'),
    word2('BOHEMIAN', 610, 488, 108), word2('BLENDS', 738, 416, 112),
    R(96, 768, 364, 78, 'fill="#4a0f55"', 39), T('THE WRAP', {f: ['caprasimo', 400], w: 290, x: 278, y: 824, a: .5, t: .06}, 'fill="#ffe2a1"'),
    T('goes with all your moons', {f: ['fraunces', 700], w: 390, x: 278, y: 894, a: .5}, 'fill="#fff3d6"'),
    ...Array.from({length: 23}, (_, i) => { const x = 14 + i * 24, c = ['#ffc21f', '#ffe2a1', '#4a1a8c', '#ff5a1a'][i % 4]; return C(x, 926, 9, `fill="${c}"`) + S(`M${x - 5} 930q-5 36 -2 74M${x} 932v72M${x + 5} 930q5 36 2 74`, c, 4) })]) }}

// ---- TWINMOON RIDGE: a park-service style dusk poster
D['arrowhead-ranch-trail-shelter'] = {size: [1000, 643], draw(w, h) {
  const sky = lin(['#171138', '#3d2158', '#a8466a', '#f59a5c'], [0, 0, 0, 1]), tent = lin(['#ffd55c', '#f08a1f', '#a8430c']), glow = rad([['#ffcf6a', 0, .85], ['#ffcf6a', 1, 0]]), inside = rad([['#fff6c8', 0], ['#ffb637', .6], ['#c4560c', 1]], [.5, .8, .8])
  return svg(w, h, [sky, tent, glow, inside], [R(0, 0, w, h, `fill="${sky.url}"`), dots(130, 31, 0, 0, w, 280, .8, 2.6, 'fill="#fff0d8" opacity=".8"'),
    P('M800 50A92 92 0 1 1 722 188A106 106 0 0 0 800 50Z', 'fill="#ffe7c4"'), P('M916 224A38 38 0 1 1 883 281A44 44 0 0 0 916 224Z', 'fill="#ffc9a8"'),
    P('M0 420L60 380L110 392L130 300Q200 250 262 306L278 390L330 404L372 340L420 332L450 410L560 396L640 330Q720 280 772 346L800 410L880 372L930 280L972 296L1000 380V643H0Z', 'fill="#7c2f55"'), C(196, 352, 36, 'fill="#c95a68"'), E(712, 376, 30, 42, 'fill="#c95a68"'),
    P('M0 480Q150 420 300 478T640 470T1000 440V643H0Z', 'fill="#46183f"'),
    E(700, 500, 320, 190, `fill="${glow.url}"`),
    P('M0 558Q300 500 560 540T1000 530V643H0Z', 'fill="#1e0c2a"'),
    // odd plants
    '<g transform="translate(0 -62)">',
    ...[[70, 566, 1.2], [430, 560, .7], [958, 558, 1]].map(([x, y, s]) => at(x, y, s, [S('M0 0Q-10 -60 8 -108M0 -34Q-38 -46 -40 -82M2 -60Q34 -66 36 -100', '#0f0620', 12), C(8, -116, 17, 'fill="#0f0620"'), C(-40, -90, 12, 'fill="#0f0620"'), C(36, -108, 13, 'fill="#0f0620"'), C(8, -116, 6, 'fill="#ffb637"')])),
    // tent
    S('M520 562L486 582M890 556L930 578M700 318L708 286', '#ffd9a0', 4),
    P('M510 566C520 430 610 320 704 318C810 322 890 430 898 560Q700 590 510 566Z', `fill="${tent.url}" stroke="#2a0c24" stroke-width="7"`),
    S('M704 320C640 370 590 460 580 572M704 320C780 370 832 470 830 568', '#8a2f10', 6),
    P('M622 574C630 480 668 418 704 408C748 420 786 486 794 574Q706 582 622 574Z', `fill="${inside.url}"`), P('M704 408C668 446 656 520 622 574C630 480 668 418 704 408Z', 'fill="#e06a12" stroke="#2a0c24" stroke-width="4"'),
    E(700, 554, 30, 20, 'fill="#3a1230"'), C(690, 532, 15, 'fill="#3a1230"'), C(686, 529, 3.5, 'fill="#fff6c8"'), C(697, 528, 3.5, 'fill="#fff6c8"'), S('M682 520q-12 -20 -22 -14M698 518q8 -22 22 -20', '#3a1230', 5),
    '</g>',
    // lockup
    T('TWINMOON', {f: ['dm-serif-display', 400], w: 500, x: 48, y: 128}, 'fill="#fff0d8"'),
    T('RIDGE', {f: ['dm-serif-display', 400], w: 250, x: 173, y: 214}, 'fill="#ffc37a"'), S('M52 184H148M448 184H548', '#ffc37a', 6),
    R(0, 527, w, 116, 'fill="#170920"'), R(0, 524, w, 5, 'fill="#ffc37a"'), T('FOLD-OUT SHELTER', {f: ['big-shoulders-display', 900], w: 700, h: 60, x: 500, y: 598, a: .5}, 'fill="#fff0d8"'),
    T('up before the second moon', {f: ['instrument-serif', 400], w: 330, x: 54, y: 312}, 'fill="#ffdcae"'),
    script('camp where both shadows fall', 54, 254, 17, 'stroke="#ffd9a0"')]) }}

// ---- PRECISION FINISH: hot-rod chrome on a flat tin
D['precision-finish-craft-paints'] = {size: [1000, 556], draw(w, h) {
  const bg = lin(['#0b1d63', '#1553d6', '#081035']), chr = lin([['#ffffff', 0], ['#dfe6f5', .42], ['#66738f', .52], ['#f7f9ff', .78], ['#8b96ad', 1]]), red = lin(['#ff5a48', '#e0101f', '#8d0512']), met = lin([['#565d70', 0], ['#ffffff', .3], ['#9aa2b6', .65], ['#3c4252', 1]])
  let hex = ''; for (let j = 0; j < 14; j++) for (let i = 0; i < 30; i++) hex += ngon(i * 36 + (j % 2) * 18, j * 31, 6, 19)
  const frame = 'M22 536V150Q500 -70 978 150V536Z'
  const pots = ['#151f8f', '#0f7be8', '#e0141f', '#ff7a12', '#f2bd1d', '#cfd6e6'].map((c, i) => { const x = 142 + i * 143; return R(x - 46, 432, 92, 92, `fill="${c}" stroke="#fff" stroke-width="3"`, 16) + R(x - 34, 440, 13, 72, 'fill="#fff" opacity=".45"', 6) + R(x + 22, 440, 14, 76, 'fill="#000" opacity=".22"', 7) + R(x - 40, 404, 80, 34, `fill="${c}"`, 7) + S(`M${x - 30} 408v26M${x - 14} 408v26M${x + 2} 408v26M${x + 18} 408v26M${x + 33} 408v26`, '#fff', 3, 'opacity=".45"') }).join('')
  const p = type('PRECISION', {f: ['racing-sans-one', 400], w: 850, h: 104, x: 500, y: 238, a: .5}), f = type('FINISH', {f: ['racing-sans-one', 400], w: 470, h: 74, x: 500, y: 322, a: .5})
  const rib = (col, o) => S(`M330 ${80 + o / 2}C440 ${82 + o / 2} 520 ${100 + o / 2} 640 ${76 + o / 2}S760 ${36 + o / 2} 800 ${56 + o / 2}S830 ${100 + o / 2} 920 ${88 + o / 2}`, col, 9)
  return svg(w, h, [bg, chr, red, met], [R(0, 0, w, h, 'fill="#05060d"'), `<clipPath id="pfin"><path d="${frame}"/></clipPath>`, P(frame, `fill="${bg.url}"`), G(S(hex, '#4f8bff', 2.5, 'opacity=".4"'), 'clip-path="url(#pfin)"'), S(frame, chr.url, 14), S(frame, '#e0101f', 5, 'transform="translate(25 14) scale(.95)"'),
    rib('#ffb21f', 30), rib('#ff5a12', 14), rib('#e0101f', -2), rib('#fff', -14),
    // airbrush
    at(106, 100, 1, [R(0, -18, 160, 36, `fill="${met.url}"`, 16), P('M160 -14L220 -6V6L160 14Z', `fill="${met.url}"`), R(218, -3, 20, 6, 'fill="#fff"'), P('M94 -16L84 -60H134L122 -16Z', `fill="${met.url}"`), E(109, -60, 26, 8, 'fill="#cfd6e6"'), S('M60 18L48 56', '#cfd6e6', 13), R(70, -30, 14, 14, 'fill="#e0101f"', 4), S('M8 -8H150', '#fff', 4)], 2),
    out(p.d, '#05060d', '#05060d', 22, 'transform="translate(0 8)"'), out(p.d, chr.url, '#05060d', 8),
    S('M40 298H210M62 318H222M790 298H960M778 318H938', chr.url, 8),
    out(f.d, '#05060d', '#fff', 18), out(f.d, red.url, '#05060d', 6),
    P('M178 344H842L818 396H154Z', 'fill="#0a2a9a" stroke="#fff" stroke-width="4"'), T('MODEL PAINTS', {f: ['unbounded', 800], w: 560, h: 34, x: 498, y: 387, a: .5}, 'fill="#fff"'),
    R(70, 396, 860, 4, 'fill="#05060d" opacity="0"'), R(60, 400, 880, 136, 'fill="#05060d" stroke="#8b96ad" stroke-width="4"', 22), pots,
    P(spark(884, 150, 34), 'fill="#fff"'), P(spark(196, 184, 20), 'fill="#fff"'),
    T('NO BRUSH MARKS. NO ALIBI.', {f: ['space-grotesk', 700], w: 300, x: 500, y: 130, a: .5}, 'fill="#fff"')]) }}
