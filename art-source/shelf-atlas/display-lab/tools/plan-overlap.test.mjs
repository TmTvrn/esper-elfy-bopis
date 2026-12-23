// Row M04: private floor overlaps and camera stops against their recorded baselines.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import {
  DOOR_REACH, OVERLAP_BASELINE, SIGHT_MIN, STOP_BASELINE,
  doorReach, firstHit, gate, overlapPairs, privacyDoors,
} from './plan-overlap.mjs'
import { buildFloor } from '../floor/plan.js'

const url = new URL('../../../../archive/gray-store/node_modules/three/build/three.module.js', import.meta.url).href
const hook = registerHooks({ resolve: (id, ctx, next) => id === 'three' ? { url, shortCircuit: true } : next(id, ctx) })
const { addPrivacy } = await import('../floor/privacy.js')
hook.deregister()

const plan = buildFloor()
const result = gate(plan)

test('no overlap outside the recorded baseline, and no stale baseline entries', () => {
  assert.deepEqual(result.newPairs.map(p => p.key), [], 'new overlap: fix it or record it with a reason')
  assert.deepEqual(result.gonePairs, [], 'fixed overlap: delete its OVERLAP_BASELINE entry')
  assert.equal(Object.keys(OVERLAP_BASELINE).length, 38)
  for (const k of ['Bubbleform / Wand bin', 'Sky Forge / Summit Line', 'Metal & Moss / Tiny Titans', 'Cloud Choir / Thimblewood'])
    assert.ok(k in OVERLAP_BASELINE, k)
})

test('every camera stop is outside solids, reachable with closed privacy doors, clear of them and has a view', () => {
  assert.deepEqual(result.newStops.map(result.keyOf), [], 'new stop problem: fix the stop')
  assert.deepEqual(result.goneStops, [], 'fixed stop: delete its STOP_BASELINE entry (M09 removes the bug #36 pair)')
  // Bug #36 stays an expected failure until M09 moves the two camera stops and deletes these entries.
  for (const [k, why] of Object.entries(STOP_BASELINE)) assert.match(why, /^(M09|M04-baseline):/, k)
  assert.ok(result.stops.length < 10)
})

test('the door reach matches privacy.js: doors stay shut at 1.10 m and open just inside it', () => {
  const frames = []
  const update = addPrivacy({ add: f => frames.push(f) })
  const doors = privacyDoors()
  assert.equal(doors.length, frames.length)
  const [frame] = frames, door = doors[0]
  const leaf = () => Math.abs(frame.children[1].position.x)
  update({ x: door.x, y: 0, z: door.z + DOOR_REACH })
  assert.ok(leaf() < 1e-9, `leaf moved ${leaf()} m`)
  assert.ok(Math.abs(doorReach({ x: door.x, z: door.z + DOOR_REACH }, door) - DOOR_REACH) < 1e-9)
  update({ x: door.x, y: 0, z: door.z + DOOR_REACH - 0.06 })
  assert.ok(leaf() > 1e-3)
  assert.ok(door.solid.maxX - door.solid.minX > 1.5, 'closed leaves span the doorway')
})

test('the checks catch injected faults', () => {
  const solids = plan.world.solids
  const base = solids.find(s => s.area === 'Wonder Wheel')
  const extra = { ...base, area: 'Injected crate', maxX: base.minX + 0.5 }
  assert.ok(overlapPairs([...solids, extra]).some(p => p.key === 'Injected crate / Wonder Wheel'))
  const wall = { area: 'Wall', minX: 1, maxX: 2, minY: 0, maxY: 3, minZ: -1, maxZ: 1 }
  const hit = firstHit({ x: 0.7, y: 1.6, z: 0 }, { x: 1, y: 0, z: 0 }, [wall])
  assert.ok(Math.abs(hit.distance - 0.3) < 1e-9 && hit.distance < SIGHT_MIN)
  assert.equal(firstHit({ x: 0.7, y: 1.6, z: 0 }, { x: -1, y: 0, z: 0 }, [wall]).distance, Infinity)
})
