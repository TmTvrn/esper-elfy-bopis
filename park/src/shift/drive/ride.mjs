// How things roll. The travel has a direction and a speed; the nose points a little or a lot inside it. Plain bends keep the two
// together. A drift lets the nose hang out at an angle you hold and steer, and everything else (weight, lines, boosts) bends those numbers.
import {VEHICLES, LOAD, DRIFT, LINE, CHARGE, BOOST, WALLS, GRAVITY} from './tuning.mjs'
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const toward = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by))
const ease = (v, to, time, dt) => to + (v - to) * Math.exp(-dt / time)

/** What everybody may read as me.ride. */
export const freshRide = (vehicle = 'foot', heading = 0) => ({
  vehicle,
  on: false,
  speed: 0, // m/s along the travel, negative backwards
  top: 0,
  way: heading, // where it travels
  heading, // where the nose points
  slip: 0, // heading - way
  turning: 0, // rad/s
  steer: 0, // -1..1, as the wheels have it
  throttle: 0,
  brake: 0,
  drift: 0, // -1..1, how far the back hangs out and to which side it turns
  side: 0,
  held: 0, // seconds into this drift
  against: 0, // seconds of full counter-steer
  hop: 0,
  sliding: false, // the drift key is down
  charge: 0,
  tier: 0,
  boost: 0, // what is left of it, 0..1
  left: 0, // the same in seconds, of `long`
  long: 1,
  gain: 0,
  onLine: false,
  lineId: null,
  lineOff: 0,
  lineBend: 0,
  away: 9, // seconds off the line
  load: 0,
  wheel: 0,
  rolled: 0,
  lean: 0,
  squeeze: 0, // -1..1: weight on the nose when braking, on the back when it leaps
  air: false,
  vy: 0,
  height: 0, // over the floor of the level
  slope: 0,
  climb: 0,
  under: null,
  land: 0,
  bumpy: 0,
  debris: 0, // how deep in fallen things, 0..1
  carried: 0, // how far the ride turned the view in this step
  pressed: false, // nose against something, nearly standing
  stopped: 0, // seconds of that
  balked: false, // stepped off because something was in the way
  jam: 0, // seconds without room to move
  from: null,
  was: {heading, slip: 0, lean: 0}, // the step before, for drawing in between
  at0: [1e9, 1e9],
})

/** The vehicle's numbers with this load on it, worked out once for each load. */
const worn = new Map()
export function numbers(vehicle, load) {
  // From the rounded load, so the numbers never depend on who asked first.
  const v = VEHICLES[vehicle],
    step = Math.round(load * 50) / 50,
    key = vehicle + step
  let n = worn.get(key)
  if (!n) {
    n = {...v}
    for (const k in LOAD) n[k] = v[k] * (1 + LOAD[k] * step)
    worn.set(key, n)
  }
  return n
}
/** After the lab has moved a number. */
export const retune = () => worn.clear()

export const tierOf = c => (c >= CHARGE.tiers[2] ? 3 : c >= CHARGE.tiers[1] ? 2 : c >= CHARGE.tiers[0] ? 1 : 0)

/** Lets the charge go. Too little of it and nothing happens. */
export function fire(ride, tell) {
  const tier = tierOf(ride.charge)
  ride.charge = 0
  ride.tier = 0
  if (!tier) return
  ride.gain = Math.max(BOOST.gain[tier], ride.left > 0 ? ride.gain : 0)
  ride.long = ride.left = BOOST.time[tier]
  tell('boost', {power: tier / 3})
}

export function endDrift(ride, tell) {
  if (ride.side) tell('drift', {on: false, side: 0})
  ride.side = 0
}

/** Holding drift: a hop, then a slide to the side you steer. Full counter-steer swings it over to the other side. */
function drifting(ride, input, want, stop, D, dt, tell) {
  const slide = !!input.drift && !ride.air
  if (slide && !ride.sliding) ride.hop = DRIFT.hop
  if (slide && !ride.side && ride.speed > D.from && Math.abs(want) > 0.3) {
    ride.side = Math.sign(want)
    ride.held = ride.against = 0
    tell('drift', {on: true, side: ride.side})
  }
  ride.sliding = slide
  ride.hop = Math.max(0, ride.hop - dt)
  if (!ride.side) return
  ride.held += dt
  ride.against = ride.steer * ride.side < -0.8 ? ride.against + dt : 0
  if (ride.against > DRIFT.flip) {
    ride.side = -ride.side
    ride.against = 0
    tell('drift', {on: true, side: ride.side})
  }
  if (slide && ride.speed > DRIFT.end) return
  endDrift(ride, tell)
  if (stop < 0.3) fire(ride, tell)
  else ride.charge = 0
}

/** The charge: slow on the line, quick on it in a drift round a bend, and one small step from a drift alone. */
function charging(ride, held, line, stop, inward, dt, tell) {
  const was = ride.tier
  ride.away = held ? 0 : ride.away + dt
  const riding = held || (ride.onLine && ride.away < LINE.grace)
  if (held) {
    ride.lineId = line.id
    ride.lineOff = line.off
    ride.lineBend = line.bend
  }
  if (riding !== ride.onLine) {
    ride.onLine = riding
    tell('line', {on: riding, id: ride.lineId})
  }
  const v = ride.speed
  if (stop > 0.3 || v < 2) ride.charge -= dt * 1.2
  else if (riding && ride.side) ride.charge += (CHARGE.bend + CHARGE.tight * Math.min(0.4, Math.abs(ride.lineBend))) * dt
  else if (riding) ride.charge += v > 3 ? CHARGE.line * dt : 0
  else if (ride.side) {
    if (ride.charge < CHARGE.free) ride.charge = Math.min(CHARGE.free, ride.charge + CHARGE.slide * (0.6 + 0.4 * Math.max(0, inward)) * dt)
  } else if (ride.charge) fire(ride, tell)
  ride.charge = clamp(ride.charge, 0, 1)
  ride.tier = tierOf(ride.charge)
  if (ride.tier > was) tell('tier', {tier: ride.tier})
}

/** One step of steering, slip and speed. ctx: {line, whisker, surface, slope, pull}. Changes the ride, moves nothing. */
export function roll(ride, input, yaw, dt, ctx, tell) {
  const load = ride.load,
    n = numbers(ride.vehicle, load),
    D = n.drift,
    grip = ctx.surface?.grip ?? 1,
    drag = ctx.surface?.drag ?? 0,
    line = ctx.line,
    v0 = ride.speed,
    fast = clamp(v0 / n.top, 0, 1.3)

  // ---- hands ----
  // Keys turn the vehicle and take the view along. The mouse turns the view, and the vehicle comes after it.
  const middle = ride.way + ride.slip * 0.45,
    look = clamp(wrap(yaw - middle) * 3.4, -1, 1),
    keys = clamp(input.x || 0, -1, 1),
    want = clamp(keys + look, -1, 1),
    byMouse = keys || look ? Math.abs(look) / (Math.abs(keys) + Math.abs(look)) : 0,
    gas = Math.max(input.gas || 0, clamp(input.z || 0, 0, 1)),
    stop = Math.max(input.brake || 0, clamp(-(input.z || 0), 0, 1), input.slow ? 0.8 : 0)
  ride.steer = ease(ride.steer, want, n.turnIn, dt)
  ride.throttle = ease(ride.throttle, gas, 0.08, dt)
  ride.brake = ease(ride.brake, v0 > 0.1 ? stop : 0, 0.05, dt)
  drifting(ride, input, want, stop, D, dt, tell)

  if (v0 < 0) {
    // backwards there is no sliding
    ride.way = ride.heading
    ride.slip = 0
  }

  // ---- turning ----
  const s = ride.side,
    inward = ride.steer * s
  let turning,
    slipTo,
    held = false
  if (s) {
    turning = s * (D.turn + D.reach * inward) * (1 - 0.18 * load) * clamp(v0 / (n.top * 0.8), 0.6, 1.1)
    slipTo = s * (D.angle + D.range * inward + DRIFT.heavy * load) * clamp(0.55 + fast * 0.5, 0, 1.05)
  } else {
    const most = n.turn + (n.turnTop - n.turn) * clamp((v0 - 2.5) / (n.top - 2.5), 0, 1),
      hold = (n.grip * grip) / Math.max(1, v0) // more than the wheels can hold, and it runs wide
    turning = clamp(ride.steer * most * clamp(Math.abs(v0) / 1.6, ride.pressed ? 0.6 : 0, 1), -hold, hold) * (v0 < -0.05 ? -1 : 1)
    slipTo = ride.steer * n.lean * fast * (1.4 - 0.4 * grip)
  }
  // The line draws the travel along itself: gently in a plain ride, and firmly in a drift, so a held slide follows the bend.
  if (line && v0 > 1.5) {
    const ideal = line.bend * v0 + LINE.pull * clamp(wrap(line.way - Math.atan(line.off * 1.5) - ride.way), -0.5, 0.5),
      close = 1 - (line.off / LINE.feel) ** 4
    if (s) turning += (Math.max(-0.6, ideal * s) * s - turning) * LINE.hold * close * (1 - 0.15 * Math.abs(inward))
    else turning += clamp(ideal, -LINE.most, LINE.most) * close * (1 - Math.min(1, Math.abs(want) * 1.1))
    held = Math.abs(line.off) < LINE.wheel
  }
  if (ctx.whisker) turning += ctx.whisker * WALLS.nudge * (input.assist ? 1.8 : 1) * clamp(v0 / 5, 0, 1)
  // A bent wheel pulls to its side and shudders.
  if (ride.wheel) turning += ride.wheel * ctx.pull * 0.42 * clamp(v0 / 4, 0, 1) * (0.8 + 0.2 * Math.sin(ride.rolled * 9))
  if (ride.air) turning *= 0.35
  ride.turning = ease(ride.turning, turning, 0.045, dt)

  let way = ride.way + ride.turning * dt,
    slip = ride.slip
  if (s) slip = ease(slip, slipTo, 1 / D.snap, dt)
  else if (Math.abs(slip) > 0.16) {
    // Letting go: the wheels bite, and the travel comes round to where the nose points.
    const bite = slip * (1 - Math.exp(-DRIFT.bite * grip * dt))
    way += bite
    slip = ease(slip - bite, slipTo, 1 / DRIFT.settle, dt)
  } else slip = ease(slip, slipTo, 0.09, dt)
  // What the mouse asked for closes the gap to the view. All other turning takes the view with it.
  const seen = way - ride.way + (slip - ride.slip) * 0.45,
    chasing = !s && seen * look > 0 ? byMouse : 0
  ride.carried = seen * (1 - chasing)
  if (s && !keys) ride.carried -= clamp(wrap(yaw - middle), -0.5, 0.5) * Math.min(1, dt * 1.2)
  ride.way = wrap(way)
  ride.slip = slip
  ride.heading = wrap(way + slip)
  ride.drift = ease(ride.drift, s ? s * clamp(0.55 + 0.45 * inward, 0.2, 1) : 0, 0.09, dt)

  // ---- speed ----
  const cruise = n.kick && !(input.run || input.gas > 0.95 || s || ride.left > 0) ? 0.86 : 1
  let top = n.top * cruise * (s ? D.keep : 1) * (1 - 0.45 * drag) * (1 - 0.16 * ride.wheel),
    v = v0
  ride.top = n.top
  ride.left = Math.max(0, ride.left - dt)
  ride.boost = ride.left / ride.long
  if (ride.left) {
    top += ride.gain
    if (v < top) v = Math.min(top, v + BOOST.push * dt)
  }
  if (!ride.air) {
    if (v < 0) v = gas ? Math.min(0, v + n.brake * dt) : toward(v, stop ? -n.reverse : 0, 3 * dt)
    else if (stop > 0.05) v = Math.max(n.reverse && v0 < 0.15 ? -0.05 : 0, v - n.brake * stop * Math.sqrt(grip) * dt)
    else if (v > top) v = Math.max(top, v - (BOOST.fade + 6 * drag) * (1 - 0.3 * load) * dt)
    else if (gas) v = Math.min(top, v + n.accel * gas * (1 - 0.82 * (v / top) ** 1.6) * dt)
    else v = toward(v, 0, (n.coast + 4 * drag) * dt)
    v -= ride.slope * GRAVITY * 0.45 * dt
  }
  ride.squeeze = ease(ride.squeeze, clamp((v0 - v) / dt / 14, -1, 1), 0.07, dt)
  ride.speed = v
  ride.rolled += v * dt
  ride.lean = ease(ride.lean, clamp((ride.turning * v) / 26, -0.55, 0.55) * (n.hover ? 1.25 : 1), 0.11, dt)
  charging(ride, held, line, stop, inward, dt, tell)
}
