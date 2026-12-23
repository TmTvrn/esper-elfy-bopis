import {test} from 'node:test'
import assert from 'node:assert/strict'
import {LESSONS, createLessons} from '../lessons.mjs'
import {ACTIONS} from '../bindings.mjs'

const facts = more => ({clocked: true, offers: 0, orders: 0, near: 99, far: 0, ...more})
const run = (l, s, seconds) => {
  for (let t = 0; t < seconds; t += 0.2) l.update(s, 0.2)
}

test('every lesson is one short sentence and one real key', () => {
  for (const l of LESSONS) {
    assert.ok(ACTIONS[l.action], l.id)
    assert.ok(l.text.length < 50 && l.text.split(/[.!?](\s|$)/).filter(x => x?.trim()).length === 1, l.text)
    assert.ok(!/—/.test(l.say + l.text), l.id)
  }
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length)
})
test('a lesson comes when needed, goes when done, and is remembered', () => {
  const shown = []
  let saved = []
  const l = createLessons({keep: ids => (saved = ids), show: x => shown.push(x?.id ?? null)})
  run(l, facts({offers: 1}), 1)
  assert.equal(l.current.id, 'order')
  l.event({}, {kind: 'taken'})
  run(l, facts({orders: 1}), 3)
  assert.ok(saved.includes('order'))
  assert.equal(l.current.id, 'cart')
  run(l, facts({orders: 1, held: true}), 2)
  assert.ok(saved.includes('cart'))
  const again = createLessons({learned: saved})
  run(again, facts({offers: 1}), 1)
  assert.equal(again.current, null)
})
test('what somebody does unasked is never taught', () => {
  const l = createLessons()
  l.event({}, {kind: 'ping'})
  assert.ok(l.knows('ping'))
})
test('a card whose moment has passed is put away and offered again', () => {
  const l = createLessons()
  run(l, facts({held: true, orders: 1, near: 20}), 1)
  assert.equal(l.current.id, 'kick')
  run(l, facts({held: false, orders: 0}), 5)
  assert.equal(l.current, null)
  assert.ok(!l.knows('kick'))
})
test('the returning player sees none of it', () => {
  const l = createLessons({learned: LESSONS.map(x => x.id)})
  run(l, facts({offers: 2, hand: true, coming: true}), 3)
  assert.equal(l.current, null)
  assert.ok(l.finished)
})
test('a tip gives way to real work, and nothing nags', () => {
  const shown = [],
    l = createLessons({show: x => x && shown.push(x.id)})
  const riding = facts({orders: 1, held: true, riding: true, turning: true})
  run(l, riding, 1)
  assert.equal(l.current.id, 'drift')
  run(l, {...riding, open: true, near: 1}, 1)
  assert.equal(l.current.id, 'take')
  for (let i = 0; i < 40; i++) run(l, i % 2 ? riding : facts({}), 10)
  assert.ok(shown.filter(id => id === 'drift').length <= 3, shown.join(' '))
})
