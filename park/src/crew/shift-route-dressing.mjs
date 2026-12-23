// The plain faces along a shift: the clock-in porch, the base desk at Drive Up, the receiving counters, the backs of the
// wardrobe screens and the wash-room wall. Each gets something the crew made, used or left there.
import {fit} from '../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {buildCurtains} from './painted-surfaces.mjs'
import {crewFace} from './wall-backs.mjs'
import {drawText, drawDisc} from '../core/canvas.mjs'
import {emblem} from '../style/signs/pictograms.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  WARM = '#ffe4a6',
  CREAM = '#fff4da',
  STEEL = '#aeb8c4',
  WOOD = '#c4935c',
  WOOD2 = '#8a5b3a',
  TEAL = '#1f6a6f',
  TEAL2 = '#4cb6b0',
  PINK = '#ff7f9f',
  VIOLET = '#8b6fd6',
  GREEN = '#7fc58a',
  SKY = '#6fa8ff'
const LEAF = ['#2f7565', '#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a'],
  SET = [PINK, POP, TEAL2, VIOLET, ORANGE, GREEN]
const rnd = n => {
  const s = sin(n * 91.7 + 47.3) * 24634.6345
  return s - Math.floor(s)
}
const rr = (g, x, y, w, h, r, c) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g, p, w, c) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
}

// The crew's wheel: a cog with a face, the same one that is on every badge.
function cog(g, x, y, r, c = POP, ink = INK) {
  g.fillStyle = c
  for (let i = 0; i < 12; i++) {
    g.save()
    g.translate(x, y)
    g.rotate((i * tau) / 12)
    g.fillRect(-r * 0.13, -r, r * 0.26, r * 0.4)
    g.restore()
  }
  drawDisc(g, x, y, r * 0.8, c)
  drawDisc(g, x, y, r * 0.62, ink)
  for (const s of [-1, 1]) drawDisc(g, x + s * r * 0.24, y - r * 0.1, r * 0.12, c)
  g.strokeStyle = c
  g.lineWidth = r * 0.1
  g.lineCap = 'round'
  g.beginPath()
  g.arc(x, y + r * 0.06, r * 0.3, 0.25, PI - 0.25)
  g.stroke()
}

function pot(b, x, y, z, s, c, k) {
  b.lathe([[0.09 * s, 0], [0.13 * s, 0.2 * s], [0.14 * s, 0.22 * s]], x, y, z, {c, n: 8})
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + k
    b.slab(
      [[-0.04 * s, 0], [0.04 * s, 0], [0, (0.34 + 0.12 * rnd(i + k)) * s]],
      0.02,
      x + 0.05 * s * cos(a),
      y + 0.18 * s,
      z + 0.05 * s * sin(a),
      {c: LEAF[(i + k) % 5], ry: a, rx: -0.35},
    )
  }
}

function mug(b, x, y, z, c) {
  b.cyl(0.052, 0.11, x, y + 0.055, z, {c, n: 7})
  b.box(0.05, 0.06, 0.015, x + 0.07, y + 0.055, z, {c})
}

function lampArm(b, x, y, z, c) {
  b.cyl(0.1, 0.03, x, y + 0.015, z, {c: INK, n: 8})
  b.bar([[x, y + 0.02, z], [x + 0.08, y + 0.3, z + 0.03], [x - 0.08, y + 0.5, z - 0.05]], 0.014, {c: STEEL, n: 4, smooth: false})
  b.lathe([[0.11, 0], [0.04, 0.1]], x - 0.11, y + 0.42, z - 0.09, {c, n: 8})
  b.cyl(0.085, 0.015, x - 0.11, y + 0.42, z - 0.09, {c: WARM, glow: true, n: 8})
}

// The porch is two solid cheeks, x -70 to -67.4, with the clock between them.
export function buildClockInPorch({level = '0', y = 0}) {
  const X = -68.62
  // South cheek, inside: good morning.
  fit(
    'wel|board',
    b => {
      b.box(2.44, 2.5, 0.05, 0, 1.42, 0, {c: [TEAL, '#2d8284']})
      b.box(2.56, 0.1, 0.13, 0, 2.7, -0.03, {c: POP})
      b.box(2.5, 0.34, 0.1, 0, 0.3, -0.02, {c: [NAVY, '#3f6a86']})
      // a shelf of small things: a plant, two mugs, a radio, a tin of whistles, a finger puppet somebody left on duty
      b.box(2.4, 0.05, 0.26, 0, 0.72, -0.14, {c: [WOOD2, WOOD]})
      pot(b, -1.0, 0.745, -0.15, 1, ['#c4633f', '#ee8a55'], 1)
      mug(b, -0.72, 0.745, -0.17, PINK)
      mug(b, -0.57, 0.745, -0.13, TEAL2)
      b.box(0.36, 0.2, 0.13, -0.2, 0.85, -0.15, {c: [ORANGE, '#ffb56e'], bevel: 0.02})
      b.cyl(0.06, 0.02, -0.28, 0.86, -0.22, {c: INK, rx: PI / 2, n: 8})
      b.box(0.12, 0.03, 0.02, -0.1, 0.89, -0.22, {c: '#7dff9a', glow: true})
      b.bar([[-0.05, 0.94, -0.15], [0.06, 1.2, -0.15]], 0.007, {c: STEEL, n: 3})
      b.cyl(0.09, 0.13, 0.24, 0.81, -0.15, {c: VIOLET, n: 9})
      b.cyl(0.095, 0.02, 0.24, 0.885, -0.15, {c: CREAM, n: 9})
      b.lathe([[0.06, 0], [0.045, 0.14], [0.06, 0.2], [0.001, 0.27]], 0.5, 0.745, -0.15, {c: GREEN, n: 7})
      for (const s of [-1, 1]) b.ball(0.018, 0.5 + s * 0.022, 0.94, -0.205, {c: INK, gem: 1})
      for (let i = 0; i < 4; i++) b.box(0.05, 0.2 + 0.03 * (i % 2), 0.16, 0.74 + i * 0.055, 0.845 + 0.015 * (i % 2), -0.13, {c: SET[i]})
      pot(b, 1.08, 0.745, -0.15, 0.8, ['#c79a1e', POP], 4)
      for (const u of [-0.7, 0.7]) {
        b.box(0.8, 0.05, 0.1, u, 2.82, -0.26, {c: INK})
        b.box(0.72, 0.03, 0.07, u, 2.785, -0.26, {c: WARM, glow: true})
        b.bar([[u, 2.82, -0.26], [u, 2.74, -0.03]], 0.016, {c: INK, n: 4})
      }
      b.box(2.3, 0.05, 0.012, 0, 0.42, -0.076, {c: ORANGE})
      for (let i = 0; i < 9; i++) b.ball(0.035, -1.05 + i * 0.262, 0.28, -0.075, {c: SET[i % 6], gem: 1})
    },
    'crew',
    level,
    X,
    y,
    34.2,
    PI,
    false,
  )
  board({
    key: 'welboard',
    level,
    x: X,
    y,
    z: 34.2,
    ang: PI,
    p: {x: 0, y: 1.72, w: 2.3, h: 1.78, z: -0.035},
    bg: '#123f49',
    px: 380,
    draw: (g, W, H) => {
      cog(g, W * 0.105, H * 0.125, H * 0.1)
      drawText(g, 'Good morning, crew', W * 0.215, H * 0.095, H * 0.1, CREAM)
      drawText(g, 'You are early. The kettle is on.', W * 0.215, H * 0.19, H * 0.052, '#9fe8dc', 'left', '700')
      // weather over the ridge
      const x = W * 0.03,
        t = H * 0.27,
        w = W * 0.45,
        h = H * 0.32
      g.save()
      g.beginPath()
      g.roundRect(x, t, w, h, 10)
      g.clip()
      const q = g.createLinearGradient(0, t, 0, t + h)
      q.addColorStop(0, '#3a6fb8')
      q.addColorStop(1, '#ffc08a')
      g.fillStyle = q
      g.fillRect(x, t, w, h)
      drawDisc(g, x + w * 0.75, t + h * 0.36, h * 0.17, '#fff0b0')
      for (const [c, o, a] of [['#7a63b8', 0.62, 0.2], ['#4a3f86', 0.78, 0.13]]) {
        g.fillStyle = c
        g.beginPath()
        g.moveTo(x, t + h)
        for (let i = 0; i <= 8; i++) g.lineTo(x + (w * i) / 8, t + h * (o - a * (i % 2) - 0.08 * rnd(i + o * 9)))
        g.lineTo(x + w, t + h)
        g.fill()
      }
      for (const [u, v, s] of [[0.2, 0.25, 1], [0.5, 0.18, 0.7]])
        for (let i = 0; i < 3; i++)
          drawDisc(g, x + w * (u + 0.055 * (i - 1) * s), t + h * (v + (i === 1 ? -0.04 : 0)), h * 0.09 * s, '#fff4da')
      drawText(g, 'Fine, then a tide', x + w * 0.04, t + h * 0.88, h * 0.17, CREAM)
      drawText(g, '19°', x + w * 0.96, t + h * 0.16, h * 0.2, INK, 'right')
      g.restore()
      // arrivals
      const A = [
        ['9:10', 'Train', 'full, all singing'],
        ['9:30', 'Ferry', 'two brass bands'],
        ['10:00', 'Airship', 'cloud people'],
        ['11:15', 'Cable car', 'somebody tall'],
      ]
      rr(g, W * 0.505, t, W * 0.465, h, 10, '#0c2a33')
      drawText(g, 'Arriving', W * 0.525, t + h * 0.14, h * 0.17, POP)
      A.forEach(([a, k, n], i) => {
        const v = t + h * (0.34 + i * 0.185)
        drawText(g, a, W * 0.525, v, h * 0.12, '#7ef3ff')
        drawText(g, k, W * 0.625, v, h * 0.115, CREAM)
        drawText(g, n, W * 0.962, v, h * 0.085, '#9fc4c8', 'right', '700')
      })
      // who is on, by land
      drawText(g, 'Who has what today', W * 0.03, H * 0.665, H * 0.062, POP)
      const K = ['star', 'tide', 'pipe', 'dig', 'yard', 'orchard', 'market', 'clock', 'collect', 'midway', 'paper', 'cloud'],
        N = ['Pell', 'Oona', 'Tuk', 'Mib', 'Bo', 'Fenn', 'Quill', 'Ooli', 'Rix', 'Sprocket', 'Hum', 'Zazu']
      K.forEach((k, i) => {
        const u = W * (0.03 + (i % 6) * 0.158),
          v = H * (0.715 + ((i / 6) | 0) * 0.135),
          r = H * 0.115
        rr(g, u, v, W * 0.15, r, 6, i % 2 ? '#1c5b62' : '#1a4f58')
        crewFace(g, u + r * 0.5, v + r * 0.5, r * 0.42, i * 5 + 2, ['#5fb88c', '#ffb845', '#ff9a7a', '#8b6fd6'][i % 4])
        drawText(g, N[i], u + r * 1.05, v + r * 0.34, r * 0.27, CREAM)
        emblem(g, k, u + r * 1.05, v + r * 0.52, r * 0.42, ORANGE, '#123f49')
      })
    },
  })
  // North cheek, inside: a tall mirror and what to look for in it.
  fit(
    'wel|mirror',
    b => {
      b.box(2.44, 2.5, 0.05, 0, 1.42, 0, {c: ['#4a2a58', '#6e3f7a']})
      b.box(2.56, 0.1, 0.13, 0, 2.7, -0.03, {c: POP})
      b.box(2.5, 0.34, 0.1, 0, 0.3, -0.02, {c: [NAVY, '#3f6a86']})
      b.box(1.24, 2.12, 0.05, -0.5, 1.56, -0.035, {c: ['#b8743a', '#e2b45c'], bevel: 0.02})
      for (let i = 0; i < 7; i++)
        for (const s of [-1, 1]) b.ball(0.045, -0.5 + s * 0.565, 0.68 + i * 0.3, -0.075, {c: WARM, glow: true, gem: 1})
      // spares, on pegs: a cap, a scarf, two name badges, a brush on a string; a box of odd socks underneath
      b.box(1.0, 0.1, 0.05, 0.68, 2.3, -0.045, {c: [WOOD2, WOOD]})
      for (let i = 0; i < 4; i++) b.cyl(0.018, 0.13, 0.32 + i * 0.24, 2.3, -0.12, {c: '#e2b45c', rx: PI / 2, n: 5})
      b.ball(0.15, 0.32, 2.23, -0.16, {c: [ORANGE, POP], detail: 1, s: [1, 0.65, 0.8]})
      b.box(0.22, 0.02, 0.14, 0.32, 2.17, -0.27, {c: ORANGE})
      for (const [u, q, c] of [[0.52, 0.62, PINK], [0.6, 0.46, '#ffb0c4']])
        b.box(0.08, q, 0.03, u, 2.27 - q / 2, -0.14, {c})
      for (let k = 0; k < 3; k++) b.box(0.082, 0.05, 0.034, 0.52, 1.8 + k * 0.15, -0.14, {c: CREAM})
      b.box(0.05, 0.34, 0.05, 0.8, 1.98, -0.13, {c: [WOOD2, WOOD]})
      b.box(0.07, 0.16, 0.09, 0.8, 1.76, -0.13, {c: CREAM})
      b.bar([[0.98, 2.28, -0.13], [1.04, 2.0, -0.13], [1.1, 2.28, -0.13]], 0.008, {c: TEAL2, n: 3})
      b.box(0.15, 0.2, 0.015, 1.04, 1.92, -0.13, {c: CREAM})
      b.box(0.15, 0.06, 0.018, 1.04, 1.99, -0.132, {c: TEAL2})
      b.box(0.95, 0.3, 0.24, 0.7, 0.66, -0.14, {c: ['#a8703f', '#e0a868']})
      for (let i = 0; i < 6; i++)
        b.ball(0.09, 0.36 + i * 0.135, 0.83, -0.14 + 0.03 * (i % 2), {c: SET[(i * 2 + 1) % 6], gem: 1, s: [1, 0.8, 1.1]})
      b.box(0.4, 0.13, 0.012, 0.7, 0.66, -0.268, {c: CREAM})
    },
    'crew',
    level,
    X,
    y,
    37.8,
    0,
    false,
  )
  board({
    key: 'welmirror',
    level,
    x: X,
    y,
    z: 37.8,
    ang: 0,
    p: {x: -0.5, y: 1.56, w: 1.02, h: 1.94, z: -0.07},
    bg: '#bfe6ee',
    px: 260,
    draw: (g, W, H) => {
      const q = g.createLinearGradient(0, 0, W, H)
      q.addColorStop(0, '#d9f3f5')
      q.addColorStop(0.5, '#8fc4d4')
      q.addColorStop(1, '#5b8fae')
      g.fillStyle = q
      g.fillRect(0, 0, W, H)
      g.fillStyle = 'rgba(255,154,82,.35)'
      g.fillRect(0, H * 0.8, W, H * 0.2)
      for (let i = 0; i < 5; i++) rr(g, W * (0.05 + i * 0.2), H * 0.3, W * 0.14, H * 0.44, 5, 'rgba(44,69,96,.22)')
      g.fillStyle = 'rgba(255,255,255,.4)'
      g.beginPath()
      g.moveTo(W * 0.62, 0)
      g.lineTo(W * 0.84, 0)
      g.lineTo(W * 0.42, H)
      g.lineTo(W * 0.2, H)
      g.fill()
      // stand here: a dotted crew member with four things to check
      g.setLineDash([9, 8])
      g.strokeStyle = INK
      g.lineWidth = 5
      g.beginPath()
      g.ellipse(W * 0.5, H * 0.31, W * 0.17, H * 0.085, 0, 0, tau)
      g.stroke()
      g.beginPath()
      g.moveTo(W * 0.36, H * 0.42)
      g.lineTo(W * 0.27, H * 0.72)
      g.lineTo(W * 0.73, H * 0.72)
      g.lineTo(W * 0.64, H * 0.42)
      g.closePath()
      g.stroke()
      g.setLineDash([])
      for (const [t, u, v, c] of [
        ['Hat on', 0.5, 0.17, ORANGE],
        ['Badge straight', 0.5, 0.53, PINK],
        ['Laces, if any', 0.5, 0.83, TEAL],
        ['Smile (try it)', 0.5, 0.4, VIOLET],
      ]) {
        g.font = `900 ${H * 0.05}px Inter, Arial, sans-serif`
        const w = g.measureText(t).width + W * 0.1
        rr(g, W * u - w / 2, H * (v - 0.036), w, H * 0.072, H * 0.036, c)
        drawText(g, t, W * u, H * v, H * 0.05, c === TEAL || c === VIOLET ? CREAM : INK, 'center')
      }
      drawText(g, 'You look right.', W * 0.5, H * 0.94, H * 0.052, INK, 'center')
    },
  })
  // The outer faces: the wheel made of bottle caps, and the cup rack with names.
  fit(
    'wel|wheel',
    b => {
      b.box(2.44, 2.4, 0.05, 0, 1.42, 0, {c: [NAVY, '#3f6a86']})
      b.box(2.56, 0.1, 0.12, 0, 2.66, -0.03, {c: ORANGE})
      b.box(2.5, 0.34, 0.1, 0, 0.3, -0.02, {c: INK})
      const cap = (u, v, k, r = 0.05) => b.cyl(r, 0.03, u, v, -0.04, {c: SET[k % 6], rx: PI / 2, n: 8})
      for (const [R, n, o] of [[0.92, 36, 0], [0.8, 30, 2]])
        for (let i = 0; i < n; i++) {
          const a = (i * tau) / n
          cap(R * cos(a), 1.52 + R * sin(a), ((i / 3) | 0) + o)
        }
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        b.box(0.2, 0.17, 0.05, 1.05 * cos(a), 1.52 + 1.05 * sin(a), -0.035, {c: POP, rz: a})
      }
      for (const s of [-1, 1]) {
        b.cyl(0.13, 0.05, s * 0.3, 1.7, -0.05, {c: CREAM, rx: PI / 2, n: 12})
        b.cyl(0.06, 0.06, s * 0.3, 1.68, -0.06, {c: INK, rx: PI / 2, n: 8})
      }
      for (let i = 0; i < 9; i++) {
        const a = PI * (1.12 + (0.76 * i) / 8)
        cap(0.5 * cos(a), 1.5 + 0.42 * sin(a), 0, 0.055)
      }
    },
    'crew',
    level,
    X,
    y,
    38.46,
    PI,
    false,
  )
  fit(
    'wel|cups',
    b => {
      b.box(2.44, 2.4, 0.05, 0, 1.42, 0, {c: ['#6e3a2a', '#a85f3e']})
      b.box(2.56, 0.1, 0.12, 0, 2.66, -0.03, {c: POP})
      b.box(2.5, 0.34, 0.1, 0, 0.3, -0.02, {c: INK})
      for (let r = 0; r < 3; r++) {
        b.box(2.2, 0.045, 0.2, 0, 1.0 + r * 0.44, -0.12, {c: [WOOD2, WOOD]})
        for (let i = 0; i < 8; i++) {
          if (r === 1 && i === 5) continue
          const u = -0.95 + i * 0.27
          mug(b, u, 1.022 + r * 0.44, -0.13, SET[(i * 2 + r * 3) % 6])
          b.box(0.13, 0.05, 0.012, u, 0.975 + r * 0.44, -0.225, {c: CREAM})
        }
      }
      b.cyl(0.13, 0.26, -0.75, 0.66, -0.14, {c: STEEL, n: 10})
      b.bar([[-0.64, 0.62, -0.14], [-0.5, 0.74, -0.14]], 0.022, {c: STEEL, n: 4})
      b.box(2.2, 0.04, 0.24, 0, 0.52, -0.12, {c: [WOOD2, WOOD]})
      b.cyl(0.1, 0.2, -0.2, 0.64, -0.13, {c: PINK, n: 9})
      b.cyl(0.1, 0.2, 0.06, 0.64, -0.13, {c: TEAL2, n: 9})
      b.box(0.5, 0.16, 0.18, 0.6, 0.62, -0.13, {c: ['#c98f55', '#e0a868']})
      pot(b, 1.03, 0.54, -0.13, 0.9, [VIOLET, '#a98fe6'], 2)
    },
    'crew',
    level,
    X,
    y,
    33.52,
    0,
    false,
  )
  board({
    key: 'welcups',
    level,
    x: X,
    y,
    z: 33.52,
    ang: 0,
    p: {x: 0, y: 2.38, w: 2.1, h: 0.28, z: -0.03},
    bg: '#5a2e22',
    px: 200,
    draw: (g, W, H) => drawText(g, 'Cups. Yours has your name on it.', W / 2, H * 0.54, H * 0.5, CREAM, 'center'),
  })
}

// The wall behind the briefing screen: a year of crew photographs, hung by three different people.
export function buildPhotoWall({level = '0', y = 0, x, z, w = 3.3}) {
  const n = Math.round(w / 0.55)
  fit(
    'wel|photos',
    b => {
      b.box(w + 0.1, 1.72, 0.04, 0, 1.72, 0, {c: ['#c98f55', '#e0a868']})
      b.box(w + 0.2, 0.08, 0.1, 0, 2.6, -0.02, {c: ORANGE})
      b.box(w + 0.2, 0.08, 0.1, 0, 0.84, -0.02, {c: ORANGE})
      b.bar(
        Array.from({length: 7}, (_, i) => [-w / 2 + (w * i) / 6, 2.52 - 0.1 * (i % 2), -0.1]),
        0.01,
        {c: INK, n: 3},
      )
      for (let i = 0; i < 9; i++)
        b.ball(0.04, -w / 2 + 0.2 + (i * (w - 0.4)) / 8, 2.45 - 0.03 * (i % 2), -0.11, {c: SET[i % 6], glow: i % 2 === 0, gem: 1})
      b.box(w, 0.05, 0.16, 0, 0.95, -0.1, {c: [WOOD2, WOOD]})
      for (let i = 0; i < 5; i++)
        b.lathe(
          [[0.05, 0], [0.035, 0.09], [0.05, 0.13], [0.001, 0.18]],
          -w * 0.36 + i * w * 0.18,
          0.975,
          -0.11,
          {c: SET[(i + 2) % 6], n: 6},
        )
    },
    'crew',
    level,
    x,
    y,
    z,
    0,
    false,
  )
  board({
    key: 'welphotos',
    level,
    x,
    y,
    z,
    ang: 0,
    p: {x: 0, y: 1.72, w, h: 1.42, z: -0.03},
    bg: '#d2a066',
    px: 240,
    draw: (g, W, H) => {
      drawText(g, 'All of us, one day or another', W * 0.02, H * 0.07, H * 0.075, INK)
      const C = [
        'first day',
        'lost a shoe',
        'cake',
        'found the shoe',
        'night shift',
        'brass band',
        'goo day',
        'float!',
        'the big line',
        'rain',
        'new cart',
        'asleep, again',
        'best hat',
        'two of us',
        'the whole dock',
        'ghost light',
        'high tide',
        'Tuk waved',
      ]
      for (let i = 0; i < n * 3; i++) {
        const u = (W * ((i % n) + 0.5)) / n,
          v = H * (0.27 + ((i / n) | 0) * 0.28),
          s = H * 0.105,
          k = i * 7 + 3
        g.save()
        g.translate(u, v)
        g.rotate((rnd(i) - 0.5) * 0.16)
        g.fillStyle = 'rgba(60,30,20,.28)'
        g.fillRect(-s * 1.1 + 3, -s * 1.1 + 4, s * 2.2, s * 2.6)
        g.fillStyle = CREAM
        g.fillRect(-s * 1.1, -s * 1.1, s * 2.2, s * 2.55)
        if (i % 5 === 3) {
          g.fillStyle = ['#8fc4d4', '#ffc08a', '#c9a0e0'][i % 3]
          g.fillRect(-s * 0.95, -s * 0.95, s * 1.9, s * 1.75)
          for (let j = 0; j < 3; j++) {
            g.save()
            g.beginPath()
            g.rect(-s * 0.95, -s * 0.95, s * 1.9, s * 1.75)
            g.clip()
            crewFace(g, (j - 1) * s * 0.62, s * 0.25, s * 0.42, k + j * 3, 'rgba(0,0,0,0)')
            g.restore()
          }
        } else {
          g.save()
          g.scale(0.95, 0.92)
          crewFace(g, 0, -s * 0.07, s, k, ['#ffc08a', '#9fe0c0', '#a9c4ff', '#ffb0c4', '#ffe08a'][i % 5])
          g.restore()
        }
        drawText(g, C[i % C.length], 0, s * 1.15, s * 0.3, INK, 'center', '700')
        drawDisc(g, 0, -s * 1.05, s * 0.09, SET[i % 6])
        g.restore()
      }
    },
  })
}

// Drive Up's base desk. Screens show the bays, the packing line and who is walking; the rest is what a desk collects.
export function buildDriveUpDesk({level = '0', y = 0}) {
  fit(
    'base|desk',
    b => {
      // front: a kick plate, five drawers in crew colours, stickers
      b.box(5.42, 0.12, 0.04, 0, 0.08, -0.5, {c: INK})
      b.box(5.5, 0.07, 0.05, 0, 0.9, -0.51, {c: ORANGE})
      for (let i = 0; i < 5; i++) {
        const u = -2.16 + i * 1.08
        for (const [h, q] of [[0.3, 0.28], [0.63, 0.28]]) {
          b.box(1.0, q, 0.04, u, h, -0.5, {c: [[NAVY, '#3f6a86'], [TEAL, TEAL2], ['#5a3f86', VIOLET]][(i + (h > 0.5 ? 1 : 0)) % 3]})
          b.box(0.3, 0.04, 0.05, u, h + 0.06, -0.54, {c: POP})
        }
      }
      for (const [u, v, k] of [[-2.4, 0.25, 0], [-1.0, 0.6, 2], [0.3, 0.24, 4], [1.4, 0.62, 1], [2.3, 0.28, 3]])
        b.cyl(0.055, 0.012, u, v, -0.528, {c: SET[k], rx: PI / 2, n: 8})
      // three screens on arms, keyboards, a headset, papers, cups, a biscuit tin, two lamps
      for (let i = 0; i < 3; i++) {
        const u = -1.7 + i * 1.7
        b.box(1.0, 0.62, 0.05, u, 1.36, 0.1, {c: INK, bevel: 0.015})
        b.cyl(0.03, 0.2, u, 1.02, 0.14, {c: STEEL, n: 6})
        b.box(0.34, 0.02, 0.2, u, 0.975, 0.12, {c: STEEL})
        b.box(0.52, 0.022, 0.17, u, 0.977, -0.24, {c: ['#e9e1d0', CREAM]})
        for (let r = 0; r < 3; r++) b.box(0.46, 0.012, 0.032, u, 0.993, -0.295 + r * 0.052, {c: ['#7a7288', '#544c62'][r % 2]})
        b.ball(0.045, u + 0.38, 0.985, -0.23, {c: SET[i * 2], gem: 1, s: [0.8, 0.6, 1.2]})
      }
      for (const [u, q, c] of [[-0.95, 0.2, CREAM], [-0.86, -0.15, '#ffe08a'], [0.86, 0.3, CREAM], [2.42, -0.2, '#ffb0c4']])
        b.box(0.22, 0.012, 0.3, u, 0.972, -0.2, {c, ry: q})
      mug(b, -2.3, 0.965, -0.2, PINK)
      mug(b, -0.55, 0.965, 0.0, POP)
      mug(b, 1.18, 0.965, -0.05, TEAL2)
      b.cyl(0.15, 0.12, 0.72, 1.025, 0.12, {c: [VIOLET, '#a98fe6'], n: 10})
      b.cyl(0.155, 0.03, 0.72, 1.1, 0.12, {c: POP, n: 10})
      lampArm(b, -2.55, 0.965, 0.05, ORANGE)
      lampArm(b, 2.62, 0.965, 0.05, TEAL2)
      b.ring(0.11, 0.022, 2.2, 1.02, -0.05, {c: INK, rx: PI / 2 - 0.3, n: 10, m: 4})
      b.ball(0.045, 2.1, 1.0, -0.1, {c: PINK, gem: 1})
      pot(b, -0.95, 0.965, 0.2, 0.9, ['#c4633f', '#ee8a55'], 3)
      // a swear-free jar for people who say "just quickly"
      b.cyl(0.07, 0.17, 2.0, 1.05, 0.2, {c: '#9fd8e0', n: 8})
      b.cyl(0.06, 0.07, 2.0, 1.0, 0.2, {c: POP, n: 8})
      b.box(0.09, 0.06, 0.01, 2.0, 1.05, 0.128, {c: CREAM})
    },
    'crew',
    level,
    -61.5,
    y,
    23.6,
    0,
    false,
  )
  const P = [
    (g, W, H) => {
      drawText(g, 'Bays', W * 0.05, H * 0.13, H * 0.14, CREAM)
      for (let i = 0; i < 8; i++) {
        const x = W * (0.05 + (i % 4) * 0.235),
          v = H * (0.28 + ((i / 4) | 0) * 0.35)
        rr(g, x, v, W * 0.21, H * 0.3, 6, ['#1c6a55', '#8a5b1a', '#1c6a55', '#23344d', '#8a2f4a', '#1c6a55', '#23344d', '#8a5b1a'][i])
        drawText(g, String(i + 1), x + W * 0.03, v + H * 0.1, H * 0.13, CREAM)
        drawText(
          g,
          ['out', '4 min', 'out', 'free', 'go!', 'out', 'free', '2 min'][i],
          x + W * 0.105,
          v + H * 0.22,
          H * 0.085,
          [GREEN, POP, GREEN, '#8fa4b8', PINK, GREEN, '#8fa4b8', POP][i],
          'center',
        )
      }
    },
    (g, W, H) => {
      drawText(g, 'Next out', W * 0.05, H * 0.13, H * 0.14, CREAM)
      ;[
        ['4471', 'Bay 5', 'Pell is walking', PINK],
        ['4468', 'Bay 2', 'packed', POP],
        ['4470', 'Bay 8', 'taping', ORANGE],
        ['4475', 'on foot', 'picking', TEAL2],
      ].forEach(([a, k, s, c], i) => {
        const v = H * (0.33 + i * 0.175)
        rr(g, W * 0.04, v - H * 0.075, W * 0.92, H * 0.15, 5, i % 2 ? '#1a2c42' : '#20364f')
        drawDisc(g, W * 0.09, v, H * 0.04, c)
        drawText(g, a, W * 0.14, v, H * 0.1, CREAM)
        drawText(g, k, W * 0.4, v, H * 0.085, c)
        drawText(g, s, W * 0.94, v, H * 0.08, '#a9c4d8', 'right', '700')
      })
    },
    (g, W, H) => {
      drawText(g, 'Lane camera', W * 0.05, H * 0.13, H * 0.12, CREAM)
      drawDisc(g, W * 0.92, H * 0.13, H * 0.035, '#ff4a5a')
      g.fillStyle = '#2a3a55'
      g.fillRect(W * 0.04, H * 0.25, W * 0.92, H * 0.68)
      g.fillStyle = '#4a5f82'
      g.beginPath()
      g.moveTo(W * 0.36, H * 0.45)
      g.lineTo(W * 0.64, H * 0.45)
      g.lineTo(W * 0.9, H * 0.93)
      g.lineTo(W * 0.1, H * 0.93)
      g.fill()
      for (let i = 0; i < 4; i++) {
        g.fillStyle = POP
        g.fillRect(W * 0.49, H * (0.5 + i * 0.11), W * 0.02, H * 0.05)
      }
      for (const [u, v, s, c] of [[0.38, 0.62, 1, ORANGE], [0.62, 0.76, 1.4, TEAL2]]) {
        rr(g, W * (u - 0.06 * s), H * (v - 0.05 * s), W * 0.12 * s, H * 0.09 * s, 8, c)
        rr(g, W * (u - 0.035 * s), H * (v - 0.095 * s), W * 0.07 * s, H * 0.06 * s, 6, '#cfeef5')
        for (const q of [-1, 1]) drawDisc(g, W * (u + q * 0.045 * s), H * (v + 0.045 * s), H * 0.025 * s, INK)
      }
      drawText(g, 'all quiet', W * 0.94, H * 0.88, H * 0.07, CREAM, 'right', '700')
    },
  ]
  P.forEach((d, i) =>
    board({
      key: 'base' + i,
      level,
      x: -61.5,
      y,
      z: 23.6,
      ang: 0,
      p: {x: -1.7 + i * 1.7, y: 1.36, w: 0.92, h: 0.54, z: 0.07},
      bg: '#132238',
      px: 300,
      draw: d,
    }),
  )
}

// The street side of the receiving counters: deep bins in the kick, and over each a big stamp sheet of where things came from.
export function buildReceivingCounterBacks({level = '0', y = 0}) {
  const D = [['Where today came from', -60.1], ['Open it like a present', -55.5]]
  D.forEach(([t, x], k) => {
    fit(
      'recv|back' + k,
      b0 =>
        b0.at(
          0,
          0,
          0,
          0,
          b => {
            b.box(4.36, 0.14, 0.05, 0, 0.1, -0.02, {c: INK})
            b.box(4.5, 0.07, 0.06, 0, 0.94, -0.12, {c: POP})
            for (let i = 0; i < 4; i++) {
              const u = -1.62 + i * 1.08
              b.box(1.0, 0.68, 0.05, u, 0.55, -0.02, {c: [[TEAL, TEAL2], ['#a8492a', ORANGE], ['#5a3f86', VIOLET], [NAVY, '#4c7aa0']][i]})
              b.box(0.72, 0.34, 0.03, u, 0.6, -0.05, {c: INK})
              for (let j = 0; j < 4; j++) {
                const c = SET[(i * 2 + j) % 6]
                if ((i + j) % 3) b.ball(0.11, u - 0.27 + j * 0.18, 0.56 + 0.03 * (j % 2), -0.06, {c, gem: 1})
                else b.cyl(0.075, 0.2, u - 0.27 + j * 0.18, 0.6, -0.07, {c: [CREAM, '#c98f55'][j % 2], n: 8})
              }
              b.box(0.74, 0.07, 0.07, u, 0.42, -0.07, {c: POP})
              b.box(0.26, 0.09, 0.012, u, 0.29, -0.053, {c: CREAM})
            }
            // along the counter: rolls on a rail, a stamp pad, a stack of trays, a bell
            b.cyl(0.02, 1.5, -1.2, 1.36, 0.75, {c: STEEL, rz: PI / 2, n: 5})
            for (const [u, c] of [[-1.7, '#c98f55'], [-1.25, PINK], [-0.8, '#9fd8e0']]) {
              b.cyl(0.13, 0.36, u, 1.36, 0.75, {c, rz: PI / 2, n: 9})
              b.box(0.34, 0.25, 0.012, u, 1.2, 0.64, {c})
            }
            for (const u of [-2.0, -0.45]) b.box(0.05, 0.36, 0.1, u, 1.22, 0.75, {c: NAVY})
            for (let i = 0; i < 4; i++) b.box(0.5, 0.05, 0.36, 0.5 + 0.02 * (i % 2), 1.08 + i * 0.06, 0.6, {c: SET[(i + 1) % 6]})
            b.lathe([[0.1, 0], [0.09, 0.05], [0.02, 0.09]], 1.15, 1.055, 0.4, {c: POP, n: 9})
            b.box(0.26, 0.03, 0.2, 1.6, 1.07, 0.45, {c: INK})
            b.box(0.2, 0.02, 0.14, 1.6, 1.09, 0.45, {c: PINK})
            b.box(4.36, 1.72, 0.04, 0, 1.99, 1.46, {c: ['#c98f55', '#e0a868']})
            b.box(4.42, 0.07, 0.09, 0, 2.86, 1.42, {c: ORANGE})
            b.box(4.42, 0.07, 0.09, 0, 1.12, 1.42, {c: ORANGE})
          },
          [k ? 0.88 : 1, 1, 1],
        ),
      'crew',
      level,
      x,
      y,
      61.06,
      0,
      false,
    )
    board({
      key: 'recvback' + k,
      level,
      x,
      y,
      z: 61.06,
      ang: 0,
      p: {x: 0, y: 1.99, w: k ? 3.7 : 4.2, h: 1.6, z: 1.43},
      bg: k ? '#1c4f58' : '#5a3a6e',
      px: 210,
      draw: (g, W, H) => {
        drawText(g, t, W * 0.03, H * 0.12, H * 0.13, CREAM)
        if (!k) {
          const C = [
            ['Far Harbor', SKY],
            ['The Moss Moon', GREEN],
            ['Under the Hill', ORANGE],
            ['Cloud Nine and a Half', VIOLET],
            ['Next door', PINK],
            ['We are not sure', POP],
            ['Somewhere warm', '#ff9a7a'],
            ['Tuk’s aunt', TEAL2],
          ]
          C.forEach(([n, c], i) => {
            const x = W * (0.13 + (i % 4) * 0.247),
              v = H * (0.4 + ((i / 4) | 0) * 0.38),
              w = W * 0.215,
              h = H * 0.33
            g.save()
            g.translate(x, v)
            g.rotate((rnd(i * 3) - 0.5) * 0.08)
            g.fillStyle = CREAM
            g.fillRect(-w / 2, -h / 2, w, h)
            g.fillStyle = '#5a3a6e'
            for (let j = 0; j < 11; j++) for (const s of [-1, 1]) drawDisc(g, -w / 2 + (w * j) / 10, (s * h) / 2, h * 0.035, '#5a3a6e')
            for (let j = 0; j < 7; j++) for (const s of [-1, 1]) drawDisc(g, (s * w) / 2, -h / 2 + (h * j) / 6, h * 0.035, '#5a3a6e')
            g.fillStyle = mix(c, '#ffffff', 0.25)
            g.fillRect(-w * 0.42, -h * 0.38, w * 0.84, h * 0.56)
            g.save()
            g.beginPath()
            g.rect(-w * 0.42, -h * 0.38, w * 0.84, h * 0.56)
            g.clip()
            if (i % 3 === 0) {
              for (let j = 0; j < 3; j++) {
                g.fillStyle = mix(c, INK, 0.2 + 0.15 * j)
                g.beginPath()
                g.moveTo(-w * 0.5, h * 0.2)
                for (let q = 0; q <= 6; q++) g.lineTo(-w * 0.5 + (w * q) / 6, h * (-0.12 + j * 0.1 + 0.06 * (q % 2)))
                g.lineTo(w * 0.5, h * 0.2)
                g.fill()
              }
              drawDisc(g, w * 0.2, -h * 0.2, h * 0.08, CREAM)
            } else if (i % 3 === 1) {
              drawDisc(g, 0, -h * 0.08, h * 0.2, mix(c, INK, 0.3))
              g.strokeStyle = CREAM
              g.lineWidth = h * 0.03
              g.beginPath()
              g.ellipse(0, -h * 0.08, h * 0.34, h * 0.09, -0.3, 0, tau)
              g.stroke()
            } else crewFace(g, 0, -h * 0.06, h * 0.26, i * 3, 'rgba(0,0,0,0)')
            g.restore()
            drawText(g, n, 0, h * 0.31, h * 0.13, INK, 'center')
            g.strokeStyle = 'rgba(168,38,28,.55)'
            g.lineWidth = h * 0.02
            g.beginPath()
            g.arc(w * 0.32, h * 0.16, h * 0.16, 0, tau)
            g.stroke()
            g.restore()
          })
        } else {
          const N = ['Say hello', 'Cut the tape, not the toy', 'Count noses', 'Plump the soft ones', 'Flatten the box']
          N.forEach((n, i) => {
            const x = W * (0.105 + i * 0.198),
              v = H * 0.53,
              r = H * 0.21
            drawDisc(g, x, v, r, SET[(i + 1) % 6])
            drawDisc(g, x, v, r * 0.86, CREAM)
            drawText(g, String(i + 1), x - r * 0.98, v - r * 0.86, H * 0.13, POP, 'center')
            if (i === 0) crewFace(g, x, v, r * 0.55, 4, 'rgba(0,0,0,0)')
            else if (i === 1) {
              rr(g, x - r * 0.5, v - r * 0.3, r, r * 0.7, 4, '#c98f55')
              line(g, [[x - r * 0.5, v - r * 0.05], [x + r * 0.5, v - r * 0.05]], r * 0.12, PINK)
              line(g, [[x + r * 0.1, v - r * 0.05], [x + r * 0.55, v - r * 0.55]], r * 0.09, INK)
            } else if (i === 2) for (let j = 0; j < 3; j++) crewFace(g, x + (j - 1) * r * 0.5, v, r * 0.3, j * 4 + 1, 'rgba(0,0,0,0)')
            else if (i === 3) {
              g.fillStyle = VIOLET
              g.beginPath()
              for (let q = 0; q <= 24; q++) {
                const a = (q * tau) / 24,
                  e = r * (0.4 + 0.05 * Math.sin(a * 4))
                g.lineTo(x + e * Math.cos(a) * 1.15, v + e * Math.sin(a) * 0.9)
              }
              g.fill()
              line(g, [[x - r * 0.12, v], [x + r * 0.12, v]], r * 0.06, CREAM)
              for (const s of [-1, 1])
                line(g, [[x + s * r * 0.72, v - r * 0.1], [x + s * r * 0.5, v + r * 0.05]], r * 0.08, INK)
            } else {
              g.fillStyle = '#c98f55'
              g.beginPath()
              g.moveTo(x - r * 0.65, v + r * 0.12)
              g.lineTo(x - r * 0.35, v - r * 0.2)
              g.lineTo(x + r * 0.65, v - r * 0.2)
              g.lineTo(x + r * 0.35, v + r * 0.12)
              g.fill()
              line(g, [[x, v - r * 0.75], [x, v - r * 0.32]], r * 0.1, INK)
              line(g, [[x - r * 0.14, v - r * 0.45], [x, v - r * 0.3], [x + r * 0.14, v - r * 0.45]], r * 0.1, INK)
            }
            {
              const w = n.split(' '),
                q = n.length > 12 ? Math.ceil(w.length / 2) : 9
              drawText(g, w.slice(0, q).join(' '), x, H * 0.82, H * 0.066, CREAM, 'center')
              drawText(g, w.slice(q).join(' '), x, H * 0.9, H * 0.066, CREAM, 'center')
            }
          })
        }
      },
    })
  })
}

// Floor one: both sides of the folding screens, the wash-room wall, the ends of the reading nooks.
export function buildScreenBacks({level = '1', y = 0}) {
  for (const [i, [x, z]] of [[-46.2, 33.2], [-45.6, 33.55], [-45.0, 33.2]].entries())
    fit(
      'scr|' + i,
      b => {
        for (const s of [0, PI])
          b.at(0, 0, 0, s, () => {
            const c = [['#ffb0c4', '#a8446a'], ['#4cd6c5', '#5a2a6e'], ['#ffd08a', '#a8446a']][i]
            b.box(0.5, 1.66, 0.02, 0, 1.0, -0.035, {c: c[1]})
            for (let r = 0; r < 5; r++)
              for (let k = 0; k < 2; k++) {
                const u = -0.125 + k * 0.25,
                  h = 0.36 + r * 0.32
                b.slab([[0, -0.14], [0.1, 0], [0, 0.14], [-0.1, 0]], 0.012, u, h, -0.05, {c: (r + k) % 2 ? c[0] : CREAM})
                b.ball(0.022, u, h, -0.065, {c: '#e2b45c', gem: 1})
              }
          })
        // a scarf and a feather thing thrown over the top
        if (i !== 1) {
          b.box(0.26, 0.05, 0.13, -0.06, 1.99, 0, {c: SET[i]})
          for (const s of [-1, 1]) b.box(0.26, 0.44 - 0.1 * (s > 0), 0.015, -0.06, 1.78, s * 0.07, {c: [mix(SET[i], INK, 0.25), SET[i]]})
        } else for (let k = 0; k < 6; k++) b.ball(0.07, -0.24 + k * 0.095, 2.0 + 0.03 * (k % 2), 0, {c: k % 2 ? PINK : '#ffd0dc', gem: 1})
      },
      'crew',
      level,
      x,
      y,
      z,
      i % 2 ? -0.5 : 0.5,
      false,
    )
}
// a soap creature: three eyes to the room, two foam feelers
const bobbler = (b, u, y, z, c) => {
  b.ball(0.09, u, y + 0.075, z, {c, detail: 0, s: [1.05, 0.85, 1]})
  for (const k of [-1, 0, 1]) {
    b.ball(0.024, u + k * 0.045, y + 0.095 + (k ? 0 : 0.02), z - 0.075, {c: CREAM, detail: 0})
    b.ball(0.011, u + k * 0.045, y + 0.095 + (k ? 0 : 0.02), z - 0.096, {c: INK, detail: 0})
  }
  for (const k of [-1, 1]) {
    b.bar([[u + k * 0.03, y + 0.14, z], [u + k * 0.06, y + 0.2, z]], 0.007, {c: INK, n: 3})
    b.ball(0.022, u + k * 0.06, y + 0.21, z, {c: CREAM, gem: 1})
  }
}

export function buildWashWall({level = '1', y = 0}) {
  const X = -46.1
  fit(
    'wash|wall',
    b => {
      b.box(7.7, 0.5, 0.05, 0, 0.3, 0, {c: ['#1c5b62', TEAL2]})
      b.box(7.76, 0.07, 0.09, 0, 0.58, -0.02, {c: CREAM})
      b.box(7.7, 0.1, 0.1, 0, 2.62, -0.03, {c: ORANGE})
      // towels on pegs, no two alike, a shelf of soap bobblers with three eyes, a hanging fern
      b.box(3.0, 0.08, 0.05, -2.2, 1.62, -0.03, {c: [WOOD2, WOOD]})
      for (let i = 0; i < 8; i++) {
        const u = -3.5 + i * 0.37,
          c = SET[(i * 5) % 6]
        b.cyl(0.016, 0.1, u, 1.62, -0.09, {c: '#e2b45c', rx: PI / 2, n: 4})
        b.box(0.26, 0.62 + 0.12 * (i % 3), 0.05, u, 1.28 - 0.06 * (i % 3), -0.09, {c: [mix(c, INK, 0.18), c]})
        b.box(0.262, 0.06, 0.054, u, 1.08 - 0.08 * (i % 3), -0.09, {c: CREAM})
      }
      b.box(2.3, 0.05, 0.24, 2.6, 1.02, -0.13, {c: [WOOD2, WOOD]})
      for (let i = 0; i < 6; i++) {
        const u = 1.65 + i * 0.38,
          c = SET[(i + 3) % 6]
        i % 2
          ? b.lathe([[0.06, 0], [0.07, 0.14], [0.03, 0.18], [0.03, 0.23]], u, 1.045, -0.14, {c, n: 7})
          : bobbler(b, u, 1.045, -0.14, c)
      }
      for (const u of [-0.2, 0.75]) {
        b.bar([[u, 2.6, -0.12], [u, 2.3, -0.14]], 0.008, {c: INK, n: 3})
        pot(b, u, 2.08, -0.16, 1.1, ['#c4633f', '#ee8a55'], u > 0 ? 2 : 5)
      }
    },
    'crew',
    level,
    X,
    y,
    19.96,
    0,
    false,
  )
  board({
    key: 'washwall',
    level,
    x: X,
    y,
    z: 19.96,
    ang: 0,
    p: {x: 0, y: 2.12, w: 7.6, h: 0.88, z: 0.02},
    bg: '#2f8f92',
    px: 150,
    draw: (g, W, H) => {
      // a tide of everyone who ever washed here
      for (let r = 0; r < 3; r++) {
        g.fillStyle = ['#3fb0ac', '#287d88', '#1c5b6c'][r]
        g.beginPath()
        g.moveTo(0, H)
        for (let x = 0; x <= W; x += 6) g.lineTo(x, H * (0.45 + r * 0.17) + H * 0.07 * sin(x * 0.022 + r * 2))
        g.lineTo(W, H)
        g.fill()
      }
      for (let i = 0; i < 15; i++) {
        const u = W * (0.03 + i * 0.067),
          r = i % 3,
          v = H * (0.42 + r * 0.17) + H * 0.07 * sin(u * 0.022 + r * 2)
        crewFace(g, u, v, H * 0.15, i * 5 + 1, 'rgba(0,0,0,0)')
        for (let j = 0; j < 3; j++)
          drawDisc(g, u + (j - 1) * H * 0.09, v - H * 0.13 - (j === 1 ? H * 0.03 : 0), H * 0.045, 'rgba(255,255,255,.9)')
      }
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = 'rgba(255,255,255,.55)'
        g.lineWidth = 2
        g.beginPath()
        g.arc(W * rnd(i * 3), H * (0.08 + 0.3 * rnd(i + 9)), H * (0.02 + 0.045 * rnd(i * 7)), 0, tau)
        g.stroke()
      }
      drawText(g, 'Warm water, all day', W * 0.985, H * 0.14, H * 0.15, CREAM, 'right')
    },
  })
}

// The shower room itself: the screen inside the door, the drawn curtain, and what people leave on the bench.
export function buildShowerDressing({level = '1', y = 0}) {
  buildCurtains({level, y})
  // a printed cloth: every fold shows its own strip of the picture. top(x) and foot(x) bound the colour.
  const strip = (b, x0, x1, foot, top, z, c) => {
    if (Math.max(top(x0) - foot(x0), top(x1) - foot(x1)) < 0.015) return
    const a = [[x0, foot(x0)], [x1, foot(x1)], [x1, Math.max(foot(x1) + 0.002, top(x1))], [x0, Math.max(foot(x0) + 0.002, top(x0))]]
    b.slab(a, 0.004, 0, 0, z, {c})
  }
  fit(
    'shower|screen',
    b => {
      for (const s of [0, PI])
        b.at(0, 0, 0, s, () => {
          const C = s ? ['#5a3f8e', '#a96fc0', '#ffb0c4'] : ['#1f6a6f', '#3fa6a4', '#a4e4d6']
          for (let r = 0; r < 3; r++) {
            const n = 14,
              h = [1.02, 0.74, 0.44][r],
              P = [[-0.58, 0.16]]
            for (let i = 0; i <= n; i++) {
              const u = -0.58 + (1.16 * i) / n
              P.push([u, 0.16 + h * 0.86 + 0.06 * sin(u * 7 + r * 2.1 + s)])
            }
            P.push([0.58, 0.16])
            b.slab(P.reverse(), 0.012, 0, 0, -0.034 - 0.013 * r, {c: C[r]})
          }
          for (const [u, v, c, k] of [[-0.28, 0.93, s ? POP : PINK, 0], [0.26, 0.66, s ? TEAL2 : VIOLET, 1], [-0.12, 0.42, ORANGE, 2]])
            bobbler(b, u, v, -0.07 - 0.012 * k, c)
          for (let i = 0; i < 11; i++)
            b.ball(0.014 + 0.026 * rnd(i * 3 + s), -0.5 + 1.0 * rnd(i + s * 2), 1.12 + 0.5 * rnd(i * 7 + 1), -0.036, {
              c: i % 3 ? CREAM : C[2],
              detail: 1,
              s: [1, 1, 0.4],
            })
        })
      // one towel over the top, both ends hanging
      b.box(0.36, 0.035, 0.12, 0.24, 1.775, 0, {c: '#ffd9a0'})
      for (const [z, h] of [[-0.062, 0.5], [0.062, 0.36]]) {
        b.box(0.36, h, 0.014, 0.24, 1.775 - h / 2, z, {c: ['#ff9a52', '#ffd9a0']})
        for (const q of [0.06, 0.11]) b.box(0.362, 0.022, 0.017, 0.24, 1.775 - h + q, z, {c: '#a8446a'})
      }
    },
    'crew',
    level,
    -49.525,
    y,
    25.1,
    PI / 2,
    false,
  )
  fit(
    'shower|curtain',
    b => {
      const n = 11,
        w = 1.55 / n,
        W = u => 0.42 + 0.05 * sin(u * 9),
        cy = 0.92
      for (let i = 0; i < n; i++) {
        const x0 = -0.775 + i * w,
          x1 = x0 + w,
          z = -0.03 - 0.03 * (i % 2),
          flat = k => () => k,
          disc_ = R => x => cy + Math.sqrt(Math.max(0, R * R - x * x)),
          low = R => x => Math.max(W(x), cy - Math.sqrt(Math.max(0, R * R - x * x)))
        b.box(w + 0.012, 1.76, 0.022, x0 + w / 2, 1.1, z, {c: i % 2 ? ['#e8704e', '#ffa27c'] : ['#d65f43', '#f58d68']})
        const f = z - 0.014
        strip(b, x0, x1, low(0.56), disc_(0.56), f, '#ffc75c')
        strip(b, x0, x1, low(0.4), disc_(0.4), f - 0.003, i % 2 ? '#fff0c0' : '#ffe39a')
        strip(b, x0, x1, flat(0.24), W, f - 0.006, i % 2 ? '#3fb0ac' : '#2f9793')
        strip(b, x0, x1, flat(0.24), x => 0.31 + 0.03 * sin(x * 9 + 2), f - 0.009, i % 2 ? '#1f7a80' : '#1a686f')
        b.box(w + 0.014, 0.05, 0.026, x0 + w / 2, 0.25, z, {c: CREAM})
      }
      // three sleepy eyes on the sun
      for (const [u, v] of [[-0.17, 1.02], [0.17, 1.02], [0, 1.16]])
        b.bar([[u - 0.055, v, -0.092], [u, v - 0.035, -0.096], [u + 0.055, v, -0.092]], 0.011, {c: '#8a3a4a', n: 4, seg: 4})
      // three slippers for three feet
      for (const [u, z, a] of [[-0.44, -0.3, 0.12], [-0.27, -0.34, -0.05], [-0.1, -0.29, 0.2]])
        b.at(u, 0.0, z, a, () => {
          b.box(0.1, 0.03, 0.25, 0, 0.02, 0, {c: '#5a2a6e'})
          b.box(0.096, 0.012, 0.24, 0, 0.04, 0, {c: '#ffb0c4'})
          b.lathe([[0.056, 0], [0.05, 0.045], [0.001, 0.062]], 0, 0.036, -0.055, {c: PINK, n: 8})
        })
    },
    'crew',
    level,
    -46.775,
    y,
    27.5,
    0,
    false,
  )
  fit(
    'shower|bench',
    b => {
      // folded towels, a basket of soaps, a wet duck of no known planet
      for (let i = 0; i < 5; i++)
        b.box(0.44 - 0.02 * (i % 2), 0.065, 0.3, -1.2 + 0.01 * (i % 3), 0.49 + i * 0.068, 0, {
          c: [mix(SET[(i * 2 + 1) % 6], INK, 0.12), SET[(i * 2 + 1) % 6]],
          bevel: 0.02,
        })
      b.lathe([[0.13, 0], [0.17, 0.16], [0.18, 0.17], [0.155, 0.17], [0.12, 0.03]], 0.1, 0.46, 0, {c: [WOOD2, WOOD], n: 10})
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5
        b.lathe([[0.035, 0], [0.04, 0.13], [0.016, 0.16], [0.016, 0.2]], 0.1 + 0.08 * cos(a), 0.5, 0.08 * sin(a), {c: SET[i], n: 6})
      }
      bobbler(b, 0.75, 0.455, -0.05, POP)
      b.ball(0.05, 1.15, 0.49, 0.02, {c: TEAL2, detail: 1})
      b.box(0.16, 0.05, 0.1, 1.36, 0.48, -0.03, {c: '#ffd9f0', bevel: 0.02})
    },
    'crew',
    level,
    -45.8,
    y,
    25.15,
    0,
    false,
  )
}

export function buildNookBacks({level = '1', y = 0, at = []}) {
  at.forEach(([x, z], k) =>
    fit(
      'nook|back' + (k % 2),
      b => {
        b.box(1.84, 1.46, 0.03, 0, 1.34, 0, {c: k % 2 ? ['#2a5a58', '#4c9a8c'] : ['#5a3a6e', '#8a6ab0']})
        b.box(1.94, 0.07, 0.08, 0, 2.1, -0.01, {c: [WOOD2, WOOD]})
        b.box(1.94, 0.07, 0.08, 0, 0.6, -0.01, {c: [WOOD2, WOOD]})
        // pressed leaves, a postcard line, and a reading lamp for whoever sits on this side
        for (let i = 0; i < 6; i++) {
          const u = -0.72 + i * 0.29,
            h = 1.62 + 0.14 * (i % 2)
          b.slab([[0, -0.17], [0.1, 0], [0, 0.2], [-0.1, 0]], 0.012, u, h, -0.03, {c: LEAF[(i + k) % 5], rz: ((i % 3) - 1) * 0.4})
          b.box(0.012, 0.34, 0.014, u, h, -0.04, {c: CREAM, rz: ((i % 3) - 1) * 0.4})
        }
        b.bar([[-0.85, 1.32, -0.04], [0, 1.24, -0.05], [0.85, 1.32, -0.04]], 0.007, {c: CREAM, n: 3})
        for (let i = 0; i < 5; i++) {
          b.box(0.24, 0.18, 0.012, -0.66 + i * 0.33, 1.14 + 0.02 * Math.abs(i - 2), -0.05, {
            c: SET[(i + k) % 6],
            rz: ((i % 2) - 0.5) * 0.12,
          })
          b.box(0.13, 0.07, 0.014, -0.66 + i * 0.33, 1.14 + 0.02 * Math.abs(i - 2), -0.055, {c: CREAM, rz: ((i % 2) - 0.5) * 0.12})
        }
        b.box(1.7, 0.05, 0.16, 0, 0.78, -0.08, {c: [WOOD2, WOOD]})
        for (let i = 0; i < 9; i++)
          b.box(0.055, 0.2 + 0.05 * rnd(i + k), 0.13, -0.6 + i * 0.062, 0.9 + 0.025 * rnd(i + k), -0.08, {c: SET[(i * 2 + k) % 6]})
        mug(b, 0.35, 0.805, -0.08, POP)
        b.lathe([[0.07, 0], [0.06, 0.1], [0.001, 0.16]], 0.62, 0.805, -0.08, {c: ORANGE, n: 7})
      },
      'crew',
      level,
      x,
      y,
      z,
      0,
      false,
    ),
  )
}

// Underway, one big picture for each street. Canvas boards in a plain timber frame, hung where the wall is empty.
const frame = (key, level, x, y, z, ang, w, h, v, c) =>
  fit(
    'mural|' + key,
    b => {
      for (const s of [-1, 1]) {
        b.box(w + 0.16, 0.08, 0.08, 0, v + s * (h / 2 + 0.04), -0.03, {c})
        b.box(0.08, h + 0.16, 0.08, s * (w / 2 + 0.04), v, -0.03, {c})
      }
      for (const u of [-0.3, 0.3]) {
        b.box(0.5, 0.07, 0.12, u * w, v + h / 2 + 0.16, -0.22, {c: INK})
        b.box(0.44, 0.03, 0.08, u * w, v + h / 2 + 0.12, -0.22, {c: WARM, glow: true})
        b.bar([[u * w, v + h / 2 + 0.16, -0.2], [u * w, v + h / 2 + 0.05, -0.02]], 0.014, {c: INK, n: 3})
      }
    },
    'under',
    level,
    x,
    y,
    z,
    ang,
    false,
  )
const cart = (g, x, y, s, c) => {
  rr(g, x - s, y - s * 0.62, s * 2, s * 0.5, s * 0.1, c)
  rr(g, x + s * 0.45, y - s * 1.15, s * 0.5, s * 0.6, s * 0.1, mix(c, '#ffffff', 0.3))
  for (const q of [-0.6, 0.6]) {
    drawDisc(g, x + q * s, y, s * 0.22, INK)
    drawDisc(g, x + q * s, y, s * 0.09, CREAM)
  }
  drawDisc(g, x + s * 0.98, y - s * 0.38, s * 0.1, WARM)
}
const PIC = {
  // Seed Street: the building over your head, cut open like a doll's house
  house(g, W, H) {
    const q = g.createLinearGradient(0, 0, 0, H)
    q.addColorStop(0, '#8a6ad0')
    q.addColorStop(0.6, '#ffb0a0')
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
    drawDisc(g, W * 0.93, H * 0.2, H * 0.12, '#fff0b0')
    drawText(g, 'What is over your head right now', W * 0.02, H * 0.075, H * 0.085, CREAM)
    const L = [
        ['Attic', 0.17, ['#4a2a58', '#6e3f7a']],
        ['Big shops', 0.41, ['#b8503a', '#d9785a']],
        ['Street', 0.65, ['#1f7a78', '#3fa8a0']],
      ],
      x0 = W * 0.13,
      ww = W * 0.76
    g.fillStyle = '#3a2350'
    g.beginPath()
    g.moveTo(x0 - W * 0.015, H * 0.19)
    g.lineTo(x0 + ww * 0.5, H * 0.1)
    g.lineTo(x0 + ww + W * 0.015, H * 0.19)
    g.fill()
    L.forEach(([n, v, c], r) => {
      const h = H * 0.225,
        y = H * v
      g.fillStyle = '#3a2350'
      g.fillRect(x0 - W * 0.008, y, ww + W * 0.016, h + H * 0.015)
      for (let i = 0; i < 5; i++) {
        const u = x0 + (ww * i) / 5 + W * 0.004,
          w = ww / 5 - W * 0.008
        g.fillStyle = c[i % 2]
        g.fillRect(u, y + H * 0.012, w, h - H * 0.012)
        g.fillStyle = 'rgba(255,228,166,.5)'
        g.beginPath()
        g.moveTo(u + w * 0.5, y + H * 0.012)
        g.lineTo(u + w * 0.85, y + h)
        g.lineTo(u + w * 0.15, y + h)
        g.fill()
        const b = y + h,
          k = r * 5 + i
        if (k % 5 === 0) {
          for (let j = 0; j < 3; j++) {
            g.fillStyle = WOOD2
            g.fillRect(u + w * 0.1, b - h * (0.25 + j * 0.25), w * 0.8, h * 0.03)
            for (let m = 0; m < 6; m++) {
              g.fillStyle = SET[(m + j) % 6]
              g.fillRect(u + w * (0.12 + m * 0.13), b - h * (0.25 + j * 0.25) - h * 0.14, w * 0.09, h * 0.14)
            }
          }
        } else if (k % 5 === 1) {
          drawDisc(g, u + w * 0.5, b - h * 0.45, h * 0.3, POP)
          drawDisc(g, u + w * 0.5, b - h * 0.45, h * 0.22, c[i % 2])
          for (let m = 0; m < 8; m++)
            line(
              g,
              [[u + w * 0.5, b - h * 0.45], [u + w * 0.5 + h * 0.28 * cos((m * tau) / 8), b - h * 0.45 + h * 0.28 * sin((m * tau) / 8)]],
              h * 0.025,
              POP,
            )
          crewFace(g, u + w * 0.85, b - h * 0.17, h * 0.16, k, 'rgba(0,0,0,0)')
        } else if (k % 5 === 2) {
          crewFace(g, u + w * 0.3, b - h * 0.2, h * 0.2, k, 'rgba(0,0,0,0)')
          crewFace(g, u + w * 0.68, b - h * 0.16, h * 0.16, k + 3, 'rgba(0,0,0,0)')
          line(g, [[u, y + h * 0.2], [u + w * 0.5, y + h * 0.32], [u + w, y + h * 0.2]], 2, CREAM)
          for (let m = 0; m < 5; m++) drawDisc(g, u + w * (0.1 + m * 0.2), y + h * (0.24 + 0.06 * (m % 4 ? 1 : 0)), h * 0.03, WARM)
        } else if (k % 5 === 3) {
          g.fillStyle = GREEN
          for (let m = 0; m < 4; m++) {
            g.beginPath()
            g.moveTo(u + w * (0.1 + m * 0.22), b)
            g.lineTo(u + w * (0.2 + m * 0.22), b - h * (0.5 + 0.2 * (m % 2)))
            g.lineTo(u + w * (0.32 + m * 0.22), b)
            g.fill()
          }
          drawDisc(g, u + w * 0.5, b - h * 0.12, h * 0.09, PINK)
        } else {
          cart(g, u + w * 0.42, b - h * 0.06, h * 0.2, SET[k % 6])
          crewFace(g, u + w * 0.82, b - h * 0.2, h * 0.2, k, 'rgba(0,0,0,0)')
        }
      }
      drawText(g, n, x0 - W * 0.015, y + h * 0.55, H * 0.06, CREAM, 'right')
    })
    // and us, under the pavement
    g.fillStyle = '#2a1a3a'
    g.fillRect(0, H * 0.895, W, H * 0.105)
    for (let i = 0; i < 9; i++)
      i % 3 === 1
        ? cart(g, W * (0.08 + i * 0.105), H * 0.985, H * 0.035, SET[i % 6])
        : crewFace(g, W * (0.08 + i * 0.105), H * 0.955, H * 0.04, i * 3, 'rgba(0,0,0,0)')
    drawText(g, 'Us', W * 0.985, H * 0.945, H * 0.07, POP, 'right')
    line(g, [[W * 0.955, H * 0.88], [W * 0.94, H * 0.82]], 4, CREAM)
  },
  // Dock end: the oddest orders ever picked
  odd(g, W, H) {
    drawText(g, 'Oddest orders ever picked', W * 0.02, H * 0.1, H * 0.115, POP)
    const O = [
      ['One left sock.', 'Then the right one, a year later.'],
      ['A hat for a hill', 'It came back. Too small.'],
      ['400 rubber moons', 'Next day: one rubber sun.'],
      ['Something round', 'We sent eleven things.'],
      ['The box, no toy', 'Best day of its life.'],
    ]
    O.forEach(([a, b], i) => {
      const u = W * (0.108 + i * 0.196),
        r = H * 0.225,
        v = H * 0.45,
        c = SET[i]
      g.save()
      g.translate(u, v)
      g.rotate((rnd(i + 3) - 0.5) * 0.05)
      rr(g, -r * 1.12, -r * 1.12, r * 2.24, r * 2.24, 8, '#e2b45c')
      rr(g, -r, -r, 2 * r, 2 * r, 4, mix(c, '#ffffff', 0.45))
      if (i === 0) {
        for (const s of [-1, 1]) {
          g.save()
          g.scale(s, 1)
          g.fillStyle = s > 0 ? c : 'rgba(28,24,38,.22)'
          g.beginPath()
          g.moveTo(r * 0.15, -r * 0.6)
          g.lineTo(r * 0.5, -r * 0.6)
          g.lineTo(r * 0.5, r * 0.1)
          g.quadraticCurveTo(r * 0.95, r * 0.2, r * 0.8, r * 0.5)
          g.lineTo(r * 0.3, r * 0.5)
          g.quadraticCurveTo(r * 0.1, r * 0.3, r * 0.15, -r * 0.6)
          g.fill()
          g.restore()
        }
      } else if (i === 1) {
        g.fillStyle = '#5a8f5a'
        g.beginPath()
        g.moveTo(-r, r)
        g.quadraticCurveTo(0, -r * 0.9, r, r)
        g.fill()
        rr(g, -r * 0.16, -r * 0.38, r * 0.32, r * 0.28, 3, INK)
        rr(g, -r * 0.3, -r * 0.14, r * 0.6, r * 0.07, 3, INK)
        for (const s of [-1, 1]) drawDisc(g, s * r * 0.16, r * 0.3, r * 0.06, INK)
      } else if (i === 2)
        for (let j = 0; j < 16; j++) {
          const x = ((j % 4) - 1.5) * r * 0.46,
            y = (((j / 4) | 0) - 1.5) * r * 0.44,
            k = SET[j % 6]
          g.fillStyle = k
          g.beginPath()
          g.ellipse(x, y, r * 0.17, r * 0.09, 0, 0, tau)
          g.fill()
          g.beginPath()
          g.moveTo(x - r * 0.13, y)
          g.lineTo(x - r * 0.24, y - r * 0.08)
          g.lineTo(x - r * 0.24, y + r * 0.08)
          g.fill()
          drawDisc(g, x + r * 0.09, y - r * 0.02, r * 0.018, INK)
        }
      else if (i === 3)
        for (let j = 0; j < 11; j++) {
          const t = j * 2.4,
            q = r * 0.2 * Math.sqrt(j)
          drawDisc(g, q * cos(t), q * sin(t), r * (0.13 + 0.05 * (j % 3)), SET[j % 6])
        }
      else {
        rr(g, -r * 0.55, -r * 0.25, r * 1.1, r * 0.85, 3, '#c98f55')
        line(g, [[-r * 0.55, -r * 0.25], [-r * 0.8, -r * 0.55]], r * 0.07, '#a8703f')
        line(g, [[r * 0.55, -r * 0.25], [r * 0.8, -r * 0.55]], r * 0.07, '#a8703f')
        crewFace(g, 0, -r * 0.12, r * 0.36, 9, 'rgba(0,0,0,0)')
      }
      g.restore()
      drawText(g, a, u, H * 0.79, H * 0.072, CREAM, 'center')
      drawText(g, b, u, H * 0.88, H * 0.046, '#bfe8d8', 'center', '700')
    })
  },
  // Spine Street: how the fleet grew up
  fleet(g, W, H) {
    drawText(g, 'How the little trains grew', W * 0.02, H * 0.1, H * 0.11, CREAM)
    const F = [
      ['Spring 1', 'one wheel, brave'],
      ['Spring 3', 'learned to steer'],
      ['Spring 5', 'found a friend'],
      ['Spring 8', 'ate too much'],
      ['Now', 'sings on bends'],
    ]
    line(g, [[W * 0.03, H * 0.8], [W * 0.97, H * 0.8]], 5, POP)
    for (let i = 0; i <= 30; i++)
      line(g, [[W * (0.03 + i * 0.0313), H * 0.8], [W * (0.03 + i * 0.0313), H * (i % 5 ? 0.77 : 0.74)]], 3, POP)
    F.forEach(([a, b], i) => {
      const u = W * (0.1 + i * 0.19),
        s = H * (0.07 + 0.028 * i)
      line(g, [[u - s * 1.4, H * 0.8], [u - s * 1.4, H * 0.74 - s * 1.35]], 2, 'rgba(255,244,218,.5)')
      if (i > 1) for (let j = 1; j < i - 0; j++) j < 3 && rr(g, u - s * (1.15 + j * 0.0), H * 0.735 - s * 0.6, s * 2, s * 0.55, 6, SET[i])
      cart(g, u, H * 0.735, s, SET[(i + 1) % 6])
      drawDisc(g, u + s * 0.62, H * 0.735 - s * 0.92, s * 0.13, CREAM)
      drawDisc(g, u + s * 0.84, H * 0.735 - s * 0.92, s * 0.13, CREAM)
      drawDisc(g, u + s * 0.65, H * 0.735 - s * 0.9, s * 0.06, INK)
      drawDisc(g, u + s * 0.87, H * 0.735 - s * 0.9, s * 0.06, INK)
      drawText(g, a, u, H * 0.875, H * 0.07, CREAM, 'center')
      drawText(g, b, u, H * 0.95, H * 0.05, '#a9c4ff', 'center', '700')
    })
  },
  // Works Street: retired signs, still doing their best
  signs(g, W, H) {
    const S = [
      ['Turn left, then guess', 0.13, 0.27, 0.23, 0.24, ORANGE, INK, -0.03],
      ['Slow: toys crossing', 0.37, 0.24, 0.2, 0.22, POP, INK, 0.04],
      ['This is not a door', 0.6, 0.3, 0.21, 0.2, PINK, INK, -0.02],
      ['Goo day', 0.85, 0.25, 0.2, 0.26, GREEN, INK, 0.03],
      ['Closed for cake', 0.14, 0.68, 0.21, 0.24, VIOLET, CREAM, 0.02],
      ['Winter this way', 0.36, 0.66, 0.19, 0.26, SKY, INK, -0.04],
      ['Please return the moon', 0.62, 0.7, 0.25, 0.24, '#3a2350', POP, 0.02],
      ['Lost? Good.', 0.87, 0.68, 0.18, 0.24, TEAL2, INK, -0.03],
    ]
    S.forEach(([t, u, v, w, h, c, k, a], i) => {
      g.save()
      g.translate(W * u, H * v)
      g.rotate(a)
      const x = W * w,
        y = H * h
      g.fillStyle = 'rgba(20,10,30,.35)'
      g.beginPath()
      g.roundRect(-x / 2 + 5, -y / 2 + 7, x, y, i % 2 ? y * 0.5 : 8)
      g.fill()
      rr(g, -x / 2, -y / 2, x, y, i % 2 ? y * 0.5 : 8, mix(c, INK, 0.35))
      rr(g, -x / 2 + 5, -y / 2 + 5, x - 10, y - 10, i % 2 ? y * 0.45 : 6, c)
      g.font = `900 ${y * 0.3}px Inter, Arial, sans-serif`
      const m = g.measureText(t).width,
        z = Math.min(y * 0.3, (y * 0.3 * x * 0.84) / m)
      drawText(g, t, 0, 0, z, k, 'center')
      for (const s of [-1, 1]) drawDisc(g, s * (x / 2 - (i % 2 ? y * 0.24 : 14)), i % 2 ? 0 : -y / 2 + 15, 4, INK)
      if (i % 3 === 0)
        line(g, [[x * 0.2, -y / 2 + 4], [x * 0.24, -y * 0.22], [x * 0.21, -y * 0.1]], 3, mix(c, INK, 0.5))
      g.restore()
    })
    drawText(g, 'Signs from old seasons. They like company.', W * 0.5, H * 0.945, H * 0.07, CREAM, 'center', '700')
  },
  // Dock end, by the tool racks: one number the crew is proud of
  wheels(g, W, H) {
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i % 2 ? '#ffd54a' : '#f3c233'
      g.beginPath()
      g.moveTo((W * i) / 12 - H * 0.4, 0)
      g.lineTo((W * (i + 1)) / 12 - H * 0.4, 0)
      g.lineTo((W * (i + 1)) / 12 - H * 0.9, H)
      g.lineTo((W * i) / 12 - H * 0.9, H)
      g.fill()
    }
    drawText(g, 'Days since a wheel fell off', W * 0.035, H * 0.2, H * 0.17, INK)
    drawDisc(g, W * 0.82, H * 0.6, H * 0.33, INK)
    drawText(g, '4', W * 0.82, H * 0.62, H * 0.5, POP, 'center')
    drawText(g, 'Best ever: 11.', W * 0.035, H * 0.47, H * 0.13, INK, 'left', '700')
    drawText(g, 'We do not talk about the bridge.', W * 0.035, H * 0.67, H * 0.095, INK, 'left', '700')
    for (let i = 0; i < 3; i++) {
      const x = W * (0.09 + i * 0.12)
      drawDisc(g, x, H * 0.86, H * 0.09, INK)
      drawDisc(g, x, H * 0.86, H * 0.04, SET[i * 2])
    }
  },
  // Seed Street, other side: the famous short cut
  cut(g, W, H) {
    g.fillStyle = '#c9a6e6'
    g.fillRect(0, 0, W, H)
    for (let r = 0; r < 9; r++)
      for (let i = 0; i < 14; i++) {
        g.fillStyle = ['#b890da', '#c19be0', '#af86d2'][(r * 3 + i) % 3]
        g.fillRect((W * (i + (r % 2) * 0.5 - 0.5)) / 13 + 2, (H * r) / 9 + 2, W / 13 - 4, H / 9 - 4)
      }
    const u = W * 0.33
    g.fillStyle = '#2a1a3a'
    g.beginPath()
    g.moveTo(u - H * 0.42, H)
    g.lineTo(u - H * 0.42, H * 0.45)
    g.arc(u, H * 0.45, H * 0.42, PI, 0)
    g.lineTo(u + H * 0.42, H)
    g.fill()
    const q = g.createLinearGradient(0, H * 0.15, 0, H)
    q.addColorStop(0, '#7ef3ff')
    q.addColorStop(1, '#ffe4a6')
    g.save()
    g.beginPath()
    g.moveTo(u - H * 0.35, H)
    g.lineTo(u - H * 0.35, H * 0.45)
    g.arc(u, H * 0.45, H * 0.35, PI, 0)
    g.lineTo(u + H * 0.35, H)
    g.clip()
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#7fc58a'
    g.fillRect(0, H * 0.66, W, H)
    g.fillStyle = '#e0a868'
    g.beginPath()
    g.moveTo(u - H * 0.24, H)
    g.lineTo(u - H * 0.02, H * 0.66)
    g.lineTo(u + H * 0.03, H * 0.66)
    g.lineTo(u + H * 0.3, H)
    g.fill()
    drawDisc(g, u + H * 0.18, H * 0.32, H * 0.08, '#fff4da')
    g.restore()
    // three dents at head height, each a little lower than the last
    for (let i = 0; i < 3; i++) {
      const x = u - H * 0.18 + i * H * 0.17,
        y = H * (0.5 + i * 0.1)
      for (let k = 0; k < 7; k++)
        line(g, [[x, y], [x + H * 0.07 * cos(k * 0.9 + i), y + H * 0.07 * sin(k * 0.9 + i)]], 3, '#3a2350')
      drawDisc(g, x, y, H * 0.025, '#3a2350')
    }
    drawText(g, 'Short cut', W * 0.53, H * 0.28, H * 0.19, INK)
    drawText(g, 'Painted. We have all tried it.', W * 0.53, H * 0.47, H * 0.075, INK, 'left', '700')
    drawText(g, 'Tuk: 4 times    Bo: 3    You: ?', W * 0.53, H * 0.6, H * 0.075, '#a8261c')
    crewFace(g, W * 0.62, H * 0.82, H * 0.14, 6, 'rgba(0,0,0,0)')
    line(g, [[W * 0.62 - H * 0.1, H * 0.71], [W * 0.62 + H * 0.1, H * 0.75]], H * 0.035, CREAM)
    crewFace(g, W * 0.75, H * 0.83, H * 0.13, 11, 'rgba(0,0,0,0)')
    crewFace(g, W * 0.88, H * 0.83, H * 0.13, 20, 'rgba(0,0,0,0)')
  },
}

export function buildMurals({level = 'B', y = 0, at = []}) {
  for (const [key, x, z, ang, w, h, v, bg, c] of at) {
    frame(key, level, x, y, z, ang, w, h, v, c)
    board({key: 'mural' + key, level, x, y, z, ang, p: {x: 0, y: v, w, h, z: -0.03}, bg, px: key === 'cut' ? 150 : 185, draw: PIC[key]})
  }
}

// More plain backs on the way to work, each with one plain-spoken board in a timber frame.
const rim = (key, level, x, y, z, ang, w, h, v, c) =>
  fit(
    'wel|rim' + key,
    b => {
      b.box(w + 0.08, h + 0.08, 0.03, 0, v, 0.01, {c: INK})
      for (const s of [-1, 1]) {
        b.box(w + 0.18, 0.07, 0.07, 0, v + s * (h / 2 + 0.03), -0.02, {c})
        b.box(0.07, h + 0.1, 0.07, s * (w / 2 + 0.035), v, -0.02, {c})
      }
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
    false,
  )
const SHOW = {
  // the back of the sun by the clock-in desk: what you see on the way home
  night: [
    3.3,
    2.2,
    1.5,
    '#241a4a',
    220,
    ORANGE,
    (g, W, H) => {
      for (let i = 0; i < 60; i++) drawDisc(g, W * rnd(i * 3), H * 0.7 * rnd(i * 5 + 2), 1 + 2.5 * rnd(i), '#fff4da')
      drawDisc(g, W * 0.85, H * 0.42, H * 0.17, '#ffe4a6')
      drawDisc(g, W * 0.81, H * 0.385, H * 0.145, '#241a4a')
      for (const s of [0, 1])
        line(g, [[W * (0.872 + s * 0.032), H * 0.46], [W * (0.88 + s * 0.032), H * 0.472], [W * (0.888 + s * 0.032), H * 0.46]], 4, INK)
      for (const [c, o, a] of [['#3a2a6e', 0.72, 0.12], ['#2c4560', 0.84, 0.07]]) {
        g.fillStyle = c
        g.beginPath()
        g.moveTo(0, H)
        for (let i = 0; i <= 12; i++) g.lineTo((W * i) / 12, H * (o - a * (i % 2) - 0.05 * rnd(i + o * 9)))
        g.lineTo(W, H)
        g.fill()
      }
      for (let i = 0; i < 14; i++) rr(g, W * (0.03 + i * 0.07), H * (0.86 + 0.03 * (i % 2)), W * 0.02, H * 0.04, 2, i % 3 ? WARM : PINK)
      drawText(g, 'Good night, crew.', W * 0.05, H * 0.18, H * 0.12, CREAM)
      drawText(g, 'Leave the kettle full.', W * 0.05, H * 0.33, H * 0.075, '#c9b8ff', 'left', '700')
      drawText(g, 'Take one cookie.', W * 0.05, H * 0.43, H * 0.075, '#c9b8ff', 'left', '700')
    },
  ],
  // the briefing screen's back
  kind: [
    4.6,
    1.35,
    1.72,
    '#e9dcc0',
    190,
    TEAL2,
    (g, W, H) => {
      drawText(g, 'Best thing that happened yesterday', W * 0.02, H * 0.12, H * 0.13, INK)
      const N = [
        'Someone cried at the train. Good crying.',
        'Fenn found the moon. It was behind the freezer.',
        'A tiny guest saluted my cart.',
        'Nobody fell in the pond before noon.',
        'Order 4402 was a hat for a hill. Delivered.',
        'We sang. The lift joined in.',
        'Got a drawing. It is me, with nine arms. Correct.',
        'Lost a wheel. Kept the smile.',
      ]
      N.forEach((t, i) => {
        const w = W * 0.225,
          h = H * 0.33,
          x = W * (0.125 + (i % 4) * 0.25),
          y = H * (0.42 + ((i / 4) | 0) * 0.37)
        g.save()
        g.translate(x, y)
        g.rotate((rnd(i * 7) - 0.5) * 0.07)
        g.fillStyle = 'rgba(60,30,20,.25)'
        g.fillRect(-w / 2 + 3, -h / 2 + 5, w, h)
        g.fillStyle = ['#ffe08a', '#ffc0cf', '#bfeedd', '#cfc4ff'][(i * 3) % 4]
        g.fillRect(-w / 2, -h / 2, w, h)
        drawDisc(g, 0, -h * 0.44, h * 0.05, ['#e8432f', '#2d6fd6'][i % 2])
        const q = t.split(' ')
        let l = '',
          v = -h * 0.2
        g.font = `700 ${h * 0.17}px Inter, Arial, sans-serif`
        for (const k of q) {
          if (g.measureText(l + k).width > w * 0.88) {
            drawText(g, l.trim(), -w * 0.44, v, h * 0.17, INK, 'left', '700')
            g.font = `700 ${h * 0.17}px Inter, Arial, sans-serif`
            l = ''
            v += h * 0.21
          }
          l += k + ' '
        }
        drawText(g, l.trim(), -w * 0.44, v, h * 0.17, INK, 'left', '700')
        g.restore()
      })
    },
  ],
  // the end wall beside the racks
  racks: [
    1.9,
    2.3,
    1.45,
    '#14343f',
    200,
    ORANGE,
    (g, W, H) => {
      drawText(g, 'Where things sleep', W * 0.5, H * 0.075, H * 0.062, CREAM, 'center')
      ;[['A', 'Round', PINK], ['B', 'Soft', POP], ['C', 'Noisy', TEAL2], ['D', 'Not sure', VIOLET]].forEach(([a, t, c], i) => {
        const y = H * (0.24 + i * 0.2)
        rr(g, W * 0.05, y - H * 0.085, W * 0.9, H * 0.17, 8, '#1f4a58')
        rr(g, W * 0.05, y - H * 0.085, W * 0.27, H * 0.17, 8, c)
        drawText(g, a, W * 0.185, y + H * 0.005, H * 0.13, INK, 'center')
        drawText(g, t, W * 0.37, y, H * 0.065, CREAM)
        if (i === 0) drawDisc(g, W * 0.85, y, H * 0.045, c)
        else if (i === 1) {
          for (let k = 0; k < 5; k++) drawDisc(g, W * (0.77 + k * 0.04), y + H * (0.012 * (k % 2)), H * (0.022 + 0.006 * (k % 2)), c)
          for (const s of [-1, 1]) drawDisc(g, W * (0.85 + s * 0.025), y - H * 0.006, H * 0.007, INK)
        } else if (i === 2)
          for (let k = 0; k < 3; k++) {
            g.strokeStyle = c
            g.lineWidth = 5
            g.beginPath()
            g.arc(W * 0.8, y, H * (0.018 + k * 0.016), -0.8, 0.8)
            g.stroke()
          }
        else drawText(g, '?', W * 0.85, y + H * 0.005, H * 0.1, c, 'center')
      })
    },
  ],
  thanks: [
    1.5,
    1.5,
    1.75,
    '#2c4560',
    200,
    POP,
    (g, W, H) => {
      drawText(g, 'Post from guests', W * 0.5, H * 0.1, H * 0.095, CREAM, 'center')
      ;['Dear box, thank you', 'It fits!!', 'Best Tuesday', 'To the one with the horns', 'He sleeps with it', 'More please'].forEach(
        (t, i) => {
          const x = W * (0.27 + (i % 2) * 0.46),
            y = H * (0.3 + ((i / 2) | 0) * 0.255),
            w = W * 0.41,
            h = H * 0.21
          g.save()
          g.translate(x, y)
          g.rotate((rnd(i + 4) - 0.5) * 0.12)
          g.fillStyle = [CREAM, '#ffc0cf', '#bfeedd', '#ffe08a', '#cfc4ff', '#ffd0b0'][i]
          g.fillRect(-w / 2, -h / 2, w, h)
          drawText(g, t, 0, -h * 0.16, Math.min(h * 0.26, (w * 1.75) / t.length), INK, 'center', '700')
          for (let k = 0; k < 3; k++) drawDisc(g, (k - 1) * w * 0.2, h * 0.22, h * 0.13, SET[(i + k) % 6])
          g.restore()
        },
      )
    },
  ],
  // the long mirror by the stage door, with a drawn line-up to stand in
  glass: [
    6.22,
    1.78,
    1.3,
    '#a9d8e2',
    130,
    '#e2b45c',
    (g, W, H) => {
      const q = g.createLinearGradient(0, 0, W * 0.4, H)
      q.addColorStop(0, '#d3eef2')
      q.addColorStop(1, '#6fa9c0')
      g.fillStyle = q
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 22; i++)
        rr(g, (W * i) / 22 + 3, H * 0.22, W / 22 - 6, H * 0.5, 4, i % 5 === 2 ? 'rgba(168,68,106,.28)' : 'rgba(74,42,88,.22)')
      g.fillStyle = 'rgba(110,63,122,.3)'
      g.fillRect(0, H * 0.74, W, H * 0.26)
      g.fillStyle = 'rgba(255,255,255,.32)'
      for (const u of [0.12, 0.46, 0.8]) {
        g.beginPath()
        g.moveTo(W * u, 0)
        g.lineTo(W * (u + 0.05), 0)
        g.lineTo(W * (u - 0.03), H)
        g.lineTo(W * (u - 0.08), H)
        g.fill()
      }
      for (let i = 0; i < 5; i++) {
        const x = W * (0.14 + i * 0.18),
          s = H * (0.19 + 0.03 * (i % 2))
        g.setLineDash([8, 7])
        g.strokeStyle = '#fffaf0'
        g.lineWidth = 5
        g.beginPath()
        g.ellipse(x, H * 0.36, s * 0.62, s * 0.62, 0, 0, tau)
        g.stroke()
        g.beginPath()
        g.moveTo(x - s * 0.45, H * 0.36 + s * 0.7)
        g.lineTo(x - s * 0.8, H * 0.9)
        g.lineTo(x + s * 0.8, H * 0.9)
        g.lineTo(x + s * 0.45, H * 0.36 + s * 0.7)
        g.stroke()
        g.setLineDash([])
        for (const q of [-1, 1])
          line(g, [[x + q * s * 0.2, H * 0.36 - s * 0.6], [x + q * s * 0.35, H * 0.36 - s * 0.95]], 4, '#fffaf0')
      }
      ;['Hat', 'Badge', 'Tail', 'Laces', 'Smile'].forEach((t, i) => {
        const x = W * (0.14 + i * 0.18)
        rr(g, x - H * 0.17, H * 0.63, H * 0.34, H * 0.13, H * 0.065, SET[i])
        drawText(g, t, x, H * 0.7, H * 0.09, INK, 'center')
      })
    },
  ],
  back: [
    0.86,
    1.5,
    1.1,
    '#a8446a',
    220,
    '#e2b45c',
    (g, W, H) => {
      for (let r = 0; r < 7; r++)
        for (let i = 0; i < 4; i++) {
          g.save()
          g.translate(W * (0.14 + i * 0.24 + (r % 2) * 0.0), H * (0.08 + r * 0.14))
          g.rotate(PI / 4)
          g.fillStyle = (r + i) % 2 ? '#c96a8c' : '#8f3558'
          g.fillRect(-W * 0.075, -W * 0.075, W * 0.15, W * 0.15)
          g.restore()
        }
      rr(g, W * 0.08, H * 0.34, W * 0.84, H * 0.3, 10, '#fff4da')
      drawText(g, 'Mirror is on', W * 0.5, H * 0.42, H * 0.055, INK, 'center')
      drawText(g, 'the other side.', W * 0.5, H * 0.49, H * 0.055, INK, 'center')
      drawText(g, 'So are you.', W * 0.5, H * 0.57, H * 0.055, '#a8446a', 'center')
    },
  ],
  // the end of a receiving counter: the size chart nobody follows
  end: [
    2.9,
    0.64,
    0.5,
    '#1c4f58',
    200,
    POP,
    (g, W, H) => {
      let x = W * 0.04
      ;[
        ['cup', 0.1, PINK],
        ['hat', 0.16, POP],
        ['chair', 0.27, TEAL2],
        ['wardrobe', 0.4, ORANGE],
        ['do not open', 0.52, VIOLET],
      ].forEach(([t, k, c]) => {
        const w = H * k * 1.35,
          h = H * k * 1.25
        rr(g, x, H * 0.8 - h, w, h, 5, c)
        rr(g, x + w * 0.42, H * 0.8 - h, w * 0.16, h, 0, 'rgba(60,30,20,.25)')
        drawText(g, t, x + w / 2, H * 0.9, H * 0.095, CREAM, 'center', '700')
        x += Math.max(w, H * 0.36) + W * 0.035
      })
    },
  ],
  drip: [
    0.84,
    1.2,
    1.25,
    '#1f6a6f',
    220,
    CREAM,
    (g, W, H) => {
      drawText(g, 'Drip dry', W * 0.5, H * 0.14, H * 0.12, CREAM, 'center')
      for (let i = 0; i < 9; i++) {
        const x = W * (0.2 + (i % 3) * 0.3),
          y = H * (0.36 + ((i / 3) | 0) * 0.17) + H * 0.03 * (i % 2)
        g.fillStyle = ['#8fe3e6', '#4cb6b0', POP][(i * 2) % 3]
        g.beginPath()
        g.moveTo(x, y - H * 0.07)
        g.quadraticCurveTo(x + H * 0.06, y + H * 0.03, x, y + H * 0.04)
        g.quadraticCurveTo(x - H * 0.06, y + H * 0.03, x, y - H * 0.07)
        g.fill()
      }
      drawText(g, 'Fur takes longer.', W * 0.5, H * 0.9, H * 0.062, CREAM, 'center', '700')
    },
  ],
  lockers: [
    0.92,
    1.55,
    1.15,
    '#1f6a6f',
    220,
    POP,
    (g, W, H) => {
      drawText(g, 'Lockers', W * 0.5, H * 0.1, H * 0.085, CREAM, 'center')
      for (let i = 0; i < 12; i++) {
        const x = W * (0.08 + (i % 4) * 0.215),
          y = H * (0.19 + ((i / 4) | 0) * 0.17)
        rr(g, x, y, W * 0.19, H * 0.15, 5, i === 6 ? POP : ['#4cb6b0', '#3a8f96'][i % 2])
        drawDisc(g, x + W * 0.15, y + H * 0.075, W * 0.014, INK)
        if (i === 6) for (const s of [-1, 1]) drawDisc(g, x + W * (0.075 + s * 0.03), y + H * 0.055, W * 0.022, INK)
      }
      drawText(g, 'Number 7 is asleep.', W * 0.5, H * 0.78, H * 0.055, CREAM, 'center', '700')
      drawText(g, 'Please close it gently.', W * 0.5, H * 0.86, H * 0.055, CREAM, 'center', '700')
    },
  ],
  row: [
    0.4,
    1.5,
    1.15,
    '#ffb845',
    200,
    CREAM,
    (g, W, H) => {
      drawText(g, '1', W * 0.5, H * 0.22, H * 0.2, INK, 'center')
      drawText(g, 'to', W * 0.5, H * 0.4, H * 0.09, INK, 'center')
      drawText(g, '24', W * 0.5, H * 0.58, H * 0.17, INK, 'center')
      drawDisc(g, W * 0.5, H * 0.83, W * 0.28, INK)
      crewFace(g, W * 0.5, H * 0.83, W * 0.22, 8, 'rgba(0,0,0,0)')
    },
  ],
}

export function buildPosters({level = '0', y = 0, at = []}) {
  for (const [k, x, z, ang] of at) {
    const [w, h, v, bg, px, c, draw] = SHOW[k]
    rim(k, level, x, y, z, ang, w, h, v, c)
    board({key: 'show' + k, level, x, y, z, ang, p: {x: 0, y: v, w, h, z: -0.012}, bg, px, draw})
  }
}
