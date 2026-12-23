// node --test park/src/shift/day/test/
import test from 'node:test'
import assert from 'node:assert/strict'
import {world} from '../../sim/test/load.mjs'
import {Day} from '../day.mjs'
import {playDay} from '../bot.mjs'
import {openSave} from '../save.mjs'
import {weekAfter} from '../week.mjs'

const W = world(),
  DT = 1 / 60
W.routes.keep = 60
const day = options => new Day(W, {seed: 3, ...options})
/** A day at work with nobody asking for anything. */
const quiet = options => {
  const d = day({weekday: 0, ...options})
  d.clockIn()
  d.agenda = []
  d.events.length = 0
  return d
}
/** Stand before a shelf and look at it. */
const before = (d, a) => {
  Object.assign(d.me, {l: a.l, x: a.stand[0], z: a.stand[1], vx: 0, vz: 0, yaw: Math.atan2(a.x - a.stand[0], a.z - a.stand[1])})
  d.me.pitch = Math.atan2(a.y - d.options.eye, Math.hypot(a.x - d.me.x, a.z - d.me.z))
  Object.assign(d.cart, {l: a.l, x: d.me.x, z: d.me.z, held: true})
}
const wait = (d, secs) => {
  for (let i = 0; i < secs * 60; i++) d.step(DT)
}
const kinds = d => d.events.splice(0).map(e => e.kind)

let monday = null // played once, used by three checks

test('every day of the week can be played to its end, and no unit is lost', () => {
  for (let weekday = 0; weekday < 5; weekday++) {
    const d = day({weekday}),
      s = playDay(d, 'ordinary')
    monday ??= s
    assert.ok(d.done, d.plan.name)
    assert.ok(s.handed > 8, `${d.plan.name}: ${s.handed} handed over`)
    d.ledger.check()
    const held = [...d.ledger.rows.values()].reduce((n, r) => n + r.held, 0)
    assert.equal(held, 0, `${d.plan.name}: ${held} still in somebody's hands`)
  }
})
test('the same seed and the same hands make the same day', () => {
  assert.deepEqual(playDay(day({weekday: 0}), 'ordinary'), monday)
})
test('E takes a pack, a second E puts it in the lit tote, and the wrong one comes out at the window', () => {
  const d = quiet(),
    a = W.addresses.find(a => d.ledger.shelf(a.key) > 1 && d.offers.length === 0 && a.temp === 'ambient' && a.size[0] < 300 && a.l === '1'),
    other = W.addresses.find(
      b => b !== a && b.l === a.l && d.ledger.shelf(b.key) > 0 && Math.hypot(a.x - b.x, a.z - b.z) < 2 && b.size[0] < 300,
    )
  const o = d.make([a])
  Object.assign(o, {state: 'offered', until: 99, due: 200, comes: 220})
  d.offers.push(o)
  d.act('offer', o.no)
  before(d, other)
  d.step(DT)
  assert.equal(d.here().verb, 'Take')
  d.act('use')
  wait(d, 0.7)
  assert.equal(d.view().hand.right, null, 'nobody says so before it is scanned')
  d.act('use')
  assert.equal(o.lines[0].got, 1, 'the cuff believes it')
  assert.deepEqual(
    d.judge(o).map(w => w.why),
    ['wrong'],
  )
})
test('a scan tells the truth and lights the right tote', () => {
  const d = quiet(),
    a = W.addresses.find(a => d.ledger.shelf(a.key) > 1 && a.size[0] < 300 && a.temp === 'ambient')
  for (const list of [[W.addresses.find(b => b !== a)], [a]]) {
    const o = d.make(list)
    Object.assign(o, {state: 'offered', until: 99, due: 200, comes: 220})
    d.offers.push(o)
    d.act('offer', o.no)
  }
  before(d, a)
  d.act('use')
  wait(d, 0.7)
  assert.equal(d.lit, 0)
  d.act('scan')
  wait(d, 1)
  assert.equal(d.lit, 1)
  assert.equal(d.hand.right, true)
})
test('running into people costs score, friends and paper', () => {
  const d = quiet(),
    was = {smile: d.smile, mood: d.mood.pim}
  d.vehicle = 'scooter'
  d.hit({what: 'person', id: 'pim', l: '0', x: 0, z: 0, nx: 0, nz: 1, speed: 9})
  assert.ok(d.smile < was.smile && d.mood.pim < was.mood)
  assert.ok(kinds(d).includes('incident'))
  const s = d.summary()
  assert.equal(s.writeUp.step, 1)
  assert.equal(quiet({relaxed: true}).count().writeUp, null)
})
test('the week goes on, and being let go starts a new one', () => {
  const save = openSave(null),
    d = new Day(W, {seed: 3, save})
  d.clockIn()
  d.closeUp()
  assert.deepEqual([d.phaseId, d.done, d.here().verb], ['office', false, 'Clock out'])
  d.act('clockOut')
  assert.ok(d.done)
  assert.equal(save.week.day, 1)
  assert.ok(save.week.keys.includes('crew'))
  const next = weekAfter({...save.week, writeUps: 3}, {...d.summary(), weekday: 1, letGo: true})
  assert.deepEqual([next.day, next.writeUps, next.number], [0, 0, 2])
})
test('Monday begins with the order made for learning', () => {
  const d = day({weekday: 0})
  d.clockIn()
  wait(d, 5)
  assert.deepEqual(
    d.offers[0].lines.map(l => l.key),
    d.plan.first,
  )
})
// Careful and ordinary lie close together and swap places from seed to seed; carelessness never does.
test('carelessness costs a day, and an ordinary Monday is a decent one', () => {
  const [careful, careless] = ['careful', 'careless'].map(skill => playDay(day({weekday: 0}), skill).score),
    ordinary = monday.score,
    all = `careful ${careful}, ordinary ${ordinary}, careless ${careless}`
  assert.ok(Math.min(careful, ordinary) > careless + 30, all)
  assert.ok(ordinary > 50 && ordinary < 95, all)
})
test('on a break things cost nothing, people still do', () => {
  const d = quiet(),
    at = {l: '0', x: 0, z: 0, nx: 0, nz: 1, speed: 9}
  d.playing = true
  d.hit({what: 'wall', id: 'a', ...at})
  assert.equal(d.bills.length, 0)
  d.hit({what: 'person', id: 'pim', ...at})
  assert.deepEqual(
    d.bills.map(b => b.what),
    ['person'],
  )
})
