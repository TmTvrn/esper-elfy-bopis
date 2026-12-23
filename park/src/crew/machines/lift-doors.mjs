// The lifts, as seen at their doors.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {mix, PI} from '../../core/prop-kit.mjs'
import {clamp} from '../../core/math.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add, model} from '../../motion/machine-kit.mjs'
import {ease, hue} from './freight-paint.mjs'

// Each door is found by looking at the wall in front of it, and gets two glazed leaves. Behind the glass the car runs
// up and down the shaft; when it stops here the leaves slide apart on a lit car with its riders or its load.
const DOORS = [
  // [level, x, north, way the door looks (0 south, 1 east, 2 north, 3 west), width, height, kind]
  ...['0', '1', '2'].flatMap(l => [
    [l, -20.6, 28, 1, 1.66, 2.55, 'guest'],
    [l, 20.6, 28, 3, 1.66, 2.55, 'guest'],
    [l, 0, 48.6, 0, 1.66, 2.55, 'guest'],
  ]),
  ['0', -50.1, 59.8, 2, 2.2, 2.6, 'freight'],
  ['0', -46.3, 59.8, 2, 2.2, 2.6, 'freight'],
  ['B', -36.6, 13, 0, 1.8, 2.35, 'freight'],
  ['B', -33.4, 13, 0, 1.8, 2.35, 'freight'],
  ['B', 33.4, 12, 0, 1.8, 2.35, 'freight'],
  ['B', -42.25, 40.3, 0, 1.8, 2.35, 'guest'],
  ['B', -12.1, 48, 0, 1.8, 2.35, 'guest'],
  ['B', 18.1, 48, 0, 1.8, 2.35, 'guest'],
]

export function runLifts() {
  const ray = new T.Raycaster(),
    meshes = g => {
      const out = []
      g.traverse(o => o.isMesh && out.push(o))
      return out
    },
    N = [[0, -1], [1, 0], [0, 1], [-1, 0]],
    pane = new T.MeshStandardMaterial({color: '#bfefff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false})
  const flat = c => new T.MeshBasicMaterial({color: c}),
    plane = new T.PlaneGeometry(1, 1),
    done = new Map()
  DOORS.forEach(([level, x, z, way, w, h, kind], n) =>
    runNearCamera('lift ' + level + ' ' + x + ' ' + z, level, () => {
      const [nx, nz] = N[way],
        floor = ctx.D.levels[level] + 0.05
      // What is seen looking back at the door from 1.3 m out, above the heads of anyone waiting.
      ray.set(V(x + nx * 1.3, floor + 2.1, z + nz * 1.3), new T.Vector3(-nx, 0, nz))
      ray.far = 2.2
      const seen = []
      for (const [k, g] of Object.entries(ctx.groups))
        if (k.endsWith(level) && !k.startsWith('moves') && !/^(lid|roof|doors|props)/.test(k)) seen.push(...meshes(g))
      const hit = ray.intersectObjects(seen, false)[0]
      if (!hit || hit.distance < 0.7) return null
      const gap = 1.3 - hit.distance + 0.02,
        G = new T.Group()
      G.position.copy(V(x + nx * gap, floor, z + nz * gap))
      G.rotation.y = (way * PI) / 2
      const quad = (color, qw, qh, px, py, pz) => {
        const m = new T.Mesh(plane, flat(color))
        m.scale.set(qw, qh, 1)
        m.position.set(px, py, pz)
        G.add(m)
        return m
      }
      quad('#141222', w, h, 0, h / 2, 0.01)
      for (const u of [-0.3, 0.3]) quad('#3b4a5c', 0.035, h, u, h / 2, 0.015)
      // the car as seen going past: cut to the doorway so it never shows above or below it
      const bits = [
        ['#4c5f86', w - 0.2, h - 0.25, (h - 0.25) / 2 + 0.08, 0.02],
        ['#fff0c8', w - 0.45, 0.14, h - 0.3, 0.024],
        ['#ffd23a', w - 0.2, 0.1, 0.13, 0.024],
        ['#2b3252', 0.55, 0.8, 0.62, 0.026],
        ['#2b3252', 0.4, 0.5, 0.45, 0.028],
      ].map(([c, qw, qh, y, pz], i) => ({m: quad(c, qw, qh, i > 2 ? (i === 3 ? -0.2 : 0.24) : 0, y, pz), qh, y}))
      const load = model(b => {
        if (kind === 'freight') {
          for (const [u, v, s, c] of [[-0.42, 0.14, 0.56, 0], [0.16, 0.14, 0.46, 4], [-0.36, 0.72, 0.4, 7], [0.5, 0.14, 0.34, 2]]) {
            const k = hue(c + n)
            b.chamfer(s, s * 0.85, 0.08, u, v + s * 0.43, 0, {c: [mix(k, '#171522', 0.25), k], r: 0.025})
            b.box(s, 0.05, 0.012, u, v + s * 0.55, -0.045, {c: '#fff4da'})
            b.box(s * 0.3, s * 0.22, 0.012, u, v + s * 0.28, -0.045, {c: '#fff4da'})
          }
          b.box(w - 0.3, 0.1, 0.1, 0, 0.14, 0, {c: '#a8703f'})
        } else
          for (const [u, y, s, i] of [[-0.34, 0, 1, 0], [0.32, 0, 0.82, 5]]) {
            const k = hue(n + i),
              skin = ['#c9f0d0', '#ffd9a8', '#d8c4ff'][(n + i) % 3]
            b.at(
              u,
              y,
              0,
              0,
              () => {
                b.chamfer(0.44, 0.7, 0.08, 0, 0.6, 0, {c: [mix(k, '#171522', 0.2), k], r: 0.035})
                for (const x of [-0.11, 0.11]) b.box(0.12, 0.22, 0.07, x, 0.16, 0, {c: '#2a2440'})
                b.ball(0.27, 0, 1.2, 0, {c: [mix(skin, '#4c5f86', 0.35), skin], detail: 1, s: [1, 0.92, 0.2]})
                for (const x of [-0.1, 0.1]) {
                  b.ball(0.075, x, 1.23, -0.06, {c: '#ffffff', glow: true, detail: 1, s: [1, 1, 0.3]})
                  b.ball(0.035, x, 1.23, -0.085, {c: '#171522', glow: true, detail: 1, s: [1, 1, 0.3]})
                  b.bar([[x * 0.7, 1.42, 0], [x * 1.9, 1.66, 0]], 0.016, {c: skin, n: 4})
                  b.ball(0.045, x * 1.9, 1.67, 0, {c: '#ffd54a', glow: true, detail: 0})
                }
              },
              s,
            )
          }
      })
      load.position.z = 0.03
      G.add(load)
      const leaf = side => {
        const g = model(b => {
          const q = w / 2
          for (const u of [-q / 2 + 0.04, q / 2 - 0.04]) b.box(0.08, h, 0.035, u, h / 2, 0, {c: kind === 'freight' ? '#98a3b4' : '#e2b45c'})
          for (const [v, t] of [[0.3, 0.6], [h - 0.08, 0.16], [1.05, 0.07]])
            b.box(q, t, 0.035, 0, v, 0, {c: kind === 'freight' ? '#aab4c2' : '#8d5a2b'})
          b.box(0.035, 0.3, 0.02, -side * (q / 2 - 0.08), 1.2, -0.03, {c: '#1f2433'})
        })
        const glass = new T.Mesh(plane, pane)
        glass.scale.set(w / 2 - 0.1, h - 0.75, 1)
        glass.position.set(0, 0.6 + (h - 0.75) / 2, 0)
        g.add(glass)
        g.position.set((side * w) / 4, 0, 0.06)
        G.add(g)
        return g
      }
      const leaves = [leaf(-1), leaf(1)]
      const arrows = [0, 1].map(i => {
        const m = new T.Mesh(new T.CircleGeometry(0.1, 3), new T.MeshBasicMaterial({color: '#3b4a5c', side: T.DoubleSide}))
        m.position.set(i ? 0.15 : -0.15, h + 0.16, 0.06)
        m.rotation.z = i ? -PI / 2 : PI / 2
        G.add(m)
        return m
      })
      add(level, G, 'lift car')
      const PERIOD = 20 + (n % 4) * 4,
        phase = n * 7.3,
        OPEN = 10
      return t => {
        const T0 = t + phase,
          u = ((T0 % PERIOD) + PERIOD) % PERIOD,
          up = Math.floor(T0 / PERIOD) & 1 ? 1 : -1
        const open = ease((u - 0.6) / 1.3) * (1 - ease((u - OPEN + 1.3) / 1.3))
        // here until the doors have closed, then away along the shaft and back again
        const away = clamp((u - OPEN) / 2.2),
          back = clamp((u - PERIOD + 2.2) / 2.2),
          off = u < OPEN ? 0 : u < PERIOD - 2.2 ? away * away * h : -(1 - back) * (1 - back) * h
        for (const q of bits) {
          const y = q.y + off * up,
            lo = Math.max(0.02, y - q.qh / 2),
            hi = Math.min(h - 0.02, y + q.qh / 2)
          q.m.visible = hi > lo
          q.m.position.y = (lo + hi) / 2
          q.m.scale.y = Math.max(0.001, hi - lo)
        }
        load.visible = off === 0
        if (load.visible) bits[3].m.visible = bits[4].m.visible = false
        leaves[0].position.x = -w / 4 - open * w * 0.46
        leaves[1].position.x = w / 4 + open * w * 0.46
        for (const l of leaves) l.scale.x = 1 - 0.82 * open
        arrows.forEach((m, i) =>
          m.material.color.set((i === 0) === up > 0 ? (u < OPEN ? '#7dff9a' : Math.floor(t * 3) % 2 ? '#ffb03a' : '#3b4a5c') : '#3b4a5c'),
        )
      }
    }),
  )
}
