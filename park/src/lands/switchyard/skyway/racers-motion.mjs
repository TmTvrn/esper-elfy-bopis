// The racers on the skyway loop of the Switchyard.
import * as T from 'three'
import {V} from '../../../core/scene-context.mjs'
import {runNearCamera} from '../../../motion/near-camera.mjs'
import {plain, mark, add} from '../../../motion/machine-kit.mjs'
import {circuit} from '../../../motion/skyway-circuit.mjs'

const UP = new T.Vector3(0, 1, 0)

// Skyway: three racers on the lap, over the loop and round the hall.
export function runSkyway() {
  runNearCamera('skyway racers', '0', () => {
    const {P, U} = circuit(),
      pts = P.map(p => V(...p)),
      s = [0]
    for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + pts[i].distanceTo(pts[i - 1]))
    const L = s.at(-1)
    const racer = (body, trim) => {
      const g = new T.Group(),
        b = (w, h, d, x, y, z, m) => {
          const o = new T.Mesh(new T.BoxGeometry(w, h, d), m)
          o.position.set(x, y, z)
          g.add(o)
          return o
        }
      const paint = plain(body),
        dark = plain('#1d1636'),
        lit = plain(trim)
      b(0.34, 0.075, 0.17, 0, 0.085, 0, paint)
      b(0.12, 0.05, 0.13, 0.215, 0.075, 0, paint)
      b(0.14, 0.07, 0.12, -0.02, 0.15, 0, lit)
      b(0.05, 0.11, 0.2, -0.17, 0.16, 0, paint)
      b(0.02, 0.03, 0.12, 0.28, 0.075, 0, plain('#fff6c4'))
      const wheel = new T.CylinderGeometry(0.052, 0.052, 0.04, 8).rotateX(Math.PI / 2)
      for (const x of [-0.12, 0.14])
        for (const z of [-0.11, 0.11]) {
          const o = new T.Mesh(wheel, dark)
          o.position.set(x, 0.052, z)
          g.add(o)
        }
      g.scale.setScalar(1.25)
      return add('0', mark(g, 'skyway racer'))
    }
    const cars = [racer('#ff5f2e', '#7ff0e4'), racer('#2a6bff', '#ffd43a'), racer('#ff3898', '#b6ff1f')]
    const F = new T.Vector3(),
      N = new T.Vector3(),
      R = new T.Vector3(),
      M = new T.Matrix4()
    const seg = d => {
      let lo = 0,
        hi = s.length - 1
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1
        s[m] > d ? (hi = m) : (lo = m)
      }
      return lo
    }
    const up = i => (U[i] ? N.set(U[i][0], U[i][1], -U[i][2]) : N.copy(UP))
    return t =>
      cars.forEach((o, k) => {
        const d = (1.4 + t * 3.2 + (k * L) / 3) % L,
          i = seg(d),
          f = (d - s[i]) / (s[i + 1] - s[i] || 1)
        o.position.lerpVectors(pts[i], pts[i + 1], f)
        F.subVectors(pts[i + 1], pts[i]).normalize()
        up(i)
        // The dive runs straight down the west wall: the racer keeps its wheels to the wall.
        if (Math.abs(F.y) > 0.95 && !U[i]) N.set(1, 0, 0)
        R.crossVectors(F, N).normalize()
        N.crossVectors(R, F)
        o.quaternion.setFromRotationMatrix(M.makeBasis(F, N, R))
      })
  })
}
