// One floor of the park map as a drawing: slab, lands, rooms, the spring, the train line and names placed where they cover nothing.
import {placeName, WING, KINDS} from '../../style/place-names.mjs'
import {voice} from '../../style/land-letters.mjs' // each land's name in its own letters
import {edgeDistance, insidePolygon, polygonArea} from '../../core/polygon.mjs'
import {mix} from './map-drawings.mjs'
import {SHAPE, createMapMarks} from './map-marks.mjs'
import {inBox} from '../park-plan.mjs'
import {stopTitle} from '../travel.mjs'
import {escapeHtml} from '../html.mjs'
import {LANDS, SECTORS} from '../../core/lands.mjs'

// No name is smaller than this; where none fits, the place is named when somebody comes closer. The rooms say their names to a pointer and to a reader.
const LEAST = 13
const luminance = h => {
  const n = parseInt(h.slice(1), 16)
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}
const overlap = (a, b) =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]))
/** The arrow that shows the visitor. px: screen pixels in metres. */
export const youAreHere = px =>
  `<g class="you" data-you><title>You are here</title><circle r="${px(13)}"/><path d="M0 ${-px(12)}L${px(8)} ${px(8)}L0 ${px(4)}L${-px(8)} ${px(8)}Z"/></g>`

// What is asked for most keeps its place first.
const FIRST = ['lift', 'stair', 'care', 'aid', 'aed', 'exit', 'till', 'help']
const rank = kind => (FIRST.indexOf(kind) + 1 || 99)

export function createFloorSheet({plan, views, levels, signs, where}) {
  const {P, D, lands, rooms, spring, landAt, stopLevel} = plan
  const ICON = Object.fromEntries(Object.entries(KINDS).map(([k, n]) => [k, [n, SHAPE[k]?.[1] || '']]))
  const badge = (kind, x, y, s, label) =>
    `<g transform="translate(${x} ${y}) scale(${s})" class="badge"><title>${escapeHtml(label || ICON[kind][0])}</title>${signs ? signs.badge(kind) : `<circle r="8.5"/>${ICON[kind][1]}`}</g>`
  const {marks, names, sectors} = createMapMarks(plan, ICON)
  const wingHere = () => {
    const w = where()
    return !w.cut && !w.whole && w.x < WING
  }
  const onSheet = (level, x) => level === 'B' || x >= WING || wingHere()
  function bounds(level) {
    const b = (D.floors?.[level] || [[-40, 0, 80, 80]])
      .filter(([x, , w]) => onSheet(level, x + w / 2))
      .map(([x, z, w, d]) => [x, z, x + w, z + d])
    for (const r of rooms)
      if (r.level === level && onSheet(level, r.b[0] + r.b[2] / 2)) b.push([r.b[0], r.b[1], r.b[0] + r.b[2], r.b[1] + r.b[3]])
    for (const [x, z, y] of Object.values(P.stops || {}))
      if (stopLevel(y) === level && onSheet(level, x)) b.push([x - 3, z - 3, x + 3, z + 3])
    const x0 = Math.min(...b.map(q => q[0])) - 3,
      z0 = Math.min(...b.map(q => q[1])) - 3,
      x1 = Math.max(...b.map(q => q[2])) + 3,
      z1 = Math.max(...b.map(q => q[3])) + 3
    return {x0, z0, x1, z1, w: x1 - x0, h: z1 - z0}
  }
  // Where a mark would lie on a shop or on another mark it moves aside a little. If there is no room beside it, it waits until somebody comes closer.
  function seat(all, level, px) {
    const shops = rooms.filter(r => r.level === level).map(r => r.b),
      set = [],
      s = px(17),
      free = q => !shops.some(b => overlap(q, b) > 0) && !set.some(m => overlap(q, m.q) > 0)
    for (const m of [...all].sort((a, b) => rank(a.kind) - rank(b.kind)))
      near: for (let r = 0; r <= 26; r += 3)
        for (let i = 0; i < (r ? 16 : 1); i++) {
          const x = m.x + px(r) * Math.cos((i * Math.PI) / 8),
            z = m.z + px(r) * Math.sin((i * Math.PI) / 8),
            q = [x - s / 2, z - s / 2, s, s]
          if (!free(q)) continue
          set.push({...m, x, z, q})
          break near
        }
    return set
  }
  /** B: bounds(level); ppm: pixels a metre; crew: the shift's own pins while somebody works. */
  function drawFloor(level, B, ppm, crew) {
    const X = x => +(x - B.x0).toFixed(2),
      Z = z => +(B.z1 - z).toFixed(2),
      px = n => n / ppm
    const rect = ([x, z, w, d], cls, extra = '') => `<rect class="${cls}" x="${X(x)}" y="${Z(z + d)}" width="${w}" height="${d}" ${extra}/>`
    const path = pts => 'M' + pts.map(([x, z]) => X(x) + ' ' + Z(z)).join('L')
    const button = (act, label) =>
      crew ? `aria-label="${escapeHtml(label)}"` : `role="button" tabindex="0" data-go="${act}" aria-label="${escapeHtml(label)}"`
    const wrap = (str, per) => {
      const lines = []
      for (const word of str.split(' '))
        if (lines.length && (lines.at(-1) + ' ' + word).length <= per) lines[lines.length - 1] += ' ' + word
        else lines.push(word)
      return lines
    }
    const text = (str, x, z, w, h, cls, size = 12, wide = 0.62) => {
      // wide: how wide a letter of the face is, in ems
      for (let s = size; s >= LEAST; s -= 0.5) {
        const em = px(s),
          per = Math.max(1, Math.floor(w / (em * wide))),
          lines = wrap(str, per)
        if (lines.every(l => l.length <= per) && lines.length * em * 1.1 <= h)
          return `<text class="${cls}" font-size="${em}" x="${X(x)}" y="${Z(z) - (lines.length - 1) * em * 0.55 + em * 0.34}">${lines.map((l, i) => `<tspan x="${X(x)}" ${i ? `dy="${em * 1.1}"` : ''}>${escapeHtml(l)}</tspan>`).join('')}</text>`
      }
      return ''
    }
    const fitted = (str, x, z, w, h, cls) => {
      const size = Math.max(LEAST, Math.min(17, Math.round((Math.min(w, h) * ppm) / 7)))
      w -= px(8)
      h -= px(6)
      const flat = text(str, x, z, w, h, cls, size)
      if (flat || h <= w) return flat
      const up = text(str, x, z, h, w, cls, size)
      return up && `<g transform="rotate(-90 ${X(x)} ${Z(z)})">${up}</g>`
    }
    let base = '',
      ground = '',
      named = '',
      labels = ''
    const icons = seat(marks(level).filter(m => onSheet(level, m.x - 2)), level, px),
      taken = icons.map(m => [m.x - px(9), m.z - px(9), px(18), px(18)])
    for (const b of D.floors?.[level] || []) if (onSheet(level, b[0] + b[2] / 2)) base += rect(b, 'slab')
    for (const b of D.holes?.[level] || []) base += rect(b, 'hole')
    const zones = level === 'B' ? sectors() : []
    for (const s of zones) for (const b of s.rects) base += rect(b, 'sector', `fill="${SECTORS[s.key]}"`)
    const built = (x, z) => (D.floors?.[level] || []).some(b => inBox(b, x, z)) || rooms.some(r => r.level === level && inBox(r.b, x, z))
    for (const m of icons) if (!built(m.x, m.z)) base += `<circle class="garden" cx="${X(m.x)}" cy="${Z(m.z)}" r="${Math.max(4, px(20))}"/>`
    for (const [name, [x, z, y]] of Object.entries(P.stops || {}))
      if (stopLevel(y) === level && !built(x, z)) {
        const [x0, x1, z0, z1] = P.platforms?.[name] || [x - 3, x + 3, z - 3, z + 3]
        base += rect([x0 - 4, z0 - 4, x1 - x0 + 8, z1 - z0 + 8], 'garden', 'rx="4"')
      }
    for (const i of P.items || D.items || [])
      if (String(i.l) === level && i.k === 'lane') base += rect(i.b, /walk/i.test(i.tag) ? 'lane walk' : 'lane')
    const here = lands
      .filter(l => String(l.level) === level && onSheet(level, l.outline.reduce((s, p) => s + p[0], 0) / l.outline.length))
      .sort((a, b) => polygonArea(b.outline) - polygonArea(a.outline))
    for (const l of here) {
      const c = LANDS[l.land]
      ground += `<path class="land" d="${[l.outline, ...(l.holes || [])].map(r => path(r) + 'Z').join('')}" fill="${mix(c.floor[1], '#f6ecd4', 0.62)}" stroke="${c.wall[1]}" fill-rule="evenodd" ${button('land:' + l.land, placeName(l.land, level))}><title>${escapeHtml(placeName(l.land, level))}</title></path>`
    }
    // a room's name moves up or down where pictures stand in its middle
    const clearBand = (x, z, w, d) => {
      const hits = v => icons.filter(m => m.x > x && m.x < x + w && Math.abs(m.z - v) < px(14)).length
      return d * ppm < 24 || !hits(z + d / 2)
        ? z + d / 2
        : [0.5, 0.8, 0.2, 0.74, 0.26].map(f => z + d * f).sort((a, b) => hits(a) - hits(b))[0]
    }
    const shown = rooms.filter(r => r.level === level && onSheet(level, r.b[0] + r.b[2] / 2))
    for (const r of shown) {
      const [x, z, w, d] = r.b,
        land = landAt(level, x + w / 2, z + d / 2),
        c = land && LANDS[land],
        [field, edge] = c ? [c.wall[1], c.metal[0]] : D.palette?.[r.p] || ['#5a4a80', '#8d7ab8'],
        ink = luminance(field) > 0.55 ? '#1d1230' : '#fff4da'
      named += `<g class="room" ${button('room:' + r.id, r.name)}><title>${escapeHtml(r.name)}</title>${rect([x + 0.15, z + 0.15, w - 0.3, d - 0.3], '', `rx="1.2" fill="${field}" stroke="${edge}"`)}<g fill="${ink}">${fitted(r.name, x + w / 2, clearBand(x, z, w, d), w - 0.6, Math.max(d - 0.4 - Math.abs(clearBand(x, z, w, d) - z - d / 2) * 2, Math.min(d - 0.4, px(28))), 'rname')}</g></g>`
    }
    // the spring: a round eye with its spiral
    if (['0', '1', '2'].includes(level)) {
      const {x, z, r} = spring,
        spiral = Array.from({length: 90}, (_, i) => {
          const a = (i / 89) * Math.PI * 6,
            q = (r * 0.58 * i) / 89
          return [x + q * Math.cos(a), z + q * Math.sin(a)]
        })
      named += `<g class="spring"><title>${escapeHtml(views.Spring?.[0] || 'Spring')}</title><circle class="halo" cx="${X(x)}" cy="${Z(z)}" r="${r * 1.18}"/><circle class="eye" cx="${X(x)}" cy="${Z(z)}" r="${r}"/><path d="${path(spiral)}"/></g>`
      if (views.Spring)
        labels += settle(
          views.Spring[0],
          [[x, z - r * 0.8, 4], [x, z + r * 0.8, 3], [x, z - r * 1.35, 2], [x, z + r * 1.35, 1]],
          [15, 13],
          'lname',
        )
      taken.push([x - r, z - r, 2 * r, 2 * r])
    }
    // the line: solid where it runs on this floor, faint elsewhere
    let line = '',
      run = [],
      on = null
    const flush = () => {
      if (run.length > 1) line += `<path class="track${on ? '' : ' far'}" d="${path(run)}"/>`
      run = run.slice(-1)
    }
    const track = (P.track || []).filter((_, i) => i % 6 === 0)
    for (const [x, z, y] of track) {
      const now = stopLevel(y) === level
      if (now !== on) {
        flush()
        on = now
      }
      run.push([x, z])
    }
    flush()
    let stops = ''
    for (const [name, [x, z, y]] of Object.entries(P.stops || {}))
      if (stopLevel(y) === level)
        stops += `<g class="stop" ${button('stop:' + name, stopTitle(name) + ' stop')}>${badge('stop', X(x), Z(z), px(1.35), stopTitle(name) + ' stop')}<g class="lname">${text(stopTitle(name), x, z - px(20), px(80), px(24), '', LEAST)}</g></g>`
    // A name goes where it covers no room, icon or other name: across its land first, smaller if it must.
    for (const r of shown) taken.push(r.b)
    function settle(str, spots, sizes, cls, v, home) {
      const wide = v ? v.wide * 1.1 : 0.6
      let best = null
      if (v) sizes = sizes.map(n => (n * 0.74) / v.cap + 1)
      for (const size of sizes)
        for (const per of [99, 11]) {
          const lines = wrap(str, per),
            w = px(size) * wide * Math.max(...lines.map(l => l.length)),
            h = px(size) * 1.15 * lines.length
          for (const [x, z, room] of spots) {
            if (x - w / 2 < B.x0 || x + w / 2 > B.x1) continue // the sheet's own edge would cut it
            const q = [x - w / 2, z - h / 2, w, h],
              hit = taken.reduce((s, b) => s + overlap(q, b), 0) / (w * h),
              out = home && !(insidePolygon(home, x - w / 2, z) && insidePolygon(home, x + w / 2, z)) ? 12 : 0, // rather a little over a mark than off its own land
              score = hit * 100 + out - Math.min(room, 6) / 20 - size / 40 - (per > 11 ? 0.05 : 0)
            if (!best || score < best.score) best = {score, hit, q, x, z, w, h, size}
          }
        }
      if (!best || best.hit > 0.2) return ''
      taken.push(best.q)
      return `<g class="${cls}${v ? ' own' : ''}"${v ? ` style="${v.css}"` : ''}>${text(v?.up ? str.toUpperCase() : str, best.x, best.z, best.w * 1.02, best.h * 1.02, '', best.size, v ? wide : 0.62)}</g>`
    }
    for (const s of zones) {
      const [x, z, w, d] = [...s.rects].sort((a, b) => b[2] * b[3] - a[2] * a[3])[0],
        tall = d > w,
        spots = []
      for (let i = 1; i < 8; i++)
        for (const off of [0, -2.5, 2.5])
          spots.push(
            tall ? [x + w / 2 + off, z + (d * i) / 8, 8 - Math.abs(4 - i)] : [x + (w * i) / 8, z + d / 2 + off, 8 - Math.abs(4 - i)],
          )
      labels += settle(s.name, spots, [15, 13], 'lname sector')
    }
    for (const n of names(level)) {
      const spots = []
      for (let d = 0; d <= 8; d += 1)
        for (const k of d ? [-d, d] : [0]) spots.push(n.along === 'z' ? [n.x, n.z + k, 8 - d] : [n.x + k, n.z, 8 - d])
      labels += settle(n.name, spots, [13], 'lname street')
    }
    for (const key of new Set(here.map(l => l.land))) {
      const o = here.find(l => l.land === key).outline,
        xs = o.map(p => p[0]),
        zs = o.map(p => p[1]),
        spots = []
      for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x += 1)
        for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += 1) if (insidePolygon(o, x, z)) spots.push([x, z, edgeDistance(o, x, z)])
      const before = taken.length,
        name = settle(placeName(key, level), spots, [15, 14, 13], 'lname', voice(key, placeName(key, level)), o)
      labels += name
      if (name && signs) {
        // above the name, or below, wherever it touches nothing
        const [bx, bz, bw, bh] = taken[before],
          s = px(22),
          mx = bx + bw / 2
        for (const mz of [bz + bh + s * 0.62, bz - s * 0.62]) {
          const q = [mx - s * 0.6, mz - s * 0.6, s * 1.2, s * 1.2]
          if (!taken.some(t => overlap(q, t) > 0)) {
            taken.push(q)
            labels += signs.crest(key, X(mx), Z(mz), s)
            break
          }
        }
      }
    }
    const small = Math.min(px(1.05), 0.2)
    const you = youAreHere(px)
    let pins = ''
    if (crew) {
      const way = crew.way()
      if (way?.l === level && way.path.length > 1) pins += `<path class="way" d="${path(way.path)}" stroke-width="${px(4)}"/>`
      for (const p of crew.pins())
        if (p.l === level)
          pins += `<g class="pin ${p.kind}${p.now ? ' now' : ''}" ${p.id ? `role="button" tabindex="0" data-job="${p.id}" aria-label="${escapeHtml(p.label)}"` : ''} transform="translate(${X(p.x)} ${Z(p.z)}) scale(${px(1)})"><title>${escapeHtml(p.label)}</title>${p.kind === 'cart' ? '<rect x="-10" y="-8" width="20" height="16" rx="3"/><path d="M-10 0H10M0-8V8"/>' : p.kind === 'shelf' ? '<circle r="5"/>' : `<circle r="12"/><text y="5">${p.mark}</text>`}</g>`
    }
    const drawing = `<svg width="${Math.round(B.w * ppm)}" height="${Math.round(B.h * ppm)}" viewBox="0 0 ${B.w} ${B.h}" role="group" aria-label="${escapeHtml(levels[level])} floor">${base}${ground}${line}${named}<g class="marks">${icons.map(m => badge(m.kind, X(m.x), Z(m.z), Math.max(small, px(0.86)), m.label)).join('')}</g>${stops}<g class="names">${labels}</g>${pins}${you}</svg>`
    const kinds = [...new Set([...icons.map(m => m.kind), ...(stops ? ['stop'] : [])])]
    const legend =
      kinds.map(k => `<span><svg viewBox="-9 -9 18 18" aria-hidden="true">${badge(k, 0, 0, 1)}</svg>${ICON[k][0]}</span>`).join('')
    return {drawing, legend}
  }
  return {bounds, drawFloor}
}
