import test from 'node:test'
import assert from 'node:assert/strict'
import {createCar, stepCar, spring} from '../car-motion.mjs'

const run = (cars, seconds, people = []) => {
  let nearest = Infinity
  for (let i = 0; i < seconds * 60; i++) {
    for (const c of cars) stepCar(c, 1 / 60, cars, people)
    for (const a of cars)
      for (const b of cars)
        if (a.id < b.id && a.stage !== 'gone' && b.stage !== 'gone') nearest = Math.min(nearest, Math.hypot(a.x - b.x, a.z - b.z))
  }
  return nearest
}

test('a car noses into its bay, settles, backs out and is gone', () => {
  const c = createCar({x: -77.5, z: 10})
  run([c], 14)
  assert.equal(c.stage, 'parked')
  assert.ok(Math.hypot(c.x + 77.5, c.z - 10) < 0.05)
  assert.ok(Math.abs(c.heading - Math.PI / 2) < 0.15, 'nose to the east')
  assert.ok(Math.abs(c.pitch.x) < 0.01, 'the body has settled')
  c.leave(-1)
  run([c], 25)
  assert.equal(c.stage, 'gone')
})

test('cars that come together do not drive through each other, and all of them get in', () => {
  const cars = [2, 6, 10, 14].map((z, i) => createCar({x: -77.5, z, id: i}))
  cars.forEach((c, i) => (c.s = -i * 7))
  const nearest = run(cars, 40)
  assert.ok(cars.every(c => c.stage === 'parked'))
  assert.ok(nearest > 2, `nearest ${nearest}`)
})

test('a car waits for somebody standing in its way', () => {
  const c = createCar({x: -77.5, z: 10})
  run([c], 14, [{x: -84.6, z: 24}])
  assert.equal(c.stage, 'in')
  assert.ok(c.z > 25 && c.speed < 0.05)
  run([c], 14)
  assert.equal(c.stage, 'parked')
})

test('a long frame does not throw the body off its springs', () => {
  const s = spring(130, 7)
  s.v = 0.25
  for (let i = 0; i < 40; i++) s.step(0, 0.5)
  assert.ok(Math.abs(s.x) < 0.05)
})

test('a frame of no length leaves the body in one piece', () => {
  const car = createCar({x: -77.5, z: 6})
  for (const dt of [0, 1 / 60, 0, 1 / 60]) stepCar(car, dt)
  for (const k of ['pitch', 'roll', 'heave', 'slide']) assert.ok(Number.isFinite(car[k].x), k)
})
