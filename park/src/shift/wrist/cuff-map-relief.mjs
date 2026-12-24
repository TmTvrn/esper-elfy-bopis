// The map as a relief: a tray for the building, a raised slab for every land, water, the rooms and the little landmarks on them.
// One floor is painted once onto a canvas and again only when its size, the hour or the wanted lands change. Nothing here runs per frame.
import {LANDS} from '../../core/lands.mjs'
import {tenSteps, toHex, toLab} from '../../core/ten-steps.mjs'
import {randomAt2} from '../../core/random.mjs'
import {mixHex} from './mix.mjs'
import {melt} from './cuff-map-shapes.mjs'
import {landmarks, ROOM_OF, spill} from './cuff-map-landmarks.mjs'

export const AIR = 40 // units around the drawing: slabs have thickness, shadows and tall things standing on them
const NIGHTFALL = '#141a52',
  PAPER = '#ffffff',
  SUN = '#fff6d6',
  AMBER = {rim: '#ffd95c', top: '#ffc83c', side: '#e08c10', room: '#f2ae2c'},
  TRAY = {rim: '#a9cdf0', top: '#8fc3ec', low: '#69a6de', side: '#4c80c4'},
  // Which step of its own color a land wears: Pipe Row is a dark place, paper and crew are quiet ones.
  STEP = {pipe: [5, 7, 9], paper: [4, 5, 7], cloud: [3, 4, 6], star: [3, 4, 6], tide: [4, 5, 7], orchard: [3, 4, 6], yard: [6, 6, 8]},
  // The crew's wing is the plain part of the building, a shade nearer than its floor.
  CREW = {rim: '#b6cbe8', top: '#a2bcdf', side: '#5677b0', room: '#7db4df'},
  LEAST = 14 // square meters: smaller pieces are service lifts and slivers
/** The same color with more of itself: paint in the sun, not on glass. */
function rich(hex) {
  const [L, a, b] = toLab(hex)
  return toHex([Math.min(0.97, L * 1.045), a * 1.26, b * 1.3])
}
const looks = new Map()
function lookOf(land) {
  if (land === 'crew') return CREW
  if (!looks.has(land)) {
    const ten = tenSteps(LANDS[land]?.wall[1] || '#5d7f9a'),
      [rim, top, side] = STEP[land] || [4, 5, 7]
    looks.set(land, {
      rim: rich(mixHex(ten[top - 1], ten[rim - 1], 0.45)),
      top: rich(mixHex(ten[top - 1], ten[rim - 1], 0.15)),
      side: rich(ten[side - 1]),
      room: rich(mixHex(ten[Math.min(7, side - 1)], ten[top - 1], 0.6)),
    })
  }
  return looks.get(land)
}
const ringOf = ([x, z, w, d]) => [
    [x, z],
    [x + w, z],
    [x + w, z + d],
    [x, z + d],
  ],
  sizeOf = P =>
    (Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0]))) * (Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])))

/** Everything a floor's relief needs, in meters. order: the ids of its lands, those to be painted first in front. tight: [{x, z}] where names will lie. */
export function reliefOf(plan, level, order, tight) {
  const D = plan.D,
    mine = plan.lands.filter(a => String(a.level) === level),
    holes = (D.holes?.[level] || []).filter(b => b[2] * b[3] > 60).map(ringOf)
  return {
    level,
    tray: melt((D.floors?.[level] || []).map(ringOf)),
    wells: [holes.length && melt(holes)].filter(Boolean),
    lands: order
      .map(land => {
        const parts = mine.filter(a => a.land === land && sizeOf(a.outline) > LEAST),
          cut = parts.flatMap(a => a.holes || []).filter(h => sizeOf(h) > 60)
        return {
          land,
          ...(parts.length &&
            melt(
              parts.map(a => a.outline),
              cut,
            )),
        }
      })
      .filter(s => s.d),
    rooms: plan.rooms
      .filter(r => r.level === level)
      .map(r => ({land: ROOM_OF[r.id], ...melt([ringOf(r.b)])}))
      .filter(r => r.d),
    lanes: (D.items || []).filter(i => String(i.l) === level && i.k === 'lane'),
    medals: (D.medals || []).filter(m => String(m.level) === level),
    streams: (D.streams || []).filter(m => String(m.level) === level),
    things: landmarks({...plan, P: {...plan.P, rooms: plan.rooms}}, level, tight),
  }
}
/**
 * f: {k, x, y, w, h, u}: k pixels to a meter, the meter point at the upper left corner of the canvas, its size in pixels, the unit of the styles.
 * look: {night, tint, strong, next, want: Set, plain}. plain: only the slabs, the other lands quiet as glass, for the small piece beside an order.
 */
export function paintRelief(canvas, R, f, look) {
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    {k, u} = f,
    W = Math.max(1, Math.round(f.w * dpr)),
    H = Math.max(1, Math.round(f.h * dpr))
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d'),
    to = new DOMMatrix([k, 0, 0, k, -f.x * k, -f.y * k]),
    seen = s => s && s.x1 >= f.x && s.y1 >= f.y && s.x0 <= f.x + f.w / k && s.y0 <= f.y + f.h / k,
    path = s => {
      const p = new Path2D()
      p.addPath(new Path2D(s.d), to)
      return p
    },
    X = x => (x - f.x) * k,
    Y = z => (-z - f.y) * k,
    down = (s, a, b) => {
      const c = g.createLinearGradient(0, (s.y0 - f.y) * k, u * 30, (s.y1 - f.y) * k)
      c.addColorStop(0, a)
      c.addColorStop(1, b)
      return c
    },
    // Shadows do not follow the scale of a canvas.
    shade = (color, blur, y) => {
      g.shadowColor = color
      g.shadowBlur = blur * u * dpr
      g.shadowOffsetY = y * u * dpr
    },
    clear = () => (g.shadowColor = 'transparent'),
    line = (p, color, width) => {
      g.strokeStyle = color
      g.lineWidth = width * u
      p ? g.stroke(p) : g.stroke()
    }
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.lineJoin = g.lineCap = 'round'

  /** A slab with a rounded rim: its shadow, its side, the bright rim and the floor a little lower inside it. */
  function slab(s, c, {high = 10, rim = 5, tiles = 0.2, low} = {}) {
    const p = path(s)
    g.save()
    g.translate(0, high * u)
    shade('#0b1f5ab8', 12, 6)
    g.fillStyle = c.side
    g.fill(p)
    clear()
    g.restore()
    for (let y = high; y > 0; y -= 0.8 / Math.max(1, u)) {
      g.save()
      g.translate(0, y * u)
      g.fillStyle = mixHex(mixHex(c.side, c.rim, 0.42), mixHex(c.side, NIGHTFALL, 0.16), y / high)
      g.fill(p)
      g.restore()
    }
    g.save()
    g.clip(p)
    g.fillStyle = down(s, mixHex(c.top, PAPER, 0.16), low || mixHex(c.top, c.side, 0.2))
    g.fill(p)
    if (tiles) {
      tile(s, tiles)
      stars(s)
    }
    // Light falls in from the upper left.
    const sun = g.createRadialGradient(
      X(s.x0 + (s.x1 - s.x0) * 0.3),
      (s.y0 - f.y) * k,
      0,
      X(s.x0 + (s.x1 - s.x0) * 0.3),
      (s.y0 - f.y) * k,
      (s.x1 - s.x0 + s.y1 - s.y0) * k * 0.55,
    )
    sun.addColorStop(0, '#fffbe240')
    sun.addColorStop(1, '#fffbe200')
    g.fillStyle = sun
    g.fill(p)
    rimOf(s, p, c, rim)
    g.restore()
    if (look.strong) line(p, NIGHTFALL, 1.4)
    return p
  }
  /** Within the clip of a shape: what its rim throws on the floor inside, the rim, and the two lines of light on its edges. */
  function rimOf(s, p, c, rim) {
    shade(mixHex(c.side, NIGHTFALL, 0.4) + 'e8', 7, 4)
    line(p, c.rim, rim * 2)
    clear()
    // A round bar of its own color: dark where it meets the floor, a soft light along its back.
    line(p, mixHex(c.side, c.rim, 0.15), rim * 2 + 1.8)
    // A crisp light on its inner and on its outer edge; between them it is plain and clean.
    line(p, down(s, mixHex(c.rim, SUN, 0.62), mixHex(c.rim, SUN, 0.32)), rim * 2)
    line(p, down(s, mixHex(c.rim, c.side, 0.08), mixHex(c.rim, c.side, 0.22)), rim * 2 - 1.7)
    line(p, down(s, mixHex(c.rim, SUN, 0.14), mixHex(c.rim, c.side, 0.04)), rim * 1.25)
    line(p, down(s, mixHex(c.rim, SUN, 0.68), mixHex(c.rim, SUN, 0.34)), 3.2)
    line(p, mixHex(c.rim, SUN, 0.06), 1.3)
  }
  /** A land as a flat sweet: an edge of its own color, a line of light in it, and a floor that is brightest in the middle. */
  function jelly(s, next) {
    const p = path(s),
      c = next ? AMBER : lookOf(s.land),
      top = next ? '#ffb52e' : mixHex(c.top, '#dfeaf3', s.land === 'pipe' ? 0.7 : 0.5),
      edge = next ? '#ea8a0c' : mixHex(c.side, '#8fa9c2', 0.36)
    g.save()
    shade('#0b2c5a70', 5, 3)
    line(p, edge, 3.4)
    clear()
    g.clip(p)
    g.fillStyle = down(s, mixHex(top, PAPER, next ? 0.2 : 0.34), top)
    g.fill(p)
    for (const w of [15, 11, 8]) line(p, mixHex(top, edge, 0.5) + '2c', w)
    line(p, next ? '#ffe9a6' : mixHex(top, PAPER, 0.72), 5.6)
    line(p, edge, 2.6)
    g.restore()
    line(p, edge, 1.5)
  }
  /** Joints between floor tiles, every 3.5 meters, in rows that do not quite meet. */
  function tile(s, strength) {
    const step = 3.5
    // No two tiles have quite the same color.
    for (let j = Math.floor(s.y0 / step); j * step < s.y1; j++)
      for (let i = Math.floor(s.x0 / step); i * step < s.x1; i++) {
        const v = randomAt2(i + 71, j + 37)
        if (v > 0.3 && v < 0.7) continue
        g.fillStyle = v < 0.5 ? `rgba(18,30,110,${(0.3 - v) * strength * 0.9})` : `rgba(255,255,255,${(v - 0.7) * strength * 1.9})`
        g.fillRect((i * step + (j & 1 ? step * 0.4 : 0) - f.x) * k, (j * step - f.y) * k, step * k, step * k)
      }
    g.beginPath()
    for (let j = Math.floor(s.y0 / step); j * step < s.y1; j++) {
      const y = (j * step - f.y) * k
      g.moveTo((s.x0 - f.x) * k, y)
      g.lineTo((s.x1 - f.x) * k, y)
      for (let i = Math.floor(s.x0 / step); i * step < s.x1; i++) {
        const x = (i * step + (j & 1 ? step * 0.4 : 0) - f.x) * k
        g.moveTo(x, y)
        g.lineTo(x, y + step * k)
      }
    }
    g.lineCap = 'butt'
    g.strokeStyle = `rgba(20,40,110,${strength * 0.5})`
    g.lineWidth = u
    g.stroke()
    g.translate(0, u)
    g.strokeStyle = `rgba(255,255,255,${strength})`
    g.stroke()
    g.translate(0, -u)
    g.lineCap = 'round'
  }
  /** Small warm stars of light on the floor, where the lamps of the park reach it. */
  function stars(s) {
    const step = 8
    for (let j = Math.floor(s.y0 / step); j * step < s.y1; j++)
      for (let i = Math.floor(s.x0 / step); i * step < s.x1; i++) {
        const v = randomAt2(i + 311, j + 97)
        if (v < 0.45) continue
        const x = ((i + 0.2 + 0.6 * randomAt2(i, j + 5)) * step - f.x) * k,
          y = ((j + 0.2 + 0.6 * randomAt2(i + 9, j)) * step - f.y) * k,
          q = (v > 0.86 ? 2 : 0.85) * k
        if (v > 0.86) spill(g, x, y, q * 1.7, '#ffc65a', 0.5)
        g.fillStyle = v > 0.86 ? '#ffe9a6f0' : '#ffeebe9c'
        g.beginPath()
        for (let n = 0; n < 5; n++) {
          const a = 0.2 + v * 3 + (n * Math.PI * 2) / 5,
            m = a + Math.PI / 5
          g.lineTo(x + q * Math.cos(a), y + q * 0.8 * Math.sin(a))
          g.quadraticCurveTo(x + q * 0.4 * Math.cos(a), y + q * 0.32 * Math.sin(a), x + q * 0.42 * Math.cos(m), y + q * 0.34 * Math.sin(m))
        }
        g.closePath()
        g.fill()
      }
  }
  /** Something let into the floor: a room without a land of its own around it, or a well. */
  function sunk(s, a, b, tiles = 0.14) {
    const p = path(s)
    g.save()
    g.clip(p)
    g.fillStyle = down(s, a, b)
    g.fill(p)
    if (tiles) {
      tile(s, tiles)
      stars(s)
    }
    shade('#0a1250b0', 9, 5)
    line(p, a, 1.6)
    line(p, a, 1.6)
    line(p, a, 1.6)
    clear()
    g.restore()
    line(p, mixHex(a, PAPER, 0.45) + 'b0', 1.2)
  }

  const plain = look.plain
  const tray = !plain && seen(R.tray) && slab(R.tray, TRAY, {high: 9, rim: 6, tiles: 0.3, low: TRAY.low})
  for (const r of R.rooms) {
    if (plain || !seen(r)) continue
    const c = r.land === look.next ? AMBER : r.land && lookOf(r.land)
    if (c) sunk(r, mixHex(c.room, NIGHTFALL, 0.2), mixHex(c.room, c.top, 0.45))
    else sunk(r, mixHex(TRAY.low, NIGHTFALL, 0.07), mixHex(TRAY.top, PAPER, 0.12), 0.24)
  }
  for (const w of R.wells) if (!plain && seen(w)) sunk(w, '#5f92d6', '#93c6f0', 0.2)
  if (tray) {
    g.save()
    g.clip(tray)
    rimOf(R.tray, tray, TRAY, 6)
    g.restore()
  }
  for (const i of plain ? [] : R.lanes) {
    const [x, z, w, d] = i.b,
      walkway = /walk/i.test(i.tag)
    g.fillStyle = walkway ? '#dff0ff80' : '#5f7fb0a0'
    g.beginPath()
    g.roundRect(X(x), Y(z + d), w * k, d * k, 5 * u)
    g.fill()
    if (walkway) continue
    g.setLineDash([7 * u, 6 * u])
    g.beginPath()
    g.moveTo(X(x) + 6 * u, Y(z + d / 2))
    g.lineTo(X(x + w) - 6 * u, Y(z + d / 2))
    line(null, '#ffd564', 1.6)
    g.setLineDash([])
  }
  const spring = {x: 0, z: 28, r: 12.2}
  if (R.level !== 'B' && !plain) pool(spring)
  for (const s of plain ? [...R.lands].sort((a, b) => (a.land === look.next) - (b.land === look.next)) : R.lands) {
    if (!seen(s)) continue
    if (plain) {
      jelly(s, s.land === look.next)
      continue
    }
    const next = s.land === look.next,
      c = next ? AMBER : lookOf(s.land),
      want = look.want?.has(s.land)
    if (next) {
      g.save()
      shade('#ffb300', 16, 0)
      g.fillStyle = AMBER.top
      const p = path(s)
      g.fill(p)
      g.fill(p)
      clear()
      g.restore()
    }
    slab(s, want && !next ? {...c, rim: mixHex(c.rim, PAPER, 0.55)} : c, {
      rim: next || want ? 7 : 6.2,
      tiles: s.land === 'pipe' && !next ? 0.12 : 0.2,
    })
  }
  /** The spring: deep in the middle, rings running outward, a pale stone rim. */
  function pool({x, z, r}) {
    const cx = X(x),
      cy = Y(z),
      q = r * k,
      disc = q => {
        g.beginPath()
        g.arc(cx, cy, q, 0, 7)
      }
    if (cx + q < 0 || cy + q < 0 || cx - q > f.w || cy - q > f.h) return
    const c = g.createRadialGradient(cx, cy + q * 0.1, q * 0.1, cx, cy, q)
    c.addColorStop(0, '#a6f8ff')
    c.addColorStop(0.45, '#38cbf0')
    c.addColorStop(1, '#1680d2')
    g.save()
    disc(q)
    g.clip()
    g.fillStyle = c
    g.fill()
    for (const [t, a] of [
      [0.36, 0.75],
      [0.52, 0.5],
      [0.68, 0.42],
      [0.84, 0.3],
    ]) {
      g.beginPath()
      for (let i = 0; i <= 60; i++) {
        const b = (i / 60) * Math.PI * 2,
          e = q * (t + 0.018 * Math.sin(b * 5 + t * 20))
        g.lineTo(cx + e * Math.cos(b), cy + q * 0.12 + e * 0.86 * Math.sin(b))
      }
      line(null, `rgba(255,255,255,${a})`, 1.7)
    }
    for (let i = 0; i < 9; i++) {
      const b = i * 2.4,
        e = q * (0.45 + 0.05 * (i % 9))
      g.beginPath()
      g.ellipse(cx, cy + q * 0.12, e, e * 0.86, 0, b, b + 0.45)
      line(null, '#ffffffc0', 2.6)
    }
    shade('#06225cd0', 9, 5)
    disc(q)
    line(null, '#c98f3a', 10)
    clear()
    line(null, '#f2c566', 8)
    disc(q - 3.6 * u)
    line(null, '#fff3cf', 1.6)
    g.restore()
  }
  for (const s of plain ? [] : R.streams) {
    g.beginPath()
    for (const [x, z] of s.path) g.lineTo(X(x), Y(z))
    line(null, '#b9781e90', 5)
    line(null, '#5ccbe8', 3)
    line(null, '#d8fbff90', 0.9)
  }
  for (const m of plain ? [] : R.medals) {
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        q = (i & 1 ? 0.55 : 1.25) * m.r * k
      g.lineTo(X(m.x) + q * Math.cos(a), Y(m.z) + q * Math.sin(a) * 0.8)
    }
    g.closePath()
    g.fillStyle = '#fff3cda8'
    g.fill()
  }
  // What stands farther north stands behind.
  const size = k / 4.7,
    lights = []
  for (const t of plain ? [] : R.things) {
    const x = X(t.x),
      y = Y(t.z)
    if (x < -90 * size || y < -20 * size || x > f.w + 90 * size || y > f.h + 90 * size) continue
    g.save()
    g.translate(x, y)
    const s = size * (t.s || 1)
    g.scale(s, s)
    t.draw(g, (lx, ly, r, color, strong = 1) => lights.push([x + lx * s, y + ly * s, r * s, color, strong]))
    g.restore()
  }
  // The hour lies over everything, and only then do the lamps shine.
  if (look.tint) {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const m = c.getContext('2d')
    m.fillStyle = look.tint
    m.fillRect(0, 0, W, H)
    m.globalCompositeOperation = 'destination-in'
    m.drawImage(canvas, 0, 0)
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalCompositeOperation = 'multiply'
    g.drawImage(c, 0, 0)
    g.restore()
  }
  g.globalCompositeOperation = look.night ? 'lighter' : 'screen'
  const amber = look.night && R.lands.find(s => s.land === look.next)
  if (amber && seen(amber)) {
    // The next land shines by itself.
    g.fillStyle = '#ff9a1c'
    g.globalAlpha = 0.34
    g.fill(path(amber))
    g.globalAlpha = 1
  }
  // By day a lamp first warms the air around it, or nobody would see it burn.
  if (!look.night)
    for (const [x, y, r, color, strong] of lights) {
      g.globalCompositeOperation = 'source-over'
      spill(g, x, y, r, mixHex(color, '#ff9a2a', 0.45), strong * 0.75)
      g.globalCompositeOperation = 'screen'
    }
  for (const [x, y, r, color, strong] of lights) spill(g, x, y, r * (look.night ? 1.15 : 1), color, strong * (look.night ? 0.62 : 1))
  g.globalCompositeOperation = 'source-over'
}
