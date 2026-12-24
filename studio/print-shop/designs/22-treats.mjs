import * as K from '../kit.mjs'
const {font, type, T, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, spark, waves, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const rd = v => +v.toFixed(1)
const S = (col, w, more = '') => `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}`
const cap = (text, f, x, y, s, t, col, a = .5) => T(text, {f, s, x, y, a, t}, `fill="${col}"`)
/** Letters one by one, so each can have its own colour and tilt. Returns [{d, i, x, y, w, h}] */
function letters(text, f, cx, y, w, {t = 0, tilt = [], lift = []} = {}) {
  const F = font(...f), up = F.unitsPerEm, ch = [...text]
  const unit = ch.reduce((n, c) => n + F.charToGlyph(c).advanceWidth / up + t, -t), s = w / unit
  let pen = cx - w / 2
  return ch.map((c, i) => {
    const g = F.charToGlyph(c), bb = g.getBoundingBox(), k = s / up
    const L = type(c, {f, s, x: pen + bb.x1 * k, y: y + (lift[i % lift.length] ?? 0)})
    const out = {...L, i, x: (L.x0 + L.x1) / 2, y: (L.y0 + L.y1) / 2, r: tilt[i % tilt.length] ?? 0}
    pen += g.advanceWidth * k + t * s
    return out
  })
}
const turn = (L, inside) => G(inside, `transform="rotate(${L.r} ${rd(L.x)} ${rd(L.y)})"`)
/** Soft glossy lettering: dark keyline, colour, shade and a shine. */
const gummy = (ls, cols, ink, kw = 22, shine = .75) => [
  ...ls.map(L => turn(L, P(L.d, `fill="${ink}" stroke="${ink}" stroke-width="${kw}" stroke-linejoin="round" transform="translate(0 7)"`))),
  ...ls.map(L => { const [c, dk] = cols[L.i % cols.length]; return turn(L, [P(L.d, `fill="${dk}" stroke="${ink}" stroke-width="4"`), P(L.d, `fill="${c}" transform="translate(-2 -5)"`), P(`M${rd(L.x0 + L.w * .2)} ${rd(L.y0 + L.h * .34)}Q${rd(L.x0 + L.w * .2)} ${rd(L.y0 + L.h * .12)} ${rd(L.x0 + L.w * .46)} ${rd(L.y0 + L.h * .09)}`, S('#fff', Math.max(5, L.w * .09), `opacity="${shine}"`))]) })]

// ---------------- the quiet four ----------------
const sunThreads = (cx, cy, r0, r1, n, col, w) => { let d = ''; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI, R1 = i % 2 ? r1 * .8 : r1; d += line([[cx + r0 * Math.sin(a), cy - r0 * Math.cos(a)], [cx + R1 * Math.sin(a), cy - R1 * Math.cos(a)]]) } return P(d, S(col, w)) }
const braid = (x0, x1, y, amp, col, hi, step = 44) => { let o = ''; for (let x = x0; x < x1; x += step) for (const k of [-1, 1]) { const u = x + (k > 0 ? step / 2 : 0); o += G([E(u, y + k * amp * .4, step * .52, amp * .58, `fill="${col}"`), P(`M${u - step * .3} ${y + k * amp * .4 - k * 3}Q${u} ${y + k * amp * .4 - k * 10} ${u + step * .3} ${y + k * amp * .4 - k * 3}`, S(hi, 4))], `transform="rotate(${k * 30} ${u} ${y + k * amp * .4})"`) } return o }
const twist = (x, y, len, a, g) => { let o = E(0, 0, len / 2, 19, `fill="${g}"`); let d = ''; for (let u = -len / 2 + 22; u < len / 2 - 16; u += 30) d += `M${u} -17Q${u + 24} -4 ${u + 14} 18`; return G([E(4, 9, len / 2, 19, 'fill="#1c0802" opacity=".45"'), o, P(d, S('#7a3a0c', 6)), P(d, S('#ffe6ad', 3, 'transform="translate(7 0)"')), ...[-.3, .05, .28].map(u => C(u * len, -5, 3, 'fill="#fff4d8"'))], `transform="translate(${rd(x)} ${rd(y)}) rotate(${rd(a)})"`) }

D['express-braid'] = {size: [648, 1000], draw(w, h) {
  const bg = lin(['#f6e6d0', '#ecd2b2'], [0, 0, .3, 1]), ink = '#7a2e14', bake = lin(['#ffd27a', '#d98a2e', '#9c5316'], [0, 0, 0, 1]), r = rng(8), sticks = []
  const win = 'M84 640H564C564 800 462 888 324 888S84 800 84 640Z'
  for (let row = 0; row < 6; row++) for (let i = 0; i < 3; i++) sticks.push(twist(110 + i * 200 + (row % 2) * 90 + r() * 40, 652 + row * 46, 230, (r() - .5) * 70, bake.url))
  const name = type('SUNBRAID', {f: ['cormorant-garamond', 700], w: 520, x: 324, y: 548, a: .5, t: .05})
  return svg(w, h, [bg, bake, `<clipPath id="sb22"><path d="${win}"/></clipPath>`], [R(0, 0, w, h, `fill="${bg.url}"`), dots(420, 3, 0, 0, w, h, .8, 2.4, 'fill="#a8774a" opacity=".3"'),
    cap('SOLTHREAD', ['cormorant-garamond', 700], 324, 84, 34, .5, ink),
    sunThreads(324, 332, 108, 228, 30, ink, 6), P('M236 332A88 88 0 0 1 412 332Z', 'fill="#b14d1e"'), P(Array.from({length: 11}, (_, i) => `M${240 + i * 17} 332L324 ${246 + Math.abs(i - 5) * 8}`).join(''), S('#f0a667', 3)),
    braid(-10, w + 10, 366, 24, '#9a3e18', '#e59a62'),
    P(name.d, `fill="${ink}" stroke="${ink}" stroke-width="3"`), cap('toasted twists', ['instrument-serif', 400], 324, 604, 42, .02, ink),
    P(win, 'fill="#3d1606"'), G(sticks, 'clip-path="url(#sb22)"'), P('M110 660H180L150 800Q112 744 110 660Z', 'fill="#fff" opacity=".12"'), P(win, S(ink, 7)), P('M70 626H578C578 812 470 904 324 904S70 812 70 626', S(ink, 2.5)),
    cap('Braided slowly. Gone quickly.', ['instrument-serif', 400], 324, 946, 30, .02, ink), script('warm from the low sun', 214, 978, 14, `stroke="${ink}"`)]) }}

D['express-sun'] = {size: [553, 1000], draw(w, h) {
  const cx = 276, bg = lin(['#fdf8ec', '#f1e4c8'], [0, 0, 0, 1]), oil = lin(['#ffe27a', '#f0a20e', '#b86502'], [0, 0, .6, 1]), gold = lin(['#e8a02a', '#c26f08'], [0, 0, 0, 1]), ink = '#46220c'
  const rays = Array.from({length: 24}, (_, i) => { const a = i / 24 * 2 * Math.PI, L = i % 2 ? 150 : 180, at = (r, q) => [cx + r * Math.sin(a + q), 262 - r * Math.cos(a + q)]; return `M${at(100, -.07).map(rd)}Q${at((100 + L) / 2, .1).map(rd)} ${at(L, -.02).map(rd)}Q${at((100 + L) / 2 - 4, .2).map(rd)} ${at(100, .07).map(rd)}Z` }).join('')
  const drop = `M${cx - 14} 640C${cx - 6} 700 ${cx - 104} 744 ${cx - 104} 816C${cx - 104} 872 ${cx - 58} 906 ${cx} 906S${cx + 104} 872 ${cx + 104} 816C${cx + 104} 744 ${cx + 6} 700 ${cx + 14} 640Z`
  const name = type('SUNSPILL', {f: ['bodoni-moda', 700], w: 420, x: cx, y: 560, a: .5, t: .02})
  return svg(w, h, [bg, oil, gold], [R(0, 0, w, h, `fill="${bg.url}"`), waves(0, 610, w, 390, {rows: 9, amp: 12, n: 1.4, ph: .35}, S('#d9b979', 3, 'opacity=".45"')),
    G([P(rays, `fill="${gold.url}"`), C(cx, 262, 86, `fill="${gold.url}"`), P(`M${cx + 28} 204Q${cx + 62} 222 ${cx + 66} 262`, S('#ffe9a8', 11))], `transform="translate(${cx} 298) scale(.9) translate(${-cx} -262)"`),
    P(name.d, `fill="${ink}"`), cap('popcorn drizzle', ['instrument-serif', 400], cx, 614, 46, .01, ink),
    P(drop, `fill="${oil.url}"`), P(drop, S('#a95d00', 3)), P(`M${cx - 70} 808Q${cx - 70} 766 ${cx - 34} 736`, S('#fff8d0', 13)), C(cx - 66, 842, 7, 'fill="#fff8d0"'), E(cx, 918, 130, 8, 'fill="#c98a1e" opacity=".3"'),
    P(`M70 60H${w - 70}M70 108H${w - 70}`, S('#b9822c', 2.5)), cap('SOLGHEE', ['bodoni-moda', 700], cx, 96, 30, .55, ink),
    cap('Pour like you mean it.', ['instrument-serif', 400], cx, 954, 28, .02, ink)]) }}

D['express-truffle'] = {size: [972, 1000], draw(w, h) {
  const cx = 486, bg = rad(['#6a1f28', '#471019', '#24060c'], [.5, .55, .75]), gold = lin(FOIL.gold, [0, 0, 1, .4]), ball = rad([['#8a4a2c', 0], ['#46190f', .55], ['#160604', 1]], [.36, .3, .75]), glow = rad([['#ffb040', 0, .55], ['#ffb040', 1, 0]]), r = rng(5)
  const vein = (x, y, a, len, n, wd) => { if (n <= 0) return ''; const bend = (r() - .5) * .8, mx = x + Math.cos(a + bend) * len * .5, my = y + Math.sin(a + bend) * len * .5, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; return P(`M${rd(x)} ${rd(y)}Q${rd(mx)} ${rd(my)} ${rd(ex)} ${rd(ey)}`, S(gold.url, wd)) + vein(ex, ey, a - .35 - r() * .4, len * .74, n - 1, wd * .72) + vein(ex, ey, a + .35 + r() * .4, len * .74, n - 1, wd * .72) }
  const truffle = (x, y, q) => G([C(x, y + 6, q * 1.7, `fill="${glow.url}"`), E(x, y + q * .92, q * 1.05, q * .24, 'fill="#120205" opacity=".7"'), C(x, y, q, `fill="${ball.url}"`), G([vein(x - q * .1, y + q * .8, -1.75, q * .5, 4, 4.5), vein(x - q * .1, y + q * .8, -.8, q * .4, 3, 3)], ''), P(`M${x - q * .66} ${y - q * .26}Q${x - q * .5} ${y - q * .66} ${x - q * .1} ${y - q * .74}`, S('#f5c9a0', 6, 'opacity=".5"'))])
  const side = Array.from({length: 4}, (_, i) => vein(i < 2 ? -10 : w + 10, i % 2 ? 560 : 900, i < 2 ? (i % 2 ? -.2 : -.8) : (i % 2 ? Math.PI + .2 : Math.PI + .8), 100, 4, 4))
  const a = type('Sweet', {f: ['cormorant-garamond', 600], w: 420, x: cx, y: 270, a: .5}), b = type('Mycelia', {f: ['cormorant-garamond', 600], w: 690, x: cx, y: 440, a: .5})
  return svg(w, h, [bg, gold, ball, glow], [R(0, 0, w, h, `fill="${bg.url}"`), G(side, 'opacity=".45"'), R(34, 34, w - 68, h - 68, S(gold.url, 4), 30), R(50, 50, w - 100, h - 100, S(gold.url, 1.5), 20),
    ...[-1, 0, 1].map(k => P(`M${cx} 116q${k * 30} -16 ${k * 44} -46`, S(gold.url, 4)) + C(cx + k * 44, 66 + Math.abs(k) * 4, 6, `fill="${gold.url}"`)),
    P(a.d + b.d, `fill="${gold.url}"`), P(`M${cx - 190} 532C${cx - 80} 500 ${cx + 80} 566 ${cx + 190} 530`, S(gold.url, 3)),
    truffle(268, 724, 108), truffle(704, 724, 108), truffle(cx, 710, 148),
    cap('GROWN IN THE DARK. WORTH IT.', ['cormorant-garamond', 700], cx, 918, 32, .2, '#f0d091')]) }}

D['car-prismelt'] = {size: [467, 1000], draw(w, h) {
  const cx = 233, bg = lin(['#232330', '#121218', '#0a0a10'], [0, 0, 0, 1]), silver = lin(FOIL.silver, [0, 0, 1, .5]), ice = lin(['#ffc8d6', '#f2a2b8', '#c9c4e4', '#8fd3ef', '#d4f4ff'], [0, 0, 0, 1]), halo = rad([['#8fd3ef', 0, .3], ['#8fd3ef', 1, 0]])
  const pop = (dx, rot) => G([R(-17, 190, 34, 100, 'fill="#d8b98a"', 16), P('M0 -230L70 -160V196Q70 214 52 214H-52Q-70 214 -70 196V-160Z', `fill="${ice.url}"`), P('M0 -230L-70 -160V196Q-70 214 -52 214H-30V-160Z', 'fill="#fff" opacity=".34"'), P('M0 -230L70 -160V196Q70 214 52 214H34V-160Z', 'fill="#1b2a55" opacity=".18"'), P('M0 -230L-30 -160V214M0 -230L34 -160V214M-70 -160H70', S('#fff', 2.5, 'opacity=".7"')), P('M-48 -130V150', S('#fff', 9, 'opacity=".65"'))], `transform="translate(${cx + dx} 500) rotate(${rot})"`)
  const name = type('PRISMELT', {f: ['cormorant-garamond', 600], w: 376, x: cx, y: 852, a: .5, t: .08})
  return svg(w, h, [bg, silver, ice, halo], [R(0, 0, w, h, `fill="${bg.url}"`), E(cx, 520, 270, 380, `fill="${halo.url}"`),
    R(22, 22, w - 44, h - 44, S(silver.url, 2.5)),
    cap('LUMNAL PRISMELT', ['outfit', 500], cx, 90, 22, .34, '#d8dce8'),
    P(`M${cx} 114L${cx + 28} 144V152Q${cx + 14} 154 ${cx + 18} 168Q${cx + 20} 176 ${cx + 28} 176V200H${cx - 28}V144Z`, `fill="${ice.url}" stroke="${silver.url}" stroke-width="3"`), P(`M${cx} 114V200M${cx - 28} 144H${cx + 28}`, S('#fff', 2.5, 'opacity=".8"')),
    pop(-58, -9), pop(64, 10), P(spark(96, 270, 22) + spark(392, 330, 14), 'fill="#fff"'),
    E(cx, 790, 130, 9, 'fill="#8fd3ef" opacity=".28"'),
    P(name.d, `fill="${silver.url}"`), cap('twin ice', ['instrument-serif', 400], cx, 908, 40, .06, '#f2a2b8'),
    cap('One to share. Or not.', ['outfit', 400], cx, 952, 21, .06, '#c6cad8')]) }}

// ---------------- the loud six ----------------
const splat = (cx, cy, r, n, seed, sq = 1) => { const q = rng(seed); return curve(Array.from({length: n * 2}, (_, i) => { const a = i / n / 2 * 2 * Math.PI, m = r * (i % 2 ? .66 + q() * .14 : 1 + q() * .25); return [cx + m * Math.cos(a), cy + m * Math.sin(a) * sq] }), true, 1) }
const RB = [['#ff3fa0', '#b50f68'], ['#ff8a1f', '#c24f00'], ['#9be32a', '#4f9208'], ['#22c4f4', '#0673b5'], ['#a548f0', '#5d17a8']]

D['asphalt-jelly'] = {size: [1000, 933], draw(w, h) {
  const bg = lin(['#3a3a46', '#16161d'], [0, 0, 0, 1]), road = lin(RB.map(c => c[0]), [0, 0, 1, 0]), gum = letters('JELLY', ['bagel-fat-one', 400], 500, 470, 800, {tilt: [-6, 3, -3, 4, -5]})
  const a = type('ASPHALT', {f: ['bowlby-one', 400], w: 800, x: 500, y: 236, a: .5, warp: W.arch(30)})
  const grit = dots(700, 12, 80, 60, 840, 250, 1.5, 5, 'fill="#9a9aa8"')
  // the road of jelly, running toward the player
  const L = [[430, 500], [300, 566], [420, 640], [210, 730], [250, 850], [130, 910]], Rr = [[820, 930], [700, 830], [790, 740], [600, 672], [690, 582], [560, 500]]
  const path = curve([...L, [470, 935], ...Rr], true, .9), mid = 'M496 510C440 590 600 620 510 700S460 830 480 930'
  return svg(w, h, [bg, road, `<clipPath id="aj22"><path d="${a.d}"/></clipPath>`], [R(0, 0, w, h, `fill="${bg.url}"`), dots(900, 7, 0, 0, w, h, 1.2, 4.5, 'fill="#8b8b9b" opacity=".5"'),
    P(splat(30, 700, 130, 9, 2), 'fill="#1746ff"'), P(splat(975, 640, 150, 10, 4), 'fill="#ff6a00"'), P(splat(960, 40, 90, 8, 5), 'fill="#1746ff"'), P(splat(30, 60, 80, 8, 9), 'fill="#ff6a00"'),
    P(path, `fill="#000" opacity=".5" transform="translate(16 18)"`), P(path, `fill="${road.url}" stroke="#fff" stroke-width="6"`), P(mid, S('#ffe23a', 18, 'stroke-dasharray="38 42"')), P('M330 580Q350 556 392 546M250 760Q240 790 252 812', S('#fff', 16, 'opacity=".8"')),
    C(162, 596, 30, 'fill="#ff3fa0"'), C(862, 838, 44, 'fill="#a548f0"'), C(850, 822, 11, 'fill="#fff"'), C(152, 586, 8, 'fill="#fff"'),
    P(a.d, 'fill="#08080c" stroke="#08080c" stroke-width="34" stroke-linejoin="round" transform="translate(0 12)"'), P(a.d, 'fill="#565662" stroke="#fff" stroke-width="10" stroke-linejoin="round"'), P(a.d, 'fill="#565662"'), G([grit, P('M150 330L240 50M470 330L510 60M800 320L760 60', S('#ffcb05', 24))], 'clip-path="url(#aj22)"'),
    ...gummy(gum, RB, '#08080c', 34),
    ...gum.filter(l => l.i % 2 === 0).map((l, k) => P(`M${l.x - 12} ${l.y1 - 8}q0 ${34 + k * 14} 12 ${34 + k * 14}t12 ${-34 - k * 14}Z`, `fill="${RB[l.i][0]}"`)),
    G([R(540, 760, 420, 130, 'fill="#ffcb05" stroke="#08080c" stroke-width="10"', 20), cap('SPLAT COURSE', ['anton', 400], 750, 822, 52, .03, '#08080c'), cap('The floor is now a toy.', ['space-grotesk', 700], 750, 866, 30, 0, '#08080c')], 'transform="rotate(-4 750 825)"')]) }}

const clay = (pts, col, dk, hi) => { const d = curve(pts, true, .9); return P(d, `fill="${dk}" transform="translate(8 12)"`) + P(d, `fill="${col}"`) + P(d, S(hi, 7, 'transform="translate(5 6)" opacity=".35" stroke-dasharray="90 260"')) }
const coil = (cx, cy, r, turns, col, dk, hi, wd) => { const d = line(Array.from({length: 120}, (_, i) => { const a = i / 119 * turns * 2 * Math.PI, q = r * (.1 + .9 * i / 119); return [cx + q * Math.cos(a), cy + q * Math.sin(a)] })); return P(d, S(dk, wd, 'transform="translate(4 8)"')) + P(d, S(col, wd)) + P(d, S(hi, wd * .22, 'transform="translate(-4 -6)" opacity=".6"')) }

D['mondomold'] = {size: [857, 1000], draw(w, h) {
  const bg = lin(['#fffaf0', '#f8ead0'], [0, 0, 0, 1]), Y = ['#ffce1f', '#cc8f00'], V = ['#7d47c9', '#4d238c'], Tl = ['#12a9a0', '#076e6a'], Pk = ['#ff5b93', '#c02460'], Or = ['#ff7a22', '#bd4a04'], Bl = ['#2b63d9', '#163c92'], ink = '#32185c'
  const a = letters('MONDO', ['titan-one', 400], 428, 232, 640, {tilt: [-7, 4, -3, 6, -5], lift: [8, -12, 2, -8, 10]})
  const b = letters('MOLD', ['titan-one', 400], 428, 416, 560, {tilt: [5, -5, 4, -6], lift: [-4, 10, -10, 6]})
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`),
    clay([[-60, -40], [330, -40], [300, 50], [200, 40], [130, 100], [40, 80], [-60, 160]], Y[0], Y[1], '#fff'),
    clay([[520, -40], [920, -40], [920, 190], [830, 120], [760, 130], [710, 50], [590, 70]], V[0], V[1], '#fff'),
    clay([[-60, 760], [70, 790], [130, 880], [260, 890], [330, 1060], [-60, 1060]], Tl[0], Tl[1], '#fff'),
    clay([[920, 740], [800, 800], [770, 890], [620, 920], [560, 1060], [920, 1060]], Pk[0], Pk[1], '#fff'),
    ...gummy(a, [V, Or, Pk, Tl, Bl], ink, 16), ...gummy(b, [Pk, Y, Bl, Or], ink, 16),
    ...[[V[1], 14], [V[0], 0]].map(([c, dy]) => P(curve(Array.from({length: 24}, (_, i) => { const a = i / 24 * 2 * Math.PI, m = i % 2 ? 196 : 228; return [428 + m * Math.cos(a), 668 + dy + m * Math.sin(a)] }), true, 1), `fill="${c}"`)), C(428, 668, 188, `fill="${V[1]}"`),
    coil(428, 668, 160, 3.4, Or[0], Or[1], '#fff', 40),
    coil(146, 606, 42, 2.2, Tl[0], Tl[1], '#fff', 22), coil(712, 606, 42, 2.2, Pk[0], Pk[1], '#fff', 22),
    clay([[124, 776], [186, 756], [236, 790], [220, 840], [150, 846]], Y[0], Y[1], '#fff'), clay([[640, 790], [690, 750], [738, 778], [726, 838], [662, 842]], Bl[0], Bl[1], '#fff'),
    R(148, 868, 560, 70, `fill="${ink}"`, 35), cap('Squish now. Name it later.', ['sniglet', 800], 428, 913, 34, 0, '#fff'), script('soft dough for busy limbs', 310, 978, 13, `stroke="${ink}"`)]) }}

const blueLobes = (x, y, s) => G([-1, 0, 1].map(k => E(k * 46, Math.abs(k) * 26, 23, 50, `fill="#2a6cf0" stroke="#08080c" stroke-width="6" transform="rotate(${k * 34} ${k * 46} ${Math.abs(k) * 26})"`) + C(k * 52 - 4, Math.abs(k) * 26 - 24, 7, 'fill="#a9cbff"')), `transform="translate(${x} ${y}) scale(${s})"`)

D['mutation-station'] = {size: [857, 1000], draw(w, h) {
  const bg = rad(['#3b2a86', '#16103a', '#07060f'], [.5, .66, .7]), body = rad([['#ffb25a', 0], ['#ff7a12', .5], ['#c84300', 1]], [.38, .32, .75]), q = rng(31)
  const A = letters('MUTATION', ['anton', 400], 428, 208, 660, {tilt: [-6, 4, -4, 5, -3, 6, -5, 4]}), B = letters('STATION', ['anton', 400], 428, 412, 600, {tilt: [5, -4, 6, -5, 4, -6, 3]})
  const skins = [['#8a5cf5', 'dots'], ['#a7e22b', 'bands'], ['#ff5d70', 'slant'], ['#ff8413', 'dots'], ['#f3dfae', 'bands'], ['#38c7b4', 'slant'], ['#2a78f5', 'dots'], ['#ff5d70', 'bands']]
  const dark = {'#8a5cf5': '#c9b0ff', '#a7e22b': '#4f8f10', '#ff5d70': '#b0203a', '#ff8413': '#ffd08a', '#f3dfae': '#c08a3c', '#38c7b4': '#0a6f66', '#2a78f5': '#a9ccff'}
  const defs = [bg, body], out = []
  ;[...A, ...B].forEach((L, n) => {
    const [col, kind] = skins[n < 8 ? n : (n + 3) % 8], id = 'ms22-' + n
    defs.push(`<clipPath id="${id}"><path d="${L.d}"/></clipPath>`)
    let tex = ''
    if (kind === 'bands') for (let y = L.y0 + 26; y < L.y1; y += 48) tex += R(L.x0, y, L.w, 17, `fill="${dark[col]}"`)
    else if (kind === 'slant') for (let y = L.y0; y < L.y1 + L.w; y += 48) tex += P(`M${L.x0 - 9} ${y}L${L.x1 + 9} ${y - L.w - 18}`, S(dark[col], 15))
    else for (let j = 0, y = L.y0 + 18; y < L.y1; y += 34, j++) for (let x = L.x0 + (j % 2 ? 8 : 30); x < L.x1; x += 44) tex += C(x, y, 11, `fill="${dark[col]}"`)
    out.push(turn(L, [P(L.d, 'fill="#000" stroke="#000" stroke-width="18" stroke-linejoin="round"'), P(L.d, `fill="${col}" stroke="${col}" stroke-width="3"`), G(tex, `clip-path="url(#${id})"`), P(L.d, S('#fff', 3, 'opacity=".55"'))]))
  })
  const beast = 'M366 462C396 436 460 436 490 462C570 580 640 720 668 850C720 856 744 912 706 930H548C520 920 524 872 516 836Q428 786 340 836C332 872 336 920 308 930H150C112 912 136 856 188 850C216 720 286 580 366 462Z'
  return svg(w, h, defs, [R(0, 0, w, h, `fill="${bg.url}"`), ...out,
    G([blueLobes(428, 434, 1), P(beast, `fill="${body.url}" stroke="#08080c" stroke-width="10"`),
    ...Array.from({length: 60}, () => { const y = 480 + q() * 400, half = 46 + (y - 450) * .5, x = 428 + (q() * 2 - 1) * half, r = 5 + q() * 9; return Math.hypot(x - 428, y - 626) < 112 || (y > 800 && Math.abs(x - 428) < 110) ? '' : C(x, y, r, 'fill="#ffa640" stroke="#c84300" stroke-width="3"') + C(x - 2, y - 3, r * .3, 'fill="#ffe0b0"') }),
    C(428, 626, 92, 'fill="#fff6e0" stroke="#08080c" stroke-width="9"'), C(428, 646, 52, 'fill="#7ac71c"'), C(428, 646, 26, 'fill="#08080c"'), C(406, 624, 15, 'fill="#fff"'),
    P('M330 626C332 500 524 500 526 626Q428 584 330 626Z', 'fill="#ff8a1e" stroke="#08080c" stroke-width="9"'), P('M374 750Q428 786 486 742', S('#08080c', 11)), P('M444 767l8 26 16 -35', 'fill="#fff" stroke="#08080c" stroke-width="4"')], 'transform="translate(428 932) scale(.84) translate(-428 -932)"'),
    G([R(596, 418, 160, 108, 'fill="#c6f432"', 18), cap('LETTER', ['anton', 400], 676, 464, 36, .04, '#16103a'), cap('KIT', ['anton', 400], 676, 508, 36, .2, '#16103a')], 'transform="translate(8 90) rotate(6 676 472)"'),
    R(70, 940, 717, 44, 'fill="#08080c"', 22), cap('Spell something with teeth.', ['space-grotesk', 700], 428, 971, 30, .01, '#c6f432')]) }}

D['gunkworks-kit'] = {size: [857, 1000], draw(w, h) {
  const bg = rad(['#5b2596', '#2a1150', '#120724'], [.5, .6, .75]), lime = lin(['#e2ff4a', '#8fd610', '#4e9400'], [0, 0, 0, 1]), flesh = rad([['#ffb0c4', 0], ['#e0567e', .55], ['#8c2356', 1]], [.4, .3, .8]), pipe = lin(['#d6dbe4', '#5f6478', '#b7bccb', '#3d4052'], [0, 0, 0, 1])
  const ink = '#0d0518'
  const a = letters('GUNK', ['rammetto-one', 400], 428, 238, 560, {tilt: [-7, 4, -3, 6]}), b = letters('WORKS', ['rammetto-one', 400], 428, 390, 640, {tilt: [5, -4, 6, -5, 4]})
  const drip = (y, col) => { const r = rng(4); let d = `M0 0H${w}V${y}`; for (let x = w; x > 0; x -= 108) { const L = 20 + r() * 80; d += `Q${x - 30} ${y - 10} ${x - 34} ${y + L}a20 20 0 0 1 -40 0Q${x - 78} ${y - 14} ${Math.max(0, x - 108)} ${y}` } return P(d + 'Z', `fill="${col}"`) }
  const gauge = (x, y, r, a) => G([C(x, y, r, `fill="${pipe.url}" stroke="${ink}" stroke-width="7"`), C(x, y, r * .66, 'fill="#fff6d8"'), P(`M${x} ${y}l${rd(r * .55 * Math.sin(a))} ${rd(-r * .55 * Math.cos(a))}`, S('#e0231b', 7)), C(x, y, 6, `fill="${ink}"`)])
  const eye = (x, y, r) => C(x, y, r, `fill="#f4ffd0" stroke="${ink}" stroke-width="7"`) + C(x + 3, y + 4, r * .48, `fill="${ink}"`) + C(x - r * .2, y - r * .2, r * .18, 'fill="#fff"')
  const run = 'M-20 470H90Q130 470 130 520V640Q130 690 190 690'
  return svg(w, h, [bg, lime, flesh, pipe], [R(0, 0, w, h, `fill="${bg.url}"`), halftone(0, 500, w, 500, 24, (u, v) => v * .34, 'fill="#9be32a" opacity=".22"'), drip(46, lime.url),
    P(run, S(ink, 62)), P(run, S('#ff7a1a', 46)), P(run, S('#ffc07a', 10, 'stroke-dasharray="4 20"')), P('M877 560H760Q720 560 720 610V650Q720 690 660 690', S(ink, 62)), P('M877 560H760Q720 560 720 610V650Q720 690 660 690', S('#8a3fe0', 46)),
    // the thing in the vat
    P(curve([[428, 468], [560, 500], [636, 610], [690, 760], [600, 820], [260, 820], [168, 760], [220, 610], [296, 500]], true, .9), `fill="${flesh.url}" stroke="${ink}" stroke-width="10"`),
    ...[[252, 614, 22], [604, 596, 27], [300, 546, 15], [640, 706, 17], [512, 498, 14]].map(c => C(c[0], c[1], c[2], 'fill="#b7e83a" stroke="#6f9a10" stroke-width="5"')),
    eye(356, 584, 46), eye(470, 548, 32), eye(528, 640, 56), P('M300 678Q420 720 520 704Q470 790 376 764Q322 740 300 678Z', `fill="${ink}"`), P('M400 748Q446 718 486 740Q452 784 400 748Z', 'fill="#ff6f9a"'), P('M330 690l16 36 24 -27ZM466 709l20 30 16 -36Z', 'fill="#fff6d8"'),
    P('M176 728H680L640 912Q636 930 616 930H240Q220 930 216 912Z', `fill="#9be32a" opacity=".88" stroke="${ink}" stroke-width="10"`), E(428, 728, 252, 30, `fill="#d6ff3c" stroke="${ink}" stroke-width="9"`), ...[[240, 800, 20], [280, 868, 11], [604, 790, 14], [580, 860, 22]].map(c => C(...c, S('#f2ffc0', 6))),
    R(250, 776, 356, 120, `fill="#ffb400" stroke="${ink}" stroke-width="9"`, 14), cap('MIXING KIT', ['big-shoulders-display', 900], 428, 842, 62, .03, ink), cap('EXPERIMENT 01', ['big-shoulders-display', 700], 428, 880, 30, .14, ink),
    gauge(130, 478, 48, .9), gauge(734, 556, 42, -.7),
    ...gummy(a, [['#b6f21a', '#5f9a00'], ['#a95cf5', '#5b1aa6'], ['#ff8a1f', '#b84c00'], ['#22c4f4', '#0673b5']], ink, 30), ...gummy(b, [['#b6f21a', '#5f9a00'], ['#ff5ba6', '#ad145c'], ['#b6f21a', '#5f9a00'], ['#ff8a1f', '#b84c00'], ['#22c4f4', '#0673b5']], ink, 30),
    cap('If it blinks, stop stirring.', ['space-grotesk', 700], 428, 972, 32, 0, '#e2ff4a')]) }}

D['paintpuddle-studio-roller-pods'] = {size: [1000, 1000], draw(w, h) {
  const bg = lin(['#fff9ee', '#fbecd8'], [0, 0, .4, 1]), ink = '#3a2478', Pk = ['#ee2f87', '#a80d56'], Or = ['#ff8214', '#c45000'], Tl = ['#12b5b0', '#067676'], Bl = ['#2450c4', '#11297a'], Y = ['#c9d414', '#8a9200'], V = ['#7a3fbf', '#481a82']
  const name = letters('PaintPuddle', ['shrikhand', 400], 500, 270, 830, {tilt: [-6, 4, -3, 5, -5, 6, -4, 3, -6, 4, -3], lift: [-6, 8, -4, 4, -10, 6, -2, -10, 4, -6, 6]})
  const brush = (d, col) => P(d, S(col, 110, 'opacity=".95"')) + P(d, S('#fff', 6, 'opacity=".25" transform="translate(0 -22)"')) + P(d, S('#000', 6, 'opacity=".12" transform="translate(0 20)"'))
  const trail = (d, [c, dk]) => P(d, S(dk, 60, 'transform="translate(3 9)"')) + P(d, S(c, 60)) + P(d, S('#fff', 11, 'opacity=".6" transform="translate(-9 -9)" stroke-dasharray="90 46"'))
  // a pod: a fat jelly body, a collar, and the roller ball it paints with (ball at 0,0)
  const pod = (x, y, rot, [c, dk]) => G([
    P('M-48 -54C-112 -92 -104 -222 0 -226S112 -92 48 -54Z', `fill="${c}" stroke="${dk}" stroke-width="9" stroke-linejoin="round"`),
    P('M38 -200C92 -166 92 -100 46 -66', S(dk, 20, 'opacity=".45"')), P('M-62 -150Q-58 -192 -20 -206', S('#fff', 19, 'opacity=".9"')), C(-66, -116, 9, 'fill="#fff" opacity=".9"'), C(30, -110, 12, 'fill="#fff" opacity=".35"'), C(4, -86, 7, 'fill="#fff" opacity=".35"'),
    C(0, 0, 37, `fill="${c}" stroke="${dk}" stroke-width="8"`), C(-12, -2, 9, 'fill="#fff" opacity=".85"'),
    R(-54, -62, 108, 40, `fill="#fff" stroke="${dk}" stroke-width="8"`, 17), P('M-30 -54v24M-10 -54v24M10 -54v24M30 -54v24', S(dk, 6, 'opacity=".4"'))], `transform="translate(${x} ${y}) rotate(${rot})"`)
  const puddle = splat(500, 838, 260, 11, 12, .34)
  const swirl = [Tl, Or, Pk].map(([c], k) => P(line(Array.from({length: 50}, (_, i) => { const t = i / 49, a = k * 2.094 + t * 4.4, q = 232 * (1 - t * .92); return [500 + q * Math.cos(a), 838 + q * .3 * Math.sin(a)] })), S(c, 34))).join('')
  return svg(w, h, [bg], [R(0, 0, w, h, `fill="${bg.url}"`), brush('M860 -30Q960 40 1040 190', '#ffc21a'), brush('M-40 760Q70 900 220 1030', '#ee2f87'),
    ...Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4, x = 500 + 60 * Math.cos(a), y = 88 + 52 * Math.sin(a); return P(`M500 88L${rd(x)} ${rd(y)}`, S(V[0], 17)) + C(x, y, 14, `fill="${V[0]}"`) }), C(500, 88, 24, `fill="${V[0]}"`),
    G(gummy(name, [Pk, Or, Bl, Tl, Y, Pk, Or, Tl, V, Y, Bl], '#2a1656', 12), 'transform="translate(0 245) scale(1 1.42) translate(0 -245)"'),
    cap('STUDIO', ['outfit', 800], 500, 404, 52, .62, ink),
    G([P(puddle, `fill="#a80d56" transform="translate(0 14)"`), P(puddle, `fill="${Pk[0]}"`), swirl, E(372, 816, 54, 9, 'fill="#fff" opacity=".7"'),
      trail('M246 668C200 740 240 800 320 826', Tl), trail('M754 668C800 740 760 800 680 826', Or), trail('M500 668C452 720 556 760 500 826', Pk),
      C(196, 850, 17, `fill="${Tl[0]}"`), C(800, 856, 21, `fill="${Or[0]}"`), C(830, 818, 9, `fill="${Or[0]}"`),
      pod(246, 658, 18, Tl), pod(754, 658, -18, Or), pod(500, 660, 0, Pk)], 'transform="translate(500 430) scale(.96 .9) translate(-500 -430)"'),
    cap('ROLLER PAINT PODS', ['outfit', 800], 556, 936, 48, .03, ink), cap('Stay inside the lines. Or don\'t.', ['outfit', 600], 580, 978, 26, .02, '#b0145c')]) }}

D['scribblepop-star-stamps'] = {size: [1000, 1000], draw(w, h) {
  const bg = rad(['#7b25a8', '#521478', '#2b0848'], [.5, .5, .75]), holo = lin(FOIL.oil, [0, 0, 1, 1]), ink = '#1d0433'
  const name = letters('Scribblepop', ['oleo-script', 700], 500, 268, 870, {tilt: [-8, 4, -4, 6, -5, 3, -6, 5, -4, 6, -3], lift: [0, -6, 4, -8, 6, -4, 8, -10, 6, -6, 2]})
  const cols = ['#ffd21a', '#ff3f8f', '#c9a4ff', '#ff8a1f', '#22c4f4', '#3ee08a', '#ffffff', '#9be32a', '#ff3f8f', '#b06bff', '#ff8ac4'].map(c => [c, '#2b0848'])
  const softStar = (cx, cy, r, q) => curve(Array.from({length: 10}, (_, i) => { const a = i * Math.PI / 5 + .12, m = i % 2 ? r * q : r; return [cx + m * Math.sin(a), cy - m * Math.cos(a)] }), true, .8)
  const stampRing = (r, col, dk, dy) => P(softStar(500, 634 + dy, r, .68), `fill="${col}" stroke="${dk}" stroke-width="9"`)
  const crayon = (x, y, r, col, rot) => G([P(softStar(0, 0, r, .62), S(col, r * .26)), P(softStar(3, 2, r, .62), S('#fff', 3, 'opacity=".45" stroke-dasharray="6 9"'))], `transform="translate(${x} ${y}) rotate(${rot})"`)
  const burst = (x, y, a) => G(P('M0 -20v-34M24 -14l22 -26M-24 -14l-22 -26', S('#ffd21a', 11)), `transform="translate(${x} ${y}) rotate(${a})"`)
  return svg(w, h, [bg, holo], [R(0, 0, w, h, `fill="${bg.url}"`), dots(260, 9, 0, 0, w, h, 1, 4, 'fill="#e6b8ff" opacity=".4"'),
    P('M70 370q26 -34 46 0t46 0t46 0', S('#ff3f8f', 10)), P('M800 376q24 34 46 0t46 0t40 4', S('#3ee08a', 10)),
    burst(104, 168, -36), burst(890, 150, 34), P('M440 118L432 64L470 92L498 46L526 92L566 66L556 118Z', S('#ffd21a', 11)),
    ...gummy(name, cols, ink, 28, .5),
    stampRing(302, '#ff2f7e', '#a3074a', 14), stampRing(244, '#ff6a2a', '#b23400', 6), stampRing(178, '#ffd21a', '#b88600', 0), C(500, 634, 76, `fill="${holo.url}" stroke="${ink}" stroke-width="8"`), P(spark(478, 610, 30), 'fill="#fff"'),
    crayon(122, 520, 66, '#ff8a1f', -14), crayon(884, 560, 76, '#22c4f4', 16), crayon(108, 732, 46, '#3ee08a', 20), crayon(900, 760, 42, '#ffd21a', -22),
    G([R(130, 874, 740, 84, `fill="#fff6dc" stroke="${ink}" stroke-width="8"`, 14), cap('WAX STAR STAMPS', ['londrina-solid', 900], 500, 938, 66, .05, '#521478')], 'transform="rotate(-1.5 500 916)"'),
    cap('Sign everything.', ['londrina-solid', 400], 500, 992, 30, .08, '#ffd21a')]) }}
