import * as K from '../kit.mjs'
const {T, type, W, lin, rad, P, C, E, R, G, line, curve, star, spark, rays, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const f0 = v => +v.toFixed(1)
/** Fitted, centred lettering: y is the top of the letters, h their height, never wider than w. */
const fit = (text, f, x, y, w, h, o = {}) => { const a = type(text, {f, h, ...o, warp: undefined}); const size = a.w > w ? {w, h} : {h}; const b = type(text, {f, ...size, ...o, warp: undefined}); return type(text, {f, x, y: y - b.y0, a: .5, ...size, ...o}).d }
const F = (d, fill, more = '') => P(d, `fill="${fill}" ${more}`)
const S = (d, col, sw, more = '') => P(d, `fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${more}`)
const outlined = (d, fill, col, sw) => S(d, col, sw) + F(d, fill)
const tf = (inside, t) => G(inside, `transform="${t}"`)

// ---- WILDCELL: a clean lab of fruit; a living cell is the mark, a split pod the hero
D['night-wildcell-brightseed'] = {size: [703, 1000], draw(w, h) {
  const bg = lin(['#ffd42a', '#ffab12', '#f4640f']), juice = lin(['#fff07a', '#ff9d00']), rind = lin(['#ffc533', '#e86a00', '#a83200'], [0, 0, 1, 1]), ruby = rad([['#ff8aa0', 0], ['#e0103f', .45], ['#6d0020', 1]], [.35, .3, .75])
  const gem = (x, y, s, r) => tf([F('M0 -1C.62 -.75 .8 .2 .42 .72Q0 1.1 -.42 .72C-.8 .2 -.62 -.75 0 -1Z', ruby.url), F('M-.3 -.5Q-.55 -.1 -.38 .3Q-.3 -.15 -.05 -.55Z', '#ffd5dc'), C(.2, .5, .1, 'fill="#ff9cb0"')], `translate(${x} ${y}) rotate(${r}) scale(${s})`)
  const half = (m) => tf([F('M-30 -165C-150 -150 -225 -20 -190 80C-160 165 -80 175 -22 165C-55 60 -62 -60 -30 -165Z', rind.url, 'stroke="#7a1f00" stroke-width="7"'),
    F('M-37 -140C-98 -75 -105 60 -42 140C-70 45 -70 -55 -37 -140Z', '#fff0b0'), F('M-44 -128C-90 -66 -96 45 -48 125C-72 40 -72 -50 -44 -128Z', '#8c0b2a'),
    ...[[-66, -66, 17, -20], [-78, -22, 20, 8], [-78, 26, 19, -10], [-65, 70, 17, 24]].map(g => gem(...g)),
    ...[[-135, -60, 13], [-160, 10, 17], [-135, 75, 11], [-112, -105, 8], [-120, 25, 8], [-90, 125, 10], [-155, -35, 7]].map(([x, y, r]) => C(x, y, r, 'fill="#b84400"') + C(x + 2, y + 3, r * .7, 'fill="#ffb52a"')),
    S('M-60 -148C-135 -120 -190 -45 -178 40', '#ffe58a', 9)], m)
  const q = rng(5), drops = []
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + q() * .15, r = 255 + q() * 45, s = 5 + q() * 12; const x = 352 + Math.sin(a) * r * 1.02, y = 540 - Math.cos(a) * r * .8; if (x > 30 && x < 673) drops.push(tf(F('M0 -2.2Q1 -.4 1 .1A1 1 0 1 1 -1 .1Q-1 -.4 0 -2.2Z', '#fff3a0'), `translate(${f0(x)} ${f0(y)}) rotate(${f0(a * 57.3 + 180)}) scale(${f0(s)})`)) }
  const ring = Array.from({length: 40}, (_, i) => { const a = i / 40 * 6.283, r = 232 * (1 + (i % 2 ? .09 : -.04) + (i % 5 === 0 ? .1 : 0)); return [352 + Math.sin(a) * r, 540 - Math.cos(a) * r * .82] })
  // the cell
  const cell = tf([C(0, 0, 34, 'fill="#8c0b2a"'), C(0, 0, 25, 'fill="none" stroke="#ffd42a" stroke-width="5"'), C(-7, -5, 9, 'fill="#ffd42a"'), C(10, 8, 5, 'fill="#ffd42a"'), C(9, -12, 3.5, 'fill="#ffd42a"'), C(-10, 12, 3.5, 'fill="#ffd42a"')], 'translate(180 95)')
  return svg(w, h, [bg, juice, rind, ruby], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 250, w, 600, 22, (u, v) => .34 * Math.max(0, 1 - Math.hypot(u - .5, v - .48) * 1.7), 'fill="#fff3a0"'),
    cell, F(fit('WILDCELL', ['outfit', 900], 405, 73, 330, 46), '#5c0518'),
    F(fit('BRIGHTSEED', ['dela-gothic-one', 400], 352, 160, 610, 88, {warp: W.arch(26)}), '#5c0518'),
    F(curve(ring, true, .9), juice.url), C(352, 540, 170, 'fill="#fff6c4"'), ...drops,
    E(352, 545, 70, 150, 'fill="#ffd42a"'), half('translate(312 560) rotate(-19) scale(1.14)'), half('translate(392 560) rotate(19) scale(-1.14 1.14)'),
    gem(350, 380, 46, 12), gem(318, 468, 30, -28), gem(385, 505, 36, 26), gem(345, 585, 27, -8), gem(362, 668, 22, 15), gem(298, 350, 18, -40), gem(415, 395, 22, 40),
    F(`M0 800Q352 750 ${w} 800V${h}H0Z`, '#b80c34'), S(`M0 790Q352 740 ${w} 790`, '#fff6c4', 8),
    F(fit('DROPS', ['dela-gothic-one', 400], 352, 812, 460, 80), '#fff6c4'),
    F(fit('tart enough to wake the dead seed', ['outfit', 600], 352, 915, 500, 24), '#ffd42a'),
    script('brightseed by wildcell', 214, 963, 17, 'stroke="#ffb0a0"')])
}}

// ---- ICESPORE: cold, quiet, faintly fungal; a heaped slush that grows things
const spored = (x, y, s, rot, cap, stem) => tf([F('M-.16 .9Q-.05 .3 -.14 -.1H.14Q.05 .3 .2 .9Z', stem), F('M-.75 0C-.7 -.95 .7 -.95 .75 0Q.4 -.18 0 -.12Q-.4 -.18 -.75 0Z', cap), C(-.3, -.42, .1, 'fill="#fff" opacity=".8"'), C(.18, -.55, .07, 'fill="#fff" opacity=".8"'), C(.38, -.3, .06, 'fill="#fff" opacity=".8"')], `translate(${x} ${y}) rotate(${rot}) scale(${s})`)
D['night-icespore-nectar'] = {size: [767, 1000], draw(w, h) {
  const bg = lin(['#140a3c', '#2b1374', '#4b1d9c']), ice = lin(['#f2ffff', '#69ecff', '#4a8bff', '#a04dff']), cup = lin(['#f4fbff', '#bfe7ff'])
  const q = rng(11), cx = 383
  const mound = curve([[150, 672], [140, 590], [185, 525], [215, 530], [225, 440], [295, 405], [320, 345], [385, 300], [445, 355], [480, 345], [515, 430], [570, 455], [560, 525], [625, 575], [620, 672], [383, 700]], true, .8)
  const shards = []
  for (let i = 0; i < 90; i++) { const x = 190 + q() * 390, y = 390 + q() * 270; if (Math.abs(x - cx) < (y - 300) * .72) shards.push(F(K.ngon(x, y, 4 + (i % 3), 6 + q() * 16, q() * 6), ['#fff', '#c5fbff', '#56d6ff', '#7c6cff'][i % 4], `opacity=".${5 + (i % 4)}"`)) }
  const drop = `M110 50C135 90 165 108 165 140A55 55 0 0 1 55 140C55 108 85 90 110 50Z`
  return svg(w, h, [bg, ice, cup], [R(0, 0, w, h, `fill="${bg.url}"`), dots(130, 3, 0, 0, w, h, 1.5, 6, 'fill="#9ff6ff" opacity=".55"'),
    tf([F(drop, ice.url), spored(110, 143, 36, 0, '#2b1374', '#2b1374'), spored(82, 164, 18, -20, '#2b1374', '#2b1374'), spored(140, 164, 18, 20, '#2b1374', '#2b1374')], 'translate(273 -12)'),
    F(fit('ICESPORE', ['syncopate', 700], cx, 208, 480, 52), '#eaffff'),
    spored(218, 490, 62, -34, '#ff5fc8', '#ffd3f1'), spored(553, 488, 70, 30, '#ff5fc8', '#ffd3f1'), spored(575, 560, 38, 55, '#c0ff4d', '#efffd0'),
    F(mound, ice.url), ...shards, S('M222 540Q250 460 310 430Q325 375 380 335', '#fff', 14, 'opacity=".85"'), S('M190 620Q215 570 260 560M430 420Q470 440 480 490', '#fff', 10, 'opacity=".7"'),
    spored(385, 318, 46, 8, '#c0ff4d', '#efffd0'), F(spark(250, 360, 34), '#fff'), F(spark(545, 380, 22), '#fff'), F(spark(470, 570, 18), '#fff'),
    F('M118 650Q140 642 170 660Q180 735 205 737Q228 735 228 690Q262 665 300 682Q310 800 335 802Q362 800 362 690Q420 668 480 685Q486 745 510 746Q536 745 536 680Q585 660 649 650L600 1000H167Z', '#4be4ff'),
    F('M112 640H655V668Q383 700 112 668Z', cup.url), 
    F('M140 678Q383 712 627 678L612 790Q383 825 155 790Z', '#140a3c', 'opacity=".94"'),
    F(fit('SLUSH', ['bungee', 400], cx, 705, 440, 80), '#c0ff4d'),
    F('M175 850H592L577 930H190Z', '#140a3c'), F(fit('BRAIN FREEZE, NOW BLOOMING', ['space-grotesk', 700], cx, 870, 370, 22), '#eaffff'),
    script('keep it cold keep it alive', 215, 915, 15, 'stroke="#69ecff"'), R(0, 958, w, 42, 'fill="#c0ff4d"')])
}}

// ---- MOONMILK: a night sky bottle; the cup pours into a crescent, as the mark does
const moon = (x, y, r, col, rot = 0) => tf(F('M.35 -.94A1 1 0 1 0 .96 .28A.8 .8 0 1 1 .35 -.94Z', col), `translate(${x} ${y}) rotate(${rot}) scale(${r})`)
D['night-moonmilk-night-shakes'] = {size: [378, 1000], draw(w, h) {
  const sky = lin(['#090b26', '#171b4a', '#3a1f66']), milk = lin(['#ffffff', '#fff0cc', '#ffd98a'], [0, 0, 1, 1]), q = rng(8)
  const halo = rad([['#fff3c0', 0, .95], ['#b98cff', .55, .55], ['#b98cff', 1, 0]])
  const stars = Array.from({length: 24}, (_, i) => F(spark(15 + q() * 350, 30 + q() * 900, 4 + q() * (i % 5 ? 7 : 18)), '#fff6d8', `opacity="${f0(.5 + q() * .5)}"`))
  const glass = 'M62 505H316L282 868Q189 894 96 868Z'
  const name = (t, y) => { const d = fit(t, ['gloock', 400], 189, y, 250, 104); return S(d, '#7a4fd0', 16, 'opacity=".55"') + F(d, '#fffdf4') }
  return svg(w, h, [sky, milk, halo], [R(0, 0, w, h, `fill="${sky.url}"`), E(189, 600, 260, 380, `fill="${halo.url}"`), ...stars,
    name('MOON', 40), name('MILK', 160),
    R(62, 286, 254, 58, 'fill="#ff9d8a"', 29), F(fit('NIGHT SHAKE', ['outfit', 900], 189, 300, 220, 30), '#14163c'),
    S('M240 540L292 372L340 356', '#ff9d8a', 28), S('M246 521L251 505M261 472L266 456M276 424L281 408', '#14163c', 28),
    F(glass, milk.url), F('M62 505H316L305 625C268 658 250 586 205 622C165 668 130 590 73 632Z', '#d9556e'),
    S('M92 540L118 840', '#fff', 16), S(glass, '#cfe0ff', 9),
    moon(205, 742, 75, '#1c1f52', 20), F(spark(150, 700, 25), '#1c1f52'), F(spark(240, 808, 13), '#1c1f52'),
    F('M50 512C25 455 70 425 106 441C90 390 134 362 176 381C170 335 214 362 252 352C240 385 290 397 278 436C322 436 350 480 326 508C356 540 322 577 282 562C248 595 208 562 185 578C150 596 130 562 100 578C62 590 30 550 50 512Z', milk.url, 'stroke="#14163c" stroke-width="7"'),
    S('M98 520Q165 552 270 496M140 462Q200 482 275 430', '#d9a86a', 12),
    moon(98, 405, 55, '#ffc93a', -30), F(spark(52, 372, 17), '#ffc93a'),
    R(40, 908, 298, 56, 'fill="#14163c"', 28), F(fit('for the wide awake', ['instrument-serif', 400, 'italic'], 189, 918, 250, 36), '#fff0cc')])
}}

// ---- NUTRICOVEN EMBERCUP: an old apothecary tin, copper on dark cocoa
D['night-nutricoven-embercup'] = {size: [667, 1000], draw(w, h) {
  const bg = rad(['#7a2a12', '#3d160e', '#200b08'], [.5, .6, .7]), cop = lin(['#ffd9a8', '#e8833a', '#a84618'], [0, 0, .3, 1]), pot = rad(['#ffb257', '#d8481a', '#5a140a'], [.35, .35, .8]), glow = rad([['#ffb040', 0, .85], ['#ff6010', 1, 0]])
  const curl = 'M62 700C40 590 120 560 125 615C128 650 90 650 92 625M62 700C62 790 130 790 135 750C138 722 105 718 102 740M62 700V420C62 370 120 350 128 390C132 415 105 425 98 405'
  const flame = (x, y, s, r) => tf([F('M0 -1.6C.2 -.9 .9 -.5 .7 .25C.6 .8 -.6 .8 -.7 .25C-.8 -.3 -.3 -.35 -.35 -.8C-.05 -.6 .05 -.4 .05 -.2C.3 -.5 .2 -1 0 -1.6Z', '#ff8a1e'), F('M0 -.55C.5 -.1 .45 .5 0 .55C-.45 .5 -.45 0 0 -.55Z', '#ffe08a')], `translate(${x} ${y}) rotate(${r}) scale(${s})`)
  return svg(w, h, [bg, cop, pot, glow], [R(0, 0, w, h, `fill="${bg.url}"`), R(22, 22, 623, 956, 'fill="none" stroke="#c9702f" stroke-width="7"', 26), R(36, 36, 595, 928, 'fill="none" stroke="#c9702f" stroke-width="3"', 18),
    F(fit('NUTRICOVEN', ['cormorant-garamond', 700], 333, 72, 340, 34, {t: .14}), '#ffc98a'), F(spark(115, 90, 16), '#ffc98a'), F(spark(552, 90, 16), '#ffc98a'),
    F(fit('EMBERCUP', ['fraunces', 900], 333, 150, 550, 105, {warp: W.arch(38)}), cop.url),
    S(curl, '#c9702f', 6), tf(S(curl, '#c9702f', 6), 'translate(667 0) scale(-1 1)'),
    E(333, 640, 260, 230, `fill="${glow.url}"`),
    S('M290 500C240 440 350 420 300 340M340 495C300 420 410 400 345 310M385 500C350 450 440 420 395 360', '#ffd9a8', 13, 'opacity=".9"'),
    // cup
    F('M455 565C560 540 565 680 450 690L444 660C515 660 520 585 450 600Z', cop.url),
    F('M190 545H478C485 680 430 745 334 748C238 745 183 680 190 545Z', pot.url), E(334, 545, 146, 34, `fill="${cop.url}"`), E(334, 547, 124, 23, 'fill="#3a0f08"'), S('M250 548Q300 532 345 549T420 545', '#c65a2a', 7),
    S('M215 590Q225 685 285 718', '#ffd9a8', 12, 'opacity=".75"'), S('M196 620Q334 660 474 620', '#ffd9a8', 5),
    F(star(334, 668, 8, 34, .4), '#ffd9a8'),
    flame(250, 782, 38, -28), flame(334, 790, 48, 0), flame(418, 782, 38, 28),
    F(fit('COCOA', ['fraunces', 900], 333, 840, 340, 66, {t: .08}), '#ffe3bd'),
    F(fit('stir toward the fire, never away', ['cormorant-garamond', 700, 'italic'], 333, 930, 440, 26), '#e8a064')])
}}

// ---- PETALWHIP: the whole jar is mousse; three white fronds and a fat soft script
D['night-petalfast-kiosk'] = {size: [958, 1000], draw(w, h) {
  const bg = rad(['#8c1157', '#560a45', '#2a0428'], [.5, .32, .75]), cream = lin([['#ffffff', 0], ['#ffc2da', .25], ['#ff4f93', .7], ['#b30f5c', 1]], [.2, 0, .75, 1]), q = rng(21)
  const leaf = (x, y, len, wid, rot) => tf([F(`M0 0C${wid} ${len * .2} ${wid} ${len * .7} 0 ${len}C${-wid} ${len * .7} ${-wid} ${len * .2} 0 0Z`, '#d9ff5a', 'stroke="#2a0428" stroke-width="10"'), F(`M0 0C${wid} ${len * .2} ${wid} ${len * .7} 0 ${len}Z`, '#8ccf1f'), S(`M0 ${len * .1}V${len * .92}` + [.28, .45, .62].map(v => `M0 ${len * (v + .12)}Q${wid * .25} ${len * (v + .08)} ${wid * .5} ${len * (v - .04)}M0 ${len * (v + .12)}Q${-wid * .25} ${len * (v + .08)} ${-wid * .5} ${len * (v - .04)}`).join(''), '#2a0428', 7)], `translate(${x} ${y}) rotate(${rot})`)
  const tier = (y, rx, th, lean) => { const d = `M${479 - rx} ${y}C${479 - rx - 30} ${y - th} ${479 - rx * .3} ${y - th * 1.4} ${479 + lean} ${y - th * 1.15}C${479 + rx * .8} ${y - th * 1.1} ${479 + rx + 40} ${y - th * .35} ${479 + rx} ${y}C${479 + rx * .4} ${y + th * .55} ${479 - rx * .5} ${y + th * .5} ${479 - rx} ${y}Z`
    return tf(F(d, '#1c0220', 'opacity=".55"'), 'translate(6 20)') + F(d, cream.url) + F(`M${479 + rx} ${y}C${479 + rx * .4} ${y + th * .55} ${479 - rx * .5} ${y + th * .5} ${479 - rx} ${y}C${479 - rx * .3} ${y + th * .15} ${479 + rx * .5} ${y + th * .15} ${479 + rx * .8} ${y - th * .55}Q${479 + rx + 25} ${y - th * .3} ${479 + rx} ${y}Z`, '#8a0848') + S(`M${479 - rx * .78} ${y - th * .42}Q${479 - rx * .6} ${y - th * .95} ${479 - rx * .1} ${y - th * .98}`, '#fff', 17) }
  const name = fit('Petalwhip', ['shrikhand', 400], 479, 615, 590, 155, {warp: W.arch(30)})
  return svg(w, h, [bg, cream], [R(0, 0, w, h, `fill="${bg.url}"`), rays(479, 300, 18, 850, 'fill="#ff4f93" opacity=".16"'), dots(60, 2, 0, 0, w, 700, 3, 13, 'fill="#ff8fc0" opacity=".55"'),
    tier(430, 260, 95, -20), tier(340, 192, 86, 30), tier(260, 126, 82, -10), F('M430 190C430 130 500 130 525 55C595 120 560 190 500 205Z', cream.url), S('M462 170Q505 150 522 95', '#fff', 13),
    leaf(479, 400, 200, 80, 0), leaf(462, 395, 220, 70, 58), leaf(496, 395, 220, 70, -58),
    tf(F(name, '#d9ff5a'), 'translate(9 14)'), outlined(name, '#fff7fb', '#2a0428', 14),
    F(fit('MOUSSE', ['outfit', 900], 479, 835, 440, 70, {t: .2}), '#d9ff5a'),
    F(fit('fold gently. eat wildly.', ['fraunces', 600, 'italic'], 479, 932, 440, 30), '#ffc2da')])
}}

// ---- RARE CANDY: a fortune-teller's sweet; one eyed bonbon on an orange swirl
D['express-spark'] = {size: [777, 1000], draw(w, h) {
  const bg = rad(['#ffd25a', '#ff7a1c', '#c6240c'], [.5, .46, .72]), ball = rad(['#ffb347', '#ee3d12', '#7d0e08'], [.35, .3, .8]), wr = lin(['#ff8a2a', '#d61f16'])
  const cx = 388, cy = 455
  const swirl = Array.from({length: 18}, (_, i) => { const a = i / 18 * 6.283, p = (r, o) => `${f0(cx + Math.sin(a + o) * r)} ${f0(cy - Math.cos(a + o) * r)}`; return `M${cx} ${cy}Q${p(360, -.35)} ${p(760, .1)}L${p(760, .27)}Q${p(360, -.15)} ${cx} ${cy}Z` }).join('')
  const poly6 = (r, o) => K.ngon(cx, cy, 6, r, o)
  const wing = m => tf([F('M110 -20C150 -40 175 -105 235 -100C215 -70 265 -55 240 -25C270 0 240 25 260 55C225 60 230 95 215 108C175 90 155 40 110 22Z', wr.url, 'stroke="#6b0b06" stroke-width="8"'), S('M135 -8L215 -70M140 2L232 2M135 10L215 72', '#ffd25a', 9)], m)
  const flame = 'M0 0C-55 -30 -45 -80 -12 -105C-20 -70 0 -70 5 -82C-5 -120 10 -150 35 -165C25 -120 70 -90 52 -45C45 -15 25 -2 0 0Z'
  return svg(w, h, [bg, ball, wr], [R(0, 0, w, h, `fill="${bg.url}"`), F(swirl, '#fff0a8', 'opacity=".3"'),
    S(poly6(235, 0) + poly6(235, .524) + poly6(175, 0), '#fff1b8', 5), C(cx, cy, 235, 'fill="none" stroke="#fff1b8" stroke-width="4"'),
    F(fit('RARE CANDY', ['limelight', 400], cx, 60, 440, 48), '#560704'),
    F(spark(115, 175, 30), '#fff6c8'), F(spark(665, 205, 22), '#fff6c8'), F(spark(110, 620, 20), '#fff6c8'), F(spark(670, 600, 30), '#fff6c8'),
    tf([F(flame, '#d61f16'), tf(F(flame, '#ffe066'), 'scale(.5)')], `translate(${cx - 4} ${cy - 120})`), tf([F(flame, '#d61f16'), tf(F(flame, '#ffe066'), 'scale(.5)')], `translate(${cx + 4} ${cy + 120}) rotate(180)`),
    wing(`translate(${cx} ${cy})`), wing(`translate(${cx} ${cy}) scale(-1 1)`),
    C(cx, cy, 130, `fill="${ball.url}" stroke="#6b0b06" stroke-width="9"`),
    F(`M${cx - 98} ${cy}Q${cx} ${cy - 108} ${cx + 98} ${cy}Q${cx} ${cy + 108} ${cx - 98} ${cy}Z`, '#fff3c0'), C(cx, cy, 45, 'fill="#1fb6a6"'), ...[[-13, -8], [15, -6], [0, 17]].map(([a, b]) => C(cx + a, cy + b, 12, 'fill="#3a0504"') + C(cx + a - 4, cy + b - 4, 4, 'fill="#fff"')),
    S(`M${cx - 75} ${cy - 75}Q${cx - 35} ${cy - 112} ${cx + 15} ${cy - 110}`, '#ffe3b0', 13),
    ...[['SPARK', 700, 30], ['TWIST', 822, -30]].map(([t, y, k]) => { const d = fit(t, ['caprasimo', 400], cx, y - 12, 460, 102, {warp: W.bulge(10)}); return tf(F(d, '#560704'), 'translate(6 9)') + outlined(d, '#fff3c0', '#560704', 14) })])
}}

// ---- ZOOMCHEWS: all speed; the name runs up the tube leaning into the wind
D['express-zoom'] = {size: [438, 1000], draw(w, h) {
  const bg = lin(['#4a067e', '#8a12c4', '#c0139f']), q = rng(4)
  const speed = Array.from({length: 40}, (_, i) => { const x = q() * 438, y = q() * 900, l = 60 + q() * 150; return F(`M${f0(x)} ${f0(y)}l${f0(l * .28)} ${f0(-l)}l${f0(3 + q() * 7)} 0Z`, i % 3 ? '#d9ff3d' : '#fff', 'opacity=".65"') })
  const chew = (x, y, r, col, dark, rot) => tf([E(0, 9, r, r * .78, `fill="${dark}"`), E(0, -4, r, r * .76, `fill="${col}"`), S(Array.from({length: 1}, () => line(Array.from({length: 70}, (_, i) => { const a = i / 69 * 15, p = r * .76 * i / 69; return [Math.cos(a) * p, -4 + Math.sin(a) * p * .76] }))).join(''), '#fff', r * .12, 'opacity=".85"')], `translate(${x} ${y}) rotate(${rot})`)
  const word = (t, y, cap, fill) => { const o = {skew: .2, warp: W.rise(.12)}; const d = fit(t, ['anton', 400], 219, y, 262, cap, o); return [16, 12, 8, 4].map(k => tf(S(d, '#24003f', 12) + F(d, '#24003f'), `translate(${-k} ${k})`)).join('') + outlined(d, fill, '#24003f', 10) }
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), ...speed,
    chew(150, 150, 70, '#ff3fa0', '#9c0f60', -18), chew(292, 100, 55, '#c6ff2e', '#5d9400', 15), chew(290, 215, 40, '#fff0ff', '#a96cc0', -5),
    word('ZOOM', 300, 205, '#fff'), word('CHEWS', 560, 170, '#d9ff3d'),
    chew(180, 835, 80, '#c6ff2e', '#5d9400', 12), chew(312, 775, 42, '#ff3fa0', '#9c0f60', -20), F(spark(90, 750, 28), '#fff'), F(spark(350, 870, 20), '#fff'),
    F('M0 922L438 902V1000H0Z', '#d9ff3d'), F(fit('CHEW FAST. ARRIVE EARLY.', ['racing-sans-one', 400], 219, 930, 270, 24), '#3b0565')])
}}

// ---- BLUEBELLION: one family; the curl-handled spoon and star, condensed navy caps, a rolling wave
const spoonMark = (x, y, s, col, back) => tf([C(0, 0, 100, `fill="${back}"`), S('M-22 20Q35 -25 42 -55C50 -90 0 -90 14 -58', col, 14), tf(E(0, 0, 36, 25, `fill="${col}"`) + E(-9, -7, 12, 7, `fill="${back}"`), 'translate(-35 36) rotate(-35)'), F(star(42, 40, 5, 28, .48), '#ffc93a')], `translate(${x} ${y}) scale(${s})`)
const wave = (x, y, s, col) => tf([S('M-170 8C-110 -22 -70 26 0 8C55 -6 70 -45 40 -46C12 -46 20 -12 48 -20', col, 12), S('M-130 34C-75 12 -40 48 30 30C85 15 120 -5 170 6', col, 8)], `translate(${x} ${y}) scale(${s})`)
const crystal = (x, y, r, rot, i) => { const c = ['#3a3fb4', '#5866d8', '#272a7c', '#8fa2f5'][i % 4]; return tf([F('M0 -1L.85 -.3L.6 .7L-.5 .85L-.9 -.15Z', c), F('M0 -1L.1 -.1L-.9 -.15Z', '#cbd6ff', 'opacity=".75"'), F('M.1 -.1L.6 .7L-.5 .85Z', '#171a58', 'opacity=".5"')], `translate(${f0(x)} ${f0(y)}) rotate(${f0(rot)}) scale(${f0(r)})`) }
D['spoon-bluebellion'] = {size: [667, 1000], draw(w, h) {
  const bg = lin(['#11143f', '#232878', '#3b2a8c']), jam = rad(['#8a5cf0', '#3b1d86', '#140a38'], [.35, .3, .8]), wood = lin(['#f0c078', '#a8672c'])
  const berry = (x, y, r) => [...[0, 2.09, 4.19].map(a => C(x + Math.sin(a) * r * .5, y - Math.cos(a) * r * .5, r * .68, `fill="${jam.url}"`)), F(star(x, y, 3, r * .34, .25), '#cbd6ff'), E(x - r * .35, y - r * .65, r * .22, r * .12, 'fill="#fff" opacity=".8"')].join('')
  return svg(w, h, [bg, jam, wood], [R(0, 0, w, h, `fill="${bg.url}"`), dots(60, 12, 0, 0, w, 500, 1.5, 5, 'fill="#cbd6ff" opacity=".7"'),
    spoonMark(333, 120, .8, '#2a2d7c', '#c2daf5'),
    F(fit('BLUEBELLION', ['big-shoulders-display', 900], 333, 225, 425, 82), '#f4f7ff'),
    F('M0 560C90 520 130 590 220 555C300 525 370 600 470 550C545 515 600 570 667 540V760H0Z', '#5a2fc0'),
    // spoon
    S('M420 510L620 330', wood.url, 34), E(305, 560, 165, 82, `fill="${wood.url}" transform="rotate(-18 305 560)"`),
    F('M160 590C145 520 215 500 235 455C270 405 345 420 365 445C420 430 470 460 455 515C440 585 360 615 300 625C230 640 170 635 160 590Z', jam.url),
    S('M205 545Q235 470 320 450', '#c9b3ff', 16, 'opacity=".9"'), S('M250 590Q350 600 420 520', '#1a0b48', 14), F('M205 615Q212 665 225 680Q245 695 250 668Q245 640 262 625Z', jam.url), C(233, 718, 13, `fill="${jam.url}"`),
    berry(150, 410, 48), berry(500, 640, 56), berry(132, 665, 34), F(spark(490, 340, 26), '#fff'),
    F('M0 735Q333 700 667 735V1000H0Z', '#c2daf5'),
    F(fit('NIGHT JAM', ['big-shoulders-display', 900], 333, 768, 410, 92), '#252878'),
    wave(333, 906, .72, '#3a3fb4'),
    F(fit('spread the uprising', ['outfit', 700], 333, 938, 330, 24), '#252878')])
}}
D['spoon-bluebellion-sugar'] = {size: [703, 1000], draw(w, h) {
  const bg = lin(['#e8f3ff', '#c2daf5', '#8eb4ea']), wood = lin(['#f3c982', '#a8672c']), q = rng(31), heap = []
  for (let i = 0; i < 120; i++) { const u = q() * 2 - 1, v = q(); heap.push([350 + u * 165, 600 - v * 165 * (1 - u * u) + q() * 25, 14 + q() * 20, q() * 360, i]) }
  heap.sort((a, b) => a[1] - b[1])
  const rain = Array.from({length: 34}, (_, i) => crystal(60 + q() * 583, 345 + q() * 160, 5 + q() * 13, q() * 360, i))
  return svg(w, h, [bg, wood], [R(0, 0, w, h, `fill="${bg.url}"`),
    spoonMark(351, 120, .8, '#c2daf5', '#2a2d7c'),
    F(fit('BLUEBELLION', ['big-shoulders-display', 900], 351, 225, 560, 92), '#252878'),
    F('M40 440C20 370 110 340 150 370C170 310 280 300 320 350C370 290 490 310 500 375C560 340 660 370 660 440C600 480 100 480 40 440Z', '#6f86d0'),
    ...rain, F('M190 440L135 540H178L140 650L245 510H200L245 440Z', '#ffc93a'), F('M545 440L505 510H538L510 590L595 485H555L590 440Z', '#ffc93a'),
    S('M480 640L650 530', wood.url, 36), E(345, 620, 215, 78, `fill="${wood.url}" transform="rotate(-7 345 620)"`), E(346, 605, 185, 48, `fill="#7a4518" transform="rotate(-7 346 605)"`),
    ...heap.map(c => crystal(...c)), F(spark(300, 450, 34), '#fff'), F(spark(420, 540, 18), '#fff'),
    F('M0 720Q351 685 703 720V1000H0Z', '#252878'),
    F(fit('STORM SUGAR', ['big-shoulders-display', 900], 351, 752, 570, 100), '#f4f7ff'),
    wave(351, 901, .72, '#8fa2f5'),
    F(fit('crunches like small thunder', ['outfit', 700], 351, 935, 420, 25), '#c2daf5')])
}}

// ---- CITRALORE: cut paper; a teal fruit wheel inside one unbroken loop of peel
D['spoon-citralore'] = {size: [650, 1000], draw(w, h) {
  const peel = lin(['#ffb61e', '#f07d0a']), q = rng(17), cx = 325, cy = 420
  const torn = (y, col) => F(line([[0, y], ...Array.from({length: 40}, (_, i) => [i * 17, y + (q() - .5) * 18]), [650, y]]) + 'L650 1000L0 1000Z', col)
  const wheel = [C(cx, cy, 150, 'fill="#fff3dc"'), C(cx, cy, 130, 'fill="#1ea3a0"'), ...Array.from({length: 10}, (_, i) => { const a = i * .628; return S(`M${cx} ${cy}L${f0(cx + Math.sin(a) * 132)} ${f0(cy - Math.cos(a) * 132)}`, '#fff3dc', 10) + tf(E(0, -82, 9, 24, 'fill="#8fe0d4"'), `translate(${cx} ${cy}) rotate(${i * 36 + 18})`) }), C(cx, cy, 20, 'fill="#fff3dc"')]
  // the peel: one spiral ribbon round the wheel
  const sp = Array.from({length: 130}, (_, i) => { const t = i / 129, a = -2.1 + t * 7.6, r = 228 - t * 56; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r] })
  const ribbon = 'M' + sp[0].join(' ') + 'C150 560 60 620 105 690 ' // tail
  const loop = line(sp)
  return svg(w, h, [peel], [R(0, 0, w, h, 'fill="#fbead0"'), torn(330, '#f47c60'),
    F(fit('Citralore', ['fraunces', 900], 325, 62, 500, 104), '#7a2f1d'),
    ...wheel, S(loop, '#7a2f1d', 58), S(loop, peel.url, 46), S(loop, '#fff0c4', 9, 'stroke-dasharray="1 22"'),
    S(`M${sp[0].map(f0).join(' ')}C70 540 50 620 115 648C160 662 170 615 138 612`, '#7a2f1d', 34), S(`M${sp[0].map(f0).join(' ')}C70 540 50 620 115 648C160 662 170 615 138 612`, peel.url, 23),
    torn(700, '#7a2f1d'),
    F(fit('LOOP PEEL', ['fraunces', 900], 325, 750, 540, 90), '#fbead0'),
    F(fit('candied in one long go', ['fraunces', 600, 'italic'], 325, 882, 420, 34), '#ffb09a'),
    script('peeled by moonlight', 190, 945, 18, 'stroke="#f47c60"')])
}}

// ---- FIREROOT: kraft and ink; the burning shrub, and ribbons that lash across
D['spoon-fireroot'] = {size: [650, 1000], draw(w, h) {
  const q = rng(27), ink = '#1f1a17'
  const flame = 'M325 45C340 130 450 150 450 265C450 355 390 410 325 410C255 410 200 355 200 270C200 220 225 185 255 160C250 215 275 235 295 240C270 160 320 120 325 45Z'
  const rib = (y, ph, col, hi, k) => { const pts = Array.from({length: 40}, (_, i) => { const x = -30 + i * 19; return [x, y + Math.sin(i / 39 * 9 + ph) * k] }); const th = i => 8 + 30 * Math.abs(Math.cos(i / 39 * 7 + ph)); const top = pts.map(([x, v], i) => [x, v - th(i)]), bot = pts.map(([x, v], i) => [x, v + th(i)]).reverse(); return F(line(top) + 'L' + bot.map(p => p.map(f0).join(' ')).join('L') + 'Z', col, `stroke="${ink}" stroke-width="7"`) + S(line(pts.map(([x, v], i) => [x, v - th(i) * .45])), hi, 8) }
  const bud = (x, y, r = 17) => C(x, y, r, `fill="#c8201e" stroke="${ink}" stroke-width="6"`)
  return svg(w, h, [], [R(0, 0, w, h, 'fill="#dcb98a"'), dots(700, 6, 0, 0, w, h, .8, 3, 'fill="#8a6436" opacity=".55"'),
    F(flame, '#f26a1b'), tf(F(flame, '#ffc23a'), 'translate(130 164) scale(.6)'),
    S('M325 440C315 370 340 320 322 260C310 215 325 185 335 160', ink, 22), S('M322 345C280 340 250 310 250 260M326 310C370 300 402 268 400 215M322 260C295 245 282 220 288 190M330 390C270 395 225 370 215 325M330 385C385 390 430 360 440 310', ink, 12),
    S('M325 430Q300 465 250 470M325 430Q330 470 310 492M325 430Q360 462 408 466', ink, 11),
    bud(250, 258), bud(400, 213), bud(288, 188, 14), bud(215, 323), bud(440, 308), bud(335, 156, 14),
    F(fit('FIREROOT', ['outfit', 900], 325, 525, 560, 92), ink),
    rib(690, 0, '#d92a17', '#ff8a5a', 26), rib(742, 2.1, '#f26a1b', '#ffc98a', 34), rib(787, 4.2, '#a8140f', '#f2603a', 24),
    R(0, 835, 650, 165, `fill="${ink}"`), F(fit('FIRE RIBBONS', ['anton', 400], 325, 860, 540, 66), '#ffc23a'),
    F(fit('bites back, but politely', ['outfit', 600], 325, 948, 380, 24), '#f2dcc0')])
}}

// ---- ROOTKIND: a seventies deli; plum lettering, a golden curl root, coral scoops
D['spoon-rootkind'] = {size: [1000, 769], draw(w, h) {
  const dip = rad(['#ffd25a', '#f08a12', '#b84e06'], [.4, .35, .8]), bowl = lin(['#a8346c', '#6b1f47', '#3d0d26']), crisp = lin(['#ffd98a', '#f2992e', '#c95a10']), plum = '#4d1233'
  // a curl of root crisp: one broad shaving rolled into a spiral, its ringed cut edge showing
  const curl = (x, y, s, rot, m = 1) => { const pts = Array.from({length: 70}, (_, i) => { const t = i / 69, a = t * 10.2, r = 92 - t * 72; return [Math.cos(a) * r, Math.sin(a) * r] }); const d = 'M120 150C110 90 108 45 92 0' + line(pts).replace('M', 'L')
    return tf([S(d, plum, 58), S(d, crisp.url, 42), S(d, '#fff0c4', 9, 'stroke-dasharray="52 26"'), S(line(pts.slice(6, 40).map(([a, b]) => [a * .88, b * .88])), '#e2536a', 7)], `translate(${x} ${y}) scale(${m * s} ${s}) rotate(${rot})`) }
  return svg(w, h, [dip, bowl, crisp], [R(0, 0, w, h, 'fill="#fdebd0"'), rays(500, 500, 22, 800, 'fill="#f7c77e" opacity=".35"'),
    F(fit('Rootkind', ['caprasimo', 400], 500, 45, 610, 150, {warp: W.arch(28)}), '#6b1f47'),
    curl(255, 388, 1.12, -35), curl(745, 388, 1.12, -35, -1), curl(405, 325, .9, 40), curl(600, 320, .84, 55, -1),
    G([
    // the bowl, its dip and a swirl in it
    E(500, 450, 280, 82, `fill="${bowl.url}" stroke="${plum}" stroke-width="9"`), E(500, 448, 248, 62, `fill="${dip.url}"`),
    S('M350 450C380 405 620 405 640 445C650 480 440 490 430 455C425 435 540 425 560 447', '#ffe9a0', 14),
    F('M490 440C470 400 520 390 505 350C555 385 560 430 530 445Z', dip.url, `stroke="${plum}" stroke-width="7"`),
    F('M220 450C232 560 340 650 500 650C660 650 768 560 780 450C720 560 280 560 220 450Z', bowl.url, `stroke="${plum}" stroke-width="9"`),
    S('M250 498Q268 545 310 580', '#e58ab4', 14),
    F(fit('CURL DIP', ['bagel-fat-one', 400], 500, 555, 330, 68), '#ffe07a')], 'transform="translate(0 34)"'),
    F(fit('dip first, ask the root later', ['fraunces', 700, 'italic'], 500, 698, 480, 34), '#4d1233')])
}}

// ---- SAPSTONE: quiet and carved; rings of old sap round one amber drop
D['spoon-sap-soil'] = {size: [733, 1000], draw(w, h) {
  const amber = rad(['#ffc14a', '#d6750f', '#6e2c04'], [.5, .36, .75]), stone = lin(['#f3ddb4', '#d9b583']), drop = rad(['#fff0a8', '#f79a12', '#8f3c03'], [.38, .55, .65]), q = rng(41), cx = 366, cy = 345
  const rings = [250, 213, 178, 145, 114].map((r, i) => { const d = curve(Array.from({length: 28}, (_, k) => { const a = k / 28 * 6.283, m = r * (1 + .025 * Math.sin(3 * a + i) + .015 * Math.sin(7 * a + i * 2)); return [cx + Math.sin(a) * m, cy - Math.cos(a) * m] })); return tf(S(d, '#ffd680', 11), 'translate(0 6)') + S(d, '#5a2504', 11) })
  return svg(w, h, [amber, stone, drop], [R(0, 0, w, h, `fill="${amber.url}"`), dots(70, 13, 0, 0, w, 640, 2, 11, 'fill="#ffe29a" opacity=".45"'),
    ...rings, S(`M${cx} 90Q${cx - 14} 150 ${cx + 6} 215`, '#5a2504', 8),
    F(`M${cx} ${cy - 100}C${cx + 25} ${cy - 45} ${cx + 72} ${cy - 15} ${cx + 72} ${cy + 30}A72 72 0 0 1 ${cx - 72} ${cy + 30}C${cx - 72} ${cy - 15} ${cx - 25} ${cy - 45} ${cx} ${cy - 100}Z`, drop.url, 'stroke="#4a1d02" stroke-width="8"'),
    S(`M${cx - 45} ${cy + 25}Q${cx - 45} ${cy - 5} ${cx - 15} ${cy - 40}`, '#fffbe0', 12),
    F('M0 615C140 615 200 565 366 565C532 565 590 615 733 615V1000H0Z', stone.url), S('M0 635C140 635 205 588 366 588C527 588 590 635 733 635', '#8a5320', 6), dots(350, 19, 0, 660, 733, 340, 1, 3, 'fill="#9a6a34" opacity=".55"'),
    F(fit('Sapstone', ['cormorant-garamond', 700], 366, 645, 600, 140), '#3a1c08'),
    S('M90 830H250M483 830H643', '#8a5320', 5), F(spark(366, 830, 16), '#8a5320'),
    F(fit('AMBER STEEP', ['cormorant-garamond', 700], 366, 862, 510, 48, {t: .12}), '#8a3d05'),
    F(fit('steep until patient', ['cormorant-garamond', 700, 'italic'], 366, 937, 330, 28), '#3a1c08')])
}}
