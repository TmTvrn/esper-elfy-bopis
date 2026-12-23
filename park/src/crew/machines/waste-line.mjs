// The waste line: a capsule in a glass pipe.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {PI} from '../../core/prop-kit.mjs'
import {clamp} from '../../core/math.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add, model} from '../../motion/machine-kit.mjs'

// A glass pipe under the vault of Works Walk and up through it, then out of the yard's east wall into the chutes.
export function runWasteLine() {
  const glassM = new T.MeshStandardMaterial({
    color: '#bfefff',
    emissive: '#1d4a5c',
    transparent: true,
    opacity: 0.36,
    roughness: 0.1,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const run = (level, name, pts, every_, speed, drop) =>
    runNearCamera(name, level, () => {
      const s = [0]
      for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k])))
      const L = s.at(-1),
        pipe = new T.Group(),
        up = new T.Vector3(0, 1, 0),
        rings = model(b => {
          for (let d = 0; d <= L + 0.01; d += L / Math.ceil(L / 2.4)) {
            let i = 1
            while (s[i] < d - 0.001) i++
            const a = pts[i - 1],
              c = pts[i],
              f = (d - s[i - 1]) / (s[i] - s[i - 1]),
              p = a.map((v, k) => v + (c[k] - v) * f),
              vert = Math.abs(c[1] - a[1]) > 0.1
            b.ring(0.25, 0.035, p[0], p[1], p[2], {
              c: '#e2b45c',
              n: 14,
              m: 5,
              ...(vert ? {rx: PI / 2} : {ry: Math.atan2(c[2] - a[2], c[0] - a[0]) + PI / 2}),
            })
          }
        })
      pipe.add(rings)
      for (let i = 1; i < pts.length; i++) {
        const a = V(...pts[i - 1]),
          b = V(...pts[i]),
          m = new T.Mesh(new T.CylinderGeometry(0.23, 0.23, a.distanceTo(b), 12, 1, true), glassM)
        m.position.lerpVectors(a, b, 0.5)
        m.quaternion.setFromUnitVectors(up, b.sub(a).normalize())
        pipe.add(m)
      }
      add(level, pipe, name + ' pipe')
      const capsule = add(
        level,
        model(b => {
          b.cyl(0.19, 0.5, 0, 0, 0, {c: ['#7dff9a', '#c9ffd8'], glow: true, n: 10})
          for (const v of [-0.29, 0.29]) b.cyl(0.205, 0.09, 0, v, 0, {c: '#ffd54a', glow: true, n: 10})
          b.cyl(0.195, 0.06, 0, 0, 0, {c: '#1f6b46', n: 10})
        }),
        'bin capsule',
      )
      capsule.add(
        new T.Mesh(
          new T.IcosahedronGeometry(0.46, 1),
          new T.MeshBasicMaterial({color: '#2f8f5c', transparent: true, opacity: 0.45, depthWrite: false, blending: T.AdditiveBlending}),
        ),
      )
      capsule.traverse(o => {
        o.userData.moving = true
      })
      return t => {
        const d = ((t + every_ - 2) % every_) * speed
        capsule.visible = d < L + (drop ? 1 : 0)
        if (!capsule.visible) return
        let i = 1
        while (i < s.length - 1 && s[i] < d) i++
        const a = V(...pts[i - 1]),
          b = V(...pts[i]),
          f = clamp((d - s[i - 1]) / (s[i] - s[i - 1]))
        capsule.position.lerpVectors(a, b, f)
        capsule.quaternion.setFromUnitVectors(up, b.sub(a).normalize())
      }
    })
  const B = ctx.D.levels.B
  run('B', 'waste line', [[24, B + 3.3, 55.7], [-42, B + 3.3, 55.7], [-42, B + 4.45, 55.7]], 17, 7)
  run('0', 'waste drop', [[-57.2, 3.2, 89.95], [-61.06, 3.2, 89.95], [-61.06, 2.05, 89.95]], 17, 3.4, true)
}
