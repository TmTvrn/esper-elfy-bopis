// The camera is Elfy's eyes. On something fast they open wide, lean a little into the bend, sink when it brakes and are left behind
// for a moment when it leaps. The horizon never tips more than a few degrees, and without motion nothing here moves but the seat.
import {drawnRide} from './pose.mjs'
import {createSpring} from './spring.mjs'

/** For each vehicle: how far above standing the eyes are, how far behind the middle at speed, and how far the look is lowered. */
export const SEATS = {
  cart: {up: 0.1, back: 0.36, down: 0.1},
  scooter: {up: 0.12, back: 0.3, down: 0.09},
  board: {up: -0.2, back: 0.42, down: 0.2},
  radbug: {sit: 1.47, back: 0.3, down: 0.04},
}
/** Pushing on foot you stand a little back and tall, to see what is in the cart. At a shelf that goes away. */
const PUSH = {up: 0.07, back: 0.24}
const VIEW = {
  speed: 11, // degrees the view opens at the top speed
  boost: 8, // and at a full boost
  kick: 5, // a jolt when the boost fires
  roll: 0.06, // rad at the hardest bend
  lag: 0.05, // seconds the look trails a turn
  dip: 0.026, // rad the nose of the view sinks when braking
  surge: 0.13, // meters the head is left behind when it leaps
}
const ease = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt)),
  smooth = t => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))

export function createRideCamera(kit) {
  const {cam} = kit
  let base = cam.fov,
    set = cam.fov,
    wide = 0,
    roll = 0,
    lag = 0,
    seat = 0,
    push = 0,
    seatOf = null
  const jolt = createSpring(90, 13),
    pitch = createSpring(150, 17),
    surge = createSpring(120, 16),
    bump = createSpring(260, 18)
  /** How much of the motion the player wants: 1, a third, or none. */
  const share = () => {
    const m = kit.settings?.motion
    return kit.still || m === 'none' ? 0 : m === 'calm' ? 0.35 : 1
  }
  return {
    share,
    boost(power) {
      jolt.push(VIEW.kick * 9 * (0.5 + power / 2) * share())
      surge.push(-2.4 * power * share())
    },
    land(speed) {
      bump.push(-Math.min(2.2, speed * 0.32) * share())
    },
    hit(speed) {
      surge.push(Math.min(3, speed * 0.32) * share())
      pitch.push(-Math.min(0.7, speed * 0.07) * share())
    },
    frame(day, eye, dt, now) {
      const r = day.me.ride,
        k = share(),
        p = drawnRide(day.me, eye),
        fast = r.on ? Math.max(0, r.speed) / r.top : 0
      if (r.on) seatOf = SEATS[r.vehicle]
      seat = k || !r.on ? ease(seat, r.on ? 1 : 0, 7, dt) : 1
      if (seat < 0.002) seat = 0
      // Somebody else set the lens, by a setting or a turned phone: start from there.
      if (kit.settings?.fov) base = kit.settings.fov
      else if (Math.abs(cam.fov - set) > 0.01) base = cam.fov
      const open = smooth((fast - 0.35) / 0.75) * VIEW.speed + r.boost ** 0.5 * (r.gain / 5.2) * VIEW.boost
      wide = ease(wide, open * k, open > wide ? 5 : 2.4, dt)
      set = base + wide + Math.max(-2, jolt.step(0, dt))
      if (Math.abs(cam.fov - set) > 0.01) {
        cam.fov = set
        cam.updateProjectionMatrix()
      }
      roll = ease(roll, r.on ? (-p.lean / 0.55) * VIEW.roll * k : 0, 8, dt)
      lag = ease(lag, r.on ? -r.turning * VIEW.lag * k : 0, 9, dt)
      pitch.step(r.on ? -Math.max(0, r.squeeze) * VIEW.dip * k : 0, dt)
      surge.step(0, dt)
      bump.step(0, dt)
      push = ease(push, day.cart.held && !r.on && !(kit.stage.player.aside > 0.05) ? 1 : 0, 6, dt)
      if (push > 0.002) {
        cam.position.x -= Math.sin(p.heading) * PUSH.back * push
        cam.position.z += Math.cos(p.heading) * PUSH.back * push
        cam.position.y += PUSH.up * push
      }
      if (!seat && Math.abs(roll) + Math.abs(lag) + Math.abs(pitch.at) + Math.abs(surge.at) < 1e-4) return
      const s = seatOf || SEATS.cart,
        moving = smooth(Math.abs(r.speed) / 3.5),
        back = seat * s.back * (r.on ? moving : 0) - surge.at * VIEW.surge * 1.4,
        rumble =
          r.on && k && !r.air ? Math.sin(r.rolled * 11) * Math.cos(r.rolled * 4.3) * (0.0016 + 0.012 * r.bumpy) * Math.min(1, fast) : 0,
        standing = kit.eyeHeight,
        up = s.sit ? Math.min(0, s.sit - standing) : s.up,
        sin = Math.sin(p.heading),
        cos = Math.cos(p.heading)
      cam.position.x -= sin * back
      cam.position.z += cos * back
      cam.position.y += seat * up + bump.at * 0.22 + rumble + (r.on ? r.hop && Math.sin((1 - r.hop / 0.22) * Math.PI) * 0.05 * k : 0)
      cam.rotation.set(cam.rotation.x - seat * s.down * moving + pitch.at, cam.rotation.y - lag, cam.rotation.z + roll, 'YXZ')
    },
    end() {
      if (set !== base) {
        cam.fov = base
        cam.updateProjectionMatrix()
      }
    },
  }
}
