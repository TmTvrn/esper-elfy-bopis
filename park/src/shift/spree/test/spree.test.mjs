// The spree as rules, on the real packs: it runs without a page, gives the same run twice, and pays for skill.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spree, W} from './load.mjs'
import {createSpreeBot, playSpree} from '../bot.mjs'
import {SPREE} from '../plan.mjs'

const gate = {l: '0', x: 0, z: 6, yaw: 0},
  DT = 1 / 60
const play = (seed, skill) => {
  const s = spree({seed, gate})
  return playSpree(s, createSpreeBot(s, skill))
}
const start = o => {
  const s = spree({gate, ...o})
  while (s.state === 'ready') s.step(DT, {})
  return s
}

test('the same seed gives the same run', () => {
  const a = play(3, 'rookie'),
    b = play(3, 'rookie')
  assert.equal(a.score, b.score)
  assert.deepEqual(
    a.haul.map(q => q.id),
    b.haul.map(q => q.id),
  )
})
test('a first run brings something home, a great one far more', () => {
  const mean = skill => [1, 2, 3, 4].reduce((a, seed) => a + play(seed, skill).score, 0) / 4
  const rookie = mean('rookie'),
    ace = mean('ace')
  assert.ok(rookie > 150 && rookie < 700, `rookie ${rookie}`)
  assert.ok(ace > rookie * 2, `ace ${ace} against rookie ${rookie}`)
})
test('what is on the cart at the horn is lost away from the gate, and kept at it', () => {
  for (const [z, home] of [[14, false], [6, true]]) {
    const s = start({seed: 1})
    s.pile.add({id: 'x', key: 'k', value: 10, liters: 5})
    Object.assign(s.me, {z})
    s.out = false
    s.left = 0.01
    s.step(DT, {yaw: 0})
    assert.equal(s.home, home)
    assert.equal(s.total, home ? 10 : 0)
    assert.equal(s.lost.length, home ? 0 : 1)
  }
})
test('the seconds earned in the week are added, up to a limit', () => {
  assert.equal(spree({gate, earned: 12}).left, SPREE.time + 12)
  assert.equal(spree({gate, earned: 500}).left, SPREE.time + SPREE.bonusMax)
})
test('the pile never goes over the top, and a crash sheds it', () => {
  const s = start({seed: 1})
  for (let i = 0; i < 100; i++) if (s.pile.fits({liters: 11})) s.pile.add({id: 'p' + i, key: 'k', value: 1, liters: 11})
  assert.ok(s.pile.liters <= SPREE.cart.max)
  const before = s.pile.items.length
  s.t = 5
  s.hit({what: 'wall', speed: 8, l: '0', x: 0, z: 6})
  assert.ok(s.pile.items.length < before)
  assert.equal(s.dropped.length, before - s.pile.items.length)
})
test('the hidden and giant things are somewhere the floor reaches', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const {golden, giant, list} = spree({seed, gate}).bonus
    assert.ok(golden && giant && list.length === SPREE.list.count, `seed ${seed}`)
    assert.ok(W.nav[giant.l].stand(giant.x, giant.z, 0.5))
  }
})

test('a spree is never taken for the morning, so nobody calls the roll during one', () => {
  const s = spree()
  for (let i = 0; i < 600; i++) s.step(1 / 60, {x: 0, z: 0, yaw: s.me.yaw, pitch: 0})
  assert.equal(s.phaseId, 'spree')
  assert.ok(!s.events.some(e => e.kind === 'clockIn'))
})
