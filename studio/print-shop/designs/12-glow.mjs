import * as K from '../kit.mjs'
const {T, type, W, lin, rad, FOIL, P, C, E, R, G, poly, line, curve, star, ngon, spark, rays, topo, halftone, dots, script, svg, rng} = K
const D = {}
export default D

const rot = (cx, cy, a, pts) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]) }
/** A pointed crystal: foot at x,y, growing along angle a (0 is up). t = [light, mid, dark] */
const shard = (x, y, a, len, wd, [hi, mid, lo], tip = .3, edge = '', sw = 5) => {
  const h = wd / 2, k = len * (1 - tip), q = p => poly(rot(x, y, a, p))
  return (edge ? P(q([[-h, 0], [-h, -k], [0, -len], [h, -k], [h, 0]]), `fill="${edge}" stroke="${edge}" stroke-width="${sw * 2}" stroke-linejoin="round"`) : '') +
    P(q([[-h, 0], [-h, -k], [-h * .3, -k + len * .06], [-h * .3, 0]]), `fill="${mid}"`) + P(q([[-h * .3, 0], [-h * .3, -k + len * .06], [h * .45, -k + len * .03], [h * .45, 0]]), `fill="${hi}"`) + P(q([[h * .45, 0], [h * .45, -k + len * .03], [h, -k], [h, 0]]), `fill="${lo}"`) +
    P(q([[-h, -k], [0, -len], [-h * .3, -k + len * .06]]), `fill="${hi}"`) + P(q([[-h * .3, -k + len * .06], [0, -len], [h * .45, -k + len * .03]]), 'fill="#fff" opacity=".85"') + P(q([[h * .45, -k + len * .03], [0, -len], [h, -k]]), `fill="${mid}"`)
}
/** A glossy alien eye. */
const eye = (x, y, r, iris, ink = '#140a22', look = [0, 0]) => C(x, y, r + 8, `fill="${ink}"`) + C(x, y, r, 'fill="#fffdf2"') + C(x + look[0], y + look[1], r * .7, `fill="${iris}"`) + C(x + look[0], y + look[1], r * .4, `fill="${ink}"`) + C(x + look[0] - r * .26, y + look[1] - r * .3, r * .22, 'fill="#fff"') + C(x + look[0] + r * .24, y + look[1] + r * .24, r * .09, 'fill="#fff"')
const facets = list => list.map(([pts, fill]) => P(poly(pts), `fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"`)).join('')
/** A cut stone body: outline, dark keyline, and lit planes toward a centre. */
const gem = (pts, cx, cy, [hi, a, b, lo], ink, k = .62) => {
  const n = pts.length, inner = pts.map(([x, y]) => [cx + (x - cx) * k - 8, cy + (y - cy) * k - 10])
  const sides = pts.map((p, i) => { const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy, l = -(mx * .6 + my) / Math.hypot(mx, my); return [[p, q, inner[(i + 1) % n], inner[i]], l > .55 ? hi : l > 0 ? a : l > -.65 ? b : lo] })
  return P(poly(pts), `fill="${ink}" stroke="${ink}" stroke-width="22" stroke-linejoin="round"`) + facets(sides) + P(poly(inner), `fill="${a}"`) + P(line([inner[n - 1], inner[0], inner[1]]), `fill="none" stroke="${hi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`)
}

// ---- DEEP GLOW: eight beings, each sitting in its own cracked stone
const logo = () => {
  const t = type('DEEP GLOW', {f: ['titan-one', 400], w: 500, h: 96, x: 428, y: 182, a: .5, warp: W.bulge(20, -6)})
  const V = ['#d9a8ff', '#9b45e8', '#4d1791'], Q = ['#c9fbff', '#3fd8f2', '#6a2fc0']
  const rocks = [[180, 170, -74, 92, 42, V], [186, 140, -44, 108, 46, Q], [200, 188, -112, 74, 36, V], [676, 170, 74, 92, 42, V], [670, 140, 44, 108, 46, Q], [656, 188, 112, 74, 36, V], [300, 100, -16, 62, 34, V], [468, 94, 8, 76, 38, Q], [574, 108, 24, 54, 30, V], [356, 186, 190, 46, 28, V], [528, 184, 168, 50, 30, Q]]
  let o = rocks.map(([x, y, a, l, w, c]) => shard(x, y, a, l, w, c, .34, '#1e0838', 6)).join('')
  o += P(t.d, 'fill="#1e0838" stroke="#1e0838" stroke-width="34" stroke-linejoin="round" transform="translate(0 14)"')
  for (let i = 16; i > 0; i -= 4) o += P(t.d, `fill="#6b22b8" stroke="#6b22b8" stroke-width="12" stroke-linejoin="round" transform="translate(0 ${i})"`)
  const g = lin(['#fffbd0', '#ffe92e', '#ffb400'], [0, 0, 0, 1])
  o += P(t.d, 'fill="none" stroke="#1e0838" stroke-width="11" stroke-linejoin="round"') + P(t.d, `fill="${g.url}"`) + P(spark(214, 92, 24), 'fill="#fff"') + P(spark(660, 214, 17), 'fill="#fff"') + P(spark(424, 84, 12), 'fill="#fff"')
  return [g, o]
}
const blob = (cx, cy, rx, ry, seed, j = .1, n = 17) => { const r = rng(seed); return Array.from({length: n}, (_, i) => { const a = i / n * 2 * Math.PI, m = 1 + (r() - .5) * 2 * j; return [cx + rx * m * Math.sin(a), cy - ry * m * Math.cos(a)] }) }
const geode = (no, c, being) => (w, h) => {
  const bg = rad([[c.bg[0], 0], [c.bg[1], .55], [c.bg[2], 1]], [.5, .52, .66]), glow = rad([[c.glow, 0, 1], [c.glow, .35, .55], [c.glow, 1, 0]]), cave = rad([[c.cave[0], 0], [c.cave[1], 1]], [.5, .62, .6])
  const [lg, lo] = logo(), cx = 428, cy = 512
  const out = blob(cx, cy, 312, 272, no * 7 + 3, .07), band = blob(cx, cy, 276, 240, no * 7 + 3, .07), band2 = blob(cx, cy, 256, 222, no * 11, .05), hole = blob(cx, cy, 236, 204, no * 13, .05)
  const r = rng(no * 31), teeth = []
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI + r() * .15, low = Math.cos(a) < -.3; const x = cx + 236 * Math.sin(a), y = cy - 204 * Math.cos(a); teeth.push(shard(x, y, a * 180 / Math.PI + 180 + (r() - .5) * 26, (low ? 44 : 42) + r() * 48, 30 + r() * 20, c.cr, .36)) }
  const rockface = out.map((p, i) => { const q = out[(i + 1) % out.length]; return P(poly([p, q, band[(i + 1) % band.length], band[i]]), `fill="${c.rock[[0, 0, 1, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0][i]]}"`) }).join('')
  const rays_ = rays(cx, cy, 22, 900, `fill="${c.glow}" opacity=".13"`, .42, no * .1)
  const name = type(c.name.toUpperCase(), {f: ['titan-one', 400], w: Math.min(505, c.name.length * 58), h: 70, x: 428, y: 878, a: .5})
  return svg(w, h, [bg, glow, cave, lg], [R(0, 0, w, h, `fill="${bg.url}"`), rays_, halftone(0, 0, w, h, 22, (u, v) => Math.max(0, Math.abs(u - .5) - .24) * 1.1, `fill="${c.glow}" opacity=".35"`), C(cx, cy, 420, `fill="${glow.url}" opacity=".75"`),
    P(poly(out), 'fill="#12061c" stroke="#12061c" stroke-width="26" stroke-linejoin="round"'), rockface, P(poly(band), `fill="${c.ring[0]}"`), P(poly(band2), `fill="${c.ring[1]}"`), P(poly(blob(cx, cy, 246, 213, no * 11, .05)), `fill="${c.ring[2]}"`), P(poly(hole), `fill="${cave.url}"`),
    dots(46, no, cx - 180, cy - 160, 360, 200, 2, 5, `fill="${c.glow}" opacity=".8"`), ...teeth,
    E(cx, 686, 164, 28, 'fill="#0b0312" opacity=".55"'), G(being(), 'transform="translate(428 600) scale(1.1) translate(-428 -600)"'),
    shard(132, 724, -30, 118, 56, c.cr, .34, '#12061c'), shard(178, 748, 2, 76, 42, c.cr, .34, '#12061c'), shard(724, 724, 30, 118, 56, c.cr, .34, '#12061c'), shard(678, 748, -2, 76, 42, c.cr, .34, '#12061c'),
    P(spark(166, 340, 26), 'fill="#fff"'), P(spark(700, 414, 18), 'fill="#fff"'), P(spark(636, 300, 12), 'fill="#fff"'),
    lo,
    P(name.d, `fill="${c.ink}" stroke="${c.ink}" stroke-width="30" stroke-linejoin="round" transform="translate(0 8)"`), P(name.d, `fill="none" stroke="${c.ink}" stroke-width="18" stroke-linejoin="round"`), P(name.d, `fill="${c.type}"`),
    T(c.line, {f: ['outfit', 700], w: Math.min(510, c.line.length * 15.5), x: 428, y: 935, a: .5}, 'fill="#fff"'),
    script(c.alien, 428 - c.alien.length * 7, 974, 17, `stroke="${c.glow}"`, .14),
    G([C(0, 0, 36, `fill="${c.type}" stroke="${c.ink}" stroke-width="7"`), T(String(no), {f: ['titan-one', 400], s: 38, x: 0, y: 11, a: .5}, `fill="${c.ink}"`), T('OF 8', {f: ['outfit', 800], s: 17, x: 0, y: 27, a: .5}, `fill="${c.ink}"`)], 'transform="translate(658 280)"')])
}
const mouth = (d, ink, tongue, tx, ty, teeth = '') => P(d, `fill="${ink}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"`) + E(tx, ty, 30, 14, `fill="${tongue}"`) + teeth

// 1 Corona: a split amber face, and eight beads riding a gold filament round its head
const corona = () => {
  const c = ['#fff3a0', '#ffbc2e', '#ee7a16', '#a8380f'], ink = '#3a0c28'
  const halo = Array.from({length: 8}, (_, i) => { const a = (-118 + i * 33.5) * Math.PI / 180; return [428 + 184 * Math.sin(a), 508 - 164 * Math.cos(a), 11 + i * 2.6] })
  return P(curve([[330, 640], ...halo.map(p => [p[0], p[1]])], false), `fill="none" stroke="${ink}" stroke-width="17" stroke-linecap="round"`) + P(curve([[330, 640], ...halo.map(p => [p[0], p[1]])], false), 'fill="none" stroke="#ffe27a" stroke-width="7" stroke-linecap="round"') + halo.map(([x, y, r]) => C(x, y, r + 6, `fill="${ink}"`) + C(x, y, r, 'fill="#ffb020"') + C(x - r * .2, y - r * .2, r * .68, 'fill="#ffe462"') + C(x - r * .36, y - r * .36, r * .24, 'fill="#fff"')).join('') +
    shard(370, 650, -152, 56, 44, ['#ffbc2e', '#ee7a16', '#a8380f'], .4, ink) + shard(486, 650, 152, 56, 44, ['#ffbc2e', '#ee7a16', '#a8380f'], .4, ink) +
    gem([[428, 374], [534, 444], [556, 540], [498, 640], [428, 668], [358, 640], [300, 540], [322, 444]], 428, 522, c, ink, .7) + P('M428 392L428 652', `stroke="${ink}" stroke-width="8" stroke-linecap="round"`) + facets([[[[428, 392], [428, 648], [500, 620], [530, 534], [504, 448]], '#f7911c']]) + P('M428 392L428 652', `stroke="${ink}" stroke-width="8" stroke-linecap="round"`) +
    eye(372, 506, 36, '#d8471a', ink, [4, 4]) + eye(484, 506, 36, '#d8471a', ink, [-4, 4]) + mouth('M392 578Q428 594 464 578Q452 626 428 626Q404 626 392 578Z', ink, '#ff6a7c', 428, 610) + E(336, 568, 20, 11, 'fill="#ff5a5a" opacity=".6"') + E(520, 568, 20, 11, 'fill="#ff5a5a" opacity=".6"')
}
// 2 Gazestone: one huge eye under a shale brow, lichen trailing from the lip
const gazestone = () => {
  const ink = '#0a1f1c', j = ['#d4ffb0', '#3fe0a0', '#12a878', '#07584c']
  const lichen = [[350, 626, 62], [388, 646, 84], [432, 652, 52], [474, 646, 90], [514, 624, 56]].map(([x, y, l]) => P(`M${x} ${y}q-16 ${l * .5} 2 ${l}`, `fill="none" stroke="${ink}" stroke-width="20" stroke-linecap="round"`) + P(`M${x} ${y}q-16 ${l * .5} 2 ${l}`, 'fill="none" stroke="#d6e080" stroke-width="9" stroke-linecap="round"') + C(x + 2, y + l, 11, `fill="#f0f7a0" stroke="${ink}" stroke-width="5"`)).join('')
  return shard(318, 470, -40, 100, 52, ['#7dffc0', '#12a878', '#07584c'], .4, ink) + shard(530, 462, 36, 126, 60, ['#d4ffb0', '#3fe0a0', '#07584c'], .4, ink) +
    lichen + gem([[382, 390], [482, 386], [562, 470], [566, 570], [504, 642], [362, 646], [292, 570], [294, 466]], 428, 522, j, ink, .76) +
    eye(428, 516, 84, '#18b884', ink, [2, 8]) + P('M300 478C330 392 404 372 456 396C500 376 544 420 560 476C500 446 470 448 432 454C384 440 344 452 300 478Z', `fill="#8a6a46" stroke="${ink}" stroke-width="10" stroke-linejoin="round"`) + P('M320 450C350 410 402 398 448 414M470 408q40 0 66 34', 'fill="none" stroke="#d8bd8c" stroke-width="10" stroke-linecap="round"') + P('M384 618Q430 638 478 616', `fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"`)
}
// 3 Mosswink: a tall leaning stalk of banded agate with a moss crown and three eyes, one winking
const mosswink = () => {
  const ink = '#16240a', body = curve([[370, 664], [344, 580], [356, 476], [398, 400], [470, 388], [516, 446], [506, 540], [500, 610], [512, 664]], true, .8)
  const cl = '<clipPath id="moss12"><path d="' + body + '"/></clipPath>', r = rng(9)
  const moss = [[376, 414, 34], [408, 386, 40], [454, 374, 44], [498, 394, 34], [520, 424, 24], [354, 446, 24]].map(([x, y, q]) => C(x, y, q + 8, `fill="${ink}"`)).join('') + [[376, 414, 34], [408, 386, 40], [454, 374, 44], [498, 394, 34], [520, 424, 24], [354, 446, 24]].map(([x, y, q]) => C(x, y, q, 'fill="#5c9a12"') + C(x - 7, y - 9, q * .62, 'fill="#a6dc22"')).join('')
  const sprig = [[408, 372, -28, 66], [466, 360, 14, 86], [508, 388, 48, 48]].map(([x, y, a, l]) => { const [[X, Y]] = rot(x, y, a, [[0, -l]]); return P(`M${x} ${y}Q${x} ${(y + Y) / 2} ${X} ${Y}`, `fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"`) + P(`M${x} ${y}Q${x} ${(y + Y) / 2} ${X} ${Y}`, 'fill="none" stroke="#c8f04a" stroke-width="7" stroke-linecap="round"') + C(X, Y, 15, `fill="#ff5fa8" stroke="${ink}" stroke-width="6"`) + C(X - 4, Y - 5, 4, 'fill="#fff"') }).join('')
  const arm = d => P(d, `fill="none" stroke="${ink}" stroke-width="40" stroke-linecap="round"`) + P(d, 'fill="none" stroke="#8cc81c" stroke-width="22" stroke-linecap="round"')
  return cl + sprig + arm('M366 556Q300 560 292 506') + arm('M496 580Q552 600 560 646') + P(body, `fill="#c6ee4a" stroke="${ink}" stroke-width="22" stroke-linejoin="round"`) + P(body, 'fill="#c6ee4a"') +
    G([0, 1, 2, 3, 4, 5].map(i => P(`M300 ${462 + i * 40}q70 ${-30 + r() * 60} 130 0t140 ${-20 + r() * 30}v18q-70 30 -140 4t-130 4z`, `fill="${['#8cc81c', '#f0ffb0', '#4f8a10'][i % 3]}"`)).join('') + P('M470 380h80v300h-90q52-130 10-300z', 'fill="#1c4a06" opacity=".45"'), 'clip-path="url(#moss12)"') + moss +
    eye(392, 486, 30, '#e8347c', ink, [3, 0]) + eye(470, 478, 39, '#e8347c', ink, [-3, 2]) + C(432, 554, 26, `fill="#c6ee4a" stroke="${ink}" stroke-width="8"`) + P('M416 556q16 -18 34 0', `fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"`) + mouth('M392 600Q432 622 474 596Q466 640 434 642Q402 640 392 600Z', ink, '#ff6a9c', 434, 628, P('M408 608l12 20 12 -15z', 'fill="#fff"'))
}
// 4 Quakebelly: a boulder whose laugh is a live fault, two great fists and four small hands
const quakebelly = () => {
  const ink = '#1c040c', c = ['#8a5468', '#54253e', '#3c1630', '#280c22']
  const small = [['M330 470Q270 450 262 404', 262, 400], ['M526 470Q586 450 594 404', 594, 400], ['M322 540Q266 540 240 500', 236, 496], ['M534 540Q590 540 616 500', 620, 496]].map(([d, x, y]) => P(d, `fill="none" stroke="${ink}" stroke-width="30" stroke-linecap="round"`) + P(d, 'fill="none" stroke="#6a3050" stroke-width="14" stroke-linecap="round"') + [-14, 0, 14].map(k => C(x + k, y - 6 - (k ? 0 : 8), 10, `fill="#ff8a3a" stroke="${ink}" stroke-width="5"`)).join('')).join('')
  const jaw = 'M326 546L364 558L392 534L428 560L468 532L496 558L532 540Q520 640 428 646Q338 640 326 546Z'
  const fist = (x, s) => gem([[x - 50, 598], [x - 8, 574], [x + 46, 592], [x + 58, 646], [x + 20, 678], [x - 42, 672], [x - 62, 638]], x, 626, c, ink, .66) + [0, 1, 2].map(i => P(`M${x - 28 + i * 28} 652v20`, `stroke="${ink}" stroke-width="8" stroke-linecap="round"`)).join('')
  return small + shard(398, 408, -20, 70, 46, ['#ffda44', '#ff8a14', '#c03a10'], .45, ink) + shard(462, 406, 14, 96, 54, ['#ffefb0', '#ffb01c', '#d8450c'], .45, ink) +
    gem([[372, 390], [488, 394], [554, 462], [568, 570], [510, 652], [346, 652], [288, 570], [302, 462]], 428, 522, c, ink, .78) +
    P(jaw, 'fill="#ffb01c" stroke="#ff5c0b" stroke-width="24" stroke-linejoin="round"') + P(jaw, `fill="#3c0606" stroke="#ffe25a" stroke-width="9" stroke-linejoin="round"`) + E(428, 618, 56, 22, 'fill="#ff5c0b"') + E(420, 612, 26, 8, 'fill="#ffda44"') + P('M360 556l18 30 16 -34zM448 548l20 32 14 -36z', 'fill="#fff4c8"') +
    P('M326 546L296 530L286 500M532 540L560 516L556 486M428 402L440 428L420 448', 'fill="none" stroke="#ffc22e" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"') +
    P('M346 488q34 -44 68 -4M442 484q34 -40 68 4', `fill="none" stroke="#ffe25a" stroke-width="18" stroke-linecap="round"`) + P('M336 456l78 8M520 456l-78 8', 'stroke="#ff8a3a" stroke-width="14" stroke-linecap="round"') + fist(316) + fist(540)
}
// 5 Tidepurr: a curled drifting aquamarine with sail fins, eyes shut, purring in rings
const tidepurr = () => {
  const ink = '#061a52', c = ['#e8ffff', '#7ff0f0', '#22b8e8', '#1463c8']
  const fin = d => P(d, `fill="#ff8fd0" stroke="${ink}" stroke-width="11" stroke-linejoin="round"`)
  const rings = [0, 1, 2].map(i => P(`M${256 - i * 26} ${478 - i * 14}q-${26 + i * 6} ${48 + i * 14} 0 ${96 + i * 28}M${600 + i * 26} ${478 - i * 14}q${26 + i * 6} ${48 + i * 14} 0 ${96 + i * 28}`, `fill="none" stroke="#bffcff" stroke-width="${11 - i * 3}" stroke-linecap="round" opacity="${1 - i * .2}"`)).join('')
  const tail = 'M500 600C590 640 620 560 578 516C566 560 540 566 516 548'
  return rings + P(tail, `fill="none" stroke="${ink}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"`) + P(tail, 'fill="none" stroke="#22b8e8" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"') + fin('M572 522Q530 470 560 430Q590 466 636 448Q630 510 590 532Z') +
    fin('M348 456Q300 380 322 350Q356 396 396 394Q388 424 408 430Z') + fin('M430 420Q436 340 486 330Q478 386 520 408Q490 420 498 446Z') +
    gem([[370, 420], [470, 414], [536, 474], [546, 566], [492, 636], [428, 660], [346, 636], [300, 562], [308, 476]], 424, 532, c, ink, .74) +
    shard(336, 628, -132, 62, 34, ['#e8ffff', '#7ff0f0', '#1463c8'], .5, ink) + shard(424, 650, 180, 54, 34, ['#e8ffff', '#7ff0f0', '#1463c8'], .5, ink) + shard(502, 628, 142, 62, 34, ['#e8ffff', '#7ff0f0', '#1463c8'], .5, ink) +
    P('M340 512q32 30 64 0M444 512q32 30 64 0', `fill="none" stroke="${ink}" stroke-width="15" stroke-linecap="round"`) + P('M340 514l-16 -8M508 514l16 -8', `stroke="${ink}" stroke-width="9" stroke-linecap="round"`) +
    P('M388 560q18 26 36 0q18 26 36 0', `fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"`) + E(338, 552, 22, 12, 'fill="#ff5fb0" opacity=".65"') + E(512, 552, 22, 12, 'fill="#ff5fb0" opacity=".65"') +
    [[318, 604], [300, 580], [532, 596], [552, 572]].map(([x, y]) => C(x, y, 7, 'fill="#fff" opacity=".85"')).join('')
}
// 6 Corona's night sibling, Nightnub: a squat black glass nub, five eyes, two feelers with lamps
const nightnub = () => {
  const ink = '#07021a', c = ['#b7a2ff', '#4a2f9e', '#2b1866', '#160a3c']
  const feeler = (d, x, y) => P(d, `fill="none" stroke="${ink}" stroke-width="28" stroke-linecap="round"`) + P(d, 'fill="none" stroke="#6b48d8" stroke-width="13" stroke-linecap="round"') + C(x, y, 52, 'fill="#ff5fd8" opacity=".22"') + P(star(x, y, 4, 46, .42), `fill="#ff7ae0" stroke="${ink}" stroke-width="8" stroke-linejoin="round"`) + C(x, y, 13, 'fill="#fff"')
  return feeler('M374 466Q356 396 292 388', 286, 386) + feeler('M486 462Q490 380 552 362', 558, 360) +
    gem([[388, 440], [472, 436], [534, 490], [560, 590], [534, 658], [322, 658], [296, 590], [322, 490]], 428, 552, c, ink, .76) +
    eye(428, 520, 44, '#ff3fc4', ink, [0, 4]) + eye(352, 540, 24, '#2fe8ff', ink, [2, 2]) + eye(504, 540, 24, '#2fe8ff', ink, [-2, 2]) + eye(372, 482, 14, '#ffe14a', ink) + eye(484, 482, 14, '#ffe14a', ink) +
    mouth('M384 594Q428 610 472 594Q462 638 428 638Q394 638 384 594Z', '#03000c', '#ff5fd8', 428, 624, P('M398 601l10 17 11 -13zM458 601l-10 17 -11 -13z', 'fill="#fff"')) +
    shard(344, 664, -10, 30, 38, ['#b7a2ff', '#4a2f9e', '#160a3c'], .6, ink) + shard(512, 664, 10, 30, 38, ['#b7a2ff', '#4a2f9e', '#160a3c'], .6, ink) + dots(16, 4, 340, 560, 176, 90, 2, 5, 'fill="#fff" opacity=".65"')
}
// 7 Sulkstone: a slumped wedge of slate, heavy brow, underbite, lichen on the windward side
const sulkstone = () => {
  const ink = '#140a2c', c = ['#d8d2ff', '#8f7ee8', '#5d4cb4', '#342670']
  const lich = [[330, 436, 30], [362, 416, 24], [306, 468, 20], [352, 448, 17]].map(([x, y, r]) => C(x, y, r + 6, `fill="${ink}"`) + C(x, y, r, 'fill="#8fb01c"') + C(x - r * .25, y - r * .25, r * .55, 'fill="#d4ee4a"')).join('')
  return shard(512, 448, 30, 88, 56, ['#d8d2ff', '#8f7ee8', '#342670'], .4, ink) +
    gem([[350, 420], [458, 392], [540, 450], [574, 564], [582, 654], [270, 662], [284, 556], [296, 470]], 428, 540, c, ink, .8) + lich +
    eye(374, 524, 31, '#ffb42e', ink, [6, 8]) + eye(486, 524, 31, '#ffb42e', ink, [6, 8]) +
    P('M322 462L430 508L444 508L536 468L540 500L446 540L428 540L326 500Z', `fill="#5d4cb4" stroke="${ink}" stroke-width="10" stroke-linejoin="round"`) + P('M334 470L424 508M448 508L528 476', 'stroke="#d8d2ff" stroke-width="8" stroke-linecap="round"') +
    P('M330 610Q428 560 530 606L540 640Q430 676 318 644Z', `fill="#8f7ee8" stroke="${ink}" stroke-width="11" stroke-linejoin="round"`) + P('M334 608Q428 566 528 604', `fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"`) + P('M352 602l10 -34 18 26zM478 592l20 -28 8 36z', `fill="#fff" stroke="${ink}" stroke-width="7" stroke-linejoin="round"`) + P('M338 620Q430 590 522 618', 'fill="none" stroke="#d8d2ff" stroke-width="8" stroke-linecap="round"') +
    P('M530 540q22 34 0 46q-22 -12 0 -46z', `fill="#7ff0ff" stroke="${ink}" stroke-width="6"`)
}
// 8 Peachfuss: a ball of rose needles with two eyes on stalks and very firm opinions
const peachfuss = () => {
  const ink = '#4a0c30', r = rng(5)
  const coat = (n, R0, len, wd, col, edge) => Array.from({length: n}, (_, i) => { const a = i / n * 360 + r() * 7, [[x, y]] = rot(428, 556, a, [[0, -R0]]); return shard(x, y, a, len * (.75 + r() * .5), wd, col, .55, edge, 4) }).join('')
  const stalk = (d, x, y, s) => P(d, `fill="none" stroke="${ink}" stroke-width="34" stroke-linecap="round"`) + P(d, 'fill="none" stroke="#ff9a72" stroke-width="18" stroke-linecap="round"') + eye(x, y, 40, '#8a2fd0', ink, [s * 7, 5]) + P(`M${x - 50} ${y - 24}Q${x} ${y - 34} ${x + 50} ${y - 24}L${x + 40} ${y - 46}Q${x} ${y - 66} ${x - 40} ${y - 46}Z`, `fill="#ff8a68" stroke="${ink}" stroke-width="7" stroke-linejoin="round"`)
  const foot = x => E(x, 670, 36, 20, `fill="#c8385c" stroke="${ink}" stroke-width="9"`)
  return foot(372) + foot(486) + coat(30, 94, 62, 30, ['#ffd9bc', '#ff9a72', '#d84a6a'], ink) + C(428, 556, 112, `fill="#ff9a72"`) + coat(22, 74, 46, 28, ['#ffe8d0', '#ffb48a', '#f27078']) + E(420, 560, 92, 78, 'fill="#ffd4b4"') +
    stalk('M390 500Q350 460 364 420', 364, 414, 1) + stalk('M466 500Q512 460 494 408', 494, 400, -1) +
    mouth('M394 594Q412 570 428 588Q446 570 464 594Q446 586 428 602Q410 586 394 594Z', ink, '#ff5a86', 428, 594) + E(362, 578, 22, 13, 'fill="#ff4a78" opacity=".55"') + E(494, 578, 22, 13, 'fill="#ff4a78" opacity=".55"')
}
const BEINGS = [
  ['geode-corona', corona, {name: 'Corona', line: 'Wakes up already crowned.', alien: 'calcite and pride', bg: ['#ff5aa8', '#a5146a', '#3a0638'], glow: '#ffd34a', cave: ['#8a1c62', '#2a0428'], rock: ['#b07a8c', '#7a4264', '#4c2048'], ring: ['#ffe9b0', '#ff9a2e', '#fff3d0'], cr: ['#ffd98a', '#ff8a2a', '#b83a18'], type: '#ffe14a', ink: '#3a0428'}],
  ['geode-gazestone', gazestone, {name: 'Gazestone', line: 'Blinked once. Last spring.', alien: 'the jade looks back', bg: ['#1fd6b0', '#08766e', '#02262e'], glow: '#8dfcd1', cave: ['#0d5a56', '#021418'], rock: ['#b89a74', '#80644e', '#4a3834'], ring: ['#e9ddae', '#ac792d', '#c6af86'], cr: ['#9affd8', '#1fc090', '#066a58'], type: '#b4ffd8', ink: '#02262a'}],
  ['geode-mosswink', mosswink, {name: 'Mosswink', line: 'Knows. Will not say.', alien: 'soft green secrets', bg: ['#d8ee3a', '#6c9410', '#1c3004'], glow: '#f4ff8a', cave: ['#35560c', '#0b1802'], rock: ['#a8a27a', '#6f6a4a', '#40402c'], ring: ['#f4f7c0', '#ff7ab4', '#e8f08a'], cr: ['#ffc0e0', '#ee5aa4', '#8a1c64'], type: '#f2ff6a', ink: '#14240a'}],
  ['geode-quakebelly', quakebelly, {name: 'Quakebelly', line: 'Laughs. Shelves complain.', alien: 'keep clear of cups', bg: ['#ff6a1e', '#c41c18', '#3e0414'], glow: '#ffc22e', cave: ['#ffb01c', '#b01c0c'], rock: ['#8a5a66', '#5a2c40', '#331428'], ring: ['#ffe25a', '#ff5c0b', '#8a1c20'], cr: ['#ffc070', '#f2541c', '#8a1420'], type: '#ffd24a', ink: '#340410'}],
  ['geode-tidepurr', tidepurr, {name: 'Tidepurr', line: 'Purrs at high water.', alien: 'slosh it gently', bg: ['#38b8ff', '#1550d8', '#06104e'], glow: '#9ffaff', cave: ['#1440a8', '#040a34'], rock: ['#7a9ac0', '#48608c', '#243058'], ring: ['#e8ffff', '#35d0d8', '#c0f8f0'], cr: ['#c8fff4', '#35d8d0', '#1470a0'], type: '#a8fff6', ink: '#04104a'}],
  ['geode-nightnub', nightnub, {name: 'Nightnub', line: 'Five eyes. Zero bedtime.', alien: 'lights out never', bg: ['#4a1c9e', '#1c0852', '#04010f'], glow: '#ff6ade', cave: ['#56148a', '#0e0228'], rock: ['#5c548a', '#342c62', '#1a1440'], ring: ['#ff9ae8', '#6a24c0', '#2fe8ff'], cr: ['#ff9ae8', '#d030c0', '#5a1488'], type: '#ff86e4', ink: '#0a0226'}],
  ['geode-sulkstone', sulkstone, {name: 'Sulkstone', line: 'Fine. Take me home, then.', alien: 'do not cheer it up', bg: ['#8c96c8', '#47508a', '#141638'], glow: '#c7c2ff', cave: ['#36306c', '#0c0a26'], rock: ['#9a98a8', '#646078', '#3a344e'], ring: ['#d8d2ff', '#c47825', '#ffdf8a'], cr: ['#c7c2ff', '#6a58c8', '#2e206c'], type: '#d9d2ff', ink: '#140e34'}],
  ['geode-peachfuss', peachfuss, {name: 'Peachfuss', line: 'Not like that. Like this.', alien: 'brush only clockwise', bg: ['#ffd9a0', '#ff8a6a', '#b8285c'], glow: '#fff4d8', cave: ['#a82a5c', '#4a0830'], rock: ['#e8b4a0', '#bc7478', '#804460'], ring: ['#fff4e4', '#ff6a86', '#ffd0b0'], cr: ['#e8fff6', '#6ee0cc', '#1c8a92'], type: '#ffe6cc', ink: '#5a0a38'}],
]
BEINGS.forEach(([key, being, c], i) => { D[key] = {size: [857, 1000], draw: geode(i + 1, c, being)} })

// ---- GLASS GROVE: pale evening blue, a gilt frame, a gold tree that fruits light
D['glass-grove-grove'] = {size: [636, 1000], draw(w, h) {
  const bg = lin(['#d5f0f2', '#8cc8da', '#31708f', '#123a56'], [0, 0, 0, 1]), gold = lin(FOIL.gold, [0, 0, 1, .5]), trunk = lin(['#7a4c12', '#ffe9a4', '#b07c28', '#5c360c'], [0, 0, 1, 0]), halo = rad([['#fffbe0', 0, 1], ['#ffe38a', .4, .6], ['#ffd56a', 1, 0]]), pool = rad([['#ffefb8', 0, .9], ['#ffd56a', 1, 0]])
  const limbs = [['M318 770C312 680 270 650 306 560C340 480 318 420 318 330', 34], ['M308 650C240 620 190 620 140 540', 19], ['M316 600C390 590 460 560 494 490', 19], ['M308 548C260 500 200 470 176 396', 16], ['M324 482C380 450 420 420 458 344', 16], ['M322 420C280 390 240 350 228 282', 13], ['M318 380C350 340 390 320 404 250', 13]]
  const buds = [[140, 540, -52, 92], [494, 490, 50, 92], [176, 396, -34, 96], [458, 344, 38, 96], [228, 282, -20, 92], [404, 250, 22, 92], [318, 330, 0, 118], [206, 604, -96, 62], [430, 570, 104, 62], [236, 470, 24, 62], [402, 436, -30, 62], [270, 362, -62, 58], [374, 342, 70, 58], [112, 476, -76, 70], [520, 420, 68, 70], [142, 352, -46, 72], [494, 292, 40, 72], [272, 236, -24, 74], [372, 232, 16, 74], [262, 684, -108, 66], [384, 652, 100, 66], [180, 476, -10, 58], [466, 420, 6, 58]]
  const twigs = 'M210 606l-20 0M430 570l8 2M236 488l0 -18M402 446l0 -10M284 368l-14 -6M360 348l14 -6M164 535Q126 524 112 476M488 490Q524 470 520 420M180 420Q146 396 142 352M456 350Q494 334 494 292M300 330Q272 290 272 236M330 330Q372 290 372 232M314 690Q276 700 262 684M316 668Q360 670 384 652M180 520l0 -44M468 470l-2 -50'
  const glass = buds.map(([x, y, a, l]) => { const [[X, Y]] = rot(x, y, a, [[0, -l * .5]]); return C(X, Y, l * .72, `fill="${halo.url}" opacity=".85"`) }).join('')
  const crystals = buds.map(([x, y, a, l]) => shard(x, y, a, l, l * .48, ['#ffffff', '#d8fbff', '#7cc4d8'], .34, '#1d5a78', 3) + shard(x, y, a, l * .55, l * .16, ['#fffbe0', '#ffe27a', '#f2b23a'], .5) + E(x, y, l * .14, l * .14, `fill="${gold.url}" stroke="#5c360c" stroke-width="3"`)).join('')
  const name = type('GLASS GROVE', {f: ['cormorant-garamond', 700], w: 520, x: 318, y: 158, a: .5, t: .05})
  return svg(w, h, [bg, gold, trunk, halo, pool], [R(0, 0, w, h, `fill="${bg.url}"`), ...[0, 1, 2, 3, 4].map(i => C(318, 470, 170 + i * 62, `fill="none" stroke="#fff" stroke-width="4" opacity="${.4 - i * .06}"`)), dots(60, 7, 30, 200, 580, 620, 1.5, 5, 'fill="#fff" opacity=".8"'),
    R(22, 22, w - 44, h - 44, `fill="none" stroke="${gold.url}" stroke-width="9"`), R(40, 40, w - 80, h - 80, `fill="none" stroke="${gold.url}" stroke-width="4"`),
    P(name.d, 'fill="#0d3450"'), P('M80 192H288M348 192H556', 'stroke="#8a5a14" stroke-width="4"'), P('M318 176q18 18 0 34q-18 -16 0 -34z', `fill="${gold.url}" stroke="#5c360c" stroke-width="3"`),
    E(318, 802, 250, 50, `fill="${pool.url}"`), G([glass, ...limbs.map(([d, s]) => P(d, `fill="none" stroke="#5c360c" stroke-width="${s + 8}" stroke-linecap="round"`)), ...limbs.map(([d, s]) => P(d, `fill="none" stroke="${trunk.url}" stroke-width="${s}" stroke-linecap="round"`)), P(twigs, 'fill="none" stroke="#c89a40" stroke-width="9" stroke-linecap="round"'), crystals], 'transform="translate(318 778) scale(.9) translate(-318 -778)"'),
    P('M224 784C224 752 412 752 412 784L430 816C420 846 216 846 206 816Z', `fill="${gold.url}" stroke="#5c360c" stroke-width="5"`), E(318, 781, 92, 17, 'fill="#fff0b0" stroke="#8a5a14" stroke-width="4"'), C(318, 820, 9, 'fill="#fffbe0" stroke="#5c360c" stroke-width="4"'),
    P(spark(98, 270, 28), 'fill="#fff"'), P(spark(552, 232, 20), 'fill="#fff"'), P(spark(548, 660, 24), 'fill="#fff"'),
    T('Light tree', {f: ['cormorant-garamond', 700], w: 340, x: 318, y: 896, a: .5}, 'fill="#fff4cc"'), T('LEAVES THAT NEVER NEED SWEEPING', {f: ['outfit', 600], w: 480, x: 318, y: 956, a: .5, t: .08}, 'fill="#d5f0f2"')])
}}

// ---- PLUME SHARD: black card, one long wing of oil-slick blades sweeping sideways from a silver quill clasp
D['plume-shard'] = {size: [857, 1000], draw(w, h) {
  const bg = rad(['#2a1248', '#100a22', '#05040a'], [.46, .46, .72]), silver = lin(FOIL.silver, [0, 0, 1, 1]), oil = lin(['#ff4fd0', '#a646ff', '#3b4cff', '#20d8f0'], [0, 0, 1, 1])
  const hues = [['#ff9ae8', '#e0209a', '#4a0848'], ['#d8a8ff', '#8a34e8', '#260a5a'], ['#9ab8ff', '#3848e0', '#0c1250'], ['#a0f4ff', '#1896d0', '#101e62']]
  const g = hues.map(c => lin(c, [0, 0, 0, 1])), sheen = lin([['#ffffff', 0, .0], ['#6fffe0', .5, .55], ['#ff6ad8', 1, 0]], [0, 0, 1, 1])
  // a plume from x,y, pointing a degrees from straight up, bending over to the right
  const plume = (x, y, a, l, wd, i, bend) => { const d = `M0 0C${-wd} ${-l * .24} ${-wd * .8 + bend * .3} ${-l * .78} ${bend} ${-l}C${bend * .5 + wd * .9} ${-l * .74} ${wd} ${-l * .3} 0 0Z`, spine = `M0 ${-l * .06}Q${bend * .1} ${-l * .6} ${bend * .9} ${-l * .93}`
    return G([P(d, `fill="${g[i % 4].url}" stroke="#05040a" stroke-width="16" stroke-linejoin="round"`), P(d, `fill="${g[i % 4].url}" stroke="${silver.url}" stroke-width="4"`), P(d, `fill="${sheen.url}" opacity=".45"`), P(spine, `fill="none" stroke="${hues[i % 4][0]}" stroke-width="6" stroke-linecap="round"`), P([.34, .48, .62].map(t => `M${bend * t * t} ${-l * t}l${wd * .42} ${-l * .11}M${bend * t * t} ${-l * t}l${-wd * .42} ${-l * .11}`).join(''), `stroke="${hues[i % 4][0]}" stroke-width="4" opacity=".55"`)], `transform="translate(${x} ${y}) rotate(${a})"`) }
  const px = 222, py = 668, wing = []
  for (let i = 0; i < 9; i++) wing.push(plume(px + i * 3, py - 8 + i * 4, -8 + i * 13.2, [500, 560, 590, 590, 570, 530, 480, 420, 340][i], 58 - i * 2, i, 96 - i * 4))
  for (let i = 0; i < 7; i++) wing.push(plume(px + 6, py + 4, 2 + i * 15.5, 300 - i * 16, 46, i + 2, 56))
  for (let i = 0; i < 5; i++) wing.push(plume(px + 4, py + 6, 8 + i * 22, 156 - i * 8, 32, i + 1, 30))
  const quill = 'M222 668C196 714 160 742 112 758C150 770 214 752 246 690'
  const name = type('PLUME', {f: ['cormorant-garamond', 700], s: 96, x: 0, y: 0, t: .2}), sh = type('SHARD', {f: ['cormorant-garamond', 700], s: 96, x: 0, y: 0, t: .2}), gap = 70, k = Math.min(1, 560 / (name.w + sh.w + gap)), cx = 428
  return svg(w, h, [bg, silver, oil, sheen, ...g], [R(0, 0, w, h, `fill="${bg.url}"`), dots(80, 12, 0, 0, w, 780, 1, 3.5, 'fill="#e8d8ff" opacity=".55"'),
    ...wing, P(quill, `fill="none" stroke="#05040a" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"`), P(quill, `fill="none" stroke="${silver.url}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"`),
    C(px, py, 44, `fill="${silver.url}" stroke="#05040a" stroke-width="7"`), C(px, py, 27, `fill="${oil.url}" stroke="#05040a" stroke-width="5"`), C(px - 9, py - 10, 8, 'fill="#fff"'), P(spark(150, 190, 30), 'fill="#fff"'), P(spark(716, 706, 22), 'fill="#ff9ae8"'),
    G([P(name.d, 'fill="#f4eefc"'), G(P(sh.d, 'fill="#f4eefc"'), `transform="translate(${name.w + gap} 0)"`), P(ngon(name.w + gap / 2, -30, 4, 17), 'fill="#ff4fd0"')], `transform="translate(${cx - (name.w + sh.w + gap) * k / 2} 862) scale(${k})"`),
    T('CLOAK CLASP. ENTER ROOMS SIDEWAYS.', {f: ['space-grotesk', 500], w: 500, x: cx, y: 916, a: .5, t: .1}, 'fill="#d0a8ff"'), script('one moult set in silver', cx - 160, 958, 17, 'stroke="#8a78b0"', .14)])
}}

// ---- PULSE GARDEN: a glowing seed on a crooked root, its beat going out in rippling rings with beads riding them
D['prana-pulse-grove'] = {size: [600, 1000], draw(w, h) {
  const bg = rad(['#27407a', '#121c44', '#070b22'], [.5, .48, .75]), glow = rad([['#fff6d8', 0, .95], ['#ff8a70', .35, .55], ['#ff5a8a', 1, 0]]), seed = rad([['#ffffff', 0], ['#b8fff4', .3], ['#20d0d0', .7], ['#08506c', 1]], [.38, .32, .75]), cx = 312, cy = 500, r = rng(8)
  let rings = ''
  const cols = ['#fff0d8', '#ff7a62', '#6ffcf0', '#ff7a62', '#fff0d8', '#6ffcf0']
  for (let i = 0; i < 6; i++) {
    const R0 = 92 + i * 34, n = 7 + (i % 3) * 2, amp = 5 + i * 2.2, ph = i * 1.9
    const at = a => { const q = R0 + amp * Math.sin(n * a + ph); return [cx + q * Math.cos(a) * .92 + i * 3, cy + q * Math.sin(a) * (1 - i * .025) - i * 5] }
    rings += P(curve(Array.from({length: 90}, (_, j) => at(j / 90 * 2 * Math.PI))), `fill="none" stroke="${cols[i]}" stroke-width="${11 - i * .9}" opacity="${1 - i * .07}"`)
    const a0 = r() * 6.3
    for (let j = 0; j < 4; j++) { const [x, y] = at(a0 + j * .17), q = 15 - j * 3.2; rings += C(x, y, q, `fill="${cols[i]}" stroke="#0a0e24" stroke-width="4"`) + (j ? '' : C(x - 4, y - 4, 4, 'fill="#fff"')) }
  }
  const pod = 'M262 470C290 420 352 426 376 470C398 514 372 560 334 556C312 554 312 578 282 576C236 570 236 512 262 470Z', root = `M306 562C270 632 372 660 330 718C306 750 290 764 300 788`
  const a = type('PULSE', {f: ['unbounded', 700], w: 400, x: 300, y: 118, a: .5}), b = type('GARDEN', {f: ['unbounded', 300], w: 400, x: 300, y: 190, a: .5})
  return svg(w, h, [bg, glow, seed], [R(0, 0, w, h, `fill="${bg.url}"`), C(cx, cy, 270, `fill="${glow.url}" opacity=".55"`), rings,
    P(a.d, 'fill="#fff6e4" stroke="#0a0e24" stroke-width="12" stroke-linejoin="round"'), P(a.d, 'fill="#fff6e4"'), P(b.d, 'fill="#ff8a70"'),
    P(root, 'fill="none" stroke="#0a0e24" stroke-width="34" stroke-linecap="round"'), P(root, 'fill="none" stroke="#2fb8a8" stroke-width="18" stroke-linecap="round"'),
    C(cx, cy, 130, `fill="${glow.url}"`), P(pod, `fill="${seed.url}" stroke="#fff6e4" stroke-width="7"`), P('M352 456C374 484 374 520 350 542', 'fill="none" stroke="#e8fffa" stroke-width="7" stroke-linecap="round" opacity=".7"'), E(282, 474, 14, 24, 'fill="#fff" transform="rotate(40 282 474)"'), C(318, 510, 10, 'fill="#ff7a62"'), C(344, 494, 6, 'fill="#ff7a62"'), C(302, 540, 7, 'fill="#ff7a62"'), C(364, 690, 20, 'fill="#6ffcf0" stroke="#0a0e24" stroke-width="7"'), C(262, 640, 12, 'fill="#ff7a62" stroke="#0a0e24" stroke-width="5"'),
    E(300, 800, 150, 34, 'fill="#0a0e24"'), P('M168 794Q300 752 432 794Q420 846 300 848Q180 846 168 794Z', 'fill="#232c58" stroke="#7c92e0" stroke-width="4"'), E(300, 794, 132, 26, 'fill="#323e76"'), E(300, 790, 40, 9, 'fill="#8ffcf0"'),
    T('Rhythm lamp', {f: ['unbounded', 500], w: 390, x: 300, y: 912, a: .5}, 'fill="#fff6e4"'), T('Keeps time so you can lose it.', {f: ['outfit', 600], w: 390, x: 300, y: 954, a: .5}, 'fill="#8ffcf0"')])
}}

// ---- VIRELIGHT: a gilt disc of little roads, all leading to one live bead
D['virelight-grove'] = {size: [750, 1000], draw(w, h) {
  const bg = rad(['#10423c', '#061a19', '#020908'], [.5, .41, .72]), gold = lin(FOIL.gold, [0, 0, 1, 1]), rim = lin([...FOIL.gold].reverse(), [0, 0, 1, 1]), orb = rad([['#f0fffc', 0], ['#6ffff0', .28], ['#08c8c0', .7], ['#035a62', 1]], [.38, .34, .72]), glow = rad([['#4dffe8', 0, .85], ['#14c8bc', .4, .3], ['#14c8bc', 1, 0]]), face = rad(['#135048', '#08211f', '#03100f'], [.5, .5, .55])
  const cx = 375, cy = 402, r = rng(21)
  let roads = '', nodes = ''
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * 360, long = i % 2, r1 = 118, m = 150 + r() * 34, r2 = long ? 238 : 214, j = (r() < .5 ? -1 : 1) * (long ? 12 : 8)
    const pts = rot(cx, cy, a, [[0, -r1], [0, -m], [j, -m - 16], [j, -r2]])
    roads += line(pts); const [x, y] = pts[3]; nodes += C(x, y, 9, `fill="#03100f" stroke="${gold.url}" stroke-width="5"`); const [[x0, y0]] = [pts[0]]; nodes += C(x0, y0, 5, `fill="${gold.url}"`)
  }
  const name = type('VIRELIGHT', {f: ['outfit', 500], w: 540, x: cx, y: 828, a: .5, t: .2})
  return svg(w, h, [bg, gold, rim, orb, glow, face], [R(0, 0, w, h, `fill="${bg.url}"`), rays(cx, cy, 56, 800, 'fill="#3fd8c4" opacity=".05"', .4),
    C(cx + 10, cy + 22, 306, 'fill="#000" opacity=".5"'), C(cx, cy, 300, `fill="${gold.url}" stroke="#2a1804" stroke-width="6"`), C(cx, cy, 282, `fill="${rim.url}"`), C(cx, cy, 262, `fill="${face.url}" stroke="#2a1804" stroke-width="6"`),
    P(roads, `fill="none" stroke="${gold.url}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`), nodes, C(cx, cy, 190, `fill="${glow.url}"`), C(cx, cy, 100, `fill="${gold.url}" stroke="#2a1804" stroke-width="5"`), C(cx, cy, 86, `fill="${orb.url}" stroke="#02201e" stroke-width="6"`), E(cx - 30, cy - 36, 30, 20, `fill="#fff" transform="rotate(-38 ${cx - 30} ${cy - 36})"`), C(cx + 38, cy + 38, 9, 'fill="#fff" opacity=".8"'), P(`M${cx - 56} ${cy + 36}Q${cx} ${cy + 84} ${cx + 56} ${cy + 40}`, 'fill="none" stroke="#c8fff6" stroke-width="6" stroke-linecap="round" opacity=".7"'),
    P(spark(cx - 222, cy - 184, 34), 'fill="#fff6d0"'), P(spark(cx + 236, cy + 156, 22), 'fill="#fff6d0"'),
    P(`M105 752H645`, `stroke="${gold.url}" stroke-width="5"`), P(name.d, `fill="${gold.url}"`),
    T('Brooch', {f: ['instrument-serif', 400], s: 76, x: cx, y: 900, a: .5}, 'fill="#b8fff2"'), T('WEAR A SMALL, POLITE SUNRISE.', {f: ['outfit', 500], w: 450, x: cx, y: 946, a: .5, t: .14}, 'fill="#c9a55a"')])
}}
