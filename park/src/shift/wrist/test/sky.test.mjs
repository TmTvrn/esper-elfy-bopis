// The front menu's words lie on the sky and on the sea: they must be readable at every hour, wherever the light in the sky happens to be.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {skyAt, contrast} from '../home/sky.mjs'

test('clock and date can be read on the sky at every hour', () => {
  for (let h = 0; h < 24; h += 0.1) {
    const s = skyAt(h)
    for (const g of s.grounds) assert.ok(contrast(s.words, g) >= 4.5, `${h.toFixed(1)}: ${contrast(s.words, g).toFixed(2)}`)
  }
})
test('white words can be read on the deep water at every hour', () => {
  for (let h = 0; h < 24; h += 0.1) {
    const s = skyAt(h),
      // the brightest ripple that still shows down there
      glint = s.deep.map(v => Math.min(1, v * 1.25 + 0.06))
    assert.ok(contrast([1, 1, 1], glint) >= 4.5, `${h.toFixed(1)}: ${contrast([1, 1, 1], glint).toFixed(2)}`)
  }
})
