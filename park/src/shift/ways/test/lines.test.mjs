// node --test park/src/shift/ways/test/lines.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {world, data} from '../../sim/test/load.mjs'
import {rideLines} from '../plain.mjs'
import {roomAt} from '../line-shape.mjs'

const {layout} = data()
const W = world(),
  lines = rideLines(layout, W)

test('there are lines on every level that has a floor to ride', () => {
  for (const l of ['0', '1', '2', 'B'])
    assert.ok(
      lines.some(q => q.l === l),
      l,
    )
  assert.ok(lines.filter(q => q.kind === 'lane').length >= 5)
  assert.ok(lines.reduce((n, q) => n + q.length, 0) > 700)
})
test('a cart fits along every line the plan did not already draw', () => {
  for (const q of lines.filter(q => !q.drawn)) {
    const nav = W.nav[q.l]
    for (const p of q.path) assert.ok(roomAt(nav, ...p) > 0.25, `${q.id} at ${p}`)
    for (let i = 1; i < q.path.length; i++)
      assert.ok(Math.hypot(q.path[i][0] - q.path[i - 1][0], q.path[i][1] - q.path[i - 1][1]) < 1, q.id)
  }
})
test('the same world gives the same lines', () => {
  assert.deepEqual(rideLines(layout, world()), lines) // a second world, built from scratch
})
