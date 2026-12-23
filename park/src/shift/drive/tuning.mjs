// Every number of the driving, in one place. Meters, seconds, radians. The lab changes them live; docs/driving.md says what they aim at.

/** What each vehicle is. Angles are how far the nose points inside the way it travels. */
export const VEHICLES = {
  cart: {
    top: 8.8, // Shift held; without it 86 % of that
    accel: 8.5, // from standstill, fading towards the top
    kick: 3.6, // speed of the first push with the foot
    coast: 3.4,
    brake: 11.5,
    turn: 2.55, // rad/s at middling speed
    turnTop: 1.85, // rad/s at the top
    turnIn: 0.075, // seconds until the steering answers
    grip: 18, // m/s² sideways before the front runs wide
    lean: 0.1, // how far the nose leads in a plain bend
    drift: {from: 4, angle: 0.52, range: 0.24, turn: 1.62, reach: 1.12, snap: 9, keep: 0.965},
    body: [[0.82, 0.32], [0, 0.25]], // circles: [ahead, radius]
    reverse: 0,
    pushed: true,
  },
  scooter: {
    top: 11,
    accel: 9,
    kick: 0,
    coast: 2.8,
    brake: 11,
    turn: 2.7,
    turnTop: 1.6,
    turnIn: 0.12,
    grip: 14,
    lean: 0.2,
    drift: {from: 4, angle: 0.64, range: 0.26, turn: 1.55, reach: 1.05, snap: 6, keep: 0.975},
    body: [[0.62, 0.24], [0, 0.27]],
    reverse: 1.6,
    hover: 1,
  },
  board: {
    top: 9.6,
    accel: 7,
    kick: 2.6,
    coast: 1.6,
    brake: 9,
    turn: 3,
    turnTop: 2.1,
    turnIn: 0.14,
    grip: 24,
    lean: 0.16,
    drift: {from: 3.4, angle: 0.72, range: 0.3, turn: 1.9, reach: 1.15, snap: 7, keep: 0.985},
    body: [[0.25, 0.25], [-0.2, 0.25]],
    reverse: 1.2,
    hover: 0.5,
  },
  radbug: {
    top: 10.2,
    accel: 9.5,
    kick: 0,
    coast: 3.4,
    brake: 13,
    turn: 2.2,
    turnTop: 1.35,
    turnIn: 0.13,
    grip: 13,
    lean: 0.13,
    drift: {from: 4.5, angle: 0.58, range: 0.22, turn: 1.4, reach: 0.95, snap: 5.5, keep: 0.96},
    body: [[0.95, 0.5], [0, 0.52]],
    reverse: 2.6,
    springs: 1,
  },
}
/** A full cart: each value times 1 + load * this. */
export const LOAD = {top: -0.08, accel: -0.42, brake: -0.42, turn: -0.2, turnTop: -0.2, turnIn: 1.5, grip: -0.36, coast: -0.3}
export const DRIFT = {
  end: 2.6, // slower than this the wheels bite again
  heavy: 0.16, // a full cart hangs out this much further
  bite: 5.2, // after letting go, how fast the travel turns to the nose ...
  settle: 3.6, // ... and the nose to the travel
  flip: 0.42, // seconds of full counter-steer until it swings to the other side
  hop: 0.22, // the hop lasts this long; steer in it, or any time while holding, to slide
}
export const LINE = {
  wheel: 0.44, // this close to the middle counts as riding it
  feel: 0.8, // the magnet reaches this far
  square: 0.75, // and only when travelling this nearly along it
  pull: 4.5, // how hard the travel is turned to the line
  most: 0.8, // rad/s the magnet may turn you by itself
  hold: 0.74, // share of a drift's turning that follows the line
  grace: 0.22, // seconds off the line before the charge fires
  look: 0.08, // seconds it looks ahead
}
export const CHARGE = {
  line: 0.15, // a second, wheel on the line
  bend: 0.62, // a second, drifting along it ...
  tight: 1.6, // ... plus this much of the bend, in rad/m
  slide: 0.42, // a second, drifting without a line ...
  free: 0.36, // ... which gives only the first step
  tiers: [0.33, 0.66, 0.995],
}
/** What each step fires: speed over the top, and for how long. */
export const BOOST = {gain: [0, 2.3, 3.7, 5.2], time: [0, 0.75, 1.15, 1.65], push: 26, fade: 2.6}
export const WALLS = {
  bounce: 0.2, // share of the speed into a wall that comes back
  scrape: 0.035, // share of the speed along it lost for every m/s into it
  again: 0.35, // seconds clear before the next touch is a new hit
  feel: 0.26, // seconds ahead the whiskers feel for a corner
  nudge: 1.9, // rad/s they turn you past it
  through: 0.62, // speed kept when something light tips over
  heavy: 60, // kg: from here on, and for every shelf and display, you bounce back and watch it fall
  reel: [0.9, 0.11, 2], // meters back: at least, more for every m/s, at most
  reeling: 0.6, // seconds that takes
}
export const PEOPLE = {again: 0.9, keep: [0.9, 0.72, 0.62]} // speed kept after a brush, a knock, a crash
export const STEP_OFF = 1.45
export const GRAVITY = 15
