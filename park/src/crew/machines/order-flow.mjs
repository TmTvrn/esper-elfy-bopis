// Orders on their way out: totes on the belt, parcels in the tubes, pick lamps and the order screens.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {mix, sin, cos} from '../../core/prop-kit.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add, model} from '../../motion/machine-kit.mjs'
import {REAL} from '../../props/back-of-house.mjs'
import {hash, hue, KINDS} from './freight-paint.mjs'
import {LANDS} from '../../core/lands.mjs'
import {TUBES} from '../../props/pack-room-tubes.mjs'

export function runOrderFlow() {
  runNearCamera(
    'hall totes',
    '0',
    () => {
      const list = [0, 1, 2, 3, 4, 5].map(i => {
        const c = hue(i * 5 + 2),
          L = LANDS[KINDS[(i * 5 + 2) % 12]]
        return add(
          '0',
          model(b => {
            b.chamfer(0.62, 0.36, 0.8, 0, 0.18, 0, {c: [mix(c, '#1c1826', 0.25), c], r: 0.05})
            b.box(0.66, 0.06, 0.84, 0, 0.36, 0, {c: L.metal[0]})
            b.box(0.01, 0.1, 0.3, -0.32, 0.2, 0, {c: '#fff4da', glow: true})
          }),
          'belt tote',
        )
      })
      return t =>
        list.forEach((o, i) => {
          const u = (t * 0.75 + i * 1.65 + 0.4) % 9.9
          o.position.set(-45.6, 5.55, -(71.6 - u))
          o.scale.setScalar(Math.min(1, u * 2.5, (9.9 - u) * 2.5))
        })
    },
    [-45.6, 67, 40],
  )
  runNearCamera(
    'parcel tubes',
    '0',
    () => {
      const lines = TUBES.map(path => {
        const s = [0]
        for (let i = 1; i < path.length; i++) s.push(s[i - 1] + Math.hypot(...path[i].map((v, k) => v - path[i - 1][k])))
        return {path, s, L: s.at(-1)}
      })
      const parcel = i =>
        add(
          '0',
          model(b => {
            b.chamfer(0.3, 0.24, 0.26, 0, 0, 0, {c: ['#c98f55', '#e6bd86'], r: 0.03})
            b.box(0.31, 0.07, 0.27, 0, 0, 0, {c: hue(i * 4 + 1), glow: true})
          }),
          'tube parcel',
        )
      const list = lines.flatMap((l, i) => [0, 1].map(k => ({l, o: parcel(i * 2 + k), off: i * 1.3 + k * 2.9})))
      return t => {
        for (const q of list) {
          const d = ((t + q.off) % 5.8) * 6.5,
            {path, s, L} = q.l
          q.o.visible = d < L
          if (d >= L) continue
          let i = 1
          while (s[i] < d) i++
          const f = (d - s[i - 1]) / (s[i] - s[i - 1]),
            a = path[i - 1],
            b = path[i]
          q.o.position.copy(V(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f))
          q.o.rotation.set(d * 1.3, d * 0.7, 0)
        }
      }
    },
    [-63, 15, 35],
  )
  runNearCamera('pick lamps', '0', () => {
    const spots = [],
      floor = ctx.D.levels['0'] + 0.05
    for (const [name, l, x, z, ang = 0, dy = 0] of ctx.P.props) {
      if (l !== '0' || !REAL[name]) continue
      for (const [u, h] of REAL[name]) {
        const v = -0.45
        spots.push({rack: x * 31 + z, p: V(x + u * cos(ang) - v * sin(ang), floor + dy + h - 0.05, z + u * sin(ang) + v * cos(ang)), ang})
      }
    }
    if (!spots.length) return null
    const lamps = add('0', new T.InstancedMesh(new T.BoxGeometry(0.16, 0.07, 0.05), new T.MeshBasicMaterial(), spots.length), 'pick lamps')
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      s = new T.Vector3(),
      c = new T.Color(),
      up = new T.Vector3(0, 1, 0)
    const racks = [...new Set(spots.map(p => p.rack))].map(k => spots.map((p, i) => (p.rack === k ? i : -1)).filter(i => i >= 0))
    let step = -1
    return t => {
      const now = Math.floor(t / 1.1)
      if (now === step) return
      step = now
      const on = new Set(racks.map((r, n) => r[Math.floor(hash(n * 13.1 + Math.floor((now + n) / 2)) * r.length)]))
      spots.forEach((p, i) => {
        const k = on.has(i)
        lamps.setMatrixAt(i, M.compose(p.p, q.setFromAxisAngle(up, p.ang), s.setScalar(k ? 1.7 : 1)))
        lamps.setColorAt(i, c.set(k ? ((now + i) % 3 ? '#7dff9a' : '#ffd54a') : '#2b3a4c'))
      })
      lamps.instanceMatrix.needsUpdate = lamps.instanceColor.needsUpdate = true
    }
  })
  runNearCamera('order screens', '0', () => {
    // Two big ones over the ready shelves: a row per order, its boxes filling until it is ready and leaves.
    const frames = model(b => {
      for (const z of [15.7, 18.55]) {
        b.chamfer(0.08, 0.98, 2.1, -65.1, 2.98, z, {c: ['#1c1826', '#2c4560'], r: 0.02})
        b.box(0.03, 0.84, 1.94, -65.05, 2.98, z, {c: '#0f1a2c', glow: true})
        b.box(0.1, 0.08, 2.16, -65.1, 3.5, z, {c: '#ff9a52'})
      }
    })
    add('0', frames, 'order screen frames')
    const cells = add('0', new T.InstancedMesh(new T.BoxGeometry(0.02, 0.12, 0.17), new T.MeshBasicMaterial(), 2 * 4 * 9), 'order screens')
    const M = new T.Matrix4(),
      c = new T.Color()
    let i = 0
    for (const z of [15.7, 18.55])
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 9; k++) {
          cells.setMatrixAt(i, M.makeTranslation(-65.02, 3.28 - r * 0.2, -(z - 0.8 + k * 0.2)))
          cells.setColorAt(i++, c.set('#22344a'))
        }
    let step = -1
    return t => {
      const now = Math.floor(t / 1.5)
      if (now === step) return
      step = now
      let i = 0
      for (let s = 0; s < 2; s++)
        for (let r = 0; r < 4; r++) {
          const u = (now + s * 5 + r * 3) % 11,
            fill = Math.min(7, u + 1),
            ready = u >= 7
          for (let k = 0; k < 9; k++)
            cells.setColorAt(
              i++,
              c.set(
                k === 0
                  ? hue(s * 4 + r + Math.floor((now + s * 5 + r * 3) / 11))
                  : k === 1
                    ? '#0f1a2c'
                    : k - 2 < fill
                      ? ready
                        ? '#7dff9a'
                        : '#5fe0ff'
                      : '#22344a',
              ),
            )
        }
      cells.instanceColor.needsUpdate = true
    }
  })
}
