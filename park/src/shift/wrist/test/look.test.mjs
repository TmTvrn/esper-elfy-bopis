// The interface keeps its own rules: words can be read at every hour, and nobody writes sizes by hand.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {glassAt, ACCENT} from '../glass-hours.mjs'
import {SPACE, TYPE, TONE, LAYER} from '../scale.mjs'
import {mixHex} from '../mix.mjs'
import {look} from '../../../../tools/look.mjs'

const light = h =>
  [1, 3, 5]
    .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
/** Every color the glass can have behind words: top, middle, floor, the pool of light on the floor, and glass that lies on glass. */
const grounds = g => {
  const floor = mixHex(g.b, g.c, 0.55)
  return {top: g.a, middle: g.b, floor, pool: mixHex(floor, g.c, 0.6)}
}

test('words can be read on the glass at every hour', () => {
  for (let h = 0; h < 24; h += 0.1) {
    const g = glassAt(h)
    for (const [where, ground] of Object.entries(grounds(g)))
      for (const word of ['ink', 'dim'])
        assert.ok(contrast(g[word], ground) >= 4.5, `${h.toFixed(1)}: ${word} on ${where} is ${contrast(g[word], ground).toFixed(2)}`)
  }
})
test('words can be read on every tone', () => {
  for (const [name, both] of Object.entries(TONE))
    for (const [much, t] of Object.entries(both))
      for (const [where, ground] of Object.entries(grounds(t)))
        for (const word of ['ink', 'dim'])
          assert.ok(contrast(t[word], ground) >= 4.5, `${name} ${much}: ${word} on ${where} is ${contrast(t[word], ground).toFixed(2)}`)
})
test('edges that mean something stand out: the ring, a switch, a groove', () => {
  for (let h = 0; h < 24; h += 0.1) {
    const g = glassAt(h),
      line = g.night ? g.rimB : ACCENT.focus[2]
    for (const ground of [g.a, g.b]) assert.ok(contrast(line, ground) >= 3, `${h.toFixed(1)}: ${contrast(line, ground).toFixed(2)}`)
  }
})
test('the scale is a scale', () => {
  for (const list of [SPACE, Object.values(LAYER)]) for (let i = 1; i < list.length; i++) assert.ok(list[i] > list[i - 1])
  const sizes = [...new Set(Object.values(TYPE).map(t => t[0]))].sort((a, b) => a - b)
  assert.ok(sizes[0] >= 13, 'nothing smaller than 13')
  for (let i = 1; i < sizes.length; i++) assert.ok(sizes[i] / sizes[i - 1] > 1.1, `${sizes[i - 1]} and ${sizes[i]} are too alike`)
})
// Values still written by hand, for each file. These numbers only go down; a file that is not here has none.
const LEFT = {
  'src/render/memory.mjs': 5,
  'src/shift/sound/measure.mjs': 2,
  'src/style/floors-and-ceilings.mjs': 1,
}
test('nobody writes new sizes, colors or times by hand', () => {
  const found = Object.fromEntries(Object.entries(look()).map(([f, kinds]) => [f, Object.values(kinds).flat().length]))
  for (const f of new Set([...Object.keys(LEFT), ...Object.keys(found)])) {
    const now = found[f] || 0,
      most = LEFT[f] || 0
    assert.ok(
      now <= most,
      `${f} has ${now} values written by hand, and may have ${most}. "node tools/look.mjs ${f} -v" shows where. Take a step from src/shift/wrist/scale.mjs (docs/interface.md says which), or the park page's own from src/guest/page.css. Only a drawing keeps its number, with its reason on the line: /* own: why */`,
    )
    assert.ok(now >= most, `Well done: ${f} is down to ${now}. Write that in LEFT in look.test.mjs${now ? '' : ', or take the file out'}, so it stays down.`)
  }
})
