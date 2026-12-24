// What the cuff is painted with, and the arm that carries it: our alien's hand with the watch on it, and the water that runs out of
// its lens over the fingers. The hand is our own model (a distance field, lit and photographed once); the water is painted.
import picture from '../../../assets/interface/cuff-hand.webp?inline'
import {make} from './kit.mjs'

// ---- painting ----
/** A smooth line through points, as many close points with the direction to its left: [{x, y, nx, ny, k}], k from 0 to 1. */
export function curve(P, {shut = false, step = 5} = {}) {
  const n = P.length,
    at = i => (shut ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]),
    out = []
  for (let i = 0; i < (shut ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step))
    for (let j = 0; j < m; j++) {
      const t = j / m,
        q = i =>
          0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)
      out.push({x: q(0), y: q(1)})
    }
  }
  if (!shut) out.push({x: P[n - 1][0], y: P[n - 1][1]})
  const N = out.length
  out.forEach((p, i) => {
    const a = out[shut ? (i + N - 1) % N : Math.max(0, i - 1)],
      b = out[shut ? (i + 1) % N : Math.min(N - 1, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1
    p.nx = -(b.y - a.y) / l
    p.ny = (b.x - a.x) / l
    p.k = i / (N - 1)
  })
  return out
}
/** A stroke that swells and ends in points, as a brush makes it. wide(k) and off(k): width and distance to the left, k from 0 to 1. */
export function ribbon(g, C, wide, off = 0) {
  const w = typeof wide === 'function' ? wide : k => wide * Math.sin(Math.PI * k) ** 0.7,
    o = typeof off === 'function' ? off : () => off,
    n = C.length - 1
  if (n < 2) return
  g.beginPath()
  for (let i = 0; i <= n; i++) {
    const p = C[i],
      d = o(i / n) + w(i / n) / 2
    g[i ? 'lineTo' : 'moveTo'](p.x + p.nx * d, p.y + p.ny * d)
  }
  for (let i = n; i >= 0; i--) {
    const p = C[i],
      d = o(i / n) - w(i / n) / 2
    g.lineTo(p.x + p.nx * d, p.y + p.ny * d)
  }
  g.fill()
}
/**
 * A canvas to paint on in pixels of the page. x, y, w, h: the piece of the page it covers. Returns {g, soft}.
 * soft(q, paint, alpha): paint(g) blurred by about q pixels. It is painted small and enlarged, which costs nothing and works everywhere.
 */
export function easel(canvas, x, y, w, h, k = Math.min(2, devicePixelRatio || 1)) {
  const sheet = (W, H) => Object.assign(document.createElement('canvas'), {width: W, height: H}).getContext('2d')
  canvas.width = Math.ceil(w * k)
  canvas.height = Math.ceil(h * k)
  canvas.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
  const g = canvas.getContext('2d')
  g.setTransform(k, 0, 0, k, -x * k, -y * k)
  g.lineJoin = g.lineCap = 'round'
  const soft = (q, paint, alpha = 1) => {
    const [W, H] = [Math.ceil(w / q) + 2, Math.ceil(h / q) + 2]
    let s = sheet(W, H)
    s.setTransform(1 / q, 0, 0, 1 / q, 1 - x / q, 1 - y / q)
    s.lineJoin = s.lineCap = 'round'
    paint(s)
    // Enlarged step by step: one big step would show squares.
    for (let big = q; big * k > 2.5; big /= 2) {
      const next = sheet(s.canvas.width * 2, s.canvas.height * 2)
      next.imageSmoothingQuality = 'high'
      next.drawImage(s.canvas, 0, 0, next.canvas.width, next.canvas.height)
      s = next
    }
    g.save()
    g.globalAlpha = alpha
    g.imageSmoothingQuality = 'high'
    g.drawImage(s.canvas, x - q, y - q, W * q, H * q)
    g.restore()
  }
  return {g, soft}
}
/** A gradient along a line: fade(g, x0, y0, x1, y1, [0, color], [1, color]). */
export function fade(g, x0, y0, x1, y1, ...stops) {
  const f = g.createLinearGradient(x0, y0, x1, y1)
  for (const [k, c] of stops) f.addColorStop(k, c)
  return f
}
/** A soft round light. */
export function lamp(g, x, y, r, ...stops) {
  const f = g.createRadialGradient(x, y, 0, x, y, r)
  for (const [k, c] of stops) f.addColorStop(k, c)
  g.fillStyle = f
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}
/** A still bubble: a bright rim, a window at the upper left, light gathered at the lower right. */
export function bubble(g, x, y, r) {
  lamp(g, x, y, r, [0, '#d9f4ff30'], [0.55, '#6fb6dc50'], [0.78, '#5aa6d078'], [0.88, '#e8fbffc0'], [0.95, '#ffffffd0'], [1, '#ffffff00'])
  g.strokeStyle = '#fffffff0'
  g.lineWidth = Math.max(0.7, r * 0.085)
  g.beginPath()
  g.arc(x, y, r * 0.9, 0, Math.PI * 2)
  g.stroke()
  g.strokeStyle = '#3f8fb966'
  g.lineWidth = Math.max(0.5, r * 0.09)
  g.beginPath()
  g.arc(x, y, r * 0.74, 0.1, Math.PI * 0.95)
  g.stroke()
  if (r < 3) return
  g.fillStyle = '#ffffffee'
  g.beginPath()
  g.ellipse(x - r * 0.34, y - r * 0.38, r * 0.32, r * 0.19, -0.75, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.arc(x + r * 0.42, y + r * 0.42, r * 0.1, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#e4fdffc0'
  g.lineWidth = r * 0.16
  g.beginPath()
  g.arc(x, y, r * 0.6, 0.35, Math.PI * 0.6)
  g.stroke()
}

// ---- the arm ----
// The picture covers this piece of the drawing at 1280 x 720. Everything about the arm is told in these pixels.
export const ARM = {x: -14.4, y: 530, w: 276, h: 204, dome: [100, 630]}
// The water over the hand: its two banks from the lens to the glass, and the threads of light in it: [points, width].
const LEFT = [[111, 611], [128, 599], [141, 581], [152, 556], [167, 537], [188, 517], [205, 497], [217, 470], [222, 448]],
  RIGHT = [[134, 622], [139, 607], [147, 592], [159, 574], [175, 556], [196, 541], [222, 520], [262, 484], [290, 440]],
  THREADS = [
    [[[110, 610], [126, 602], [140, 584], [151, 559], [166, 539], [187, 519], [205, 497], [217, 468], [223, 440]], 2.8],
    [[[127, 640], [125, 622], [131, 606], [146, 587], [158, 567], [172, 549], [196, 531], [226, 511], [252, 486]], 2.6],
    [[[133, 645], [136, 626], [136, 610], [148, 591], [160, 571], [177, 553], [198, 541], [214, 538]], 2.2],
    [[[118, 616], [131, 602], [144, 585], [155, 562], [172, 541], [195, 518], [214, 490]], 1.5],
    [[[121, 646], [120, 630], [127, 610], [143, 590], [156, 564], [170, 546], [190, 527], [212, 502], [232, 466]], 1.2],
  ]
/** Returns {el, stream, at(point), pour(u)}: el is the arm, stream the water in front of it, at tells where a point of the drawing lies. */
export function createArm() {
  const img = Object.assign(new Image(), {src: picture, alt: '', draggable: false}),
    el = make('div', 'c-wrist', img),
    stream = make('canvas', 'c-stream')
  let k = 1,
    left = 0,
    top = 0,
    was = ''
  const at = ([x, y]) => [left + (x - ARM.x) * k, top + (y - ARM.y) * k]
  return {
    el,
    stream,
    at,
    get k() {
      return k
    },
    /** Measures where the arm stands; paints the water again when that changed. */
    pour() {
      k = el.offsetWidth / ARM.w
      left = el.offsetLeft
      top = el.offsetTop
      const key = [k, left, top, devicePixelRatio].join()
      if (key === was || !k) return
      was = key
      const [x, y] = at([60, 440]),
        {g, soft} = easel(stream, x, y, 235 * k, 225 * k),
        thread = P => curve(P.map(at), {step: 3}),
        body = g => {
          g.beginPath()
          for (const p of [...thread(LEFT), ...thread(RIGHT).reverse()]) g.lineTo(p.x, p.y)
          g.fill()
        },
        [a, b] = [at([120, 615]), at([238, 478])],
        run = (g, ...stops) => (g.fillStyle = fade(g, ...a, ...b, ...stops))
      // Its light on the skin, the water itself, its bright threads.
      soft(8 * k, g => {
        run(g, [0, '#2fe4f2'], [0.7, '#39e6f2'], [1, '#39e6f200'])
        g.strokeStyle = g.fillStyle
        g.lineWidth = 9 * k
        body(g)
        g.stroke()
      }, 0.62)
      soft(2 * k, g => {
        run(g, [0, '#6ff2f6'], [0.55, '#7deef8e0'], [0.85, '#8cefff70'], [1, '#8cefff00'])
        body(g)
      }, 0.8)
      soft(2.5 * k, g => {
        run(g, [0, '#a8ffff'], [0.7, '#c8ffff'], [1, '#d8ffff00'])
        for (const [P, w] of THREADS) ribbon(g, thread(P), w * 3 * k)
      }, 0.75)
      run(g, [0, '#ffffff'], [0.75, '#fffff4'], [1, '#ffffff00'])
      for (const [P, w] of THREADS) ribbon(g, thread(P), w * k)
      // What has jumped out of it.
      for (const [X, Y, r] of [[177, 518, 1.6], [181, 522, 1], [173, 526, 0.8], [118, 600, 1], [190, 507, 0.8]]) {
        const [x, y] = at([X, Y])
        lamp(g, x, y, r * 2.6 * k, [0, '#8ffcff'], [0.35, '#4feaf4c0'], [1, '#4feaf400'])
      }
    },
  }
}
