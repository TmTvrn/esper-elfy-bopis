import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, guilloche, waves, halftone, dots, script, ringcode, svg, rng} = K
const D = {}
export default D

const fill = f => `fill="${f.url ?? f}"`
const stroke = (c, w) => `fill="none" stroke="${c.url ?? c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`
const edge = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const at = (x, y, s = 1, r = 0) => `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`
// glossy lettering: outline, fill, and a light rim caught inside the top left edge
const gloss = (d, id, col, rings, shine = '#fff', sw = 7) => [`<clipPath id="${id}"><path d="${d}"/></clipPath>`,
  [...rings.map(([c, w]) => P(d, `fill="${c}" ${edge(c, w)}`)), P(d, fill(col)), G(P(d, `${stroke(shine, sw)} transform="translate(${sw * .7} ${sw * .8})" opacity=".8"`), `clip-path="url(#${id})"`)].join('')]
const glint = (x, y, rx, ry, r = -30) => E(x, y, rx, ry, `fill="#fff" opacity=".9" transform="rotate(${r} ${x} ${y})"`)
const eyeball = (x, y, r, iris, lx = 0, ly = 0) => C(x, y, r * 1.12, 'fill="#1a0a1e"') + C(x, y, r, 'fill="#fffaf0"') + C(x + lx, y + ly, r * .66, fill(iris)) + C(x + lx, y + ly, r * .36, 'fill="#12061a"') + C(x + lx - r * .25, y + ly - r * .28, r * .2, 'fill="#fff"')
// a row of fangs from a to b, pointing along (dx,dy)
const fangs = (pts, len, dir, col = '#fff6df') => pts.slice(1).map((b, i) => { const a = pts[i], m = [(a[0] + b[0]) / 2 + dir[0] * len * (.75 + .25 * (i % 2)), (a[1] + b[1]) / 2 + dir[1] * len * (.75 + .25 * (i % 2))]; return P(poly([a, m, b]), `fill="${col}" ${edge('#3a0b16', 3)}`) }).join('')

// ================= SPLIT GRINS: six figures in one little theatre
function grinsLogo(id, cx, y) {
  const o = {f: ['titan-one', 400], s: 124, t: .005, each: i => ({r: [-6, 3, -3, 4, -2, 5][i % 6], dy: [0, .03, -.02, .02, -.03, 0][i % 6]})}
  const a = type('SPLiT', {...o, w: 326, h: 104, x: cx - 66, y, a: 1, warp: W.arch(12)}), b = type('GRiNS', {...o, w: 326, h: 104, x: cx + 66, y, warp: W.arch(12)})
  const red = lin(['#ff7d86', '#ff2d5e', '#c80f48'], [0, y - 80, 0, y + 30], 'gradientUnits="userSpaceOnUse"')
  const [clip, word] = gloss(a.d + b.d, id, red, [['#ffcf6b', 30], ['#2a0a2c', 20]], '#ffd0d4', 8)
  const iy = y - 36, plum = rad([['#7a3a8c', 0], ['#3d1450', .6], ['#1d0628', 1]], [.35, .3, .8])
  let teeth = ''
  for (let i = 0; i < 6; i++) teeth += R(cx - 15 + (i % 2) * 8, iy - 40 + i * 14, 22, 10, 'fill="#fff4cf"', 3)
  const horn = s => P(`M${cx + s * 18} ${iy - 48}Q${cx + s * 54} ${iy - 56} ${cx + s * 46} ${iy - 90}Q${cx + s * 66} ${iy - 50} ${cx + s * 40} ${iy - 26}Z`, `fill="#c58be0" ${edge('#2a0a2c', 7)}`)
  const imp = horn(-1) + horn(1) + E(cx - 30, iy + 58, 22, 14, `fill="#4a1a5c" ${edge('#2a0a2c', 6)}`) + E(cx + 30, iy + 58, 22, 14, `fill="#4a1a5c" ${edge('#2a0a2c', 6)}`) + E(cx, iy, 50, 66, `fill="${plum.url}" ${edge('#ffcf6b', 5)}`) + P(`M${cx} ${iy - 58}Q${cx + 22} ${iy - 6} ${cx} ${iy + 46}Q${cx - 22} ${iy - 6} ${cx} ${iy - 58}`, 'fill="#12031a"') + teeth + C(cx, iy + 48, 8, 'fill="#e8b657"') + R(cx - 9, iy + 50, 18, 30, `fill="#f2c96a" ${edge('#2a0a2c', 4)}`, 9) + C(cx, iy + 69, 4, 'fill="#2a0a2c"') + E(cx - 32, iy - 12, 7, 12, 'fill="#63e6d8"') + E(cx + 32, iy - 12, 7, 12, 'fill="#63e6d8"')
  return {defs: [red, plum, clip], body: word + imp}
}
// the box: c = {dark, wall, glow, curtain, fold, deep, name, font, line, no, sill}
function theatre(key, c, art) {
  return {size: [868, 1000], draw(w, h) {
    const id = 'sg' + key, bg = lin([c.wall, c.dark], [0, 0, 0, 1]), lamp = rad([[c.glow, 0, 1], [c.glow, .45, .45], [c.glow, 1, 0]]), cur = lin([[c.fold, 0], [c.curtain, .25], [c.deep, .55], [c.curtain, .8], [c.deep, 1]], [0, 0, 1, 0], 'spreadMethod="repeat"'), gold = lin(FOIL.gold, [0, 0, 1, .4])
    const logo = grinsLogo(id + 'l', 434, 149)
    const stage = 'M46 836V330Q46 206 250 204Q380 204 434 226Q488 204 618 204Q822 206 822 330V836Z'
    const a = art(id)
    const drape = s => { const x = v => s < 0 ? v : w - v; return P(`M${x(46)} 230H${x(196)}C${x(170)} 330 ${x(120)} 430 ${x(70)} 560C${x(120)} 640 ${x(130)} 740 ${x(120)} 836H${x(46)}Z`, `fill="${cur.url}"`) + P(`M${x(196)} 230C${x(170)} 330 ${x(120)} 430 ${x(70)} 560C${x(120)} 640 ${x(130)} 740 ${x(120)} 836`, stroke(gold, 6)) + E(x(68), 562, 34, 15, `fill="${gold.url}"`) + P(`M${x(58)} 570l${-s * 4} 74M${x(70)} 574l0 80M${x(84)} 570l${s * 4} 72`, stroke(gold, 8)) }
    let lights = ''
    for (let i = 0; i < 13; i++) { const x = 70 + i * 60.7; lights += C(x, 828, 20, `fill="${lamp.url}"`) + C(x, 830, 7, 'fill="#fff6cf"') }
    const nm = type(c.name, {f: c.font, w: Math.min(740, c.nw ?? 740), h: c.nh ?? 66, x: 434, y: 931, a: .5})
    const [clip, name] = gloss(nm.d, id + 'n', c.ink, [[c.deep, 16]], '#fff', 4)
    return svg(w, h, [bg, lamp, cur, gold, ...logo.defs, ...a.defs, clip, `<clipPath id="${id}"><path d="${stage}"/></clipPath>`], [
      R(0, 0, w, h, `fill="${c.deep}"`), rays(434, 480, 40, 900, `fill="${c.curtain}" opacity=".45"`), R(16, 16, 836, 968, stroke(gold, 6), 22),
      G([R(0, 190, w, 660, `fill="${bg.url}"`), a.back, P('M360 200H508L760 840H108Z', 'fill="#fff" opacity=".07"'), E(434, 520, 360, 340, `fill="${lamp.url}" opacity=".55"`), E(434, 800, 300, 56, `fill="${c.deep}" opacity=".75"`), drape(-1), drape(1),
        P('M46 190H822V250' + Array.from({length: 8}, (_, i) => `Q${822 - 97 * i - 48} 296 ${822 - 97 * (i + 1)} 250`).join('') + 'Z', `fill="${cur.url}" ${edge(c.deep, 3)}`), P('M822 250' + Array.from({length: 8}, (_, i) => `Q${822 - 97 * i - 48} 296 ${822 - 97 * (i + 1)} 250`).join(''), stroke(gold, 6)),
        a.fig, P('M600 250L700 250L330 840L270 840Z', 'fill="#fff" opacity=".07"')], `clip-path="url(#${id})"`),
      P(stage, stroke(gold, 10)), P(stage, stroke(c.deep, 3)), lights,
      R(36, 846, 796, 104, `fill="${c.dark}" ${edge('#e8b657', 6)}`, 52), R(48, 858, 772, 80, stroke(c.curtain, 3), 40), name,
      T(c.line, {f: ['outfit', 800], s: 27, x: 56, y: 980, t: .2}, 'fill="#ffe6b0"'), script('play gently', 560, 978, 18, 'stroke="#e8b657"', .13), T(c.no + ' / 6', {f: ['outfit', 800], s: 27, x: 812, y: 980, a: 1, t: .1}, 'fill="#ffe6b0"'),
      logo.body])
  }}
}

// ---- MAB MILKTOOTH: pearl head split by square teeth, mint eyes, yellow bows, red shoes, a halo of milk teeth
const tooth = (x, y, s, r) => P('M-10 -11Q-5 -15 0 -11Q5 -15 10 -11Q13 -2 7 3Q6 14 3 13Q1 5 0 5Q-1 5 -3 13Q-6 14 -7 3Q-13 -2 -10 -11Z', `${at(x, y, s, r)} fill="#fffdf2" ${edge('#7d3a44', 2)}`)
D['grins-mab_milktooth'] = theatre('mab', {wall: '#ff9a8f', dark: '#c02c5c', glow: '#fff0b8', curtain: '#a91448', fold: '#ff4f74', deep: '#4a0a2c', name: 'MAB MILKTOOTH', font: ['shrikhand', 400], ink: '#ffd85c', nw: 700, nh: 58, line: 'COUNT THE SHOES', no: '1'}, id => {
  const head = rad([['#fffdf4', 0], ['#ffe9d6', .55], ['#e59a98', 1]], [.38, .3, .75]), skin = lin(['#ffc3c8', '#e87b93']), dress = lin(['#ffe474', '#eea51f']), mint = rad(['#e9fff0', '#6fd8a8', '#1c7a68']), red = lin(['#ff4a55', '#a80e2c']), bow = lin(['#fff08a', '#f0a81a'])
  let halo = E(184, 350, 92, 54, stroke('#4a0a2c', 17)) + E(184, 350, 92, 54, stroke('#ffd85c', 8))
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .1; halo += tooth(184 + 92 * Math.cos(a), 350 + 54 * Math.sin(a), 2.35, Math.cos(a) * 24) }
  const limb = (d, wd) => P(d, stroke('#6d1c3c', wd + 8)) + P(d, stroke(skin, wd))
  const shoe = (x, s) => P(`M${x - 34 * s} 792Q${x - 30 * s} 756 ${x} 758Q${x + 46 * s} 764 ${x + 60 * s} 790Q${x + 62 * s} 812 ${x + 30 * s} 810L${x - 30 * s} 808Z`, `fill="${red.url}" ${edge('#4a0a1c', 5)}`) + P(`M${x - 22 * s} 764Q${x} 778 ${x + 24 * s} 766`, stroke('#7a0a22', 9)) + glint(x + 26 * s, 782, 14, 6, 20 * s)
  const eye = (x, y) => eyeball(x, y, 44, mint, x < 434 ? 6 : -6, 2) + P(`M${x - 50} ${y - 26}Q${x} ${y - 70} ${x + 50} ${y - 26}`, stroke('#b95a68', 9))
  const ribbon = (x, y, r) => G([P('M0 0C-20 -50 -80 -52 -76 -14C-74 14 -34 16 0 0C34 16 74 14 76 -14C80 -52 20 -50 0 0Z', `fill="${bow.url}" ${edge('#8a4a0c', 5)}`), P('M-6 4Q-38 40 -30 82L-12 68L4 82Q-6 40 6 4M6 4Q48 30 58 66L38 62L30 78Q28 40 -2 8', `fill="${bow.url}" ${edge('#8a4a0c', 4)}`), C(0, 0, 14, `fill="#ffd23c" ${edge('#8a4a0c', 4)}`)], at(x, y, 1, r))
  let seam = ''
  for (let i = 0; i < 9; i++) { const y = 318 + i * 24, x = 468 - i * 8; seam += R(x - 27, y, 24, 19, `fill="#fffdf0" ${edge('#7a1c30', 3)} transform="rotate(14 ${x} ${y})"`, 5) + R(x + 3, y + 10, 24, 19, `fill="#fff3d6" ${edge('#7a1c30', 3)} transform="rotate(14 ${x} ${y})"`, 5) }
  return {defs: [head, skin, dress, mint, red, bow], back: rays(434, 440, 24, 640, 'fill="#fff3c4" opacity=".16"') + halftone(46, 560, 776, 280, 22, (u, v) => v * .28, 'fill="#7a0c3c" opacity=".5"'), fig: [
    limb('M378 636C310 640 270 560 240 470', 24), limb('M490 636C556 660 600 650 646 596', 24), limb('M234 470L204 388', 14), limb('M646 596l38 -28M646 596l46 4M646 596l32 28', 12), limb('M398 730Q384 760 388 790', 26), limb('M470 730Q492 760 484 790', 26),
    P('M380 770h26M470 772h26', stroke('#fff2dd', 20)), shoe(386, -1), shoe(488, 1),
    P('M376 600Q434 580 492 600L548 736Q520 758 494 736Q464 764 434 740Q404 764 374 736Q348 758 320 736Z', `fill="${dress.url}" ${edge('#7a3c08', 6)}`), P('M400 612L392 730M468 612L478 730', stroke('#c97f10', 6)),
    P('M482 596L420 690', stroke('#f6e3c0', 8)), E(410, 706, 52, 44, `fill="#c99a78" ${edge('#6d3c28', 4)}`), tooth(390, 700, 1.3, -20), tooth(420, 692, 1.3, 30), tooth(412, 722, 1.3, 80), tooth(436, 716, 1.2, -50), P('M362 690L458 722M362 722L458 690M380 672L440 744M440 672L380 744', stroke('#f6e3c0', 4)),
    E(434, 584, 70, 20, 'fill="#6d1c3c" opacity=".4"'),
    ...[[330, 306], [540, 300]].map(([x, y]) => C(x, y, 40, `fill="${head.url}" ${edge('#6d1c3c', 8)}`)),
    P('M434 322C470 268 622 270 630 402C640 520 540 596 420 590C310 586 232 514 244 406C254 298 392 270 434 322Z', `fill="${head.url}" ${edge('#6d1c3c', 8)}`),
    E(322, 524, 30, 17, 'fill="#ff7d94" opacity=".55"'), E(550, 524, 30, 17, 'fill="#ff7d94" opacity=".55"'),
    P('M486 298Q452 430 378 556Q398 560 404 548Q486 440 508 312Z', `fill="#7a1c30" ${edge('#7a1c30', 24)}`), seam,
    eye(336, 444), eye(548, 444), glint(300, 362, 34, 16), ribbon(300, 310, -28), ribbon(572, 310, 28),
    halo, P(spark(690, 390, 30) + spark(160, 470, 18) + spark(660, 720, 16), 'fill="#fff6c9"')].join('')}
})

// ---- TALLOWGOB: candle-egg head zipped down the middle, apron, huge rubber gloves, waving
D['grins-apron_ghoul'] = theatre('tal', {wall: '#7b3fc4', dark: '#2b0d58', glow: '#ffcf5e', curtain: '#4c1a86', fold: '#8a45d0', deep: '#1c0638', name: 'TALLOWGOB', font: ['chango', 400], ink: '#ffc93c', nw: 640, line: 'WAVE BACK', no: '2'}, id => {
  const wax = rad([['#fffbe8', 0], ['#f4dfae', .6], ['#b98a54', 1]], [.36, .3, .8]), hide = lin(['#8d5a4a', '#4c2630']), apron = lin(['#f0b54a', '#a8641c']), glove = rad([['#fff7a0', 0], ['#ffd21f', .45], ['#c57a00', 1]], [.35, .3, .85]), fl = rad([['#fff', 0], ['#ffe35c', .4], ['#ff6a1f', 1]], [.5, .65, .6])
  const limb = (d, wd) => P(d, stroke('#1c0628', wd + 10)) + P(d, stroke(hide, wd))
  const hand = (x, y, s, r) => G([P('M-34 84L-40 20Q-84 -4 -86 -48Q-70 -66 -52 -36L-40 -18L-52 -96Q-42 -122 -24 -100L-12 -30L-10 -118Q6 -140 20 -116L16 -30L34 -104Q54 -122 62 -96L40 -16Q62 -30 70 -10Q64 30 36 46L34 84Z', `fill="${glove.url}" ${edge('#4a1c06', 7)}`), P('M-38 74Q0 88 36 74L40 112Q0 130 -44 112Z', `fill="${glove.url}" ${edge('#4a1c06', 7)}`), P('M-42 -92L-34 -34M-2 -108L-1 -44M46 -92L32 -40', stroke('#fffbe0', 9))], at(x, y, s, r))
  let zip = ''
  for (let i = 0; i < 13; i++) { const t = i / 12, y = 300 + t * 262, x = 448 - Math.sin(t * 3) * 8 - t * 34, g = 6 + Math.sin(t * Math.PI) * 17; zip += P(`M${x - g - 14} ${y - 5}L${x + 3} ${y + 1}L${x - g - 14} ${y + 10}Z`, 'fill="#fffdf0"') + P(`M${x + g + 14} ${y + 4}L${x - 3} ${y + 11}L${x + g + 14} ${y + 19}Z`, 'fill="#fff1cc"') }
  const flame = (x, y, s) => G([C(0, -20, 66, 'fill="#ffb02e" opacity=".22"'), P('M0 -66C26 -30 34 -10 20 8Q0 26 -20 8C-34 -10 -10 -30 0 -66Z', `fill="${fl.url}"`)], at(x, y, s))
  const eye = (x, y) => E(x, y, 27, 31, 'fill="#2b0d1c"') + C(x, y + 3, 13, 'fill="#ffb42e"') + C(x, y + 3, 6, 'fill="#2b0d1c"') + C(x - 6, y - 5, 5, 'fill="#fff"')
  return {defs: [wax, hide, apron, glove, fl], back: P('M46 190' + Array.from({length: 13}, (_, i) => `h64v${40 + (i * 53 % 90)}q-32 38 -64 0z M${46 + 64 * (i + 1)} 190`).join(''), 'fill="#ffdf9a" opacity=".13"') + [[150, 640], [722, 690], [700, 420]].map(([x, y]) => R(x - 16, y, 32, 200, 'fill="#f4dfae" opacity=".8"', 8) + flame(x, y, .8)).join(''), fig: [
    limb('M392 626C300 650 236 570 232 486', 26), limb('M488 626C560 680 620 660 640 612', 26), limb('M404 728L338 758L366 822', 28), limb('M474 728L548 752L508 822', 28),
    E(346, 824, 52, 20, `fill="#4c2630" ${edge('#1c0628', 6)}`), E(528, 824, 52, 20, `fill="#4c2630" ${edge('#1c0628', 6)}`),
    P('M388 586Q440 570 492 586L520 750Q480 776 452 752Q434 780 406 754Q376 772 352 748Z', `fill="${apron.url}" ${edge('#3a1404', 7)}`), P('M390 590L368 542M490 590L510 542', stroke('#a8641c', 12)), R(400, 662, 78, 58, stroke('#6d3404', 6), 14), P('M414 662q4 26 14 8q6 34 18 4q8 16 18 -12', 'fill="#fff1c4"'),
    P('M436 252C542 250 600 372 586 462C574 552 510 598 424 594C330 590 278 530 290 442C300 350 356 254 436 252Z', `fill="${wax.url}" ${edge('#2a0a2c', 8)}`),
    P('M330 330q10 40 26 22q6 56 26 16q8 -30 -6 -60M530 322q0 46 -18 36q-6 30 -16 -4z', 'fill="#fffaf0" opacity=".9"'),
    P('M448 274Q500 420 418 576Q376 432 448 274Z', `fill="#4a0c20" ${edge('#4a0c20', 16)}`), zip, C(418, 580, 14, 'fill="#e8b657"'), R(404, 588, 28, 48, `fill="#f2c96a" ${edge('#4a1c06', 5)}`, 13), C(418, 620, 6, 'fill="#4a1c06"'),
    eye(358, 424), eye(518, 424), glint(350, 330, 16, 30, 35),
    hand(232, 420, 1.05, -18), R(622, 508, 44, 94, `fill="#fff1cf" ${edge('#6d3c10', 5)}`, 8), P('M624 514q10 36 16 4q10 56 16 8l8 -8z', 'fill="#fffdf4"'), flame(644, 506, 1), hand(648, 612, .7, 22),
    P('M150 340q-20 26 -12 58M180 318q-12 14 -12 30M314 340q20 26 12 58', stroke('#ffe27a', 8))].join('')}
})

// ---- HUSHLURK: flat tipped face, one upright seam, pinhole eyes, long fingers, out of the wardrobe
D['grins-seam_stalker'] = theatre('hush', {wall: '#1c8f99', dark: '#072a44', glow: '#9ffff0', curtain: '#14525e', fold: '#2a93a0', deep: '#04181f', name: 'HUSHLURK', font: ['syne', 800], ink: '#8ffff0', nw: 560, line: 'ZIP QUIETLY', no: '3'}, id => {
  const mask = lin(['#ffe4a0', '#e9a94a', '#a5601f'], [0, 0, 1, 1]), cloak = lin(['#3a2a6c', '#0c0822']), claw = lin(['#c9d6ba', '#697c74']), door = lin(['#6b3a5c', '#2a1030'])
  const hand = (x, y, m) => { const f = [['M0 0C-60 10 -90 60 -96 138', 18], ['M6 4C-20 44 -36 90 -30 158', 18], ['M14 6C24 50 20 100 36 150', 17], ['M18 0C54 20 74 56 92 104', 15]]; return G([...f.map(([d, q]) => P(d, stroke('#06101c', q + 10))), ...f.map(([d, q]) => P(d, stroke(claw, q))), C(6, 0, 30, `fill="${claw.url}" ${edge('#06101c', 5)}`), ...[[-96, 138], [-30, 158], [36, 150], [92, 104]].map(([a, b]) => P(`M${a - 8} ${b - 4}L${a} ${b + 30}L${a + 8} ${b - 4}Z`, 'fill="#fff6da"'))], `transform="translate(${x} ${y}) scale(${m * .9} .9)"`) }
  const arm = d => P(d, stroke('#06101c', 36)) + P(d, stroke(claw, 24))
  let seam = ''
  for (let i = 0; i < 11; i++) { const y = 340 + i * 24, g = 5 + Math.sin((i + .5) / 11 * Math.PI) * 16; seam += P(`M${434 - g - 12} ${y}h${g + 18}l-6 12h-${g + 12}z`, 'fill="#fffdf0"') + P(`M${434 + g + 12} ${y + 12}h-${g + 18}l6 12h${g + 12}z`, 'fill="#f4ecd4"') }
  return {defs: [mask, cloak, claw, door], back: R(180, 280, 508, 560, `fill="${door.url}" ${edge('#04181f', 8)}`, 18) + R(214, 314, 440, 530, 'fill="#030b18"') + P('M214 314L130 270V836L214 800Z M654 314L738 270V836L654 800Z', `fill="${door.url}" ${edge('#04181f', 7)}`) + P('M172 350V730M696 350V730', stroke('#a8628c', 5)) + C(188, 560, 11, 'fill="#e8b657"') + C(680, 560, 11, 'fill="#e8b657"'), fig: [
    P('M434 420C560 410 630 520 634 640C640 720 690 760 700 836L640 800L610 840L566 790L520 838L478 796L434 842L388 796L344 838L304 790L254 840L228 800L168 836C190 760 232 720 236 640C240 520 310 420 434 420Z', `fill="${cloak.url}" ${edge('#8ffff0', 4)}`),
    P('M330 560Q300 680 310 780M540 560Q576 690 556 780M434 600V760', stroke('#5a46a0', 7)),
    arm('M306 560C250 540 190 590 222 668'), arm('M562 560C630 540 690 600 646 690'), hand(222, 668, 1), hand(646, 690, -1),
    G([P('M434 268L582 362L552 560L434 638L316 560L286 362Z', `fill="${mask.url}" ${edge('#1c0c10', 10)}`), P('M434 290L560 370L534 548L434 614L334 548L308 370Z', `${stroke('#7a3c10', 3)} stroke-dasharray="14 10"`), P('M434 268L316 376L286 362Z', 'fill="#fff" opacity=".35"'),
      P('M434 314Q490 468 434 620Q378 468 434 314Z', 'fill="#2a0614"'), seam,
      ...[354, 514].map(x => C(x, 432, 25, 'fill="#1c0c10"') + C(x, 432, 9, 'fill="#8ffff0"') + C(x, 432, 36, stroke('#7a3c10', 4)))], 'transform="rotate(-9 434 450)"'),
    P(spark(178, 392, 18) + spark(700, 350, 24), 'fill="#aefff2"'),
    T('shh.', {f: ['instrument-serif', 400], s: 84, x: 668, y: 472, a: .5}, 'fill="#d8fff8" transform="rotate(10 668 450)"')].join('')}
})

// ---- MIREBELLY: a round frilled bog beast on six feet, one tall needle maw
D['grins-frill_gulper'] = theatre('mire', {wall: '#d8467e', dark: '#5a0e48', glow: '#c9ffb0', curtain: '#0f5c55', fold: '#22a087', deep: '#052a2c', name: 'MIREBELLY', font: ['modak', 400], ink: '#b9ff6a', nw: 600, nh: 68, line: 'SIX LEFT FEET', no: '4'}, id => {
  const body = rad([['#d8ff8a', 0], ['#66b84a', .5], ['#1d5a42', 1]], [.36, .3, .8]), frill = rad([['#ffe27a', 0], ['#ff7a45', .55], ['#c0245c', 1]], [.5, .6, .6]), maw = rad(['#9c1546', '#3a031c']), tongue = lin(['#ff8fae', '#d22a66']), amber = rad(['#fff3a0', '#ffb01f', '#a84a00'])
  const scallop = Array.from({length: 13}, (_, i) => { const a = -2.2 + i * 4.4 / 12; return [434 + 268 * Math.sin(a), 520 - 250 * Math.cos(a)] })
  let fr = 'M434 620L' + scallop[0].join(' ')
  for (let i = 1; i < scallop.length; i++) { const [x, y] = scallop[i], [px, py] = scallop[i - 1]; fr += `Q${434 + ((x + px) / 2 - 434) * 1.24} ${520 + ((y + py) / 2 - 520) * 1.24} ${x} ${y}` }
  const foot = (x, y, s) => P(`M${x - 34} ${y - 60}Q${x - 36} ${y - 14} ${x - 48 + s * 8} ${y + 6}Q${x - 24} ${y + 24} ${x - 14} ${y + 6}Q${x} ${y + 30} ${x + 14} ${y + 6}Q${x + 26} ${y + 24} ${x + 48 + s * 8} ${y + 6}Q${x + 34} ${y - 14} ${x + 32} ${y - 60}Z`, `fill="${body.url}" ${edge('#08261e', 7)}`)
  const lips = 'M434 402C522 440 552 560 520 660C500 730 462 760 434 764C406 760 368 730 348 660C316 560 346 440 434 402Z'
  const left = [[430, 416], [394, 452], [368, 506], [354, 570], [358, 634], [378, 692], [408, 738], [434, 758]], right = left.map(([x, y]) => [868 - x, y])
  return {defs: [body, frill, maw, tongue, amber], back: [...Array(16)].map((_, i) => { const r = rng(i + 5), x = 70 + r() * 720, y = 300 + r() * 500, q = 6 + r() * 26; return C(x, y, q, stroke('#ffc0dd', 4) + ' opacity=".5"') + C(x - q * .3, y - q * .3, q * .2, 'fill="#fff" opacity=".6"') }).join('') + waves(40, 700, 790, 140, {rows: 7, amp: 9, n: 4}, stroke('#8ff0c8', 4) + ' opacity=".4"'), fig: [
    P(fr + 'Z', `fill="${frill.url}" ${edge('#3a0828', 8)}`), P(scallop.map(([x, y]) => `M434 560L${434 + (x - 434) * .98} ${520 + (y - 520) * .98}`).join(''), stroke('#8a1240', 6)),
    ...scallop.filter((_, i) => i % 2 == 0).map(([x, y]) => C(x, y, 13, 'fill="#fff2a8" stroke="#3a0828" stroke-width="5"')),
    foot(206, 752, -1), foot(662, 752, 1),
    P('M434 320C580 320 668 460 668 600C668 740 566 794 434 794C302 794 200 740 200 600C200 460 288 320 434 320Z', `fill="${body.url}" ${edge('#08261e', 9)}`),
    ...[[244, 560, 18], [262, 632, 11], [616, 548, 14], [632, 624, 22], [590, 700, 10], [282, 706, 15]].map(([x, y, r]) => C(x, y, r, 'fill="#1d6a48" opacity=".65"') + C(x - r * .2, y - r * .3, r * .4, 'fill="#e2ff9a" opacity=".8"')),
    foot(288, 800, -1), foot(384, 812, 0), foot(486, 812, 0), foot(580, 800, 1),
    P(lips, `fill="${maw.url}" stroke="#ff7aa2" stroke-width="26"`), P(lips, stroke('#3a0828', 7)),
    P('M434 640C490 646 474 708 508 726C540 744 540 700 522 704C544 670 578 732 536 760C490 790 440 740 434 690Z', 'fill="none"'), P('M404 744C400 660 420 610 436 612C466 610 476 680 462 700C448 718 478 750 506 732C500 772 420 794 404 744Z', `fill="${tongue.url}" ${edge('#6a0a30', 5)}`), P('M436 634Q430 690 436 728', stroke('#a8144a', 6)),
    fangs(left, 44, [1, .1]), fangs(right, 44, [-1, .1]),
    ...[[316, 404, 40], [434, 356, 32], [552, 404, 40]].map(([x, y, r]) => eyeball(x, y, r, amber, (434 - x) * .05, 3)),
    glint(274, 476, 18, 42, 34)].join('')}
})

// ---- MADAME DEVOURA: a small porcelain hostess above an enormous gown that bites
D['grins-maw_maiden'] = theatre('dev', {wall: '#6a1048', dark: '#1c0418', glow: '#ffc46b', curtain: '#7c0a26', fold: '#c4233f', deep: '#27030f', name: 'MADAME DEVOURA', font: ['bodoni-moda', 900], ink: '#ffd98a', nw: 690, nh: 54, line: 'MIND THE HEM', no: '5'}, id => {
  const gown = lin(['#ff3b4c', '#a80a2c', '#4a0216'], [0, 0, .3, 1]), maw = rad(['#8a0a2c', '#1c0008']), skin = rad([['#f4efff', 0], ['#c9bdf2', .7], ['#8a78c4', 1]], [.38, .32, .8]), hair = lin(['#3a2150', '#0c0414']), gold = lin(FOIL.gold, [0, 0, 1, 1]), tongue = lin(['#ff7a8e', '#c81446']), yel = rad(['#fffbd0', '#ffcf2e', '#c46a00'])
  const skirt = 'M392 500Q434 520 476 500C570 520 690 640 716 780Q680 826 640 796Q600 844 554 808Q510 856 466 814Q434 850 400 814Q358 856 314 808Q268 844 228 796Q188 826 152 780C178 640 298 520 392 500Z'
  const mouth = 'M434 520C466 600 558 690 548 760C536 812 470 812 434 788C398 812 332 812 320 760C310 690 402 600 434 520Z'
  const left = [[430, 534], [408, 578], [380, 624], [350, 672], [328, 720], [324, 766], [346, 796]], right = left.map(([x, y]) => [868 - x, y])
  const lidEye = (x, y, r, a) => G([E(0, 0, r * 1.35, r, `fill="${yel.url}" ${edge('#27030f', 6)}`), E(0, 0, r * .22, r * .8, 'fill="#1c0008"'), C(-r * .5, -r * .3, r * .2, 'fill="#fff"'), P(`M${-r * 1.6} 0Q0 ${-r * 1.9} ${r * 1.6} 0`, stroke(gold, 6))], at(x, y, 1, a))
  return {defs: [gown, maw, skin, hair, gold, tongue, yel], back: guilloche(434, 440, 330, {n: 18, k: .09, lines: 14, spread: .4}, stroke('#ffb45a', 2) + ' opacity=".55"') + C(434, 388, 118, `fill="#27030f" opacity=".75"`) + C(434, 388, 118, stroke('#e8b657', 6)), fig: [
    P(skirt, `fill="${gown.url}" ${edge('#27030f', 9)}`), P('M392 540Q260 640 210 790M376 520Q300 560 250 620M476 540Q608 640 658 790M492 520Q568 560 618 620', stroke('#ff6a70', 7)),
    P(skirt, `${stroke(gold, 4)} stroke-dasharray="4 14"`),
    P(mouth, `fill="${maw.url}" stroke="#ff6a78" stroke-width="22"`), P(mouth, stroke(gold, 6)),
    P('M400 770C396 700 434 650 452 672C476 702 438 728 462 750C480 766 500 740 492 726C526 730 516 800 460 796Z', `fill="${tongue.url}" ${edge('#4a0216', 5)}`),
    fangs(left, 38, [1, .35]), fangs(right, 38, [-1, .35]),
    lidEye(300, 620, 23, -38), lidEye(232, 712, 27, -52), lidEye(568, 620, 23, 38), lidEye(636, 712, 27, 52),
    P('M392 506Q380 450 398 424Q434 444 470 424Q488 450 476 506Q434 528 392 506Z', `fill="${gown.url}" ${edge('#27030f', 7)}`),
    P('M398 436C340 450 322 500 270 500M470 436C528 450 546 500 598 500', stroke('#27030f', 24)), P('M398 436C340 450 322 500 270 500M470 436C528 450 546 500 598 500', stroke(skin, 14)), P('M270 500l-26 -22M270 500l-32 2M270 500l-22 22M598 500l26 -22M598 500l32 2M598 500l22 22', stroke('#c9bdf2', 9)),
    P('M330 384C356 402 370 428 398 424L406 446C372 456 342 420 330 384Z M538 384C512 402 498 428 470 424L462 446C496 456 526 420 538 384Z', `fill="#27030f" ${edge('#e8b657', 3)}`),
    ...[[358, 260], [510, 260]].map(([x, y]) => C(x, y, 46, `fill="${hair.url}" ${edge('#e8b657', 3)}`) + P(`M${x - 24} ${y}a24 24 0 1 1 24 24a14 14 0 1 1 8 -22`, stroke('#7a4a9c', 6))),
    P('M434 256C512 256 522 340 496 382Q470 420 434 434Q398 420 372 382C346 340 356 256 434 256Z', `fill="${skin.url}" ${edge('#27030f', 6)}`),
    P('M364 336C362 274 398 246 434 250C480 248 512 282 504 336C486 300 456 292 434 316C412 292 382 300 364 336Z', `fill="${hair.url}"`),
    ...[[400, 348, 13], [468, 348, 13], [434, 325, 9]].map(([x, y, r]) => E(x, y, r * 1.3, r, 'fill="#1c0418"') + C(x, y, r * .55, 'fill="#ffd34a"') + C(x - 3, y - 3, 2.5, 'fill="#fff"')),
    P('M414 390Q424 382 434 390Q444 382 454 390Q434 412 414 390Z', 'fill="#c4143c"'), C(434, 446, 10, `fill="${gold.url}"`), P(spark(434, 232, 24) + spark(180, 390, 20) + spark(690, 420, 26), `fill="${gold.url}"`)].join('')}
})

// ---- GOREHUSK: a block of muscle on square feet; shoulder eyes; a zip of spikes down the chest
D['grins-ribcage_brute'] = theatre('gore', {wall: '#ff8a2a', dark: '#8a1c14', glow: '#ffe27a', curtain: '#2c2450', fold: '#564590', deep: '#120c26', name: 'GOREHUSK', font: ['dela-gothic-one', 400], ink: '#ff8a3c', nw: 620, line: 'THE RIBS LISTEN', no: '6'}, id => {
  const hide = rad([['#d9786a', 0], ['#9a3244', .55], ['#40102c', 1]], [.36, .26, .85]), husk = lin(['#e8b07a', '#8a4a34']), bone = lin(['#fffbe6', '#dcb67c']), cy = rad(['#f0fff0', '#48e0b0', '#08604c'])
  const foot = x => R(x, 748, 126, 78, `fill="${husk.url}" ${edge('#2a0818', 9)}`, 14) + P(`M${x + 42} 790v34M${x + 84} 790v34`, stroke('#2a0818', 8)) + R(x + 12, 758, 102, 12, 'fill="#ffd9a4" opacity=".7"', 6)
  const arm = s => { const x = v => 434 + s * v; return P(`M${x(150)} 440C${x(260)} 450 ${x(290)} 560 ${x(282)} 640L${x(206)} 644C${x(206)} 580 ${x(180)} 540 ${x(140)} 540Z`, `fill="${hide.url}" ${edge('#2a0818', 9)}`) + R(x(246) - 58, 628, 116, 104, `fill="${husk.url}" ${edge('#2a0818', 9)}`, 24) + P(`M${x(246) - 20} 690v36M${x(246) + 20} 690v36`, stroke('#2a0818', 8)) }
  let ribs = ''
  for (let i = 0; i < 6; i++) { const y = 476 + i * 43, wd = 104 - Math.abs(i - 1.5) * 9; for (const s of [-1, 1]) ribs += P(`M${434 + s * wd} ${y - 6}Q${434 + s * wd * .5} ${y - 4} ${434 - s * 14} ${y + 22 + (s < 0 ? 8 : 0)}Q${434 + s * wd * .5} ${y + 24} ${434 + s * wd} ${y + 24}Z`, `fill="${bone.url}" ${edge('#3a0814', 4)}`) }
  const spike = (x, y, a, l) => P(`M-18 0L0 ${-l}L18 0Z`, `${at(x, y, 1, a)} fill="${bone.url}" ${edge('#2a0818', 6)}`)
  return {defs: [hide, husk, bone, cy], back: rays(434, 560, 18, 700, 'fill="#ffd04a" opacity=".22"') + P('M46 836V720l90-60 60 70 80-110 66 90 90-40 70 50 92-96 60 80 80-60 88 90V836Z', 'fill="#4a0c1c" opacity=".6"'), fig: [
    foot(268), foot(474),
    spike(250, 440, -44, 80), spike(312, 396, -20, 62), spike(556, 396, 20, 62), spike(618, 440, 44, 80), spike(434, 340, 0, 66),
    arm(-1), arm(1),
    P('M434 328C514 328 540 362 548 398C640 390 690 460 650 530C624 570 590 560 584 540L570 760Q434 800 298 760L284 540C278 560 244 570 218 530C178 460 228 390 320 398C328 362 354 328 434 328Z', `fill="${hide.url}" ${edge('#2a0818', 10)}`),
    P('M434 448C540 440 574 520 552 620C536 700 494 744 434 760C374 744 332 700 316 620C294 520 328 440 434 448Z', `fill="#2a0414" ${edge('#e88a6a', 12)}`), P('M434 462V742', stroke('#ff5a2c', 22)), ribs,
    eyeball(262, 466, 46, cy, 8, 4), eyeball(606, 466, 46, cy, -8, 4), P('M208 438Q256 390 318 432M660 438Q612 390 550 432', stroke('#40102c', 20)),
    P('M356 384Q390 366 418 392M512 384Q478 366 450 392', stroke('#2a0818', 13)), C(392, 408, 10, 'fill="#ffe27a"'), C(476, 408, 10, 'fill="#ffe27a"'), P('M404 432q30 -14 60 0', stroke('#2a0818', 9)), glint(350, 360, 34, 10, -28),
    P('M150 380q-28 30 -20 76M178 398q-14 18 -10 40M718 380q28 30 20 76M690 398q14 18 10 40', stroke('#fff0b0', 9))].join('')}
})

// ================= SLUDGE WINK: the pink drip script, the furry wink, and a tub with somebody in it
const drip = (x, y, w, len, col) => P(`M${x - w} ${y}Q${x - w * .5} ${y + 4} ${x - w * .5} ${y + len - w * .6}a${w * .6} ${w * .6} 0 1 0 ${w} 0Q${x + w * .5} ${y + 4} ${x + w} ${y}Z`, fill(col))
D['sludge-wink'] = {size: [857, 1000], draw(w, h) {
  const bg = rad(['#7a2a8c', '#3c0a54', '#17022a'], [.5, .45, .7]), pink = lin(['#ff9ad0', '#ff3d9e', '#cc0f74'], [0, 0, 0, 1]), cream = lin(['#fffdf2', '#f3e0c4'], [0, 0, 0, 1]), lime = lin(['#e6ff4a', '#86d40c'], [0, 0, 0, 1]), tub = lin([['#e8e0ff', 0, .5], ['#ffffff', .2, .15], ['#b8a0e8', 1, .45]], [0, 0, 1, 0]), pup = rad([['#ffd0ec', 0], ['#ff6cbc', .6], ['#b01a78', 1]], [.36, .3, .8])
  const sl = type('Sludge', {f: ['oleo-script', 700], w: 506, x: 428, y: 226, a: .5, warp: W.arch(16)})
  const wk = type('Wink', {f: ['chango', 400], w: 448, h: 134, x: 428, y: 388, a: .5, warp: W.arch(10)})
  const [c1, one] = gloss(sl.d, 'swA', pink, [['#9ed611', 66], ['#c8f52a', 50], ['#3a0538', 30]], '#ffe0f0', 10)
  const [c2, two] = gloss(wk.d, 'swB', cream, [['#9ed611', 52], ['#3a0538', 20]], '#ffffff', 9)
  let fur = ''
  const r = rng(9)
  for (let i = 0; i < 70; i++) { const x = 220 + r() * 420, y = 270 + r() * 115; fur += `M${x | 0} ${y | 0}q6 8 2 17` }
  const blob = 'M188 700C190 650 250 672 290 640C340 596 400 630 440 610C500 590 560 640 610 636C660 634 668 670 668 700L650 880Q428 930 206 880Z'
  const bub = [[262, 752, 22], [610, 790, 30], [580, 712, 12], [300, 842, 14], [540, 856, 17], [230, 812, 9]].map(([x, y, q]) => C(x, y, q, stroke('#f6ffb0', 5)) + C(x - q * .35, y - q * .35, q * .22, 'fill="#fff"')).join('')
  return svg(w, h, [bg, pink, cream, lime, tub, pup, c1, c2], [R(0, 0, w, h, fill(bg)), rays(428, 640, 22, 900, 'fill="#ff5ab8" opacity=".12"'), halftone(0, 620, 857, 380, 26, (u, v) => v * .42, 'fill="#c8f52a" opacity=".35"'),
    P('M0 0H857V70C800 74 800 150 772 150C744 150 750 82 700 80C650 78 660 118 636 118C612 118 618 60 540 62C470 64 480 40 400 44C330 48 340 100 306 100C276 100 290 56 230 58C180 60 184 180 148 180C114 180 126 90 80 86C40 82 30 120 0 116Z', fill(lime)),
    // the pot
    '<g transform="translate(428 928) scale(1.1 1.12) translate(-428 -928)">',
    E(428, 902, 270, 40, 'fill="#10001c" opacity=".55"'),
    P(blob, fill(lime)), bub,
    // who lives there
    P('M330 690C316 560 376 508 440 508C520 508 560 580 548 690Q440 740 330 690Z', `fill="${pup.url}" ${edge('#3a0538', 9)}`), P('M366 534C330 480 300 490 292 450C350 450 388 484 400 520M500 528C524 476 560 474 578 440C596 500 556 540 524 552', `fill="${pup.url}" ${edge('#3a0538', 8)}`),
    eyeball(398, 598, 42, pink, 6, 2), P('M462 600Q496 566 532 596', stroke('#3a0538', 15)), P('M522 584l22 -12M530 598l24 0', stroke('#3a0538', 8)), P('M404 650Q440 690 488 648Q448 662 404 650Z', `fill="#3a0538" ${edge('#3a0538', 8)}`), P('M448 664q14 26 28 -4z', 'fill="#c8f52a"'),
    P('M188 700C190 650 250 672 290 640C320 680 350 668 372 690C420 720 500 700 540 676C560 650 590 634 610 636C660 634 668 670 668 700L662 760C600 720 560 800 500 744C450 700 430 800 360 748C310 710 280 790 192 740Z', fill(lime)),
    ...[300, 566].map(x => E(x, 690, 34, 24, `fill="${pup.url}" ${edge('#3a0538', 7)}`)),
    P('M182 664H674L648 886Q428 934 208 886Z', `fill="${tub.url}" ${edge('#f4ecff', 7)}`), E(428, 664, 246, 30, stroke('#f4ecff', 12)), P('M218 700L236 860', stroke('#fff', 16) + ' opacity=".7"'),
    drip(250, 682, 22, 90, lime), drip(622, 680, 18, 62, lime),
    P('M262 772Q428 752 594 772L588 852Q428 876 268 852Z', `fill="#ff3d9e" ${edge('#3a0538', 8)}`), T('KIT', {f: ['chango', 400], h: 54, x: 428, y: 842, a: .5}, 'fill="#fffbe8"'),
    '</g>',
    // the mark
    one, drip(236, 236, 16, 64, pink), drip(470, 244, 14, 50, pink), two, G(P(fur, stroke('#d9bd96', 3)), 'clip-path="url(#swB)"'),
    G([P('M-44 2Q0 -40 46 -6Q4 34 -44 2Z', `fill="#fff" ${edge('#3a0538', 8)}`), C(2, -3, 17, 'fill="#8a2ac8"'), E(2, -3, 5, 15, 'fill="#17022a"'), C(-5, -10, 5, 'fill="#fff"'), P('M-48 0Q0 -50 50 -8M36 -24l16 -14M46 -12l20 -6', stroke('#3a0538', 8))], at(272, 322, .95, 6)),
    G([R(-44, -16, 88, 32, `fill="#c9a2ff" ${edge('#3a0538', 6)}`, 15), R(-15, -16, 30, 32, 'fill="#e4d0ff"'), C(-28, 0, 3, 'fill="#3a0538"'), C(28, 0, 3, 'fill="#3a0538"')], at(470, 128, .8, -20)),
    P('M626 404q26 4 28 34', stroke('#8a7a9a', 7)), P('M654 494C610 466 606 428 632 424Q648 422 654 442Q660 422 676 424C702 428 698 466 654 494Z', `fill="#23102c" ${edge('#c9b8e0', 5)}`), P('M640 436l28 28M668 436l-28 28', stroke('#ff3d9e', 9)),
    T('it winks back. usually.', {f: ['pacifico', 400], s: 33, x: 428, y: 964, a: .5}, 'fill="#fff3fa"')])
}}

// ================= PARASITE PICNIC: puffed cream and lime lettering, everything looking at you
const shroom = (x, y, s, cap, r = 0) => G([P('M-9 0Q-13 30 -16 44H16Q12 30 9 0Z', `fill="#f4dcc0" ${edge('#2a0424', 5)}`), P('M-42 6C-40 -40 40 -40 42 6Q0 18 -42 6Z', `fill="${cap}" ${edge('#2a0424', 6)}`), C(-18, -12, 7, 'fill="#fff4dc"'), C(10, -18, 5, 'fill="#fff4dc"'), C(22, -2, 6, 'fill="#fff4dc"')], at(x, y, s, r))
const stalk = (x0, y0, x, y, r, iris) => P(`M${x0} ${y0}Q${(x0 + x) / 2 - 24} ${(y0 + y) / 2} ${x} ${y}`, stroke('#2a0424', r * .78 + 12)) + P(`M${x0} ${y0}Q${(x0 + x) / 2 - 24} ${(y0 + y) / 2} ${x} ${y}`, stroke('#d4277f', r * .78)) + eyeball(x, y, r, iris, 0, 2)
function ppLogo(id, cx, y, wd) {
  const o = {f: ['chango', 400], t: -.015, each: i => ({r: [-7, 4, -3, 6, -5, 3, -4, 5][i % 8], dy: [0, -.05, .02, -.03, .03, 0, -.02, .03][i % 8]})}
  const a = type('Parasite', {...o, w: wd, h: wd * .235, x: cx, y, a: .5, warp: W.arch(18)}), b = type('Picnic', {...o, w: wd * .72, h: wd * .215, x: cx + wd * .04, y: y + wd * .23, a: .5, warp: W.arch(10)})
  const cr = lin(['#fffdf0', '#ffe6c2', '#f2b98e'], [0, 0, 0, 1]), li = lin(['#eaff5a', '#8fd01a'], [0, 0, 0, 1]), ir = rad(['#ffd23c', '#ff6a1f', '#8a1a00'])
  const [c1, one] = gloss(a.d, id + 'a', cr, [['#a8146a', 46], ['#2a0424', 22]], '#fff', 8), [c2, two] = gloss(b.d, id + 'b', li, [['#a8146a', 46], ['#2a0424', 22]], '#f8ffd0', 8)
  const k = wd / 560, E2 = (x, yy, r) => eyeball(cx + x * k, y + yy * k, r * k, ir)
  return {defs: [cr, li, ir, c1, c2], body: shroom(cx - 190 * k, y - 128 * k, 1.1 * k, '#e8366a', -24) + shroom(cx + 150 * k, y - 134 * k, 1.35 * k, '#2fc0b0', 18) + stalk(cx - 110 * k, y - 60 * k, cx - 84 * k, y - 148 * k, 27 * k, ir) + stalk(cx + 60 * k, y - 60 * k, cx + 56 * k, y - 138 * k, 22 * k, ir) + one + two + E2(-236, 92, 23) + E2(252, 84, 19) + E2(-188, 134, 12) + C(cx - 150 * k, y + 22 * k, 8 * k, 'fill="#d4277f"') + C(cx + 120 * k, y - 6 * k, 6 * k, 'fill="#d4277f"') + drip(cx - 26 * k, y + 130 * k, 12 * k, 36 * k, li) + drip(cx + 116 * k, y + 128 * k, 10 * k, 26 * k, li), ir}
}
D['parasite-picnic-pack-comparison'] = {size: [718, 1000], draw(w, h) {
  const bg = rad(['#4a0f48', '#220726', '#0c0210'], [.5, .6, .7]), goo = rad([['#f2ff9a', 0], ['#a8e614', .5], ['#3f7a0a', 1]], [.36, .3, .8]), bag = lin(['#e8388e', '#8a0f5c'], [0, 0, .5, 1]), logo = ppLogo('pp', 359, 238, 560)
  const r = rng(21)
  let spots = ''
  for (let i = 0; i < 16; i++) { const x = r() * w, y = 380 + r() * 560, q = 10 + r() * 22; if (Math.abs(x - 359) < 230) continue; spots += C(x, y, q, 'fill="#5a1458"') + C(x, y, q * .42, 'fill="#ff5aa8" opacity=".7"') }
  const teeth = Array.from({length: 13}, (_, i) => `L${70 + i * 48} ${i % 2 ? 700 : 646}`).join('')
  return svg(w, h, [bg, goo, bag, ...logo.defs], [R(0, 0, w, h, fill(bg)), spots, guilloche(359, 620, 330, {n: 9, k: .16, lines: 10, spread: .3}, stroke('#c4ff3a', 3) + ' opacity=".28"'),
    // one friend, freshly unpacked
    ...[[-1, 176, 600], [1, 542, 600]].map(([s, x, y]) => P(`M${359 + s * 120} 700C${x + s * 120} 700 ${x - s * 20} 520 ${x + s * 46} 510`, stroke('#2a0424', 44)) + P(`M${359 + s * 120} 700C${x + s * 120} 700 ${x - s * 20} 520 ${x + s * 46} 510`, stroke('#d4277f', 28))),
    stalk(300, 560, 244, 444, 42, logo.ir), stalk(420, 560, 488, 456, 36, logo.ir),
    P('M359 456C500 456 560 560 556 660C552 760 470 790 359 790S166 760 162 660C158 560 218 456 359 456Z', `fill="${goo.url}" ${edge('#1c2a04', 10)}`),
    eyeball(359, 556, 66, logo.ir, 0, 6), eyeball(246, 600, 30, logo.ir, 6, 4), eyeball(474, 596, 34, logo.ir, -6, 4),
    P('M268 650Q359 626 450 650Q430 724 359 724T268 650Z', `fill="#3a0630" ${edge('#1c2a04', 8)}`), P('M300 647l14 26l16 -30zM388 643l16 30l14 -26z', 'fill="#fff6dc"'), P('M320 708Q359 676 402 706Q362 728 320 708Z', 'fill="#ff5aa8"'),
    glint(232, 524, 18, 40, 40), ...[[204, 680, 12], [512, 690, 16], [488, 730, 8]].map(([x, y, q]) => C(x, y, q, 'fill="#e8ff6a"')),
    // torn pouch mouth
    P('M70 690' + teeth + 'L648 690L666 890Q359 926 52 890Z', `fill="${bag.url}" ${edge('#2a0424', 10)}`), P('M70 690' + teeth, `${stroke('#ffc2e0', 6)}`),
    shroom(104, 656, 1.2, '#2fc0b0', -22), shroom(620, 650, 1.35, '#ffb02e', 20),
    T('BLIND POUCH', {f: ['chango', 400], w: 440, x: 359, y: 786, a: .5}, `fill="#fff4dc"`), T('KIND OF CUTE. MOSTLY LEGAL.', {f: ['outfit', 800], w: 500, x: 359, y: 836, a: .5}, 'fill="#eaff5a"'), script('one guest in every bag', 232, 878, 19, 'stroke="#ffc2e0"', .13),
    logo.body, P(spark(70, 420, 22) + spark(650, 420, 30) + spark(110, 950, 18), 'fill="#ffc2e0"'), T('WHO IS IN YOURS?', {f: ['chango', 400], w: 400, x: 359, y: 964, a: .5}, 'fill="#ff5aa8"')])
}}
D['parasite-picnic-pack-comparison-blister'] = {size: [718, 1000], draw(w, h) {
  const card = lin(['#c6f21e', '#6cb814'], [0, 0, 0, 1]), jelly = rad([['#ff8fc4', 0], ['#f01872', .45], ['#76003c', 1]], [.38, .25, .85]), amber = rad([['#fff0a0', 0], ['#ffa81f', .55], ['#b83c00', 1]], [.35, .3, .75]), dome = lin([['#ffffff', 0, .45], ['#ffffff', .35, .05], ['#ffffff', 1, .22]], [0, 0, 1, 1]), gem = rad(['#fbffb0', '#a8d414', '#4a6a00']), logo = ppLogo('pb', 359, 268, 540)
  const eyeStalk = (x0, x, y, r) => P(`M${x0} 690Q${x0 - 8} ${(y + 690) / 2} ${x} ${y}`, stroke('#8a3200', r * 1.05)) + P(`M${x0} 690Q${x0 - 8} ${(y + 690) / 2} ${x} ${y}`, stroke('#ff9a1c', r * .8)) + C(x, y, r, `fill="${amber.url}" ${edge('#8a3200', 5)}`) + C(x, y + 2, r * .56, 'fill="#2a0600"') + C(x, y + 2, r * .28, 'fill="#ff6a1f"') + C(x - r * .34, y - r * .38, r * .22, 'fill="#fff"')
  const bubble = 'M359 450C460 450 480 516 540 530C636 552 640 640 620 690C660 760 616 848 530 846Q359 888 188 846C102 848 58 760 98 690C78 640 82 552 178 530C238 516 258 450 359 450Z'
  return svg(w, h, [card, jelly, amber, dome, gem, ...logo.defs], [R(0, 0, w, h, fill(card), 36), R(26, 26, w - 52, h - 52, 'fill="#3a0830"', 26), rays(359, 660, 30, 780, 'fill="#8a1466" opacity=".45"'), R(26, 26, w - 52, h - 52, stroke('#3a0830', 1), 26),
    R(297, 44, 124, 30, `fill="${card.url}"`, 15), C(359, 56, 20, fill(card)),
    E(359, 828, 236, 40, 'fill="#10020c" opacity=".6"'),
    eyeStalk(280, 236, 566, 46), eyeStalk(440, 488, 572, 42), eyeStalk(356, 362, 522, 58),
    P('M150 770C140 700 186 668 224 676C232 630 300 630 320 656C340 632 390 632 408 658C440 628 500 638 506 678C546 668 586 704 570 770C590 828 510 850 476 826C450 862 390 858 366 836C340 862 276 858 252 828C214 850 134 832 150 770Z', `fill="${jelly.url}" ${edge('#4a0024', 9)}`),
    P('M224 678Q196 740 252 826M320 658Q292 740 366 834M408 660Q450 740 476 824M506 680Q540 730 530 790', stroke('#ff6aac', 8) + ' opacity=".8"'),
    E(362, 752, 36, 30, `fill="${gem.url}" ${edge('#4a0024', 6)}`), glint(350, 740, 10, 7), glint(208, 720, 14, 30, 30), glint(458, 692, 9, 22, -20),
    P(bubble, `fill="${dome.url}" ${edge('#ffd6ee', 7)}`), P('M128 700C110 630 130 576 198 560M560 832C610 800 612 760 598 724', stroke('#fff', 14) + ' opacity=".65"'),
    logo.body,
    G([P(star(0, 0, 16, 76, .84), `fill="#eaff5a" ${edge('#2a0424', 6)}`), T('NO', {f: ['chango', 400], w: 50, x: 0, y: -8, a: .5}, 'fill="#3a0830"'), T('FEEDING', {f: ['chango', 400], w: 108, x: 0, y: 24, a: .5}, 'fill="#3a0830"')], at(596, 466, 1, 12)),
    R(52, 884, 614, 76, `fill="${card.url}" ${edge('#2a0424', 6)}`, 38), T('GARDEN GROWERS', {f: ['chango', 400], w: 520, x: 359, y: 935, a: .5}, 'fill="#3a0830"')])
}}

// ================= PHANTOM PICNIC: seventies cream letters, gingham, a ribbon of pearly smoke and a guest you can see through
function phantom(id, c) {
  return {size: [758, 1000], draw(w, h) {
    const bg = lin(c.bg, [0, 0, 0, 1]), iri = lin(['#8ffff0', '#c9a8ff', '#ffb6e6', '#a8d8ff', '#c9a8ff'], [0, 0, 1, .6]), gh = rad([['#ffffff', 0], [c.gh, .7], [c.gh2, 1]], [.4, .3, .8]), moon = rad(['#fffdf0', '#e8e0ff', '#a89ad8'], [.4, .35, .7])
    const ging = (pid, col, s) => `<pattern id="${pid}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="#fff4e8"/><rect width="${s / 2}" height="${s}" fill="${col}" opacity=".55"/><rect width="${s}" height="${s / 2}" fill="${col}" opacity=".55"/></pattern>`
    const a = type('PHANTOM', {f: ['caprasimo', 400], w: 610, h: 118, x: 379, y: 210, a: .5, warp: W.arch(34)}), b = type('PICNIC', {f: ['caprasimo', 400], w: 520, h: 120, x: 379, y: 352, a: .5, warp: W.arch(20)})
    const [c1, one] = gloss(a.d, id + 'a', '#fff3dc', [[c.ink, 36], [c.red, 18], [c.ink, 8]], '#fff', 6), [c2, two] = gloss(b.d, id + 'b', `url(#${id}g)`, [[c.ink, 36], ['#fff3dc', 16]], '#fff', 5)
    const smoke = 'M90 250C20 140 130 70 200 100C250 40 360 50 400 84C460 30 580 60 590 110C700 70 740 180 676 240C740 300 690 400 610 380C580 440 470 420 430 392C380 450 250 430 220 390C130 430 40 360 90 250Z'
    const daisy = (x, y, s) => G([...Array.from({length: 9}, (_, i) => E(0, -22, 10, 22, `fill="#fffaf0" ${edge(c.ink, 3)} transform="rotate(${i * 40})"`)), C(0, 0, 13, `fill="#ffc53d" ${edge(c.ink, 3)}`)], at(x, y, s))
    const cherry = (x, y, s) => G([P('M-22 0Q-6 -50 26 -62M22 6Q14 -34 26 -62', stroke('#2f7a3c', 7)), P('M26 -62Q52 -80 66 -56Q44 -44 26 -62Z', 'fill="#48a850"'), ...[[-22, 8], [24, 14]].map(([a, b]) => C(a, b, 24, `fill="#e3123c" ${edge(c.ink, 5)}`) + C(a - 8, b - 8, 7, 'fill="#fff" opacity=".85"'))], at(x, y, s))
    const bow = G([P('M0 0C-30 -50 -110 -50 -104 -4C-100 34 -40 30 0 0C40 30 100 34 104 -4C110 -50 30 -50 0 0Z', `fill="url(#${id}g)" ${edge(c.ink, 7)}`), P('M-8 8L-58 84L-30 76L-16 96L6 12M8 8L58 84L30 76L16 96L-6 12', `fill="url(#${id}g)" ${edge(c.ink, 6)}`), R(-20, -18, 40, 36, `fill="#e3123c" ${edge(c.ink, 6)}`, 12)], at(379, 392, .92))
    const cup = (x, y, s) => G([E(0, 40, 66, 18, `fill="${c.plate}" ${edge(c.ink, 5)}`), P('M30 -16C66 -24 66 22 26 18', stroke(c.ink, 16)), P('M30 -16C66 -24 66 22 26 18', stroke(c.plate, 7)), P('M-38 -24H38Q36 36 0 38Q-36 36 -38 -24Z', `fill="${c.plate}" ${edge(c.ink, 5)}`), E(0, -24, 38, 10, `fill="${c.tea}" ${edge(c.ink, 4)}`), P('M-8 -44q-14 -18 2 -32q12 -14 0 -30M16 -48q-8 -14 4 -26', stroke('#fff', 5) + ' opacity=".7"'), P(spark(0, 6, 13), `fill="${c.red}"`)], at(x, y, s))
    const bd = c.sky(moon)
    return svg(w, h, [bg, iri, gh, moon, ging(id + 'g', c.red, 30), ging(id + 'f', c.cloth, 76), c1, c2], [R(0, 0, w, h, fill(bg)), bd,
      P('M-10 800Q180 720 379 744Q600 720 768 800V1010H-10Z', `fill="url(#${id}f)" ${edge(c.ink, 8)}`), E(379, 806, 196, 34, `fill="${c.ink}" opacity=".3"`),
      P(smoke, `fill="${iri.url}" opacity=".92" ${edge(c.ink, 9)}`), P('M120 260C80 170 160 120 220 140M600 150C670 140 690 210 640 250M200 370C260 420 340 400 380 378', stroke('#fff', 10) + ' opacity=".75"'), P(smoke, `${stroke(c.ink, 26)} transform="translate(379 240) scale(.82) translate(-379 -240)" opacity="0"`),
      E(379, 248, 300, 148, `fill="${c.ink}"`),
      // the guest
      P('M379 470C478 470 516 552 514 640C512 700 536 740 582 750C560 790 500 788 486 764C480 808 420 824 392 784C376 826 310 818 298 782C262 812 204 790 188 752C236 744 246 700 244 640C242 552 280 470 379 470Z', `fill="${gh.url}" ${edge(c.ink, 9)}`),
      P('M306 480Q276 434 296 414Q330 436 340 472M452 480Q482 434 462 414Q428 436 418 472', `fill="${gh.url}" ${edge(c.ink, 7)}`),
      ...[[318, 586, 30], [440, 586, 30], [379, 540, 19]].map(([x, y, q]) => E(x, y, q, q * 1.18, `fill="${c.ink}"`) + C(x - q * .3, y - q * .4, q * .32, 'fill="#fff"') + C(x + q * .3, y + q * .4, q * .14, 'fill="#fff"')),
      E(282, 632, 26, 15, 'fill="#ff6a9a" opacity=".55"'), E(476, 632, 26, 15, 'fill="#ff6a9a" opacity=".55"'), P('M352 634Q379 668 406 634Z', `fill="${c.ink}" ${edge(c.ink, 8)}`), glint(286, 516, 14, 30, 36),
      cup(379, 724, 1), E(330, 716, 24, 18, `fill="${gh.url}" ${edge(c.ink, 6)}`), E(428, 716, 24, 18, `fill="${gh.url}" ${edge(c.ink, 6)}`),
      cup(132, 790, .9), cup(628, 792, .9),
      daisy(92, 190, 1.1), daisy(668, 372, 1.25), daisy(120, 390, .7), cherry(668, 190, 1), cherry(102, 650, 1.05),
      one, two, bow, P(c.stars, 'fill="#fffdf0"'),
      R(92, 862, 574, 98, `fill="${c.ink}" ${edge('#fff3dc', 6)}`, 49), T(c.line1, {f: ['caprasimo', 400], w: 440, h: c.h1, x: 379, y: 912, a: .5}, 'fill="#fff3dc"'), T(c.line2, {f: ['outfit', 700], w: c.w2, x: 379, y: 944, a: .5, t: .08}, `fill="${c.accent}"`)])
  }}
}
D['phantom-picnic-pouch'] = phantom('ph', {bg: ['#d9c2ff', '#ff9ec4'], ink: '#24102f', red: '#e8264a', cloth: '#8a4ac8', gh: '#f4eeff', gh2: '#b79cf0', plate: '#c8a8ff', tea: '#e8264a', accent: '#ffb6d8', line1: 'Tea for Two', line2: 'ONE OF YOU MAY BE VISIBLE', h1: 34, w2: 390,
  stars: spark(60, 510, 24) + spark(696, 530, 30) + spark(640, 660, 16) + spark(176, 476, 14) + spark(379, 50, 18),
  sky: () => rays(379, 620, 26, 900, 'fill="#fff" opacity=".22"') + halftone(0, 440, 758, 300, 30, (u, v) => .08 + v * .2, 'fill="#fff" opacity=".55"')})
D['phantom-picnic-moonlit'] = phantom('pm', {bg: ['#070b30', '#2a2a80'], ink: '#0a0620', red: '#4a5ae8', cloth: '#35b8b0', gh: '#dcfff4', gh2: '#4fe0c8', plate: '#e8ecff', tea: '#4a5ae8', accent: '#8ffff0', line1: 'Moonlit', line2: 'BEST AFTER BOTH MOONS SET', h1: 48, w2: 400,
  stars: spark(60, 520, 26) + spark(700, 540, 20) + spark(379, 48, 22) + spark(170, 480, 12),
  sky: m => dots(130, 6, 0, 0, 758, 760, 1.2, 4.5, 'fill="#e8f0ff"') + C(560, 560, 150, 'fill="#dcd8ff" opacity=".14"') + C(580, 556, 104, fill(m)) + C(548, 530, 20, 'fill="#c8bce8"') + C(620, 590, 13, 'fill="#c8bce8"') + C(140, 556, 46, 'fill="#ff9ec4"') + E(140, 556, 80, 16, stroke('#ffd6e8', 7) + ' transform="rotate(-18 140 556)"')})

// ================= GHOUL PATROL: drippy white spooks over orange slash lettering, and one bright beam
const spook = (x, y, s, r = 0) => G([P('M-30 28C-32 -20 -24 -40 0 -40S32 -20 30 28L18 18L8 32L-4 18L-16 32Z', `fill="#fff" ${edge('#2a0a4a', 6)}`), E(-10, -12, 5, 8, 'fill="#2a0a4a"'), E(10, -12, 5, 8, 'fill="#2a0a4a"'), E(0, 7, 6, 8, 'fill="#2a0a4a"')], at(x, y, s, r))
D['ghoul-patrol-searchlight'] = {size: [1000, 1000], draw(w, h) {
  const card = lin(['#c8ff1e', '#62c00c'], [0, 0, 0, 1]), sky = lin(['#12032e', '#33106a', '#6a1f8c'], [0, 0, 0, 1]), beam = lin([['#f6ffd0', 0, .95], ['#b8ff2a', .5, .6], ['#b8ff2a', 1, .12]], [1, 1, 0, 0]), org = lin(['#ffd23c', '#ff7a14', '#e0300a'], [0, 0, 0, 1]), steel = lin(['#ff9a2a', '#c83a0a'], [0, 0, 1, 0]), white = lin(['#ffffff', '#d8d0ff'], [0, 0, 0, 1]), iris = rad(['#eaff8a', '#48b014', '#0c3a00'])
  const a = type('GHOUL', {f: ['chango', 400], w: 700, h: 148, x: 500, y: 232, a: .5, warp: W.arch(28), each: i => ({r: [-7, 3, -3, 5, 8][i], dy: [0, -.04, .02, -.02, .02][i]})})
  const b = type('PATROL', {f: ['racing-sans-one', 400], w: 730, h: 140, x: 494, y: 422, a: .5, skew: .06, warp: W.rise(.12)})
  const [c1, one] = gloss(a.d, 'gpA', white, [['#b8ff2a', 56], ['#6a1f9c', 40], ['#1a0430', 18]], '#fff', 8), [c2, two] = gloss(b.d, 'gpB', org, [['#6a1f9c', 40], ['#1a0430', 20]], '#ffe9a0', 7)
  const deck = (x, y, rx) => P(`M${x - 8} ${y}V1000h16V${y}`, 'fill="#1a0838"') + E(x, y + 12, rx, rx * .24, 'fill="#1a0838"') + E(x, y, rx, rx * .24, `fill="#3a1670" ${edge('#9a5ae0', 4)}`) + Array.from({length: 5}, (_, i) => C(x - rx * .7 + i * rx * .35, y + rx * .17 - Math.abs(i - 2) * rx * .025, 5, 'fill="#ffd23c"')).join('')
  const ghoul = 'M250 470C330 466 366 520 356 578C350 628 392 650 420 636C418 690 350 700 320 672C300 716 230 706 222 668C180 700 122 672 128 626C166 634 170 600 164 566C152 500 188 472 250 470Z'
  return svg(w, h, [card, sky, beam, org, steel, white, iris, c1, c2, '<clipPath id="gpW"><rect x="44" y="96" width="912" height="780" rx="40"/></clipPath>'], [R(0, 0, w, h, fill(card), 44), R(428, 30, 144, 34, 'fill="#1a0430"', 17), C(500, 42, 22, 'fill="#1a0430"'),
    G([R(44, 96, 912, 780, fill(sky)), dots(90, 11, 44, 96, 912, 500, 1.2, 4, 'fill="#e8d8ff"'), C(130, 190, 52, 'fill="#ffd9a0"'), C(150, 176, 46, 'fill="#1c0644"'),
      deck(170, 760, 120), deck(430, 800, 96), deck(890, 640, 110),
      P('M700 660L60 560Q150 380 340 380Z', fill(beam)), E(200, 470, 170, 90, 'fill="#eaff8a" opacity=".18" transform="rotate(38 200 470)"'),
      P(ghoul, `fill="#f4ffe8" ${edge('#3a8a0c', 9)}`), E(222, 544, 17, 25, 'fill="#1a0430"'), E(292, 540, 17, 25, 'fill="#1a0430"'), E(258, 602, 22, 28, 'fill="#1a0430"'), C(216, 534, 6, 'fill="#fff"'), C(286, 530, 6, 'fill="#fff"'),
      P('M140 540l-44 -20M146 606l-50 10M376 540l30 -30', stroke('#f4ffe8', 10)),
      // the searchlight itself
      P('M684 760L640 866H712L736 796L764 866H838L790 760Z', `fill="${steel.url}" ${edge('#1a0430', 9)}`), R(618, 850, 244, 42, `fill="#6a1f9c" ${edge('#1a0430', 9)}`, 18),
      G([P('M-20 -96L190 -66Q232 0 190 66L-20 96Z', `fill="${org.url}" ${edge('#1a0430', 10)}`), R(150, -74, 30, 148, 'fill="#6a1f9c"', 8), R(40, -84, 22, 168, 'fill="#6a1f9c"', 8), R(80, -112, 70, 36, `fill="#b8ff2a" ${edge('#1a0430', 8)}`, 12), E(-20, 0, 42, 100, `fill="#f8ffe0" ${edge('#1a0430', 12)}`), E(-20, 0, 24, 72, 'fill="#d8ff5a"'), E(-30, -30, 9, 24, 'fill="#fff"'), P('M0 -66L140 -48', stroke('#ffe9a0', 13))], 'transform="translate(726 686) rotate(30) scale(1.08)"'),
      C(752, 700, 30, `fill="#b8ff2a" ${edge('#1a0430', 9)}`), C(752, 700, 9, 'fill="#1a0430"'),
      P('M80 96L240 96L44 380V150Z', 'fill="#fff" opacity=".1"')], 'clip-path="url(#gpW)"'),
    R(44, 96, 912, 780, stroke('#1a0430', 14), 40),
    one, ...[[214, 250, 17, 36], [392, 238, 13, 28], [790, 252, 15, 36]].map(([x, y, q, l]) => drip(x, y, q, l, '#b8ff2a')), two,
    eyeball(type('PATR', {f: ['racing-sans-one', 400], s: 1}).w * 0 + 682, 376, 28, iris, -4, 4),
    spook(104, 250, 1.15, -14), spook(900, 222, 1.3, 16),
    R(206, 900, 588, 72, `fill="#1a0430"`, 36), T('NIGHT SWEEP', {f: ['bowlby-one', 400], w: 500, x: 500, y: 952, a: .5, t: .1}, 'fill="#c8ff1e"'), script('boo', 76, 950, 30, 'stroke="#1a0430"', .16), ringcode(898, 936, 36, 12, '#1a0430')])
}}
