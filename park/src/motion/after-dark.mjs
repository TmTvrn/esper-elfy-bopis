// What comes out after dark: each land keeps one small thing of its own that moves, gathered round its own lamps.
// The light of the evening is the director's (park/sky.mjs, day.eve); this only gives it motion. Smells, drawn as
// little coloured curls, are here too and show all day.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {every} from '../core/clock.mjs'
import {dayAt} from '../render/sky.mjs'
import {parkHour} from '../core/park-hour.mjs'
import {clamp} from '../core/math.mjs'
import {insidePolygon, polygonArea} from '../core/polygon.mjs'

const hash = n => {
  const s = Math.sin(n * 91.7 + 17.3) * 4758.5453
  return s - Math.floor(s)
}
const eveNow = () => {
  const h = parkHour()
  return h == null ? 0 : (dayAt(h).eve ?? 0)
}

// ---- the twelve things: shape, colours, how many round each lamp, and how one moves (p is its offset from the lamp) ----
const drop = () => new T.SphereGeometry(0.06, 8, 6).scale(1, 1.5, 1)
const wing = () => {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 0, 0.16, -0.17, 0.05, -0.08, 0, 0, -0.03, 0, 0, 0.16, 0, 0, -0.03, 0.17, 0.05, -0.08], 3),
  )
  g.computeVertexNormals()
  return g
}
const orbit = (p, a, r, h) => p.set(r * cos(a), h, r * sin(a))
const AFTER_DARK = {
  // Diggings: crystals wake and take over from the lamps
  dig: {
    geo: () => new T.OctahedronGeometry(0.11, 0).scale(0.7, 1.9, 0.7),
    colors: ['#7ff0ff', '#b98bff', '#5fd8c8'],
    n: 5,
    move: (p, t, i, e) => {
      orbit(p, i * 1.257 + t * 0.12, 0.34 + 0.07 * (i % 3), -0.35 + 0.13 * (i % 4) + 0.04 * sin(t * 1.3 + i))
      return {ry: t * 0.7 + i, s: 0.75 + 0.35 * sin(t * 1.7 + i * 2)}
    },
  },
  // Switchyard: signal lamps that change in turn
  yard: {
    geo: () => new T.CylinderGeometry(0.085, 0.085, 0.05, 10).rotateX(PI / 2),
    colors: ['#ff5a4c', '#ffb03a', '#6dff8c'],
    n: 3,
    move: (p, t, i) => {
      p.set(0.34, -0.1 - 0.2 * (i % 3), 0)
      return {s: Math.floor(t * 0.9 + i * 0) % 3 === i % 3 ? 1.35 : 0.55, ry: 0}
    },
  },
  // Market: little paper lanterns bobbing on their way up and round
  market: {
    geo: () => new T.SphereGeometry(0.11, 8, 6).scale(1, 1.2, 1),
    colors: ['#ffb05a', '#ff7a5c', '#ffd978'],
    n: 4,
    move: (p, t, i) => {
      orbit(p, i * 1.571 + t * 0.16, 0.55, -0.1 + 0.16 * sin(t * 0.8 + i * 1.9))
      return {s: 1}
    },
  },
  pipe: {
    geo: () => new T.IcosahedronGeometry(0.055, 1),
    colors: ['#b6ff6a', '#7dffb0', '#e6ff8a'],
    n: 6,
    move: (p, t, i) => {
      const u = (t * 0.23 + i / 6) % 1
      p.set(0.3 * sin(i * 2.1) + 0.05 * sin(t * 3 + i), -0.9 + 1.3 * u, 0.3 * cos(i * 2.1))
      return {s: 0.5 + u}
    },
  },
  star: {
    geo: () => new T.OctahedronGeometry(0.075, 0),
    colors: ['#fff6c4', '#cfe0ff'],
    n: 5,
    move: (p, t, i) => {
      orbit(p, (i * tau) / 5 + t * 0.5, 0.5, 0.12 * sin(t + i * 1.3))
      return {ry: t * 2, s: 0.5 + 0.9 * Math.abs(sin(t * 1.9 + i * 2.6))}
    },
  },
  tide: {
    geo: drop,
    colors: ['#6fe8ff', '#8fffe0', '#a8c8ff'],
    n: 5,
    move: (p, t, i) => {
      const u = (t * 0.19 + i * 0.21) % 1
      p.set(0.42 * cos(i * 2.4), -1.1 + 1.5 * u, 0.42 * sin(i * 2.4))
      return {s: sin(PI * u) * 1.3}
    },
  },
  collect: {
    geo: () => new T.CylinderGeometry(0.07, 0.07, 0.2, 3),
    colors: ['#ffd9f4', '#c9fff0', '#fff0b8'],
    n: 3,
    move: (p, t, i) => {
      orbit(p, (i * tau) / 3 + t * 0.28, 0.42, -0.15)
      return {ry: t * 1.6 + i, rz: 0.5, s: 1}
    },
  },
  midway: {
    geo: () => new T.TetrahedronGeometry(0.075, 0),
    colors: ['#ff6fb5', '#ffd54a', '#6ff0ff', '#b9ff6a'],
    n: 8,
    move: (p, t, i) => {
      orbit(p, (i * tau) / 8 + t * 0.9, 0.5, 0.22 * sin(t * 1.8 + (i * tau) / 4))
      return {ry: t * 3 + i, rz: t * 2, s: 1}
    },
  },
  // Clockwork: two rings of teeth turning against each other
  clock: {
    geo: () => new T.BoxGeometry(0.06, 0.06, 0.06),
    colors: ['#ffcf8a', '#ff9f7a'],
    n: 14,
    move: (p, t, i) => {
      const in_ = i % 2,
        a = ((i >> 1) * tau) / 7 + t * (in_ ? -0.5 : 0.34),
        r = in_ ? 0.3 : 0.5
      p.set(r * cos(a), -0.1 + r * 0.35 * sin(a), r * 0.3 * sin(a))
      return {rz: a, s: in_ ? 0.8 : 1}
    },
  },
  // Paper Lane: folded gliders circling
  paper: {
    geo: wing,
    colors: ['#fff4da', '#ffb7a8', '#c8f0ff'],
    n: 3,
    move: (p, t, i) => {
      const a = (i * tau) / 3 + t * 0.55
      orbit(p, a, 0.8, 0.2 * sin(t * 0.9 + i * 2))
      return {ry: -a, rz: 0.3 + 0.2 * sin(t * 2 + i), s: 1.2}
    },
  },
  cloud: {
    geo: () => new T.IcosahedronGeometry(0.045, 1),
    colors: ['#ffd6f2', '#d9ccff', '#ffffff'],
    n: 7,
    move: (p, t, i) => {
      const u = (t * 0.07 + i / 7) % 1
      p.set(0.6 * sin(i * 2.7) + 0.12 * sin(t * 0.6 + i), 0.4 - 1.6 * u, 0.6 * cos(i * 2.7))
      return {s: sin(PI * u) * 1.4}
    },
  },
  // Orchard: glow seeds that wander off and come back
  orchard: {
    geo: () => new T.SphereGeometry(0.045, 6, 5),
    colors: ['#d8ff7a', '#8dff9d', '#fff59a'],
    n: 7,
    move: (p, t, i) => {
      p.set(0.7 * sin(t * 0.31 + i * 2.2), -0.5 + 0.45 * sin(t * 0.47 + i * 4.1), 0.7 * cos(t * 0.23 + i * 1.3))
      return {s: 0.4 + 0.9 * Math.abs(sin(t * 1.4 + i * 3))}
    },
  },
}
const PER_LAND = 10

function landAt(x, z, level) {
  let best = null,
    a = 1e12
  for (const l of ctx.P.lands || [])
    if (String(l.level) === level && l.outline && insidePolygon(l.outline, x, z)) {
      const s = polygonArea(l.outline)
      if (s < a) {
        a = s
        best = l.land
      }
    }
  return best
}

const report = {land: {}, curls: 0}

function afterDark() {
  // lamps by name, wherever the plan hung them
  const found = {},
    M = new T.Matrix4(),
    p = new T.Vector3()
  for (const [name, g] of Object.entries(ctx.groups)) {
    if (!/^props/.test(name)) continue
    const level = name.slice(-1)
    for (const o of g.children) {
      if (!o.isInstancedMesh || !/pendant|lantern|lamp/.test(o.name)) continue // emptied batches have no size and are skipped
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      const bb = o.geometry.boundingBox
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M)
        if (!M.determinant()) continue
        p.setFromMatrixPosition(M)
        const land = landAt(p.x, -p.z, level)
        if (!AFTER_DARK[land]) continue
        const hang = /pendant/.test(o.name)
        ;(found[land] ??= []).push({level, at: new T.Vector3(p.x, p.y + (hang ? bb.min.y * 0.7 : Math.max(2.1, bb.max.y)), p.z)})
      }
    }
  }
  for (const [land, list] of Object.entries(found)) {
    const S = AFTER_DARK[land]
    // spread them: always take the lamp furthest from those taken
    const pick = [list[0]]
    while (pick.length < Math.min(PER_LAND, list.length)) {
      let far = null,
        d = 0
      for (const a of list) {
        const k = Math.min(...pick.map(b => a.at.distanceToSquared(b.at)))
        if (k > d) {
          d = k
          far = a
        }
      }
      if (d < 9) break
      pick.push(far)
    }
    for (const level of new Set(pick.map(a => a.level))) {
      const spots = pick.filter(a => a.level === level),
        mesh = new T.InstancedMesh(S.geo(), new T.MeshBasicMaterial({side: T.DoubleSide}), spots.length * S.n),
        c = new T.Color()
      for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c.set(S.colors[(i % S.n) % S.colors.length]))
      mesh.name = 'after dark ' + land
      mesh.userData.moving = true
      mesh.frustumCulled = false
      mesh.visible = false
      ctx.group('moves' + level).add(mesh)
      const q = new T.Quaternion(),
        e = new T.Euler(),
        s = new T.Vector3(),
        o = new T.Vector3(),
        m = new T.Matrix4(),
        y = ctx.D.levels[level]
      every((t, dt, view) => {
        const eve = view?.night ? 1 : eveNow(),
          on = clamp((eve - 0.4) / 0.5)
        mesh.visible = on > 0
        if (!on) return
        const cam = view?.cam?.position
        if (cam && Math.abs(cam.y - y - 3) > 11) return
        let any = false
        spots.forEach((a, k) => {
          if (cam && a.at.distanceToSquared(cam) > 1600) return
          any = true
          for (let i = 0; i < S.n; i++) {
            const r = S.move(o, t + k * 2.3, i, eve),
              sc = (r.s ?? 1) * on
            mesh.setMatrixAt(
              k * S.n + i,
              m.compose(p.copy(a.at).add(o), q.setFromEuler(e.set(0, r.ry || 0, r.rz || 0)), s.setScalar(Math.max(0.001, sc))),
            )
          }
        })
        if (any) mesh.instanceMatrix.needsUpdate = true
      })
      for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, m.makeScale(0, 0, 0))
    }
    report.land[land] = pick.length
  }
}

// ---- smells ----
// [what, level, x, height, north, colour]
const SMELLS = [
  ['cinnamon at the oven', '1', -17.4, 1.75, 11.2, '#e08a48'],
  ['wet stone at the sluice', '0', -34, 1.5, 22, '#8fd0e4'],
  ['sawdust in the workshop', '0', -3.1, 1.25, 64.5, '#e8bf74'],
  // the Tidekeeper's water says it is cool, to whoever walks by
  ['cool water', '0', 0, 0.75, 14.6, '#8fe8ff'],
  ['cool water', '0', -13.2, 0.75, 28, '#8fe8ff'],
  ['cool water', '0', 13, 0.75, 28, '#8fe8ff'],
]

function curls() {
  const pts = []
  for (let i = 0; i <= 16; i++) {
    const u = i / 16,
      a = u * tau * 1.25
    pts.push(new T.Vector3(0.09 * cos(a) * (0.4 + u), u * 0.42, 0.09 * sin(a) * (0.4 + u)))
  }
  const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.016, 5, false)
  for (const [what, level, x, h, z, color] of SMELLS) {
    const y = ctx.D.levels[level] + 0.05,
      list = [0, 1, 2].map(i => {
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({color, transparent: true, opacity: 0, depthWrite: false}))
        m.name = 'smell ' + what
        m.userData.moving = true
        ctx.group('moves' + level).add(m)
        return m
      })
    const pose = t =>
      list.forEach((m, i) => {
        const u = (t * 0.2 + i / 3 + 0.12) % 1
        m.position.copy(V(x + 0.22 * sin(i * 2.4) + 0.07 * sin(t * 0.8 + i), y + h + u * 0.75, z + 0.18 * cos(i * 2.4)))
        m.rotation.y = t * 0.8 + i * 2
        m.scale.setScalar(0.7 + u * 0.7)
        m.material.opacity = 0.85 * sin(PI * u)
      })
    pose(0)
    every((t, dt, view) => {
      const c = view?.cam?.position
      if (c && (Math.abs(c.y - y - 3) > 11 || Math.hypot(c.x - x, -c.z - z) > 28)) return
      pose(t)
    })
    report.curls++
  }
}

// The sleeping machine in the Diggings breathes: every eight seconds a soft puff of dust leaves its mouth.
const MOUTH = ['0', 4.92, 2.47, 66.45]

function breath() {
  const [level, x, h, z] = MOUTH,
    y = ctx.D.levels[level] + 0.05,
    mesh = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.16, 1),
      new T.MeshBasicMaterial({color: '#e9d3b8', transparent: true, opacity: 0.34, depthWrite: false}),
      9,
    )
  mesh.name = 'sleeper breath'
  mesh.userData.moving = true
  mesh.frustumCulled = false
  ctx.group('moves' + level).add(mesh)
  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    p = new T.Vector3(),
    s = new T.Vector3()
  const pose = t => {
    const u = ((t + 1.6) % 8) / 3.2
    for (let i = 0; i < 9; i++) {
      const v = clamp(u * 1.25 - i * 0.035),
        k = v > 0 && v < 1 ? sin(PI * v) * (0.55 + 0.9 * v) * (0.6 + 0.5 * hash(i)) : 0
      p.copy(V(x + (hash(i + 3) - 0.5) * 0.9 * v - 0.25 * v, y + h - 0.35 * v + (hash(i + 7) - 0.5) * 0.5 * v, z - 1.25 * v))
      mesh.setMatrixAt(i, M.compose(p, q, s.setScalar(Math.max(0.001, k))))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  pose(0)
  every((t, dt, view) => {
    const c = view?.cam?.position
    if (c && (c.y > y + 9 || Math.hypot(c.x - x, -c.z - z) > 30)) return
    pose(t)
  })
}

export function runAfterDark() {
  try {
    breath()
  } catch (e) {
    report.error = e.message
    console.warn('breath', e)
  }
  try {
    afterDark()
  } catch (e) {
    report.error = e.message
    console.warn('dusk', e)
  }
  try {
    curls()
  } catch (e) {
    report.error = e.message
    console.warn('smells', e)
  }
}
