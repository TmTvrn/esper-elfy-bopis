// What the cuff says. One material (water glass), one scale, short. A recipe is (ac, out, t, options) and returns
// when it ends. Original sounds: nothing here quotes a console.
import {LIFTED, note, semi} from './scale.mjs'
import {drop, filter, glass, hiss, tone} from './synth.mjs'

/** Glass notes one after another: [degree, seconds after t, level, ring]. */
function run(ac, out, t, notes, {octave = 0, ...options} = {}) {
  let end = t
  for (const [degree, late = 0, peak = 0.2, d = 0.4] of notes)
    end = Math.max(end, glass(ac, out, t + late, note(degree, octave), {...options, peak, d}))
  return end
}

export const DEVICE = {
  // pitch follows where the focus is
  tick: (ac, out, t, {at = 0.5}) => glass(ac, out, t, note(Math.round(at * 9), 1), {peak: 0.12, d: 0.07, bubble: 0.12}),
  open(ac, out, t) {
    hiss(ac, out, t, {f: 700, to: 3800, q: 1.4, peak: 0.05, a: 0.09, d: 0.14})
    drop(ac, out, t, note(0), {peak: 0.14})
    return run(ac, out, t + 0.03, [[0, 0, 0.11, 0.25], [2, 0.05, 0.12, 0.3], [4, 0.1, 0.14, 0.45]], {octave: 1})
  },
  close(ac, out, t) {
    hiss(ac, out, t, {f: 2600, to: 500, q: 1.4, peak: 0.035, a: 0.02, d: 0.14})
    return run(ac, out, t, [[4, 0, 0.11, 0.14], [2, 0.045, 0.1, 0.14], [0, 0.09, 0.1, 0.22]], {octave: 1, bubble: -0.05})
  },
  launch(ac, out, t) {
    hiss(ac, out, t, {f: 350, to: 5200, q: 1.1, peak: 0.075, a: 0.22, d: 0.22})
    tone(ac, out, t, {f: note(0, -1), to: note(0), peak: 0.09, a: 0.12, d: 0.3})
    const chime = [[0, 0, 0.11, 0.3], [3, 0.06, 0.12, 0.3], [5, 0.12, 0.13, 0.35], [8, 0.18, 0.14, 0.9]]
    return run(ac, out, t + 0.1, chime, {octave: 1})
  },
  back(ac, out, t) {
    drop(ac, out, t, note(3, 1), {peak: 0.13, up: 0.66})
    return drop(ac, out, t + 0.06, note(0, 1), {peak: 0.11, up: 0.7})
  },
  confirm: (ac, out, t) =>
    run(ac, out, t, [[2, 0, 0.15, 0.16], [5, 0.065, 0.17, 0.4]], {octave: 1}),
  deny(ac, out, t) {
    drop(ac, out, t, semi(-5), {peak: 0.17, d: 0.12, up: 0.7})
    return drop(ac, out, t + 0.12, semi(LIFTED - 12), {peak: 0.15, d: 0.16, up: 0.68})
  },
  toggle: (ac, out, t, {on = true}) =>
    run(ac, out, t, on ? [[0, 0, 0.12, 0.08], [3, 0.05, 0.14, 0.18]] : [[3, 0, 0.12, 0.08], [0, 0.05, 0.12, 0.16]], {octave: 1}),

  take(ac, out, t) {
    drop(ac, out, t, note(0), {peak: 0.18})
    return run(ac, out, t + 0.05, [[0, 0, 0.18, 0.3], [4, 0.08, 0.19, 0.6]], {octave: 1})
  },
  // water rising in a glass, then the glass rings
  tote(ac, out, t) {
    hiss(ac, out, t, {f: 320, to: 1900, q: 6, peak: 0.16, a: 0.08, hold: 0.14, d: 0.1})
    for (let i = 0; i < 4; i++) drop(ac, out, t + i * 0.075, note(i * 2), {peak: 0.09, d: 0.06})
    return run(ac, out, t + 0.31, [[5, 0, 0.16, 0.6], [7, 0.02, 0.1, 0.6], [10, 0.09, 0.09, 0.5]])
  },
  right: (ac, out, t) =>
    run(ac, out, t, [[5, 0, 0.19, 0.14], [9, 0.07, 0.2, 0.42]], {bubble: 0.1}),
  // two soft low complaints, the first a tritone from home
  wrong(ac, out, t) {
    const low = filter(ac, out, 'lowpass', 1100)
    for (const [late, s] of [[0, LIFTED - 12], [0.15, -12]]) {
      tone(ac, low, t + late, {f: semi(s) * 1.06, to: semi(s) * 0.94, type: 'triangle', peak: 0.24, a: 0.006, d: 0.17, vib: [24, 0.03]})
      glass(ac, low, t + late, semi(s + 12), {peak: 0.07, d: 0.15})
    }
    return t + 0.34
  },
  message(ac, out, t) {
    drop(ac, out, t, note(3, 1), {peak: 0.13})
    return run(ac, out, t + 0.05, [[3, 0, 0.13, 0.22], [5, 0.11, 0.14, 0.5]], {octave: 1})
  },
  // out goes a wide drop; the answer comes back later the farther the shelf is
  ping(ac, out, t) {
    hiss(ac, out, t, {f: 900, to: 4200, q: 3, peak: 0.05, a: 0.1, d: 0.4})
    drop(ac, out, t, note(2), {peak: 0.12, d: 0.14})
    return glass(ac, out, t + 0.04, note(7, 1), {peak: 0.18, d: 0.8, bubble: 0.18})
  },
  pong(ac, out, t, {distance = 20}) {
    const soft = filter(ac, out, 'lowpass', Math.max(1600, 6000 - distance * 55))
    glass(ac, soft, t, note(7, 1), {peak: 0.13, d: 0.5})
    glass(ac, soft, t + 0.13, note(9, 1), {peak: 0.09, d: 0.55})
    return glass(ac, soft, t + 0.27, note(9, 1), {peak: 0.03, d: 0.4})
  },
  // three drops coming closer
  nearby(ac, out, t) {
    for (let i = 0; i < 3; i++) drop(ac, out, t + i * 0.13, note([0, 2, 3][i], 1), {peak: 0.09 + i * 0.03, d: 0.11, up: 1.35})
    return glass(ac, out, t + 0.39, note(3, 1), {peak: 0.12, d: 0.5})
  },
  // two strikes of a wide chord: somebody is here
  arrived(ac, out, t) {
    run(ac, out, t, [[0, 0, 0.14, 0.7], [4, 0.008, 0.11, 0.6], [7, 0.016, 0.1, 0.5]])
    return run(ac, out, t + 0.24, [[2, 0, 0.14, 1.1], [5, 0.008, 0.12, 1], [8, 0.016, 0.11, 0.9]])
  },
  runningOut(ac, out, t) {
    for (const late of [0, 0.11]) glass(ac, out, t + late, note(9, 1), {peak: 0.11, d: 0.06, bubble: 0})
    return run(ac, out, t + 0.26, [[4, 0, 0.17, 0.16], [3, 0.14, 0.17, 0.4]], {octave: 1, bubble: -0.04})
  },
  flash(ac, out, t) {
    hiss(ac, out, t, {f: 1200, to: 7000, q: 2, peak: 0.045, a: 0.3, d: 0.12})
    for (let i = 0; i < 6; i++) glass(ac, out, t + i * 0.065, note(i % 2 ? 9 : 7, 1), {peak: 0.1 + i * 0.012, d: 0.09})
    return run(ac, out, t + 0.42, [[5, 0, 0.14, 0.6], [8, 0.01, 0.12, 0.6], [12, 0.02, 0.09, 0.5]])
  },
  // one step of a count; `at` climbs the scale
  coin: (ac, out, t, {at = 0}) => glass(ac, out, t, note(5 + Math.round(at * 9), 1), {peak: 0.11, d: 0.12, bubble: 0.15}),
  stamp(ac, out, t) {
    tone(ac, out, t, {f: 150, to: 58, peak: 0.34, a: 0.003, d: 0.16})
    hiss(ac, out, t, {f: 900, type: 'lowpass', peak: 0.16, a: 0.002, d: 0.07})
    return glass(ac, out, t + 0.03, note(0), {peak: 0.06, d: 0.3})
  },
  gift: (ac, out, t) =>
    run(
      ac,
      out,
      t,
      [0, 2, 3, 5, 7, 9].map((d, i) => [d, i * 0.055, 0.08 + i * 0.012, i === 5 ? 0.9 : 0.25]),
      {octave: 1},
    ),
  // handed over at the window: how glad the guest is, 0 happy to 3 leaving
  handed: (ac, out, t, {mood = 0}) =>
    mood < 2
      ? run(ac, out, t, [[0, 0, 0.15, 0.3], [2, 0.09, 0.15, 0.3], [5, 0.18, 0.17, 0.8]], {octave: 1})
      : run(ac, out, t, [[2, 0, 0.14, 0.2], [1, 0.13, 0.14, 0.5]]),
  lost: (ac, out, t) =>
    run(ac, out, t, [[3, 0, 0.15, 0.3], [1, 0.17, 0.15, 0.35], [-2, 0.36, 0.16, 0.8]], {bubble: -0.05}),
  writeUp(ac, out, t) {
    DEVICE.stamp(ac, out, t)
    const low = filter(ac, out, 'lowpass', 1800)
    return run(ac, low, t + 0.25, [[2, 0, 0.14, 0.35], [0, 0.28, 0.14, 0.4], [-3, 0.56, 0.16, 1]], {bubble: -0.06})
  },
  empty(ac, out, t) {
    hiss(ac, out, t, {f: 520, q: 9, peak: 0.12, d: 0.18})
    return run(ac, out, t + 0.02, [[2, 0, 0.11, 0.14], [2, 0.14, 0.09, 0.2]])
  },
  phase: (ac, out, t) =>
    run(ac, out, t, [[0, 0, 0.11, 1], [3, 0.16, 0.11, 1], [7, 0.32, 0.09, 1.2]]),
}
