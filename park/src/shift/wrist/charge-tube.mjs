// Riding the line. Two streams of light run up a bowed tube from its ends and meet in the middle. The fuller, the more it trembles.
// When they meet the bead in the middle opens; when you let go, everything in the tube shoots outwards.
import {make} from './kit.mjs'
import {Spring} from './motion.mjs'

const W = 460,
  H = 150,
  MID = [W / 2, 96],
  HALF = 196 // length of one arm along x
const HUE = [[0, [92, 232, 255]], [0.55, [255, 226, 110]], [1, [255, 128, 92]]]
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
  const arm = (from, to, side, shake) => {
    g.beginPath()
    const n = 16
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n,
        [x, y] = at(u, side),
        w = shake ? Math.sin(u * 21 - t * 34) * shake : 0
      i ? g.lineTo(x, y + w) : g.moveTo(x, y + w)
    }
  }
  function draw(k, on) {
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, W, H)
    if (on < 0.02 && !sparks.length) return (clean = true)
    clean = false
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const c = hue(k),
      shake = still ? 0 : k * k * 2.4,
      open = Math.max(0, (k - 0.86) / 0.14)
    g.globalAlpha = Math.min(1, on)
    for (const side of [-1, 1]) {
      // the empty tube: dark edge so that it shows on snow, pale core so that it shows at night
      arm(0, 0.94, side, 0)
      g.strokeStyle = 'rgba(8,34,58,.5)'
      g.lineWidth = 17
      g.stroke()
      g.strokeStyle = 'rgba(214,244,255,.34)'
      g.lineWidth = 12.5
      g.stroke()
      if (k > 0.01) {
        const end = 0.94 * Math.min(1, k)
        arm(0, end, side, shake)
        g.strokeStyle = `rgba(${c},.3)`
        g.lineWidth = 25 + open * 8
        g.stroke()
        g.strokeStyle = `rgb(${c})`
        g.lineWidth = 11
        g.stroke()
        // the bright thread, broken into beads that run inwards
        g.strokeStyle = 'rgba(255,255,255,.95)'
        g.lineWidth = 3.4
        g.setLineDash([16 - k * 9, 9])
        g.lineDashOffset = -t * (50 + 190 * k)
        g.stroke()
        g.setLineDash([])
        const [hx, hy] = at(end, side)
        g.fillStyle = '#fff'
        g.beginPath()
        g.arc(hx, hy, 6 + Math.sin(t * 20) * k * 1.4, 0, 7)
        g.fill()
      }
      arm(0.02, 0.9, side, 0)
      g.save()
      g.translate(0, -4.2)
      g.strokeStyle = 'rgba(255,255,255,.6)'
      g.lineWidth = 1.6
      g.stroke()
      g.restore()
    }
    // the bead in the middle
    const r = 13 + open * 8 + (open ? Math.sin(t * 17) * 1.6 * !still : 0),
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
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fillStyle = open ? '#fff' : 'rgba(228,248,255,.85)'
    g.fill()
    g.strokeStyle = open ? `rgb(${c})` : 'rgba(8,34,58,.55)'
    g.lineWidth = 3
    g.stroke()
    g.beginPath()
    g.arc(x, y, r * 0.5 * Math.min(1, 0.35 + k), 0, 7)
    g.fillStyle = `rgb(${c})`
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
      el.animate?.(
        [
          {transform: 'translateX(-50%) scale(1.14,.86)'},
          {transform: 'translateX(-50%) scale(.98,1.04)', offset: 0.45},
          {transform: 'translateX(-50%)'},
        ],
        {duration: 340, easing: 'ease-out'},
      )
    },
  }
}
