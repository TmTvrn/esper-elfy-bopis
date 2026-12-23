// The Radbug meadow as it looks: a dirt ribbon that rides over the mounds, kerbs, mud, barrels, flags, and a silly trophy.
import * as T from 'three'
import {define, defined, geometry} from '../../../core/prop-kit.mjs'
import {V, piece, plate, free, mat} from '../../stage/stage-kit.mjs'
import mark from '../../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__radbug-remote-runner/mark.webp?inline'
import {createGates} from './gates.mjs'
import {TRACK, HALF, LENGTH, MUD, BARRELS, RADBUG_COURSE, along} from '../radbug-course.mjs'

const BLUE = '#2349e8',
  LIME = '#b8ff2a',
  ORANGE = '#ff8a1c',
  RED = '#e8212a',
  INK = '#171720',
  CREAM = '#fff8e8'
function once(name, build) {
  if (!defined().includes(name)) define(name, build)
}
function defineMeadow() {
  once('play_barrel', b => {
    b.lathe([[0.001, 0], [0.3, 0], [0.37, 0.25], [0.37, 0.55], [0.3, 0.8], [0.001, 0.8]], 0, 0, 0, {c: BLUE, n: 14})
    for (const y of [0.16, 0.64]) b.ring(0.35, 0.03, 0, y, 0, {c: LIME, rx: Math.PI / 2, n: 18})
    b.cyl(0.3, 0.02, 0, 0.805, 0, {c: ORANGE, n: 14})
    b.cyl(0.07, 0.03, 0.12, 0.825, 0, {c: INK, n: 8})
  })
  once('play_kerb', b => b.chamfer(0.34, 0.14, 0.85, 0, 0.07, 0, {c: '#ffffff', r: 0.05}))
  once('play_flag', b => {
    b.cyl(0.035, 2.2, 0, 1.1, 0, {c: CREAM, n: 6})
    b.ball(0.07, 0, 2.23, 0, {c: ORANGE, glow: true})
    b.slab([[0, 0], [0.8, -0.2], [0, -0.45]], 0.03, 0.03, 2.15, 0, {c: LIME})
  })
  once('play_tire', b => {
    for (const y of [0.16, 0.44]) b.ring(0.3, 0.14, 0, y, 0, {c: INK, rx: Math.PI / 2, n: 14, m: 8})
    b.ring(0.3, 0.05, 0, 0.56, 0, {c: ORANGE, rx: Math.PI / 2, n: 18})
  })
}

/** ground(x, z): the height of the meadow with the mounds on it. */
export function buildRadbugScene(ground, still) {
  defineMeadow()
  const root = new T.Group()
  root.name = 'break · radbug meadow'

  // ---- the dirt, laid over the ground in short lengths, darker at the edges where nobody drives ----
  const across = [-HALF - 0.35, -HALF * 0.8, -0.5, 0, 0.5, HALF * 0.8, HALF + 0.35],
    tones = ['#4d3526', '#a5744a', '#b98a5c', '#a97a50', '#b98a5c', '#a5744a', '#4d3526'].map(c => new T.Color(c)),
    steps = Math.ceil(LENGTH / 0.6),
    points = [],
    colors = [],
    faces = []
  for (let i = 0; i <= steps; i++)
    across.forEach((side, j) => {
      const p = along((i / steps) * LENGTH, side),
        v = V(p.x, ground(p.x, p.z) + (j === 0 || j === across.length - 1 ? 0.02 : 0.08), p.z),
        worn = i % 2 ? 1 : 0.93
      points.push(v.x, v.y, v.z)
      colors.push(tones[j].r * worn, tones[j].g * worn, tones[j].b * worn)
    })
  const w = across.length
  for (let i = 0; i < steps; i++)
    for (let j = 0; j < w - 1; j++) {
      const a = i * w + j
      faces.push(a, a + 1, a + w, a + 1, a + w + 1, a + w)
    }
  const dirt = new T.BufferGeometry()
  dirt.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  dirt.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  dirt.setIndex(faces)
  dirt.computeVertexNormals()
  root.add(new T.Mesh(dirt, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.95, side: T.DoubleSide})))

  // ---- kerbs: one drawing, two colors turn about ----
  const count = Math.floor(LENGTH / 1.7) * 2,
    kerbs = new T.InstancedMesh(geometry('play_kerb').solid, mat('#ffffff', {vertexColors: true}), count),
    seat = new T.Object3D()
  kerbs.userData.shared = true // the shape belongs to the kit
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1,
      p = along((i >> 1) * 1.7, side * (HALF + 0.5))
    seat.position.copy(V(p.x, ground(p.x, p.z) - 0.01, p.z))
    seat.rotation.set(0, -p.yaw, 0)
    seat.updateMatrix()
    kerbs.setMatrixAt(i, seat.matrix)
    kerbs.setColorAt(i, new T.Color((i >> 1) % 2 ? CREAM : RED))
  }
  root.add(kerbs)

  // ---- mud: dark, wet, a little bigger than it looks safe ----
  const wet = mat('#3a2417', {roughness: 0.18, metalness: 0.25, side: T.DoubleSide})
  for (const m of MUD) {
    const blob = (dx, dz, r, lift) => {
      const g = new T.CircleGeometry(r, 18)
      const at = g.attributes.position
      for (let i = 0; i < at.count; i++) {
        const x = m.x + dx + at.getX(i),
          z = m.z + dz + at.getY(i)
        at.setXYZ(i, x, ground(x, z) + lift, -z)
      }
      g.computeVertexNormals()
      root.add(new T.Mesh(g, wet))
    }
    blob(0, 0, m.r, 0.1)
    for (let k = 0; k < 6; k++) blob(Math.cos(k * 1.9) * m.r, Math.sin(k * 1.9) * m.r, 0.3 + 0.12 * (k % 3), 0.11)
  }

  // ---- barrels, flags and tire stacks ----
  const barrels = BARRELS.map(() => {
    const g = new T.Group(),
      tip = new T.Group(),
      spin = piece('play_barrel')
    spin.position.y = -0.4
    tip.add(spin)
    tip.position.y = 0.4
    g.add(tip)
    root.add(g)
    return {g, tip, spin}
  })
  const stand = (name, p, turn = 0) => {
    const q = piece(name)
    q.position.copy(V(p.x, ground(p.x, p.z), p.z))
    q.rotation.y = turn
    root.add(q)
    return q
  }
  const flags = [8, 34, 58, 88, LENGTH - 24].map((s, i) => stand('play_flag', along(s, (i % 2 ? 1 : -1) * (HALF + 1.4)), i))
  for (const s of [27, 29, 31, 64, 66, 101, 103]) stand('play_tire', along(s, -(HALF + 1.5)))

  // ---- the start: a banner with the maker's mark, and the trophy on its barrel ----
  const line = along(0),
    arch = new T.Group()
  arch.position.copy(V(line.x, ground(line.x, line.z), line.z))
  arch.rotation.y = -line.yaw
  for (const s of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 3.5, 10), mat(s < 0 ? BLUE : LIME))
    post.position.set(s * (HALF + 0.8), 1.75, 0)
    arch.add(post)
  }
  const texture = new T.TextureLoader().load(mark)
  texture.colorSpace = T.SRGBColorSpace
  const banner = new T.Mesh(new T.BoxGeometry(HALF * 2 + 1.9, 0.75, 0.08), mat(INK)),
    name = new T.Mesh(new T.PlaneGeometry(2.6, 0.72), new T.MeshBasicMaterial({map: texture, transparent: true, toneMapped: false}))
  banner.position.y = 3.3
  name.position.set(0, 3.3, 0.05) // facing back down the straight
  arch.add(banner, name)
  const square = new T.PlaneGeometry(HALF / 4, 0.4).rotateX(-Math.PI / 2),
    paints = [INK, CREAM].map(c => new T.MeshBasicMaterial({color: c, toneMapped: false}))
  for (let i = 0; i < 16; i++) {
    const q = new T.Mesh(square, paints[(i + (i >> 3)) % 2])
    q.position.set(((i % 8) - 3.5) * (HALF / 4), 0.1, i < 8 ? 0.2 : -0.2)
    arch.add(q)
  }
  root.add(arch)
  const podium = along(-6, HALF + 2.2),
    foot = ground(podium.x, podium.z),
    box = stand('play_barrel', podium),
    trophy = piece('play_trophy')
  box.scale.set(1.3, 0.7, 1.3)
  trophy.position.copy(V(podium.x, foot + 0.57, podium.z))
  trophy.scale.setScalar(1.5)
  const sign = plate('World Meadow Cup', 1.3, 0.26, {px: 512, bg: INK, fg: LIME})
  sign.position.copy(V(podium.x, foot + 1.95, podium.z))
  sign.rotation.y = -line.yaw
  root.add(trophy, sign)

  // ---- a bug waiting at the start when nobody drives ----
  const parked = defined().includes('ride_radbug') ? piece('ride_radbug') : null
  if (parked) {
    const s = RADBUG_COURSE.start
    parked.position.copy(V(s.x, ground(s.x, s.z) + 0.05, s.z))
    parked.rotation.y = -s.yaw
    root.add(parked)
  }
  const gates = createGates(
    root,
    i => {
      const g = RADBUG_COURSE.gates[i % RADBUG_COURSE.gates.length]
      return {...g, y: ground(g.x, g.z)}
    },
    still,
  )
  return {
    root,
    frame(run, now, fallen) {
      const riding = run && (run.state === 'riding' || run.state === 'count')
      if (parked) parked.visible = !riding
      gates(riding ? run.next : -1, run?.total, now)
      trophy.rotation.y = still ? 0 : now / 900
      if (!still) flags.forEach((f, i) => (f.rotation.y = i + 0.25 * Math.sin(now / 320 + i * 2)))
      fallen?.forEach((b, i) => {
        const q = barrels[i]
        q.g.position.copy(V(b.x, ground(b.x, b.z) + b.y, b.z))
        q.g.rotation.y = -b.way
        // Tipped over the way it was sent, then rolling.
        q.tip.rotation.x = (-b.tip * Math.PI) / 2
        q.spin.rotation.y = b.roll
      })
    },
    dispose() {
      root.removeFromParent()
      texture.dispose()
      free(root)
    },
  }
}
