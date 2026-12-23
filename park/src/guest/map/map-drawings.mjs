import {insidePolygon} from '../../core/polygon.mjs'
import {randomAt2} from '../../core/random.mjs'
// The park map's drawings: the Outside sheet as a souvenir map, and the pictograms and land crests the signs use.
// Everything is drawn here in SVG (and, for the pictograms, by the sign painter's own strokes). Map units are metres,
// x east, z north; a point goes on the sheet at (x-B.x0, B.z1-z).

const CREAM = '#fff4da',
  INK = '#241242',
  BRASS = '#e2ac4f',
  GEM = '#39d8e6'
// The signs' pictogram for each thing the map marks.
const PICT = {
  exit: 'exit',
  help: 'help',
  aed: 'aed',
  meet: 'meet',
  returns: 'returns',
  pram: 'pram',
  quiet: 'quiet',
  seat: 'seat',
  care: 'wc',
  lift: 'lift',
  stair: 'stairs',
  water: 'water',
  aid: 'firstaid',
  till: 'tills',
  maps: 'info',
  stop: 'train',
}

/** painter = {icon, emblem} from park/signage.mjs. Returns badge(kind) and crest(land) as SVG, or null without one. */
export function emblems(painter, lands) {
  if (!painter?.icon || !painter.emblem) return null
  const made = new Map()
  const picture = (key, size, paint) => {
    let url = made.get(key)
    if (!url) {
      const c = document.createElement('canvas')
      c.width = c.height = size
      paint(c.getContext('2d'))
      made.set(key, (url = c.toDataURL()))
    }
    return url
  }
  return {
    badge: kind =>
      `<rect x="-8.5" y="-8.5" width="17" height="17" rx="4" fill="#241f40" stroke="${CREAM}" stroke-width="1.1"/><image x="-7" y="-7" width="14" height="14" href="${picture('i' + kind, 64, g => painter.icon(g, PICT[kind] || 'info', 2, 2, 60, CREAM))}"/>`,
    crest: (land, x, y, s) => {
      const c = lands[land]
      return `<g class="crest"><circle cx="${x}" cy="${y}" r="${s * 0.58}" fill="${c.wall[0]}" stroke="${c.metal[0]}" stroke-width="${s * 0.09}"/><image x="${x - s * 0.4}" y="${y - s * 0.4}" width="${s * 0.8}" height="${s * 0.8}" href="${picture('e' + land, 96, g => painter.emblem(g, land, 4, 4, 88, CREAM, c.glow))}"/></g>`
    },
  }
}
export const mix = (a, b, k) => {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    p = n(a),
    q = n(b)
  return (
    '#' +
    p
      .map((v, i) =>
        Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0'),
      )
      .join('')
  )
}

const near = (line, x, z, d) =>
  line.some((b, i) => {
    if (!i) return false
    const a = line[i - 1],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz) < d
  })
const hits = (a, b, gap = 0) => a[0] < b[0] + b[2] + gap && b[0] < a[0] + a[2] + gap && a[1] < b[1] + b[3] + gap && b[1] < a[1] + a[3] + gap

/** The sheet's edges: everything named, with room round it for the drawings and the border. */
export function outsideBounds(spots) {
  const xs = [-100, 92],
    zs = [-100, 34]
  for (const s of spots) {
    xs.push(s.x - 14, s.x + 14)
    zs.push(s.z - 10, s.z + 10)
  }
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs)
  return {x0, z0, x1, z1, w: x1 - x0, h: z1 - z0}
}

/** The whole Outside sheet as SVG contents. spots are {name,x,z}; named(objectName) gives a ride's place. */
export function outsideSheet({B, ppm, D, P, shore, spots, named, esc}) {
  const px = n => n / ppm,
    f = v => +v.toFixed(2),
    X = x => f(x - B.x0),
    Z = z => f(B.z1 - z),
    pt = ([x, z]) => X(x) + ' ' + Z(z),
    path = pts => 'M' + pts.map(pt).join('L')
  const poly = (pts, fill, extra = '') => `<path d="${path(pts)}Z" fill="${fill}" ${extra}/>`
  const circle = (x, z, r, fill, extra = '') => `<circle cx="${X(x)}" cy="${Z(z)}" r="${f(r)}" fill="${fill}" ${extra}/>`
  const oval = (x, z, rx, rz, fill, extra = '') =>
    `<ellipse cx="${X(x)}" cy="${Z(z)}" rx="${f(rx)}" ry="${f(rz)}" fill="${fill}" ${extra}/>`
  const line = (pts, color, w, extra = '') =>
    `<path d="${path(pts)}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
  const box = ([x0, x1, z0, z1], fill, r = 1.5, extra = '') =>
    `<rect x="${X(x0)}" y="${Z(z1)}" width="${f(x1 - x0)}" height="${f(z1 - z0)}" rx="${r}" fill="${fill}" ${extra}/>`
  const S = D.site || {},
    rail = P.platforms?.RAIL,
    lake = shore?.lake,
    walk = shore?.walk || [],
    track = (P.track || []).filter((_, i) => i % 8 === 0).map(([x, z]) => [x, z])

  // ---- the ground: three greens ----
  let ground = `<rect width="${f(B.w)}" height="${f(B.h)}" fill="#3f7a56"/>`
  for (let i = 0; i < 70; i++) {
    const x = B.x0 + randomAt2(i, 1) * B.w,
      z = B.z0 + randomAt2(i, 2) * B.h
    ground += oval(x, z, 6 + randomAt2(i, 3) * 12, 4 + randomAt2(i, 4) * 6, randomAt2(i, 5) < 0.5 ? '#4a8b5c' : '#356a4e')
  }

  // ---- paving, roads, water ----
  const flat = []
  const lay = (r, fill, rx) => {
    if (!r) return ''
    flat.push(r)
    return box(r, fill, rx, 'stroke="#e9d9b4" stroke-width=".35"')
  }
  ground +=
    lay(S.Motor, '#6a6086', 2) +
    lay(S.Drop, '#6a6086', 2) +
    lay(S.Road, '#6f6488', 0.5) +
    lay(S.Taxi, '#6f6488', 0.5) +
    lay(S.Walk, '#b79bb8') +
    lay(S.Dock, '#b79bb8') +
    lay([-41, 41, -14, -1], '#b79bb8')
  for (const r of [S.Road, S.Taxi])
    if (r)
      ground += line([[r[0] + 1, (r[2] + r[3]) / 2], [r[1] - 1, (r[2] + r[3]) / 2]], CREAM, 0.45, 'stroke-dasharray="2.4 2"')
  if (S.Motor) {
    const [x0, x1, z0, z1] = S.Motor,
      paint = ['#ff7a70', '#39d8e6', '#ffd24a', '#b48aff']
    for (let j = 0; j < 2; j++)
      for (let i = 0; i * 6 + x0 + 4 < x1 - 2; i++) {
        if (randomAt2(i, j + 7) < 0.3) continue
        const x = x0 + 4 + i * 6,
          z = z0 + 5 + j * 12
        ground +=
          box([x - 1.5, x + 1.5, z - 2.6, z + 2.6], paint[(i + j * 2) % 4], 1.2) + box([x - 1, x + 1, z - 0.6, z + 1.2], '#eafcff', 0.6)
      }
  }
  const garden = rail && [rail[0] - 9, rail[1] + 6, rail[2] - 4, rail[3] + 4]
  if (garden) {
    flat.push(garden)
    ground += box(garden, '#58a467', 5, 'stroke="#e9d9b4" stroke-width=".35"')
    for (let i = 0; i < 26; i++)
      ground += circle(
        garden[0] + 2 + randomAt2(i, 11) * (garden[1] - garden[0] - 4),
        garden[2] + 2 + randomAt2(i, 12) * (garden[3] - garden[2] - 4),
        0.55,
        ['#ff9ac0', '#ffd24a', CREAM][i % 3],
      )
  }
  for (let i = 0; i < 30; i++)
    ground += circle(8 + randomAt2(i, 21) * 11, -31 + randomAt2(i, 22) * 14, 0.6, ['#ff9ac0', '#ffd24a', CREAM][i % 3]) // the front garden's flowers
  const icons = [],
    art = [] // boxes the names keep off, in metres [x,z,w,h]
  const keep = (x, z, w, h) => icons.push([x - w / 2, z - h / 2, w, h])
  let water = ''
  if (lake) {
    water +=
      poly(lake, 'none', 'stroke="#e8c88a" stroke-width="3" stroke-linejoin="round"') +
      poly(lake, '#2f7fa6', 'stroke="#bff6ff" stroke-width=".8" stroke-linejoin="round"')
    const xs = lake.map(p => p[0]),
      zs = lake.map(p => p[1])
    for (let j = 0, z = Math.min(...zs) + 4; z < Math.max(...zs); z += 6.5, j++)
      for (let x = Math.min(...xs) + 4 + (j % 2) * 5; x < Math.max(...xs); x += 10.5)
        if (
          [[-2.6, 0], [2.6, 0], [0, 1.6], [0, -1.6]].every(([u, v]) => insidePolygon(lake, x + u, z + v))
        )
          water += `<path d="M${X(x - 2.4)} ${Z(z)}q1.2 -1.5 2.4 0t2.4 0" fill="none" stroke="#bff6ff" stroke-opacity=".55" stroke-width=".45" stroke-linecap="round"/>`
  }

  // ---- the walk, the beach, the pier with its planks, the lookout ----
  let decks = ''
  if (shore) {
    const [bx, bz, rx, rz] = shore.beach,
      p = shore.pier,
      [lx, lz] = shore.lookout.at
    decks += line(walk, '#8a6a4a', 3.8) + line(walk, '#e6cb9a', 2.7) + line(walk, '#b9986a', 0.35, 'stroke-dasharray=".2 1.8"')
    decks += oval(bx, bz, rx, rz * 0.72, '#f0d596')
    for (const [dx, dz, c] of [[-6, 1, '#ff7a70'], [3, 2, '#39b8a8']]) {
      const x = bx + dx,
        z = bz + dz
      decks += circle(x, z, 2.6, CREAM)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2,
          b = a + Math.PI / 4
        decks += `<path d="M${X(x)} ${Z(z)}L${X(x + 2.6 * Math.cos(a))} ${Z(z + 2.6 * Math.sin(a))}A2.6 2.6 0 0 0 ${X(x + 2.6 * Math.cos(b))} ${Z(z + 2.6 * Math.sin(b))}Z" fill="${c}"/>`
      }
      decks += circle(x, z, 0.45, BRASS)
      keep(x, z, 5.4, 5.4)
    }
    const boards = [p.from, p.to, p.head]
    decks +=
      line(boards, '#6d4a32', 4.2) +
      line(boards, '#d9a873', 3) +
      line(boards, '#8a5f3e', 3, 'stroke-dasharray=".28 1.05" stroke-linecap="butt"')
    const [hx, hz] = p.head
    decks += circle(hx, hz, 8.2, '#d9a873', 'stroke="#6d4a32" stroke-width=".8"')
    for (let v = -6; v <= 6; v += 2) {
      const w = Math.sqrt(64 - v * v)
      decks += line([[hx - w, hz + v], [hx + w, hz + v]], '#8a5f3e', 0.25)
    }
    decks += circle(lx, lz, 4.8, '#d9a873', 'stroke="#6d4a32" stroke-width=".8"')
    decks += `<path d="M${X(lx - 3)} ${Z(lz - 1)}V${Z(lz + 4.5)}H${X(lx + 3)}V${Z(lz - 1)}" fill="none" stroke="${BRASS}" stroke-width=".9"/>`
  }

  // ---- the shuttle rail ----
  let railway = ''
  if (track.length > 8) {
    railway +=
      line(track, '#3b2a58', 1.3) +
      line(track, '#d9c6e8', 0.9, 'stroke-dasharray=".35 1.3" stroke-linecap="butt"') +
      line(track, '#ff9ac0', 0.3)
    const i = Math.floor(track.length * 0.12),
      [ax, az] = track[i],
      [bx, bz] = track[i + 2] || track[i - 2],
      turn = f((Math.atan2(az - bz, bx - ax) * 180) / Math.PI)
    railway += `<g transform="translate(${pt([ax, az])}) rotate(${turn})"><rect x="-4.5" y="-1.8" width="9" height="3.6" rx="1.7" fill="#c9394f" stroke="${BRASS}" stroke-width=".5"/><path d="M-2.6 -.5h1.6M-.3 -.5h1.6M2 -.5h1.2" stroke="#ffe8a8" stroke-width="1"/></g>`
    keep(ax, az, 9, 5)
  }

  // ---- the rides ----
  const wheel = named('Great Wheel'),
    ring = named('Tide Ring · boats')
  if (wheel) {
    const [x, z] = wheel,
      cz = z + 4,
      R = 9
    let g =
      line([[x - 6, z - 9], [x, cz], [x + 6, z - 9]], CREAM, 1) +
      circle(x, cz, R, 'none', `stroke="${BRASS}" stroke-width="1.1"`) +
      circle(x, cz, R * 0.72, 'none', `stroke="${CREAM}" stroke-width=".35"`)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        u = x + R * Math.cos(a),
        v = cz + R * Math.sin(a)
      g +=
        line([[x, cz], [u, v]], CREAM, 0.3) + circle(u, v, 1.45, ['#ff7a70', GEM, '#ffd24a', '#b48aff', '#7fe08a'][i % 5], `stroke="${INK}" stroke-width=".25"`)
    }
    art.push(g + circle(x, cz, 1.5, BRASS))
    keep(x, cz - 1, 21, 25)
  }
  if (ring) {
    const [x, z] = ring
    let g =
      oval(x, z, 8, 5.6, '#e8c88a') +
      oval(x, z, 6.4, 4.4, '#58a467') +
      oval(x, z - 0.4, 3.4, 2.2, GEM, `stroke="${CREAM}" stroke-width=".5"`)
    g += line([[x, z - 0.4], [x, z + 4.6]], '#d8fbff', 0.8)
    for (const s of [-1, 1])
      for (const [r, h] of [[2.2, 3.8], [3.8, 2.4]])
        g += `<path d="M${X(x)} ${Z(z + 4)}Q${X(x + s * r * 0.7)} ${Z(z + 4 + h * 0.6)} ${X(x + s * r)} ${Z(z + 0.4)}" fill="none" stroke="#d8fbff" stroke-width=".45" stroke-linecap="round"/>`
    art.push(g)
    keep(x, z + 0.5, 17, 13)
  }
  if (shore) {
    const [hx, hz] = shore.pier.head,
      x = hx + 2.5,
      z = hz + 6
    let g =
      line([[x - 2, z - 2.6], [x - 1, z - 5.6]], INK, 0.25) +
      line([[x + 2, z - 2.6], [x + 1, z - 5.6]], INK, 0.25) +
      box([x - 1.3, x + 1.3, z - 7.4, z - 5.4], '#8a5528', 0.4)
    g +=
      oval(x, z + 1, 4.4, 4.8, '#ff7a70', `stroke="${INK}" stroke-width=".3"`) +
      oval(x, z + 1, 2.6, 4.8, CREAM) +
      oval(x, z + 1, 1, 4.8, '#ffb24a')
    art.push(g)
    keep(x, z - 0.5, 10, 14)
  }

  // ---- the mountain over the Wonder Wheel block, with its waterfall ----
  let house = ''
  {
    const peaks = [[-43, 9], [-33, 20], [-27, 15], [-16, 27], [-6, 18], [2, 31], [11, 21], [18, 25], [27, 14], [33, 19], [43, 9]]
    house += poly([...peaks, [43, 8], [-43, 8]], '#6b4d96', `stroke="#3b2a58" stroke-width=".6" stroke-linejoin="round"`)
    for (const i of [1, 3, 5, 7, 9]) {
      const [x, z] = peaks[i]
      house += poly([[x, z], [x + 7, z - 9], [x + 1.5, z - 7], [x + 0.5, 9], [x - 2, z - 8]], '#8a68b8')
    }
    for (const [x, z] of [peaks[3], peaks[5]])
      house += poly(
        [[x, z + 1.4], [x + 1.5, z - 2], [x, z - 3.4], [x - 1.5, z - 2]],
        GEM,
        `stroke="${CREAM}" stroke-width=".3"`,
      )
    house +=
      `<path d="M${X(18)} ${Z(24)}C${X(21)} ${Z(20)} ${X(17)} ${Z(16)} ${X(21)} ${Z(9)}H${X(25)}C${X(21)} ${Z(16)} ${X(24)} ${Z(20)} ${X(19.6)} ${Z(23.6)}Z" fill="#bff6ff"/>` +
      line([[20, 21], [21, 15], [23, 10]], '#ffffff', 0.35, 'stroke-dasharray="1.4 1"') +
      oval(23, 9, 4, 1.3, '#eaffff')
    house += box([-40, 40, -1, 9], '#4a2f68', 1, `stroke="${BRASS}" stroke-width=".7"`)
    for (let x = -37; x < 38; x += 4.4)
      if (Math.abs(x + 1.2) > 13) house += box([x, x + 2.6, 1, 4], '#ffd98a', 1) + box([x, x + 2.6, 5, 7], '#ffd98a', 0.6)
    house += box([-14, 14, 1.6, 7.4], INK, 2, `stroke="${BRASS}" stroke-width=".8"`)
    house += `<text x="${X(0)}" y="${Z(3.2)}" font-size="${f(Math.min(px(15), 3.9))}" font-weight="800" text-anchor="middle" fill="#ffd98a">Wonder Wheel</text>`
    house += circle(0, 11.6, 3.4, '#3b2a58', `stroke="${BRASS}" stroke-width=".7"`)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      house += line([[0, 11.6], [3.3 * Math.cos(a), 11.6 + 3.3 * Math.sin(a)]], BRASS, 0.3)
    }
    keep(0, 14, 88, 34)
    house = `<g role="button" tabindex="0" data-level="0" aria-label="Inside the store: see its floors" class="house">${house}</g>`
  }

  // ---- names on little plates: at least 12.5 px, none touching another, a dot, a drawing or the edge ----
  const taken = spots.map(s => [s.x - px(8), s.z - px(8), px(16), px(16)])
  const names = spots.map(s => {
    const em = px(13),
      w = s.name.length * em * 0.6 + px(12),
      h = em + px(8)
    let best = null
    for (const d of [13, 20, 30, 42, 56, 72])
      for (const [u, v] of [[0, -1], [0, 1], [1, 0], [-1, 0], [0.8, -0.7], [-0.8, -0.7], [0.8, 0.7], [-0.8, 0.7]]) {
        const cx = s.x + u * (px(d) + (u ? w / 2 - px(4) : 0)),
          cz = s.z + v * px(d + (v ? 3 : 0)),
          q = [cx - w / 2, cz - h / 2, w, h]
        if (q[0] < B.x0 + 3 || q[0] + w > B.x1 - 3 || q[1] < B.z0 + 3 || q[1] + h > B.z1 - 3) continue
        if (taken.some(t => hits(q, t, px(3)))) continue
        // better off the drawings, and not astride the shore
        const wet = lake
          ? [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]].filter(([a, b]) => insidePolygon(lake, q[0] + a, q[1] + b)).length
          : 0
        const score = d + icons.filter(t => hits(q, t)).length * 60 + (wet % 5 ? 18 : 0)
        if (!best || score < best.score) best = {score, q, cx, cz, d}
      }
    if (!best) {
      const cz = s.z - px(90)
      best = {q: [s.x - w / 2, cz - h / 2, w, h], cx: s.x, cz, d: 90}
    }
    taken.push(best.q)
    const tie =
      best.d > 25
        ? line([[s.x, s.z], [best.cx, best.cz]], CREAM, px(1.2))
        : ''
    return {
      s,
      q: best.q,
      tie,
      svg: `<rect class="plate" x="${X(best.q[0])}" y="${Z(best.q[1] + h)}" width="${f(w)}" height="${f(h)}" rx="${f(px(6))}" fill="${CREAM}" stroke="${BRASS}" stroke-width="${f(px(1.2))}"/><text x="${X(best.cx)}" y="${Z(best.cz) + f(em * 0.35)}" font-size="${f(em)}" font-family="Fredoka,system-ui,sans-serif" font-weight="600" text-anchor="middle" fill="${INK}">${esc(s.name)}</text>`,
    }
  })

  // ---- clumps of little crystal trees, wherever nothing else is ----
  let trees = ''
  const clear = (x, z) =>
    !flat.some(([x0, x1, z0, z1]) => x > x0 - 2.5 && x < x1 + 2.5 && z > z0 - 3 && z < z1 + 2.5) &&
    !(lake && (insidePolygon(lake, x, z) || near([...lake, lake[0]], x, z, 3.2))) &&
    !near(walk, x, z, 4) &&
    !near(track, x, z, 3) &&
    !(x > -46 && x < 46 && z > -3 && z < 33) &&
    !(x > 7 && x < 20 && z > -32 && z < -16) &&
    ![...icons, ...taken].some(q => hits([x - 1.6, z - 1, 3.2, 4], q)) &&
    x > B.x0 + 4 &&
    x < B.x1 - 4 &&
    z > B.z0 + 4 &&
    z < B.z1 - 6
  const hue = [['#39b8a8', '#7fe0cf'], ['#d9608a', '#ff9ac0'], ['#7a5cc8', '#b48aff'], ['#4fa862', '#a9d66a']]
  for (let j = 0, z = B.z1 - 6; z > B.z0 + 3; z -= 6.4, j++)
    for (let i = 0, x = B.x0 + 5 + (j % 2) * 3.6; x < B.x1 - 3; x += 7.2, i++) {
      if (randomAt2(i, j) < 0.42) continue
      const kind = Math.floor(randomAt2(i + 3, j + 5) * 4),
        n = 2 + Math.floor(randomAt2(i, j + 9) * 2)
      for (let k = 0; k < n; k++) {
        const u = x + (k - (n - 1) / 2) * 2.1 + randomAt2(i, k + j * 7) - 0.5,
          v = z + (k % 2 ? 1.3 : 0) + randomAt2(k, i + j * 3) - 0.5,
          h = 2.4 + randomAt2(i + k, j) * 1.5
        if (!clear(u, v)) continue
        const [dark, light] = hue[(kind + (k === 2)) % 4]
        trees +=
          oval(u, v - 0.2, 1.3, 0.55, '#24503a') +
          line([[u, v], [u, v + 1]], '#6d4a32', 0.35) +
          poly([[u, v + h + 0.8], [u + 1.15, v + 1.6], [u, v + 0.6], [u - 1.15, v + 1.6]], dark) +
          poly([[u, v + h + 0.8], [u, v + 0.6], [u - 1.15, v + 1.6]], light)
      }
    }

  // ---- compass and painted border ----
  const c = px(26),
    cx = B.x1 - px(46),
    cy = B.z0 + px(46)
  let rose = ''
  if (![...taken, ...icons].some(q => hits([cx - c, cy - c, 2 * c, 2 * c], q))) {
    rose =
      circle(cx, cy, c, '#2f2350', `stroke="${BRASS}" stroke-width="${f(px(2))}"`) +
      poly(
        [
          [cx, cy + c * 0.9],
          [cx + c * 0.2, cy + c * 0.2],
          [cx + c * 0.9, cy],
          [cx + c * 0.2, cy - c * 0.2],
          [cx, cy - c * 0.9],
          [cx - c * 0.2, cy - c * 0.2],
          [cx - c * 0.9, cy],
          [cx - c * 0.2, cy + c * 0.2],
        ],
        CREAM,
      ) +
      poly([[cx, cy + c * 0.9], [cx + c * 0.2, cy + c * 0.2], [cx - c * 0.2, cy + c * 0.2]], '#ff7a70') +
      `<text x="${X(cx)}" y="${Z(cy + c + px(5))}" font-size="${f(px(13))}" font-weight="800" text-anchor="middle" fill="${CREAM}" stroke="${INK}" stroke-width="${f(px(3))}" paint-order="stroke">N</text>`
  }
  const frame = (inset, color, w) =>
    `<rect x="${f(px(inset))}" y="${f(px(inset))}" width="${f(B.w - px(inset * 2))}" height="${f(B.h - px(inset * 2))}" rx="${f(px(14))}" fill="none" stroke="${color}" stroke-width="${f(px(w))}"/>`
  let border = frame(4, BRASS, 8) + frame(10, CREAM, 1.5) + frame(0.5, INK, 2)
  for (const [u, v] of [[10, 10], [B.w * ppm - 10, 10], [10, B.h * ppm - 10], [B.w * ppm - 10, B.h * ppm - 10]])
    border += `<path d="M${f(px(u))} ${f(px(v - 8))}l${f(px(7))} ${f(px(8))}l${f(px(-7))} ${f(px(8))}l${f(px(-7))} ${f(px(-8))}Z" fill="${GEM}" stroke="${BRASS}" stroke-width="${f(px(1.5))}"/>`

  const plates = names
    .map(
      ({s, tie, svg}, i) =>
        `<g class="spot" role="button" tabindex="0" data-go="spot:${i}" aria-label="${esc(s.name)}">${tie}${circle(s.x, s.z, px(5), '#ffd98a', `class="dot" stroke="${INK}" stroke-width="${f(px(1.5))}"`)}${circle(s.x, s.z, px(18), 'transparent', 'class="hit"')}${svg}</g>`,
    )
    .join('')
  return ground + water + decks + trees + house + railway + art.join('') + rose + border + plates
}
