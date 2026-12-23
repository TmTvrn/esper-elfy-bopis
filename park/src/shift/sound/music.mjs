// The band: one small instrument for each layer of the score, and a clock that writes each bar just before it
// starts, so a new mood begins on the bar and never in the middle of one.
import {semi} from './scale.mjs'
import {composeBar, MOODS} from './score.mjs'
import {filter, gain, glass, hiss, tone} from './synth.mjs'

const AHEAD = 0.35
// trims that bring each layer to its planned loudness; measure.mjs holds the plan and checks it
export const TRIM = {pad: 0.95, bass: 1.05, pluck: 1.75, lead: 1.2, bell: 1.7, reed: 1.6, kick: 1.05, shake: 2.45, tok: 2.4}

const PLAY = {
  pad(ac, out, t, f, len) {
    const soft = filter(ac, out, 'lowpass', 1300, 0.5)
    for (const bend of [0.997, 1.003])
      tone(ac, soft, t, {f: f * bend, type: 'triangle', peak: 0.028, a: Math.min(0.5, len * 0.3), hold: len * 0.6, d: len * 0.7})
  },
  bass(ac, out, t, f, len) {
    tone(ac, out, t, {f, peak: 0.09, a: 0.012, hold: len * 0.45, d: len * 0.5 + 0.08})
    tone(ac, out, t, {f: f * 2, type: 'triangle', peak: 0.035, a: 0.008, d: len * 0.6 + 0.05})
  },
  pluck(ac, out, t, f) {
    tone(ac, out, t, {f, peak: 0.085, a: 0.005, d: 0.3})
    tone(ac, out, t, {f: f * 2.76, peak: 0.014, a: 0.004, d: 0.09})
  },
  lead(ac, out, t, f, len) {
    tone(ac, out, t, {f: f * 0.985, to: f, glide: 0.06, peak: 0.075, a: 0.025, hold: len * 0.45, d: len * 0.5 + 0.1, vib: [5.5, 0.006]})
    tone(ac, out, t, {f: f * 2.005, peak: 0.014, a: 0.03, hold: len * 0.3, d: len * 0.4})
  },
  bell(ac, out, t, f, len) {
    glass(ac, out, t, f * 2, {peak: 0.06, d: len + 0.6, bubble: 0.03})
  },
  reed(ac, out, t, f, len) {
    const nose = filter(ac, out, 'bandpass', 850, 1.6)
    tone(ac, nose, t, {f: f / 2, to: (f / 2) * 1.01, type: 'square', peak: 0.13, a: 0.03, hold: len * 0.7, d: 0.09, vib: [6, 0.016]})
  },
  kick(ac, out, t) {
    tone(ac, out, t, {f: 135, to: 46, glide: 0.09, peak: 0.2, a: 0.003, d: 0.17})
  },
  shake(ac, out, t) {
    hiss(ac, out, t, {f: 6500, type: 'highpass', peak: 0.045, a: 0.006, d: 0.045})
  },
  tok(ac, out, t, f) {
    tone(ac, out, t, {f: f * 1.06, to: f, glide: 0.015, peak: 0.06, a: 0.002, d: 0.05})
  },
}

/** `only` leaves one layer audible, for measuring it. */
export function createMusic(ac, out, only = null) {
  const layers = Object.fromEntries(Object.keys(PLAY).map(k => [k, gain(ac, out, only && k !== only ? 0 : TRIM[k])]))
  let want = null,
    now = null, // the mood that is playing
    opts = {},
    bar = 0,
    next = 0
  return {
    /** null for silence. It takes over at the next bar. */
    mood(name, how = {}) {
      want = MOODS[name] ? name : null
      opts = how
    },
    get playing() {
      return now
    },
    tick(time = ac.currentTime) {
      // after a pause the band starts again from here, it does not hurry to catch up
      if (next < time) next = time + 0.06
      while (next < time + AHEAD) {
        if (want !== now) {
          now = want
          bar = 0
        }
        if (!now) return
        const {notes, beat} = composeBar(now, bar++, opts)
        for (const n of notes) PLAY[n.layer](ac, layers[n.layer], next + n.at * beat, semi(n.s), n.len * beat)
        next += 4 * beat
      }
    },
  }
}
