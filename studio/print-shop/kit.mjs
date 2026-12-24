// The packaging studio: lettering as outlines that can be bent, and patterns, foils and small print. Everything returns SVG text.
import {createRequire} from 'node:module'
import {readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
// The typefaces come from npm (all under the SIL Open Font License): run npm ci in this folder once.
const HERE = fileURLToPath(new URL('./', import.meta.url))
const opentype = createRequire(import.meta.url)('opentype.js')
const cache = {}
export function font(name, weight = 400, style = 'normal') {
  const d = HERE + 'node_modules/@fontsource/' + name + '/files/'
  const key = name + weight + style
  if (cache[key]) return cache[key]
  const all = readdirSync(d).filter(f => f.endsWith('.woff') && f.includes('-latin-') && !f.includes('latin-ext') && f.includes('-' + style))
  const pick = all.map(f => [Math.abs(+/-(\d+)-/.exec(f)[1] - weight), f]).sort((a, b) => a[0] - b[0])[0][1]
  const b = readFileSync(d + pick)
  return (cache[key] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)))
}
const f2 = v => +v.toFixed(2)
/** Splits every segment so a warp bends straight stems too. */
function flatten(cmds, n = 8) {
  const out = []
  let x = 0, y = 0, sx = 0, sy = 0
  for (const c of cmds) {
    if (c.type === 'M') { out.push({m: 1, x: c.x, y: c.y}); x = sx = c.x; y = sy = c.y }
    else if (c.type === 'Z') { const d = Math.hypot(sx - x, sy - y), k = Math.max(1, Math.min(n, Math.ceil(d / 6))); for (let i = 1; i <= k; i++) out.push({x: x + (sx - x) * i / k, y: y + (sy - y) * i / k}); out.push({z: 1}); x = sx; y = sy }
    else for (let i = 1, k = c.type === 'L' ? Math.max(1, Math.min(24, Math.ceil(Math.hypot(c.x - x, c.y - y) / 6))) : n; i <= k; i++) {
      const t = i / k, u = 1 - t
      if (c.type === 'L') out.push({x: x + (c.x - x) * t, y: y + (c.y - y) * t})
      else if (c.type === 'Q') out.push({x: u * u * x + 2 * u * t * c.x1 + t * t * c.x, y: u * u * y + 2 * u * t * c.y1 + t * t * c.y})
      else out.push({x: u ** 3 * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t ** 3 * c.x, y: u ** 3 * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t ** 3 * c.y})
      if (i === k) { x = c.x; y = c.y }
    }
  }
  return out
}
/** type('text', {f:[name, weight, style], s: size, x, y, w: fit width, h: fit cap height, a: 0|.5|1 anchor, t: tracking em, warp(px,py,box) -> [x,y], each(i,n)->{dy,r,s}}) -> {d, x0,y0,x1,y1, w,h} */
export function type(text, {f, s = 100, x = 0, y = 0, w, h, a = 0, t = 0, warp, each, sx = 1, skew = 0} = {}) {
  const F = font(...f), glyphs = [], up = F.unitsPerEm
  let pen = 0
  const gs = F.stringToGlyphs(text)
  gs.forEach((g, i) => {
    const e = each?.(i, gs.length) || {}, k = s / up * (e.s ?? 1)
    const p = g.getPath(0, 0, s * (e.s ?? 1)).commands
    glyphs.push({p, pen, e, adv: g.advanceWidth * k})
    pen += g.advanceWidth * k + t * s + (gs[i + 1] ? F.getKerningValue(g, gs[i + 1]) * k : 0) + (e.gap ?? 0) * s
  })
  let pts = []
  for (const {p, pen: ox, e, adv} of glyphs) {
    const r = (e.r ?? 0) * Math.PI / 180, c = Math.cos(r), q = Math.sin(r), mx = adv / 2, my = -s * 0.35
    for (const o of flatten(p)) {
      if (o.z) { pts.push(o); continue }
      const dx = o.x - mx, dy = o.y - my
      pts.push({m: o.m, x: ox + mx + dx * c - dy * q, y: my + dx * q + dy * c + (e.dy ?? 0) * s})
    }
  }
  if (skew) pts = pts.map(o => o.z ? o : {...o, x: o.x - o.y * skew})
  let b = box(pts)
  let kx = sx, ky = 1
  if (w) { kx = w / b.w; ky = h ? h / b.h : kx } else if (h) kx = ky = h / b.h
  pts = pts.map(o => o.z ? o : {...o, x: (o.x - b.x0) * kx, y: o.y * ky})
  b = box(pts)
  pts = pts.map(o => o.z ? o : {...o, x: o.x + x - b.w * a, y: o.y + y})
  if (warp) { b = box(pts); pts = pts.map(o => { if (o.z) return o; const [X, Y] = warp(o.x, o.y, b); return {...o, x: X, y: Y} }) }
  b = box(pts)
  return {d: pts.map(o => o.z ? 'Z' : (o.m ? 'M' : 'L') + f2(o.x) + ' ' + f2(o.y)).join(''), ...b}
}
function box(p) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const o of p) if (!o.z) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); y0 = Math.min(y0, o.y); y1 = Math.max(y1, o.y) } return {x0, y0, x1, y1, w: x1 - x0, h: y1 - y0} }
/** Text as one path element. */
export const T = (text, o, attr = '') => `<path d="${type(text, o).d}" ${attr}/>`
// ---- warps: u runs -1..1 across the word, v 0 at the top and 1 at the foot
const uv = (x, y, b) => [(x - b.x0) / b.w * 2 - 1, (y - b.y0) / b.h]
export const W = {
  arch: k => (x, y, b) => { const [u] = uv(x, y, b); return [x, y + k * u * u] },
  bulge: (k, foot = k) => (x, y, b) => { const [u, v] = uv(x, y, b), e = 1 - u * u; return [x, y + (v - 0.5) * 2 * (v < 0.5 ? k : foot) * e] },
  pinch: k => (x, y, b) => { const [u, v] = uv(x, y, b); return [x, y + (v - 0.5) * 2 * k * u * u] },
  flag: (k, n = 1, ph = 0) => (x, y, b) => { const [u] = uv(x, y, b); return [x, y + k * Math.sin(u * Math.PI * n + ph)] },
  rise: (k, p = 1) => (x, y, b) => { const [u, v] = uv(x, y, b); const s = 1 + k * ((u + 1) / 2) ** p; return [x, b.y1 - (b.y1 - y) * s] },
  fallfoot: k => (x, y, b) => { const [u, v] = uv(x, y, b); return [x, y + v * k * (1 - u * u)] },
  ring: (cx, cy, r, foot) => (x, y, b) => { const m = (b.x0 + b.x1) / 2, a = (x - m) / r; const R = foot ? r + (y - b.y1) + b.h : r - (y - b.y1); return foot ? [cx + Math.sin(a) * R, cy + Math.cos(a) * R] : [cx + Math.sin(a) * R, cy - Math.cos(a) * R] },
  melt: (k, seed = 1) => (x, y, b) => { const [u, v] = uv(x, y, b); const n = Math.sin(x * .031 * seed + 1) + Math.sin(x * .071 * seed + 2.4) * .7 + Math.sin(x * .013 * seed); return [x, y + Math.max(0, v - 0.45) ** 2 * k * Math.max(0, n)] },
  then: (...w) => (x, y, b) => w.reduce(([X, Y], f) => f(X, Y, b), [x, y]),
}
// ---- chance that is the same every time
export const rng = (s = 1) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
// ---- gradients
let gid = 0
export const lin = (stops, [x1, y1, x2, y2] = [0, 0, 0, 1], more = '') => { const id = 'g' + gid++; return {def: `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${more}>${st(stops)}</linearGradient>`, url: `url(#${id})`} }
export const rad = (stops, [cx, cy, r] = [.5, .5, .5], more = '') => { const id = 'g' + gid++; return {def: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${more}>${st(stops)}</radialGradient>`, url: `url(#${id})`} }
const st = s => s.map((c, i) => { const [col, at, op] = Array.isArray(c) ? c : [c, i / (s.length - 1)]; return `<stop offset="${at}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>` }).join('')
export const FOIL = {
  gold: ['#6b4313', '#f7dd8f', '#b57f2c', '#fff3c4', '#a06a1f', '#f1cf77', '#7b4e17'],
  silver: ['#5d6675', '#f4f8ff', '#98a3b5', '#ffffff', '#7b8698', '#e6ecf5', '#69738a'],
  rose: ['#6e2b36', '#ffd3c4', '#c26d66', '#fff0e4', '#a14f52', '#f6b9a8', '#7a3540'],
  oil: ['#23e0d4', '#4b6bff', '#c04bff', '#ff5fa8', '#ffc24b', '#7dff8a', '#23c7ff'],
  copper: ['#4a1f10', '#f2a270', '#9b4a24', '#ffd2ab', '#83391a', '#e98f5c', '#5b2612'],
}
// ---- drawing
export const P = (d, attr = '') => `<path d="${d}" ${attr}/>`
export const C = (x, y, r, attr = '') => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" ${attr}/>`
export const E = (x, y, rx, ry, attr = '') => `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}" ${attr}/>`
export const R = (x, y, w, h, attr = '', r = 0) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${r}" ${attr}/>`
export const G = (inside, attr = '') => `<g ${attr}>${Array.isArray(inside) ? inside.join('') : inside}</g>`
export const poly = pts => 'M' + pts.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L') + 'Z'
export const line = pts => 'M' + pts.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L')
/** Smooth curve through points; closed or open. */
export const curve = (pts, closed = true, k = .5) => { const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; let d = 'M' + pts[0].map(f2).join(' '); for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += 'C' + [b[0] + (c[0] - a[0]) * k / 3, b[1] + (c[1] - a[1]) * k / 3, c[0] - (e[0] - b[0]) * k / 3, c[1] - (e[1] - b[1]) * k / 3, ...c].map(f2).join(' ') } return d + (closed ? 'Z' : '') }
export const star = (cx, cy, n, r, q = .45, off = 0) => poly(Array.from({length: n * 2}, (_, i) => { const a = off + i * Math.PI / n, R = i % 2 ? r * q : r; return [cx + R * Math.sin(a), cy - R * Math.cos(a)] }))
export const ngon = (cx, cy, n, r, off = 0) => poly(Array.from({length: n}, (_, i) => [cx + r * Math.sin(off + i * 2 * Math.PI / n), cy - r * Math.cos(off + i * 2 * Math.PI / n)]))
/** Four-point sparkle. */
export const spark = (x, y, r, k = .12) => `M${x} ${y - r}Q${x + r * k} ${y - r * k} ${x + r} ${y}Q${x + r * k} ${y + r * k} ${x} ${y + r}Q${x - r * k} ${y + r * k} ${x - r} ${y}Q${x - r * k} ${y - r * k} ${x} ${y - r}Z`
// ---- patterns
export const rays = (cx, cy, n, r, attr, part = .5, off = 0) => P(Array.from({length: n}, (_, i) => { const a = off + i * 2 * Math.PI / n, b = a + 2 * Math.PI / n * part; return poly([[cx, cy], [cx + r * Math.sin(a), cy - r * Math.cos(a)], [cx + r * Math.sin(b), cy - r * Math.cos(b)]]) }).join(''), attr)
export const guilloche = (cx, cy, R, {n = 12, k = .2, turns = 1, lines = 14, spread = .5, steps = 360, ph = .12} = {}, attr) => P(Array.from({length: lines}, (_, j) => { const q = 1 - spread * j / lines; return line(Array.from({length: steps + 1}, (_, i) => { const a = i / steps * 2 * Math.PI * turns, r = R * q * (1 + k * Math.sin(n * a + j * ph)); return [cx + r * Math.sin(a), cy - r * Math.cos(a)] })) }).join(''), attr)
export const topo = (cx, cy, R, rings, seed, attr, squash = 1) => { const r = rng(seed), h = Array.from({length: 5}, (_, i) => [i + 2, r() * 6.3, .16 / (i + 1.4)]); return P(Array.from({length: rings}, (_, j) => curve(Array.from({length: 48}, (_, i) => { const a = i / 48 * 2 * Math.PI, q = R * (j + 1) / rings; const m = 1 + h.reduce((s, [n, p, k]) => s + k * Math.sin(n * a + p + j * .12), 0); return [cx + q * m * Math.cos(a), cy + q * m * Math.sin(a) * squash] }))).join(''), attr) }
export const waves = (x, y, w, h, {rows = 20, amp = 10, n = 3, ph = .4, taper} = {}, attr) => P(Array.from({length: rows}, (_, j) => line(Array.from({length: 73}, (_, i) => { const u = i / 72; return [x + w * u, y + h * j / (rows - 1) + amp * (taper ? taper(u, j / (rows - 1)) : 1) * Math.sin(u * Math.PI * 2 * n + j * ph)] }))).join(''), attr)
export const halftone = (x, y, w, h, step, size, attr, ang = 0) => { let d = '', j = 0; for (let v = y; v <= y + h; v += step * .866, j++) for (let u = x + (j % 2) * step / 2; u <= x + w; u += step) { const r = size((u - x) / w, (v - y) / h, u, v) * step; if (r > .25) d += `M${f2(u - r)} ${f2(v)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0` } return P(d, attr) }
export const dots = (n, seed, x, y, w, h, r0, r1, attr) => { const r = rng(seed); return P(Array.from({length: n}, () => { const q = r0 + (r1 - r0) * r() ** 3, u = x + w * r(), v = y + h * r(); return `M${f2(u - q)} ${f2(v)}a${f2(q)} ${f2(q)} 0 1 0 ${f2(2 * q)} 0a${f2(q)} ${f2(q)} 0 1 0 ${f2(-2 * q)} 0` }).join(''), attr) }
// ---- small print in the script of the place: strokes on a 3x5 grid, always the same sign for the same letter
export function script(text, x, y, s, attr, w = .14) {
  let d = '', pen = x
  for (const ch of text.toLowerCase()) {
    if (ch === ' ') { pen += s * .55; continue }
    const r = rng(ch.charCodeAt(0) * 7919 + 13), at = () => [Math.round(r() * 2) / 2 * .6 * s, -Math.round(r() * 3) / 3 * s]
    let p = at(); d += `M${f2(pen + p[0])} ${f2(y + p[1])}`
    const n = 2 + Math.floor(r() * 2)
    for (let i = 0; i < n; i++) { const q = at(); d += r() < .45 ? `Q${f2(pen + q[0])} ${f2(y + p[1])} ${f2(pen + q[0])} ${f2(y + q[1])}` : `L${f2(pen + q[0])} ${f2(y + q[1])}`; p = q }
    if (r() < .4) { const q = at(); d += `M${f2(pen + q[0])} ${f2(y + q[1])}l.01 0` }
    pen += s * .85
  }
  return `<path d="${d}" fill="none" stroke-width="${f2(s * w)}" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`
}
/** Their bar code: rings or bars. */
export const code = (x, y, w, h, seed, fill) => { const r = rng(seed); let d = '', u = 0; while (u < w) { const q = w * (.008 + r() * .03); d += `M${f2(x + u)} ${y}h${f2(Math.min(q, w - u))}v${f2(h * (r() < .2 ? .8 : 1))}h${f2(-Math.min(q, w - u))}z`; u += q + w * (.01 + r() * .022) } return P(d, `fill="${fill}"`) }
export const ringcode = (cx, cy, r, seed, col) => { const q = rng(seed); let o = C(cx, cy, r * .16, `fill="${col}"`); for (let j = 0; j < 4; j++) { const R0 = r * (.34 + j * .2); let a = 0; let d = ''; while (a < 6.1) { const l = .3 + q() * 1.1, b = Math.min(6.2, a + l); d += `M${f2(cx + R0 * Math.sin(a))} ${f2(cy - R0 * Math.cos(a))}A${f2(R0)} ${f2(R0)} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f2(cx + R0 * Math.sin(b))} ${f2(cy - R0 * Math.cos(b))}`; a = b + .25 + q() * .3 } o += P(d, `fill="none" stroke="${col}" stroke-width="${f2(r * .1)}"`) } return o }
/** svg(w,h,defs,body) */
export const svg = (w, h, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${[].concat(defs).map(d => d.def ?? d).join('')}</defs>${[].concat(body).join('')}</svg>`
