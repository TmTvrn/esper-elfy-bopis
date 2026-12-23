// Between two numbers, and along a round curve.
import * as T from 'three'
export const lerp = (a, b, t) => a + (b - a) * t
/** n+1 points along a round curve through ps. */
export const smoothPoints = (ps, n) => {
  const c = new T.CatmullRomCurve3(
    ps.map(p => new T.Vector3(...p)),
    false,
    'centripetal',
  )
  return Array.from({length: n + 1}, (_, i) => {
    const v = c.getPoint(i / n)
    return [v.x, v.y, v.z]
  })
}
