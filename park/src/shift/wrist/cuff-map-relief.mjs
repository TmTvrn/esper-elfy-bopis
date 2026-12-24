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
  AMBER = {rim: '#ffd34d', top: '#ffbf30', side: '#d97f06', room: '#eaa01f'},
  TRAY = {rim: '#bcd8f6', top: '#95c0ec', low: '#70a4dd', side: '#5a8ccb'},
  // Which step of its own color a land wears: Pipe Row is a dark place, paper and crew are quiet ones.
  STEP = {pipe: [6, 7, 9], paper: [4, 5, 7], cloud: [3, 4, 6], star: [3, 5, 7], tide: [4, 5, 7], orchard: [4, 5, 7]},
  // The crew's wing is the plain part of the building, a shade nearer than its floor.
  CREW = {rim: '#cddaf8', top: '#9cb5e4', side: '#6880c0', room: '#8fb0dc'},
  LEAST = 14 // square meters: smaller pieces are service lifts and slivers
/** The same color with more of itself: paint in the sun, not on glass. */
function rich(hex) {
  const [L, a, b] = toLab(hex)
  return toHex([L, a * 1.32, b * 1.32])
}
const looks = new Map()
function lookOf(land) {
  if (land === 'crew') return CREW
  if (!looks.has(land)) {
    const ten = tenSteps(LANDS[land]?.wall[1] || '#5d7f9a'),
      [rim, top, side] = STEP[land] || [4, 5, 7]
    looks.set(land, {
      rim: rich(ten[rim - 1]),
      top: rich(mixHex(ten[top - 1], ten[rim - 1], 0.25)),
      side: rich(ten[side - 1]),
      room: rich(mixHex(ten[Math.min(7, side - 1)], ten[top - 1], 0.45)),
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
    things: landmarks(plan, level, tight),
  }
}
/**
 * f: {k, x, y, w, h, u}: k pixels to a meter, the meter point at the upper left corner of the canvas, its size in pixels, the unit of the styles.
 * look: {night, tint, strong, next, want: Set}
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
  function slab(s, c, {high = 9, rim = 5, tiles = 0.2, low} = {}) {
    const p = path(s)
    g.save()
    g.translate(0, high * u)
    shade('#0b1f5a99', 10, 4)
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
    if (tiles) tile(s, tiles)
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
    line(p, mixHex(c.side, c.rim, 0.35), rim * 2 + 1.6)
    line(p, mixHex(c.rim, PAPER, 0.62), rim * 2)
    line(p, down(s, mixHex(c.rim, PAPER, 0.08), mixHex(c.rim, c.top, 0.5)), rim * 2 - 2.2)
    line(p, down(s, mixHex(c.rim, PAPER, 0.3), c.rim), rim * 1.1)
    line(p, mixHex(c.rim, PAPER, 0.8), 3)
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
  /** Something let into the floor: a room without a land of its own around it, or a well. */
  function sunk(s, a, b, tiles = 0.14) {
    const p = path(s)
    g.save()
    g.clip(p)
    g.fillStyle = down(s, a, b)
    g.fill(p)
    if (tiles) tile(s, tiles)
    shade('#0a1250d8', 9, 5)
    line(p, a, 1.6)
    line(p, a, 1.6)
    line(p, a, 1.6)
    clear()
    g.restore()
    line(p, mixHex(a, PAPER, 0.45) + 'b0', 1.2)
  }

  const tray = seen(R.tray) && slab(R.tray, TRAY, {high: 9, rim: 6, tiles: 0.3, low: TRAY.low})
  for (const r of R.rooms) {
    if (!seen(r)) continue
    const c = r.land === look.next ? AMBER : r.land && lookOf(r.land)
    if (c) sunk(r, mixHex(c.room, NIGHTFALL, 0.3), mixHex(c.room, c.top, 0.3))
    else sunk(r, mixHex(TRAY.low, NIGHTFALL, 0.07), mixHex(TRAY.top, PAPER, 0.12), 0.24)
  }
  for (const w of R.wells) if (seen(w)) sunk(w, '#4b57a4', '#7d92d6', 0.08)
  if (tray) {
    g.save()
    g.clip(tray)
    rimOf(R.tray, tray, TRAY, 6)
    g.restore()
  }
  for (const i of R.lanes) {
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
  if (R.level !== 'B') pool(spring)
  for (const s of R.lands) {
    if (!seen(s)) continue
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
    c.addColorStop(0, '#7df0ff')
    c.addColorStop(0.45, '#28bfe8')
    c.addColorStop(1, '#0f6fc0')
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
  for (const s of R.streams) {
    g.beginPath()
    for (const [x, z] of s.path) g.lineTo(X(x), Y(z))
    line(null, '#e6fbff', 5)
    line(null, '#22b5e2', 3)
  }
  for (const m of R.medals) {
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
  for (const t of R.things) {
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
  g.globalCompositeOperation = look.night ? 'lighter' : 'source-over'
  const amber = look.night && R.lands.find(s => s.land === look.next)
  if (amber && seen(amber)) {
    // The next land shines by itself.
    g.fillStyle = '#ff9a1c'
    g.globalAlpha = 0.34
    g.fill(path(amber))
    g.globalAlpha = 1
  }
  for (const [x, y, r, color, strong] of lights) spill(g, x, y, r * (look.night ? 1.5 : 1), color, strong * 0.8)
  g.globalCompositeOperation = 'source-over'
}
