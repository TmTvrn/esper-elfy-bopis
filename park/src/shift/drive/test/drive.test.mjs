// What the driving promises: nothing passes a wall or sticks, a drift pays, a line pays more, and one hit is told once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {makeRng} from '../../../../../game/src/core/rng.js'
import {world as parkWorld} from '../../sim/test/load.mjs'
import {createDriver} from '../index.mjs'
import {createHall, newcomer, LINES} from '../hall.mjs'

const STEP = 1 / 60
function drive({
  start = [5, 5, 0],
  seconds,
  input,
  vehicle = 'cart',
  load = 0,
  world = createHall([]),
  lines = null,
  bodies,
  solids,
  damage,
}) {
  const me = newcomer(...start),
    driver = createDriver(world),
    out = {me, contacts: [], news: [], fastest: 0}
  for (let i = 0; i < seconds * 60; i++) {
    const c = driver.step(me, {yaw: me.yaw, ...input(i / 60, me)}, STEP, {vehicle, load, lines, bodies, solids, damage})
    out.contacts.push(...c)
    out.news.push(...driver.news())
    out.fastest = Math.max(out.fastest, me.ride.speed)
  }
  return out
}
const flat = {z: 1, run: true}

test('Shift kicks the cart off, and braking steps off again', () => {
  const {me, fastest} = drive({seconds: 4, input: t => (t < 2 ? flat : t < 2.7 ? {z: -1} : {})})
  assert.ok(fastest > 7)
  assert.equal(me.ride.on, false)
  assert.ok(Math.hypot(me.vx, me.vz) < 0.1)
})

test('a drift gives a boost when it is let go, and more on a line', () => {
  const plain = drive({start: [20, 8, 0], seconds: 3.2, input: t => ({...flat, x: t > 1.1 ? 0.7 : 0, drift: t > 1.2 && t < 2.6})})
  assert.deepEqual(plain.news.find(e => e[0] === 'boost')?.[1], {power: 1 / 3})
  assert.ok(plain.fastest > 10.5)
  const path = Array.from({length: 40}, (_, i) => [30 - 7 * Math.cos(i / 13), 20 + 7 * Math.sin(i / 13)])
  const line = drive({
    start: [23, 20, 0],
    seconds: 2.6,
    lines: [{id: 'a', l: '0', kind: 'brass', path}],
    input: t => ({...flat, x: t > 0.2 ? 0.5 : 0, drift: t > 0.4 && t < 2.2}),
  })
  assert.ok(line.news.find(e => e[0] === 'boost')?.[1].power > 0.5)
})

test('a wall stops the cart and is told once; along a wall it slides', () => {
  const on = drive({start: [30, 34, 0], seconds: 3, input: () => flat})
  assert.equal(on.contacts.length, 1)
  assert.ok(on.contacts[0].speed > 5 && on.contacts[0].nz < -0.95)
  const along = drive({start: [5, 40, 1.35], seconds: 2.5, input: () => flat})
  assert.ok(along.me.x > 18, 'kept going along the wall')
  assert.ok(along.me.ride.speed > 7)
})

test('a door as wide as a person lets a cart through', () => {
  const world = createHall([[0, 20, 29.5, 0.3], [30.4, 20, 34, 0.3]])
  for (const x of [29.75, 29.95, 30.15]) assert.ok(drive({start: [x, 10, 0], seconds: 4, input: () => flat, world}).me.z > 25, 'from ' + x)
})

test('people are hit once; what tips throws you back a step, and then lets you through', () => {
  const bodies = () => [{id: 'guest', x: 30, z: 20, r: 0.25, vx: 0, vz: 0}]
  const {contacts} = drive({start: [30, 10, 0], seconds: 2.4, input: () => flat, bodies})
  assert.equal(contacts.length, 1)
  assert.equal(contacts[0].what, 'person')
  const world = createHall([[29, 20, 2, 0.6]])
  world.breakables = [{id: 'rack', what: 'shelf', l: '0', x: 30, z: 20.3, w: 2, d: 0.6, h: 2, turn: 0, tips: 4}]
  const me = newcomer(30, 12, 0),
    driver = createDriver(world)
  for (let i = 0; i < 220; i++)
    for (const c of driver.step(me, {...flat, yaw: me.yaw}, STEP, {vehicle: 'cart'})) if (c.id === 'rack') world.breakables[0].down = true
  assert.ok(world.breakables[0].down)
  assert.ok(me.z > 23)
})

const park = parkWorld()
test('a parked car is solid for feet and for every vehicle, and a moving one pushes you ahead of it', () => {
  const car = {id: 'car1', what: 'car', x: 30, z: 20, hx: 1, hz: 2, yaw: 0.6, vx: 0, vz: 0}
  const inside = ({x, z}, m = 0) => {
    const s = Math.sin(car.yaw),
      c = Math.cos(car.yaw)
    return Math.abs((x - car.x) * c - (z - car.z) * s) < car.hx + m && Math.abs((x - car.x) * s + (z - car.z) * c) < car.hz + m
  }
  for (const vehicle of ['foot', 'cart', 'scooter', 'board', 'radbug'])
    for (const from of [-2, -0.5, 0.3, 1.8]) {
      let touched = 0,
        worst = false
      const box = {...car, touched: () => touched++}
      const {contacts} = drive({
        start: [30 + from, 11, 0],
        seconds: 5,
        vehicle,
        solids: () => [box],
        input: (t, me) => ((worst ||= inside(me)), {...flat, x: t > 3 ? 0.5 : 0}),
      })
      assert.ok(!worst, vehicle + ' ends up in the car')
      const told = contacts.filter(c => c.what === 'car').length // the far wall of the hall is another matter
      assert.ok(told < 6 && told === touched, vehicle + ' ' + told)
      if (!from || from === 0.3) assert.ok(touched, vehicle)
    }
  const rolling = {id: 'car2', what: 'car', x: 30, z: 10, hx: 1, hz: 2, yaw: 0, vx: 0, vz: 3}
  const {me, contacts} = drive({
    start: [30.2, 16, 0],
    seconds: 4,
    vehicle: 'foot',
    solids: () => [rolling],
    input: () => ((rolling.z += 3 / 60), {}),
  })
  assert.ok(me.z > rolling.z + 2.1, 'pushed along')
  assert.ok(contacts.length && contacts[0].speed > 2)
})
test('a wild rider in the park is never inside a wall, never stuck, and does the same thing twice', () => {
  const run = (vehicle, seed) => {
    const rng = makeRng(seed),
      levels = Object.keys(park.grids),
      driver = createDriver(park),
      l = levels[seed % levels.length],
      spots = park.addresses.filter(a => a.l === l),
      s = spots.length ? spots[rng.int(0, spots.length - 1)].stand : park.of('start')[0].stand,
      me = {...newcomer(s[0], s[1], rng.next() * 6), l: spots.length ? l : '0'}
    let input = {},
      still = 0
    for (let i = 0; i < 60 * 90; i++) {
      if (i % 25 === 0) {
        // mostly forward; when it stands at a wall it backs up and looks elsewhere, as a player would
        const back = still > 1
        input = {z: back ? -1 : 1, x: rng.next() < 0.4 ? 0 : rng.next() * 2 - 1, run: !back, drift: rng.next() < 0.4}
        if (back) me.yaw += rng.next() * 4 - 2
      }
      const {x, z, ramp: was} = me
      driver.step(me, {...input, yaw: me.yaw}, STEP, {vehicle, load: rng.next() < 0.5 ? 0 : 1})
      assert.ok(Math.abs(me.ride.speed) < 18, `${vehicle} ${seed} ${i}: ${JSON.stringify(me)}`)
      still = Math.hypot(me.x - x, me.z - z) < 0.004 ? still + STEP : 0
      assert.ok(still < 6, `${vehicle} ${seed}: stuck at ${me.l} ${me.x.toFixed(2)}, ${me.z.toFixed(2)}`)
      if (!me.ramp) assert.ok(park.grids[me.l].free(me.x, me.z), `${vehicle} ${seed}: in a wall at ${me.l} ${me.x}, ${me.z}`)
      assert.ok(
        was || me.ramp || Math.hypot(me.x - x, me.z - z) < 0.5,
        `${vehicle} ${seed}: leapt ${Math.hypot(me.x - x, me.z - z)} at ${me.l} ${me.x}, ${me.z}`,
      )
    }
    return [me.l, me.x, me.z, me.yaw, me.walked]
  }
  const far = []
  for (const vehicle of ['cart', 'scooter', 'board', 'radbug'])
    for (let seed = 1; seed <= 6; seed++) {
      const end = run(vehicle, seed)
      far.push(end.at(-1))
      if (seed === 1) assert.deepEqual(end, run(vehicle, seed))
    }
  assert.ok(far.reduce((a, b) => a + b, 0) / far.length > 150, 'gets about: ' + far.map(Math.round))
})

test('the spring ramp can be ridden from the top to the bottom', () => {
  const top = park.landings.at(-1),
    me = {...newcomer(top.x + Math.cos(top.a) * 1.4, top.z + Math.sin(top.a) * 1.4), l: top.l},
    driver = createDriver(park),
    seen = new Set()
  me.yaw = Math.atan2(top.x - me.x, top.z - me.z)
  for (let i = 0; i < 60 * 30; i++) {
    const a = Math.atan2(me.z - park.eye.z, me.x - park.eye.x)
    if (me.ramp) seen.add(Math.floor(me.ramp.s / 5))
    else if (seen.size) break
    // on the ramp nobody steers: it leads you round by itself
    if (!me.ramp) me.yaw = Math.atan2(-Math.cos(a), -Math.sin(a))
    driver.step(me, {z: 1, run: true, x: me.ramp && me.ramp.s > top.s - 1.5 ? 1 : 0, yaw: me.yaw}, STEP, {vehicle: 'cart'})
  }
  assert.equal(me.ramp, null)
  assert.notEqual(me.l, top.l)
})
