// The start and bank gate after closing: a mat on the floor, an arch with its sign, ropes, the crew cheering at them,
// shutters over the front doors, and confetti when a cart comes home.
import * as T from 'three'
import {person, plate, free, mat, V} from '../../stage/stage-kit.mjs'

const CREW = [
  // side, along (meters into the store is negative), seed, role, the pose they cheer with
  [-1, -2.5, 1, 'host', 'wave'],
  [-1, -1.3, 4, 'clerk', 'serve'],
  [1, -2.5, 7, 'picker', 'reach'],
  [1, -1.3, 2, 'stocker', 'lift'],
  [-1, -3.3, 5, 'cleaner', 'mop'],
  [1, -3.3, 6, 'technician', 'reach'],
]
const COLORS = ['#ffd166', '#5ee6c8', '#ff7a8a', '#9d8cff', '#fff6dc'],
  PIECES = 140

function painted(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const floorMat = () =>
  painted(512, 432, (x, w, h) => {
    x.fillStyle = 'rgba(20,44,70,.82)'
    x.beginPath()
    x.roundRect(6, 6, w - 12, h - 12, 90)
    x.fill()
    x.lineWidth = 14
    x.strokeStyle = '#5ee6c8'
    x.stroke()
    x.setLineDash([36, 26])
    x.lineWidth = 8
    x.strokeStyle = '#fff6dc'
    x.beginPath()
    x.roundRect(30, 30, w - 60, h - 60, 70)
    x.stroke()
    x.fillStyle = '#fff6dc'
    x.textAlign = 'center'
    x.font = '800 92px system-ui'
    x.fillText('BANK', w / 2, h / 2 + 4)
    x.font = '700 40px system-ui'
    x.fillStyle = '#9df3dc'
    x.fillText('bring the cart here', w / 2, h / 2 + 62)
  })
const slats = () =>
  painted(256, 256, (x, w, h) => {
    for (let i = 0; i < 16; i++) {
      const g = x.createLinearGradient(0, i * 16, 0, i * 16 + 16)
      g.addColorStop(0, '#8fa3bb')
      g.addColorStop(0.5, '#5d718d')
      g.addColorStop(1, '#3a4a66')
      x.fillStyle = g
      x.fillRect(0, i * 16, w, 16)
    }
    x.fillStyle = '#ffd166'
    x.fillRect(0, h - 22, w, 22)
  })

export function createArena({scene, world, gate, still}) {
  const root = new T.Group(),
    y = world.levels[gate.l],
    nav = world.nav[gate.l]
  root.name = 'spree arena'
  root.position.copy(V(gate.x, y, gate.z))
  root.rotation.y = -gate.yaw // local -z is into the store
  scene.add(root)
  const flat = (w, d, map, lift) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false}),
    )
    m.rotation.x = -Math.PI / 2
    m.position.y = lift
    m.renderOrder = 2
    root.add(m)
    return m
  }
  const pad = flat(gate.half * 2, gate.depth * 2, floorMat(), 0.09)
  /** Is there floor `side` meters right and `along` meters into the store of the gate? */
  const free3 = (side, along) => {
    const s = Math.sin(gate.yaw),
      c = Math.cos(gate.yaw)
    return nav.grid.free(gate.x + c * side + s * along, gate.z - s * side + c * along)
  }
  const reach = side => {
    let d = 1.4
    while (d < gate.half && free3(side * (d + 0.3), 0)) d += 0.2
    return d
  }
  const sides = {[-1]: reach(-1), 1: reach(1)}

  // The arch you leave and come back through.
  const arch = new T.Group()
  arch.position.z = -gate.depth
  root.add(arch)
  const stripe = painted(64, 256, (x, w, h) => {
    x.fillStyle = '#fff6dc'
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#ff7a8a'
    for (let i = -1; i < 9; i++) {
      x.beginPath()
      x.moveTo(0, i * 40)
      x.lineTo(w, i * 40 + 32)
      x.lineTo(w, i * 40 + 52)
      x.lineTo(0, i * 40 + 20)
      x.fill()
    }
  })
  const postMat = new T.MeshStandardMaterial({map: stripe, roughness: 0.4}),
    bulb = new T.MeshBasicMaterial({color: '#ffe9a8', toneMapped: false}),
    bulbs = []
  for (const s of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 2.3, 14), postMat)
    post.position.set(s * sides[s], 1.15, 0)
    arch.add(post)
  }
  const wide = sides[-1] + sides[1],
    mid = (sides[1] - sides[-1]) / 2,
    curve = new T.QuadraticBezierCurve3(new T.Vector3(-sides[-1], 2.25, 0), new T.Vector3(mid, 2.85, 0), new T.Vector3(sides[1], 2.25, 0))
  arch.add(new T.Mesh(new T.TubeGeometry(curve, 30, 0.07, 10), mat('#2f8f9d', {metalness: 0.3, roughness: 0.3})))
  for (let i = 1; i < 14; i++) {
    const b = new T.Mesh(new T.SphereGeometry(0.055, 10, 8), bulb.clone())
    b.position.copy(curve.getPoint(i / 14))
    b.position.y -= 0.13
    bulbs.push(b)
    arch.add(b)
  }
  const sign = plate('SHOPPING SPREE', Math.min(2.4, wide - 0.4), 0.38, {bg: '#142a4a', fg: '#fff6dc', px: 768, size: 0.66})
  sign.position.set(mid, 2.58, 0.08)
  const back = plate('WELCOME BACK', Math.min(2.4, wide - 0.4), 0.38, {bg: '#142a4a', fg: '#9df3dc', px: 768, size: 0.66})
  back.position.set(mid, 2.58, -0.08)
  back.rotation.y = Math.PI
  arch.add(sign, back)

  // Ropes along both sides, with the crew behind them.
  const brass = mat('#d9a93f', {metalness: 0.75, roughness: 0.3}),
    velvet = mat('#c23d63', {roughness: 0.8}),
    crew = []
  for (const s of [-1, 1]) {
    const x = s * (sides[s] - 0.05),
      stops = [-gate.depth + 0.6, 0.1, gate.depth - 0.2]
    for (const z of stops) {
      const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.95, 12), brass)
      p.position.set(x, 0.48, z)
      const knob = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), brass)
      knob.position.set(x, 0.98, z)
      root.add(p, knob)
    }
    for (let i = 1; i < stops.length; i++) {
      const rope = new T.QuadraticBezierCurve3(
        new T.Vector3(x, 0.93, stops[i - 1]),
        new T.Vector3(x, 0.66, (stops[i - 1] + stops[i]) / 2),
        new T.Vector3(x, 0.93, stops[i]),
      )
      root.add(new T.Mesh(new T.TubeGeometry(rope, 16, 0.025, 8), velvet))
    }
  }
  for (const [s, z, seed, role, cheers] of CREW) {
    const x = s * (sides[s] + 0.3)
    if (!free3(x, -z)) continue
    const p = person(seed, 'stand', role)
    p.position.set(x, 0, z)
    p.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2
    p.rotation.y += s * 0.55 // half turned to whoever comes
    p.base = {cheers, turn: p.rotation.y, phase: seed * 1.7}
    crew.push(p)
    root.add(p)
  }

  // The shutters are down over the front doors: nobody else is coming.
  const s = slats(),
    shutter = new T.Mesh(new T.PlaneGeometry(6.4, 3.4), new T.MeshStandardMaterial({map: s, roughness: 0.5, metalness: 0.4}))
  if (Math.abs(gate.x) < 6 && gate.z < 9 && gate.l === '0') {
    shutter.position.copy(V(0, y + 1.7, 0.35))
    shutter.rotation.y = Math.PI
    const closed = plate('CLOSED. Crew shopping.', 2.2, 0.36, {bg: '#142a4a', fg: '#ffd166', px: 768})
    closed.position.set(0, 0.1, 0.02)
    shutter.add(closed)
    scene.add(shutter)
  }

  const confetti = new T.InstancedMesh(
      new T.PlaneGeometry(0.07, 0.045),
      new T.MeshBasicMaterial({side: T.DoubleSide, toneMapped: false}),
      PIECES,
    ),
    bits = Array.from({length: PIECES}, () => ({p: new T.Vector3(0, -9, 0), v: new T.Vector3(), a: 0, s: 0})),
    M = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    one = new T.Vector3(1, 1, 1),
    tint = new T.Color()
  for (let i = 0; i < PIECES; i++) confetti.setColorAt(i, tint.set(COLORS[i % COLORS.length]))
  confetti.frustumCulled = false
  confetti.visible = false
  root.add(confetti)
  let flying = 0,
    cheer = 0

  return {
    /** level 0..1: how loud the crew are. */
    cheer(level) {
      cheer = Math.max(cheer, level)
    },
    burst(amount = 1) {
      if (still) return
      confetti.visible = true
      flying = 2.6
      for (let i = 0; i < PIECES * amount; i++) {
        const b = bits[i],
          side = i % 2 ? 1 : -1
        b.p.set(side * (sides[side] - 0.2), 1.6 + Math.random() * 0.6, -gate.depth + Math.random() * 1.2)
        b.v.set(-side * (0.4 + Math.random() * 2.2), 1.5 + Math.random() * 2.6, (Math.random() - 0.35) * 2)
        b.a = Math.random() * 6
        b.s = 4 + Math.random() * 9
      }
    },
    /** Where the unloaded packs hop to, in scene meters. */
    heap(out) {
      return root.localToWorld(out.set(sides[1] - 0.5, 0.2, gate.depth - 0.5))
    },
    frame(t, dt, me, urgent) {
      cheer = Math.max(urgent, cheer - dt * 0.45)
      root.visible = me.l === gate.l
      shutter.visible = root.visible
      for (const p of crew) {
        const hop = still ? 0 : Math.abs(Math.sin(t * 6 + p.base.phase)) * 0.14 * cheer
        p.position.y = hop
        p.pose(cheer > 0.3 && Math.sin(t * 5 + p.base.phase) > -0.4 ? p.base.cheers : 'stand')
        p.rotation.y = p.base.turn + (still ? 0 : Math.sin(t * 2.4 + p.base.phase) * 0.14)
      }
      for (const [i, b] of bulbs.entries()) {
        const on = still || Math.floor(t * (urgent > 0.5 ? 6 : 2) + i) % 2
        b.material.color.set(urgent > 0.5 ? (on ? '#ff8a6a' : '#6a2a3a') : on ? '#fff0b8' : '#a98b52')
      }
      pad.material.opacity = still ? 1 : 0.82 + Math.sin(t * (urgent > 0.5 ? 12 : 3)) * 0.18
      if (flying > 0) {
        flying -= dt
        for (let i = 0; i < PIECES; i++) {
          const b = bits[i]
          b.v.y -= 4.5 * dt
          b.v.multiplyScalar(1 - 1.6 * dt)
          b.p.addScaledVector(b.v, dt)
          if (b.p.y < 0.1) b.p.y = 0.1
          b.a += b.s * dt * (b.p.y > 0.11 ? 1 : 0)
          q.setFromEuler(e.set(b.a, b.a * 0.7, b.a * 1.3))
          confetti.setMatrixAt(i, M.compose(b.p, q, one))
        }
        confetti.instanceMatrix.needsUpdate = true
        if (flying <= 0) confetti.visible = false
      }
    },
    dispose() {
      for (const p of crew) p.removeFromParent()
      root.removeFromParent()
      shutter.removeFromParent()
      free(root)
      free(shutter)
      shutter.material.dispose()
      for (const p of crew) p.traverse(o => o.isMesh && o.dispose?.())
    },
  }
}
