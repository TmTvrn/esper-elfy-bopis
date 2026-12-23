// Floor outlines as [[x,z],...]
export const insidePolygon = (points, x, z) => {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[i],
      [bx, bz] = points[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
  }
  return inside
}
export const polygonArea = points =>
  Math.abs(
    points.reduce((s, p, i) => {
      const q = points[(i + 1) % points.length]
      return s + p[0] * q[1] - q[0] * p[1]
    }, 0),
  ) / 2
// How far a point is from the nearest edge, inside or out.
export const edgeDistance = (points, x, z) => {
  let nearest = 1e9
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[i],
      [bx, bz] = points[j],
      dx = bx - ax,
      dz = bz - az,
      u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    nearest = Math.min(nearest, Math.hypot(x - ax - u * dx, z - az - u * dz))
  }
  return nearest
}
