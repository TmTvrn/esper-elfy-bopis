// The shapes of a floor for its relief: pieces of one land melt into one, corners come out round, slivers go away.
// Every group of pieces is painted small, blurred and walked round once; after that a shape is only a path in meters (x east, y south).
const CELL = 3, // cells to a meter
  PAD = 3, // meters of air around, for the blur
  SOFT = 2 // cells of blur, three times over: how round the corners get

/** pieces: rings of [x, z]; holes: the same, cut out. Returns {d, x0, y0, x1, y1} or null where nothing is left. */
export function melt(pieces, holes = []) {
  const all = pieces.flat(),
    x0 = Math.floor(Math.min(...all.map(p => p[0]))) - PAD,
    y0 = Math.floor(Math.min(...all.map(p => -p[1]))) - PAD,
    w = Math.ceil((Math.max(...all.map(p => p[0])) + PAD - x0) * CELL),
    h = Math.ceil((Math.max(...all.map(p => -p[1])) + PAD - y0) * CELL),
    c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', {willReadFrequently: true})
  const fill = P => {
    g.beginPath()
    for (const [x, z] of P) g.lineTo((x - x0) * CELL, (-z - y0) * CELL)
    g.closePath()
    g.fill()
  }
  g.lineWidth = CELL * 0.3 // pieces that only touch grow together
  g.lineJoin = 'round'
  for (const P of pieces) {
    fill(P)
    g.stroke()
  }
  g.globalCompositeOperation = 'destination-out'
  holes.forEach(fill)
  const pixels = g.getImageData(0, 0, w, h).data
  let a = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = pixels[i * 4 + 3] / 255
  for (let n = 0; n < 3; n++) a = blur(blur(a, w, h, 1, w), h, w, w, 1)
  const loops = walk(a, w, h)
  if (!loops.length) return null
  const to = ([x, y]) => [x0 + (x + 0.5) / CELL, y0 + (y + 0.5) / CELL],
    d = loops.map(l => curve(thin(l).map(to))).join('')
  return {d, x0: x0 + PAD, y0: y0 + PAD, x1: x0 + w / CELL - PAD, y1: y0 + h / CELL - PAD}
}
/** One way of a box blur: `n` cells in a line lie `step` apart, `lines` lines lie `next` apart. */
function blur(a, n, lines, step, next) {
  const out = new Float32Array(a.length),
    r = SOFT,
    wide = 2 * r + 1
  for (let l = 0; l < lines; l++) {
    const at = l * next
    let sum = 0
    for (let i = -r; i < n; i++) {
      if (i + r < n) sum += a[at + (i + r) * step]
      if (i - r - 1 >= 0) sum -= a[at + (i - r - 1) * step]
      if (i >= 0) out[at + i * step] = sum / wide
    }
  }
  return out
}
/** Walks round everything that is more than half full: closed lines of points between the cells. */
function walk(a, w, h) {
  const next = new Map(),
    point = new Map(),
    at = (x, y) => a[y * w + x] - 0.5,
    // A crossing on the line from a cell to its right (0) or lower (1) neighbor.
    cross = (x, y, down) => {
      const k = (y * w + x) * 2 + down
      if (!point.has(k)) {
        const p = at(x, y),
          q = down ? at(x, y + 1) : at(x + 1, y),
          t = p / (p - q)
        point.set(k, down ? [x, y + t] : [x + t, y])
      }
      return k
    }
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const n = (at(x, y) > 0) | ((at(x + 1, y) > 0) << 1) | ((at(x + 1, y + 1) > 0) << 2) | ((at(x, y + 1) > 0) << 3)
      if (!n || n === 15) continue
      const T = () => cross(x, y, 0),
        R = () => cross(x + 1, y, 1),
        B = () => cross(x, y + 1, 0),
        L = () => cross(x, y, 1),
        go = (p, q) => next.set(p, q)
      // The full side is always at the right hand.
      if (n === 1) go(T(), L())
      else if (n === 2) go(R(), T())
      else if (n === 3) go(R(), L())
      else if (n === 4) go(B(), R())
      else if (n === 5) (go(T(), L()), go(B(), R()))
      else if (n === 6) go(B(), T())
      else if (n === 7) go(B(), L())
      else if (n === 8) go(L(), B())
      else if (n === 9) go(T(), B())
      else if (n === 10) (go(R(), T()), go(L(), B()))
      else if (n === 11) go(R(), B())
      else if (n === 12) go(L(), R())
      else if (n === 13) go(T(), R())
      else go(L(), T())
    }
  const loops = []
  while (next.size) {
    const first = next.keys().next().value,
      loop = []
    for (let k = first; next.has(k); ) {
      const to = next.get(k)
      loop.push(point.get(k))
      next.delete(k)
      k = to
    }
    // Holes and specks of a few square meters would only be dirt.
    const area = loop.reduce((a, [x, y], i) => a + x * loop[(i + 1) % loop.length][1] - y * loop[(i + 1) % loop.length][0], 0) / 2
    if (Math.abs(area) > 10 * CELL * CELL) loops.push(loop)
  }
  return loops
}
/** Leaves out every point that lies on the line between the last one kept and the one after it. */
function thin(P) {
  const out = [P[0]]
  for (let i = 1, from = 0; i < P.length; i++) {
    const a = P[from],
      b = P[(i + 1) % P.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    let far = i - from > 30
    for (let j = from + 1; j <= i && !far; j++)
      far = Math.abs((b[0] - a[0]) * (a[1] - P[j][1]) - (a[0] - P[j][0]) * (b[1] - a[1])) / l > 0.07
    if (far) {
      out.push(P[i])
      from = i
    }
  }
  return out
}
const n2 = v => Math.round(v * 100) / 100
/** A soft line through the middles between the points. */
function curve(P) {
  const n = P.length,
    mid = i => [(P[i][0] + P[(i + 1) % n][0]) / 2, (P[i][1] + P[(i + 1) % n][1]) / 2]
  let d = `M${mid(n - 1).map(n2)}`
  for (let i = 0; i < n; i++) d += `Q${P[i].map(n2)} ${mid(i).map(n2)}`
  return d + 'Z'
}
