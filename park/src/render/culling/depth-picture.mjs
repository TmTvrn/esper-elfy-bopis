// The depth picture: a small picture of the big opaque faces, W by H texels, painted on the CPU.
// Holds 1/distance of the nearest painted face; 0 is open. After erosion every texel is the farthest of its neighbours,
// so seams, edges and the half-covered texels all count as open.
export function depthPicture(W, H) {
  const raw = new Float32Array(W * H),
    tmp = new Float32Array(W * H),
    levels = []
  for (let l = 0, w = W, h = H; l < 6; l++) {
    levels.push({w, h, d: new Float32Array(w * h)})
    w = (w + 1) >> 1
    h = (h + 1) >> 1
  }
  let painted = 0
  // the coarse levels too: until the first fold nothing counts as covered, or last frame's picture would be consulted
  function clear() {
    raw.fill(0)
    for (const l of levels) l.d.fill(0)
    painted = 0
  }
  // screen-space triangle: x,y in texels, q=1/w
  function tri(ax, ay, aq, bx, by, bq, cx, cy, cq) {
    let t
    if (by < ay) {
      t = ax
      ax = bx
      bx = t
      t = ay
      ay = by
      by = t
      t = aq
      aq = bq
      bq = t
    }
    if (cy < ay) {
      t = ax
      ax = cx
      cx = t
      t = ay
      ay = cy
      cy = t
      t = aq
      aq = cq
      cq = t
    }
    if (cy < by) {
      t = bx
      bx = cx
      cx = t
      t = by
      by = cy
      cy = t
      t = bq
      bq = cq
      cq = t
    }
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if (!(Math.abs(area) > 1e-6)) return
    const dx = ((bq - aq) * (cy - ay) - (cq - aq) * (by - ay)) / area,
      dy = ((cq - aq) * (bx - ax) - (bq - aq) * (cx - ax)) / area
    const y0 = Math.max(0, Math.ceil(ay - 0.5)),
      y1 = Math.min(H - 1, Math.ceil(cy - 0.5) - 1)
    for (let y = y0; y <= y1; y++) {
      const v = y + 0.5
      let l = ax + ((cx - ax) * (v - ay)) / (cy - ay),
        r = v < by ? ax + ((bx - ax) * (v - ay)) / (by - ay) : bx + ((cx - bx) * (v - by)) / (cy - by || 1)
      if (l > r) {
        t = l
        l = r
        r = t
      }
      const x0 = Math.max(0, Math.ceil(l - 0.5)),
        x1 = Math.min(W - 1, Math.ceil(r - 0.5) - 1)
      if (x1 < x0) continue
      let q = aq + dx * (x0 + 0.5 - ax) + dy * (v - ay),
        i = y * W + x0
      for (let x = x0; x <= x1; x++, i++, q += dx) if (q > raw[i]) raw[i] = q
    }
    painted++
  }
  function seal() {
    for (let y = 0; y < H; y++) {
      const o = y * W
      for (let x = 0; x < W; x++) {
        let v = raw[o + x]
        if (x && raw[o + x - 1] < v) v = raw[o + x - 1]
        if (x < W - 1 && raw[o + x + 1] < v) v = raw[o + x + 1]
        tmp[o + x] = v
      }
    }
    const base = levels[0].d
    for (let y = 0; y < H; y++) {
      const o = y * W,
        u = y ? o - W : o,
        d = y < H - 1 ? o + W : o
      for (let x = 0; x < W; x++) {
        let v = tmp[o + x]
        if (tmp[u + x] < v) v = tmp[u + x]
        if (tmp[d + x] < v) v = tmp[d + x]
        base[o + x] = v
      }
    }
    for (let l = 1; l < levels.length; l++) {
      const a = levels[l - 1],
        b = levels[l]
      for (let y = 0; y < b.h; y++) {
        const y0 = 2 * y * a.w,
          y1 = Math.min(2 * y + 1, a.h - 1) * a.w
        for (let x = 0; x < b.w; x++) {
          const x0 = 2 * x,
            x1 = Math.min(2 * x + 1, a.w - 1)
          let v = a.d[y0 + x0]
          if (a.d[y0 + x1] < v) v = a.d[y0 + x1]
          if (a.d[y1 + x0] < v) v = a.d[y1 + x0]
          if (a.d[y1 + x1] < v) v = a.d[y1 + x1]
          b.d[y * b.w + x] = v
        }
      }
    }
  }
  // is every texel of the rectangle nearer than q?
  function covered(x0, y0, x1, y1, q) {
    x0 = x0 < 0 ? 0 : x0 | 0
    y0 = y0 < 0 ? 0 : y0 | 0
    x1 = x1 > W - 1 ? W - 1 : x1 | 0
    y1 = y1 > H - 1 ? H - 1 : y1 | 0
    if (x1 < x0 || y1 < y0) return false
    let l = 0
    while (l < 5 && ((x1 >> l) - (x0 >> l) > 7 || (y1 >> l) - (y0 >> l) > 7)) l++
    const {w, d} = levels[l]
    for (let y = y0 >> l, ye = y1 >> l; y <= ye; y++) for (let x = x0 >> l, xe = x1 >> l; x <= xe; x++) if (d[y * w + x] <= q) return false
    return true
  }
  return {
    clear,
    tri,
    seal,
    covered,
    levels,
    get painted() {
      return painted
    },
  }
}
