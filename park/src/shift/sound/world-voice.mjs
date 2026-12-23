// What the park says back: the bell and the boost, doors and the tube, the horn of the spree.
import {note, semi} from './scale.mjs'
import {drop, filter, glass, hiss, tone} from './synth.mjs'

export const WORLD = {
  // the cart's bell: two quick strikes of small bright glass
  bell(ac, out, t) {
    for (const late of [0, 0.11]) {
      glass(ac, out, t + late, note(5, 2), {peak: 0.14, d: late ? 0.7 : 0.1, bubble: 0})
      glass(ac, out, t + late, note(9, 2), {peak: 0.08, d: late ? 0.5 : 0.08, bubble: 0})
    }
    return t + 0.85
  },
  boost(ac, out, t, {power = 1}) {
    hiss(ac, out, t, {f: 280, to: 3200, q: 1.2, peak: 0.1 + 0.16 * power, a: 0.07, hold: 0.08 * power, d: 0.3 + 0.35 * power})
    tone(ac, out, t, {f: note(0, -2), to: note(0, -1), glide: 0.2, type: 'triangle', peak: 0.14 * power + 0.05, a: 0.02, d: 0.45})
    return glass(ac, out, t + 0.05, note(5 + Math.round(power * 4), 1), {peak: 0.07 * power + 0.02, d: 0.5})
  },
  // the hum's next tier: a small ring one step higher each time
  tier: (ac, out, t, {tier = 1}) => glass(ac, out, t, note(2 + tier * 2, 1), {peak: 0.11, d: 0.28, bubble: 0.14}),
  door(ac, out, t, {open = true}) {
    hiss(ac, out, t, {f: open ? 500 : 1500, to: open ? 1500 : 400, q: 2, peak: 0.12, a: 0.12, d: 0.25})
    return tone(ac, out, t + 0.3, {f: 120, to: 70, peak: open ? 0.06 : 0.2, d: 0.12})
  },
  tube(ac, out, t, {state = 'sent'}) {
    if (state !== 'sent') {
      tone(ac, out, t, {f: 160, to: 80, peak: 0.24, d: 0.14})
      return glass(ac, out, t + 0.1, note(5, 1), {peak: 0.1, d: 0.5})
    }
    tone(ac, out, t, {f: 180, to: 90, peak: 0.16, d: 0.1})
    return hiss(ac, out, t + 0.05, {f: 300, to: 4500, q: 7, peak: 0.22, a: 0.3, d: 0.25})
  },
  grab(ac, out, t, {at = 0}) {
    hiss(ac, out, t, {f: 1400, q: 1.2, peak: 0.12, d: 0.05})
    drop(ac, out, t, note(2 + Math.round(at * 6)), {peak: 0.14})
    return glass(ac, out, t + 0.04, note(5 + Math.round(at * 8), 1), {peak: 0.11, d: 0.25})
  },
  // the spree's horn, friendly and far too big
  horn(ac, out, t) {
    const low = filter(ac, out, 'lowpass', 1600)
    for (const s of [-12, -5, 0])
      for (const bend of [1, 1.008])
        tone(ac, low, t, {
          f: semi(s) * bend * 0.96,
          to: semi(s) * bend,
          glide: 0.08,
          type: 'sawtooth',
          peak: 0.075,
          a: 0.03,
          hold: 0.7,
          d: 0.35,
        })
    return t + 1.1
  },
  // three, two, one, go
  count: (ac, out, t, {go = false}) => glass(ac, out, t, note(go ? 10 : 5, go ? 1 : 0), {peak: 0.2, d: go ? 0.8 : 0.18}),
  // a personal best: a little fanfare up the scale, and the top note held
  best(ac, out, t) {
    for (const [degree, late] of [[0, 0], [2, 0.09], [3, 0.18], [5, 0.32]])
      glass(ac, out, t + late, note(degree, 1), {peak: 0.13, d: 0.3})
    for (const degree of [7, 10]) glass(ac, out, t + 0.46, note(degree, 1), {peak: 0.11, d: 0.9})
    return t + 1.4
  },
  // a run or a round is over
  finish(ac, out, t) {
    glass(ac, out, t, note(3, 1), {peak: 0.14, d: 0.25})
    return glass(ac, out, t + 0.13, note(5, 1), {peak: 0.16, d: 0.6})
  },
  // the wind-up toy runs down: two last ticks, slower
  stop(ac, out, t) {
    drop(ac, out, t, note(3), {peak: 0.14, d: 0.06, up: 0.8})
    return drop(ac, out, t + 0.22, note(0), {peak: 0.11, d: 0.1, up: 0.7})
  },
  // a hollow knock; force 0..1 is how hard
  barrel(ac, out, t, {force = 0.6}) {
    const k = 0.4 + 0.6 * force
    hiss(ac, out, t, {f: 900, q: 2, peak: 0.12 * k, a: 0.002, d: 0.04})
    tone(ac, out, t, {f: 168, to: 126, type: 'triangle', peak: 0.3 * k, a: 0.003, d: 0.26})
    return tone(ac, out, t, {f: 262, to: 208, peak: 0.12 * k, a: 0.003, d: 0.18})
  },
  // into the puddle
  mud(ac, out, t) {
    hiss(ac, out, t, {f: 1500, to: 280, q: 1.4, type: 'lowpass', peak: 0.26, a: 0.008, d: 0.24})
    for (let i = 0; i < 5; i++) drop(ac, out, t + 0.07 + i * 0.045, 190 + ((i * 97) % 230), {peak: 0.09, d: 0.05, up: 2})
    return t + 0.36
  },
  step(ac, out, t, {soft = 1, side = 0}) {
    hiss(ac, out, t, {f: 380 + side * 60, type: 'lowpass', peak: 0.11 * soft, a: 0.003, d: 0.055})
    return hiss(ac, out, t + 0.012, {f: 2400 + side * 300, q: 2, peak: 0.022 * soft, a: 0.002, d: 0.035})
  },
}
