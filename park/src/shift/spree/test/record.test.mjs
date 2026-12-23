// What a run leaves behind, filed against a save that lives in memory.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fileRun, keepers, board, moveThing, readRecord, unpackGifts, CREW_SCORES} from '../record.mjs'
import {GIFTS} from '../../guests/gifts.mjs'

const memory = (week = {number: 1, day: 4}) => {
  const kept = {}
  return {week, get: k => structuredClone(kept[k]), set: (k, v) => (kept[k] = structuredClone(v))}
}
const pack = (id, key, value, special) => ({id, key, name: key, value, special, where: 'Star Post'})
const run = (score, haul) => ({score, haul})

test('a run is filed: the dearest of different kinds move in, the special ones first', () => {
  const haul = [pack('a', 'x', 40), pack('b', 'x', 50), pack('c', 'y', 10), pack('d', 'gold', 5, 'golden')]
  assert.deepEqual(
    keepers(haul).map(k => k.id),
    ['d', 'b', 'c'],
  )
  const save = memory(),
    first = fileRun(save, run(600, haul))
  assert.equal(first.best, true)
  assert.deepEqual(
    first.beaten.map(c => c.who),
    ['Pim', 'Bell'],
  )
  assert.equal(readRecord(save).room.length, 3)
  const worse = fileRun(save, run(100, []))
  assert.equal(worse.best, false)
  assert.equal(worse.beaten.length, 0)
  assert.equal(board(worse.record, worse.n).length, CREW_SCORES.length + 2)
})

test('the room never holds more than its shelves, and special things stay', () => {
  const save = memory()
  fileRun(save, run(10, [pack('g', 'gold', 99, 'golden')]))
  for (let i = 0; i < 20; i++)
    fileRun(
      save,
      run(
        10,
        ['a', 'b', 'c', 'd', 'e', 'f'].map(k => pack(k + i, k + i, 1)),
      ),
    )
  const room = readRecord(save).room
  assert.equal(room.length, 48)
  assert.ok(room.some(q => q.special === 'golden'))
})

test('the same pack won again counts up instead of standing twice', () => {
  const save = memory()
  fileRun(save, run(10, [pack('a', 'x', 2)]))
  fileRun(save, run(10, [pack('b', 'x', 2)]))
  assert.deepEqual(
    readRecord(save).room.map(q => q.times),
    [2],
  )
})

test('moving a thing onto another swaps their places', () => {
  const save = memory()
  fileRun(save, run(10, [pack('a', 'x', 2), pack('b', 'y', 1)]))
  const [a, b] = readRecord(save).room
  moveThing(save, a.id, 3)
  moveThing(save, b.id, 7)
  moveThing(save, a.id, 7)
  const now = readRecord(save).room
  assert.deepEqual(
    now.map(q => q.slot),
    [7, 3],
  )
})

test('each gift from a guest is unpacked once', () => {
  const id = GIFTS[0].id,
    save = memory({number: 2, day: 1, gifts: [id, id, 'no such thing']})
  unpackGifts(save)
  unpackGifts(save)
  assert.equal(readRecord(save).room.length, 1)
})

test("Friday's spree is filed under Friday, though the calendar already shows the next Monday", () => {
  const filed = week => fileRun(memory(week), run(10, [])).record.runs[0].when
  assert.equal(filed({number: 2, day: 0}), 'Friday, week 1 · run 1')
  assert.equal(filed({number: 2, day: 2}), 'Wednesday, week 2 · run 1')
  assert.equal(filed({number: 1, day: 0}), 'Monday, week 1 · run 1')
})
