// node --test park/src/shift/play/test/
import test from 'node:test'
import assert from 'node:assert/strict'
import {makeRng} from '../../../../../game/src/core/rng.js'
import {world} from '../../sim/test/load.mjs'
import {walk} from '../../sim/walker.mjs'
import {rampY, rampAngle} from '../../sim/work-floor.mjs'
import {BOARD, TOP, boardGround, helpRamp} from '../board-line.mjs'
import {TimedRun, ghostAt, crossed} from '../timed-run.mjs'
import {MoonMarbles, CUPS} from '../moon-marbles.mjs'
import {WindUp, WIND, points} from '../wind-up.mjs'
import {SPOTS} from '../spots.mjs'
import {record, keepResult} from '../bests.mjs'
import {RADBUG_COURSE, TRACK, FIELD, LENGTH, BARRELS, along} from '../radbug-course.mjs'
import {Barrels} from '../barrels.mjs'
import {RUN} from '../tuning.mjs'

const W = world(),
  DT = 1 / 60
const middle = g => {
  if (g.s == null) return [g.x, g.z]
  const a = rampAngle(g.s)
  return [W.eye.x + g.r * Math.cos(a), W.eye.z + g.r * Math.sin(a)]
}

test('every gate and start on the floor stands where there is room', () => {
  for (const g of BOARD.gates.filter(g => g.s == null)) assert.ok(W.grids[g.l].free(g.x, g.z), `gate at ${g.x},${g.z}`)
  for (const s of SPOTS.filter(s => s.stand)) assert.ok(W.grids[s.l].free(s.x, s.z), s.id)
  assert.ok(Math.abs(rampY(TOP) - 6) < 1e-9)
  for (const r of BOARD.rails) for (const p of [r.a, r.b]) assert.ok(W.grids[r.l].free(...p), `rail at ${p}`)
})

test('a gate counts when it is ridden through, forwards and between its posts', () => {
  const g = {l: '0', x: 0, z: 0, yaw: 0, half: 1},
    at = (x, z) => ({l: '0', x, z, s: null})
  assert.ok(crossed(g, at(0, -0.1), at(0, 0.1)))
  assert.ok(!crossed(g, at(0, 0.1), at(0, -0.1)), 'backwards')
  assert.ok(!crossed(g, at(1.4, -0.1), at(1.4, 0.1)), 'outside')
})

test('the run counts down, takes gates in turn, charges for one passed by, and finishes', () => {
  const run = new TimedRun(BOARD),
    me = {...BOARD.start, y: 0, ramp: null}
  run.start(me)
  const said = []
  const put = p => {
    Object.assign(me, p)
    said.push(...run.step(me, DT))
  }
  for (let i = 0; i < RUN.count / DT + 2; i++) put({})
  assert.equal(run.state, 'riding')
  for (const [i, g] of BOARD.gates.entries()) {
    if (i === 2) continue
    const [x, z] = middle(g)
    if (g.s != null) {
      put({ramp: {s: g.s - 0.05, r: g.r}, x, z})
      put({ramp: {s: g.s + 0.05, r: g.r}, x, z})
    } else {
      const fx = Math.sin(g.yaw) * 0.05,
        fz = Math.cos(g.yaw) * 0.05
      put({ramp: null, l: g.l, x: x - fx, z: z - fz})
      put({x: x + fx, z: z + fz})
    }
  }
  assert.equal(run.state, 'done')
  assert.equal(said.filter(e => e.kind === 'missed').length, 1)
  assert.equal(run.penalty, RUN.missed)
  assert.ok(ghostAt(run.trail, 0.1))
  assert.equal(ghostAt(run.trail, 999), null)
})

test('the line can be ridden with the plain walker: floor, ramp and floor again', () => {
  const me = {...BOARD.start, y: 0, vx: 0, vz: 0, walked: 0, ramp: null, pitch: 0},
    run = new TimedRun(BOARD)
  run.start(me)
  // Ride the painted line, the way a tidy rider would, and steer up the ramp between its gates.
  const lines = {0: [...BOARD.lines[0]], 1: [...BOARD.lines[1]]}
  for (let n = 0; n < 60 * 200 && run.state !== 'done'; n++) {
    let yaw
    if (me.ramp) {
      const g = run.gate(),
        s = Math.min(g.s ?? TOP + 2, me.ramp.s + 3),
        a = rampAngle(s),
        r = g.r ?? 12.5
      yaw = Math.atan2(W.eye.x + r * Math.cos(a) - me.x, W.eye.z + r * Math.sin(a) - me.z)
    } else {
      const path = lines[me.l]
      while (path.length > 1 && Math.hypot(me.x - path[0][0], me.z - path[0][1]) < 0.7) path.shift()
      let [x, z] = path[0]
      yaw = Math.atan2(x - me.x, z - me.z)
    }
    me.yaw = yaw
    walk(W, me, {z: 1, run: true}, DT, false)
    helpRamp(W, me, run.next)
    run.step(me, DT)
  }
  assert.equal(run.state, 'done', `stuck before gate ${run.next} at ${me.l} ${me.x.toFixed(1)},${me.z.toFixed(1)}`)
  console.log(`# walked in ${run.time.toFixed(1)} s, ${run.penalty} s of penalties`)
  const k = BOARD.kickers[0]
  assert.ok(boardGround(k.l, k.x + Math.sin(k.yaw) * k.long, k.z + Math.cos(k.yaw) * k.long) > 0.4)
})

test('marbles: five drops end in cups, the same seed the same way', () => {
  const play = seed => {
    const g = new MoonMarbles(makeRng(seed))
    for (let i = 0; i < 60 * 80 && !g.done; i++) {
      if (!g.ball) g.drop()
      g.step(DT)
    }
    return g
  }
  const a = play(3)
  assert.ok(a.done)
  assert.equal(a.score, play(3).score)
  assert.ok(a.score >= 5 * Math.min(...CUPS))
})

test('wind-up: the mark can be hit, and too tight a spring goes off', () => {
  assert.equal(points(0), 100)
  assert.equal(points(1), 0)
  const g = new WindUp(makeRng(2))
  for (let i = 0; i < 3; i++) {
    const want = g.mark / g.toy.reach
    let held = true
    for (let n = 0; n < 60 * 30 && g.round === i && !g.done; n++) {
      if (g.tension >= want - DT / WIND.full) held = false
      g.step(DT, held && g.state !== 'walking' && g.state !== 'stopped')
    }
  }
  assert.ok(g.done)
  assert.ok(g.score > 270, String(g.score))
  const s = new WindUp(makeRng(2))
  const said = []
  for (let n = 0; n < 60 * 4; n++) said.push(...s.step(DT, true))
  assert.ok(said.some(e => e.kind === 'sproing'))
})

test('bests keep the better result and the stamp once earned', () => {
  const kept = {},
    day = {save: {get: k => kept[k], set: (k, v) => (kept[k] = v)}}
  assert.ok(keepResult(day, 'board', 50, {ghost: [1]}).isBest)
  assert.ok(!keepResult(day, 'board', 60, {stamp: true}).isBest)
  assert.equal(record(day, 'board').best, 50)
  assert.ok(record(day, 'board').stamp)
  assert.ok(keepResult(day, 'marbles', 90, {better: 'more'}).isBest)
  assert.equal(record(day, 'board').best, 50)
})

test('the Radbug loop stays inside its field, its start is behind the line, and two laps of it finish', () => {
  for (const p of TRACK) assert.ok(p.x > FIELD.x0 + 3 && p.x < FIELD.x1 - 3 && p.z > FIELD.z0 + 2 && p.z < FIELD.z1 - 1.5, `${p.x},${p.z}`)
  const run = new TimedRun(RADBUG_COURSE),
    me = {...RADBUG_COURSE.start, y: 0, ramp: null}
  run.start(me)
  let s = LENGTH - 2.5
  for (let n = 0; n < 60 * 120 && run.state !== 'done'; n++) {
    if (run.state === 'riding') Object.assign(me, along((s += 9 / 60)))
    run.step(me, 1 / 60)
  }
  assert.equal(run.state, 'done')
  assert.equal(run.penalty, 0)
  assert.equal(run.lapAt.length, 2)
})

test('a barrel driven into goes over and comes to rest', () => {
  const b = new Barrels(BARRELS),
    first = BARRELS[0]
  assert.equal(b.step({x: first.x + 5, z: first.z, vx: 0, vz: 0}, 1 / 60).length, 0)
  assert.ok(b.step({x: first.x - 1, z: first.z, vx: 8, vz: 0}, 1 / 60).length >= 1)
  for (let i = 0; i < 600; i++) b.step({x: 0, z: 0, vx: 0, vz: 0}, 1 / 60)
  assert.ok(b.list[0].down && b.list[0].y === 0 && b.list[0].x > first.x + 1)
})
