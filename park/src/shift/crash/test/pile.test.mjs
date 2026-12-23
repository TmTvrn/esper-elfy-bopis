// The physics without a page: things land on the floor, come to rest, are pushed, and never run wild.
import '../../../../tools/lib/three-in-node.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {MODULES} from '../../../../tools/lib/paths.mjs'

const {Vector3} = await import('three'),
  {createPile, PILE} = await import('../pile.mjs'),
  {Grid} = await import('../../sim/floor-grid.mjs'),
  {default: R} = await import(pathToFileURL(join(MODULES, '@dimforge/rapier3d-compat/dist/rapier.mjs')))
await R.init()

function room() {
  const grid = new Grid('0', 0, 0, 0, 12, 12)
  grid.rect([1, 1, 10, 10], 1)
  const list = Object.assign([], {near: () => []})
  const pile = createPile(R, {levels: {0: 0}, grids: {0: grid}, breakables: list})
  pile.around('0', 6, 6, 8)
  return pile
}
const box = (x, y, z, v = [0, 0, 0]) => ({shapes: [{box: [0.3, 0.3, 0.3]}], at: new Vector3(x, y, -z), v, mass: 1})
const run = (pile, seconds) => {
  for (let i = 0; i < seconds * 60; i++) pile.run(1 / 60)
}

test('a box lands on the finished floor and sleeps, and then nothing is worked out any more', () => {
  const pile = room(),
    b = pile.add(box(6, 2, 6))
  pile.stir = true
  run(pile, 5)
  assert.ok(Math.abs(b.p1.y - 0.23) < 0.03, 'lies at ' + b.p1.y)
  assert.equal(pile.awake, 0)
  assert.equal(pile.run(1 / 60), false)
  pile.end()
})
test('in slow motion the first step is waited for', () => {
  const pile = room(),
    b = pile.add(box(6, 2, 6))
  pile.stir = true
  pile.pace = 0.28
  run(pile, 1)
  assert.ok(b.p1.y < 1.9)
  pile.end()
})
test('walls hold, however hard something is thrown', () => {
  const pile = room(),
    b = pile.add({...box(6, 1, 6, [22, 2, 0]), fast: true})
  pile.stir = true
  run(pile, 4)
  assert.ok(b.p1.x < 11.1, 'went to ' + b.p1.x)
  pile.end()
})
test('too many at once: the oldest are frozen where they are', () => {
  const pile = room()
  for (let i = 0; i < PILE.awake + 40; i++) pile.add(box(2 + (i % 16) * 0.5, 1 + Math.floor(i / 16) * 0.4, 3 + (i % 7) * 0.4))
  pile.stir = true
  run(pile, 1)
  assert.ok(pile.awake <= PILE.awake + 1)
  assert.ok([...pile.bodies].some(b => b.frozen))
  pile.end()
})
