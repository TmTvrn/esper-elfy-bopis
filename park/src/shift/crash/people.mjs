// Everybody who can be bumped: the walking crowd, and guests and crew who stand about. A hit takes one of them out of the
// crowd and lets a doll in the same colors fly; those near it jump and stare. The rules' own crew belong to crew/.
import * as T from 'three'
import {strolling, letStroll} from '../../people/walking-crowds.mjs'
import {geometry, solid} from '../../core/prop-kit.mjs'
import {createFigure, rideFigure, shapesOf, forgetFigures} from './figure.mjs'
import {tumble} from './tumble.mjs'

export const PEOPLE = {
  wide: 0.27, // how big around somebody is
  stare: 6.5, // meters: who is nearer than this to a fall turns to look
  looks: 2.6, // for so many seconds
  jump: 0.34, // meters off the floor, for a start
  bell: 7, // meters ahead that hear the bell
  step: 0.85, // meters they step aside
  deaf: 0.14, // some never notice
}

export function createPeople({scene, ctx, levels, folding, pile, stars, sound, still, me}) {
  const dolls = new Set(),
    standing = [],
    busy = new Map(), // group -> until when it looks or stands aside
    M = new T.Matrix4(),
    P = new T.Vector3(),
    C = new T.Color()
  let now = 0
  // Those who stand still are copies of a person in the batches of the props.
  for (const [k, g] of Object.entries(ctx.groups)) {
    const l = /^props(.)$/.exec(k)?.[1]
    if (!l) continue
    const byName = new Map()
    for (const o of g.children) {
      if (!o.isInstancedMesh || !/^(guest_|crew_)/.test(o.name)) continue
      const row = byName.get(o.name)
      if (row) row.push(o)
      else byName.set(o.name, [o])
    }
    for (const [name, meshes] of byName)
      for (let i = 0; i < meshes[0].count; i++) {
        meshes[0].getMatrixAt(i, M)
        if (!M.elements[0] && !M.elements[2]) continue
        const p = P.setFromMatrixPosition(M),
          s = Math.hypot(M.elements[0], M.elements[1], M.elements[2])
        standing.push({
          id: `stand:${l}:${name}:${i}`,
          l,
          x: p.x,
          z: -p.z,
          y: p.y,
          yaw: Math.atan2(M.elements[8], M.elements[10]),
          s,
          name,
          meshes,
          i,
          away: false,
        })
      }
  }
  const walkers = function* (l) {
    let n = 0
    for (const [m, g, y] of strolling(l)) yield [m, g, y, `walk:${l}:${n++}`]
  }
  const shapes = name => {
    const g = geometry(name)
    return ['solid', 'glow', 'glass'].filter(k => g[k]).map(kind => ({geometry: g[kind], kind}))
  }

  const people = {
    dolls,
    /** Who is within r meters, for the cart: {id, x, z, r, vx, vz, down}, in plan meters. */
    bodies(l, x, z, r) {
      const out = []
      for (const [m, g, , id] of walkers(l)) {
        if (m.away || m.x === undefined || Math.hypot(m.x - x, m.z - z) > r) continue
        const v = g.stopped ? 0 : g.v
        out.push({id, x: m.x, z: m.z, r: PEOPLE.wide * (m.child ? 0.8 : 1), vx: Math.sin(m.a) * v, vz: -Math.cos(m.a) * v, down: false})
      }
      for (const s of standing)
        if (s.l === l && !s.away && Math.hypot(s.x - x, s.z - z) < r)
          out.push({id: s.id, x: s.x, z: s.z, r: PEOPLE.wide, vx: 0, vz: 0, down: false})
      return out
    },
    /** Sends one of the bodies above flying. push {x, z}: m/s, plan. True if there was such a body. */
    hit(id, push) {
      const [kind, l] = String(id).split(':')
      if (kind === 'walk') {
        for (const [m, g, y, k] of walkers(l)) {
          if (k !== id || m.away) continue
          m.away = true
          g.away = (g.away || 0) + 1
          m.pool.mesh.getColorAt(m.i, C)
          const figure = createFigure(shapes(m.name.replace(/_(push|carry)$/, '_stand')), C.clone(), m.s),
            back = () => ({x: m.x, z: -m.z, yaw: m.a})
          const cart = m.cartPool && loose(m, y, push)
          fly({
            figure,
            l,
            name: m.name,
            from: {x: m.x, y, z: -m.z, yaw: m.a},
            push,
            home: back,
            done() {
              m.away = false
              g.away--
              cart?.()
            },
          })
          return true
        }
      } else if (kind === 'stand') {
        const s = standing.find(q => q.id === id)
        if (!s || s.away) return false
        s.away = true
        const tint = new T.Color(1, 1, 1)
        if (s.meshes[0].instanceColor) s.meshes[0].getColorAt(s.i, tint)
        const back = folding.fold({copies: s.meshes.map(o => [o, s.i]), faces: new Map(), packs: []}, scene)
        fly({
          figure: createFigure(shapes(s.name), tint, s.s),
          l,
          name: s.name,
          from: {x: s.x, y: s.y, z: -s.z, yaw: s.yaw},
          push,
          home: () => ({x: s.x, z: -s.z, yaw: s.yaw}),
          done() {
            s.away = false
            back()
          },
        })
        return true
      }
      return false
    },
    /**
     * Any figure of the stage. One made of the park's people is copied, and hiding it until done() is for its owner. A jointed
     * one of another part flies itself and needs its height, `tall`. done() hears the end, also when the day is over.
     */
    tumble(object, push, {home = () => null, done = () => {}, tall = 0} = {}) {
      object.updateWorldMatrix(true, true)
      const {shapes: list, tint} = shapesOf(object)
      if (!list.length && !tall) return null
      const p = new T.Vector3().setFromMatrixPosition(object.matrixWorld),
        e = object.matrixWorld.elements,
        l = Object.keys(levels).reduce((a, b) => (Math.abs(levels[b] - p.y) < Math.abs(levels[a] - p.y) ? b : a)),
        plan = () => {
          const h = home()
          return h && {x: h.x, z: -h.z, yaw: h.yaw ?? 0}
        }
      const from = {x: p.x, y: p.y, z: p.z, yaw: Math.atan2(e[8], e[10])}
      return fly({
        figure: tall ? rideFigure(object, tall) : createFigure(list, tint, Math.hypot(e[0], e[1], e[2])),
        l,
        name: object.name,
        from,
        push,
        home: plan,
        done,
      })
    },
    /** The stretcher takes the nearest one away. Its place in the crowd is filled again once it would have walked back. */
    collect(x, z) {
      let best = null,
        d = 6
      for (const q of dolls) {
        const k = Math.hypot(q.x - x, -q.z - z)
        if (k < d) {
          d = k
          best = q
        }
      }
      if (!best) return null
      best.figure.root.visible = false
      best.back = now + 40
      return {name: best.name}
    },
    /** Those near a loud thing jump and look at it. */
    startle(l, x, z, power = 1) {
      for (const [m, g] of walkers(l)) {
        if (m.x === undefined) continue
        const d = Math.hypot(m.x - x, m.z - z)
        if (d > PEOPLE.stare * power) continue
        g.stare = [x, z]
        busy.set(g, now + PEOPLE.looks * (0.7 + Math.random() * 0.6))
        // the nearer the sooner, so that a start runs through the crowd
        if (!still) m.jump = {at: now + d * 0.05 + Math.random() * 0.08, high: PEOPLE.jump * (1 - d / 9) * (0.7 + Math.random() * 0.6)}
      }
    },
    /** The bell: most of those ahead step out of the way. */
    ring(l, x, z, yaw) {
      const s = Math.sin(yaw),
        c = Math.cos(yaw)
      for (const [m, g] of walkers(l)) {
        if (m.x === undefined || m !== g.members[0]) continue
        const dx = m.x - x,
          dz = m.z - z,
          ahead = dx * s + dz * c,
          right = dx * c - dz * s
        if (ahead < -0.5 || ahead > PEOPLE.bell || Math.abs(right) > 1.8 || Math.random() < PEOPLE.deaf) continue
        // to its own right is (-cos a, -sin a) in plan; it goes to the side of the cart it is on already
        const mine = -Math.cos(m.a) * c + Math.sin(m.a) * s
        g.aside = PEOPLE.step * Math.sign(right || 1) * Math.sign(mine || 1)
        busy.set(g, now + 2.4)
        if (!still) m.jump = {at: now + Math.random() * 0.12, high: 0.14}
      }
    },
    frame(dt, l) {
      now += dt
      for (const [g, until] of busy)
        if (now > until) {
          g.stare = null
          g.aside = 0
          busy.delete(g)
        }
      for (const [m] of strolling(l)) {
        if (!m.jump) continue
        const t = (now - m.jump.at) / 0.34
        m.hop = t > 0 && t < 1 ? 4 * t * (1 - t) * m.jump.high : 0
        if (t >= 1) m.jump = null
      }
      for (const d of dolls) {
        if (d.back) {
          if (now > d.back) {
            d.end()
            d.done()
          }
        } else d.frame(dt)
        if (d.state === 'gone') dolls.delete(d)
      }
    },
    end() {
      for (const d of dolls) {
        d.end()
        d.done()
      }
      dolls.clear()
      letStroll()
      forgetFigures()
    },
  }
  /** What somebody was pushing goes its own way. Returns what takes it out again. */
  function loose(m, y, push) {
    const mesh = new T.Mesh(m.cartPool.geo, solid),
      yaw = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), m.a)
    mesh.userData.shared = mesh.userData.moving = true
    mesh.matrixAutoUpdate = mesh.frustumCulled = false
    mesh.matrix.compose(new T.Vector3(m.x, y, -m.z), yaw, new T.Vector3(1, 1, 1))
    scene.add(mesh)
    const body =
      !still &&
      pile.add({
        shapes: [{box: [0.56, 0.5, 0.6], at: [0, 0.62, 0.77]}, {box: [0.6, 0.12, 0.62], at: [0, 0.07, 0.77]}],
        at: new T.Vector3(m.x, y + 0.02, -m.z),
        turn: yaw,
        v: [push.x * 0.75, 1.6, -push.z * 0.75],
        spin: [Math.random() * 3 - 1.5, Math.random() * 8 - 4, Math.random() * 3 - 1.5],
        mass: 12,
        bounce: 0.35,
        grip: 0.25,
        wear(matrix) {
          mesh.matrix.copy(matrix)
          mesh.matrixWorldNeedsUpdate = true
        },
        tag: {size: 'M', what: 'cart'},
      })
    return () => {
      if (body) pile.drop(body)
      scene.remove(mesh)
    }
  }
  function fly({figure, l, name, from, push, home, done}) {
    scene.add(figure.root)
    pile.around(l, from.x, -from.z, 9) // the floor and walls it will meet
    const doll = tumble({
      pile,
      figure,
      from,
      push: {x: push.x, z: -push.z},
      home,
      me,
      done,
      stars,
      sound: (n, d) => sound(n, {x: d.x, z: -d.z, l, who: name}),
      still,
    })
    Object.assign(doll, {name, done, l})
    dolls.add(doll)
    if (!still) stars.burst(from.x, from.y + figure.half * 1.3, from.z, 9)
    people.startle(l, from.x, -from.z)
    return doll
  }
  return people
}
