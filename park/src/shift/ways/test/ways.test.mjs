// node --test park/src/shift/ways/test/
import test from 'node:test'
import assert from 'node:assert/strict'
import {world, data} from '../../sim/test/load.mjs'
import {Day} from '../../day/day.mjs'
import {rideLines} from '../plain.mjs'
import {DOORS, lockDoors, lockedWords} from '../doors.mjs'
import {openTube} from '../tube.mjs'
import {openDock} from '../dock.mjs'
import {openDiscoveries, BOARDS} from '../discoveries.mjs'

const W = world(),
  lines = rideLines(data().layout, W),
  open = () => W.grids['0'].open.join('')
/** A day of its own, clocked in, with the keys and tools named. */
const day = (keys = [], tools = []) => {
  const d = new Day(W, {seed: 3, weekday: 0})
  d.clockIn()
  d.agenda = []
  d.keys = new Set(keys)
  d.tools = new Set(tools)
  d.spots = []
  return d
}
const cartTrip = () => {
  const b = W.of('bench')[0],
    r = W.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, true)
  return W.addresses.map(a => W.routes.cost(W.routes.level(r, a.l, true), a.l, a.stand))
}

test('a door with no key is shut, costs a longer way round, and opens again afterwards', () => {
  const before = open(),
    short = cartTrip(),
    locks = lockDoors(W, new Set()),
    long = cartTrip()
  assert.equal(locks.locked.size, DOORS.length)
  assert.ok(
    long.every(d => d < Infinity),
    'every shelf can still be reached',
  )
  assert.ok(long.filter((d, i) => d > short[i] + 10).length > 30, 'the doors are worth a key')
  locks.close()
  assert.equal(open(), before)
  assert.deepEqual(cartTrip(), short)
})
test('a key leaves its doors alone', () => {
  const locks = lockDoors(W, new Set(['crew', 'under']))
  assert.equal(locks.locked.size, 0)
  locks.close()
  assert.match(lockedWords('crew').text, /crew key comes after Monday/i)
})
test('the tube has stations in three lands or more, and E there sends what you hold', () => {
  const d = day([], ['tube']),
    tube = openTube(d, lines)
  assert.ok(tube.stations.filter(s => s.id !== 'bench').length >= 3)
  assert.ok(tube.stations.some(s => s.id === 'bench'))
  const send = d.spots.find(s => s.verb === 'Send it')
  let sent = 0
  d.tube = () => (sent++, {ok: true})
  assert.ok(!send.when(d), 'empty hands')
  d.hand = {type: 'item', key: W.addresses[0].key}
  assert.ok(send.when(d))
  send.use(d)
  assert.equal(sent, 1)
  tube.close()
})
test('a scooter is taken and brought back, and only by those who have earned it', () => {
  const stranger = day(),
    none = openDock(stranger, lines)
  stranger.spots.find(s => s.verb === 'Locked').use(stranger)
  assert.equal(stranger.vehicle, 'foot')
  none.close()
  const d = day([], ['scooter']),
    dock = openDock(d, lines),
    take = d.spots.find(s => s.verb === 'Take a scooter'),
    back = d.spots.find(s => s.verb === 'Dock it'),
    home = () => dock.places.filter(p => p.here).length
  Object.assign(d.me, {l: take.l, x: take.x, z: take.z})
  take.use(d)
  assert.equal(d.vehicle, 'scooter')
  assert.equal(home(), 2)
  assert.ok(back.when(d))
  back.use(d)
  assert.equal(d.vehicle, 'foot')
  assert.equal(home(), 3)
  take.use(d)
  d.act('dismount') // somewhere else
  for (let i = 0; i < 30; i++) dock.tick(1)
  assert.equal(home(), 3, 'it finds its own way home')
  dock.close()
})
test('every board finds a place, and the arrow too', () => {
  const d = day(),
    found = openDiscoveries(d, lines)
  assert.equal(found.boards.length, BOARDS.length)
  assert.ok(found.arrow)
  found.close()
})
