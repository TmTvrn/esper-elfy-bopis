// me.ride over four seconds for each kind of riding: the lab plays them and measure.mjs renders them.
const base = {vehicle: 'cart', on: true, top: 9, charge: 0, tier: 0, boost: 0, onLine: false, drift: 0, load: 0.2, wheel: 0, land: 0}
const up = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)))

export const SCENES = {
  'on foot': t => ({...base, vehicle: 'foot', on: false, speed: t < 2 ? 3.2 : 6}),
  'cart speeding up': t => ({...base, speed: 9 * up(t, 0, 3)}),
  'full cart, rough floor': () => ({...base, speed: 6, load: 0.9, bumpy: 0.8}),
  'on the line, charging': t => ({...base, speed: 7, onLine: t > 0.3, charge: up(t, 0.3, 3.3), tier: Math.floor(3 * up(t, 0.3, 3.3))}),
  'drift, then boost': t => ({
    ...base,
    speed: 8,
    drift: t < 2.2 ? 0.8 * up(t, 0.2, 0.8) : 0,
    charge: t < 2.2 ? up(t, 0.3, 2.2) : 0,
    tier: t < 2.2 ? Math.floor(2 * up(t, 0.3, 2.2)) : 0,
    boost: t > 2.2 ? 1 - up(t, 2.2, 3.4) : 0,
  }),
  'bent wheel': () => ({...base, speed: 4, wheel: 0.8}),
  scooter: t => ({...base, vehicle: 'scooter', top: 12, speed: 12 * up(t, 0, 2.5)}),
  hoverboard: t => ({...base, vehicle: 'board', top: 10, speed: 7, lean: Math.sin(t * 2.4)}),
  radbug: t => ({...base, vehicle: 'radbug', top: 11, speed: 9 * up(t, 0, 2), throttle: 1, land: t > 2.6 && t < 2.8 ? 5 : 0}),
}
