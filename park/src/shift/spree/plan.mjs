// Every number of the shopping spree in one place. Meters, seconds, liters; value is in points.
export const SPREE = {
  time: 90, // plus what the week earned
  bonusMax: 45,
  start: {l: '0', x: 0, z: 6, yaw: 0}, // inside the front doors, facing the park
  countdown: 3.6, // 3, 2, 1 at the gate
  horn: 1.8, // the freeze after the horn, before the count
  gate: {half: 2.6, depth: 2.2}, // the zone that banks a cart
  startBack: 1.6, // you start this far behind its middle, with the arch ahead
  cart: {rim: 250, max: 420}, // liters: above the rim the pile wobbles, nothing goes above max
  arm: {reach: 1.9, holdAfter: 0.18, tap: 0.75, sweep: 1.25, first: 0.16, fast: 0.07, quicken: 0.009, high: 1.5, highExtra: 0.1},
  shed: {turn: 11, turnFull: 5, knock: 3.6, crash: 6.2, pause: 0.9}, // sideways m/s² the pile stands; speeds that shake it loose
  value: {plain: 10, perLiter: 0.2, few: 4, rare: 2, some: 10, uncommon: 1.4, high: 1.3, low: 1.1, upstairs: 1.25},
  golden: {value: 150},
  giant: {value: 220, liters: 300},
  list: {count: 3, each: 30, all: 60},
  eye: 1.62,
}
