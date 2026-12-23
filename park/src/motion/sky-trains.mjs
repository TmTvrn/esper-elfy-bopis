// The three express trains of the Night Circuit: cut out of the painted one, with doors, cabins and lights, and run to a timetable.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {part} from '../core/relocation.mjs'
import {every} from '../core/clock.mjs'
import {lift} from './detach-parts.mjs'
import {TINTS} from '../people/traveller-figures.mjs'
import {geometry} from '../core/prop-kit.mjs'

// Vertex-coloured triangles in the coaches' own flat paint.
function painter() {
  const P = [],
    C = [],
    col = new T.Color()
  const tri = (a, b, c, u, v = u, w = u) => {
    for (const [p, k] of [[a, u], [b, v], [c, w]]) {
      col.set(k)
      P.push(...p)
      C.push(col.r, col.g, col.b)
    }
  }
  // Colours: u at a, v at b, w across the far edge.
  const quad = (a, b, c, d, u, v = u, w = u) => {
    tri(a, b, c, u, v, w)
    tri(a, c, d, u, w, w)
  }
  const geo = () => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3))
    return g
  }
  return {tri, quad, geo}
}
const flat = () => new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, '#fff')
  r.addColorStop(0.25, 'rgba(255,255,255,.55)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}

// ---- Night Circuit -------------------------------------------------------------------------------------------------
const PITCH = 6.78,
  WIDE = 0.92,
  SPEED = 4,
  ACC = 0.8,
  DWELL = 30

function line() {
  const tr = ctx.D.track,
    s = [0]
  for (let i = 1; i < tr.length; i++) s.push(s[i - 1] + Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]))
  const L = s[s.length - 1]
  function at(d, out) {
    d = ((d % L) + L) % L
    let lo = 0,
      hi = s.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      s[m] > d ? (hi = m) : (lo = m)
    }
    const a = tr[lo],
      b = tr[hi],
      k = (d - s[lo]) / (s[hi] - s[lo] || 1)
    return out.set(a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k, -(a[1] + (b[1] - a[1]) * k))
  }
  const nearest = (x, z) => {
    let best = 0,
      d = 1e9
    tr.forEach(([u, v], i) => {
      const e = Math.hypot(u - x, v - z)
      if (e < d) {
        d = e
        best = i
      }
    })
    return s[best]
  }
  return {L, at, nearest}
}
// Distance run after t seconds of a leg of length d: ease off, cruise, brake.
const legTime = d => d / SPEED + SPEED / ACC

function run(t, d) {
  const ta = SPEED / ACC,
    T0 = legTime(d)
  if (t < ta) return [0.5 * ACC * t * t, ACC * t]
  if (t > T0 - ta) {
    const u = Math.max(0, T0 - t)
    return [d - 0.5 * ACC * u * u, ACC * u]
  }
  return [0.5 * SPEED * ta + SPEED * (t - ta), SPEED]
}

export function runTrains(moves) {
  const D = ctx.D,
    track = line()
  let source = null
  for (const g of Object.values(ctx.groups)) for (const o of g.children) if (o.userData.train) source = o
  // The hollow stand-ins at TREE come out of the station module's merged mesh.
  const old = lift({
    name: 'tree stand-in',
    src: 'treeStation',
    keep: false,
    boxes: [{box: [-11.6, 58.55, 23.2, 3.3], y: [11.6, 16.4]}, {box: [-11.6, 58.1, 23.2, 0.45], y: [12.1, 16.4]}],
  })
  // Its boxes went into the kit batches, which carry no module name.
  const boxes = lift({
    name: 'tree stand-in boxes',
    instanced: true,
    keep: false,
    boxes: [{box: [-11.6, 58.55, 23.2, 3.3], y: [11.6, 16.4]}, {box: [-11.6, 58.1, 23.2, 0.45], y: [12.1, 16.4]}],
  })
  moves.standIn = old.children.length + boxes.children.length
  // One verge stalk south-west of the court grows up through the line.
  lift({
    name: 'stalks in the line',
    src: 'artParking',
    keep: false,
    boxes: [[-63.7, -46.7], [-62.8, -35.7]].map(([x, z]) => ({box: [x, z, 1.4, 1.4], y: [6.75, 10]})),
  })
  if (!source) {
    console.warn('moves: no coaches to run')
    return
  }

  // Cut the three coaches and a bellows out of the painted express, level and nose first along +x.
  const {cars: spec, joins, railY} = source.userData.train
  function cut({a, b, c}) {
    const tris = []
    for (let t = a / 3; t < b / 3; t++) tris.push(t)
    const g = part(source, tris).geometry,
      p = g.attributes.position,
      h = railY(c),
      slope = (railY(c + 3) - railY(c - 3)) / 6
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - c
      p.setXYZ(i, -x, p.getY(i) - h - slope * x, -(p.getZ(i) - 22) * WIDE)
    }
    g.computeBoundingSphere()
    return g
  }
  const bodies = spec.map(cut),
    bellows = cut(joins[0])
  const used = joins.reduce((m, j) => Math.max(m, j.b), 0),
    first = spec[0].a
  const all = source.geometry.attributes.position.count / 3,
    rest = []
  for (let t = 0; t < all; t++) if (t < first / 3 || t >= used / 3) rest.push(t)
  source.geometry = part(source, rest).geometry

  const paint = source.material,
    warm = flat()
  const coats = ['#087d8d', '#da5a2b', '#c12168']
  // Sliding doors in the middle arch, both sides; only the platform side ever opens.
  const top = u => 1.29 + 0.86 * Math.sqrt(Math.max(0, 1 - (u / 0.76) ** 2))
  function leaf(side, e, coat) {
    const k = painter(),
      z = side * 1.575,
      p = (u, y, o = 0) => [e * u, y, z + side * o]
    k.quad(p(0, 0.27), p(0.76, 0.27), p(0.76, 1.02), p(0, 1.02), coat)
    k.quad(p(0.06, 0.34, 0.006), p(0.7, 0.34, 0.006), p(0.7, 0.9, 0.006), p(0.06, 0.9, 0.006), '#2b1b3e', '#2b1b3e', coat)
    k.quad(p(0, 0.98, 0.01), p(0.76, 0.98, 0.01), p(0.76, 1.05, 0.01), p(0, 1.05, 0.01), '#ffd770')
    for (let i = 0; i < 8; i++) {
      const a = i * 0.095,
        b = a + 0.095
      k.quad(p(a, top(a) - 0.09), p(b, top(b) - 0.09), p(b, top(b)), p(a, top(a)), '#ed8b32', '#ed8b32', '#ffd770')
    }
    for (const [a, b] of [[0.004, 0.06], [0.68, 0.76]])
      k.quad(p(a, 1.05, 0.004), p(b, 1.05, 0.004), p(b, top(b) - 0.07, 0.004), p(a, top(a) - 0.07, 0.004), coat)
    k.quad(p(0.3, 1.15, 0.008), p(0.36, 1.15, 0.008), p(0.58, 1.75, 0.008), p(0.54, 1.75, 0.008), '#8afff8')
    return k.geo()
  }
  function doorway(side) {
    const k = painter(),
      z = side * 1.562,
      p = (u, y, o = 0) => [u, y, z + side * o]
    for (let i = -8; i < 8; i++) {
      const a = i * 0.095,
        b = a + 0.095
      k.quad(p(a, 0.28), p(b, 0.28), p(b, top(Math.abs(b))), p(a, top(Math.abs(a))), '#ffb35a', '#ffb35a', '#2b1338')
    }
    k.quad(p(-0.6, 2.02, 0.004), p(0.6, 2.02, 0.004), p(0.5, 2.1, 0.004), p(-0.5, 2.1, 0.004), '#fff6c8')
    for (const u of [-0.34, 0.34])
      k.quad(p(u - 0.02, 0.5, 0.006), p(u + 0.02, 0.5, 0.006), p(u + 0.02, 1.95, 0.006), p(u - 0.02, 1.95, 0.006), '#43e0cc')
    k.quad(p(-0.7, 0.28, 0.004), p(0.7, 0.28, 0.004), p(0.7, 0.5, 0.004), p(-0.7, 0.5, 0.004), '#4a214a')
    // Bridge plate run out over the gap.
    k.quad(
      [-0.72, 0.27, side * 1.45],
      [0.72, 0.27, side * 1.45],
      [0.72, 0.27, side * 1.93],
      [-0.72, 0.27, side * 1.93],
      '#ffb33c',
      '#ffb33c',
      '#ffe9a6',
    )
    return k.geo()
  }
  // The carriage as seen from a seat: open arched windows, benches, a lamp strip and two riders.
  function inside() {
    const k = painter(),
      Z = 1.14
    const q = (x0, x1, y0, y1, z, lo, hi = lo) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], lo, lo, hi)
    k.quad([-3, 0.5, -Z], [3, 0.5, -Z], [3, 0.5, Z], [-3, 0.5, Z], '#4a214a')
    for (let i = 0; i < 7; i++)
      k.quad(
        [-2.8 + i * 0.9, 0.505, -0.2],
        [-2.45 + i * 0.9, 0.505, 0],
        [-2.8 + i * 0.9, 0.505, 0.2],
        [-3.15 + i * 0.9, 0.505, 0],
        '#ed8b32',
      )
    for (const s of [-1, 1]) {
      const z = s * Z
      q(-3, 3, 0.5, 1.12, z, '#57264f', '#7a3e5e')
      q(-3, 3, 1.12, 1.18, z - s * 0.01, '#ffd770')
      for (const [x0, x1] of [[-3, -2.39], [-0.89, -0.75], [0.75, 0.89], [2.39, 3]])
        q(x0, x1, 1.18, 2.3, z, '#a3506a', '#ed8b32')
      for (const [u, w] of [[-1.64, 0.75], [0, 0.75], [1.64, 0.75]]) {
        const top = a => 1.7 + 0.55 * Math.sin(a),
          px = a => u - w * Math.cos(a)
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 8,
            b = a + Math.PI / 8
          k.quad([px(a), top(a), z], [px(b), top(b), z], [px(b), 2.3, z], [px(a), 2.3, z], '#da5a2b', '#da5a2b', '#ffb33c')
          k.quad(
            [px(a), top(a), z - s * 0.01],
            [px(b), top(b), z - s * 0.01],
            [px(b), top(b) + 0.05, z - s * 0.01],
            [px(a), top(a) + 0.05, z - s * 0.01],
            '#fff2b0',
          )
        }
        q(u - 0.02, u + 0.02, 1.18, 2.25, z - s * 0.005, '#ffd770')
      }
      // Ceiling vault.
      k.quad([-3, 2.3, z], [3, 2.3, z], [3, 2.72, s * 0.55], [-3, 2.72, s * 0.55], '#ed8b32', '#ed8b32', '#ffd770')
      for (const e of [-1, 1]) {
        const a = e * 0.95,
          b = e * 2.4,
          z0 = s * 0.72
        k.quad([a, 0.92, z0], [b, 0.92, z0], [b, 0.92, z], [a, 0.92, z], '#c04f7e')
        q(Math.min(a, b), Math.max(a, b), 0.5, 0.92, z0, '#292950', '#8d2f5e')
        k.quad(
          [a, 0.92, z - s * 0.02],
          [b, 0.92, z - s * 0.02],
          [b, 1.42, z - s * 0.02],
          [a, 1.42, z - s * 0.02],
          '#8d2f5e',
          '#8d2f5e',
          '#e06a8c',
        )
      }
      for (const x of [-0.92, 0.92]) q(x - 0.02, x + 0.02, 0.5, 2.66, s * 0.7, '#ffd770')
    }
    k.quad([-3, 2.72, -0.55], [3, 2.72, -0.55], [3, 2.72, 0.55], [-3, 2.72, 0.55], '#ffb33c')
    k.quad([-2.4, 2.71, -0.12], [2.4, 2.71, -0.12], [2.4, 2.71, 0.12], [-2.4, 2.71, 0.12], '#fff9df')
    for (const x of [-3, 3]) {
      const n = -Math.sign(x) * 0.01
      k.quad([x, 0.5, -Z], [x, 0.5, Z], [x, 2.3, Z], [x, 2.3, -Z], '#4a214a', '#4a214a', '#a3506a')
      k.quad([x, 2.3, -Z], [x, 2.3, Z], [x, 2.72, 0.55], [x, 2.72, -0.55], '#a3506a', '#a3506a', '#ffb33c')
      k.quad([x + n, 0.5, -0.5], [x + n, 0.5, 0.5], [x + n, 2.05, 0.5], [x + n, 2.05, -0.5], '#087d8d', '#087d8d', '#1de2d7')
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          b = a + Math.PI / 4,
          p = a => [x + 2 * n, 1.6 + 0.3 * Math.sin(a), 0.3 * Math.cos(a)]
        k.tri([x + 2 * n, 1.6, 0], p(a), p(b), '#fff2b0', '#8afff8', '#8afff8')
      }
    }
    // Riders on the benches: the park's own people. Nothing lights a cabin, so the light from the ceiling is painted on.
    const sun = new T.Vector3(0.2, 0.86, 0.3).normalize(),
      p = [0, 1, 2].map(() => new T.Vector3()),
      n = new T.Vector3(),
      e = new T.Vector3(),
      cloth = new T.Color(),
      paint = new T.Color()
    for (const [name, x, z, tint] of [
      ['guest_plume_adult_sit', 1.55, -0.88, 1],
      ['guest_plume_child_sit', 2.12, -0.88, 9],
      ['guest_frill_adult_sit', -1.55, 0.88, 2],
      ['guest_pod_adult_sit', 1.8, 0.88, 3],
    ]) {
      let g = geometry(name).solid
      if (g.index) g = g.toNonIndexed()
      const at = g.attributes,
        back = z > 0
      cloth.set(TINTS[tint])
      for (let t = 0; t < at.position.count; t += 3) {
        p.forEach((v, j) => {
          v.fromBufferAttribute(at.position, t + j)
          if (back) v.set(-v.x, v.y, -v.z)
          v.x += x
          v.y += 0.5
          v.z += z
        })
        n.subVectors(p[1], p[0]).cross(e.subVectors(p[2], p[0])).normalize()
        paint.setRGB(at.color.getX(t), at.color.getY(t), at.color.getZ(t))
        if (!(at.aPerson.getX(t) > 0.5)) paint.multiply(cloth)
        paint.multiplyScalar(0.5 + 0.5 * Math.max(0, n.dot(sun)))
        k.tri(...p.map(v => v.toArray()), paint)
      }
    }
    return k.geo()
  }
  const glow = glowTexture()
  const sprite = (color, size, x, y, z) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending}))
    s.scale.setScalar(size)
    s.position.set(x, y, z)
    return s
  }
  const beamGeo = new T.ConeGeometry(0.85, 4.5, 12, 1, true).rotateZ(Math.PI / 2).translate(5.6, 1.3, 0)
  const beamMat = new T.MeshBasicMaterial({
    color: '#ffd98a',
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const lampGeo = new T.CircleGeometry(0.19, 12).rotateY(Math.PI / 2),
    lampMat = new T.MeshBasicMaterial({color: '#fff6c4'})
  // The same paint, gone when the camera is (or is not) sitting in this car.
  const seated = (m, want) => {
    const c = m.clone()
    c.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
     vec3 seat=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
     bool in_=abs(seat.x)<3.3&&abs(seat.z)<1.2&&seat.y>.4&&seat.y<2.9;
     if(${want ? '!in_' : 'in_'})gl_Position=vec4(0.,0.,2.,1.);`,
      )
    }
    c.customProgramCacheKey = () => 'car' + want
    return c
  }
  const shell = seated(paint, false),
    trim = seated(warm, false),
    cabinPaint = seated(warm, true)
  const insideGeo = inside()
  const doorGeo = coats.map(c => [-1, 1].map(side => [-1, 1].map(e => leaf(side, e, c))))
  const holeGeo = [-1, 1].map(doorway)
  const mesh = (g, m, name) => {
    const o = new T.Mesh(g, m)
    o.name = name
    o.userData.rig = o.userData.moving = true
    return o
  }
  const groups = ['0', '1', '2'].map(l => ctx.group('trains' + l))

  // Stops, legs and the lap, all from the track itself.
  const stops = ['RAIL', 'SKY', 'TREE'].map(k => {
    const [x, z] = D.stops[k],
      s = track.nearest(x, z),
      a = track.at(s - 1, new T.Vector3()),
      b = track.at(s + 1, new T.Vector3())
    const [px, pX, pz, pZ] = D.platforms[k],
      dx = b.x - a.x,
      dz = a.z - b.z
    // Car +z is the right hand side of travel.
    const side = -dz * ((px + pX) / 2 - x) + dx * ((pz + pZ) / 2 - z) > 0 ? 0 : 1
    return {k, s, side}
  })
  const legs = stops.map((p, i) => (stops[(i + 1) % 3].s - p.s + track.L) % track.L)
  const LAP = legs.reduce((a, d) => a + DWELL + legTime(d), 0)
  function state(p) {
    p = ((p % LAP) + LAP) % LAP
    for (let i = 0; i < 3; i++) {
      if (p < DWELL) {
        const open = T.MathUtils.smoothstep(p, 2, 4) - T.MathUtils.smoothstep(p, 26, 28)
        return {s: stops[i].s, v: 0, open, side: stops[i].side}
      }
      p -= DWELL
      const tl = legTime(legs[i])
      if (p < tl) {
        const [d, v] = run(p, legs[i])
        return {s: stops[i].s + d, v, open: 0, side: 0}
      }
      p -= tl
    }
    return {s: stops[0].s, v: 0, open: 0, side: stops[0].side}
  }
  // Where each train stands at t = 0: doors open at SKY, doors open at TREE, and crossing the arrival walk.
  let over = DWELL * 3 + legTime(legs[0]) + legTime(legs[1]),
    walk = track.nearest(16.59, -22)
  for (let p = over; p < LAP; p += 0.05)
    if (state(p).s >= walk) {
      over = p
      break
    }
  const sky = DWELL + legTime(legs[0]) + 15,
    tree = 2 * DWELL + legTime(legs[0]) + legTime(legs[1]) + 17
  const fleet = [sky, tree, over].map((phase, n) => {
    const cars = bodies.map((g, i) => {
      const car = new T.Group()
      car.name = `express ${n + 1} car ${i + 1}`
      car.rotation.order = 'YZX'
      const cabin = mesh(insideGeo, cabinPaint, 'cabin')
      cabin.frustumCulled = false
      car.add(mesh(g, shell, 'coach'), cabin)
      const doors = [0, 1].map(side => {
        const hole = mesh(holeGeo[side], trim, 'doorway')
        hole.visible = false
        const leaves = [0, 1].map(e => mesh(doorGeo[i][side][e], trim, 'door'))
        car.add(hole, ...leaves)
        return {hole, leaves}
      })
      const halos = []
      if (i === 0) {
        const lamp = mesh(lampGeo, lampMat, 'head lamp')
        lamp.position.set(3.43, 1.39, 0)
        const halo = sprite('#ffcf6a', 1.7, 3.55, 1.39, 0),
          beam = mesh(beamGeo, beamMat, 'beam')
        car.add(lamp, halo, beam)
        halos.push(halo)
      }
      if (i === 2) {
        const tail = sprite('#ff3a5c', 0.8, -3.1, 1.3, 0)
        car.add(tail)
        halos.push(tail)
      }
      return {car, doors, halos}
    })
    const links = [0, 1].map(() => {
      const o = mesh(bellows, shell, 'bellows')
      o.rotation.order = 'YZX'
      return o
    })
    return {phase, cars, links}
  })

  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    d = new T.Vector3()
  // Set a body on the line with its middle s metres along, on two bogies.
  function seat(o, s, half, v) {
    track.at(s + half, a)
    track.at(s - half, b)
    o.position.addVectors(a, b).multiplyScalar(0.5)
    const dx = a.x - b.x,
      dy = a.y - b.y,
      dz = a.z - b.z,
      yaw = Math.atan2(-dz, dx)
    track.at(s + half + 3, c)
    track.at(s - half - 3, d)
    let turn = Math.atan2(-(c.z - a.z), c.x - a.x) - Math.atan2(-(b.z - d.z), b.x - d.x)
    turn = Math.atan2(Math.sin(turn), Math.cos(turn))
    // Lean into the curve, gently, and only as fast as the train is going.
    const roll = -Math.atan((v * v * turn) / (2 * half + 3) / 9.81) * 0.8
    o.rotation.set(roll, yaw, Math.atan2(dy, Math.hypot(dx, dz)))
    const home = groups[o.position.y < 3 ? 0 : o.position.y < 9 ? 1 : 2]
    if (o.parent !== home) home.add(o)
  }
  function update(t, dt, view) {
    const night = !!view?.night
    beamMat.opacity = night ? 0.13 : 0.035
    for (const train of fleet) {
      const q = state(train.phase + t)
      train.cars.forEach((x, i) => {
        seat(x.car, q.s + (1 - i) * PITCH, 1.9, q.v)
        x.doors.forEach(({hole, leaves}, side) => {
          const open = side === q.side ? q.open : 0
          hole.visible = open > 0.01
          leaves[0].position.x = -0.66 * open
          leaves[1].position.x = 0.66 * open
        })
        for (const h of x.halos) h.material.opacity = night ? 0.95 : 0.55
      })
      train.links.forEach((o, j) => seat(o, q.s + (0.5 - j) * PITCH, 0.5, q.v))
    }
  }
  update(0, 0, {})
  every(update)
  Object.assign(moves, {trains: {fleet, state, LAP, stops, legs, track}})
}
