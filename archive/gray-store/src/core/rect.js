// Floor rectangles as [x0, z0, x1, z1].

/** The smallest rectangle holding both. Either may be missing. */
export function unionRect(a, b) {
  if (!a) return b ?? null;
  if (!b) return a;
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}

/** Sorted corners of the rectangle between two (x, z) points. */
export function rectFrom(from, to) {
  return {
    x0: Math.min(from[0], to[0]), z0: Math.min(from[1], to[1]),
    x1: Math.max(from[0], to[0]), z1: Math.max(from[1], to[1]),
  };
}
