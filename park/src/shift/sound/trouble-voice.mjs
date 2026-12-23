// Trouble, as a cartoon: things rattle, tip, land and ring, and people complain without words.
import {seededRandom} from '../../core/random.mjs'
import {note, semi} from './scale.mjs'
import {drop, filter, glass, hiss, panner, tone} from './synth.mjs'
import {character, syllable} from './voices.mjs'

const dice = seededRandom(23)
const jit = k => 1 + (dice() - 0.5) * k

// one knock of a box or a board
function knock(ac, out, t, f, peak, d = 0.09) {
  tone(ac, out, t, {f: f * 1.5, to: f, glide: 0.03, peak, a: 0.002, d})
  return hiss(ac, out, t, {f: f * 6, q: 1.2, peak: peak * 0.5, a: 0.002, d: d * 0.5})
}

export const TROUBLE = {
  brush: (ac, out, t) => hiss(ac, out, t, {f: 900, to: 500, q: 0.8, peak: 0.14, a: 0.01, d: 0.1}),
  thud(ac, out, t, {force = 0.6}) {
    tone(ac, out, t, {f: 190, to: 52, peak: 0.25 + 0.2 * force, a: 0.003, d: 0.22})
    return hiss(ac, out, t, {f: 700, type: 'lowpass', peak: 0.16 + 0.1 * force, a: 0.002, d: 0.12})
  },
  // the cart against something hard
  crunch(ac, out, t, {force = 0.7}) {
    TROUBLE.thud(ac, out, t, {force})
    for (let i = 0; i < 9; i++)
      hiss(ac, out, t + dice() * 0.22, {f: 900 + dice() * 3200, q: 6, peak: (0.1 + 0.14 * force) * jit(0.6), a: 0.002, d: 0.05})
    tone(ac, out, t + 0.04, {f: 420, to: 180, type: 'square', peak: 0.04 * force, d: 0.18, vib: [31, 0.08]})
    return t + 0.45
  },
  rattle(ac, out, t, {speed = 3}) {
    const n = Math.round(6 + Math.min(10, speed))
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.055 * jit(0.5),
        fade = 1 - i / (n + 1)
      knock(ac, out, at, 210 * jit(0.5), 0.13 * fade, 0.05)
      if (i % 3 === 0) glass(ac, out, at + 0.02, 1700 * jit(0.4), {peak: 0.025 * fade, d: 0.1, bubble: 0})
    }
    return t + n * 0.06 + 0.15
  },
  // sticks and slips: slow at first, then faster as it goes
  creak(ac, out, t) {
    const body = filter(ac, out, 'bandpass', 640, 5)
    let at = t
    for (let i = 0; i < 16; i++) {
      tone(ac, body, at, {f: (130 + i * 9) * jit(0.2), type: 'sawtooth', peak: 0.34, a: 0.004, d: 0.035})
      at += 0.085 - i * 0.0035
    }
    return at + 0.05
  },
  topple(ac, out, t) {
    hiss(ac, out, t, {f: 180, to: 900, peak: 0.18, a: 0.45, d: 0.12})
    tone(ac, out, t, {f: 240, to: 70, type: 'triangle', peak: 0.09, a: 0.3, d: 0.25})
    TROUBLE.thud(ac, out, t + 0.55, {force: 1})
    for (let i = 0; i < 6; i++) knock(ac, out, t + 0.56 + dice() * 0.18, 150 * jit(0.7), 0.14)
    return t + 1
  },
  // speed, when given, says how hard it came down
  land(ac, out, t, {size = 'M', speed = 4}) {
    const f = {S: 240, M: 165, L: 105}[size] || 165,
      hard = Math.max(0.35, Math.min(1.25, speed / 4))
    return knock(ac, out, t, f * jit(0.25), (size === 'L' ? 0.4 : size === 'S' ? 0.22 : 0.3) * hard, size === 'L' ? 0.16 : 0.1)
  },
  // the one that was still up there
  lastLand(ac, out, t) {
    knock(ac, out, t, 250, 0.24, 0.08)
    knock(ac, out, t + 0.14, 265, 0.09, 0.05)
    return drop(ac, out, t + 0.2, note(4, 1), {peak: 0.05})
  },
  // packs one after another, and then, after a pause, the last
  spill(ac, out, t, {count = 7}) {
    let at = t
    for (let i = 0; i < count - 1; i++) {
      TROUBLE.land(ac, out, at, {size: 'SMMSL'[i % 5]})
      at += 0.09 * jit(0.7)
    }
    return TROUBLE.lastLand(ac, out, at + 0.55)
  },
  glass(ac, out, t) {
    hiss(ac, out, t, {f: 3800, type: 'highpass', peak: 0.12, a: 0.002, d: 0.16})
    for (let i = 0; i < 14; i++)
      glass(ac, out, t + dice() ** 2 * 0.45, 1900 + dice() * 3000, {peak: 0.05 * jit(0.8), d: 0.12 + dice() * 0.25, bubble: 0})
    return t + 0.9
  },
  // hollow balls: each bounce sooner and softer than the last
  balls(ac, out, t) {
    let end = t
    for (let b = 0; b < 5; b++) {
      let at = t + dice() * 0.25,
        gap = 0.2 * jit(0.5)
      const f = 300 * jit(0.7)
      for (let i = 0; i < 6; i++) {
        end = Math.max(end, tone(ac, out, at, {f: f * 1.5, to: f, glide: 0.04, peak: 0.13 * 0.68 ** i, a: 0.002, d: 0.08}))
        at += gap
        gap *= 0.74
      }
    }
    return end
  },
  bounce: (ac, out, t) => tone(ac, out, t, {f: 470 * jit(0.4), to: 280, glide: 0.05, peak: 0.18, a: 0.002, d: 0.1}),
  // a rubbery squeak, then it floats away
  balloon(ac, out, t) {
    tone(ac, out, t, {f: 520, to: 900, type: 'triangle', peak: 0.1, a: 0.04, hold: 0.1, d: 0.12, vib: [26, 0.09]})
    return tone(ac, out, t + 0.28, {f: 640, to: 1300, peak: 0.07, a: 0.1, d: 0.5, vib: [7, 0.05]})
  },
  sign(ac, out, t) {
    for (const [late, peak] of [[0, 1], [0.32, 0.5], [0.58, 0.25]])
      for (const [f, level] of [[410, 0.11], [1130, 0.06], [1790, 0.04]])
        tone(ac, out, t + late, {f: f * jit(0.02), peak: level * peak, a: 0.002, d: 0.34})
    TROUBLE.thud(ac, out, t + 0.85, {force: 0.4})
    return t + 1.15
  },
  pyramid(ac, out, t) {
    hiss(ac, out, t, {f: 600, to: 2000, peak: 0.14, a: 0.01, d: 0.2})
    drop(ac, out, t, 180, {peak: 0.24, d: 0.16, up: 2.6})
    for (let i = 0; i < 12; i++) knock(ac, out, t + 0.12 + dice() * 0.55, (170 + dice() * 200) * jit(0.3), 0.13)
    return t + 0.9
  },
  // "oof", in the voice of whoever it is
  oof(ac, out, t, {who = 'someone'}) {
    const c = character(who)
    return syllable(ac, out, t, c, {vowel: 'oo', f: c.pitch * 1.25, to: c.pitch * 0.62, hold: 0.06, d: 0.2, peak: 0.3, breath: 0.13})
  },
  // dizzy: little glass whistles going round the head (not birds)
  dizzy(ac, out, t) {
    for (let k = 0; k < 3; k++) {
      const p = panner(ac, out),
        start = t + k * 0.11
      for (let i = 0; i < 6; i++) {
        const at = start + i * 0.27,
          f = semi([14, 18, 21][k])
        p.pan.setValueAtTime(Math.sin(i * 2.1 + k * 2.1) * 0.7, at)
        tone(ac, p, at, {f, to: f * 1.3, peak: 0.045 * (1 - i / 8), a: 0.02, d: 0.13, vib: [17, 0.035]})
      }
    }
    return t + 1.9
  },
  // a crowd drawing breath
  gasp(ac, out, t) {
    for (let i = 0; i < 9; i++) {
      const c = character('crowd' + i)
      syllable(ac, panner(ac, out, dice() * 1.4 - 0.7), t + dice() * 0.14, c, {
        vowel: 'ah',
        f: c.pitch * 0.9,
        to: c.pitch * 1.45,
        hold: 0.12,
        d: 0.28,
        peak: 0.075,
        a: 0.12,
        breath: 0.1,
      })
    }
    return hiss(ac, out, t, {f: 900, to: 2600, q: 0.8, peak: 0.08, a: 0.3, d: 0.25})
  },
  // their cameras: click, clack, and a charge that whines up
  camera(ac, out, t) {
    let end = t
    for (let i = 0; i < 4; i++) {
      const at = t + i * 0.19 + dice() * 0.08,
        side = panner(ac, out, dice() * 1.6 - 0.8)
      hiss(ac, side, at, {f: 4200, q: 3, peak: 0.16, a: 0.002, d: 0.018})
      hiss(ac, side, at + 0.045, {f: 2500, q: 3, peak: 0.11, a: 0.002, d: 0.025})
      end = tone(ac, side, at + 0.08, {f: 1800, to: 3400, peak: 0.014, a: 0.03, d: 0.16})
    }
    return end
  },
}
