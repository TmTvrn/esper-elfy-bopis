// From a few points to a path a cart can follow: find the open way, then pull it tight like a rubber band that
// keeps its distance from things, which is what gives the lines their long bends.
const WANT = 0.85, // room either side that a line looks for, meters
  LEAST = 0.42, // and what it will squeeze through
  PULL = 180 // passes of smoothing

/** Meters of free floor round a point, blended between the four nearest cells. */
export function roomAt(nav, x, z) {
  const s = 0.25,
    u = (x - nav.grid.x0) / s - 0.5,
    v = (z - nav.grid.z0) / s - 0.5,
    i = Math.floor(u),
    j = Math.floor(v),
    at = (a, b) => (a < 0 || b < 0 || a >= nav.w || b >= nav.h ? 0 : Math.max(0, nav.clear[b * nav.w + a])),
    f = u - i,
    g = v - j
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g
}

export function snap(nav, [x, z]) {
  return nav.stand(x, z, 4, null, 0.6) || nav.stand(x, z, 4, null, LEAST)
}

/** The way from a to b that stays in the open (A* over the floor cells near them), or null. */
export function trackBetween(nav, a, b) {
  for (const margin of [6, 18]) {
    const path = search(nav, a, b, margin)
    if (path) return path
  }
  return null
}

function search(nav, a, b, margin) {
  const S = 0.25,
    {w, h, clear, grid} = nav,
    cell = (x, z) => [Math.floor((x - grid.x0) / S), Math.floor((z - grid.z0) / S)],
    [ai, aj] = cell(...a),
    [bi, bj] = cell(...b),
    m = Math.ceil(margin / S),
    i0 = Math.max(0, Math.min(ai, bi) - m),
    j0 = Math.max(0, Math.min(aj, bj) - m),
    W = Math.min(w - 1, Math.max(ai, bi) + m) - i0 + 1,
    H = Math.min(h - 1, Math.max(aj, bj) + m) - j0 + 1
  const cost = new Float64Array(W * H).fill(Infinity),
    from = new Int32Array(W * H).fill(-1),
    heap = [],
    start = (aj - j0) * W + ai - i0,
    goal = (bj - j0) * W + bi - i0
  const push = (f, c) => {
    let i = heap.length
    heap.push([f, c])
    for (; i && heap[(i - 1) >> 1][0] > f; i = (i - 1) >> 1) heap[i] = heap[(i - 1) >> 1]
    heap[i] = [f, c]
  }
  const pop = () => {
    const top = heap[0],
      last = heap.pop(),
      n = heap.length
    if (n) {
      let i = 0
      for (;;) {
        let c = 2 * i + 1
        if (c >= n) break
        if (c + 1 < n && heap[c + 1][0] < heap[c][0]) c++
        if (heap[c][0] >= last[0]) break
        heap[i] = heap[c]
        i = c
      }
      heap[i] = last
    }
    return top
  }
  cost[start] = 0
  push(0, start)
  while (heap.length) {
    const [, c] = pop()
    if (c === goal) {
      const out = []
      for (let k = c; k >= 0; k = from[k]) out.push([grid.x0 + ((k % W) + i0 + 0.5) * S, grid.z0 + (Math.floor(k / W) + j0 + 0.5) * S])
      return out.reverse()
    }
    const i = c % W,
      j = (c - i) / W
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const x = i + di,
          y = j + dj
        if ((!di && !dj) || x < 0 || y < 0 || x >= W || y >= H) continue
        const n = y * W + x,
          room = clear[(y + j0) * w + x + i0]
        if (room < LEAST) continue
        const tight = Math.max(0, WANT - room),
          g = cost[c] + (di && dj ? Math.SQRT2 : 1) * S * (1 + 14 * tight * tight + 2 * tight)
        if (g < cost[n]) {
          cost[n] = g
          from[n] = c
          push(g + Math.hypot(x + i0 - bi, y + j0 - bj) * S, n)
        }
      }
  }
  return null
}

/** Cut out the places where a path goes into a corner and comes straight back. */
export function unhook(path) {
  const out = []
  for (let i = 0; i < path.length; i++) {
    out.push(path[i])
    for (let j = Math.min(path.length - 1, i + 80); j > i + 5; j--)
      if (Math.hypot(path[j][0] - path[i][0], path[j][1] - path[i][1]) < 0.55) {
        i = j - 1
        break
      }
  }
  return out
}

/** The same path with points evenly spaced. */
export function resample(path, step, closed) {
  const P = closed ? [...path, path[0]] : path,
    out = [P[0]]
  let left = step
  for (let i = 1; i < P.length; i++) {
    const [x0, z0] = P[i - 1],
      [x1, z1] = P[i],
      d = Math.hypot(x1 - x0, z1 - z0)
    let at = left
    for (; at <= d; at += step) out.push([x0 + ((x1 - x0) * at) / d, z0 + ((z1 - z0) * at) / d])
    left = at - d
  }
  const end = P.at(-1),
    last = out.at(-1),
    short = Math.hypot(end[0] - last[0], end[1] - last[1]) < step / 2
  if (closed) {
    if (short) out.pop()
  } else if (short) out[out.length - 1] = end
  else out.push(end)
  return out
}

/** Smooth a path without letting it into anything. */
export function relax(nav, path, closed, step) {
  let P = path.map(p => [...p])
  for (let pass = 0; pass < PULL; pass++) {
    const n = P.length
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
      const p = P[i],
        a = P[(i - 1 + n) % n],
        b = P[(i + 1) % n],
        here = roomAt(nav, p[0], p[1])
      const x = p[0] + ((a[0] + b[0]) / 2 - p[0]) * 0.6,
        z = p[1] + ((a[1] + b[1]) / 2 - p[1]) * 0.6
      if (roomAt(nav, x, z) >= Math.min(0.7, here)) {
        p[0] = x
        p[1] = z
      }
      if (here < WANT) {
        // ease off whatever is close
        const gx = roomAt(nav, p[0] + 0.2, p[1]) - roomAt(nav, p[0] - 0.2, p[1]),
          gz = roomAt(nav, p[0], p[1] + 0.2) - roomAt(nav, p[0], p[1] - 0.2),
          g = Math.hypot(gx, gz)
        if (g > 0.03) {
          p[0] += (gx / g) * 0.04
          p[1] += (gz / g) * 0.04
        }
      }
    }
    if (pass % 30 === 29) P = resample(P, step, closed) // spacing drifts as the band shortens
  }
  return P
}
