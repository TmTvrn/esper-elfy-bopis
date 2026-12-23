// Where a person can stand on one level: a bitmap of 12.5 cm cells. Walls and fixtures are boxes burned into it.
export const CELL = 0.125
export class Grid {
  constructor(level, y, x0, z0, x1, z1) {
    this.level = level
    this.y = y
    this.x0 = x0
    this.z0 = z0
    this.w = Math.ceil((x1 - x0) / CELL)
    this.h = Math.ceil((z1 - z0) / CELL)
    this.open = new Uint8Array(this.w * this.h)
  }
  /** Cell range of a box. A thin wall still covers one cell. */
  span(x, z, w, d) {
    const a = (v, o) => (v - o) / CELL,
      i = Math.floor(a(x, this.x0) + 0.3),
      j = Math.floor(a(z, this.z0) + 0.3)
    return [i, Math.max(i, Math.ceil(a(x + w, this.x0) - 0.3) - 1), j, Math.max(j, Math.ceil(a(z + d, this.z0) - 0.3) - 1)]
  }
  rect([x, z, w, d], value) {
    let [i0, i1, j0, j1] = this.span(x, z, w, d)
    i0 = Math.max(0, i0)
    j0 = Math.max(0, j0)
    i1 = Math.min(this.w - 1, i1)
    j1 = Math.min(this.h - 1, j1)
    for (let j = j0; j <= j1; j++) if (i1 >= i0) this.open.fill(value, j * this.w + i0, j * this.w + i1 + 1)
  }
  /** Block a straight strip from a to b, between two offsets to the right of the way walked. */
  line(a, b, o0, o1) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      n = Math.hypot(dx, dz) || 1,
      rx = dz / n,
      rz = -dx / n,
      m = Math.ceil((n / CELL) * 1.5),
      k = Math.max(1, Math.ceil((Math.abs(o1 - o0) / CELL) * 1.5))
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= k; j++) {
        const o = o0 + ((o1 - o0) * j) / k,
          c = this.cell(a[0] + (dx * i) / m + rx * o, a[1] + (dz * i) / m + rz * o)
        if (c >= 0) this.open[c] = 0
      }
  }
  disc(cx, cz, r, value) {
    for (let j = 0; j < this.h; j++)
      for (let i = 0; i < this.w; i++) {
        const x = this.x0 + (i + 0.5) * CELL - cx,
          z = this.z0 + (j + 0.5) * CELL - cz
        if (x * x + z * z < r * r) this.open[j * this.w + i] = value
      }
  }
  cell(x, z) {
    const i = Math.floor((x - this.x0) / CELL),
      j = Math.floor((z - this.z0) / CELL)
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i
  }
  free(x, z) {
    const c = this.cell(x, z)
    return c >= 0 && this.open[c] === 1
  }
  /** Push a circle out of every blocked cell it touches, deepest first, so walls slide without snagging. */
  resolve(p, r) {
    let hit = false
    for (let n = 0; n < 8; n++) {
      const i0 = Math.floor((p.x - r - this.x0) / CELL),
        i1 = Math.floor((p.x + r - this.x0) / CELL)
      const j0 = Math.floor((p.z - r - this.z0) / CELL),
        j1 = Math.floor((p.z + r - this.z0) / CELL)
      let best = 0,
        bx = 0,
        bz = 0
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          if (i >= 0 && j >= 0 && i < this.w && j < this.h && this.open[j * this.w + i]) continue
          const x = this.x0 + i * CELL,
            z = this.z0 + j * CELL
          let dx = p.x - Math.min(x + CELL, Math.max(x, p.x)),
            dz = p.z - Math.min(z + CELL, Math.max(z, p.z))
          const dist = Math.hypot(dx, dz)
          if (dist < 1e-9) {
            // centre inside a blocked cell: leave by the nearest open neighbour
            dx = p.x - x - CELL / 2
            dz = p.z - z - CELL / 2
            if (r + CELL > best) {
              best = r
              const m = Math.hypot(dx, dz) || 1
              bx = dx / m
              bz = dz / m || (!dx ? 1 : 0)
            }
          } else if (r - dist > best) {
            best = r - dist
            bx = dx / dist
            bz = dz / dist
          }
        }
      if (best < 1e-6) return hit
      hit = true
      p.x += bx * (best + 1e-6)
      p.z += bz * (best + 1e-6)
    }
    return hit
  }
}
