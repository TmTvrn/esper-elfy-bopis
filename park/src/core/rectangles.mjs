// Plan-space rectangles minus holes, as in deck().
export function cutRects(parts, holes) {
  for (const [a, b, u, v] of holes) {
    const res = []
    for (const [i, j, r, s] of parts) {
      const X = i + r,
        Z = j + s
      if (a >= X || b >= Z || a + u <= i || b + v <= j) {
        res.push([i, j, r, s])
        continue
      }
      if (j < b) res.push([i, j, r, b - j])
      if (Z > b + v) res.push([i, b + v, r, Z - b - v])
      const p = Math.max(b, j),
        q = Math.min(Z, b + v)
      if (i < a) res.push([i, p, a - i, q - p])
      if (X > a + u) res.push([a + u, p, X - a - u, q - p])
    }
    parts = res
  }
  return parts
}
