// What the display in play says: the place first, long words longer, and time that is left in its own tone.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {promptWords} from '../prompt-words.mjs'
import {createReasons} from '../score-reasons.mjs'

test('a change of the score tells its own reason, never an older one', () => {
  const r = createReasons()
  r.add({by: 0.2, why: 'Very'})
  r.add({by: -3, why: 'A guest drove off'})
  r.add({by: -0.5, why: 'A knock'})
  assert.equal(r.take(-3), 'A guest drove off')
  assert.equal(r.take(2), '')
})

test('a prompt says where before what, and loses no word', () => {
  assert.deepEqual(promptWords({verb: 'Take', text: 'from shelf B 3'}), {spot: 'Shelf B 3', verb: 'Take', rest: ''})
  assert.deepEqual(promptWords({verb: 'Put it in', text: 'tote 2, Miri & Pock'}), {spot: 'Tote 2, Miri & Pock', verb: 'Put it in', rest: ''})
  assert.deepEqual(promptWords({verb: 'Take the bag', text: 'KLO, bay 6 is waiting'}), {spot: 'Bay 6', verb: 'Take the bag', rest: 'KLO is waiting'})
  // Whatever it does not know stays as it was.
  assert.deepEqual(promptWords({verb: 'Look', text: 'shelf B 3 is bare'}), {spot: '', verb: 'Look', rest: 'shelf B 3 is bare'})
  assert.deepEqual(promptWords({verb: 'Take a bag', text: 'from frozen'}), {spot: '', verb: 'Take a bag', rest: 'from frozen'})
  assert.deepEqual(promptWords({verb: 'Take the cart', text: ''}), {spot: '', verb: 'Take the cart', rest: ''})
})
