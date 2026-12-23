// The last half hour: one tune, played together, each land on its own instrument.
const TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 9, null, 5, 9, 12, 9, 7, 4, 0, 4, 2, 5, 9, 7, 4, 2, 0, null]
const pluck = (k, t, f, type, a, d, g, o = {}) => k.tone({t, f, type, a, d, g, ...o})
const VOICE = {
  tide: (k, t, f) => pluck(k, t, f, 'sine', 0.08, 0.7, 0.2, {vib: [5, f * 0.008]}),
  star: (k, t, f) => k.bell(t, f * 2, 0.14, 0.9, 0, [1, 2.01]),
  pipe: (k, t, f) => pluck(k, t, f / 2, 'triangle', 0.03, 0.6, 0.24, {lp: 900}),
  dig: (k, t, f) => {
    pluck(k, t, f, 'sine', 0.003, 0.25, 0.24)
    k.noise({t, f: f * 4, q: 9, a: 0.001, d: 0.03, g: 0.12})
  },
  yard: (k, t, f) => pluck(k, t, f / 2, 'square', 0.09, 0.5, 0.09, {lp: 1100}),
  market: (k, t, f) => k.bell(t, f, 0.16, 0.6, 0, [1, 2.76]),
  clock: (k, t, f) => {
    k.bell(t, f * 2, 0.1, 0.25, 0, [1, 3])
    k.noise({t: t + 0.25, f: 2600, q: 9, a: 0.001, d: 0.02, g: 0.2})
  },
  collect: (k, t, f) => pluck(k, t, f, 'triangle', 0.004, 1.1, 0.17, {lp: 1800}),
  midway: (k, t, f) => {
    pluck(k, t, f, 'square', 0.02, 0.42, 0.07, {lp: 2000, vib: [6, f * 0.006]})
    pluck(k, t, f * 2, 'triangle', 0.02, 0.3, 0.05)
  },
  paper: (k, t, f) => {
    pluck(k, t, f * 2, 'sine', 0.07, 0.4, 0.13)
    k.noise({t, f: f * 2, q: 14, a: 0.05, d: 0.2, g: 0.1})
  },
  cloud: (k, t, f) => pluck(k, t, f, 'sine', 0.3, 1.1, 0.17),
  orchard: (k, t, f) => pluck(k, t, f, 'triangle', 0.06, 0.55, 0.19, {vib: [6, f * 0.01]}),
  relay: (k, t, f) => pluck(k, t, f, 'square', 0.004, 0.16, 0.09, {lp: 2600}),
  games: (k, t, f) => pluck(k, t, f / 2, 'triangle', 0.003, 0.45, 0.24),
  choir: (k, t, f) => {
    for (const d of [1, 1.005]) pluck(k, t, f * d, 'triangle', 0.2, 0.8, 0.09, {lp: 1400, vib: [4.6, f * 0.007]})
  },
  opal: (k, t, f) => k.bell(t, f * 2, 0.12, 0.8, 0, [1, 2, 4.1]),
}
export const closingTune = name => (k, D) => {
  const play = VOICE[name] || VOICE.tide,
    step = D / TUNE.length
  TUNE.forEach((n, i) => {
    if (n === null) return
    play(k, i * step, 392 * Math.pow(2, n / 12))
    if (i % 8 === 0) k.tone({t: i * step, f: 196 * Math.pow(2, n / 12), a: 0.3, d: 3, g: 0.07})
  })
}
