// The physics world, in scene meters (y up, z south). It only knows bodies: what they look like is told to it by whoever adds
// them. Nothing here is read by the rules. It steps at 60 Hz by its own clock, so it can run slow while the day does not.
import {Matrix4, Quaternion, Vector3} from 'three'
import {CELL} from '../sim/floor-grid.mjs'

export const PILE = {
  gravity: -13, // a little more than real: things land sooner, and feel like toys
  awake: 300, // bodies that may move at once; the oldest are frozen first
  steps: 3, // most steps in one frame, so a slow machine slows the pile and not the game
  tile: 4, // walls are read from the floor grid in squares of this many meters
  tall: 3.2,
}
const DT = 1 / 60,
  UP = new Vector3(0, 1, 0),
  S = new Vector3(1, 1, 1)
// who meets whom: standing things 1, loose things 2, the cart 4, loose limbs 8, the ground 16, walls 32
const mask = (is, meets) => (is << 16) | meets
export const GROUPS = {
  still: mask(1, 14),
  ground: mask(16, 14),
  wall: mask(32, 14),
  thing: mask(2, 63),
  cart: mask(4, 10),
  limb: mask(8, 51),
  slip: mask(2, 50), // something that got stuck passes by what stands, for a moment
  burst: mask(2, 48), // crates that fly apart pass by each other too, or they would share one speed and land as a stack
}

export async function loadEngine() {
  const {default: R} = await import('./engine.mjs')
  await R.init()
  warmUp(R)
  return R
}
/** The first steps of the engine are ten times slower than the rest. They are taken here, not in the first crash. */
function warmUp(R) {
  const world = new R.World({x: 0, y: -10, z: 0})
  world.createCollider(R.ColliderDesc.cuboid(5, 0.5, 5))
  for (let i = 0; i < 60; i++)
    world.createCollider(
      R.ColliderDesc.cuboid(0.1, 0.1, 0.1),
      world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation((i % 5) * 0.21, 0.7 + (i / 5) * 0.21, 0)),
    )
  for (let i = 0; i < 40; i++) world.step()
  world.free()
}

export function createPile(R, {levels, grids, breakables}) {
  const world = new R.World({x: 0, y: PILE.gravity, z: 0}),
    bodies = new Set(),
    grounds = new Set(),
    tiles = new Map(),
    boxes = new Map(), // the fixed box of a breakable that stands in reach
    pushers = new Map()
  world.timestep = DT
  world.integrationParameters.numSolverIterations = 3
  const M = new Matrix4(),
    P = new Vector3(),
    Q = new Quaternion(),
    pile = {R, world, bodies, awake: 0, ms: 0, pace: 1, onLand: null}
  let left = 0,
    age = 0

  function ground(l) {
    if (grounds.has(l)) return
    grounds.add(l)
    const g = grids[l],
      wide = Math.max(g.w, g.h) * CELL
    world.createCollider(
      R.ColliderDesc.cuboid(wide / 2 + 20, 0.5, wide / 2 + 20)
        .setTranslation(g.x0 + (g.w * CELL) / 2, levels[l] + 0.08 - 0.5, -(g.z0 + (g.h * CELL) / 2))
        .setFriction(0.8)
        .setCollisionGroups(GROUPS.ground),
    )
  }
  /** Walls of one tile, as few boxes as rows of blocked cells need. Cells under something that can fall are left open. */
  function tile(l, i, j) {
    const k = l + ':' + i + ':' + j
    if (tiles.has(k)) return
    tiles.set(k, true)
    const g = grids[l],
      n = Math.round(PILE.tile / CELL),
      a0 = i * n,
      b0 = j * n,
      shut = new Uint8Array(n * n)
    const near = breakables.near(l, g.x0 + (a0 + n / 2) * CELL, g.z0 + (b0 + n / 2) * CELL, PILE.tile)
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        const x = a0 + a,
          z = b0 + b
        if (x < 0 || z < 0 || x >= g.w || z >= g.h || g.open[z * g.w + x]) continue
        const X = g.x0 + (x + 0.5) * CELL,
          Z = g.z0 + (z + 0.5) * CELL
        if (breakables.ownerAt?.(l, X, Z)) continue
        // props are drawn a little bigger than their box in the plan; behind a shelf stands a real wall
        if (!near.some(q => inside(q, X, Z, q.what === 'shelf' ? 0.14 : 0.34))) shut[b * n + a] = 1
      }
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        if (!shut[b * n + a]) continue
        let w = 1,
          h = 1
        while (a + w < n && shut[b * n + a + w]) w++
        grow: while (b + h < n) {
          for (let q = 0; q < w; q++) if (!shut[(b + h) * n + a + q]) break grow
          h++
        }
        for (let r = 0; r < h; r++) shut.fill(0, (b + r) * n + a, (b + r) * n + a + w)
        world.createCollider(
          R.ColliderDesc.cuboid((w * CELL) / 2, PILE.tall / 2, (h * CELL) / 2)
            .setTranslation(g.x0 + (a0 + a + w / 2) * CELL, levels[l] + PILE.tall / 2, -(g.z0 + (b0 + b + h / 2) * CELL))
            .setFriction(0.3)
            .setCollisionGroups(GROUPS.wall),
        )
      }
  }
  function box(b) {
    if (boxes.has(b) || b.down) return
    Q.setFromAxisAngle(UP, b.turn)
    const c = world.createCollider(
      R.ColliderDesc.cuboid(b.w / 2 - 0.02, b.h / 2, b.d / 2 - 0.02).setTranslation(b.x, levels[b.l] + b.h / 2, -b.z).setRotation(Q)
        .setFriction(0.5)
        .setCollisionGroups(GROUPS.still),
    )
    boxes.set(b, c)
  }
  /** Makes ready what stands around a spot: floor, walls and standing things. */
  pile.around = (l, x, z, r = 5) => {
    ground(l)
    const g = grids[l],
      t = PILE.tile
    for (let i = Math.floor((x - r - g.x0) / t); i <= Math.floor((x + r - g.x0) / t); i++)
      for (let j = Math.floor((z - r - g.z0) / t); j <= Math.floor((z + r - g.z0) / t); j++) tile(l, i, j)
    for (const b of breakables.near(l, x, z, r)) box(b)
  }
  /** Its box goes when it falls, and comes back when it stands. */
  pile.free = b => {
    const c = boxes.get(b)
    if (c) world.removeCollider(c, true)
    boxes.delete(b)
  }
  /** What stands so close that it overlaps b lets it go for now, or the two would push each other through the ceiling. */
  pile.unwedge = b => {
    for (const q of breakables.near(b.l, b.x, b.z, Math.hypot(b.w, b.d) / 2))
      if (q !== b && boxes.has(q) && !(q.run && q.run === b.run) && overlap(b, q)) pile.free(q)
  }

  /**
   * One thing that moves. shapes: [{box: [w, h, d]} | {ball: r} | {can: [r, h]}, with at: [x, y, z] in its own frame].
   * wear(matrix, body) is called after every step in which it moved; matrix is shared, so copy it to keep it.
   */
  pile.add = ({
    shapes,
    at,
    turn = Q.identity(),
    v = [0, 0, 0],
    spin = [0, 0, 0],
    mass = 1,
    bounce = 0.25,
    grip = 0.6,
    drag = 0.05,
    lift = 1,
    group = GROUPS.thing,
    wear = null,
    tag = null,
    fast = false,
  }) => {
    const rb = world.createRigidBody(
      R.RigidBodyDesc.dynamic().setTranslation(at.x, at.y, at.z).setRotation(turn).setLinvel(...v)
        .setAngvel({x: spin[0], y: spin[1], z: spin[2]})
        .setLinearDamping(drag)
        .setAngularDamping(0.35)
        .setGravityScale(lift)
        .setCcdEnabled(fast),
    )
    let volume = 0
    for (const s of shapes) volume += s.box ? s.box[0] * s.box[1] * s.box[2] : s.ball ? 4.19 * s.ball ** 3 : 3.14 * s.can[0] ** 2 * s.can[1]
    for (const s of shapes) {
      const d = s.box
        ? R.ColliderDesc.cuboid(...s.box.map(q => Math.max(0.01, q / 2)))
        : s.ball
          ? R.ColliderDesc.ball(s.ball)
          : R.ColliderDesc.capsule(Math.max(0.01, s.can[1] / 2 - s.can[0]), s.can[0])
      if (s.at) d.setTranslation(...s.at)
      world.createCollider(
        d.setDensity(mass / Math.max(1e-4, volume)).setRestitution(bounce).setFriction(grip).setCollisionGroups(group),
        rb,
      )
    }
    const b = {
      rb,
      wear,
      tag,
      shapes,
      size: 1, // as drawn: near-eye.mjs makes it smaller
      born: age++,
      p0: at.clone(),
      p1: at.clone(),
      q0: turn.clone(),
      q1: turn.clone(),
      vy: v[1],
      still: false,
      frozen: false,
    }
    bodies.add(b)
    return b
  }
  pile.drop = b => {
    if (!bodies.delete(b)) return
    world.removeRigidBody(b.rb)
  }
  pile.gravity = -PILE.gravity
  /** How far the floor is open straight ahead of the eye (scene meters), up to `most`. */
  pile.clearAhead = (l, eye, most) => {
    let far = 0.9
    while (far < most && grids[l].free(eye.x + Math.sin(eye.yaw) * (far + 0.3), -eye.z + Math.cos(eye.yaw) * (far + 0.3))) far += 0.15
    return far
  }
  /** Changes what a body meets. */
  pile.meet = (b, group) => {
    for (let i = 0; i < b.rb.numColliders(); i++) b.rb.collider(i).setCollisionGroups(group)
  }
  /** From a certain moment on a body that slips by what stands meets it again, once it is clear of it. */
  pile.solidify = b => {
    b.think = () => {
      for (let i = 0; i < b.rb.numColliders(); i++) {
        const c = b.rb.collider(i)
        if (world.intersectionWithShape(c.translation(), c.rotation(), c.shape, undefined, mask(2, 1))) return
      }
      pile.meet(b, GROUPS.thing)
      b.think = null
    }
  }
  /** Something the game moves, which shoves what lies in its way. */
  pile.push = (id, spec) => {
    let p = pushers.get(id)
    if (!spec) {
      if (p) world.removeRigidBody(p)
      pushers.delete(id)
      return
    }
    Q.setFromAxisAngle(UP, -spec.yaw)
    const at = {x: spec.x, y: spec.y + 0.5, z: -spec.z}
    if (!p) {
      p = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(at.x, at.y, at.z).setRotation(Q))
      world.createCollider(
        R.ColliderDesc.roundCuboid(spec.w / 2, 0.34, spec.d / 2, 0.08).setFriction(0.2).setCollisionGroups(GROUPS.cart),
        p,
      )
      pushers.set(id, p)
    }
    const was = p.translation()
    if (Math.hypot(was.x - at.x, was.z - at.z) > 1.5) p.setTranslation(at, true)
    p.setNextKinematicTranslation(at)
    p.setNextKinematicRotation(Q)
  }

  function step() {
    world.step()
    let awake = 0,
      oldest = null
    for (const b of bodies) {
      if (b.frozen) continue
      if (b.rb.isSleeping()) {
        if (!b.still) {
          b.p0.copy(b.p1)
          b.q0.copy(b.q1)
          b.still = 1
        }
        continue
      }
      b.still = false
      awake++
      if (!oldest || b.born < oldest.born) oldest = b
      b.p0.copy(b.p1)
      b.q0.copy(b.q1)
      const t = b.rb.translation(),
        r = b.rb.rotation()
      b.p1.set(t.x, t.y, t.z)
      b.q1.set(r.x, r.y, r.z, r.w)
      const vy = b.rb.linvel().y
      if (b.vy < -1.6 && vy > b.vy * 0.4) pile.onLand?.(b, -b.vy)
      b.vy = vy
      b.think?.(b)
    }
    if (awake > PILE.awake && oldest) {
      oldest.rb.setBodyType(R.RigidBodyType.Fixed, false)
      oldest.frozen = true
      oldest.p0.copy(oldest.p1)
      oldest.q0.copy(oldest.q1)
      show(oldest, 1)
    }
    pile.awake = awake
  }
  const show = (b, k) => b.wear?.(M.compose(P.lerpVectors(b.p0, b.p1, k), Q.slerpQuaternions(b.q0, b.q1, k), S.setScalar(b.size)), b)
  /** Draws a body smaller or in full size again; only looks. */
  pile.resize = (b, size) => {
    b.size = size
    show(b, b.k ?? 1)
  }
  /** True while something moves. */
  pile.run = dt => {
    if (!pile.awake && !pile.stir) return false
    const t = performance.now()
    left += Math.min(dt, 0.1) * pile.pace
    let n = 0
    while (left >= DT && n < PILE.steps) {
      step()
      left -= DT
      n++
      pile.stir = false
    }
    if (left > DT) left = 0
    const k = left / DT
    for (const b of bodies) {
      if (b.frozen || b.still === 2) continue
      b.k = k
      if (b.still === 1) b.still = 2 // one last time, where it came to rest
      show(b, k)
    }
    pile.ms += (performance.now() - t - pile.ms) * 0.2
    return true
  }
  pile.end = () => {
    for (const b of bodies) world.removeRigidBody(b.rb)
    bodies.clear()
    world.free()
  }
  return pile
}

/** Whether two boxes on the floor overlap, near enough: their middles are closer than the reach of both along the line between. */
function overlap(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz) || 1,
    reach = q =>
      (Math.abs((dx * Math.cos(q.turn) + dz * Math.sin(q.turn)) / d) * q.w +
        Math.abs((-dx * Math.sin(q.turn) + dz * Math.cos(q.turn)) / d) * q.d) /
      2
  return d < reach(a) + reach(b) + 0.03
}

function inside(b, x, z, more) {
  const c = Math.cos(b.turn),
    s = Math.sin(b.turn),
    dx = x - b.x,
    dz = z - b.z
  return Math.abs(dx * c + dz * s) < b.w / 2 + more && Math.abs(-dx * s + dz * c) < b.d / 2 + more
}
