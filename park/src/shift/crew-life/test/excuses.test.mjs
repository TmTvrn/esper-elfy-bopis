import test from 'node:test'
import assert from 'node:assert/strict'
import {threeExcuses, makeExcuse, reactionTo} from '../excuses.mjs'
import {EXCUSE, BILL_NOTES, TALK, WRITE_UP} from '../lines-office.mjs'
import {makeRng} from '../../../../../game/src/core/rng.js'

test('three excuses always offer a good one, a middling one and a bad one', () => {
  for (let seed = 1; seed < 300; seed++) {
    const d = threeExcuses(makeRng(seed))
      .map(e => e.delta)
      .sort((a, b) => a - b)
    assert.ok(d[0] < 0.82 && d[1] >= 0.82 && d[1] <= 1.12 && d[2] > 1.12, `seed ${seed}: ${d}`)
  }
})

test('the same seed gives the same excuses, and there are dozens', () => {
  assert.deepEqual(threeExcuses(makeRng(7)), threeExcuses(makeRng(7)))
  const rng = makeRng(3),
    all = new Set(Array.from({length: 500}, () => makeExcuse(rng).text))
  assert.ok(all.size > 200)
  assert.ok(EXCUSE.open.length * EXCUSE.cause.length * EXCUSE.close.length > 400)
})

test('every bill has a face and words for it, and no line has an em dash', () => {
  for (const delta of [0.45, 0.8, 1, 1.3, 1.75]) assert.ok(reactionTo(delta, makeRng(1)).line)
  assert.ok(Object.values(BILL_NOTES).every(l => l.length))
  assert.equal(WRITE_UP.length, 5)
  assert.ok(!JSON.stringify([EXCUSE, TALK, WRITE_UP, BILL_NOTES]).includes('—'))
})
