// A frame turned to face any heading: u runs left to right as seen from outside, h is height above the floor, v is out of the face.
// Displays are drawn in it with part() and, on tilted panels, plane().
import {cos, sin} from '../core/scene-context.mjs'
import {turnY, turnZ, turnX} from '../core/quaternions.mjs'
import {PI} from '../core/math.mjs'
export const turnedFrame = put =>
  function frame(cx, fy, cz, th) {
    const ry = th + PI / 2,
      tx = -sin(th),
      tz = cos(th),
      nx = cos(th),
      nz = sin(th)
    const at = (u, h, v) => [cx + u * tx + v * nx, fy + h, cz + u * tz + v * nz]
    const part = (k, u, h, v, w, hh, d, c, roll = 0, tilt = 0, lit = false) => {
      const [X, Y, Z] = at(u, h, v)
      if (!roll && !tilt) put(k, X, Y, Z, w, hh, d, c, 0, ry, 0, lit)
      else put(k, X, Y, Z, w, hh, d, c, turnY(ry).multiply(turnZ(roll)).multiply(turnX(tilt)), 0, 0, lit)
    }
    // A plane tilted about the u axis at (u0,h0,v0). Plane coords: a along u, b up the slope, c out of the surface.
    // tilt < 0 leans the top away from the shopper (the surface faces up and toward them). pre turns a post or dome to face c.
    function plane(u0, h0, v0, tilt) {
      const cs = cos(tilt),
        sn = sin(tilt)
      const P = (a, b, c) => at(u0 + a, h0 + b * cs - c * sn, v0 + b * sn + c * cs)
      const p = (k, a, b, c, w, hh, d, col, roll = 0, lit = false, pre = 0) => {
        const [X, Y, Z] = P(a, b, c)
        const q = turnY(ry).multiply(turnX(tilt)).multiply(turnZ(roll))
        if (pre) q.multiply(turnX(pre))
        put(k, X, Y, Z, w, hh, d, col, q, 0, 0, lit)
      }
      return {P, p}
    }
    return {at, part, plane, ry}
  }
