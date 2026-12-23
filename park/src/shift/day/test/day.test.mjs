// The two promises a day makes, checked in seconds:  npm --prefix park test
import test from 'node:test'
import assert from 'node:assert/strict'
import {world} from '../../sim/test/load.mjs'
import {DayBot, playDay} from '../bot.mjs'
import {Day} from '../day.mjs'
import {openSave} from '../save.mjs'

const W = world()
W.routes.keep = 60
const drawer = () => {
  const notes = {}
  return {notes, getItem: k => notes[k] ?? null, setItem: (k, v) => void (notes[k] = v)}
}
const start = storage => new Day(W, {seed: 3, save: openSave(storage)})
const finish = (d, storage) => {
  const s = playDay(d, 'ordinary')
  assert.ok(d.done && s.handed > 8, `${s.handed} handed over`)
  d.ledger.check() // no unit lost
  assert.equal(openSave(storage).week.day, 1)
}

test('a whole day can be played to its end, and it counts for the week', () => {
  const storage = drawer()
  finish(start(storage), storage)
})

test('a day survives closing the page, and a week survives a damaged save', () => {
  const storage = drawer(),
    left = start(storage),
    bot = new DayBot(left)
  while (left.phaseId !== 'rush') left.step(1 / 60, bot.input(1 / 60))
  const d = start(storage),
    has = d => [d.phaseId, d.orders.length, d.cart.totes.map(o => o?.no), Math.round(d.smile), d.stats]
  assert.deepEqual(has(d), has(left))
  finish(d, storage)

  openSave(storage).keepBest('friday', 90)
  storage.notes['park.day'] = storage.notes['park.day'].slice(0, -5)
  assert.equal(openSave(storage).week.day, 1)
  assert.ok(storage.notes['park.day.damaged'])
})
