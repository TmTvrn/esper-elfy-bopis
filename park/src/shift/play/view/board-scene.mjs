// The board line as it looks: the dock, the three gates ahead, rails, the kicker, and the ghost of your best run.
import * as T from 'three'
import {defined, geometry} from '../../../core/prop-kit.mjs'
import {V, piece, onFloor, free, mat, ease} from '../../stage/stage-kit.mjs'
import {rampY, rampAngle} from '../../sim/work-floor.mjs'
import {BOARD} from '../board-line.mjs'
import {ghostAt} from '../timed-run.mjs'
import {RAIL} from '../tuning.mjs'

const GOLD = new T.Color('#ffd45a'),
  MINT = new T.Color('#53e0c4')

/** Where a gate stands in the scene, and which way through it. */
export function gatePlace(world, gate) {
  if (gate.s == null) return {x: gate.x, y: world.levels[gate.l], z: gate.z, yaw: gate.yaw, half: gate.half}
  const a = rampAngle(gate.s),
    e = world.eye
  return {
    x: e.x + gate.r * Math.cos(a),
    y: rampY(gate.s),
    z: e.z + gate.r * Math.sin(a),
    yaw: Math.atan2(-Math.sin(a), Math.cos(a)),
    half: gate.half,
  }
}

export function buildBoardScene(world, still) {
  const root = new T.Group()
  root.name = 'break · board line'

  // ---- the dock, with a board hovering over it ----
  const start = new T.Group()
  start.position.copy(V(BOARD.start.x, world.levels[BOARD.start.l], BOARD.start.z))
  start.rotation.y = -BOARD.start.yaw
  const board = piece(defined().includes('ride_board') ? 'ride_board' : 'play_board')
  start.add(piece('play_dock'), board)
  root.add(start)

  // ---- three gates, moved along as they are passed ----
  const band = new T.TorusGeometry(1, 0.04, 6, 48, Math.PI)
  // Light that rises from the floor and is gone before the eye: what you add at the bottom, nothing at the top.
  const sheet = new T.PlaneGeometry(1, 1.2).translate(0, 0.6, 0)
  sheet.setAttribute('color', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0.5, 0.36, 0.1, 0.5, 0.36, 0.1], 3))
  const light = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
  })
  const gates = [0, 1, 2].map(i => {
    const g = new T.Group(),
      paint = new T.MeshBasicMaterial({color: MINT, transparent: true, opacity: 0.95 - i * 0.3, toneMapped: false}),
      posts = [piece('play_post'), piece('play_post')],
      arch = new T.Mesh(band, paint),
      floor = new T.Mesh(new T.PlaneGeometry(1, 0.24), onFloor(MINT, {transparent: true, opacity: 0.7 - i * 0.2}))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = 0.012
    const arrow = piece('play_arrow'),
      veil = new T.Mesh(sheet, light)
    g.add(...posts, arch, floor)
    if (!i) g.add(arrow, veil)
    g.visible = false
    root.add(g)
    return {g, paint, posts, arch, floor, arrow, veil, at: -1, born: 0}
  })

  // ---- chevrons along the way meant, one drawing for each floor ----
  const chevron = new T.ShapeGeometry(
    new T.Shape(
      [[-0.22, -0.12], [0, 0.1], [0.22, -0.12], [0.22, 0.02], [0, 0.24], [-0.22, 0.02]].map(p => new T.Vector2(...p)),
    ),
  )
  chevron.rotateX(-Math.PI / 2)
  const painted = Object.entries(BOARD.lines).map(([l, line]) => {
    const at = []
    let spare = 1.5
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1],
        [bx, bz] = line[i],
        long = Math.hypot(bx - ax, bz - az)
      for (; spare < long; spare += 3)
        at.push([ax + ((bx - ax) * spare) / long, az + ((bz - az) * spare) / long, Math.atan2(bx - ax, bz - az)])
      spare -= long
    }
    const marks = new T.InstancedMesh(chevron, onFloor('#53e0c4', {transparent: true, opacity: 0.6}), at.length),
      q = new T.Quaternion(),
      up = new T.Vector3(0, 1, 0),
      one = new T.Vector3(1, 1, 1),
      m = new T.Matrix4()
    at.forEach(([x, z, yaw], i) => marks.setMatrixAt(i, m.compose(V(x, world.levels[l] + 0.014, z), q.setFromAxisAngle(up, -yaw), one)))
    marks.visible = false
    root.add(marks)
    return {marks, l}
  })

  // ---- rails and the kicker ----
  const brass = mat('#e2b252', {roughness: 0.3, metalness: 0.6}),
    glow = new T.MeshBasicMaterial({color: MINT, toneMapped: false}),
    feet = mat('#2c3d6b')
  for (const r of BOARD.rails) {
    const y = world.levels[r.l],
      a = V(r.a[0], y + RAIL.height, r.a[1]),
      b = V(r.b[0], y + RAIL.height, r.b[1]),
      long = a.distanceTo(b),
      g = new T.Group()
    g.position.lerpVectors(a, b, 0.5)
    g.lookAt(b)
    const bar = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, long, 10), brass),
      line = new T.Mesh(new T.PlaneGeometry(0.06, long), glow)
    bar.rotation.x = Math.PI / 2
    line.rotation.x = -Math.PI / 2
    line.position.y = 0.037
    g.add(bar, line)
    for (let i = 0; i <= 3; i++) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.03, 0.07, RAIL.height, 8), feet)
      foot.position.set(0, -RAIL.height / 2, (i / 3 - 0.5) * (long - 0.1))
      g.add(foot)
    }
    root.add(g)
  }
  for (const k of BOARD.kickers) {
    const side = new T.Shape().moveTo(0, 0).lineTo(k.long, 0).lineTo(k.long, k.high).closePath()
    const shape = new T.ExtrudeGeometry(side, {depth: k.half * 2, bevelEnabled: false})
    shape.translate(0, 0, -k.half)
    shape.rotateY(Math.PI / 2) // its run now goes along -z, the way it faces
    const wedge = new T.Mesh(shape, mat('#ff7a59', {flatShading: true}))
    wedge.position.copy(V(k.x, world.levels[k.l], k.z))
    wedge.rotation.y = -k.yaw
    const slope = Math.atan2(k.high, k.long)
    for (const u of [0.3, 0.55, 0.8]) {
      const stripe = new T.Mesh(new T.PlaneGeometry(k.half * 1.7, 0.13), new T.MeshBasicMaterial({color: '#fff8e8', toneMapped: false}))
      stripe.rotation.x = -Math.PI / 2 + slope
      stripe.position.set(0, k.high * u + 0.008, -k.long * u)
      wedge.add(stripe)
    }
    root.add(wedge)
  }

  // ---- the ghost: your best run, seen through ----
  const thin = new T.MeshBasicMaterial({color: '#aef7ff', transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false})
  const ghost = new T.Group()
  const name = defined().includes('ride_board') ? 'ride_board' : 'play_board'
  for (const g of Object.values(geometry(name)).filter(g => g.isBufferGeometry)) {
    const m = new T.Mesh(g, thin)
    m.userData.shared = true // the kit keeps its shapes
    ghost.add(m)
  }
  const wisp = new T.Mesh(new T.ConeGeometry(0.16, 0.8, 10, 1, true), thin)
  wisp.rotation.x = Math.PI / 2
  wisp.position.set(0, 0.2, 0.9)
  const spirit = new T.Mesh(new T.CapsuleGeometry(0.19, 0.55, 4, 10), thin)
  spirit.position.y = 0.95
  ghost.add(wisp, spirit)
  ghost.visible = false
  root.add(ghost)

  function seat(slot, i, now) {
    const gate = BOARD.gates[i]
    slot.at = i
    slot.born = now
    if (!gate) return
    const p = gatePlace(world, gate),
      fx = Math.cos(p.yaw),
      fz = -Math.sin(p.yaw) // across the way through
    slot.g.position.copy(V(p.x, p.y, p.z))
    slot.g.rotation.y = -p.yaw
    slot.posts[0].position.x = -p.half
    slot.posts[1].position.x = p.half
    slot.arch.scale.set(p.half, 0.55, 1)
    slot.arch.position.y = 1.92
    slot.floor.scale.x = p.half * 2
    slot.veil.scale.x = p.half * 2
    slot.across = [fx, fz]
  }

  return {
    root,
    /** run: the TimedRun being ridden, or null; trail: the ghost's footprints. */
    frame(run, trail, now) {
      const t = now / 1000,
        riding = run && run.state !== 'done' && run.state !== 'ready'
      board.visible = !riding
      for (const p of painted) p.marks.visible = riding
      board.position.y = still ? 0.1 : 0.1 + 0.05 * Math.sin(t * 2.2)
      board.rotation.y = still ? 0 : Math.sin(t * 0.7) * 0.25
      gates.forEach((slot, k) => {
        const i = riding ? run.next + k : -1,
          on = i >= 0 && i < BOARD.gates.length
        slot.g.visible = on
        if (!on) return void (slot.at = -1)
        if (slot.at !== i) seat(slot, i, now)
        const pop = still ? 1 : ease((now - slot.born) / 260)
        slot.g.scale.setScalar(0.7 + 0.3 * pop)
        slot.paint.color.copy(k ? MINT : GOLD)
        slot.floor.material.color.copy(k ? MINT : GOLD)
        if (!k) slot.arrow.position.set(0, 2.8 + (still ? 0 : 0.09 * Math.sin(t * 5)), 0)
      })
      const g = run?.state === 'riding' ? ghostAt(trail, run.t) : null
      ghost.visible = !!g
      if (g) {
        ghost.position.copy(V(g.x, g.y, g.z))
        ghost.rotation.y = -g.heading
      }
    },
    dispose() {
      root.removeFromParent()
      free(root)
      thin.dispose()
    },
  }
}
