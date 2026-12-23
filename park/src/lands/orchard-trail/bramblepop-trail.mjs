// The Bramblepop stepping stones from the Mudberry kids' gate (x 15.4-17.4, z 40.4) south to the lava path. Product sheets #341-342.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY} from './ember-peak/kit.mjs'
import {tau} from '../../core/math.mjs'

export function buildBramblepopTrail() {
  const {put, group} = ctx
  // ================= 341-342 BRAMBLEPOP stepping-stone trail (grouped with Mudberry) =================
  // Domed, porous play stones in blue (rings), orange (waves), yellow (nested triangles) and purple (clover), hopping from the Mudberry
  // kids' gate (x 15.4-17.4, z 40.4) south to meet the lava path at its first bend. Group 'bramble2'.
  group('bramble2')
  const BLUE = '#2f47c4',
    ORG = '#f0562e',
    YEL = '#f2b92a',
    PUR = '#8a3fc4'
  const tint = (c, f) => {
    const col = new T.Color(c)
    col.offsetHSL(0, 0, f)
    return '#' + col.getHexString()
  }
  const trail = [
    [16.35, 39.75, BLUE],
    [16.9, 38.95, ORG],
    [16.3, 38.1, YEL],
    [16.85, 37.25, PUR],
    [16.35, 36.4, BLUE],
    [16.8, 35.55, ORG],
    [16.2, 34.7, YEL],
    [16.7, 33.8, PUR],
    [16.35, 32.9, BLUE],
    [16.9, 32.05, ORG],
  ]
  trail.forEach(([x, z, col], i) => {
    const r = 0.3 + 0.04 * randomAt(i + 40),
      h = 0.17 + 0.02 * randomAt(i + 41),
      ry = randomAt(i + 42) * tau
    put('dome', x, FY, z, r, h, r, col, 0, ry, 0)
    const ring = (f, c2, sy = 1) => put('band', x, FY + h * Math.sqrt(1 - f * f) + 0.01, z, r * f, r * f, 1.6, c2, Math.PI / 2, 0, 0)
    if (col === BLUE) {
      for (const f of [0.28, 0.52, 0.76]) ring(f, tint(col, 0.07))
    } else if (col === ORG) {
      for (const f of [0.3, 0.55, 0.8])
        put(
          'band',
          x + (f - 0.5) * 0.06,
          FY + h * Math.sqrt(1 - f * f) + 0.01,
          z,
          r * f,
          r * f * 0.8,
          1.6,
          tint(col, 0.07),
          Math.PI / 2,
          ry,
          0,
        )
    } else if (col === YEL) {
      for (const s of [0.55, 0.32]) {
        const y = FY + h * (1 - s * s * 0.8) + 0.012
        for (let e = 0; e < 3; e++) {
          const a = (e * tau) / 3 + ry,
            m = s * r * 0.55
          put(
            'box',
            x + cos(a + Math.PI / 3) * m * 0.5 * 1.0 + cos(a) * 0,
            y,
            z + sin(a + Math.PI / 3) * m * 0.5,
            s * r * 1.0,
            0.025,
            0.035,
            tint(col, 0.08),
            0,
            -(a + Math.PI / 3) + Math.PI / 2,
            0,
          )
        }
      }
    } else {
      for (let e = 0; e < 4; e++) {
        const a = (e * tau) / 4 + ry
        put('seed', x + cos(a) * r * 0.3, FY + h * 0.9, z + sin(a) * r * 0.3, r * 0.2, r * 0.16, r * 0.2, tint(col, 0.07))
      }
      put('seed', x, FY + h * 0.97, z, r * 0.18, r * 0.1, r * 0.18, tint(col, 0.1))
    }
    for (let p = 0; p < 7; p++) {
      const a = randomAt(i * 9 + p) * tau,
        rr = r * (0.35 + 0.55 * randomAt(i * 9 + p + 3))
      put(
        'seed',
        x + cos(a) * rr,
        FY + h * Math.sqrt(Math.max(0, 1 - (rr / r) ** 2)) * 0.97,
        z + sin(a) * rr,
        0.016,
        0.008,
        0.016,
        tint(col, -0.22),
      )
    } // pores
  })
  group('volcano2')
}
