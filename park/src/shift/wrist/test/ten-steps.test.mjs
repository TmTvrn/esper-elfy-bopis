// One color as ten: the color itself is in it, lights lean to the sun and darks to the night, and the jobs can be relied on.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {LANDS} from '../../../core/lands.mjs'
import {hueOf, tenAtNight, tenSteps, toLab, towardLight, turnTo} from '../../../core/ten-steps.mjs'
import {mixHex} from '../mix.mjs'

const strength = c => Math.hypot(...toLab(c).slice(1)),
  bright = c =>
    [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0),
  contrast = (a, b) => (Math.max(bright(a), bright(b)) + 0.05) / (Math.min(bright(a), bright(b)) + 0.05),
  walls = Object.entries(LANDS).map(([id, L]) => [id, L.wall[1]])

test('ten steps go from pale to deep, and the sixth is the color itself', () => {
  for (const [id, c] of [...walls, ['amber', '#ffb52e'], ['gray', '#808080'], ['blue', '#1677ff']]) {
    const ten = tenSteps(c)
    assert.equal(ten.length, 10)
    assert.equal(ten[5], c, id)
    ten.slice(1).forEach((x, i) => assert.ok(toLab(x)[0] < toLab(ten[i])[0], `${id}: step ${i + 2} is not darker than the one before`))
  }
})
test('light turns toward the sun, shade toward the night, and gray stays gray', () => {
  for (const [id, c] of walls) {
    if (strength(c) < 0.03) continue
    const ten = tenSteps(c),
      off = (x, hue) => Math.abs(turnTo(hueOf(x), hue))
    assert.ok(off(ten[2], 100) < off(c, 100), `${id}: its light does not turn to the sun`)
    assert.ok(off(ten[8], 280) <= off(c, 280) + 1, `${id}: its shade does not turn to the night`)
  }
  for (const x of tenSteps('#808080')) assert.ok(strength(x) < 0.004, x)
})
test('words of step 10 read on steps 1 to 3 of every land, and at night step 10 on 1 to 3', () => {
  for (const [id, c] of walls) {
    const day = tenSteps(c),
      night = tenAtNight(c)
    for (const i of [0, 1, 2]) {
      assert.ok(contrast(day[9], day[i]) >= 7, `${id} by day: ${contrast(day[9], day[i]).toFixed(1)}`)
      assert.ok(contrast(night[9], night[i]) >= 4.5, `${id} at night on step ${i + 1}: ${contrast(night[9], night[i]).toFixed(1)}`)
    }
  }
})
test('a surface in light or shade keeps the brightness it had when it was mixed with white or black', () => {
  for (const [id, c] of walls)
    for (const [end, t] of [['#ffffff', 0.3], ['#000000', 0.4]]) {
      const like = mixHex(c, end, t)
      assert.ok(Math.abs(toLab(towardLight(c, like, t))[0] - toLab(like)[0]) < 0.012, `${id} ${end}`)
    }
})
