// The driving model: feet, a cart to push or to ride, a scooter, a hoverboard and the Radbug. Plain numbers, 60 steps a second,
// the same with or without a page. step() moves `me`, keeps me.ride up to date for whoever draws or sounds it, and returns what was hit.
import {walk, enterRamp, turn} from '../sim/walker.mjs'
import {VEHICLES, WALLS, LINE, STEP_OFF} from './tuning.mjs'
import {freshRide, roll, numbers, endDrift} from './ride.mjs'
import {createLineFinder} from './lines.mjs'
import {createFloors, fit} from './body.mjs'
import {createContacts} from './contacts.mjs'
import {alongRamp, atLanding, rideRamp, follow} from './heights.mjs'
import {clamp, wrapAngle} from '../../core/math.mjs'

export function createDriver(world) {
  const floors = createFloors(world),
    grids = new Proxy({}, {get: (_, l) => floors.grid(l)}),
    ground = Object.create(world, {grids: {value: grids}}) // the walker's world, with what has fallen out of the way
  let lines = null,
    finder = null,
    told = []
  const tell = (kind, data) => told.push([kind, data]),
    touch = createContacts(floors, tell)

  /** Stand still where you are, on or in this vehicle. */
  function reset(me, vehicle = me.ride?.vehicle || 'foot') {
    me.ride = freshRide(vehicle, me.yaw)
    me.ride.on = !!VEHICLES[vehicle] && !VEHICLES[vehicle].pushed
    me.ride.from = [me.x, me.z, me.l]
    me.swing = 0
    touch.still()
    return me.ride
  }

  /** ctx: {vehicle, load 0..1, damage, lines, bodies(l, x, z, r), solids(l, x, z, r)}. */
  function step(me, input, dt, ctx = {}) {
    const vehicle = ctx.vehicle || 'foot',
      contacts = []
    let ride = me.ride
    if (!ride || ride.vehicle !== vehicle) {
      const was = ride?.vehicle
      ride = reset(me, vehicle)
      if (was) tell('vehicle', {id: vehicle, was})
    } else if (me.l !== ride.from[2] || Math.hypot(me.x - ride.from[0], me.z - ride.from[1]) > 1.2) ride = reset(me)
    if (ctx.lines !== lines) {
      lines = ctx.lines
      finder = lines ? createLineFinder(lines) : null
    }
    touch.tick(dt)
    ride.load = clamp(ctx.load || 0, 0, 1)
    ride.wheel = clamp(ctx.damage?.wheel || 0, 0, 1)
    ride.carried = 0
    ride.was = {heading: ride.heading, slip: ride.slip, lean: ride.lean}
    ride.at0 = [me.x, me.z]
    if (input.bell) tell('bell', {})
    const reeling = !me.ramp && touch.reel(me, grids[me.l], dt)
    if (!reeling && VEHICLES[vehicle]?.pushed) footOnTheRail(me, input, ride)
    if (reeling) ride.speed = 0
    else if (ride.on) go(me, input, dt, ctx, contacts)
    else {
      const pushing = vehicle === 'cart'
      walk(ground, me, pushing ? {...input, run: false} : input, dt, pushing)
      afoot(me, ride)
    }
    touch.people(me, ctx.bodies, grids[me.l], contacts, dt)
    touch.solids(me, ctx.solids, grids[me.l], contacts)
    follow(world, me, dt)
    if (ride.debris) ride.bumpy = Math.max(ride.bumpy, ride.debris * Math.min(1, Math.abs(ride.speed) / 5))
    ride.from = [me.x, me.z, me.l]
    return contacts
  }

  /** Shift and a step forward: one foot on the rail, one push, and the cart carries you. Nearly standing, you step off again. */
  function footOnTheRail(me, input, ride) {
    const forward = (input.z || 0) > 0.3 || input.gas > 0.3
    if (!ride.on) {
      const v = Math.hypot(me.vx, me.vz)
      if (!forward || v > 0.9) ride.balked = false
      if (!input.run || input.slow || !forward || ride.balked) return
      ride.on = true
      ride.heading = ride.way = wrapAngle(me.yaw + (me.swing || 0))
      ride.slip = ride.steer = ride.turning = 0
      ride.speed = Math.max(v, numbers('cart', ride.load).kick * (0.6 + 0.4 * Math.min(1, v / 3)))
      ride.squeeze = -0.6
    } else if (ride.speed < STEP_OFF && (input.slow || !forward || ride.stopped > 0.18)) {
      // Stopped by a shelf, feet get a cart round better than wheels. The next push off waits until there is room to move.
      const balked = ride.stopped > 0.18
      ride.on = false
      endDrift(ride, tell)
      if (ride.onLine) tell('line', {on: false, id: ride.lineId})
      const {heading, load, wheel, from, was, at0, carried} = ride
      Object.assign(ride, freshRide('cart', heading), {load, wheel, from, was, at0, carried, balked})
      me.swing = clamp(turn(me.yaw, heading), -0.9, 0.9)
    }
  }
  /** On foot the ride only says how fast you go and where you face. */
  function afoot(me, ride) {
    // Being squeezed out of a corner is not speed.
    const v = Math.hypot(me.vx, me.vz),
      real = Math.min(1, 6 / (v || 1))
    me.vx *= real
    me.vz *= real
    ride.speed = v * real
    ride.heading = wrapAngle(me.yaw + (ride.vehicle === 'cart' ? me.swing || 0 : 0))
    ride.way = ride.speed > 0.3 ? Math.atan2(me.vx, me.vz) : ride.heading
    ride.top = 5.33
    ride.lean *= 0.85
    ride.squeeze *= 0.85
  }

  function go(me, input, dt, ctx, contacts) {
    const ride = me.ride,
      n = numbers(ride.vehicle, ride.load),
      {damage} = ctx
    if (!me.vx && !me.vz && Math.abs(ride.speed) > 0.2 && ride.rolled) ride.speed = 0 // somebody made us stand still
    // Three questions to the floor: a line under the front, a corner ahead, and what it is made of.
    const seen = {
      line: me.ramp ? null : underTheFront(me, ride, n),
      whisker: me.ramp ? alongRamp(world, me) : corner(grids[me.l], me, ride, n),
      surface: floorHere(me),
      pull: damage && damage.left > damage.right ? -1 : 1,
    }
    roll(ride, input, me.yaw, dt, seen, tell)
    me.yaw += ride.carried
    const x = me.x,
      z = me.z
    me.vx = Math.sin(ride.way) * ride.speed + touch.knock[0]
    me.vz = Math.cos(ride.way) * ride.speed + touch.knock[1]
    if (me.ramp) rideRamp(world, me, dt)
    else travel(me, ride, n, dt, contacts)
    me.walked += Math.hypot(me.x - x, me.z - z)
    me.swing = turn(me.yaw, ride.heading)
  }

  /** What a game on the floor says it is made of, and what has fallen on it. */
  function floorHere(me) {
    const {drag = 0, grip = 1} = world.surfaceAt?.(me.l, me.x, me.z) || {},
      deep = me.ramp ? 0 : world.breakables?.debrisAt?.(me.l, me.x, me.z) || 0
    me.ride.debris = deep
    return {drag: Math.min(1, drag + deep * 0.55), grip: grip * (1 - deep * 0.3)}
  }

  function underTheFront(me, ride, n) {
    if (!finder) return null
    const ahead = n.body[0][0] * 0.65,
      x = me.x + Math.sin(ride.heading) * ahead,
      z = me.z + Math.cos(ride.heading) * ahead,
      line = finder.near(me.l, x, z, ride.way, LINE.feel)
    if (!line || Math.abs(Math.sin(line.way - ride.way)) > Math.sin(LINE.square)) return null
    // The bend a moment ahead, so it turns in time.
    const far = 0.25 + ride.speed * LINE.look,
      next = finder.near(me.l, x + Math.sin(line.way) * far, z + Math.cos(line.way) * far, line.way, 1.2)
    if (next?.id === line.id) line.bend = next.bend
    return line
  }

  /** Feels a corner coming up on one side only, and says which way is clear: -1 left, 1 right. */
  function corner(g, me, ride, n) {
    if (ride.speed < 2) return 0
    const wide = n.body[0][1] + 0.09,
      far = n.body[0][0] + n.body[0][1] + ride.speed * WALLS.feel,
      s = Math.sin(ride.way),
      c = Math.cos(ride.way)
    let left = 0,
      right = 0
    for (let k = 1; k <= 5; k++) {
      const d = (far * k) / 5,
        much = 1.25 - k / 5
      if (!g.free(me.x + s * d - c * wide, me.z + c * d + s * wide)) left = Math.max(left, much)
      if (!g.free(me.x + s * d + c * wide, me.z + c * d - s * wide)) right = Math.max(right, much)
    }
    if (!left === !right) return 0
    const clear = left ? 1 : -1
    // Leaning into the wall on purpose is allowed.
    return ride.steer * clear < -0.6 ? 0 : clear * Math.max(left, right)
  }

  /** Moves a hand's width at a time, so nothing thin is ever jumped. */
  function travel(me, ride, n, dt, contacts) {
    const parts = Math.max(1, Math.ceil((Math.hypot(me.vx, me.vz) * dt) / 0.09)),
      from = [me.x, me.z],
      pose = {x: me.x, z: me.z, heading: ride.heading}
    const body = atLanding(world, me) || ride.jam > 0.3 ? [[0, 0.25]] : n.body // wedged in, it squeezes out
    let hit = null
    for (let i = 0; i < parts; i++) {
      const {x, z, heading} = pose
      pose.x += (me.vx * dt) / parts
      pose.z += (me.vz * dt) / parts
      me.x = pose.x
      me.z = pose.z
      if (enterRamp(world, me)) return
      const q = fit(grids[me.l], pose, body)
      if (q === false || Math.hypot(pose.x - x, pose.z - z) > 0.3) {
        // No room: stay where it last fitted, turned as it was.
        Object.assign(pose, {x, z, heading: i ? heading : ride.was.heading})
        const s = Math.sin(ride.way),
          c = Math.cos(ride.way)
        hit ??= {nx: -s, nz: -c, x: x + s * n.body[0][0], z: z + c * n.body[0][0]}
        hit.stuck = true
        ride.jam += dt
        break
      }
      if (!q) continue
      const into = -(me.vx * q.nx + me.vz * q.nz)
      q.speed = Math.max(hit?.speed || 0, into)
      hit = q
      if (into > 0) {
        me.vx += q.nx * into
        me.vz += q.nz * into
      }
    }
    me.x = pose.x
    me.z = pose.z
    // Going nowhere for a while counts as wedged in, until there is room for the whole vehicle again.
    if (hit && Math.hypot(me.x - from[0], me.z - from[1]) < 0.004) ride.jam += dt * 0.4
    else if (ride.jam && !hit?.stuck) {
      const q = {...pose}
      if (fit(grids[me.l], q, n.body) !== false && Math.hypot(q.x - pose.x, q.z - pose.z) < 0.03) ride.jam = 0
    }
    ride.pressed = !!hit && Math.abs(ride.speed) < 1.6
    ride.stopped = ride.pressed ? ride.stopped + dt : 0
    if (!hit) return
    ride.heading = wrapAngle(pose.heading)
    ride.slip = wrapAngle(ride.heading - ride.way)
    touch.wall(me, hit, contacts)
  }

  return {
    step,
    reset,
    /** What happened since the last call, as [kind, data], for day.tell. */
    news() {
      const list = told
      told = []
      return list
    },
  }
}
