// Every word in the park. Letters live on shared canvas pages, frames are kit parts in each land's own shape,
// and finishSigns() merges both, so hundreds of signs cost a few draw calls per level.
//
// sign({kind,land,level,x,y,z,ang,...}); ang turns the front as for props (0 faces south). x,y,z is:
//   shop times level exit door   the middle of the sign's back, on the wall
//   blade    the wall point under the bracket, y its middle (2.5); ang points out of the wall
//   hang     the middle of the board; drop is the rod length to the ceiling; lines:[{text,arrow,icon}]
//   price    the middle of the talker on the shelf edge
//   till     the floor under the post; n, open
//   banner   the middle of the cloth
//   floor    the middle of the lettering, y the floor; ang 0 is read facing north
//   facade   the middle of the lettering on a board that is already modelled; w, h its size
//   gate     a gate of the plan with names:[front, back]
// arrow is radians in the reader's view: 0 ahead, PI/2 right, -PI/2 left.
// Order: place props, K.finishProps(), maps(level) for each level, finishSigns().
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import * as K from '../core/prop-kit.mjs'
import {define, geometry, mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {lightness} from '../core/colors.mjs'
import {crest, MAP_PANEL, shade} from './crests.mjs'
import {voice} from './land-letters.mjs'

export const LEVELS = {B: 'Underway', 0: 'Station', 1: 'Loop', 2: 'Attic'}
const signIssues = []
const FONT =
  '"Fredoka","Nunito","Baloo 2","Fredoka","Varela Round",ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif'
const CAP = 0.72,
  CREAM = '#fff4da',
  EXIT = '#0b5c33',
  EXIT2 = '#eafff0'
// board: ground, letters, inlay line
const BOARD = {
  tide: ['#1f1740', CREAM, '#e2ac4f'],
  star: ['#0a3138', CREAM, '#f0bd55'],
  pipe: ['#1d1c24', '#f2ffd2', '#d5813f'],
  dig: ['#2a1640', CREAM, '#f2a648'],
  yard: ['#571f14', CREAM, '#2fc0c6'],
  market: ['#4a1626', CREAM, '#f6c766'],
  clock: ['#0f2b26', CREAM, '#dca445'],
  collect: ['#14302a', CREAM, '#d9ad5b'],
  midway: ['#1c0a2c', CREAM, '#5ff0e0'],
  paper: ['#f7ebcf', '#28274f', '#c8361f'],
  cloud: ['#f8ecf5', '#3a2350', '#c08a3a'],
  orchard: ['#1b383c', CREAM, '#ff9ac0'],
  crew: ['#1d3248', CREAM, '#ff9a52'],
  under: ['#202a44', CREAM, '#ffb845'],
}
const land = k => (LANDS[k] ? k : 'crew')
for (const [k, [bg, ink]] of Object.entries(BOARD)) if (Math.abs(lightness(bg) - lightness(ink)) < 60) signIssues.push('contrast ' + k)

// ---------- atlas
const entries = new Map(),
  quads = [],
  parts = []

function tex(key, w, h, bg, draw) {
  let e = entries.get(key)
  if (!e) {
    e = {w: Math.min(2040, Math.ceil(w)), h: Math.min(2040, Math.ceil(h)), bg, draw}
    entries.set(key, e)
  }
  return e
}
const world = (x, z, a, lx, lz) => [x + lx * cos(a) - lz * sin(a), z + lx * sin(a) + lz * cos(a)]

// a textured rectangle at local (lx,ly,lz) of a sign standing at x,y,z and turned a; turn: extra yaw for side faces
function face(level, e, x, y, z, a, lx, ly, lz, w, h, {turn = 0, mat = 'lit', flat = false} = {}) {
  const [X, Z] = world(x, z, a, lx, lz),
    g = new T.PlaneGeometry(w, h)
  if (flat) g.rotateX(-PI / 2)
  g.rotateY(a + turn)
  g.translate(X, y + ly, -Z)
  quads.push({level: String(level), e, g, mat})
}
const part = (level, name, x, y, z, a) => parts.push({level: String(level), name, x, y, z, a})

function frame(name, build) {
  define(name, build, {ground: false})
  geometry(name)
  return name
}

// ---------- letters
const font = (g, s, v) => {
  g.font = v ? `${s}px "${v.family}",${FONT}` : `800 ${s}px ${FONT}`
}

// Draws one line, cap pixels high unless it must shrink to fit maxW. Returns the cap height used. v is the voice of a land
// (letters-land.mjs): its names have lower-case letters too, so a word with a tail sits a little higher.
function letters(g, text, x, y, cap, maxW, ink, inlay, bg, align = 'center', v = null) {
  const C = v?.cap ?? CAP
  let s = cap / C
  font(g, s, v)
  let w = g.measureText(text).width + s * 0.16
  if (w > maxW) {
    s *= maxW / w
    font(g, s, v)
  }
  g.textAlign = align
  g.textBaseline = 'alphabetic'
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const by = y + (s * C) / 2 - (v && !v.up && /[gjpqy]/.test(text) ? s * v.desc * 0.42 : 0)
  g.strokeStyle = inlay
  g.lineWidth = s * 0.17
  g.strokeText(text, x, by)
  g.strokeStyle = bg
  g.lineWidth = s * 0.095
  g.strokeText(text, x, by)
  g.fillStyle = ink
  g.fillText(text, x, by)
  g.strokeStyle = ink
  g.lineWidth = s * 0.03
  if (!v) g.strokeText(text, x, by)
  return s * C
}
const need = (what, capM, dist) => {
  if (capM < (dist / 40) * 0.92) signIssues.push(`small letters ${what}: ${(capM * 100).toFixed(0)} cm for ${dist} m`)
}
const ground = (g, w, h, c) => {
  g.fillStyle = c
  g.fillRect(0, 0, w, h)
}

// ---------- the kinds
function shop({land: k, level, x, y, z, ang = 0, text, sub, w}) {
  w = Math.min(6, Math.max(2.4, w || 0.42 * String(text).length + 0.9))
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    bw = w - 0.56,
    bh = 0.62,
    PX = 200
  const name = frame(`sg_shop_${k}_${Math.round(w * 100)}`, b => {
    b.at(0, 0, -0.075, 0, () => {
      plate(b, k, bw, bh, 1)
      DRESS[k](b, L, bw / 2, bh)
      // the back, seen from the other side of the room: the wall's own colour and the land's crest
      b.slab(outline(k, bw, bh, 0.05, 1), 0.012, 0, 0, 0.05, {c: shade(L.wall[0])})
      crest(b, k, 0, -0.17, 0.075, 0.95, PI)
      for (const s of [-1, 1]) lamp(b, k, s * bw * 0.34, bh / 2 + (k === 'market' ? 0.34 : 0.15))
      crest(
        b,
        k,
        0,
        bh / 2 + ({midway: 0.34, orchard: 0.3, yard: 0.27, star: 0.2, under: 0.3, market: 0.34, dig: 0.14}[k] ?? 0.17),
        0,
        0.95,
      )
    })
  })
  part(level, name, x, y, z, ang)
  const e = tex(`shop|${k}|${w}|${text}|${sub || ''}`, bw * PX, bh * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    g.strokeStyle = inlay
    g.lineWidth = 3
    g.strokeRect(8, 8, W - 16, H - 16)
    const v = voice(k, text),
      cap = letters(
        g,
        v ? v.say(text) : String(text).toUpperCase(),
        W / 2,
        sub ? H * 0.38 : H / 2,
        (sub ? 0.29 : v && !v.up ? 0.37 : 0.34) * PX,
        W - 44,
        ink,
        inlay,
        bg,
        'center',
        v,
      )
    if (sub) letters(g, sub, W / 2, H * 0.78, 0.12 * PX, W - 60, ink, bg, bg)
    need(`shop "${text}" (widen it)`, cap / PX, 12)
  })
  face(level, e, x, y, z, ang, 0, 0, -0.075 - 0.049, bw, bh)
}

function blade({land: k, level, x, y = 2.5, z, ang = 0, text, icon: ic}) {
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    S = 0.62,
    out = 0.54,
    PX = 360
  const name = frame(`sg_blade_${k}`, b => {
    b.chamfer(0.14, 0.4, 0.04, 0, 0.22, -0.02, {c: L.metal[1], r: 0.012})
    b.bar([[0, 0.4, -0.02], [0, 0.47, -0.25], [0, 0.47, -out - 0.3]], 0.022, {c: L.metal[0], n: 6})
    b.bar([[0, 0.1, -0.03], [0, 0.28, -0.2], [0, 0.45, -0.3]], 0.014, {c: L.metal[0], n: 5})
    for (const d of [-0.17, 0.17])
      b.bar([[0, 0.47, -out + d], [0, 0.33, -out + d]], 0.01, {c: L.metal[1], n: 4, smooth: false})
    b.ball(0.04, 0, 0.47, -out - 0.31, {c: L.metal[0], detail: 0})
    b.at(0, 0, -out, PI / 2, () => plate(b, k, S, S, 0.75))
  })
  part(level, name, x, y, z, ang)
  const e = tex(`blade|${k}|${text}|${ic || ''}`, S * PX, S * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    g.strokeStyle = inlay
    g.lineWidth = 4
    g.strokeRect(9, 9, W - 18, H - 18)
    const s = H * 0.55,
      ix = (W - s) / 2,
      iy = H * (text ? 0.07 : 0.22)
    if (ic) icon(g, ic, ix, iy, s, ink)
    else emblem(g, k, ix, iy, s, ink, inlay)
    if (text) need(`blade "${text}"`, letters(g, String(text).toUpperCase(), W / 2, H * 0.79, 0.115 * PX, W - 22, ink, inlay, bg) / PX, 4)
  })
  for (const s of [-1, 1]) face(level, e, x, y, z, ang, s * 0.049, 0, -out, S, S, {turn: (s * PI) / 2})
}

export const hung = [] // the boards on rods, for park/moves-small.mjs

function hang({land: k, level, x, y, z, ang = 0, lines, text, arrow, w, drop = 0.6, icon: ic}) {
  lines = (lines || [{text, arrow, icon: ic}]).slice(0, 4)
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    n = lines.length,
    PX = 220,
    row = 0.34
  const bw = w || Math.min(3.4, Math.max(1.8, Math.max(...lines.map(l => String(l.text).length)) * 0.17 + 1.05)),
    bh = n * row + 0.08
  hung.push({x, y, z, ang, bw, bh, drop})
  const name = frame(`sg_hang_${k}_${Math.round(bw * 100)}_${n}_${Math.round(drop * 100)}`, b => {
    plate(b, k, bw, bh, 0.8)
    for (const s of [-1, 1]) {
      const X = s * bw * 0.32,
        y0 = bh / 2 + 0.07,
        y1 = bh / 2 + drop
      b.bar([[X, y0, 0], [X, y1, 0]], 0.014, {c: L.metal[1], n: 5, smooth: false})
      b.cyl(0.055, 0.035, X, y1 - 0.018, 0, {c: L.metal[0], n: 8})
      b.ball(0.035, X, bh / 2 + 0.16, 0, {c: L.metal[0], detail: 0})
    }
    crest(b, k, 0, bh / 2 + (['midway', 'orchard', 'yard'].includes(k) ? 0.22 : 0.14), 0, 0.62)
  })
  part(level, name, x, y, z, ang)
  for (const back of [0, 1]) {
    const rows = lines.map(l => {
      const a = (l.arrow ?? 0) + (back ? PI : 0)
      return {...l, a: Math.atan2(sin(a), cos(a))}
    })
    const key = `hang|${k}|${bw}|` + rows.map(l => [l.text, l.a.toFixed(2), l.icon || ''].join()).join(';')
    const e = tex(key, bw * PX, bh * PX, bg, (g, W, H) => {
      ground(g, W, H, bg)
      rows.forEach((l, i) => {
        const rh = row * PX,
          cy = (H - rows.length * rh) / 2 + rh * (i + 0.5),
          right = sin(l.a) > 0.1,
          A = rh * 0.82,
          pad = 14
        if (i) {
          g.fillStyle = inlay
          g.fillRect(pad, cy - rh / 2 - 1.5, W - pad * 2, 3)
        }
        arrowAt(g, right ? W - pad - A / 2 : pad + A / 2, cy, A, l.a, ink)
        let x0 = pad + (right ? 0 : A + 12),
          x1 = W - pad - (right ? A + 12 : 0)
        if (l.icon) {
          const s = rh * 0.72
          icon(g, l.icon, right ? x1 - s : x0, cy - s / 2, s, ink)
          right ? (x1 -= s + 10) : (x0 += s + 10)
        }
        need(`hang "${l.text}"`, letters(g, l.text, right ? x1 : x0, cy, 0.2 * PX, x1 - x0, ink, bg, bg, right ? 'right' : 'left') / PX, 6)
      })
    })
    face(level, e, x, y, z, ang, 0, 0, back ? 0.049 : -0.049, bw, bh, {turn: back ? PI : 0})
  }
}

function exit({level, x, y, z, ang = 0, arrow = PI / 2}) {
  const name = frame('sg_exit', b => {
    b.chamfer(0.66, 0.28, 0.09, 0, 0, -0.045, {c: '#e9e1d0', r: 0.025})
    b.chamfer(0.1, 0.05, 0.07, -0.22, 0.155, -0.04, {c: '#342d44', r: 0.012})
    b.chamfer(0.1, 0.05, 0.07, 0.22, 0.155, -0.04, {c: '#342d44', r: 0.012})
    b.box(0.6, 0.022, 0.03, 0, -0.15, -0.05, {c: '#8dffb0', glow: true})
  })
  part(level, name, x, y, z, ang)
  const a = Math.atan2(sin(arrow), cos(arrow)),
    PX = 500
  const e = tex('exit|' + a.toFixed(2), 0.6 * PX, 0.23 * PX, EXIT, (g, W, H) => {
    ground(g, W, H, EXIT)
    const right = sin(a) > 0.1,
      s = H * 0.86
    g.save()
    if (!right) {
      g.translate(W, 0)
      g.scale(-1, 1)
    }
    icon(g, 'exit', W * 0.1, (H - s) / 2, s, EXIT2)
    g.restore()
    arrowAt(g, right ? W * 0.77 : W * 0.23, H / 2, H * 0.82, a, EXIT2)
  })
  face(level, e, x, y, z, ang, 0, 0, -0.094, 0.6, 0.23)
}

function door({land: k, level, x, y, z, ang = 0, icon: ic = 'info', text = ''}) {
  const [bg, ink, inlay] = BOARD[k],
    bw = 0.6,
    bh = 0.2,
    PX = 600
  const name = frame(`sg_door_${k}`, b => {
    b.at(0, 0, -0.05, 0, () => plate(b, k, bw, bh, 0.3))
  })
  part(level, name, x, y, z, ang)
  const e = tex(`door|${k}|${ic}|${text}`, bw * PX, bh * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    const s = H * 0.84
    icon(g, ic, H * 0.08, (H - s) / 2, s, ink)
    g.fillStyle = inlay
    g.fillRect(H * 1.02, H * 0.14, 4, H * 0.72)
    const words = text.split(' '),
      two = words.length > 1 && text.length > 8,
      mid = Math.ceil(words.length / 2),
      x0 = H * 1.14,
      mw = W - x0 - 8
    if (two) {
      letters(g, words.slice(0, mid).join(' '), x0 + mw / 2, H * 0.3, 0.062 * PX, mw, ink, bg, bg)
      letters(g, words.slice(mid).join(' '), x0 + mw / 2, H * 0.71, 0.062 * PX, mw, ink, bg, bg)
    } else need(`door "${text}"`, letters(g, text, x0 + mw / 2, H / 2, 0.085 * PX, mw, ink, inlay, bg) / PX, 2.5)
  })
  face(level, e, x, y, z, ang, 0, 0, -0.05 - 0.049, bw, bh)
}

function levelSign({land: k, level, x, y, z, ang = 0, text, sub}) {
  const [bg, ink, inlay] = BOARD[k],
    bw = 1.4,
    bh = 1.4,
    PX = 300,
    no = String(text ?? level),
    nm = sub ?? LEVELS[no] ?? ''
  const name = frame(`sg_level_${k}`, b => {
    b.at(0, 0, -0.06, 0, () => {
      plate(b, k, bw, bh, 1)
      crest(b, k, 0, bh / 2 + (['midway', 'orchard', 'yard', 'under'].includes(k) ? 0.3 : 0.18), 0, 0.9)
    })
  })
  part(level, name, x, y, z, ang)
  const e = tex(`level|${k}|${no}|${nm}`, bw * PX, bh * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    g.strokeStyle = inlay
    g.lineWidth = 5
    g.strokeRect(12, 12, W - 24, H - 24)
    letters(g, no, W / 2, H * 0.39, 0.7 * PX, W - 60, ink, inlay, bg)
    need('level name', letters(g, nm, W / 2, H * 0.82, 0.22 * PX, W - 36, ink, inlay, bg) / PX, 7)
  })
  face(level, e, x, y, z, ang, 0, 0, -0.06 - 0.049, bw, bh)
}

function times({land: k, level, x, y, z, ang = 0, text = 'Today', rows = [], stand = false}) {
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    bw = 1.6,
    bh = 1,
    PX = 480
  const name = frame(`sg_times_${k}_${stand ? Math.round(y * 100) : 0}`, b => {
    b.at(0, 0, -0.06, 0, () => {
      plate(b, k, bw, bh, 0.8)
      crest(b, k, 0, bh / 2 + (['midway', 'orchard', 'yard'].includes(k) ? 0.22 : 0.14), 0, 0.7)
      if (stand)
        for (const s of [-1, 1]) {
          b.chamfer(0.08, y - bh / 2, 0.08, s * 0.6, -(y + bh / 2) / 2, 0, {c: L.metal[1], r: 0.02})
          b.chamfer(0.16, 0.05, 0.4, s * 0.6, -y + 0.025, 0, {c: L.metal[0], r: 0.015})
        }
    })
  })
  part(level, name, x, y, z, ang)
  const e = tex(`times|${k}|${text}|${JSON.stringify(rows)}`, bw * PX, bh * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    letters(g, text.toUpperCase(), W / 2, H * 0.11, 0.085 * PX, W - 40, ink, inlay, bg)
    g.fillStyle = inlay
    g.fillRect(24, H * 0.205, W - 48, 5)
    const R = rows.slice(0, 7),
      rh = (H * 0.77) / Math.max(5, R.length)
    R.forEach((r, i) => {
      const cy = H * 0.22 + rh * (i + 0.5),
        cells = Array.isArray(r) ? r : [r.time, r.name, r.where].filter(v => v != null)
      if (i & 1) {
        g.fillStyle = mix(bg, ink, 0.08)
        g.fillRect(14, cy - rh / 2, W - 28, rh)
      }
      const under = i & 1 ? mix(bg, ink, 0.08) : bg,
        cap = Math.min(0.065 * PX, rh * 0.6)
      letters(g, String(cells[0]), 34, cy, cap, W * 0.2, ink, under, under, 'left')
      letters(g, String(cells[1] ?? ''), W * 0.27, cy, cap, cells[2] != null ? W * 0.47 : W * 0.69, ink, under, under, 'left')
      if (cells[2] != null) letters(g, String(cells[2]), W - 34, cy, cap, W * 0.22, ink, under, under, 'right')
    })
  })
  face(level, e, x, y, z, ang, 0, 0, -0.06 - 0.049, bw, bh)
}

function price({land: k, level, x, y, z, ang = 0, text = '', sub = ''}) {
  const L = LANDS[k],
    bg = CREAM,
    ink = '#241a36',
    PX = 1400,
    band = lightness(BOARD[k][0]) > 60 ? BOARD[k][1] : BOARD[k][0]
  const name = frame(`sg_price_${k}`, b => {
    b.chamfer(0.19, 0.13, 0.012, 0, 0, -0.006, {c: L.metal[0], r: 0.003})
    b.box(0.06, 0.025, 0.03, 0, 0.072, 0, {c: L.metal[1]})
  })
  part(level, name, x, y, z, ang)
  const e = tex(`price|${k}|${text}|${sub}`, 0.18 * PX, 0.12 * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    g.fillStyle = band
    g.fillRect(0, 0, W, H * 0.3)
    if (sub) letters(g, sub, W / 2, H * 0.155, 0.018 * PX, W - 14, CREAM, band, band)
    need('price', letters(g, String(text), W / 2, H * 0.65, 0.048 * PX, W - 24, ink, bg, bg) / PX, 1.5)
  })
  face(level, e, x, y, z, ang, 0, 0, -0.014, 0.18, 0.12)
}

function till({land: k, level, x, y = 0, z, ang = 0, n = 1, open = true, text}) {
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    PX = 320,
    no = String(text ?? n),
    lampC = open ? '#57f08c' : '#ff5a5a'
  const name = frame(`sg_till_${k}_${open ? 1 : 0}`, b => {
    b.lathe([[0.17, 0], [0.18, 0.04], [0.07, 0.09], [0.045, 0.16]], 0, 0, 0, {c: '#342d44', n: 8})
    b.lathe([[0.035, 0.14], [0.03, 1.9]], 0, 0, 0, {c: L.metal[0], n: 8})
    b.cyl(0.05, 0.05, 0, 1.0, 0, {c: L.seat[0], n: 8})
    b.at(0, 2.15, 0, 0, () => plate(b, k, 0.36, 0.46, 0.5))
    b.cyl(0.09, 0.05, 0, 2.47, 0, {c: L.metal[1], n: 10})
    b.lathe([[0.08, 2.49], [0.085, 2.56], [0.055, 2.63], [0.001, 2.65]], 0, 0, 0, {c: lampC, n: 10, glow: true})
  })
  part(level, name, x, y, z, ang)
  const e = tex(`till|${k}|${no}|${open}`, 0.36 * PX, 0.46 * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    letters(g, no, W / 2, H * 0.34, 0.22 * PX, W - 16, ink, inlay, bg)
    g.fillStyle = open ? '#0f6b3a' : '#8d1f2c'
    g.fillRect(0, H * 0.66, W, H * 0.34)
    icon(g, open ? 'check' : 'cross', (W - H * 0.28) / 2, H * 0.69, H * 0.28, '#ffffff')
  })
  for (const back of [0, 1]) face(level, e, x, y, z, ang, 0, 2.15, back ? 0.049 : -0.049, 0.36, 0.46, {turn: back ? PI : 0})
}

function banner({land: k, level, x, y, z, ang = 0}) {
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    W0 = 0.9,
    H0 = 2.1,
    H = 2.4,
    PX = 240
  const base = L.wall[1]
  hung.push({x, y, z, ang, bw: 1.2, bh: H, drop: 0.05}) // banners stir in the same breeze
  const name = frame(`sg_banner_${k}`, b => {
    b.bar([[-0.56, H / 2 + 0.02, 0], [0.56, H / 2 + 0.02, 0]], 0.022, {c: L.metal[0], n: 6, smooth: false})
    for (const s of [-1, 1]) {
      b.ball(0.05, s * 0.58, H / 2 + 0.02, 0, {c: L.metal[0], gem: true})
      b.bar([[s * 0.4, H / 2 + 0.02, 0], [0, H / 2 + 0.26, 0]], 0.006, {c: L.metal[1], n: 3, smooth: false})
    }
    // the cut of the hem is the land's
    const y0 = H / 2 - H0,
      d = H - H0,
      pts = {
        tide: [[0.45, 0], [0.3, -0.7], [0.15, -0.2], [0, -1], [-0.15, -0.2], [-0.3, -0.7], [-0.45, 0]],
        star: [[0.45, 0], [0.45, -0.4], [0.2, -0.4], [0, -1], [-0.2, -0.4], [-0.45, -0.4], [-0.45, 0]],
        pipe: [[0.45, 0], [0.45, -0.5], [0.3, -0.8], [-0.3, -0.8], [-0.45, -0.5], [-0.45, 0]],
        dig: [[0.45, 0], [0.3, -0.9], [0.12, -0.3], [-0.05, -0.7], [-0.25, -0.25], [-0.4, -0.8], [-0.45, 0]],
        yard: [[0.45, 0], [0.45, -1], [0, -0.15], [-0.45, -1], [-0.45, 0]],
        market: [[0.45, 0], [0.375, -0.6], [0.3, -0.1], [0.15, -0.75], [0, -0.1], [-0.15, -0.75], [-0.3, -0.1], [-0.375, -0.6], [-0.45, 0]],
        midway: [[0.45, 0], [0.34, -0.9], [0.23, 0], [0.11, -0.9], [0, 0], [-0.11, -0.9], [-0.23, 0], [-0.34, -0.9], [-0.45, 0]],
        paper: [[0.45, 0], [0.45, -0.7], [0.225, -0.35], [0, -0.7], [-0.225, -0.35], [-0.45, -0.7], [-0.45, 0]],
        crew: [[0.45, 0], [0.45, -0.35], [0.3, -0.55], [-0.3, -0.55], [-0.45, -0.35], [-0.45, 0]],
      }
    const P = pts[k] || [[0.45, 0], [0.4, -0.45], [0.25, -0.75], [0, -0.9], [-0.25, -0.75], [-0.4, -0.45], [-0.45, 0]]
    b.slab(
      P.map(([a, c]) => [a, c * d]),
      0.008,
      0,
      y0,
      0,
      {c: base},
    )
    const T2 = P.slice(1, -1).map(([a, c]) => [a, y0 + c * d, 0])
    b.bar([[-0.45, y0, 0], ...T2.reverse(), [0.45, y0, 0]], 0.012, {c: L.metal[0], n: 4, smooth: false})
  })
  part(level, name, x, y, z, ang)
  const e = tex('banner|' + k, W0 * PX, H0 * PX, base, (g, W, Hp) => {
    const gr = g.createLinearGradient(0, 0, 0, Hp)
    gr.addColorStop(0, mix(L.wall[1], L.wall[2], 0.7))
    gr.addColorStop(0.6, mix(L.wall[1], L.wall[2], 0.25))
    gr.addColorStop(1, base)
    g.fillStyle = gr
    g.fillRect(0, 0, W, Hp)
    g.fillStyle = L.metal[0]
    g.fillRect(12, 0, 6, Hp * 0.93)
    g.fillRect(W - 18, 0, 6, Hp * 0.93)
    g.fillRect(12, 28, W - 24, 5)
    g.fillStyle = bg
    g.beginPath()
    g.ellipse(W / 2, Hp * 0.42, W * 0.39, W * 0.55, 0, 0, tau)
    g.fill()
    g.strokeStyle = inlay
    g.lineWidth = 7
    g.stroke()
    emblem(g, k, W * 0.18, Hp * 0.42 - W * 0.32, W * 0.64, ink, inlay)
    g.fillStyle = ink
    for (const [yy, s] of [[0.12, 1], [0.73, 0.8], [0.83, 0.55]]) {
      poly(g, star2(W / 2, Hp * yy, W * 0.09 * s, W * 0.038 * s, k === 'star' ? 8 : 4))
    }
  })
  for (const back of [0, 1])
    face(level, e, x, y, z, ang, 0, (H - H0) / 2, back ? 0.006 : -0.006, W0, H0, {turn: back ? PI : 0, mat: 'paint'})
}

function floor({land: k, level, x, y = 0, z, ang = 0, text, w, h = 0.8}) {
  const L = LANDS[k],
    PX = 128,
    no = String(text).toUpperCase(),
    dark = '#241a33'
  w = Math.min(10, w || Math.max(h * 1.2, no.length * h * 0.56 + h * 0.7))
  const e = tex(`floor|${k}|${no}|${w}|${h}`, w * PX, h * PX, null, (g, W, H) => {
    g.fillStyle = L.metal[0]
    rr(g, 0, 0, W, H, H * 0.46)
    g.fillStyle = dark
    rr(g, 6, 6, W - 12, H - 12, H * 0.42)
    g.strokeStyle = L.floor[3]
    g.lineWidth = 2
    g.beginPath()
    g.roundRect(13, 13, W - 26, H - 26, H * 0.36)
    g.stroke()
    letters(g, no, W / 2, H / 2, H * 0.52, W - H * 0.6, CREAM, L.metal[0], dark)
  })
  need(`floor "${text}"`, h * 0.5, 12)
  face(level, e, x, y, z, ang, 0, 0.006, 0, w, h, {mat: 'paint', flat: true})
}

// the lettering on a figure's stand (figures.mjs); x,y,z,ang are the stand's
const NAMED = {plinth: [0.25, 0.531, 0.33], case: [0.3, 0.435, 0.33], dome: [0.62, 0.263, 0.27], podium: [0.2, 1.223, 0.41]}

function name({land: k, level, x, y = 0, z, ang = 0, text, stand = 'plinth'}) {
  const [h, out, w] = NAMED[stand],
    PX = 900,
    e = tex(`name|${text}|${w}`, w * PX, 0.075 * PX, '#241a36', (g, W, H) => {
      ground(g, W, H, '#241a36')
      need('name plate', letters(g, String(text), W / 2, H / 2, 0.036 * PX, W - 16, CREAM, '#241a36', '#241a36') / PX, 1.8)
    })
  face(level, e, x, y, z, ang, 0, h, -out, w, 0.075)
}

// lettering for a board that is already modelled on a wall: x,y,z is the middle of the lettering, just proud of the board
function facade({land: k, level, x, y, z, ang = 0, text, w = 2, h = 0.3, cap = 0.56}) {
  const [bg, ink, inlay] = BOARD[k],
    PX = Math.min(260, 1500 / w),
    v = voice(k, text),
    t = v ? v.say(text) : String(text).toUpperCase()
  const e = tex(`facade|${k}|${t}|${w}|${h}`, w * PX, h * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    g.strokeStyle = inlay
    g.lineWidth = Math.max(2, H * 0.018)
    g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12)
    letters(g, t, W / 2, H / 2, cap * (v && !v.up ? 1.08 : 1) * H, W - H * 0.5, ink, inlay, bg, 'center', v)
  })
  face(level, e, x, y, z, ang, 0, 0, 0, w, h)
}

// The name on both faces of a gate between two lands, in the framed board and the letters of the land you are walking into:
// the front tells you what lies ahead, the back what lies behind you. gate() in walls.mjs leaves the place over the arch free.
function gateName({names, to, from, level, x, y = 0, z, ang = 0, w = 5, h = 3.6, depth = 1.4}) {
  const out = Math.max(1.2, depth) / 2 + 0.33
  for (const [i, k] of [to, from].entries())
    if (names[i]) {
      const a = ang + i * PI,
        [X, Z] = world(x, z, a, 0, -out)
      shop({
        land: land(k),
        level,
        x: X,
        y: y + h + 0.72,
        z: Z,
        ang: a,
        text: names[i],
        w: Math.min(w + 0.7, Math.max(3, 0.42 * names[i].length + 1.1)),
      })
    }
}

// A framed board beside a stair door: where the flight goes, up and down, under the crest of the land above.
function stairsSign({land: k, level, x, y, z, ang = 0, up, down, crest: ck}) {
  const L = LANDS[k],
    [bg, ink, inlay] = BOARD[k],
    rows = [up && [0, `Up: ${up}`], down && [PI, `Down: ${down}`]].filter(Boolean),
    n = rows.length
  const bw = 1.02,
    bh = n * 0.23 + 0.1,
    PX = 300
  const name = frame(`sg_stairs_${k}_${ck || k}_${n}`, b => {
    b.at(0, 0, -0.035, 0, () => {
      b.chamfer(bw + 0.09, bh + 0.09, 0.05, 0, 0, 0.01, {c: shade(L.wall[1]), r: 0.015})
      b.chamfer(bw + 0.03, bh + 0.03, 0.02, 0, 0, -0.022, {c: L.metal[0], r: 0.006})
      crest(b, ck || k, 0, bh / 2 + 0.06, 0, 0.7)
    })
  })
  part(level, name, x, y, z, ang)
  const e = tex(`stairs|${k}|${up || ''}|${down || ''}`, bw * PX, bh * PX, bg, (g, W, H) => {
    ground(g, W, H, bg)
    rows.forEach(([a, t], i) => {
      const rh = 0.23 * PX,
        cy = (H - n * rh) / 2 + rh * (i + 0.5),
        A = rh * 0.72,
        pad = 12
      if (i) {
        g.fillStyle = inlay
        g.fillRect(pad, cy - rh / 2 - 1.5, W - pad * 2, 3)
      }
      arrowAt(g, pad + A / 2, cy, A, a, ink)
      need(`stairs "${t}"`, letters(g, t, pad + A + 10, cy, 0.1 * PX, W - A - pad * 2 - 14, ink, bg, bg, 'left') / PX, 3)
    })
  })
  face(level, e, x, y, z, ang, 0, 0, -0.072, bw, bh)
}

// A painted disc at a fork of the brass line, for someone who cannot read yet: a shell for the bathrooms, a star for
// the tills, a door for the way out, each with its own arrow (headings: 0 north, + towards east).
function disc({level, x, y = 0.02, z, shell, till, out}) {
  const PX = 300,
    w = 1.25,
    rows = [['shell', shell], ['star', till], ['door', out]].filter(r => r[1] != null),
    dark = '#241a33',
    brass = '#e0a34a'
  const e = tex('disc|' + rows.map(r => r[0] + r[1].toFixed(2)).join(), w * PX, w * PX, null, (g, W) => {
    const c = W / 2
    g.fillStyle = brass
    g.beginPath()
    g.arc(c, c, c - 2, 0, PI * 2)
    g.fill()
    g.fillStyle = dark
    g.beginPath()
    g.arc(c, c, c - 14, 0, PI * 2)
    g.fill()
    rows.forEach(([what, h], i) => {
      const cy = c + (i - (rows.length - 1) / 2) * W * 0.25,
        ax = W * 0.33,
        ix = W * 0.66,
        s = W * 0.11
      arrowAt(g, ax, cy, W * 0.19, h, CREAM)
      g.fillStyle = g.strokeStyle = ['#ff9ac0', '#ffd24a', '#8dffb0'][['shell', 'star', 'door'].indexOf(what)]
      g.lineWidth = 9
      g.lineJoin = 'round'
      g.beginPath()
      if (what === 'shell') {
        g.moveTo(ix, cy + s)
        for (let k = 0; k <= 5; k++) {
          const a = -PI * 0.92 + k * PI * 0.168
          g.quadraticCurveTo(
            ix + cos(a - 0.13) * s * 2.2,
            cy + s + sin(a - 0.13) * s * 2.2,
            ix + cos(a) * s * 1.9,
            cy + s + sin(a) * s * 1.9,
          )
        }
        g.closePath()
        g.fill()
        g.strokeStyle = dark
        g.lineWidth = 5
        for (let k = 1; k < 5; k++) {
          const a = -PI * 0.92 + k * PI * 0.168
          g.beginPath()
          g.moveTo(ix, cy + s)
          g.lineTo(ix + cos(a) * s * 1.6, cy + s + sin(a) * s * 1.6)
          g.stroke()
        }
      } else if (what === 'star') {
        for (let k = 0; k < 10; k++) {
          const a = (k * PI) / 5,
            r = k % 2 ? s * 0.55 : s * 1.25
          g.lineTo(ix + sin(a) * r, cy - cos(a) * r)
        }
        g.closePath()
        g.fill()
      } else {
        g.moveTo(ix - s * 0.75, cy + s * 1.1)
        g.lineTo(ix - s * 0.75, cy - s * 0.35)
        g.arc(ix, cy - s * 0.35, s * 0.75, PI, 0)
        g.lineTo(ix + s * 0.75, cy + s * 1.1)
        g.closePath()
        g.fill()
        g.fillStyle = dark
        g.beginPath()
        g.arc(ix + s * 0.35, cy + s * 0.3, s * 0.13, 0, PI * 2)
        g.fill()
      }
    })
  })
  face(level, e, x, y, z, 0, 0, 0, 0, w, w, {mat: 'paint', flat: true})
}

// A place to wait for help beside a public stair: a marked square of floor, a seat folded against the wall, a call
// button with its lamp, and the sign that says so. The same colours in every land, because it is safety kit.
function refuge({level, x, y = 0, z, ang = 0}) {
  const BG = '#14506b'
  const name = frame('sg_refuge', b => {
    b.chamfer(0.5, 0.42, 0.06, 0.18, 0.52, -0.05, {c: '#2f9d8f', r: 0.02})
    b.chamfer(0.5, 0.05, 0.09, 0.18, 0.29, -0.05, {c: '#e9e1d0', r: 0.012}) // the seat, folded up
    for (const s of [-1, 1]) b.box(0.04, 0.04, 0.1, 0.18 + s * 0.2, 0.3, -0.02, {c: '#342d44'})
    b.chamfer(0.2, 0.3, 0.07, -0.28, 1.05, -0.045, {c: '#e9e1d0', r: 0.02})
    b.cyl(0.05, 0.03, -0.28, 1.02, -0.09, {c: '#d2363c', rx: PI / 2, n: 12})
    b.ball(0.022, -0.28, 1.14, -0.085, {c: '#8dffb0', glow: true})
    b.chamfer(0.82, 0.34, 0.03, 0, 1.56, -0.02, {c: '#e9e1d0', r: 0.012})
  })
  part(level, name, x, y, z, ang)
  const e = tex('refuge', 0.76 * 300, 0.28 * 300, BG, (g, W, H) => {
    ground(g, W, H, BG)
    icon(g, 'access', 10, (H - 64) / 2, 64, CREAM)
    need('refuge', letters(g, 'Refuge', 82, H * 0.37, 0.1 * 300, W - 92, CREAM, BG, BG, 'left') / 300, 3)
    letters(g, 'Wait here. Press to call.', 82, H * 0.74, 0.045 * 300, W - 92, CREAM, BG, BG, 'left')
  })
  face(level, e, x, y + 1.56, z, ang, 0, 0, -0.04, 0.76, 0.28)
  const f = tex('refuge floor', 300, 300, null, (g, W) => {
    g.fillStyle = '#e9e1d0'
    g.fillRect(0, 0, W, W)
    g.fillStyle = BG
    g.fillRect(14, 14, W - 28, W - 28)
    icon(g, 'access', W * 0.2, W * 0.2, W * 0.6, CREAM)
  })
  const [fx, fz] = world(x, z, ang, 0, -0.62)
  face(level, f, fx, y + 0.03, fz, ang, 0, 0, 0, 1, 1, {mat: 'paint', flat: true})
}
const KINDS = {
  refuge,
  disc,
  stairs: stairsSign,
  shop,
  blade,
  hang,
  exit,
  door,
  level: levelSign,
  times,
  price,
  till,
  banner,
  floor,
  name,
  facade,
  gate: gateName,
}

export function sign(o) {
  const f = KINDS[o.kind]
  if (!f) throw Error('No sign kind ' + o.kind)
  f({...o, land: land(o.land), level: o.kind === 'level' ? String(o.level ?? '0') : String(o.level ?? '0')})
}

// ---------- floor plan on the map boards
import {finds, placeName, WING} from './place-names.mjs'
import {poly, circ, rr, arrowAt, star2, icon, emblem} from './signs/pictograms.mjs'
import {outline, plate, lamp, DRESS} from './signs/sign-shapes.mjs'
const ROOM_LAND = {
  S1: 'star',
  S1F: 'collect',
  HELP: 'star',
  S3: 'pipe',
  S7: 'tide',
  S2: 'paper',
  S4: 'collect',
  S5: 'dig',
  SD: 'dig',
  G1: 'midway',
  GX: 'midway',
  R1: 'yard',
  R2: 'yard',
  R3: 'yard',
  S6: 'orchard',
  S8: 'yard',
  L1: 'collect',
  L4: 'market',
  DIN: 'market',
  L2: 'clock',
  L3: 'clock',
  L5: 'paper',
  L6: 'collect',
  SHOW: 'midway',
  REST1: 'clock',
  REST: 'orchard',
  A3S: 'paper',
  A3: 'cloud',
  A2: 'tide',
  A1: 'star',
  A4: 'orchard',
  DUG: 'crew',
}

// where the placed boards are: read back from the instanced meshes, so call after finishProps()
function placedProps(level, prefix) {
  const out = [],
    m = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    s = new T.Vector3()
  for (const o of ctx.groups['props' + level]?.children || [])
    if (o.isInstancedMesh && o.name.startsWith(prefix) && o.material === K.solid)
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.decompose(p, q, s)
        const e = new T.Euler().setFromQuaternion(q, 'YXZ')
        out.push({x: p.x, y: p.y, z: -p.z, ang: e.y, s: s.x, land: o.name.slice(prefix.length)})
      }
  return out
}

export function maps(level, {spots, plan} = {}) {
  level = String(level)
  const P = plan || ctx.P || ctx.D,
    rooms = Object.entries(P.rooms || ctx.D.rooms)
  const lands = (P.lands || []).filter(l => String(l.level) === level && l.outline?.length > 2)
  spots = spots || placedProps(level, 'map_')
  if (!spots.length) return 0
  const on = r => String(r.level) === level || (level === '0' && r.level === 'G')
  const items = (P.items || ctx.D.items || []).filter(i => i.l === level && i.b && (i.k === 'stair' || i.k === 'lift') && i.p !== 'WORK')
  const waters = placedProps(level, 'water_')
  spots.forEach(spot => {
    const a = spot.ang || 0,
      h = spot.heading ?? a,
      f = [-sin(h), cos(h)],
      r = [f[1], -f[0]]
    const back = (spot.px ?? spot.x) < -44 || level === 'B' // crew side boards show crew rooms
    const shown = rooms.filter(([, q]) => on(q) && (level === 'B' || q.b[0] + q.b[2] / 2 < -44 === back))
    const corners = q => {
      const [X, Z, w, d] = q.b
      return [[X, Z], [X + w, Z], [X + w, Z + d], [X, Z + d]]
    }
    // a guest board leaves the staff wing off, and so has room for every name
    const east = o => o.reduce((s, p) => s + p[0], 0) / o.length >= WING,
      drawnLands = back || level === 'B' ? lands : lands.filter(l => east(l.outline))
    const all = [...drawnLands.flatMap(l => l.outline), ...shown.flatMap(([, q]) => corners(q))]
    if (!all.length) all.push([spot.x - 20, spot.z - 15], [spot.x + 20, spot.z + 15])
    const me = [spot.px ?? spot.x, spot.pz ?? spot.z],
      near = (v, i) => v > Math.min(...all.map(p => p[i])) - 12 && v < Math.max(...all.map(p => p[i])) + 12
    if (near(me[0], 0) && near(me[1], 1)) all.push(me)
    const U = p => p[0] * r[0] + p[1] * r[1],
      W2 = p => p[0] * f[0] + p[1] * f[1]
    const u0 = Math.min(...all.map(U)),
      u1 = Math.max(...all.map(U)),
      v0 = Math.min(...all.map(W2)),
      v1 = Math.max(...all.map(W2))
    const PX = 500,
      key = `map|${level}|${h.toFixed(2)}|${me.map(v => v.toFixed(0))}`
    const e = tex(key, MAP_PANEL.w * PX, MAP_PANEL.h * PX, '#1b1830', (g, W, H) => {
      ground(g, W, H, '#1b1830')
      const head = 0,
        pad = 10,
        sc = Math.min((W - pad * 2) / (u1 - u0 || 1), (H - pad * 2) / (v1 - v0 || 1))
      const at = p => [W / 2 + (U(p) - (u0 + u1) / 2) * sc, head + (H - head) / 2 - (W2(p) - (v0 + v1) / 2) * sc]
      const shape = (pts, fill, stroke) => {
        g.beginPath()
        pts.map(at).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
        g.closePath()
        g.fillStyle = fill
        g.fill()
        g.strokeStyle = stroke
        g.lineWidth = 2.5
        g.stroke()
      }
      const tone = k => {
        const L = LANDS[land(k)]
        return mix(L.floor[1], L.wall[2], 0.45)
      }
      if (drawnLands.length) {
        for (const l of drawnLands) shape(l.outline, tone(l.land), '#fff4da')
        for (const [, q] of shown) shape(corners(q), 'rgba(255,255,255,.12)', 'rgba(27,24,48,.7)')
      } else for (const [id, q] of shown) shape(corners(q), tone(ROOM_LAND[id]), '#fff4da')
      // taken rectangles keep icons and words apart
      const taken = [],
        free = (x, y, w, h) =>
          !taken.some(t => x < t[0] + t[2] && x + w > t[0] && y < t[1] + t[3] && y + h > t[1]) &&
          x > 2 &&
          x + w < W - 2 &&
          y > head &&
          y + h < H - 2
      const [hx, hy] = at(me),
        here = [Math.min(W - 30, Math.max(30, hx)), Math.min(H - 44, Math.max(head + 30, hy))]
      const hw = 190,
        hbx = Math.min(W - hw - 6, Math.max(6, here[0] - hw / 2)),
        hby = here[1] + 22 > H - 34 ? here[1] - 52 : here[1] + 20
      taken.push([here[0] - 20, here[1] - 22, 40, 44], [hbx, hby, hw, 30], [0, 0, 128, 46], [W - 86, 0, 86, 46]) // you, the floor's name and the north needle
      const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2]
      const label = (text, pt) => {
        const [px, py] = at(pt),
          words = text.split(' ')
        for (const size of [21, 19, 17, 15, 13]) {
          font(g, size)
          const two =
            words.length > 1
              ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
              : null
          for (const lines of g.measureText(text).width > 110 && two ? [two, [text]] : two ? [[text], two] : [[text]]) {
            const w = Math.max(...lines.map(t => g.measureText(t).width)) + 10,
              h = lines.length * (size + 2) + 4
            for (const [dx, dy] of [
              [0, 0],
              [0, -0.8],
              [0, 0.8],
              [-0.6, 0],
              [0.6, 0],
              [0, -1.5],
              [0, 1.5],
              [-0.6, -1],
              [0.6, 1],
              [0.6, -1],
              [-0.6, 1],
              [-1.1, 0],
              [1.1, 0],
              [0, -2.3],
              [0, 2.3],
            ]) {
              const x = px - w / 2 + dx * w,
                y = py - h / 2 + dy * h
              if (!free(x, y, w, h)) continue
              g.fillStyle = 'rgba(27,24,48,.92)'
              rr(g, x, y, w, h, 8)
              g.fillStyle = '#fff4da'
              g.textAlign = 'center'
              g.textBaseline = 'middle'
              lines.forEach((t, i) => g.fillText(t, x + w / 2, y + 3 + (size + 2) * (i + 0.5)))
              taken.push([x, y, w, h])
              return
            }
          }
        }
        ;(globalThis.mapDrops ??= []).push(`${level} ${me.map(v => v.toFixed(0))} ${text}`)
      }
      if (drawnLands.length) {
        const byName = new Map()
        for (const l of drawnLands) {
          if (l.land === 'crew' && !back) continue
          const name = placeName(l.land, level),
            c = l.outline.reduce((s, p) => [s[0] + p[0] / l.outline.length, s[1] + p[1] / l.outline.length], [0, 0]),
            d = Math.hypot(c[0] - me[0], c[1] - me[1])
          if (!byName.has(name) || d < byName.get(name).d) byName.set(name, {c, d})
        }
        for (const [name, {c}] of [...byName].sort((a, b) => a[1].d - b[1].d)) label(name, c)
      } else {
        const seen = new Set()
        for (const [, q] of [...shown].sort((p, q) => q[1].b[2] * q[1].b[3] - p[1].b[2] * p[1].b[3])) {
          if (seen.has(q.name)) continue
          seen.add(q.name)
          label(q.name, mid(q.b))
        }
      }
      const badge = (name, pt, colour = '#1b1830') => {
        const [px, py] = at(pt),
          s = 26
        for (const [dx, dy] of [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16], [28, 0], [-28, 0], [0, 28], [0, -28]]) {
          const x = px + dx - s / 2,
            y = py + dy - s / 2
          if (!free(x - 2, y - 2, s + 4, s + 4)) continue
          g.fillStyle = '#fff4da'
          rr(g, x, y, s, s, 6)
          icon(g, name, x + 2, y + 2, s - 4, colour)
          taken.push([x, y, s, s])
          return
        }
      }
      const found = back || level === 'B' ? [] : finds(P, ctx.D, level),
        pic = {
          exit: ['exit', '#14683a'],
          aid: ['firstaid', '#14683a'],
          aed: ['aed', '#14683a'],
          help: ['help'],
          returns: ['returns'],
          meet: ['meet', '#9d1029'],
          till: ['tills'],
          pram: ['pram'],
          quiet: ['quiet', '#3a2a70'],
          seat: ['seat'],
        }
      const put = (...kinds) => {
        for (const kind of kinds) for (const m of found) if (m.kind === kind) badge(pic[kind][0], [m.x, m.z], pic[kind][1])
      }
      // the most wanted first: way out, bathrooms, lifts and stairs, care, safety
      put('exit')
      for (const [, q] of shown) if (/Pond|Reed|toilet|washroom|bathroom/i.test(q.name)) badge('wc', mid(q.b))
      for (const c of P.cores || [])
        if (String(c.level) === level && c.kind === 'lift' && c.box[0] < -44 === back) badge('lift', mid(c.box))
      for (const i of items) if (level === 'B' || mid(i.b)[0] < -44 === back) badge(i.k === 'lift' ? 'lift' : 'stairs', mid(i.b))
      put('aid', 'aed', 'help')
      for (const [id, q] of shown) if (id === 'S1' || id === 'DUG') badge('pickup', mid(q.b), '#8d1f2c')
      put('meet', 'till', 'returns', 'quiet', 'pram')
      for (const w of waters) if (w.x < -44 === back || level === 'B') badge('water', [w.x, w.z], '#0d5a78')
      put('seat')
      for (const i of P.icons || []) if (String(i.level) === level) badge(i.icon, [i.x, i.z])
      // you are here: a ring and a wedge pointing the way you are facing, which is up
      g.fillStyle = '#ffffff'
      circ(g, ...here, 19)
      g.fillStyle = '#d2203c'
      circ(g, ...here, 14)
      g.fillStyle = '#ffffff'
      poly(g, [[here[0], here[1] - 11], [here[0] + 8, here[1] + 8], [here[0], here[1] + 4], [here[0] - 8, here[1] + 8]])
      g.fillStyle = '#ffffff'
      rr(g, hbx, hby, hw, 30, 15)
      g.fillStyle = '#9d1029'
      font(g, 19)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('YOU ARE HERE', hbx + hw / 2, hby + 16)
      // head line: floor, and a north needle turned with the plan
      g.fillStyle = '#2d2850'
      rr(g, 4, 4, 124, 40, 10)
      rr(g, W - 84, 4, 80, 40, 10)
      letters(g, `${LEVELS[level] || level}`, 66, 24, 24, 112, '#fff4da', '#2d2850', '#2d2850')
      const na = Math.atan2(U([0, 1]), W2([0, 1]))
      arrowAt(g, W - 28, 24, 34, na, '#ffd24a')
      letters(g, 'N', W - 64, 24, 18, 28, '#fff4da', '#2d2850', '#2d2850')
    })
    const s = spot.s || 1
    face(level, e, spot.x, spot.y, spot.z, a, 0, MAP_PANEL.y * s, MAP_PANEL.z * s, MAP_PANEL.w * s, MAP_PANEL.h * s)
  })
  return spots.length
}

// ---------- one atlas, a few meshes per level
function pack() {
  const list = [...entries.values()].sort((a, b) => b.h - a.h),
    G = 8,
    S = 2048,
    pages = []
  let x = G,
    y = G,
    row = 0,
    page = null
  for (const e of list) {
    if (page && x + e.w + G > S) {
      x = G
      y += row + G
      row = 0
    }
    if (!page || y + e.h + G > S) {
      page = {list: [], used: 0}
      pages.push(page)
      x = G
      y = G
      row = 0
    }
    e.x = x
    e.y = y
    e.page = pages.length - 1
    page.list.push(e)
    x += e.w + G
    row = Math.max(row, e.h)
    page.used = Math.max(page.used, y + e.h + G)
  }
  for (const p of pages) {
    const c = document.createElement('canvas')
    c.width = S
    c.height = 2 ** Math.ceil(Math.log2(p.used))
    const g = c.getContext('2d')
    for (const e of p.list) {
      if (e.bg) {
        g.fillStyle = e.bg
        g.fillRect(e.x - G / 2, e.y - G / 2, e.w + G, e.h + G)
      }
      g.save()
      g.translate(e.x, e.y)
      g.beginPath()
      g.rect(0, 0, e.w, e.h)
      g.clip()
      e.draw(g, e.w, e.h)
      g.restore()
    }
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    p.tex = t
    p.h = c.height
    p.mats = {
      lit: Object.assign(new T.MeshBasicMaterial({map: t, alphaTest: 0.5}), {userData: {safe: true}}),
      paint: new T.MeshStandardMaterial({
        map: t,
        alphaTest: 0.5,
        roughness: 0.6,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    }
  }
  return pages
}

function merged(list, names) {
  const geo = new T.BufferGeometry()
  for (const [n, size] of names) {
    const total = list.reduce((s, g) => s + g.attributes[n].count, 0),
      a = new Float32Array(total * size)
    let o = 0
    for (const g of list) {
      a.set(g.attributes[n].array, o)
      o += g.attributes[n].count * size
    }
    geo.setAttribute(n, new T.BufferAttribute(a, size))
  }
  return geo
}

// Call once, after every sign() and maps(). Returns what it built, for the budget sheet.
// Fills the blank panel a prop carries. p is the panel the prop exports; draw(g,W,H,letters) paints it.
export function board({key, level, x, y, z, ang = 0, p, s = [1, 1, 1], bg = '#1b2a3c', px = 200, draw}) {
  face(
    level,
    tex('board|' + key, p.w * px, p.h * px, bg, (g, W, H) => draw(g, W, H, letters)),
    x,
    y,
    z,
    ang,
    p.x * s[0],
    p.y * s[1],
    p.z * s[2] - 0.006,
    p.w * s[0],
    p.h * s[1],
  )
}

export function finishSigns() {
  const pages = pack(),
    buckets = new Map(),
    put = (level, mat, g) => {
      const k = level + '|' + mat
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k).push(g)
    }
  for (const {level, name, x, y, z, a} of parts) {
    const src = geometry(name),
      m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)), new T.Vector3(1, 1, 1))
    for (const kind of ['solid', 'glow']) if (src[kind]) put(level, kind, src[kind].clone().applyMatrix4(m))
  }
  for (const {level, e, g, mat} of quads) {
    const p = pages[e.page],
      uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (e.x + uv.getX(i) * e.w) / 2048, 1 - (e.y + (1 - uv.getY(i)) * e.h) / p.h)
    put(level, mat + ':' + e.page, g.toNonIndexed())
  }
  let meshes = 0,
    tris = 0
  for (const [k, list] of buckets) {
    const [level, mat] = k.split('|'),
      text = mat.includes(':'),
      [m, pg] = mat.split(':')
    const geo = merged(list, text ? [['position', 3], ['normal', 3], ['uv', 2]] : [['position', 3], ['normal', 3], ['color', 3]])
    const mesh = new T.Mesh(geo, text ? pages[+pg].mats[m] : m === 'glow' ? K.lit : K.solid)
    mesh.name = 'signs_' + mat
    ctx.group('props' + level).add(mesh)
    meshes++
    tris += geo.attributes.position.count / 3
  }
  const out = {
    pages: pages.length,
    sizes: pages.map(p => '2048x' + p.h),
    meshes,
    tris,
    signs: parts.length,
    issues: [...new Set(signIssues)],
  }
  entries.clear()
  quads.length = 0
  parts.length = 0
  return out
}

// ---------- review sheet. Each kind has its own patch of ground, seen from the distance it is read at.
