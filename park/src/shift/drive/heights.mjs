// Up and down: bumps, ramps to jump from, the spring ramp in the middle of the park, and landing again.
import {onRamp, turn} from '../sim/walker.mjs'
import {GRAVITY} from './tuning.mjs'
import {clamp, wrap} from './ride.mjs'

/** The spring ramp bends away under you, so it steers you round: -1 left, 1 right. Steer outwards at a landing to leave. */
export function alongRamp(world, me) {
  const ride = me.ride,
    a = Math.atan2(me.z - world.eye.z, me.x - world.eye.x),
    up = Math.cos(ride.way + a) >= 0,
    along = up ? -a : Math.PI - a,
    out = Math.PI / 2 - a,
    end = world.landings.at(-1).s,
    side = Math.sign(wrap(out - along)),
    last = up ? me.ramp.s > end - 0.7 : me.ramp.s < 0.7,
    aim = last || ride.steer * side > 0.35 ? out : along + clamp((12.5 - me.ramp.r) * 0.5, -0.4, 0.4) * side
  return clamp(wrap(aim - ride.way) * 2.4, -2.2, 2.2)
}

export function rideRamp(world, me, dt) {
  const ride = me.ride
  onRamp(world, me, dt)
  if (me.ramp) return
  // off at a landing: carry on outwards
  ride.way = ride.heading = Math.atan2(me.x - world.eye.x, me.z - world.eye.z)
  const by = turn(me.yaw, ride.heading)
  me.yaw += by
  ride.carried += by
  ride.slip = 0
  ride.speed = Math.min(ride.speed, 5)
}

/** Follows the ground under the wheels, and leaves it where it falls away faster than you do. */
export function follow(world, me, dt) {
  const ride = me.ride
  if (me.ramp) {
    ride.height = ride.vy = ride.slope = 0
    ride.air = false
    return
  }
  const y = world.groundAt?.(me.l, me.x, me.z) || 0,
    climb = (y - (ride.under ?? y)) / dt,
    step = Math.abs(climb) > 12 // a curb or a jump of the player, not a slope
  ride.under = y
  ride.land = Math.max(0, ride.land - dt * 18)
  ride.bumpy += (Math.min(1, Math.abs(climb - ride.climb) * 0.6) - ride.bumpy) * Math.min(1, dt * 8)
  if (step) {
    ride.vy = 0
    ride.height = y
    ride.air = false
  } else if (ride.air || (ride.on && ride.climb > 0.5 && ride.climb - climb > GRAVITY * dt * 2)) {
    if (!ride.air) ride.vy = ride.climb
    ride.air = true
    ride.vy -= GRAVITY * dt
    ride.height += ride.vy * dt
    if (ride.height <= y) {
      ride.land = Math.max(0, climb - ride.vy)
      ride.height = y
      ride.air = false
      ride.vy = 0
    }
  } else ride.height = y
  ride.climb = step ? 0 : climb
  ride.slope = ride.air || step ? 0 : clamp(climb / Math.max(1, Math.abs(ride.speed)), -0.7, 0.7)
  me.y = world.levels[me.l] + ride.height
}
