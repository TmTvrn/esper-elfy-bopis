// The winged numbers over the desks and the two EXIT signs. Rough so far: brief.md says what they become.
import {Set3, block, hull, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, INK, EMERALD, BULB} from './looks.mjs'
import {word} from './letters.mjs'
import {DESKS} from './desks.mjs'
export const ready = false
export function build() {
  const s = new Set3('signs')
  DESKS.forEach((x, i) => {
    s.add('brass', block(0.82, 0.72, 0.13, 0.03), {at: [x, 2.49, 4.724], ...GOLD})
    s.add('enamel', block(0.66, 0.56, 0.16, 0.02), {at: [x, 2.49, 4.724], ...INK})
    s.add('brass', block(0.05, 1.05, 0.05, 0.01), {at: [x, 1.63, 4.724], ...GOLD})
    s.add('crystal', hull([[0, 0.13, 0], [0, -0.13, 0], ...[0, 1, 2, 3, 4, 5].flatMap(k => [[0.11 * Math.cos((k * PI) / 3), 0.05, 0.08 * Math.sin((k * PI) / 3)], [0.11 * Math.cos((k * PI) / 3), -0.05, 0.08 * Math.sin((k * PI) / 3)]])]), {at: [x, 2.98, 4.724], ...EMERALD})
    for (const e of [-1, 1]) for (let k = 0; k < 3; k++) s.add('brass', block(0.32 - 0.05 * k, 0.1, 0.05, 0.02), {at: [x + e * (0.55 - 0.02 * k), 2.66 - 0.13 * k, 4.724], turn: [0, 0, e * 0.16], ...GOLD})
    const n = word(String(i + 1), {size: 0.42, depth: 0.03})
    for (const back of [0, 1]) s.add('lamp', n.solid, {at: [x, 2.49, 4.724 + (back ? 0.08 : -0.08)], turn: [0, back ? 0 : PI, 0], ...BULB})
  })
  return {group: s.finish()}
}
