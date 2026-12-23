import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data} from '../../sim/test/load.mjs'
import {breakables, away} from '../breakables.mjs'

const list = breakables(data())

test('every shelf run is there, cut into sections that together are the run', () => {
  const D = data()
  for (const q of D.layout.items.filter(q => q.k === 'run')) {
    const mine = list.filter(b => b.run === q.tag),
      area = mine.reduce((a, b) => a + b.w * b.d, 0)
    assert.ok(mine.length, q.tag)
    assert.ok(Math.abs(area - q.b[2] * q.b[3]) < 0.01, q.tag)
    for (const b of mine) assert.equal(away(b, b.x, b.z), 0)
  }
})
test('ids are unique and every speed is in reach of a cart', () => {
  assert.equal(new Set(list.map(b => b.id)).size, list.length)
  for (const b of list) assert.ok(b.tips >= 0 && b.tips < 8 && b.mass > 0 && b.w > 0 && b.d > 0 && b.h > 0, b.id)
})
test('near finds what stands there and nothing on another floor', () => {
  for (const b of list) assert.ok(list.near(b.l, b.x, b.z, 0.1).includes(b), b.id)
  for (const b of list.near('0', 0, 20, 8)) assert.equal(b.l, '0')
})
test('a slow hit rattles, a fast one tips, a faster one takes the next along', () => {
  const b = list.get('A3/W#2'),
    hit = speed => list.knock({id: b.id, speed, nx: 0, nz: 1, x: b.x, z: b.z})
  assert.equal(hit(b.tips - 0.1).rattles, b)
  assert.deepEqual(
    hit(b.tips).falls.map(q => q.id),
    [b.id],
  )
  assert.ok(b.down && list.debrisAt(b.l, b.x, b.z + 0.5) > 0)
  assert.equal(hit(20).falls.length, 0)
  list.reset()
  assert.equal(hit(b.tips * 1.31).falls.length, 3)
  assert.equal(list.mess().length, 3)
  assert.equal(list.tidy(b.id, 0.6), false)
  assert.equal(list.tidy(b.id, 0.6), true)
  assert.ok(!b.down)
  for (let i = 0; i < 100; i++) list.step(1, {l: '0', x: 0, z: 0})
  assert.equal(list.fallen.size, 0)
})
