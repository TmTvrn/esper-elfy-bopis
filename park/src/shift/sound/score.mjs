// The music on paper: what each mood plays in one bar. Plain: the same mood, bar and tension give the same notes.
// A note is {layer, at, len (beats), s (semitones above D4)}.
import {seededRandom} from '../../core/random.mjs'
import {CHORDS} from './scale.mjs'

const STEPS = [0, 2, 4, 7, 9]
const pent = d => STEPS[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)

// Tunes, two bars each, as [beat, pentatonic degree, beats held]. A call, then its answer.
const TUNES = {
  sunny: [
    [[0, 5, 1.5], [1.5, 7, 0.5], [2, 8, 1], [3, 7, 1], [4, 6, 2.5], [6.5, 5, 0.5], [7, 4, 1]],
    [[0, 3, 1], [1, 5, 1], [2, 7, 2], [4, 6, 0.5], [4.5, 5, 0.5], [5, 3, 1], [6, 5, 2]],
  ],
  busy: [
    [[0, 8, 0.5], [0.5, 7, 0.5], [1.5, 5, 0.5], [2, 7, 1], [4, 8, 0.5], [4.5, 9, 0.5], [5.5, 7, 0.5], [6, 5, 1.5]],
    [[0, 5, 0.5], [1, 7, 0.5], [2, 8, 0.5], [2.5, 10, 1.5], [4, 9, 1], [5, 8, 0.5], [5.5, 7, 0.5], [6, 8, 2]],
  ],
  lazy: [
    [[0.5, 4, 1], [1.66, 5, 1.5], [4, 3, 0.66], [4.66, 2, 0.66], [5.5, 0, 2]],
    [[1, 7, 0.66], [1.66, 5, 2], [5, 4, 0.66], [5.66, 5, 0.66], [6.33, 3, 1.5]],
  ],
  evening: [[[0, 7, 2], [2, 5, 2], [4, 4, 3]], [[0, 5, 2], [2, 3, 1], [3, 2, 1], [4, 0, 4]]],
  comic: [
    [[0, 0, 0.3], [1, 2, 0.3], [1.5, 2, 0.3], [2, 3, 0.8], [4, 2, 0.3], [5, 0, 0.3], [6, -3, 1.4]],
    [[0, 3, 0.3], [0.5, 3, 0.3], [1, 3, 0.3], [2, 4, 0.8], [3, 3, 0.8], [4, 2, 0.3], [5, 1, 0.3], [6, 0, 1]],
  ],
}

// bpm, the chords (one a bar), and which layers play how
export const MOODS = {
  menu: {bpm: 76, prog: ['home', 'lift', 'far', 'soft'], pad: 1, pluck: 'still', tune: 'evening', every: 2},
  clockin: {bpm: 80, prog: ['home', 'home', 'far', 'lift'], pad: 1, pluck: 'still', bass: 'long'},
  morning: {
    bpm: 96,
    prog: ['home', 'lift', 'home', 'far', 'soft', 'lift', 'home', 'wide'],
    pad: 1,
    bass: 'two',
    pluck: 'sparse',
    tune: 'sunny',
    every: 2,
    shake: 'soft',
  },
  midday: {
    bpm: 108,
    prog: ['home', 'wide', 'soft', 'lift'],
    pad: 1,
    bass: 'bounce',
    pluck: 'eights',
    tune: 'busy',
    every: 2,
    shake: 'eights',
    kick: 'two',
    tok: 1,
  },
  rush: {
    bpm: 118,
    prog: ['soft', 'soft', 'far', 'lift'],
    pad: 1,
    bass: 'drive',
    pluck: 'eights',
    tune: 'busy',
    every: 4,
    shake: 'eights',
    kick: 'four',
  },
  break: {
    bpm: 86,
    swing: 0.16,
    prog: ['home', 'wide', 'soft', 'lift'],
    bass: 'walk',
    pluck: 'off',
    tune: 'lazy',
    every: 1,
    shake: 'soft',
    tok: 1,
  },
  closing: {bpm: 72, prog: ['home', 'far', 'soft', 'wide'], pad: 1, bass: 'long', pluck: 'still', tune: 'evening', every: 1, voice: 'bell'},
  office: {
    bpm: 100,
    swing: 0.1,
    prog: ['home', 'home', 'lift', 'home'],
    bass: 'oompah',
    tune: 'comic',
    every: 1,
    voice: 'reed',
    tok: 1,
    pluck: 'off',
  },
  spree: {
    bpm: 140,
    prog: ['soft', 'far', 'lift', 'lift'],
    pad: 1,
    bass: 'drive',
    pluck: 'run',
    tune: 'busy',
    every: 1,
    shake: 'sixteens',
    kick: 'four',
    tok: 1,
  },
}

// [beat, semitones above the chord's root, beats held]
const BASS = {
  long: [[0, 0, 3.5]],
  two: [[0, 0, 1.4], [2, 7, 1.2]],
  bounce: [[0, 0, 0.7], [1.5, 0, 0.4], [2, 7, 0.7], [3.5, 12, 0.4]],
  drive: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i / 2, i % 4 === 3 ? 12 : 0, 0.35]),
  walk: [[0, 0, 0.8], [1, 7, 0.8], [2, 12, 0.8], [3, 7, 0.8]],
  oompah: [[0, 0, 0.35], [2, -5, 0.35]],
}
// [beat, which chord tone]
const PLUCK = {
  still: [[0, 2], [2.5, 3]],
  sparse: [[0.5, 1], [1.5, 2], [3, 3]],
  eights: [0, 2, 1, 3, 2, 4, 1, 2].map((tone, i) => [i / 2, tone]),
  off: [[0.5, 1], [0.5, 2], [1.5, 1], [2.5, 1], [2.5, 2], [3.5, 1]],
  run: Array.from({length: 16}, (_, i) => [i / 4, [0, 1, 2, 3, 2, 1, 3, 4][i % 8]]),
}
const SHAKE = {soft: [1.5, 3.5], eights: [0.5, 1.5, 2.5, 3, 3.5], sixteens: Array.from({length: 16}, (_, i) => i / 4)}
const KICK = {two: [0, 2.5], four: [0, 1, 2, 3]}

/** One bar. tension 0..1: how close the promises are (rush). lift: the spree's last ten seconds. */
export function composeBar(name, bar, {tension = 0, lift = false} = {}) {
  const m = MOODS[name]
  if (!m) return {notes: [], beat: 0.6}
  const chord = CHORDS[m.prog[bar % m.prog.length]],
    r = seededRandom(bar * 17 + name.length),
    up = lift ? 2 : 0,
    notes = [],
    add = (layer, at, len, s) => notes.push({layer, at, len, s: s + up})
  const rush = name === 'rush',
    pluck = rush && tension > 0.6 ? 'run' : m.pluck,
    shake = rush && tension > 0.3 ? 'sixteens' : m.shake,
    bpm = m.bpm + (rush ? tension * 16 : 0) + (lift ? 8 : 0)
  if (m.pad) for (const s of chord.tones.slice(0, 4)) add('pad', 0, 4, s - 12)
  for (const [at, above, len] of BASS[m.bass] || []) add('bass', at, len, chord.root + above - 24)
  // the eights leave a breath now and then, so the pattern does not tire
  for (const [at, i] of PLUCK[pluck] || [])
    if (pluck !== 'eights' || at === 0 || r() > 0.18) add('pluck', at, 0.5, chord.tones[i % chord.tones.length])
  if (m.tune && Math.floor(bar / 2) % m.every === 0) {
    const tune = TUNES[m.tune][Math.floor(bar / (2 * m.every)) % 2],
      from = (bar % 2) * 4
    for (const [at, degree, len] of tune)
      if (at >= from && at < from + 4) add(m.voice || 'lead', at - from, len, pent(degree) + (lift ? 12 : 0))
  }
  for (const at of SHAKE[shake] || []) add('shake', at, 0.1, 0)
  for (const at of KICK[m.kick] || []) add('kick', at, 0.2, 0)
  if (m.tok) for (const at of [1, 3]) add('tok', at, 0.1, 12)
  // every fourth bar of the rush and every other of the last ten seconds, a small push into the next
  if ((rush && tension > 0.5 && bar % 4 === 3) || (lift && bar % 2 === 1))
    for (let i = 0; i < 4; i++) add('tok', 3 + i / 4, 0.1, 12 + i * 2)
  for (const n of notes) if (m.swing && n.at % 1 === 0.5) n.at += m.swing
  return {notes, beat: 60 / bpm}
}
