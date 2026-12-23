// node --test park/src/shift/sim/test/
import {Stroll, grounds} from '../stroll.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {world, data} from './load.mjs'
import {audit, rampY, shelfPlaces} from '../work-floor.mjs'
import {Shift} from '../shift.mjs'
import {Race} from '../flashfold-race.mjs'
import {Bot, playOut} from '../bot.mjs'
import {products} from '../../../../tools/make-products.mjs'
const W = world(),
  DT = 1 / 60
const until = (s, b, f, limit = 60 * 400) => {
  for (let i = 0; i < limit && !f(); i++) s.step(DT, b.input(DT))
  assert.ok(f(), 'did not get there: ' + s.want().text)
}
const solo = s => {
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  s.order(2, true)
  s.step(DT, {})
} // one order and nothing else

test('shift-products.json matches the schedule', () => {
  assert.deepEqual(data().products, products(readFileSync(new URL('../../../../data/placement-schedule.tsv', import.meta.url), 'utf8')))
})
test('every shelf address and job spot can be reached with a cart', () => {
  const a = audit(W)
  if (a.length) console.log('# plan notes\n# ' + a.join('\n# '))
  assert.ok(!a.some(t => /shift needs|carts|bench/.test(t) && !/job at/.test(t)), 'the core spots must work')
  for (const k of ['start', 'carts', 'bench', 'stage', 'receive', 'compactor', 'bay', 'bin', 'department']) assert.ok(W.of(k).length, k)
  assert.equal(W.of('stage').length, 3)
  assert.ok(W.of('bay').length >= 4)
  assert.ok(W.addresses.length > 100)
})
test('nobody walks through a wall, with or without a cart', () => {
  for (const pushing of [false, true]) {
    const s = new Shift(W, {seed: 5})
    s.clockIn()
    s.agenda.length = s.waves.length = 0
    s.cart.held = pushing
    let r = 7
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 60 * 240; i++) {
      if (i % 50 === 0) {
        s.me.yaw = rnd() * 6.28
      }
      s.step(DT, {x: rnd() < 0.1 ? 1 : 0, z: 1, run: true})
      if (!s.me.ramp) assert.ok(W.grids[s.me.l].free(s.me.x, s.me.z), `outside at ${s.me.x},${s.me.z}`)
    }
    assert.ok(s.me.walked > 100)
  }
})
test('the spring ramp climbs from Station to Attic and lets you off at each deck', () => {
  assert.equal(rampY(0), 0)
  assert.ok(Math.abs(rampY(92) - 6) < 1e-9)
  assert.ok(Math.abs(rampY(184) - 12) < 1e-9)
  const s = new Shift(W, {seed: 1})
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  const p = W.landings[0],
    e = W.eye
  Object.assign(s.me, {l: '0', x: p.x + 0.5 * Math.cos(p.a), z: p.z + 0.5 * Math.sin(p.a), yaw: Math.atan2(e.x - p.x, e.z - p.z)})
  for (let i = 0; i < 60 && !s.me.ramp; i++) s.step(DT, {x: 0, z: 1})
  assert.ok(s.me.ramp, 'did not step on')
  for (let i = 0; i < 60 * 120 && s.me.ramp && s.me.ramp.s < 184; i++) {
    const a = Math.atan2(s.me.z - e.z, s.me.x - e.x)
    s.me.yaw = -a
    s.step(DT, {x: 0, z: 1, run: true})
  }
  assert.ok(s.me.y > 11.9, 'top is ' + s.me.y)
  for (let i = 0; i < 240 && s.me.ramp; i++) {
    const a = Math.atan2(s.me.z - e.z, s.me.x - e.x)
    s.me.yaw = Math.PI / 2 - a
    s.step(DT, {x: 0, z: 1})
  }
  assert.equal(s.me.l, '2')
})
test('a two-line order goes from shelf to bay and stock goes down', () => {
  const s = new Shift(W, {seed: 3, pickFrom: 'shelf'}),
    b = new Bot(s)
  solo(s)
  const o = s.orders[0]
  assert.equal(o.lines.length, 2)
  const before = o.lines.map(l => ({key: l.key, n: l.qty, shelf: s.ledger.shelf(l.key)}))
  until(s, b, () => o.state === 'staged')
  for (const l of before) assert.equal(s.ledger.shelf(l.key), l.shelf - Math.min(l.n, l.shelf))
  until(s, b, () => o.state === 'done')
  assert.equal(s.stats.onTime, 1)
  assert.ok(s.ledger.check())
})
test('an empty shelf offers reserve, and refilling fills it', () => {
  const s = new Shift(W, {seed: 3, minReserve: 12, pickFrom: 'shelf'}),
    b = new Bot(s)
  solo(s)
  const l = s.orders[0].lines[0],
    r = s.ledger.of(l.key)
  while (r.front + r.behind) s.ledger.sell(l.key)
  until(s, b, () => s.choice?.options.some(o => o.id === 'reserve'))
  const kept = r.reserve
  // Another shelf may be nearer and get filled first, so wait for the job that belongs to this product.
  until(s, b, () => s.tasks.some(t => t.type === 'refill' && t.key === l.key && t.state === 'done'))
  assert.equal(r.front + r.behind, r.cap)
  assert.ok(r.reserve < kept, 'reserve did not go down')
  assert.ok(s.ledger.check())
})
test('mistakes are caught: an empty tote is not the right tote', () => {
  const s = new Shift(W, {seed: 3}),
    b = new Bot(s)
  solo(s)
  until(s, b, () => s.choice?.title === 'Which tote?')
  s.act('choose', 3)
  assert.equal(s.stats.slips, 1)
  assert.ok(s.choice)
  s.act('choose', 0)
  assert.equal(s.hand, null)
})
test('a wrong bay code and a crushed carton cost you if you wave them through', () => {
  const s = new Shift(W, {seed: 3})
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  const site = W.of('receive')[0]
  s.delivery()
  const k = s.tasks[0]
  Object.assign(s.me, {l: site.l, x: site.stand[0], z: site.stand[1]})
  s.pin('t' + k.id)
  for (const c of k.cartons) {
    s.act('use')
    assert.equal(s.choice.damaged, c.damaged)
    s.act('choose', 'ok')
  }
  assert.equal(s.stats.slips, 1)
  assert.equal(k.state, 'done')
  assert.equal(s.stats.cartons, 3)
  s.ledger.check()
})
test('picking from reserve is one setting', () => {
  const s = new Shift(W, {seed: 3, pickFrom: 'reserve'}),
    b = new Bot(s)
  solo(s)
  const shelf = s.orders[0].lines.map(l => s.ledger.shelf(l.key))
  until(s, b, () => s.orders[0].state === 'staged')
  assert.deepEqual(
    s.orders[0].lines.map(l => s.ledger.shelf(l.key)),
    shelf,
  )
})
test('mixed orders: one line from a public shelf, most from stock control', () => {
  let shelf = 0,
    stock = 0
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = new Shift(W, {seed}),
      seen = new Set(),
      b = new Bot(s)
    assert.equal(s.options.pickFrom, 'mixed')
    while (!s.done) {
      s.step(DT, b.input(DT))
      for (const o of s.orders)
        if (!seen.has(o)) {
          seen.add(o)
          const n = o.lines.filter(l => l.from === 'shelf').length
          assert.ok(n >= 1, o.guest + ' has no shelf line')
          shelf += n
          stock += o.lines.length - n
        }
      s.events.length = 0
    }
    assert.ok(s.ledger.check())
  }
  console.log(`shelf ${shelf}, stock control ${stock}`)
  assert.ok(stock > shelf * 1.5, `${stock} to ${shelf}`)
})
test('a mixed order takes each unit from where it says, and says why', () => {
  const s = new Shift(W, {seed: 3}),
    b = new Bot(s)
  solo(s)
  const o = s.orders[0],
    was = o.lines.map(l => ({l, from: l.from, n: l.qty, shelf: s.ledger.shelf(l.key), res: s.ledger.of(l.key).reserve})),
    said = new Set()
  for (let i = 0; i < 60 * 400 && o.state !== 'staged'; i++) {
    s.step(DT, b.input(DT))
    const w = s.want()
    if (/^Pick /.test(w.text)) said.add(w.where + '|' + w.why)
  }
  for (const q of was) {
    assert.equal(q.shelf - s.ledger.shelf(q.l.key), q.from === 'shelf' ? q.n : 0)
    assert.equal(q.res - s.ledger.of(q.l.key).reserve, q.from === 'reserve' ? q.n : 0)
  }
  assert.ok([...said].some(t => /^Stock control, lane .*come from stock control/.test(t)))
  assert.ok([...said].some(t => /from the shelf/.test(t)))
})
test('full shifts finish, repeat exactly and never lose a unit', () => {
  let on = 0,
    handed = 0
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = new Shift(W, {seed}),
      r = playOut(s, new Bot(s))
    assert.ok(s.done)
    assert.ok(s.ledger.check())
    assert.ok(r.handed >= 3, seed + ' handed ' + r.handed)
    on += r.onTime
    handed += r.handed
    if (seed === 1) assert.deepEqual(playOut(new Shift(W, {seed})), r)
  }
  assert.ok(on / 6 > 65, 'on time ' + on / 6)
  assert.ok(handed >= 30)
})
test('jobs written in the plan become work, and a bad one is only listed', () => {
  const d = data(),
    [x, z] = W.of('department').find(q => q.l === '0').stand
  d.layout.jobs = [
    ...(d.layout.jobs || []),
    {kind: 'juggle', level: '0', x, z, ang: Math.PI, note: 'Juggle the display'},
    {kind: 'fill', level: '0', x: 900, z: 900, ang: 0, note: 'Nowhere'},
  ]
  const w = world({...d}),
    k = w.of('task').find(s => s.word === 'juggle')
  assert.ok(k)
  assert.ok(w.notes.some(n => /900/.test(n)))
  const s = new Shift(w, {seed: 4}),
    b = new Bot(s)
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  s.step(DT, {})
  const old = w.of
  w.of = q => (q === 'task' ? [k] : old.call(w, q))
  s.chore()
  until(s, b, () => s.stats.chores === 1)
  w.of = old
})
test('a free walk rides the lifts and the train, and leaves by the gate', () => {
  const D = data().layout,
    w = world(),
    out = grounds(D, w),
    s = new Stroll(w, out, D),
    run = (t, i = {}) => {
      for (let k = 0; k < t * 60; k++) s.step(1 / 60, i)
    }
  assert.ok(out.gate)
  const lift = w.links.find(k => k.kind === 'lift' && !k.crew && k.stops[0] && k.stops[2])
  s.go('0', ...lift.stops[0])
  s.use()
  if (s.choice) s.choose(s.choice.options.findIndex(o => o.label === 'Attic'))
  run(10)
  assert.equal(s.me.l, '2')
  for (const [stop, l, next] of [['RAIL', '0', 'SKY'], ['SKY', '1', 'TREE'], ['TREE', '2', 'RAIL']]) {
    const [a, b, c, d] = D.platforms[stop]
    s.go(l, (a + b) / 2, (c + d) / 2)
    assert.equal(s.stop(), stop)
    s.use(null)
    run(6)
    assert.equal(s.stop(), next)
  }
  s.go('0', ...out.gate)
  const z = s.me.z
  run(6, {z: 1, yaw: 0})
  assert.ok(s.me.z > z + 5, 'walks in from the gate')
})
test('practice is one order without a clock', () => {
  const s = new Shift(W, {seed: 5, mode: 'practice'}),
    b = new Bot(s)
  for (let i = 0; i < 60 * 900 && !s.done; i++) s.step(DT, b.input(DT))
  assert.ok(s.done)
  assert.equal(s.stats.onTime, 1)
  assert.equal(s.tasks.length, 0)
  assert.ok(s.ledger.check())
})
test('order 4471 keeps the rules of the gray store', () => {
  const run = wait => {
    const s = new Race(W, {seed: 1}),
      b = new Bot(s, {think: 0.15})
    for (let i = 0; i < 60 * 240 && !s.done; i++) s.step(DT, s.t < wait ? {} : b.input(DT))
    assert.ok(s.done, s.want().text)
    return s.summary()
  }
  const quick = run(0),
    slow = run(13)
  assert.equal(quick.reserve, false)
  assert.equal(slow.reserve, true)
  assert.ok(quick.onTime && slow.onTime)
  assert.ok(quick.seconds < slow.seconds)
})
test('a mixed order is staged by temperature and collected part by part', () => {
  const s = new Shift(W, {seed: 2}),
    b = new Bot(s)
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  s.order(2, false, 'chilled')
  const o = s.orders[0]
  s.step(DT, {})
  assert.equal(new Set(o.lines.map(l => s.by.get(l.key).temp)).size, 2)
  until(s, b, () => o.state === 'staged')
  assert.equal(o.parts.length, 2)
  until(s, b, () => o.state === 'walking')
  assert.equal(s.hand.n, 2)
  until(s, b, () => o.state === 'done')
  s.ledger.check()
})
test('an order nobody collects goes back into stock', () => {
  const s = new Shift(W, {seed: 2}),
    b = new Bot(s)
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  s.order(1, true)
  const o = (s.ghost = s.orders[0])
  until(s, b, () => o.state === 'returned')
  assert.equal(s.stats.missed, 0)
  s.ledger.check()
})
test('the lights: dark at first, every land on by the morning, crew side always, all down at the end', () => {
  const s = new Shift(W, {seed: 1, rare: 1}),
    b = new Bot(s)
  s.step(DT, {})
  assert.equal(s.lights.get('all'), 0)
  assert.equal(s.lights.get('DUG'), 0.55)
  s.clockIn()
  assert.equal(s.lights.get('DUG'), 1)
  until(s, b, () => s.t > 220)
  for (const p of W.of('power')) assert.equal(s.lights.get(p.key), 1, p.key)
  until(s, b, () => s.t > 281)
  assert.ok(s.out)
  until(s, b, () => !s.out)
  until(s, b, () => s.t > 712, 60 * 500)
  assert.ok(W.of('power').every(p => s.lights.get(p.key) <= 0.25))
})

test('orders come together, from shelves that hold enough, and the bags go out together', () => {
  const s = new Shift(W, {seed: 1}),
    b = new Bot(s)
  let most = 0,
    bags = 0,
    taps = 0,
    seen = 0
  while (!s.done) {
    s.step(DT, b.input(DT))
    s.events.length = 0
    most = Math.max(most, s.trip.length)
    if (s.hand?.type === 'order') bags = Math.max(bags, 1 + (s.hand.more?.length || 0))
    if (s.toy?.kind === 'pack') taps = Math.max(taps, s.toy.need)
    for (; seen < s.orders.length; seen++) for (const l of s.orders[seen].lines) assert.ok(s.ledger.shelf(l.key) >= l.qty, l.key)
  }
  assert.ok(most >= 2)
  assert.ok(bags >= 2)
  assert.ok(taps >= 3)
  assert.ok(s.summary().score >= 80)
  s.ledger.check()
})
test('someone who stops to think at every step still has a good shift', () => {
  for (const seed of [4, 5]) {
    const s = new Shift(W, {seed}),
      b = new Bot(s, {think: 1.4})
    while (!s.done) {
      s.step(DT, b.input(DT))
      s.events.length = 0
    }
    assert.ok(s.summary().score >= 80, 'seed ' + seed)
  }
})

test('floor jobs have their own play: strokes, a ring, three packs, crates and a till', () => {
  for (const word of ['wipe', 'wind', 'face', 'return', 'till']) {
    const s = new Shift(W, {seed: 2}),
      b = new Bot(s)
    s.clockIn()
    s.agenda.length = s.waves.length = 0
    let done = 0
    s.play(word, 'Try it', 2, () => done++)
    assert.ok(s.toy, word)
    for (let i = 0; i < 60 * 40 && !done; i++) s.step(DT, b.input(DT))
    assert.equal(done, 1, word)
    assert.equal(s.toy, null)
  }
  const s = new Shift(W, {seed: 2})
  s.clockIn()
  s.agenda.length = s.waves.length = 0
  let done = 0
  s.play('mop', 'Mop', 2, () => done++)
  for (let i = 0; i < 12; i++) s.step(0.1, {x: i % 2 ? 1 : -1, z: 0, yaw: 0, pitch: 0})
  assert.equal(done, 1)
})

test('every product goes to a pack that stands on a shelf, new ones too, and shut-in shelves are passed over', () => {
  const products = data().products,
    w = world(),
    a = w.addresses[0],
    lost = products.find(p => !w.addresses.some(q => q.key === p.key))
  const pack = (x, z) => ({level: a.l, run: 'R', x: a.stand[0] + x, y: w.levels[a.l] + 1, z: a.stand[1] + z, ang: 0, id: 'p' + x + z})
  const ask = products.slice(0, 4).concat(lost || []),
    missed = shelfPlaces(w, ask, k => (k === a.key || k === lost?.key ? [pack(9999, 0), pack(0, 0.95), pack(0.3, 0.95)] : []))
  assert.equal(a.packs.length, 2)
  assert.ok(Math.hypot(a.stand[0] - a.x, a.stand[1] - a.z) < 1.8)
  if (lost) assert.ok(w.addresses.some(q => q.key === lost.key))
  assert.ok(missed.every(p => p.key !== a.key && p.key !== lost?.key))
})

test('racks behind the staff doors are never the public shelf', () => {
  const w = world(data()),
    a = w.addresses.find(a => a.l === '0' && a.zone),
    bin = w.addresses.find(b => b.lane)?.lane,
    front = (x, z, ang, run) => ({level: '0', run, x, y: 1, z, ang, id: run})
  const ang = Math.atan2(bin.nx ?? 0, -(bin.nz ?? 1)),
    rack = front(bin.x, bin.z, ang, 1),
    open = front(a.x, a.z, Math.atan2(a.nx, -a.nz), 2)
  shelfPlaces(
    w,
    data().products.filter(p => p.key === a.key),
    () => [rack, open],
  )
  assert.notEqual(w.roomAt('0', a.x, a.z), 'OPS')
  assert.ok(a.packs.every(p => p.run === 2))
})
