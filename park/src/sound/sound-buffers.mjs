// Renders every sound once, brings it to its loudness and keeps it.
import {BEDS, BED_LEVEL} from './ambient-beds.mjs'
import {SHOTS} from './short-sounds.mjs'
import {closingTune} from './closing-tune.mjs'
import {render, loop} from './synth.mjs'
import {level} from './loudness.mjs'

const hash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7) >>> 0
const cache = new Map()
const TARGET = -24

export function bedBuffers(name) {
  let p = cache.get('bed:' + name)
  if (!p) {
    const last = name.startsWith('last_'),
      B = BEDS[name],
      t = TARGET + (BED_LEVEL[last ? name.slice(5) : name] || 0),
      s = hash(name)
    p = last
      ? loop(16, closingTune(name.slice(5)), s, false).then(a => [level(a, t - 1, 0.45)])
      : Promise.all([loop(name === 'midway' ? 11 : 13, B.a, s, true), loop(name === 'midway' ? 28.8 : 29, B.b, s + 1, false)]).then(
          ([a, b]) => [level(a, t - 2.6, 0.42), level(b, t - 3.4, 0.42)],
        )
    cache.set('bed:' + name, p)
  }
  return p
}

export function shotBuffer(name) {
  let p = cache.get(name)
  if (!p) {
    const [dur, recipe, looped] = SHOTS[name]
    p = (looped ? loop(4, recipe, hash(name), true) : render(dur, recipe, hash(name), 1)).then(b =>
      level(b, looped ? -22 : name.startsWith('step') ? -30 : /^(tap|near|act)_/.test(name) ? -24 : -18, 0.5),
    )
    cache.set(name, p)
  }
  return p
}
