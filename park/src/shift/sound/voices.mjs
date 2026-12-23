// Speech without words: short syllables through two formants. The same name always gets the same voice.
import {seededRandom} from '../../core/random.mjs'
import {note} from './scale.mjs'
import {envelope, filter, gain, glass, hiss, tone, wobble} from './synth.mjs'

const VOWELS = {ah: [760, 1250], oh: [480, 880], oo: [340, 760], eh: [560, 1850], ee: [320, 2350], er: [500, 1400]}
const NAMES = Object.keys(VOWELS)

const seedOf = text => {
  let h = 7
  for (const c of String(text)) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % 100000
}

/** How somebody sounds: pitch in Hz, mouth size, wave, wobble and pace. */
export function character(who) {
  const r = seededRandom(seedOf(who))
  return {
    pitch: 105 * 2 ** (r() * 1.7),
    mouth: 0.82 + r() * 0.5,
    type: r() < 0.55 ? 'sawtooth' : r() < 0.6 ? 'square' : 'triangle',
    wobble: [5 + r() * 9, 0.008 + r() * 0.035],
    pace: 0.09 + r() * 0.05,
    seed: seedOf(who),
  }
}

export function syllable(ac, out, t, c, {vowel = 'ah', f = c.pitch, to = f, a = 0.012, hold = 0.03, d = 0.08, peak = 0.2, breath = 0}) {
  const [env, end] = envelope(ac, out, t, {peak: peak * (c.type === 'triangle' ? 2.2 : 1), a, hold, d}),
    o = ac.createOscillator()
  o.type = c.type
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(to, t + a + hold + d)
  wobble(ac, o.frequency, t, end, c.wobble[0], c.wobble[1] * f)
  VOWELS[vowel].forEach((hz, i) => o.connect(filter(ac, gain(ac, env, i ? 0.55 : 1), 'bandpass', hz * c.mouth, i ? 9 : 6)))
  o.start(t)
  o.stop(end)
  if (breath) hiss(ac, out, t, {f: VOWELS[vowel][1] * c.mouth, q: 1.5, peak: breath, a, hold, d})
  return end
}

// a loudspeaker: thin, a little crushed, with one short echo off the walls
function loudspeaker(ac, out) {
  const low = filter(ac, out, 'lowpass', 2800, 0.8),
    high = filter(ac, low, 'highpass', 520, 0.8),
    crush = ac.createWaveShaper()
  crush.curve = Float32Array.from({length: 257}, (_, i) => Math.tanh((i / 128 - 1) * 3) * 0.55)
  crush.connect(high)
  const echo = ac.createDelay(0.5)
  echo.delayTime.value = 0.13
  crush.connect(echo)
  echo.connect(gain(ac, high, 0.25))
  return crush
}

const syllables = word => Math.max(1, Math.round(word.length / 3.5))

/** Murmurs as long as the words. `mood`: 'happy', 'cross' or 'flat'. Returns when it ends. */
export function speak(ac, out, t, {who = 'someone', text = 'Hello there', speaker = false, mood}) {
  const c = character(who),
    r = seededRandom(seedOf(text) + c.seed),
    to = speaker ? loudspeaker(ac, out) : out,
    words = String(text).split(/\s+/).filter(Boolean),
    ask = /\?\s*$/.test(text),
    lift = mood === 'happy' ? 1.18 : mood === 'cross' ? 0.86 : 1,
    pace = c.pace * (mood === 'cross' ? 0.82 : 1),
    // at most 16 syllables: a murmur, not a reading
    total = Math.min(
      16,
      words.reduce((s, w) => s + syllables(w), 0),
    )
  let at = t
  if (speaker) {
    glass(ac, out, at, note(4), {peak: 0.14, d: 0.35})
    glass(ac, out, at + 0.2, note(0), {peak: 0.14, d: 0.5})
    at += 0.55
  }
  let end = at,
    n = 0
  for (const word of words) {
    for (let i = 0; i < syllables(word) && n < total; i++, n++) {
      const along = n / Math.max(1, total - 1),
        rise = ask ? 1 + Math.max(0, along - 0.7) : 1.08 - along * 0.2,
        f = c.pitch * lift * rise * (mood === 'flat' ? 1 : 0.9 + r() * 0.24)
      end = syllable(ac, to, at, c, {
        vowel: NAMES[Math.floor(r() * NAMES.length)],
        f,
        to: f * (mood === 'flat' ? 0.98 : 0.85 + r() * 0.3),
        hold: pace * 0.35,
        d: pace * 0.7,
        peak: speaker ? 0.19 : 0.28,
      })
      at += pace * (0.85 + r() * 0.35)
    }
    if (n >= total) break
    at += pace * (/[,.!]$/.test(word) ? 1.45 : 0.45)
  }
  return end
}

/** The ambulance's silly siren, one turn of it: two notes, a hiccup and a slide. */
function sirenTurn(ac, out, t) {
  for (const [late, degree, long] of [[0, 7, 0.19], [0.23, 4, 0.19], [0.46, 7, 0.19], [0.69, 4, 0.1], [0.81, 4, 0.1]]) {
    const f = note(degree, 1)
    tone(ac, out, t + late, {f, type: 'square', peak: 0.04, a: 0.015, hold: long, d: 0.04, vib: [13, 0.025]})
    tone(ac, out, t + late, {f: f * 1.01, peak: 0.1, a: 0.015, hold: long, d: 0.04, vib: [13, 0.025]})
  }
  tone(ac, out, t + 0.96, {f: note(4, 1), to: note(9, 1), peak: 0.1, a: 0.02, hold: 0.12, d: 0.06, vib: [13, 0.03]})
  return 1.25
}

/** A turn of crowd murmur, for people who stand and stare. */
function crowdTurn(ac, out, t) {
  const r = seededRandom(Math.floor(t * 10) + 3)
  for (let i = 0; i < 11; i++) {
    const c = character('crowd' + Math.floor(r() * 9)),
      vowel = NAMES[Math.floor(r() * NAMES.length)]
    syllable(ac, out, t + r() * 1.1, c, {vowel, f: c.pitch * (0.9 + r() * 0.3), to: c.pitch, a: 0.05, d: 0.2, peak: 0.07})
  }
  return 1.2
}

/** The sounds that go on and can move. Each writes one turn and says how long it was. */
export const MOVING = {siren: sirenTurn, crowd: crowdTurn}
