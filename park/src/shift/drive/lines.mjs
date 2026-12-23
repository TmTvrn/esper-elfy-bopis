// Finds the line under a wheel. The lines are cut into short samples once and sorted into square meters, so asking costs nothing.
import {wrapAngle} from '../../core/math.mjs'
const EVERY = 0.25,
  CORNER = 1.7 // a hard corner in the plan is ridden as a bend this wide

/** A path with its hard corners rounded off and a point every quarter meter. Drawing a line from this shows what is ridden. */
export function smoothLine(path, closed) {
  const n = path.length,
    out = [],
    put = (x, z) => {
      const p = out.at(-1)
      if (!p || Math.hypot(p[0] - x, p[1] - z) > 1e-4) out.push([x, z])
    }
  for (let i = 0; i < n; i++) {
    const p = path[i],
      a = path[i ? i - 1 : closed ? n - 1 : 0],
      b = path[i < n - 1 ? i + 1 : closed ? 0 : i],
      la = Math.hypot(a[0] - p[0], a[1] - p[1]),
      lb = Math.hypot(b[0] - p[0], b[1] - p[1])
    const bend = la && lb ? Math.abs(wrapAngle(Math.atan2(b[0] - p[0], b[1] - p[1]) - Math.atan2(p[0] - a[0], p[1] - a[1]))) : 0
    if (bend < 0.3) {
      put(...p)
      continue
    }
    const c = Math.min(CORNER, la / 2, lb / 2)
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        u = 1 - t,
        w = [(u * u * c) / la, (t * t * c) / lb]
      put(p[0] + (a[0] - p[0]) * w[0] + (b[0] - p[0]) * w[1], p[1] + (a[1] - p[1]) * w[0] + (b[1] - p[1]) * w[1])
    }
  }
  if (closed) out.push(out[0])
  const even = [out[0]]
  let left = EVERY
  for (let i = 1; i < out.length; i++) {
    const [x0, z0] = out[i - 1],
      [x1, z1] = out[i],
      d = Math.hypot(x1 - x0, z1 - z0)
    let at = left
    for (; at <= d; at += EVERY) even.push([x0 + ((x1 - x0) * at) / d, z0 + ((z1 - z0) * at) / d])
    left = at - d
  }
  return even
}

/** near(l, x, z, way) gives {id, off, way, bend, d}: off is meters to the right of the line, way its direction, bend its turning in rad/m. */
export function createLineFinder(lines) {
  const floors = {}
  for (const line of lines) {
    const pts = smoothLine(line.path, line.closed),
      n = pts.length
    if (n < 3) continue
    const at = i => pts[line.closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))],
      way = i => Math.atan2(at(i + 1)[0] - at(i - 1)[0], at(i + 1)[1] - at(i - 1)[1]),
      floor = (floors[line.l] ??= {cells: new Map(), all: []})
    pts.forEach(([x, z], i) => {
      const s = {
          line,
          x,
          z,
          way: way(i),
          bend: wrapAngle(way(i + 2) - way(i - 2)) / (4 * EVERY),
          end: !line.closed && (i < 2 || i > n - 3),
        },
        key = Math.floor(x) * 4096 + Math.floor(z)
      let list = floor.cells.get(key)
      if (!list) floor.cells.set(key, (list = []))
      list.push(s)
    })
  }
  return {
    near(l, x, z, way, reach) {
      const floor = floors[l]
      if (!floor) return null
      let best = null,
        bd = reach * reach
      const i0 = Math.floor(x - reach),
        i1 = Math.floor(x + reach),
        j0 = Math.floor(z - reach),
        j1 = Math.floor(z + reach)
      for (let i = i0; i <= i1; i++)
        for (let j = j0; j <= j1; j++) {
          const list = floor.cells.get(i * 4096 + j)
          if (!list) continue
          for (const s of list) {
            const d = (s.x - x) ** 2 + (s.z - z) ** 2
            if (d >= bd) continue
            // Where two lines cross, the one you travel along counts.
            if (Math.abs(Math.cos(s.way - way)) < 0.7) continue
            bd = d
            best = s
          }
        }
      if (!best) return null
      const with_ = Math.cos(best.way - way) >= 0,
        w = with_ ? best.way : wrapAngle(best.way + Math.PI),
        off = (x - best.x) * Math.cos(w) - (z - best.z) * Math.sin(w)
      return {id: best.line.id, kind: best.line.kind, off, way: w, bend: with_ ? best.bend : -best.bend, end: best.end}
    },
  }
}
