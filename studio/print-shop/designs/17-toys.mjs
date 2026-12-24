import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, guilloche, topo, waves, halftone, dots, script, code, ringcode, svg, rng} = K
const D = {}
export default D

// ---- shared hands
const eye = (x, y, r, look = 0, iris = '#17102a') => C(x, y, r, 'fill="#fffdf6"') + C(x + look * r * .25, y + r * .08, r * .66, `fill="${iris}"`) + C(x + look * r * .25 - r * .22, y - r * .2, r * .22, 'fill="#fff"') + C(x + look * r * .25 + r * .2, y + r * .3, r * .1, 'fill="#fff"')
const sew = (d, col, wd = 5) => P(d, `fill="none" stroke="${col}" stroke-width="${wd}" stroke-dasharray="${wd * 2.6} ${wd * 2.2}" stroke-linecap="round" stroke-linejoin="round"`)
/** Puffed, stitched letters: each letter gets its own cloth. */
function puffy(text, {f, x, y, w, cols, fat = 30, edge = '#00000055', thread = '#ffffffbb', bounce = .06, tilt = 6, gap = .1}) {
  const F = K.font(...f), ch = [...text]
  const adv = ch.map(c => F.getAdvanceWidth(c, 100) + gap * 100), k = w / adv.reduce((a, b) => a + b, 0)
  let pen = x - w / 2
  const ls = ch.map((c, i) => { const cx = pen + adv[i] * k / 2; pen += adv[i] * k; const r = (i % 2 ? 1 : -1) * tilt * (.5 + (i * .37) % .6), dy = (i % 2 ? 1 : -1) * bounce * 100 * k; return {t: type(c, {f, s: 100 * k, x: cx, y: y + dy, a: .5}), cx, y: y + dy, r, col: cols[i % cols.length]} })
  return ls.map(l => G([
    P(l.t.d, `transform="translate(0 ${fat * .35})" fill="${edge}" stroke="${edge}" stroke-width="${fat}" stroke-linejoin="round"`),
    P(l.t.d, `fill="${l.col}" stroke="${l.col}" stroke-width="${fat}" stroke-linejoin="round"`),
    P(l.t.d, `transform="translate(${-fat * .1} ${-fat * .14})" fill="#ffffff2e"`),
    sew(l.t.d, thread, Math.max(3, fat * .13)),
  ], `transform="rotate(${l.r} ${l.cx} ${l.y - 30})"`)).join('')
}
/** A coat of pile round a shape: tufts along its edge and flecks inside. */
function hairs(d, col, len, wd, seed) {
  const r = rng(seed), pts = [...d.matchAll(/([ML])(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[2], +m[3]])
  let o = '', last = [-99, -99]
  for (const [x, y] of pts) { if (Math.hypot(x - last[0], y - last[1]) < wd * 1.3) continue; last = [x, y]; const a = r() * 6.3, l = len * (.5 + r() * .7); o += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}` }
  return P(o, `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"`)
}
const dense = (pts, n = 10) => { const out = []; const m = pts.length; for (let i = 0; i < m; i++) { const [a, b, c, e] = [pts[(i - 1 + m) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]]; for (let j = 0; j < n * 3; j++) { const t = j / (n * 3), t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t3))) } } return poly(out) }
function fur(id, d, col, hi, lo, seed, len = 18) {
  const r = rng(seed), n = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]])
  const xs = n.map(p => p[0]), ys = n.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  let a = '', b = ''
  for (let y = y0; y < y1; y += 15) for (let x = x0; x < x1; x += 15) { const u = x + r() * 12, v = y + r() * 12, s = `M${u.toFixed(0)} ${v.toFixed(0)}q${(r() * 10 - 5).toFixed(0)} 7 ${(r() * 12 - 6).toFixed(0)} 12`; if ((v - y0) / (y1 - y0) + r() * .5 < .6) a += s; else b += s }
  return hairs(d, col, len, 6, seed + 1) + P(d, `fill="${col}"`) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + G([P(a, `fill="none" stroke="${hi}" stroke-width="5" stroke-linecap="round"`), P(b, `fill="none" stroke="${lo}" stroke-width="5" stroke-linecap="round"`)], `clip-path="url(#${id})"`)
}

// ---- FUZZY THEORY: a black drop box, pile letters in five colours, something weird with teeth
const flock = (text, x, y, wd, cols, seed, s0 = 0) => { const t = type(text, {f: ['titan-one', 400], w: wd, x, y, a: .5}); const F = K.font('titan-one', 400), ad = [...text].map(c => F.getAdvanceWidth(c, 100) + 9), k = wd / ad.reduce((a, b) => a + b, 0); let pen = x - wd / 2
  return [...text].map((c, i) => { const l = type(c, {f: ['titan-one', 400], s: 100 * k, x: pen + ad[i] * k / 2, y, a: .5}); pen += ad[i] * k; const col = cols[(i + s0) % cols.length]; return hairs(l.d, col, 13, 6, seed + i) + P(l.d, `fill="${col}" stroke="${col}" stroke-width="7" stroke-linejoin="round"`) + dots(160, seed + i * 3, l.x0, l.y0, l.w, l.h, 1.5, 2.6, 'fill="#ffffff00"') + sew(l.d, '#ffffff55', 3) }).join('') }
const tag = (x, y, rot, col, ink, word) => G([R(-52, 0, 104, 250, `fill="${col}"`, 22), sew(poly([[-36, 22], [36, 22], [36, 228], [-36, 228]]), ink, 4), C(0, 40, 13, `fill="${ink}"`), G(T(word, {f: ['anton', 400], h: 62, x: 0, y: 31, a: .5}, `fill="${ink}"`), 'transform="translate(0 140) rotate(90)"')], `transform="translate(${x} ${y}) rotate(${rot})"`)
D['fuzzy-theory-plush-and-clip'] = {size: [997, 1000], draw(w, h) {
  const bg = rad([['#4a2790', 0], ['#1b0f36', .65], ['#0b0714', 1]], [.5, .7, .75])
  const body = dense([[420, 470], [590, 540], [660, 700], [690, 900], [580, 975], [420, 955], [260, 975], [150, 900], [180, 700], [260, 540]], 5)
  const earL = dense([[270, 590], [150, 520], [118, 420], [225, 455], [345, 525]], 4), earR = dense([[500, 520], [610, 440], [720, 418], [690, 525], [590, 600]], 4)
  const mini = dense([[815, 680], [890, 715], [915, 800], [875, 870], [800, 885], [735, 850], [720, 760], [755, 705]], 5)
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`),
    flock('FUZZY', 498, 238, 690, ['#ff7a1f', '#2f7bff', '#fff0d2', '#ff4fa0', '#19c9b4'], 11),
    flock('THEORY', 498, 400, 790, ['#19c9b4', '#ff4fa0', '#ff7a1f', '#fff0d2', '#9b5cff', '#2f7bff'], 31),
    fur('ftc-e1', earL, '#19c9b4', '#7ff0df', '#0b8a80', 4), fur('ftc-e2', earR, '#19c9b4', '#7ff0df', '#0b8a80', 5), fur('ftc-b', body, '#ff6a1f', '#ffab55', '#c9410c', 7),
    eye(315, 660, 62, .5), eye(465, 630, 80, .2), eye(580, 705, 45, -.4),
    P('M270 790Q420 850 590 780Q560 925 430 925Q305 920 270 790Z', 'fill="#2a0b24"'), P('M300 802l28 52l30-36ZM390 826l28 48l32-48ZM495 815l26 44l30-58Z', 'fill="#fffaf0"'), P('M360 900Q430 845 505 895Q440 940 360 900Z', 'fill="#ff5f9d"'),
    P('M730 610C690 560 735 505 790 528C850 555 835 650 812 690', 'fill="none" stroke="#c9d2e6" stroke-width="22"'), P('M730 610C690 560 735 505 790 528', 'fill="none" stroke="#fff" stroke-width="7"'),
    fur('ftc-m', mini, '#9b5cff', '#c9a2ff', '#6a2fd0', 9, 14), eye(815, 775, 46), P('M775 838q40 30 80-2', 'fill="none" stroke="#1b0f36" stroke-width="10" stroke-linecap="round"'),
    tag(905, 560, -9, '#c6f432', '#17102a', 'CLIP ME'),
    script('take the weird one', 50, 75, 26, 'stroke="#8f7ac4"'),
    T('PLUSH + CLIP', {f: ['space-grotesk', 700], h: 28, x: 945, y: 70, a: 1, t: .12}, 'fill="#c6f432"'),
  ])
}}
D['fuzzy-lime'] = {size: [997, 1000], draw(w, h) {
  const bg = rad([['#35d0c0', 0], ['#0d5d78', .5], ['#0a1430', 1]], [.5, .72, .7])
  const spikes = []; for (const [x, y, a] of [[300, 555, -38], [420, 500, -12], [565, 500, 14], [690, 560, 40]]) spikes.push(G([P('M-44 30Q-20-60 0-105Q22-55 44 30Z', 'fill="#ff4fa0"'), P('M-10 20Q-12-50 0-105Q-34-55-44 30Z', 'fill="#ff9cc8"')], `transform="translate(${x} ${y}) rotate(${a})"`))
  const body = dense([[498, 500], [700, 575], [780, 750], [765, 905], [640, 955], [498, 925], [355, 955], [232, 905], [218, 750], [300, 575]], 5)
  const arm = s => dense([[498 + s * 250, 740], [498 + s * 370, 690], [498 + s * 390, 600], [498 + s * 440, 660], [498 + s * 400, 790], [498 + s * 270, 840]], 4)
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(498, 730, 18, 800, 'fill="#ffffff0c"'),
    flock('FUZZY', 498, 238, 690, ['#fff0d2', '#ff4fa0', '#c6f432', '#ff7a1f', '#9b5cff'], 51),
    G(flock('LIME', 498, 418, 540, ['#c6f432'], 71)),
    spikes, fur('ftl-a1', arm(1), '#a8e31d', '#e8ff7a', '#6ea80c', 14), fur('ftl-a2', arm(-1), '#a8e31d', '#e8ff7a', '#6ea80c', 15), fur('ftl-b', body, '#a8e31d', '#e8ff7a', '#6ea80c', 17),
    eye(498, 660, 112, 0, '#3b0f63'),
    P('M340 800Q498 880 660 800Q625 910 498 915Q372 910 340 800Z', 'fill="#14230c"'), P('M392 824l26 40l28-22ZM558 842l24 24l24-44Z', 'fill="#fffaf0"'), E(505, 888, 66, 25, 'fill="#ff4fa0"'),
    T('SOUR FACE, SOFT HEART', {f: ['space-grotesk', 700], h: 24, x: 498, y: 985, a: .5, t: .1}, 'fill="#fff0d2"'),
    script('drop three', 45, 75, 26, 'stroke="#8fe4da"'),
  ])
}}

// ---- PLUSHTOSH: cut felt and running stitch; a long soft somebody who wraps round your neck
const feltName = (y, wd) => puffy('Plushtosh', {f: ['sniglet', 800], x: 500, y, w: wd, cols: ['#ff77ab', '#ffc43d', '#9a6bea', '#ff8b5c', '#46b7e8', '#5fc98a'], fat: 20, edge: '#5a2a6a40', gap: .11})
const tube = (d, wd, col, hi, stitch) => P(d, `fill="none" stroke="#3a175044" stroke-width="${wd}" stroke-linecap="round" transform="translate(0 16)"`) + P(d, `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"`) + P(d, `fill="none" stroke="${hi}" stroke-width="${wd * .4}" stroke-linecap="round" transform="translate(0 ${-wd * .16})"`) + sew(d, stitch, 6)
const mitt = (x, y, col, rot) => G([E(0, 0, 66, 76, `fill="${col}"`), E(0, 18, 34, 28, 'fill="#ff9fc4"'), C(-30, -28, 13, 'fill="#ff9fc4"'), C(0, -42, 13, 'fill="#ff9fc4"'), C(30, -28, 13, 'fill="#ff9fc4"')], `transform="translate(${x} ${y}) rotate(${rot})"`)
const sleep = (x, y, r, col) => P(`M${x - r} ${y}q${r} ${r} ${2 * r} 0M${x - r * .6} ${y + r * .45}l${-r * .2} ${r * .35}M${x + r * .6} ${y + r * .45}l${r * .2} ${r * .35}`, `fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"`)
D['plushtosh-pillow-wrap'] = {size: [1000, 976], draw(w, h) {
  const mitten = (x, y, rot, flip) => G([P('M-48 62C-70 10-66-62-8-74C40-82 62-46 56-8C74-30 108-22 100 8C92 38 66 48 50 52L44 62Z', 'fill="#ff8fbc" stroke="#3a175066" stroke-width="7" stroke-linejoin="round"'), R(-60, 52, 116, 40, 'fill="#ffd45c"', 18), sew('M-44 72H40', '#b57a10', 5), P('M-34-30Q-24-54 4-56', 'fill="none" stroke="#ffd0e2" stroke-width="12" stroke-linecap="round"')], `transform="translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)"`)
  const bg = lin(['#4b2a86', '#7a48b8'])
  const heart = 'M500 955C350 870 75 730 75 500C75 350 185 280 300 280C400 280 465 325 500 385C535 325 600 280 700 280C815 280 925 350 925 500C925 730 650 870 500 955Z'
  const head = curve([[500, 335], [640, 370], [690, 485], [620, 580], [500, 600], [380, 580], [310, 485], [360, 370]])
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), dots(70, 3, 0, 0, w, h, 4, 9, 'fill="#ffffff22"'),
    P(heart, 'fill="#ffb3d1"'), G(sew(heart, '#fff', 7), 'transform="translate(30 37) scale(.94)"'),
    feltName(205, 860),
    [['M425 370Q385 310 330 300', 330, 300], ['M500 350Q490 305 505 272', 505, 272], ['M575 370Q615 310 670 300', 670, 300]].map(([d, x, y]) => tube(d, 34, '#b695ee', '#d3bbff', '#fff') + C(x, y, 28, 'fill="#ffd45c"') + C(x - 9, y - 9, 8, 'fill="#fff6c8"')),
    tube('M370 545C170 590 150 790 290 825C340 838 372 822 392 800', 118, '#b695ee', '#d3bbff', '#fff'),
    P(head, 'fill="#cdb4f7"'), E(470, 430, 110, 60, 'fill="#e3d3ff"'), G(sew(head, '#8c62c9'), 'transform="translate(20 19) scale(.96)"'),
    sleep(425, 465, 36, '#3a1750'), sleep(575, 465, 36, '#3a1750'), eye(500, 405, 30, 0), E(385, 525, 32, 18, 'fill="#ff7fb0"'), E(615, 525, 32, 18, 'fill="#ff7fb0"'), P('M465 530q35 34 70 0', 'fill="none" stroke="#3a1750" stroke-width="10" stroke-linecap="round"'),
    tube('M630 545C830 590 850 790 710 825C660 838 628 822 608 800', 118, '#b695ee', '#d3bbff', '#fff'),
    mitten(432, 757, 58, 1), mitten(568, 757, -58, -1),
    G([R(-190, -42, 380, 84, 'fill="#ffd45c"', 42), sew(poly([[-160, -28], [160, -28], [160, 28], [-160, 28]]), '#b57a10', 4), T('PILLOW WRAP', {f: ['sniglet', 800], w: 300, x: 0, y: 17, a: .5}, 'fill="#3a1750"')], 'transform="translate(500 912) rotate(-2)"'),
    T('hugs back', {f: ['pacifico', 400], h: 40, x: 952, y: 955, a: 1}, 'fill="#fff"'), script('soft one', 40, 940, 28, 'stroke="#d9c2ff"'),
  ])
}}
D['plushtosh-mint'] = {size: [1000, 976], draw(w, h) {
  const bg = lin(['#0c5b59', '#12867a'])
  const cloud = curve([[130, 470], [260, 300], [500, 270], [740, 300], [870, 470], [960, 640], [850, 800], [690, 930], [500, 900], [310, 930], [150, 800], [40, 640]], true, 1)
  const head = curve([[500, 390], [675, 450], [730, 580], [650, 700], [500, 725], [350, 700], [270, 580], [325, 450]])
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 0, w, h, 64, () => .12, 'fill="#ffffff20"'),
    P(cloud, 'fill="#bff5d9"'), G(sew(cloud, '#2d9c7a', 7), 'transform="translate(30 36) scale(.94)"'),
    feltName(205, 860),
    tube('M430 420C420 340 330 340 340 395', 46, '#7fe0b4', '#aef3d2', '#fff'), tube('M570 420C580 340 670 340 660 395', 46, '#7fe0b4', '#aef3d2', '#fff'), C(340, 395, 34, 'fill="#ff8b6b"'), C(660, 395, 34, 'fill="#ff8b6b"'),
    tube('M320 640C130 600 110 820 290 825C370 830 420 790 440 750', 116, '#4cc79a', '#7fe0b4', '#fff'),
    tube('M680 640C870 600 890 820 710 825C630 830 580 790 560 750', 116, '#4cc79a', '#7fe0b4', '#fff'),
    P(head, 'fill="#7fe0b4"'), E(455, 465, 100, 52, 'fill="#aef3d2"'), G(sew(head, '#1f7a5d'), 'transform="translate(20 23) scale(.96)"'),
    eye(500, 535, 75, 0, '#14424a'), E(370, 620, 36, 20, 'fill="#ff8b6b"'), E(630, 620, 36, 20, 'fill="#ff8b6b"'), P('M440 648q60 50 120 0', 'fill="none" stroke="#10403a" stroke-width="12" stroke-linecap="round"'), P('M482 676q18 40 38 0Z', 'fill="#ff6f8a"'),
    mitt(440, 760, '#7fe0b4', 25), mitt(560, 760, '#7fe0b4', -25),
    G([R(-150, -48, 300, 96, 'fill="#ff8b6b"', 48), sew(poly([[-118, -32], [118, -32], [118, 32], [-118, 32]]), '#fff', 4), T('MINT', {f: ['sniglet', 800], w: 190, x: 0, y: 24, a: .5}, 'fill="#3a0f22"')], 'transform="translate(500 892) rotate(3)"'),
    T('cool to cuddle', {f: ['pacifico', 400], h: 40, x: 954, y: 956, a: 1}, 'fill="#fff"'), script('soft two', 40, 950, 28, 'stroke="#bff5d9"'),
  ])
}}

// ---- DROP TRIO: three drops over one leaning, wet word
const drop = (x, y, r, col, hi, face = true, rot = 0) => G([P(`M0 ${-r * 1.75}C${r * .28} ${-r * 1.15} ${r} ${-r * .65} ${r} 0C${r} ${r * .56} ${r * .55} ${r} 0 ${r}C${-r * .55} ${r} ${-r} ${r * .56} ${-r} 0C${-r} ${-r * .65} ${-r * .28} ${-r * 1.15} 0 ${-r * 1.75}Z`, `fill="${col}" stroke="#fff" stroke-width="${r * .12}"`), P(`M${-r * .66} ${-r * .1}Q${-r * .6} ${-r * .7} ${-r * .15} ${-r * 1.15}`, `fill="none" stroke="${hi}" stroke-width="${r * .2}" stroke-linecap="round"`), face ? eye(-r * .34, r * .05, r * .26) + eye(r * .36, r * .05, r * .26) + P(`M${-r * .35} ${r * .48}q${r * .35} ${r * .38} ${r * .7} 0Z`, 'fill="#0b1c44"') : ''], `transform="translate(${x} ${y}) rotate(${rot})"`)
const TRI = [['#4fce2e', '#c9ff9a'], ['#1793ff', '#a9e4ff'], ['#ff3d4f', '#ffb0b0']]
const trio = (x, y, s) => drop(x - 92 * s, y + 6 * s, 40 * s, ...TRI[0], true, -14) + drop(x + 92 * s, y + 6 * s, 40 * s, ...TRI[2], true, 14) + drop(x, y, 50 * s, ...TRI[1])
const dtName = (x, y, wd, ink = '#06184a') => { const t = type('DROP TRIO', {f: ['racing-sans-one', 400], w: wd, x, y, a: .5, warp: W.arch(wd * .02)}); return P(t.d, `transform="translate(0 ${wd * .022})" fill="${ink}" stroke="${ink}" stroke-width="${wd * .045}" stroke-linejoin="round"`) + P(t.d, `fill="#fff" stroke="${ink}" stroke-width="${wd * .045}" stroke-linejoin="round" paint-order="stroke"`) }
const jet = (d, wd, col = '#dff7ff') => P(d, `fill="none" stroke="#7fd4ff" stroke-width="${wd}" stroke-linecap="round" opacity=".75"`) + P(d, `fill="none" stroke="${col}" stroke-width="${wd * .5}" stroke-linecap="round"`)
const burst = (x, y, r, seed) => { const q = rng(seed); let o = ''; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.3 + q() * .3, l = r * (.5 + q() * .7); o += jet(`M${x + Math.cos(a) * r * .25} ${y + Math.sin(a) * r * .25}L${x + Math.cos(a) * l * .8} ${y + Math.sin(a) * l * .8}`, 10 + q() * 12) + C(x + Math.cos(a) * l * 1.1, y + Math.sin(a) * l * 1.1, 4 + q() * 8, 'fill="#e8fbff"') } return o }
/** Side-on blaster, nose to the left at 0,0; about 620 long. */
const blaster = (body, dark, tank, accent) => [
  P('M400 70L560 70L620 250Q625 285 590 285L520 285Q495 285 488 260L440 150Z', `fill="${dark}"`), P('M392 95Q345 190 430 190', `fill="none" stroke="${accent}" stroke-width="24" stroke-linecap="round"`),
  R(170, -140, 340, 130, `fill="${tank}" stroke="#fff" stroke-width="9"`, 65), P('M180 -70Q260 -100 330 -68T500 -72L500 -55Q490 -15 440 -15L235 -15Q185 -20 180 -70Z', 'fill="#35b8ff"'), dots(18, 5, 200, -70, 280, 45, 4, 9, 'fill="#ffffffbb"'), P('M215 -112Q330 -130 450 -112', 'fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".8"'), R(450, -175, 62, 46, `fill="${accent}"`, 12),
  R(70, -25, 530, 115, `fill="${body}"`, 50), R(95, -12, 470, 26, 'fill="#ffffff55"', 13), R(70, 52, 530, 38, `fill="${dark}" opacity=".45"`, 19),
  R(150, 100, 200, 62, `fill="${accent}"`, 28), P('M185 108v46M220 108v46M255 108v46M290 108v46', `stroke="${dark}" stroke-width="11" stroke-linecap="round"`),
  R(20, -45, 95, 155, `fill="${accent}"`, 30), R(-8, -28, 44, 36, `fill="${TRI[0][0]}"`, 10), R(-8, 16, 44, 36, `fill="${TRI[1][0]}"`, 10), R(-8, 60, 44, 36, `fill="${TRI[2][0]}"`, 10),
  trio(350, 40, .55)].join('')
D['tide-spray'] = {size: [1000, 1000], draw(w, h) {
  const bg = rad([['#2fb4ff', 0], ['#0b55c4', .55], ['#061a55', 1]], [.55, .5, .7])
  const target = (x, y, s, i, rot) => G([R(-18, 0, 36, 110, 'fill="#cfe4ff"'), drop(0, -20, 90, ...TRI[i], false), C(0, -25, 52, 'fill="#fff"'), C(0, -25, 34, `fill="${TRI[i][0]}"`), C(0, -25, 15, 'fill="#fff"')], `transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`)
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(560, 520, 22, 900, 'fill="#ffffff10"'),
    dtName(500, 180, 860),
    T('SPLASH TARGETS', {f: ['anton', 400], w: 700, x: 500, y: 295, a: .5, t: .03}, 'fill="#ffe23d"'),
    target(420, 600, .85, 0, -5), target(565, 535, 1, 1, 0), target(785, 590, 1.38, 2, 14),
    P('M110 730L890 730L945 815Q960 850 890 852L110 852Q40 850 55 815Z', 'fill="#0a1f66"'), E(500, 742, 390, 40, 'fill="#4cc9ff"'), waves(150, 724, 700, 34, {rows: 3, amp: 6, n: 4}, 'fill="none" stroke="#fff" stroke-width="5"'),
    jet('M300 628Q540 150 785 550', 32), burst(790, 555, 150, 4),
    G([R(-20, -34, 190, 72, 'fill="#4fce2e"', 30), R(135, -46, 62, 96, 'fill="#ffb31f"', 18), R(20, 30, 62, 100, 'fill="#2a9c22"', 24), R(10, -20, 120, 16, 'fill="#ffffff66"', 8)], 'transform="translate(108 722) rotate(-26) scale(1.2)"'),
    R(0, 868, 1000, 132, 'fill="#ffe23d"'), T('THE TARGETS ASKED FOR IT', {f: ['anton', 400], w: 880, x: 500, y: 968, a: .5, t: .02}, 'fill="#06184a"'),
  ])
}}
D['tide-spray-lime'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#d9ff3d', '#7fe02a', '#0fa36b'])
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 320, w, 680, 40, (u, v) => v * .42, 'fill="#06603f66"'),
    P('M0 0H1000V300L0 380Z', 'fill="#08321f"'),
    dtName(500, 185, 830, '#0b6b3a'),
    G([jet('M0 40C-100 20-160 80-230 170', 46), jet('M0 -5C-110-60-190-40-250 30', 34), burst(-205, 160, 80, 11), G(blaster('#4fce2e', '#0c5a30', '#eaffd2', '#ff7a1f'))], 'transform="translate(330 600) rotate(-16) scale(1.02)"'),
    G([R(-300, -82, 600, 164, 'fill="#08321f"', 26), T('SPRAY LIME', {f: ['anton', 400], w: 535, x: 0, y: 48, a: .5}, 'fill="#d9ff3d"')], 'transform="translate(575 862) rotate(-4)"'),
    T('ZEST THE NEIGHBOR', {f: ['space-grotesk', 700], h: 24, x: 50, y: 975, t: .08}, 'fill="#fff"'), script('sour water', 780, 975, 24, 'stroke="#d9ff3d"'),
  ])
}}
D['tide-triple'] = {size: [1000, 600], draw(w, h) {
  const bg = lin(['#ff6a2b', '#ff2e63', '#7a1470'], [0, 0, 1, 1])
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), rays(690, 370, 24, 900, 'fill="#ffffff14"'),
    G([jet('M0 -10C-120-90-290-90-420-10', 34, '#c9ff9a'), jet('M0 34C-150 25-300 40-440 95', 40), jet('M0 78C-110 130-250 170-390 200', 34, '#ffd0d0'), C(-420, -10, 26, `fill="${TRI[0][0]}"`), C(-440, 95, 30, `fill="${TRI[1][0]}"`), C(-390, 200, 26, `fill="${TRI[2][0]}"`), dots(40, 9, -460, -100, 330, 330, 3, 10, 'fill="#e8fbff"'), G(blaster('#1793ff', '#0a2a7a', '#e3f6ff', '#ffc21f'))], 'transform="translate(560 285) scale(.68)"'),
    dtName(330, 135, 540),
    G([T('TRIPLE', {f: ['anton', 400], h: 112, x: 45, y: 555}, 'fill="#fff" stroke="#3b0838" stroke-width="12" paint-order="stroke"'), T('SPRAY', {f: ['anton', 400], h: 112, x: 45 + type('TRIPLE ', {f: ['anton', 400], h: 112}).w + 36, y: 555}, 'fill="#ffe23d" stroke="#3b0838" stroke-width="12" paint-order="stroke"')]),
    T('THREE NOZZLES. NO APOLOGIES.', {f: ['space-grotesk', 700], w: 330, x: 955, y: 66, a: 1}, 'fill="#fff"'),
  ])
}}

// ---- STILLGROVE: an engraved gold label for a garden tree of copper and enamel that the wind turns
D['yard-solutions-turning-tree'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin([['#0d2f3f', 0], ['#1f6a68', .55], ['#e9b96a', .84], ['#7a8c3a', 1]]), gold = lin(['#fff0b8', '#e8bd5a', '#a8741f', '#f4d98c'])
  const corner = (x, y, sx, sy) => P('M0 110C0 40 40 0 110 0M25 80C25 45 45 25 80 25C105 30 95 65 72 55M0 110C30 120 45 95 28 85M110 0C120 30 95 45 85 28', `transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="${gold.url}" stroke-width="7" stroke-linecap="round"`)
  const copper = (d, wd) => P(d, `fill="none" stroke="#3a1408" stroke-width="${wd + 10}" stroke-linecap="round"`) + P(d, `fill="none" stroke="#c8622c" stroke-width="${wd}" stroke-linecap="round"`) + P(d, `fill="none" stroke="#ffc08a" stroke-width="${wd * .3}" stroke-linecap="round" transform="translate(${-wd * .18} ${-wd * .18})"`)
  const ENAMEL = [['#ff5a3c', '#ffb29a', '#8c1f14'], ['#19c9b4', '#a8fff0', '#07665e'], ['#ffc52e', '#fff0a8', '#9a6204'], ['#a45cff', '#dcc0ff', '#4c1d91'], ['#ff5fa2', '#ffc2da', '#8e1a50']]
  const disc = (x, y, r, i, tilt) => { const [c, hi, lo] = ENAMEL[i]; return G([E(6, 9, r, r * .8, `fill="${lo}"`), E(0, 0, r, r * .8, `fill="${c}" stroke="${gold.url}" stroke-width="9"`), E(0, 0, r * .66, r * .52, `fill="none" stroke="${hi}" stroke-width="7"`), E(0, 0, r * .36, r * .29, `fill="${lo}"`), C(0, 0, r * .14, `fill="${gold.url}"`), P(`M${-r * .72} ${-r * .12}Q${-r * .6} ${-r * .58} ${-r * .08} ${-r * .66}`, 'fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"'), [0, 1, 2, 3, 4, 5].map(k => C(Math.cos(k * 1.047) * r * .83, Math.sin(k * 1.047) * r * .66, 5, 'fill="#fff0b8"'))], `transform="translate(${x} ${y}) rotate(${tilt})"`) }
  const cup = (x, y, r, i, rot) => { const [c, hi, lo] = ENAMEL[i]; return G([P(`M${-r} 0C${-r} ${r * 1.3} ${r} ${r * 1.3} ${r} 0Z`, `fill="${c}" stroke="${gold.url}" stroke-width="8"`), E(0, 0, r, r * .42, `fill="${lo}" stroke="${gold.url}" stroke-width="8"`), E(0, 7, r * .62, r * .2, `fill="${c}"`), P(`M${-r * .68} ${r * .4}Q${-r * .5} ${r * .78} ${-r * .1} ${r * .86}`, `fill="none" stroke="${hi}" stroke-width="10" stroke-linecap="round"`)], `transform="translate(${x} ${y}) rotate(${rot})"`) }
  const swing = (cx, cy, rx, ry, a0, a1, wd, col) => { const pt = a => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], pts = Array.from({length: 24}, (_, i) => pt(a0 + (a1 - a0) * i / 23)), [x, y] = pts[23], [u, v] = pts[21], d = Math.atan2(y - v, x - u); return P(line(pts), `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" opacity=".85"`) + P(poly([[x + Math.cos(d) * 26, y + Math.sin(d) * 26], [x + Math.cos(d + 2.3) * 18, y + Math.sin(d + 2.3) * 18], [x + Math.cos(d - 2.3) * 18, y + Math.sin(d - 2.3) * 18]]), `fill="${col}"`) }
  const r = rng(23)
  const grass = (y0, n, len, col, wd) => { let d = ''; for (let i = 0; i < n; i++) { const x = 40 + i * 920 / n + r() * 16, l = len * (.5 + r() * .8), b = r() * 50 - 20; d += `M${x.toFixed(0)} ${(y0 + r() * 20).toFixed(0)}q${(b * .2).toFixed(0)} ${(-l * .7).toFixed(0)} ${b.toFixed(0)} ${(-l).toFixed(0)}` } return P(d, `fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"`) }
  const pod = (x, y, c) => P(`M${x} 935Q${x - 14} ${(935 + y) / 2} ${x} ${y}`, 'fill="none" stroke="#2f5a22" stroke-width="7"') + C(x, y, 17, `fill="${c}"`) + C(x, y, 7, 'fill="#fff0b8"') + P(`M${x - 16} ${y - 14}q-8-18 6-24M${x + 16} ${y - 14}q8-18-6-24`, `fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"`)
  return svg(w, h, [bg, gold], [R(0, 0, w, h, `fill="${bg.url}"`), guilloche(500, 560, 440, {n: 16, k: .07, lines: 14}, 'fill="none" stroke="#ffe3a0" stroke-width="1.8" opacity=".35"'),
    P('M30 850Q250 780 500 830T970 815V970H30Z', 'fill="#46702c"'), grass(870, 70, 60, '#7fa83a', 8),
    swing(500, 430, 250, 70, 3.5, 5.3, 8, '#fff0b8'), swing(500, 590, 420, 120, 2.2, 3.3, 10, '#a8fff0'), swing(500, 600, 420, 120, -.8, .45, 10, '#a8fff0'),
    copper('M500 880C560 800 440 720 500 640C560 560 450 500 500 395', 34), copper('M488 870C430 790 565 720 505 645C455 575 545 500 500 420', 14),
    copper('M500 520C400 540 330 420 250 450', 17), copper('M505 470C600 480 660 360 745 385', 17),
    copper('M500 660C360 700 290 580 165 620', 20), copper('M500 625C650 660 710 530 835 570', 20),
    copper('M495 755C420 790 370 710 300 735', 16), copper('M505 735C590 775 640 680 705 705', 16), copper('M500 400Q520 370 500 345', 16),
    disc(245, 445, 82, 1, -14), cup(755, 385, 66, 0, 18), cup(155, 620, 78, 2, -22), disc(845, 570, 98, 3, 14), disc(295, 737, 62, 4, -8), cup(712, 705, 52, 1, 24), disc(500, 385, 55, 2, 0),
    C(500, 520, 24, `fill="${gold.url}" stroke="#3a1408" stroke-width="6"`), C(500, 645, 30, `fill="${gold.url}" stroke="#3a1408" stroke-width="6"`),
    swing(500, 700, 300, 75, .5, 2.55, 9, '#fff0b8'), swing(500, 470, 300, 80, .15, .9, 7, '#fff0b8'),
    E(500, 884, 90, 22, `fill="${gold.url}" stroke="#3a1408" stroke-width="6"`),
    grass(940, 60, 85, '#2f5a22', 11), grass(955, 80, 55, '#a6c44a', 6), pod(120, 830, '#ff5fa2'), pod(205, 872, '#a45cff'), pod(810, 860, '#ff5a3c'), pod(895, 815, '#19c9b4'),
    T('STILLGROVE', {f: ['bodoni-moda', 800], w: 820, x: 500, y: 180, a: .5, warp: W.arch(30)}, `fill="${gold.url}" stroke="#04140f" stroke-width="10" paint-order="stroke"`),
    T('TURNING TREE', {f: ['cormorant-garamond', 700], w: 600, x: 500, y: 272, a: .5, t: .1}, 'fill="#fff6d8" stroke="#04140f" stroke-width="7" paint-order="stroke"'),
    R(235, 898, 530, 62, `fill="#0c2a22" stroke="${gold.url}" stroke-width="6"`, 31), T('Spins when the wind asks.', {f: ['cormorant-garamond', 700], w: 460, x: 500, y: 939, a: .5}, 'fill="#fff6d8"'),
    R(30, 30, 940, 940, `fill="none" stroke="${gold.url}" stroke-width="9"`, 8), corner(52, 52, 1, 1), corner(948, 52, -1, 1), corner(52, 948, 1, -1), corner(948, 948, -1, -1),
  ])
}}

// ---- VEYR: black machine tin, a gear split by something molten
D['fuzion-core'] = {size: [1000, 966], draw(w, h) {
  const bg = rad([['#3a302c', 0], ['#141114', .6], ['#070608', 1]], [.5, .55, .7]), gold = lin(FOIL.gold, [0, 0, 1, 1]), steel = lin(['#f4f8ff', '#8d96a6', '#e1e6ee', '#4d5462'], [0, 0, 1, 1]), iron = lin(['#8a8078', '#3b3534', '#171416'], [0, 0, 1, 1]), glow = rad([['#ff8a1f', 0, .75], ['#ff5a00', 1, 0]])
  const cx = 500, cy = 535
  const gear = Array.from({length: 96}, (_, i) => { const a = i / 96 * 6.2832, r = [2, 3, 4, 5].includes(i % 8) ? 300 : 262; return [cx + r * Math.sin(a), cy - r * Math.cos(a)] })
  const crack = [[500, 180], [535, 330], [468, 420], [540, 530], [466, 640], [520, 730], [500, 890]]
  const cr = curve(crack, false, .35)
  return svg(w, h, [bg, gold, steel, iron, glow], [R(0, 0, w, h, `fill="${bg.url}"`),
    P('M0 300H130L200 370V700L130 770H0ZM1000 300H870L800 370V700L870 770H1000Z', 'fill="#1f1b1e"'), P('M0 330H118L172 385V685L118 740H0M1000 330H882L828 385V685L882 740H1000', `fill="none" stroke="${gold.url}" stroke-width="12"`),
    C(cx, cy, 345, 'fill="#0b0a0c"'), C(cx, cy, 332, `fill="none" stroke="${gold.url}" stroke-width="14"`),
    P(poly(gear), `fill="${iron.url}" stroke="#000" stroke-width="10"`),
    `<clipPath id="vy-r"><path d="${cr}L1000 890L1000 180Z"/></clipPath>`, G(P(poly(gear), `fill="${steel.url}"`) + [1, 2, 3, 4, 5, 6, 7].map(i => C(cx, cy, i * 27, 'fill="none" stroke="#ffffff55" stroke-width="3"')).join(''), 'clip-path="url(#vy-r)"'),
    C(cx, cy, 215, 'fill="none" stroke="#00000066" stroke-width="12"'),
    E(cx, cy, 190, 380, `fill="${glow.url}"`),
    P(cr, 'fill="none" stroke="#2a0a00" stroke-width="64" stroke-linejoin="round"'), P(cr, 'fill="none" stroke="#ff6a00" stroke-width="40" stroke-linejoin="round"'), P(cr, 'fill="none" stroke="#ffc23d" stroke-width="20" stroke-linejoin="round"'), P(cr, 'fill="none" stroke="#fff6d8" stroke-width="7"'),
    dots(45, 12, 370, 230, 260, 620, 2, 7, 'fill="#ffd27a"'),
    T('VEYR', {f: ['michroma', 400], w: 500, x: 500, y: 148, a: .5, t: .16}, `fill="${steel.url}" stroke="#000" stroke-width="8" paint-order="stroke"`), P('M55 108H200M800 108H945', `stroke="${gold.url}" stroke-width="16"`),
    P('M115 780H885L925 835L885 895H115L75 835Z', `fill="#100d10" stroke="${gold.url}" stroke-width="12"`),
    T('PHASE CORE', {f: ['audiowide', 400], w: 720, x: 500, y: 869, a: .5, skew: .18}, 'fill="#fff"'),
    T('TURN UNTIL IT AGREES', {f: ['michroma', 400], h: 20, x: 500, y: 943, a: .5, t: .1}, 'fill="#ffb13d"'),
    [[75, 230], [925, 230]].map(([x, y]) => C(x, y, 30, `fill="${steel.url}"`) + P(`M${x - 14} ${y - 14}l28 28M${x + 14} ${y - 14}l-28 28`, 'stroke="#222" stroke-width="9"')),
  ])
}}

// ---- SNUGBUG HOME: quilt sky, patchwork letters, a pillow house with someone asleep in it
D['snugbug-nook'] = {size: [1000, 976], draw(w, h) {
  const bg = lin(['#17224f', '#35498a'])
  let q = ''; for (let i = -10; i < 20; i++) q += `M${i * 100} 0l${h} ${h}M${i * 100 + 1000} 0l${-h} ${h}`
  const ging = c => `<pattern id="sb-${c}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#fff3da"/><rect width="22" height="44" fill="#${c}" opacity=".5"/><rect width="44" height="22" fill="#${c}" opacity=".5"/></pattern>`
  const pillow = (x, y, wd, ht, fill, rot = 0) => { const a = wd / 2, b = ht / 2, d = `M${-a} ${-b}Q0 ${-b * .7} ${a} ${-b}Q${a * .86} 0 ${a} ${b}Q0 ${b * .74} ${-a} ${b}Q${-a * .86} 0 ${-a} ${-b}Z`; return G([P(d, `fill="${fill}" stroke="#0e163866" stroke-width="9" stroke-linejoin="round"`), G(sew(d, '#ffffffcc', 5), 'transform="scale(.88)"')], `transform="translate(${x} ${y}) rotate(${rot})"`) }
  return svg(w, h, [bg, ging('e8a21c'), ging('d9486a')], [R(0, 0, w, h, `fill="${bg.url}"`), P(q, 'fill="none" stroke="#ffffff1c" stroke-width="4" stroke-dasharray="14 10"'),
    puffy('Snugbug', {f: ['bagel-fat-one', 400], x: 500, y: 220, w: 840, cols: ['#fff0d2', '#9fc58e', '#ffc647', '#8fc4f2', '#fff0d2', '#ff8f82', '#9fc58e'], fat: 30, edge: '#0a103088', thread: '#3b3a6699', gap: .12}),
    '<g transform="translate(500 955) scale(1.12) translate(-500 -955)">', pillow(355, 470, 430, 125, 'url(#sb-d9486a)', -21), pillow(645, 470, 430, 125, '#ff8f82', 21), C(500, 405, 40, 'fill="#fff0d2"'), sew('M470 405a30 30 0 1 0 60 0a30 30 0 1 0-60 0', '#c98f4a', 4), pillow(225, 660, 170, 390, '#8fb87f', 4), pillow(775, 660, 170, 390, 'url(#sb-e8a21c)', -4),
    P('M310 850V640Q310 500 500 500Q690 500 690 640V850Z', 'fill="#ffd889"'), E(500, 690, 170, 150, 'fill="#fff0c4"'),
    P('M320 780C300 650 420 600 530 630C640 660 690 720 680 800Z', 'fill="#7fd0c4"'), tube('M570 655C560 580 600 550 640 575', 24, '#7fd0c4', '#b4ebe2', '#2f8b80'), C(642, 576, 24, 'fill="#ff8f82"'), tube('M490 640C470 570 420 550 392 578', 24, '#7fd0c4', '#b4ebe2', '#2f8b80'), C(392, 578, 24, 'fill="#ff8f82"'),
    sleep(430, 700, 32, '#1d3b52'), sleep(550, 705, 32, '#1d3b52'), E(385, 745, 28, 15, 'fill="#ff8f82"'), E(605, 750, 28, 15, 'fill="#ff8f82"'), E(490, 752, 18, 14, 'fill="#1d3b52"'),
    pillow(500, 815, 470, 110, '#5b86d6', 1),
    R(230, 862, 540, 92, 'fill="#fff0d2"', 46), sew('M276 876H724A32 32 0 0 1 724 940H276A32 32 0 0 1 276 876', '#c98f4a', 4), T('HOME', {f: ['bagel-fat-one', 400], h: 52, x: 500, y: 934, a: .5, t: .3}, 'fill="#20336b"'),
    '</g>', P('M115 292a55 55 0 1 0 55 82a44 44 0 0 1-55-82Z', 'fill="#ffe08a"'), [[62, 900], [938, 890], [205, 300], [945, 300]].map(([x, y]) => P(spark(x, y, 30), 'fill="#ffe08a"')),
    T('shh.', {f: ['pacifico', 400], h: 46, x: 885, y: 355, a: .5}, 'fill="#ffe08a"'), script('nap den', 40, 958, 24, 'stroke="#a9bcf2"'),
  ])
}}

// ---- POGOFORM: fat corduroy letters and blocks that become anything
D['pogoform-play-furniture'] = {size: [1000, 333], draw(w, h) {
  const cord = `<pattern id="pg-c" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="5" height="14" fill="#00000024"/></pattern>`
  const block = (d, col) => P(d, `fill="${col}" stroke="${col}" stroke-width="12" stroke-linejoin="round"`) + P(d, 'fill="url(#pg-c)"') + sew(d, '#ffffff99', 3)
  return svg(w, h, [cord], [R(0, 0, w, h, 'fill="#43184f"'), P('M640 0H1000V333H600Q560 160 640 0Z', 'fill="#ff7a59"'), C(815, 150, 140, 'fill="#ffd9a0"'),
    puffy('Pogoform', {f: ['modak', 400], x: 318, y: 190, w: 540, cols: ['#ee3b33', '#2f66e0', '#2fa858', '#a96fe0', '#ffc72e', '#fff0d2', '#ee3b33', '#2f66e0'], fat: 16, edge: '#14031a99', gap: .09, bounce: .08}),
    T('PLAY FURNITURE', {f: ['outfit', 800], w: 450, x: 318, y: 272, a: .5, t: .12}, 'fill="#fff0d2"'),
    block('M650 305V268H960V305Z', '#2f66e0'),
    block('M672 255V180A100 100 0 0 1 872 180V255H822V180A50 50 0 0 0 722 180V255Z', '#ffc72e'),
    block('M878 255L955 255L955 185Z', '#2fa858'),
    block('M890 150a32 32 0 0 1 64 0a32 32 0 0 1-64 0Z', '#a96fe0'),
    // somebody has moved in
    G([P('M730 254Q730 185 772 185Q814 185 814 254Z', 'fill="#35d6c6"'), P('M755 195Q735 160 745 148M790 195Q810 160 800 148', 'fill="none" stroke="#35d6c6" stroke-width="9" stroke-linecap="round"'), C(745, 147, 10, 'fill="#ee3b33"'), C(800, 147, 10, 'fill="#ee3b33"'), eye(757, 218, 14), eye(789, 218, 14), P('M760 240q12 10 24 0', 'fill="none" stroke="#14303a" stroke-width="5" stroke-linecap="round"')]),
    T('Sofa today. Fort by lunch.', {f: ['outfit', 700], w: 270, x: 815, y: 52, a: .5}, 'fill="#43184f"'),
    script('climb on it', 50, 38, 18, 'stroke="#c79ad6"'),
  ])
}}

// ---- ROOT & RISING: quiet paper, a tree that goes down as far as it goes up; the roots are the play roads
D['root-rising-grove'] = {size: [1000, 357], draw(w, h) {
  const leaf = (x, y, a, s = 1) => P('M0 0Q14-16 40 0Q14 16 0 0Z', `transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="#66753f"`)
  const cx = 290, gy = 182
  const roots = `M${cx} ${gy}V322M${cx} 205Q${cx - 30} 240 ${cx - 105} 235M${cx} 215Q${cx + 35} 252 ${cx + 105} 240M${cx} 240Q${cx - 25} 280 ${cx - 75} 290M${cx} 250Q${cx + 30} 290 ${cx + 75} 288M${cx - 45} 232q-14 24-42 32M${cx + 48} 244q20 14 48 12M${cx - 20} 270q-4 28-22 42M${cx + 18} 276q4 26 22 34`
  const leaves = []
  for (const [y, sp] of [[140, 1], [108, 1.05], [76, .9]]) for (const s of [-1, 1]) { const ex = cx + s * 62 * sp, ey = y - 34; leaves.push(P(`M${cx} ${y}Q${cx + s * 30} ${y - 8} ${ex} ${ey}`, 'fill="none" stroke="#5a3a24" stroke-width="7" stroke-linecap="round"'), leaf(ex, ey, s > 0 ? -35 : -145, 1.15), leaf(cx + s * 34 * sp, y - 14, s > 0 ? 15 : 165, .95), leaf(cx + s * 36 * sp, y - 17, s > 0 ? -90 : -90, .95)) }
  const road = 'M-20 300C60 300 40 215 115 215S190 280 180 330M1020 70C930 70 960 150 885 160S840 260 900 280S990 270 1020 300M-20 60C50 70 80 30 140 -20M820 -20C830 40 880 50 920 30'
  return svg(w, h, [], [R(0, 0, w, h, 'fill="#f2e6cf"'), dots(700, 4, 0, 0, w, h, 1.5, 3.5, 'fill="#a9855c55"'),
    P(road, 'fill="none" stroke="#b4603c" stroke-width="30" stroke-linecap="round"'), sew(road, '#f2e6cf', 5), C(115, 215, 24, 'fill="#66753f"'), C(885, 160, 24, 'fill="#66753f"'), C(115, 215, 9, 'fill="#f2e6cf"'), C(885, 160, 9, 'fill="#f2e6cf"'),
    P(`M${cx - 125} ${gy}H${cx + 125}A125 150 0 0 1 ${cx - 125} ${gy}Z`, 'fill="#b4603c"'), P(roots, 'fill="none" stroke="#f6e3c4" stroke-width="7" stroke-linecap="round"'),
    P(`M${cx} ${gy}Q${cx - 6} 110 ${cx} 45`, 'fill="none" stroke="#5a3a24" stroke-width="11" stroke-linecap="round"'), leaves, leaf(cx, 55, -90, 1.2),
    T('ROOT &', {f: ['gloock', 400], w: 300, x: 625, y: 110, a: .5, t: .06}, 'fill="#3d2a1c"'),
    T('RISING', {f: ['gloock', 400], w: 340, x: 625, y: 205, a: .5, t: .06}, 'fill="#3d2a1c"'),
    R(478, 232, 294, 62, 'fill="#66753f"', 31), T('PLAY RUG', {f: ['outfit', 700], w: 220, x: 625, y: 275, a: .5, t: .16}, 'fill="#fff6e3"'),
    T('Small roads, deep roots.', {f: ['instrument-serif', 400], h: 26, x: 625, y: 331, a: .5}, 'fill="#8a4426"'),
  ])
}}
