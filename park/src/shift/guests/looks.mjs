// How each guest looks and what they drive: the regulars as written, everyone else from their name, the same all day.
import {REGULARS} from './regulars.mjs'
import {TINTS, SPECIES} from '../../people/traveller-figures.mjs'

const BODIES = ['lot', 'lot', 'teapot', 'dart', 'beetle', 'jelly'],
  PAINTS = ['#ff8a32', '#4f7bff', '#7ad66a', '#d78bf0', '#f0a6c2', '#ffd650', '#5fd8c8', '#ff6f7a']
const hash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

export function lookOf(name) {
  const r = REGULARS.find(r => r.name === name),
    h = hash(name)
  if (r) return {species: r.species, tint: r.tint, car: r.car[0], paint: r.car[1], pick: h % 97, regular: true}
  return {
    species: SPECIES[h % SPECIES.length].key,
    tint: TINTS[(h >>> 3) % TINTS.length],
    car: BODIES[(h >>> 7) % BODIES.length],
    paint: PAINTS[(h >>> 11) % PAINTS.length],
    pick: (h >>> 5) % 97,
    regular: false,
  }
}
