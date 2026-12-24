// Riding the line. Two streams of light run up a bowed tube from its ends and meet in the middle. The fuller, the more it trembles.
// When they meet the bead in the middle opens; when you let go, everything in the tube shoots outwards.
import {make, calm} from './kit.mjs'
import {Spring} from './motion.mjs'

const W = 460,
  H = 150,
  MID = [W / 2, 96],
  HALF = 200 // length of one arm along x
const HUE = [[0, [38, 224, 242]], [0.36, [60, 228, 240]], [0.6, [255, 226, 110]], [1, [255, 128, 92]]]
const hue = k => {
  const i = Math.max(
      1,
      HUE.findIndex(h => h[0] >= k),
    ),
    [a, p] = HUE[i - 1],
    [b, q] = HUE[i],
    f = (k - a) / (b - a)
  return p.map((v, j) => Math.round(v + (q[j] - v) * f)).join()
}
// A point of one arm: u 0 at its outer end, 1 in the middle.
const at = (u, side) => [MID[0] + side * HALF * (1 - u), MID[1] - 40 * (1 - u) ** 2]

export function createChargeTube({still}) {
  const el = make('canvas', 'charge'),
    g = el.getContext('2d'),
    level = new Spring(0, 'settle'),
    show = new Spring(0, 'open'),
    sparks = [],
    scale = Math.min(2, (devicePixelRatio || 1) * Math.max(1, Math.min(innerWidth / 1280, innerHeight / 720)))
  el.width = W * scale
  el.height = H * scale
  let t = 0,
    clean = true,
    fired = 0,
    rest = 0
  const arm = (from, to, side, shake, c = g) => {
    c.beginPath()
    const n = 16
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n,
        [x, y] = at(u, side),
        w = shake ? Math.sin(u * 21 - t * 34) * shake : 0
      i ? c.lineTo(x, y + w) : c.moveTo(x, y + w)
    }
  }
  // The empty tube never changes, so it is drawn once: light around it, a wall of two bright lines, and dark water inside, which shows on snow.
  const empty = document.createElement('canvas')
  empty.width = el.width
  empty.height = el.height
  {
    const c = empty.getContext('2d'),
      line = (color, width, dy = 0) => {
        c.save()
        c.translate(0, dy)
        c.strokeStyle = color
        c.lineWidth = width
        for (const side of [-1, 1]) {
          arm(0, 1, side, 0, c)
          c.stroke()
        }
        c.restore()
      }
    c.setTransform(scale, 0, 0, scale, 0, 0)
    c.lineCap = c.lineJoin = 'round'
    for (const [w, a] of [[36, 0.05], [31, 0.06], [26.5, 0.08], [22.5, 0.12]]) line(`rgba(52,226,246,${a})`, w)
    line('rgba(6,32,58,.5)', 20.5)
    line('#35d9ee', 18)
    line('#d9fbff', 14.8)
    c.globalCompositeOperation = 'destination-out'
    line('#000', 12)
    c.globalCompositeOperation = 'source-over'
    line('rgba(12,72,104,.62)', 12.4)
    line('rgba(150,236,255,.2)', 5, 2.5)
    line('rgba(255,255,255,.42)', 1.3, -3.6)
  }
  // The light in the tube comes in drops of different length: [long, gap, long, gap ...]
  const DROPS = [1, 11, 9, 11, 3, 11, 20, 12, 6, 11, 14, 11],
    ROUND = DROPS.reduce((a, d) => a + d)
  function draw(k, on) {
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, W, H)
    if (on < 0.02 && !sparks.length) return (clean = true)
    clean = false
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const c = hue(k),
      shake = still ? 0 : k * k * 1.8,
      open = Math.max(0, (k - 0.86) / 0.14)
    g.globalAlpha = Math.min(1, on)
    g.drawImage(empty, 0, 0, W, H)
    if (k > 0.01)
      for (const side of [-1, 1]) {
        const end = 0.94 * Math.min(1, k)
        arm(0, end, side, shake)
        for (const [w, a] of [[34 + open * 8, 0.1], [26 + open * 5, 0.16], [19, 0.26]]) {
          g.strokeStyle = `rgba(${c},${a})`
          g.lineWidth = w
          g.stroke()
        }
        g.strokeStyle = `rgba(${c},.85)`
        g.lineWidth = 11
        g.stroke()
        g.strokeStyle = '#fff'
        g.lineWidth = 7.4
        g.setLineDash(DROPS)
        g.lineDashOffset = still ? -8 : -(t * (30 + 130 * k)) % ROUND
        arm(0.01, Math.max(0.011, end - 0.012), side, shake)
        g.stroke()
        g.setLineDash([])
      }
    // the bead in the middle
    const r = 12.5 + open * 8 + (open ? Math.sin(t * 17) * 1.6 * !still : 0),
      [x, y] = MID
    if (open) {
      const glow = g.createRadialGradient(x, y, r * 0.5, x, y, r * 3)
      glow.addColorStop(0, `rgba(${c},.75)`)
      glow.addColorStop(1, `rgba(${c},0)`)
      g.fillStyle = glow
      g.beginPath()
      g.arc(x, y, r * 3, 0, 7)
      g.fill()
      // petals: they open only when the charge is whole
      g.fillStyle = `rgba(${c},.95)`
      g.strokeStyle = 'rgba(8,34,58,.45)'
      g.lineWidth = 1.5
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.62,
          px = x + Math.cos(a) * r * (0.7 + open * 0.75),
          py = y + Math.sin(a) * r * (0.7 + open * 0.75)
        g.beginPath()
        g.ellipse(px, py, r * 0.72 * open, r * 0.36, a, 0, 7)
        g.fill()
        g.stroke()
      }
    }
    // a pearl: dark line, bright wall, a body lit from the upper left, a spot of light
    const ball = (radius, fill) => {
      g.beginPath()
      g.arc(x, y, radius, 0, 7)
      g.fillStyle = fill
      g.fill()
    }
    ball(r + 5.5, `rgba(${c},.16)`)
    ball(r + 3.2, `rgba(${c},.3)`)
    ball(r + 1.4, 'rgba(6,32,58,.6)')
    ball(r, `rgb(${c})`)
    ball(r - 2, '#f2feff')
    const body = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r)
    body.addColorStop(0, '#fff')
    body.addColorStop(0.5, open ? '#fff' : `rgba(${c},.45)`)
    body.addColorStop(1, `rgba(${c},.95)`)
    ball(r - 3.4, '#fff')
    ball(r - 3.4, body)
    g.beginPath()
    g.ellipse(x - r * 0.28, y - r * 0.38, r * 0.26, r * 0.17, -0.6, 0, 7)
    g.fillStyle = '#fff'
    g.fill()
    g.globalAlpha = 1
    for (const s of sparks) {
      g.fillStyle = s.white ? `rgba(255,255,255,${s.life})` : `rgba(${s.c},${s.life})`
      g.beginPath()
      g.ellipse(s.x, s.y, s.r * (1 + Math.abs(s.vx) / 260), s.r, Math.atan2(s.vy, s.vx), 0, 7)
      g.fill()
    }
  }
  return {
    el,
    frame(dt, d) {
      t += dt
      const k = Math.min(1, d.charge || 0)
      level.to = k
      if (k < level.at - 0.4) level.jump(k)
      level.step(dt)
      // It stays for a moment after the line, so a short gap does not make it blink.
      rest = d.line || k > 0.02 ? 0.5 : rest - dt
      show.to = rest > 0 || fired > 0 ? 1 : 0
      fired -= dt
      show.step(dt)
      if (!still && d.line && k > 0.05 && Math.random() < dt * (10 + 40 * k)) {
        const side = Math.random() < 0.5 ? -1 : 1,
          [x, y] = at(k * 0.94, side)
        sparks.push({
          x,
          y,
          vx: side * (30 + Math.random() * 60),
          vy: -40 - Math.random() * 70,
          r: 1.4 + Math.random() * 1.8,
          life: 1,
          c: hue(k),
          white: Math.random() < 0.4,
        })
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.vy += 150 * dt
        if ((s.life -= dt * 1.9) <= 0) sparks.splice(i, 1)
      }
      if (clean && show.at < 0.02 && !sparks.length) return
      draw(level.at, Math.max(0, show.at))
    },
    event(e) {
      if (e.kind !== 'boost') return
      const p = e.power ?? 1
      fired = 0.35
      level.jump(0)
      if (!still)
        for (let i = 0; i < 14 + 34 * p; i++) {
          const side = i % 2 ? 1 : -1,
            u = Math.random(),
            [x, y] = at(u, side)
          sparks.push({
            x,
            y,
            vx: side * (160 + 420 * p * Math.random()),
            vy: -50 + Math.random() * 60,
            r: 1.6 + Math.random() * 2.6,
            life: 1,
            c: hue(p),
            white: i % 3 === 0,
          })
        }
      if (!calm())
        el.animate?.([{transform: 'scale(1.14,.86)'}, {transform: 'scale(.98,1.04)', offset: 0.45}, {transform: 'none'}], {
          duration: 340,
          easing: 'ease-out',
        })
    },
  }
}
