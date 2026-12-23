// The walker: one body, an optional cart held in front, and the ways to change level.
import {RAMP, rampY, rampAngle} from './work-floor.mjs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {wrapAngle} from '../../core/math.mjs'
export const BODY = 0.25,
  CART = 0.32,
  REACH = 0.82
export const SPEED = {walk: PLAYER.walkSpeed, run: PLAYER.runSpeed * 0.82, slow: PLAYER.precisionSpeed, cart: 0.86, glide: 1.35}
const ACCEL = 16
export const dir = yaw => [Math.sin(yaw), Math.cos(yaw)]
export const turn = (a, b) => wrapAngle(b - a)
/** The cart rides ahead of its pusher but swings a little to follow a wall or round a corner. */
export const cartAt = me => {
  const [x, z] = dir(me.yaw + (me.swing || 0))
  return {x: me.x + x * REACH, z: me.z + z * REACH}
}

export function walk(world, me, input, dt, pushing) {
  const g = world.grids[me.l],
    [sx, sz] = dir(me.yaw),
    n = Math.max(1, Math.hypot(input.x || 0, input.z || 0))
  // Hold the run on a straight and the cart starts to roll: one foot on the bar, quicker than on foot.
  const roll = pushing && input.run && !input.slow && (input.z || 0) > 0.9 && !me.swing
  me.glide = Math.max(0, Math.min(1, (me.glide || 0) + (roll ? dt / 1.1 : -dt * 4)))
  const top =
    (input.slow ? SPEED.slow : input.run ? SPEED.run : SPEED.walk) * (pushing ? SPEED.cart + (SPEED.glide - SPEED.cart) * me.glide : 1)
  const f = ((input.z || 0) / n) * top,
    r = ((input.x || 0) / n) * top,
    k = 1 - Math.exp(-ACCEL * dt)
  me.vx += (sx * f + sz * r - me.vx) * k
  me.vz += (sz * f - sx * r - me.vz) * k
  if (!f && !r && Math.hypot(me.vx, me.vz) < 0.02) me.vx = me.vz = 0
  const x0 = me.x,
    z0 = me.z
  if (me.ramp) {
    onRamp(world, me, dt)
    me.walked += Math.hypot(me.x - x0, me.z - z0)
    return
  }
  // Step no further than a cell at a time, so nothing thin is ever jumped.
  const steps = Math.max(1, Math.ceil((Math.hypot(me.vx, me.vz) * dt) / 0.1))
  for (let i = 0; i < steps; i++) {
    me.x += (me.vx * dt) / steps
    me.z += (me.vz * dt) / steps
    if (enterRamp(world, me)) return
    if (pushing) {
      // the cart leads, and a cart against a wall stops the person behind it
      me.swing = (me.swing || 0) * Math.exp((-6 * dt) / steps)
      const q = cartAt(me),
        hit = g.resolve(q, CART)
      // Never let a wall come between the two: back off until the cart is on this side again.
      if (
        !g.free(me.x + (q.x - me.x) * 0.35, me.z + (q.z - me.z) * 0.35) ||
        !g.free(me.x + (q.x - me.x) * 0.65, me.z + (q.z - me.z) * 0.65)
      ) {
        const [x, z] = dir(me.yaw)
        me.x -= x * 0.05
        me.z -= z * 0.05
      } else if (hit) {
        const dx = q.x - me.x,
          dz = q.z - me.z,
          d = Math.hypot(dx, dz) || 1,
          s = turn(me.yaw, Math.atan2(dx, dz))
        me.swing = Math.max(-0.9, Math.min(0.9, s))
        if (d < REACH * 0.8 || s !== me.swing) {
          const back = Math.min(0.08, Math.max(REACH * 0.8 - d, s !== me.swing ? 0.02 : 0))
          me.x -= (dx / d) * back
          me.z -= (dz / d) * back
        }
      }
    }
    g.resolve(me, BODY)
    if (!g.free(me.x, me.z)) {
      me.x = x0
      me.z = z0
    }
  }
  me.y = g.y
  const d = Math.hypot(me.x - x0, me.z - z0)
  me.walked += d
  // Lose speed into a wall, keep it along the wall.
  if (dt > 0) {
    const ax = (me.x - x0) / dt,
      az = (me.z - z0) / dt
    if (Math.abs(ax - me.vx) > 0.3) me.vx = ax
    if (Math.abs(az - me.vz) > 0.3) me.vz = az
  }
}

export function enterRamp(world, me) {
  const e = world.eye,
    dx = me.x - e.x,
    dz = me.z - e.z,
    r = Math.hypot(dx, dz)
  if (r > e.r + BODY + 0.06 || me.vx * dx + me.vz * dz >= 0) return false
  for (const q of world.landings)
    if (q.l === me.l && Math.abs(turn(q.a, Math.atan2(dz, dx))) * e.r < 0.8) {
      me.ramp = {s: q.s + turn(q.a, Math.atan2(dz, dx)) * RAMP.arc, r: RAMP.r1 - BODY}
      place(world, me)
      return true
    }
  return false
}

function place(world, me) {
  const a = rampAngle(me.ramp.s),
    e = world.eye
  me.x = e.x + me.ramp.r * Math.cos(a)
  me.z = e.z + me.ramp.r * Math.sin(a)
  me.y = rampY(me.ramp.s)
}

export function onRamp(world, me, dt) {
  const q = me.ramp,
    a = rampAngle(q.s),
    c = Math.cos(a),
    s = Math.sin(a)
  const out = me.vx * c + me.vz * s,
    along = -me.vx * s + me.vz * c,
    end = world.landings.at(-1).s
  q.r += out * dt
  q.s = Math.min(end + 0.9, Math.max(-0.9, q.s + (along * dt * RAMP.arc) / q.r))
  if (q.r >= RAMP.r1 - BODY && out > 0.5 * Math.hypot(out, along))
    for (const p of world.landings)
      if (Math.abs(q.s - p.s) < 0.8) {
        const at = world.nav[p.l].stand(p.x + c * 0.7, p.z + s * 0.7, 1.6)
        if (!at) continue
        me.ramp = null
        me.l = p.l
        me.x = at[0]
        me.z = at[1]
        me.y = world.levels[p.l]
        return
      }
  q.r = Math.min(RAMP.r1 - BODY, Math.max(RAMP.r0 + BODY, q.r))
  q.s = Math.max(0 - 0.9, q.s)
  place(world, me)
}
