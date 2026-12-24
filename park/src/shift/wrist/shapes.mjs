// The shapes of the device. Every one is a ring of the same number of points, so any shape can turn into any other.
const ARC = 7, // points in a corner
  SIDE = 3 // points along a side, between corners
export const POINTS = 4 * (ARC + SIDE)

/**
 * r: the four corners from the top left, clockwise, as parts of the shorter side (0 to 1) or, above 2, in pixels.
 * full: corners in pixels are drawn at full size from this shorter side on, and tighter in smaller glass, so a title keeps clear of the bend.
 * tail: how far the left end is pulled down into a tail, as a part of the height.
 * bow: how far the sides swell, in pixels. dent: [side 0..3, pixels] presses one side in.
 */
export const SHAPES = {
  pane: {r: [46, 30, 52, 34], bow: 5, full: 600}, // a large window
  slab: {r: [24, 17, 27, 19], bow: 2.5}, // a row, a card
  pod: {r: [0.56, 0.44, 0.52, 0.4], bow: 3}, // a button, a tile
  bean: {r: [0.62, 0.5, 0.44, 0.6], bow: 3, dent: [2, 0.07]}, // something with a back and a belly
  pressed: {r: [0.3, 0.22, 0.32, 0.24], bow: 5}, // any button under a finger: squeezed flat, corners tight
  thumbed: {r: [0.4, 0.34, 0.42, 0.36], bow: 4}, // a round button under a thumb: the water is pushed out to the corners
  bud: {r: [0.5, 0.5, 0.36, 0.36], bow: 4}, // hangs from a stem
  drop: {r: [0.08, 0.5, 0.5, 0.5], bow: 2}, // points at who is speaking
  dropRight: {r: [0.5, 0.08, 0.5, 0.5], bow: 2},
  bead: {r: [0.5, 0.5, 0.5, 0.5], bow: 0},
}
const CORNER = [[0, 0, Math.PI], [1, 0, -Math.PI / 2], [1, 1, 0], [0, 1, Math.PI / 2]]
/** The four corners of a shape in pixels, in glass whose shorter side is `least`. */
export const corners = (S, least) => {
  const small = S.full ? Math.max(0.45, Math.min(1, least / S.full)) : 1
  return S.r.map(r => (r > 2 ? r * small : r * least))
}
/** The points of a shape in a box from (0,0) to (w,h), grown by `pad` on all sides. */
export function ring(w, h, shape = 'pod', pad = 0) {
  const S = typeof shape === 'string' ? SHAPES[shape] : shape,
    least = Math.min(w, h),
    b = Math.min(S.bow ?? 0, least * 0.08),
    raw = corners(S, least),
    // Two corners never take more than the side between them.
    fit = Math.min(1, ...raw.map((r, i) => (i % 2 ? h : w) / (r + raw[(i + 1) % 4] || 1))),
    r = raw.map(v => Math.max(1, v * fit)),
    x0 = -pad,
    y0 = -pad,
    W = w + pad * 2,
    H = h + pad * 2,
    out = []
  for (let i = 0; i < 4; i++) {
    const [cx, cy, a0] = CORNER[i],
      R = r[i] + pad,
      ox = x0 + (cx ? W - b - R : b + R),
      oy = y0 + (cy ? H - b - R : b + R)
    for (let j = 0; j < ARC; j++) {
      const a = a0 + (j / (ARC - 1)) * (Math.PI / 2)
      out.push([ox + Math.cos(a) * R, oy + Math.sin(a) * R])
    }
    // the side to the next corner, swollen
    const n = (i + 1) % 4,
      Rn = r[n] + pad,
      from = out.at(-1),
      to = [[x0 + W - b - Rn, y0 + b], [x0 + W - b, y0 + H - b - Rn], [x0 + b + Rn, y0 + H - b], [x0 + b, y0 + b + Rn]][i],
      nx = [0, 1, 0, -1][i],
      ny = [-1, 0, 1, 0][i],
      dent = S.dent?.[0] === i ? S.dent[1] * least + b : 0,
      // a side with no length left has nothing to swell
      swell = (b - dent) * Math.min(1, Math.hypot(to[0] - from[0], to[1] - from[1]) / (b * 12 || 1))
    for (let j = 1; j <= SIDE; j++) {
      const k = j / (SIDE + 1),
        out2 = swell * Math.sin(Math.PI * k)
      out.push([from[0] + (to[0] - from[0]) * k + nx * out2, from[1] + (to[1] - from[1]) * k + ny * out2])
    }
  }
  if (S.tail)
    for (const p of out) {
      const t = Math.max(0, 1 - p[0] / (h * 1.5))
      p[1] += t * t * h * S.tail
    }
  return out
}
const n1 = v => Math.round(v * 10) / 10
/** A closed smooth line through points. Each handle is a third of its own piece, so a long side never overshoots into a short corner. */
export function smooth(P) {
  const n = P.length,
    gap = P.map((b, i) => Math.hypot(P[(i + 1) % n][0] - b[0], P[(i + 1) % n][1] - b[1])),
    lean = P.map((b, i) => {
      const h = (i + n - 1) % n,
        x = P[(i + 1) % n][0] - P[h][0],
        y = P[(i + 1) % n][1] - P[h][1],
        d = Math.hypot(x, y) || 1
      return [x / d / 3, y / d / 3]
    })
  let d = `M${n1(P[0][0])} ${n1(P[0][1])}`
  for (let i = 0; i < n; i++) {
    const c = P[(i + 1) % n],
      g = gap[i],
      [bx, by] = lean[i],
      [cx, cy] = lean[(i + 1) % n]
    d += `C${n1(P[i][0] + bx * g)} ${n1(P[i][1] + by * g)} ${n1(c[0] - cx * g)} ${n1(c[1] - cy * g)} ${n1(c[0])} ${n1(c[1])}`
  }
  return d + 'Z'
}
export const shapePath = (w, h, shape, pad) => smooth(ring(w, h, shape, pad))

/**
 * The skin between two drops that are about to join or have just parted, as a path; '' when they are too far apart.
 * a, b: [x, y, radius]. reach: how far the skin stretches, as a part of both radii.
 */
export function membrane(a, b, reach = 1.4) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(dx, dy),
    far = (a[2] + b[2]) * reach
  if (d > far || d <= Math.abs(a[2] - b[2])) return ''
  const gap = Math.max(0, d - a[2] - b[2]) / Math.max(1, far - a[2] - b[2]),
    spread = 1.15 - 0.75 * gap, // the nearer they are, the wider the neck
    t = Math.atan2(dy, dx),
    at = ([x, y, r], ang) => [x + Math.cos(ang) * r, y + Math.sin(ang) * r],
    p1 = at(a, t - spread),
    p2 = at(a, t + spread),
    q1 = at(b, t + Math.PI + spread),
    q2 = at(b, t + Math.PI - spread),
    hold = Math.min(1.3, d / (a[2] + b[2])) * 0.62 * (1 - gap * 0.25),
    pull = (p, r, ang) => [p[0] + Math.cos(ang) * r * hold, p[1] + Math.sin(ang) * r * hold],
    h1 = pull(p1, a[2], t - spread + Math.PI / 2),
    h2 = pull(p2, a[2], t + spread - Math.PI / 2),
    g1 = pull(q1, b[2], t + Math.PI + spread - Math.PI / 2),
    g2 = pull(q2, b[2], t + Math.PI - spread + Math.PI / 2),
    s = p => p.map(n1).join(' ')
  return `M${s(p1)}C${s(h1)} ${s(g1)} ${s(q1)}L${s(q2)}C${s(g2)} ${s(h2)} ${s(p2)}Z`
}

/** A stem from one point to another, thick at both ends and thin between, bent by `bend` pixels to its left. */
export function stem([x0, y0], [x1, y1], w0 = 10, w1 = 6, bend = 0) {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1,
    ux = (x1 - x0) / d,
    uy = (y1 - y0) / d,
    [nx, ny] = [-uy, ux],
    mx = (x0 + x1) / 2 + nx * bend,
    my = (y0 + y1) / 2 + ny * bend,
    thin = Math.min(w0, w1) * 0.42,
    p = (x, y, s, along = 0) => `${n1(x + nx * s + ux * along)} ${n1(y + ny * s + uy * along)}`
  return `M${p(x0, y0, w0)}C${p(x0, y0, thin, d * 0.12)} ${p(mx, my, thin, -d * 0.16)} ${p(mx, my, thin)}S${p(x1, y1, thin, -d * 0.12)} ${p(x1, y1, w1)}L${p(x1, y1, -w1)}C${p(x1, y1, -thin, -d * 0.12)} ${p(mx, my, -thin, d * 0.16)} ${p(mx, my, -thin)}S${p(x0, y0, -thin, d * 0.12)} ${p(x0, y0, -w0)}Z`
}

/**
 * A streak along a closed outline, thick in the middle and gone at both ends. P: its points; Q: the same points a little further in.
 * from and long are parts of the way round, 0 to 1.
 */
export function ribbon(P, Q, wide, from, long) {
  const way = [0],
    N = P.length
  for (let i = 1; i <= N; i++) way.push(way[i - 1] + Math.hypot(P[i % N][0] - P[i - 1][0], P[i % N][1] - P[i - 1][1]))
  const at = k => {
      const d = (((k % 1) + 1) % 1) * way[N]
      let i = 1
      while (i < N && way[i] < d) i++
      const f = (d - way[i - 1]) / (way[i] - way[i - 1] || 1),
        mid = L => [0, 1].map(j => L[i - 1][j] + (L[i % N][j] - L[i - 1][j]) * f),
        [p, q] = [mid(P), mid(Q)],
        far = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
      return [...p, (q[0] - p[0]) / far, (q[1] - p[1]) / far]
    },
    one = [],
    two = [],
    n = Math.max(6, Math.round(long * 420))
  for (let i = 0; i <= n; i++) {
    const [x, y, nx, ny] = at(from + (long * i) / n),
      t = (wide / 2) * Math.max(0, Math.sin((Math.PI * i) / n)) ** 0.7
    one.push([x - nx * t, y - ny * t])
    two.unshift([x + nx * t, y + ny * t])
  }
  return 'M' + [...one, ...two].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'
}
